
/* =========================================
   NEXSLOT - LOGIN PAGE JAVASCRIPT
   TEMPORARY FRONTEND DEMO MODE
   NO BACKEND OR DATABASE REQUIRED
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    console.log("NexSlot frontend demo login loaded");

    /* =====================================
       GET HTML ELEMENTS
    ===================================== */

    const loginForm = document.getElementById("loginForm");
    const loginEmail = document.getElementById("loginEmail");
    const loginPassword = document.getElementById("loginPassword");
    const loginBtn = document.getElementById("loginBtn");

    const togglePassword = document.getElementById("togglePassword");
    const forgotPassword = document.getElementById("forgotPassword");
    const rememberMe = document.getElementById("rememberMe");
    const registerLink = document.getElementById("registerLink");
    const loginMessage = document.getElementById("loginMessage");

    const portalLabel = document.getElementById("portalLabel");
    const welcomeTitle = document.getElementById("welcomeTitle");
    const welcomeDescription = document.getElementById("welcomeDescription");

    const roleOptions = document.querySelectorAll(
        'input[name="role"]'
    );

    let isSubmitting = false;


    /* =====================================
       TEMPORARY DEMO ACCOUNTS
       FOR PROTOTYPE TESTING ONLY
    ===================================== */

    const demoAccounts = {

        admin: {
            email: "admin@nexslot.com",
            password: "Admin123"
        },

        instructor: {
            email: "instructor@nexslot.com",
            password: "Instructor123"
        },

        student: {
            email: "student@nexslot.com",
            password: "Student123"
        }

    };


    /* =====================================
       ROLE NAMES
    ===================================== */

    const roleNames = {

        admin: "Admin",
        instructor: "Instructor",
        student: "Student"

    };


    /* =====================================
       ROLE WELCOME CONTENT
    ===================================== */

    const roleContent = {

        admin: {

            label: "Administration Portal",

            title: "Lead with confidence.",

            description:
                "Supporting a more organized and connected driving school."

        },

        instructor: {

            label: "Instructor Portal",

            title: "Guide every journey.",

            description:
                "Inspiring confidence and responsibility on the road."

        },

        student: {

            label: "Student Portal",

            title: "Welcome Back!",

            description:
                "Sign in to manage your driving lessons, view appointments, and track your schedules."

        }

    };


    /* =====================================
       DASHBOARD DESTINATIONS
    ===================================== */

    const dashboardRoutes = {

        admin: "admin/dashboard.html",

        instructor: "instructor/dashboard.html",

        student: "student/dashboard.html"

    };


    /* =====================================
       GET SELECTED ROLE
    ===================================== */

    function getSelectedRole() {

        const selectedRole = document.querySelector(
            'input[name="role"]:checked'
        );

        return selectedRole
            ? selectedRole.value
            : "student";

    }


    /* =====================================
       LOGIN FEEDBACK MESSAGE
    ===================================== */

    function showMessage(message, isError = false) {

        loginMessage.textContent = message;

        loginMessage.hidden = false;

        loginMessage.classList.toggle(
            "error",
            isError
        );

    }


    function clearMessage() {

        loginMessage.textContent = "";

        loginMessage.hidden = true;

        loginMessage.classList.remove("error");

    }


    /* =====================================
       UPDATE ROLE SELECTION AND BACKGROUND
    ===================================== */

    function updateRoleSelection() {

        const selectedRole = getSelectedRole();

        const content = roleContent[selectedRole];

        if (!content) {
            return;
        }

        // Update background theme.

        document.body.setAttribute(
            "data-role",
            selectedRole
        );

        // Update left-side welcome content.

        portalLabel.textContent = content.label;

        welcomeTitle.textContent = content.title;

        welcomeDescription.textContent =
            content.description;

        // Update login button.

        loginBtn.textContent =
            "Sign in as " + roleNames[selectedRole];

        // Registration is available for students only.

        registerLink.hidden =
            selectedRole !== "student";

        clearMessage();

    }


    roleOptions.forEach(function (role) {

        role.addEventListener(
            "change",
            updateRoleSelection
        );

    });


    /* =====================================
       SHOW AND HIDE PASSWORD
    ===================================== */

    function setPasswordVisibility(isVisible) {

        loginPassword.type =
            isVisible ? "text" : "password";

        togglePassword.setAttribute(
            "aria-label",
            isVisible
                ? "Hide password"
                : "Show password"
        );

        togglePassword.setAttribute(
            "aria-pressed",
            String(isVisible)
        );

        if (isVisible) {

            togglePassword.innerHTML = `

                <svg viewBox="0 0 24 24"
                     fill="none"
                     stroke="currentColor"
                     stroke-width="1.8"
                     aria-hidden="true">

                    <path d="M3 3l18 18"/>

                    <path d="M10.6 10.7a2 2 0 0 0
                             2.7 2.7"/>

                    <path d="M9.9 5.2A11 11 0 0 1
                             12 5c6 0 10 7 10 7
                             a15 15 0 0 1-2 2.8"/>

                    <path d="M6.6 6.6C3.7 8.5
                             2 12 2 12s4 7 10 7
                             a10 10 0 0 0 5.4-1.6"/>

                </svg>

            `;

        } else {

            togglePassword.innerHTML = `

                <svg viewBox="0 0 24 24"
                     fill="none"
                     stroke="currentColor"
                     stroke-width="1.8"
                     aria-hidden="true">

                    <path d="M2 12s4-7 10-7
                             10 7 10 7-4 7-10 7
                             -10-7-10-7Z"/>

                    <circle cx="12"
                            cy="12"
                            r="3"/>

                </svg>

            `;

        }

    }


    togglePassword.addEventListener(
        "click",
        function () {

            setPasswordVisibility(
                loginPassword.type === "password"
            );

        }
    );


    /* =====================================
       REMEMBER ME
    ===================================== */

    rememberMe.checked = false;

    rememberMe.disabled = true;

    rememberMe.title =
        "Remember me is not available in demo mode.";

    const rememberLabel =
        rememberMe.closest("label");

    if (rememberLabel) {

        rememberLabel.title =
            "Remember me is not available in demo mode.";

    }


    /* =====================================
       FORGOT PASSWORD
    ===================================== */

    forgotPassword.addEventListener(
        "click",
        function () {

            showMessage(
                "Password recovery is not available in demo mode."
            );

        }
    );


    /* =====================================
       LOADING STATE WITH ANIMATION
    ===================================== */

    function setLoading(isLoading) {

        isSubmitting = isLoading;

        loginBtn.disabled = isLoading;

        loginEmail.disabled = isLoading;

        loginPassword.disabled = isLoading;

        togglePassword.disabled = isLoading;

        forgotPassword.disabled = isLoading;

        roleOptions.forEach(function (role) {

            role.disabled = isLoading;

        });

        loginForm.setAttribute(
            "aria-busy",
            String(isLoading)
        );

        loginBtn.classList.toggle(
            "is-loading",
            isLoading
        );

        loginBtn.classList.remove("is-success");

        if (isLoading) {

            loginBtn.innerHTML = `

                <span class="login-spinner"
                      aria-hidden="true"></span>

                <span>Signing in...</span>

            `;

        } else {

            loginBtn.textContent =
                "Sign in as " +
                roleNames[getSelectedRole()];

        }

    }


    /* =====================================
       SUCCESSFUL LOGIN PAGE TRANSITION
    ===================================== */

    async function playLoginTransition(dashboard) {

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        loginBtn.classList.remove("is-loading");

        loginBtn.classList.add("is-success");

        loginBtn.innerHTML = `

            <svg class="login-check"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="2.5"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">

                <path d="M5 12l4 4L19 6"/>

            </svg>

            <span>Login Successful</span>

        `;


        // Skip animation for reduced motion.

        if (reducedMotion) {

            window.location.replace(dashboard);

            return;

        }


        // Display successful login briefly.

        await new Promise(function (resolve) {

            setTimeout(resolve, 450);

        });


        // Create dashboard transition overlay.

        const overlay = document.createElement("div");

        overlay.className = "login-transition-overlay";

        overlay.setAttribute("role", "status");

        overlay.innerHTML = `

            <div class="transition-spinner"
                 aria-hidden="true"></div>

            <h2>NexSlot</h2>

            <p>Opening your dashboard...</p>

        `;

        document.body.appendChild(overlay);


        // Allow browser to render the overlay.

        await new Promise(function (resolve) {

            requestAnimationFrame(function () {

                requestAnimationFrame(resolve);

            });

        });


        // Start exit animation.

        document.body.classList.add("login-exit");

        overlay.classList.add("active");


        // Wait for transition to finish.

        await new Promise(function (resolve) {

            setTimeout(resolve, 650);

        });


        // Open the selected dashboard.

        window.location.replace(dashboard);

    }


    /* =====================================
       FRONTEND FORM VALIDATION
    ===================================== */

    function validateLoginForm() {

        const email = loginEmail.value.trim();

        const password = loginPassword.value;

        const role = getSelectedRole();


        // Validate email.

        if (!email) {

            showMessage(
                "Please enter your email address.",
                true
            );

            loginEmail.focus();

            return false;

        }


        if (!loginEmail.validity.valid) {

            showMessage(
                "Please enter a valid email address.",
                true
            );

            loginEmail.focus();

            return false;

        }


        // Validate password.

        if (!password) {

            showMessage(
                "Please enter your password.",
                true
            );

            loginPassword.focus();

            return false;

        }


        // Validate selected role.

        if (!["admin", "instructor", "student"].includes(role)) {

            showMessage(
                "Please select a valid account role.",
                true
            );

            return false;

        }

        return true;

    }


    /* =====================================
       CLEAR MESSAGE WHEN EDITING
    ===================================== */

    loginEmail.addEventListener(
        "input",
        clearMessage
    );

    loginPassword.addEventListener(
        "input",
        clearMessage
    );


    /* =====================================
       FRONTEND DEMO LOGIN SUBMISSION
       NO PHP API REQUEST
    ===================================== */

    loginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            if (isSubmitting) {
                return;
            }

            clearMessage();


            // Validate form.

            if (!validateLoginForm()) {
                return;
            }


            // Get entered credentials.

            const email = loginEmail.value
                .trim()
                .toLowerCase();

            const password = loginPassword.value;

            const role = getSelectedRole();

            const account = demoAccounts[role];

            let loginSuccessful = false;


            // Start loading animation.

            setLoading(true);


            try {

                // Simulate login processing.

                await new Promise(function (resolve) {

                    setTimeout(resolve, 700);

                });


                /* =============================
                   CHECK DEMO CREDENTIALS
                ============================= */

                if (
                    !account ||
                    email !== account.email ||
                    password !== account.password
                ) {

                    showMessage(
                        "Invalid email, password, or selected role.",
                        true
                    );

                    return;

                }


                /* =============================
                   GET DASHBOARD DESTINATION
                ============================= */

                const dashboard = dashboardRoutes[role];


                /* =============================
                   SUCCESSFUL DEMO LOGIN
                ============================= */

                loginPassword.value = "";

                setPasswordVisibility(false);

                clearMessage();

                console.log(
                    "Demo login successful:",
                    role
                );


                /* =============================
                   PLAY TRANSITION AND REDIRECT
                ============================= */

                await playLoginTransition(dashboard);

                loginSuccessful = true;


            } catch (error) {

                console.error(
                    "Demo login error:",
                    error
                );

                showMessage(
                    "Unable to open your dashboard. Please try again.",
                    true
                );


            } finally {

                if (!loginSuccessful) {

                    setLoading(false);

                }

            }

        }
    );


    /* =====================================
       INITIALIZE LOGIN PAGE
    ===================================== */

    loginForm.noValidate = true;

    updateRoleSelection();

    setPasswordVisibility(false);

    setLoading(false);

});
