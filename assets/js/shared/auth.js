
/* =============================================
   NEXSLOT - SHARED AUTHENTICATION MODULE
   ADMIN | INSTRUCTOR | STUDENT
============================================= */

(function () {

    "use strict";

    /* Prevent duplicate module initialization */

    if (window.NexSlotAuth) {
        return;
    }

    // =========================================
    // API CONFIGURATION
    // =========================================

    const API = {

        me: "/api/auth/me.php",

        logout: "/api/auth/logout.php"

    };

    const LOGIN_PAGE = "/pages/login.html";

    const DASHBOARD_ROUTES = {

        admin: "/pages/admin/dashboard.html",

        instructor: "/pages/instructor/dashboard.html",

        student: "/pages/student/dashboard.html"

    };

    // =========================================
    // AUTHENTICATION STATE
    // =========================================

let currentUser = null;

let csrfToken = null;

let isLoggingOut = false;

let isRefreshing = false;

    // =========================================
    // CLEAR AUTHENTICATION STATE
    // =========================================

    function clearAuthState() {

        currentUser = null;

        csrfToken = null;

    }

    // =========================================
    // REDIRECT TO LOGIN
    // =========================================

    function redirectToLogin() {

        clearAuthState();

        window.location.replace(LOGIN_PAGE);

    }

    // =========================================
    // GET CURRENT PORTAL ROLE
    // =========================================

    function getPortalRole() {

        const segments =
            window.location.pathname.split("/");

        if (segments[1] !== "pages") {

            return null;

        }

        const role = segments[2];

        return ["admin", "instructor", "student"]
            .includes(role)
            ? role
            : null;

    }

    // =========================================
    // SEND API REQUEST
    // =========================================


async function request(endpoint, options = {}) {

    const headers = new Headers(options.headers || {});

    headers.set("Accept", "application/json");

    const response = await fetch(endpoint, {

        ...options,

        credentials: "same-origin",

        cache: "no-store",

        headers

    });

    /* Handle expired or missing sessions */

    if (response.status === 401) {

        return {
            response,
            result: {
                success: false,
                message: "Your session has expired."
            }
        };

    }

    let result;

    try {

        result = await response.json();

    } catch {

        throw new Error(
            "The server returned an invalid response."
        );

    }

    if (
        !result ||
        typeof result !== "object" ||
        Array.isArray(result)
    ) {

        throw new Error(
            "Invalid authentication response."
        );

    }

    return {
        response,
        result
    };

}


    // =========================================
    // VERIFY CURRENT SESSION
    // =========================================

    async function verifySession() {

        const { response, result } =
            await request(API.me);

        // Session expired or not authenticated.

        if (response.status === 401) {

            redirectToLogin();

            return null;

        }

        if (
            !response.ok ||
            result.success !== true
        ) {

            clearAuthState();

            throw new Error(
                result.message ||
                "Unable to verify your session."
            );

        }

        const user = result.data;

        // Validate authenticated user information.

        if (
            !user ||
            !user.user_id ||
            !["admin", "instructor", "student"]
                .includes(user.role) ||
            user.status !== "active" ||
            typeof user.csrf_token !== "string" ||
            !user.csrf_token
        ) {

            clearAuthState();

            throw new Error(
                "Invalid authenticated user information."
            );

        }

        // Verify that the user belongs to
        // the currently requested portal.

        const portalRole = getPortalRole();

        if (
            portalRole &&
            user.role !== portalRole
        ) {

            clearAuthState();

            window.location.replace(
                DASHBOARD_ROUTES[user.role]
            );

            return null;

        }

        // Keep the CSRF token in memory only.

        const {
            csrf_token,
            ...userInformation
        } = user;

        csrfToken = csrf_token;

        currentUser = userInformation;

        return { ...currentUser };

    }

    // =========================================
    // GET AUTHENTICATED USER INFORMATION
    // =========================================

    function getCurrentUser() {

        return currentUser
            ? { ...currentUser }
            : null;

    }

    // =========================================
    // GET CSRF TOKEN
    // =========================================

    function getCsrfToken() {

        return csrfToken;

    }

    // =========================================
    // UPDATE PORTAL HEADER
    // =========================================


function updateUserInterface() {

    if (!currentUser) {
        return;
    }

    const roleNames = {
        admin: "Admin",
        instructor: "Instructor",
        student: "Student"
    };

    const fullName =
        currentUser.full_name ||
        [
            currentUser.first_name,
            currentUser.middle_name,
            currentUser.last_name
        ]
            .filter(Boolean)
            .join(" ");

    const roleName = roleNames[currentUser.role];

    function updateText(selector, value) {

        document.querySelectorAll(selector)
            .forEach((element) => {

                element.textContent = value;

            });

    }

    /* Profile name */

    updateText(
        ".profile-info strong, [data-auth-name]",
        fullName || roleName
    );

    /* Profile role */

    updateText(
        ".profile-info span, [data-auth-role]",
        roleName
    );

    /* Email address */

    updateText(
        "[data-auth-email]",
        currentUser.email || ""
    );

}


    // =========================================
    // SECURE LOGOUT
    // =========================================

    async function logout() {

        if (isLoggingOut) {

            return;

        }

        isLoggingOut = true;

        try {

            // Refresh the authenticated session
            // and retrieve its current CSRF token.

            const user = await verifySession();

            if (!user) {

                return;

            }

            const { response, result } =
                await request(
                    API.logout,
                    {
                        method: "POST",

                        headers: {

                            "X-CSRF-Token": csrfToken

                        }
                    }
                );

            // Already logged out.

            if (response.status === 401) {

                redirectToLogin();

                return;

            }

            // Verify logout response.

            if (
                !response.ok ||
                result.success !== true
            ) {

                throw new Error(
                    result.message ||
                    "Unable to complete logout."
                );

            }

            // Clear authentication state
            // and redirect to login.

            redirectToLogin();

        } finally {

            isLoggingOut = false;

        }

    }

    // =========================================
    // CONNECT LOGOUT BUTTONS
    // =========================================


function initializeLogoutButtons() {

    document.addEventListener("click", async (event) => {

        if (!(event.target instanceof Element)) {
            return;
        }

        const button = event.target.closest(
            ".logout-link, [data-logout]"
        );

        if (!button) {
            return;
        }

        event.preventDefault();

        if (
            isLoggingOut ||
            button.disabled ||
            button.getAttribute("aria-disabled") === "true"
        ) {
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to log out?"
        );

        if (!confirmed) {
            return;
        }

        button.setAttribute("aria-disabled", "true");

        button.setAttribute("aria-busy", "true");

        try {

            await logout();

        } catch (error) {

            window.alert(
                error.message ||
                "Logout failed. Please try again."
            );

        } finally {

            button.removeAttribute("aria-disabled");

            button.removeAttribute("aria-busy");

        }

    });

}


    // =========================================
    // REFRESH SESSION AND USER INTERFACE
    // =========================================


async function refreshAuthentication() {

    if (isRefreshing || isLoggingOut) {
        return;
    }

    isRefreshing = true;

    try {

        const user = await verifySession();

        if (user && !isLoggingOut) {

            updateUserInterface();

        }

    } catch (error) {

        if (!isLoggingOut) {

            clearAuthState();

            console.error(
                "[NexSlot] Session verification failed."
            );

            window.alert(
                "Unable to verify your session. " +
                "Please try signing in again."
            );

            redirectToLogin();

        }

    } finally {

        isRefreshing = false;

    }

}

    // =========================================
    // INITIALIZE AUTHENTICATION MODULE
    // =========================================

    function initialize() {

        // Run only inside private portals.

        if (!getPortalRole()) {

            return;

        }

        initializeLogoutButtons();

        refreshAuthentication();

        // Recheck session when a cached page
        // is restored using the Back button.

        window.addEventListener(
            "pageshow",
            function (event) {

                if (event.persisted) {

                    refreshAuthentication();

                }

            }
        );

        // Recheck session when the user
        // returns to the browser tab.

        document.addEventListener(
            "visibilitychange",
            function () {

                if (
                    document.visibilityState === "visible" &&
                    !isLoggingOut
                ) {

                    refreshAuthentication();

                }

            }
        );

    }

    // =========================================
    // SHARED AUTHENTICATION INTERFACE
    // =========================================

    window.NexSlotAuth = Object.freeze({

        verifySession,

        getCurrentUser,

        getCsrfToken,

        logout,

        redirectToLogin,

        updateUserInterface

    });

    // =========================================
    // START MODULE
    // =========================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initialize,
        { once: true }
    );

} else {

    initialize();

}

})();
