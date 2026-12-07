
/* =============================================
   NEXSLOT - AUTOMATIC SESSION TIMEOUT
   ADMIN | INSTRUCTOR | STUDENT
============================================= */

(function () {

    "use strict";

    const STATUS_API =
        "/api/auth/session-status.php";

    const RENEW_API =
        "/api/auth/renew-session.php";

    const CHECK_INTERVAL = 30000;

    const ACTIVITY_INTERVAL = 60000;

    let expiresAt = 0;
    let warningSeconds = 300;
    let lastRenewal = 0;

    let isChecking = false;
    let isRenewing = false;
    let isLoggingOut = false;
    let isRedirecting = false;

    let modal;
    let countdown;
    let progressBar;
    let stayButton;
    let logoutButton;
    let errorMessage;

    // =========================================
    // REDIRECT TO LOGIN
    // =========================================

    function redirectToLogin() {

        if (isRedirecting) return;

        isRedirecting = true;

        window.NexSlotAuth.redirectToLogin();

    }

    // =========================================
    // CREATE WARNING MODAL
    // =========================================

    function createModal() {

        modal = document.createElement("dialog");

        modal.className = "session-timeout-modal";

        modal.setAttribute(
            "aria-labelledby",
            "sessionTimeoutTitle"
        );

        modal.innerHTML = `
            <div class="session-timeout-icon">
                <i data-lucide="clock"></i>
            </div>

            <h2 id="sessionTimeoutTitle">
                Session Expiring Soon
            </h2>

            <p class="session-timeout-description">
                Your session is about to expire due
                to inactivity. Stay logged in to
                continue using NexSlot.
            </p>

            <div class="session-timeout-countdown"
                 id="sessionCountdown">
                05:00
            </div>

            <p class="session-timeout-label">
                Time remaining
            </p>

            <div class="session-timeout-progress">
                <div
                    class="session-timeout-progress-bar"
                    id="sessionProgressBar">
                </div>
            </div>

            <div class="session-timeout-actions">

                <button
                    type="button"
                    class="session-timeout-logout"
                    id="sessionLogoutBtn">
                    Log Out
                </button>

                <button
                    type="button"
                    class="session-timeout-stay"
                    id="sessionStayBtn">
                    Stay Logged In
                </button>

            </div>

            <p class="session-timeout-error"
               id="sessionTimeoutError"
               role="alert"
               hidden>
            </p>
        `;

        document.body.appendChild(modal);

        countdown = document.getElementById(
            "sessionCountdown"
        );

        progressBar = document.getElementById(
            "sessionProgressBar"
        );

        stayButton = document.getElementById(
            "sessionStayBtn"
        );

        logoutButton = document.getElementById(
            "sessionLogoutBtn"
        );

        errorMessage = document.getElementById(
            "sessionTimeoutError"
        );

        // Prevent dismissal using Escape.

        modal.addEventListener(
            "cancel",
            function (event) {
                event.preventDefault();
            }
        );

        stayButton.addEventListener(
            "click",
            function () {
                renewSession(true);
            }
        );

        logoutButton.addEventListener(
            "click",
            logout
        );

if (
    typeof window.lucide?.createIcons === "function" &&
    modal.querySelector("i[data-lucide]")
) {
    window.lucide.createIcons();
}

    }

    // =========================================
    // DISPLAY ERROR
    // =========================================

    function showError(message) {

        errorMessage.textContent = message;
        errorMessage.hidden = false;

    }

    function clearError() {

        errorMessage.textContent = "";
        errorMessage.hidden = true;

    }

    // =========================================
    // APPLY SERVER SESSION INFORMATION
    // =========================================

    function applySessionStatus(data) {

        const remaining =
            Number(data?.remaining_seconds);

        if (
            data?.authenticated !== true ||
            !Number.isFinite(remaining) ||
            remaining < 0
        ) {
            throw new Error(
                "Invalid session information."
            );
        }

        const portalRole =
            window.location.pathname.split("/")[2];

        if (data.role !== portalRole) {

            redirectToLogin();

            return;
        }

        expiresAt =
            Date.now() + remaining * 1000;

        warningSeconds =
            Number(data.warning_seconds) > 0
                ? Number(data.warning_seconds)
                : 300;

        if (
            remaining > warningSeconds &&
            modal.open
        ) {
            modal.close();
            clearError();
        }

        updateCountdown();

    }

    // =========================================
    // CHECK SESSION WITHOUT RENEWING
    // =========================================

    async function checkSession() {

        if (
            isChecking ||
            isRenewing ||
            isLoggingOut ||
            isRedirecting
        ) return;

        isChecking = true;

        try {

            const response = await fetch(
                STATUS_API,
                {
                    method: "GET",
                    credentials: "same-origin",
                    cache: "no-store",
                    headers: {
                        "Accept": "application/json"
                    },
                    signal: AbortSignal.timeout(10000)
                }
            );

            if (response.status === 401) {

                redirectToLogin();

                return;
            }

            const result = await response.json();

            if (
                !response.ok ||
                result.success !== true
            ) {
                throw new Error(
                    "Unable to check session status."
                );
            }

            applySessionStatus(result.data);

        } catch (error) {

            console.warn(
                "[NexSlot] Session status check failed."
            );

            if (
                !expiresAt ||
                Date.now() >= expiresAt
            ) {
                redirectToLogin();
            }

        } finally {

            isChecking = false;

        }

    }

    // =========================================
    // RENEW SESSION SECURELY
    // =========================================

    async function renewSession(manual = false) {

        if (
            isRenewing ||
            isChecking ||
            isLoggingOut ||
            isRedirecting
        ) return;

        if (!manual && modal.open) return;

        isRenewing = true;

        stayButton.disabled = true;
        logoutButton.disabled = true;

        clearError();

        try {

            let token =
                window.NexSlotAuth.getCsrfToken();

            if (!token) {

                const user =
                    await window.NexSlotAuth
                        .verifySession();

                if (!user) return;

                token =
                    window.NexSlotAuth.getCsrfToken();

            }

            if (!token) {
                throw new Error(
                    "Security token is unavailable."
                );
            }

            const response = await fetch(
                RENEW_API,
                {
                    method: "POST",
                    credentials: "same-origin",
                    cache: "no-store",
                    headers: {
                        "Accept": "application/json",
                        "X-CSRF-Token": token
                    },
                    signal: AbortSignal.timeout(10000)
                }
            );

            if (response.status === 401) {

                redirectToLogin();

                return;
            }

            const result = await response.json();

            if (
                !response.ok ||
                result.success !== true
            ) {
                throw new Error(
                    result.message ||
                    "Unable to renew session."
                );
            }

            lastRenewal = Date.now();

            applySessionStatus(result.data);

        } catch (error) {

            if (manual) {

                showError(
                    "Unable to renew your session. " +
                    "Please try again."
                );

            } else {

                console.warn(
                    "[NexSlot] Session renewal failed."
                );

            }

        } finally {

            isRenewing = false;

            stayButton.disabled = false;
            logoutButton.disabled = false;

        }

    }

    // =========================================
    // UPDATE COUNTDOWN
    // =========================================

    function updateCountdown() {

        if (
            !expiresAt ||
            isRedirecting ||
            isLoggingOut
        ) return;

        const remaining = Math.max(
            0,
            Math.ceil(
                (expiresAt - Date.now()) / 1000
            )
        );

        if (remaining <= 0) {

            countdown.textContent = "00:00";

            progressBar.style.width = "0%";

            // Confirm expiration with the server.
            // Another tab may have renewed it.

            checkSession();

            return;
        }

        if (remaining <= warningSeconds) {

            const minutes = String(
                Math.floor(remaining / 60)
            ).padStart(2, "0");

            const seconds = String(
                remaining % 60
            ).padStart(2, "0");

            countdown.textContent =
                `${minutes}:${seconds}`;

            progressBar.style.width =
                `${Math.min(
                    100,
                    remaining / warningSeconds * 100
                )}%`;

            if (!modal.open) {
                modal.showModal();
            }

        }

    }

    // =========================================
    // DETECT ACTUAL USER ACTIVITY
    // =========================================

    function handleActivity(event) {

        if (
            !event.isTrusted ||
            modal.open ||
            !expiresAt ||
            isRedirecting ||
            document.visibilityState !== "visible"
        ) return;

        if (
            Date.now() - lastRenewal <
            ACTIVITY_INTERVAL
        ) return;

        lastRenewal = Date.now();

        renewSession();

    }

    // =========================================
    // SECURE LOGOUT
    // =========================================

    async function logout() {

        if (
            isLoggingOut ||
            isRenewing ||
            isRedirecting
        ) return;

        isLoggingOut = true;

        stayButton.disabled = true;
        logoutButton.disabled = true;

        clearError();

        try {

            await window.NexSlotAuth.logout();

        } catch (error) {

            showError(
                "Unable to log out. Please try again."
            );

        } finally {

            isLoggingOut = false;

            stayButton.disabled = false;
            logoutButton.disabled = false;

        }

    }

    // =========================================
    // INITIALIZE SESSION TIMEOUT
    // =========================================

    function initialize() {

        if (!window.NexSlotAuth) return;

        const segments =
            window.location.pathname.split("/");

        if (
            segments[1] !== "pages" ||
            !["admin", "instructor", "student"]
                .includes(segments[2])
        ) return;

        createModal();

        lastRenewal = Date.now();

        checkSession();

        // Non-renewing background status check.

        window.setInterval(
            checkSession,
            CHECK_INTERVAL
        );

        // Update countdown every second.

        window.setInterval(
            updateCountdown,
            1000
        );

        // Renew only after actual interaction.

        [
            "pointerdown",
            "keydown",
            "wheel"
        ].forEach(function (eventName) {

            document.addEventListener(
                eventName,
                handleActivity,
                { passive: true }
            );

        });

        // Verify session when returning to tab.

        document.addEventListener(
            "visibilitychange",
            function () {

                if (
                    document.visibilityState === "visible"
                ) {
                    checkSession();
                }

            }
        );

        window.addEventListener(
            "pageshow",
            function (event) {

                if (event.persisted) {
                    checkSession();
                }

            }
        );

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialize
        );

    } else {

        initialize();

    }

})();
