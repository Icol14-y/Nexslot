
/* =========================================
   NEXSLOT - STUDENT REGISTRATION
   BACKEND INTEGRATION
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    // =====================================
    // GET HTML ELEMENTS
    // =====================================

    const registerForm = document.getElementById("registerForm");

    const firstName = document.getElementById("firstName");
    const lastName = document.getElementById("lastName");
    const registerEmail = document.getElementById("registerEmail");
    const contactNumber = document.getElementById("contactNumber");

    const registerPassword = document.getElementById("registerPassword");
    const confirmPassword = document.getElementById("confirmPassword");

    const agreeTerms = document.getElementById("agreeTerms");
    const registerBtn = document.getElementById("registerBtn");
    const registerMessage = document.getElementById("registerMessage");

    const termsBtn = document.getElementById("termsBtn");
    const privacyBtn = document.getElementById("privacyBtn");

    const passwordToggles = document.querySelectorAll(
        ".password-toggle"
    );

    const API_URL = "../api/auth/register.php";

    let isSubmitting = false;
    let registrationCompleted = false;

    const validationFields = [
        firstName,
        lastName,
        registerEmail,
        contactNumber,
        registerPassword,
        confirmPassword,
        agreeTerms
    ];

    const fieldMap = {
        first_name: firstName,
        last_name: lastName,
        email: registerEmail,
        contact_number: contactNumber,
        password: registerPassword,
        confirm_password: confirmPassword,
        terms_accepted: agreeTerms
    };

    registerForm.noValidate = true;

    // =====================================
    // SHOW FIELD ERROR
    // =====================================

    function showFieldError(field, message) {

        const errorElement = document.getElementById(
            field.id + "Error"
        );

        field.classList.add("invalid");

        field.setAttribute("aria-invalid", "true");

        if (errorElement) {

            errorElement.textContent = message;
            errorElement.hidden = false;

            field.setAttribute(
                "aria-describedby",
                field === registerPassword
                    ? "passwordHint " + errorElement.id
                    : errorElement.id
            );
        }
    }

    // =====================================
    // CLEAR FIELD ERROR
    // =====================================

    function clearFieldError(field) {

        const errorElement = document.getElementById(
            field.id + "Error"
        );

        field.classList.remove("invalid");

        field.removeAttribute("aria-invalid");

        if (field === registerPassword) {

            field.setAttribute(
                "aria-describedby",
                "passwordHint"
            );

        } else {

            field.removeAttribute("aria-describedby");
        }

        if (errorElement) {

            errorElement.textContent = "";
            errorElement.hidden = true;
        }
    }

    // =====================================
    // REGISTRATION MESSAGE
    // =====================================

    function showMessage(message, isError = false) {

        registerMessage.textContent = message;

        registerMessage.hidden = false;

        registerMessage.classList.toggle(
            "error",
            isError
        );
    }

    function clearMessage() {

        registerMessage.textContent = "";
        registerMessage.hidden = true;

        registerMessage.classList.remove("error");
    }

    // =====================================
    // VALIDATE NAME
    // =====================================

    function isValidName(value) {

        const name = value.trim();

        return Array.from(name).length <= 100 &&
            /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u.test(name);
    }

    // =====================================
    // NORMALIZE CONTACT NUMBER
    // =====================================

    function normalizeContactNumber(value) {

        let number = value.trim().replace(
            /[\s()-]+/g,
            ""
        );

        if (/^09\d{9}$/.test(number)) {

            number = "+63" + number.substring(1);

        } else if (/^639\d{9}$/.test(number)) {

            number = "+" + number;
        }

        return number;
    }

    // =====================================
    // VALIDATE PHILIPPINE MOBILE NUMBER
    // =====================================

    function isValidContactNumber(value) {

        return /^\+639\d{9}$/.test(
            normalizeContactNumber(value)
        );
    }

    // =====================================
    // VALIDATE INDIVIDUAL FIELDS
    // =====================================

    function validateField(field) {

        clearFieldError(field);

        switch (field.id) {

            // FIRST NAME

            case "firstName":

                if (!field.value.trim()) {

                    showFieldError(
                        field,
                        "Please enter your first name."
                    );

                    return false;
                }

                if (!isValidName(field.value)) {

                    showFieldError(
                        field,
                        "Please enter a valid first name."
                    );

                    return false;
                }

                break;

            // LAST NAME

            case "lastName":

                if (!field.value.trim()) {

                    showFieldError(
                        field,
                        "Please enter your last name."
                    );

                    return false;
                }

                if (!isValidName(field.value)) {

                    showFieldError(
                        field,
                        "Please enter a valid last name."
                    );

                    return false;
                }

                break;

            // EMAIL ADDRESS

            case "registerEmail":

                if (!field.value.trim()) {

                    showFieldError(
                        field,
                        "Please enter your email address."
                    );

                    return false;
                }

                if (
                    !field.validity.valid ||
                    new TextEncoder().encode(
                        field.value.trim()
                    ).length > 255
                ) {

                    showFieldError(
                        field,
                        "Please enter a valid email address."
                    );

                    return false;
                }

                break;

            // CONTACT NUMBER

            case "contactNumber":

                if (!field.value.trim()) {

                    showFieldError(
                        field,
                        "Please enter your contact number."
                    );

                    return false;
                }

                if (!isValidContactNumber(field.value)) {

                    showFieldError(
                        field,
                        "Enter a valid Philippine mobile number."
                    );

                    return false;
                }

                break;

            // PASSWORD

            case "registerPassword":

                if (!field.value.trim()) {

                    showFieldError(
                        field,
                        "Please create a password."
                    );

                    return false;
                }

                if (Array.from(field.value).length < 12) {

                    showFieldError(
                        field,
                        "Password must contain at least 12 characters."
                    );

                    return false;
                }

                if (
                    new TextEncoder().encode(
                        field.value
                    ).length > 72
                ) {

                    showFieldError(
                        field,
                        "Password must not exceed 72 bytes."
                    );

                    return false;
                }

                if (field.value.includes("\0")) {

                    showFieldError(
                        field,
                        "Password contains an invalid character."
                    );

                    return false;
                }

                break;

            // CONFIRM PASSWORD

            case "confirmPassword":

                if (!field.value) {

                    showFieldError(
                        field,
                        "Please confirm your password."
                    );

                    return false;
                }

                if (field.value !== registerPassword.value) {

                    showFieldError(
                        field,
                        "Passwords do not match."
                    );

                    return false;
                }

                break;

            // TERMS AGREEMENT

            case "agreeTerms":

                if (!field.checked) {

                    showFieldError(
                        field,
                        "You must accept the Terms and Conditions."
                    );

                    return false;
                }

                break;
        }

        return true;
    }

    // =====================================
    // FOCUS INVALID FIELD
    // =====================================

    function focusInvalidField(field) {

        if (!field) {
            return;
        }

        field.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        field.focus({
            preventScroll: true
        });
    }

    // =====================================
    // REAL-TIME FIELD VALIDATION
    // =====================================

    validationFields.forEach(function (field) {

        if (field.type === "checkbox") {

            field.addEventListener("change", function () {

                validateField(field);
                clearMessage();
            });

        } else {

            field.addEventListener("blur", function () {

                validateField(field);
            });

            field.addEventListener("input", function () {

                clearMessage();

                if (field.classList.contains("invalid")) {

                    validateField(field);
                }
            });
        }
    });

    // =====================================
    // RECHECK CONFIRM PASSWORD
    // =====================================

    registerPassword.addEventListener("input", function () {

        if (confirmPassword.value) {

            validateField(confirmPassword);
        }
    });

    // =====================================
    // SHOW AND HIDE PASSWORD
    // =====================================

    passwordToggles.forEach(function (button) {

        button.addEventListener("click", function () {

            const targetId = button.dataset.target;

            const passwordInput =
                document.getElementById(targetId);

            const isHidden =
                passwordInput.type === "password";

            passwordInput.type =
                isHidden ? "text" : "password";

            button.setAttribute(
                "aria-label",
                isHidden ? "Hide password" : "Show password"
            );

            button.setAttribute(
                "aria-pressed",
                String(isHidden)
            );

            if (isHidden) {

                button.innerHTML = `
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

                button.innerHTML = `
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
        });
    });

    // =====================================
    // TERMS AND CONDITIONS
    // =====================================

    termsBtn.addEventListener("click", function (event) {

        event.preventDefault();

        showMessage(
            "The official Terms and Conditions " +
            "will be available once approved " +
            "by Success Driving School."
        );
    });

    // =====================================
    // PRIVACY POLICY
    // =====================================

    privacyBtn.addEventListener("click", function (event) {

        event.preventDefault();

        showMessage(
            "The official Privacy Policy " +
            "will be available before the " +
            "system is released for actual use."
        );
    });

    // =====================================
    // SUBMISSION LOADING STATE
    // =====================================

    function setSubmitting(submitting) {

        isSubmitting = submitting;

        registerBtn.disabled =
            submitting || registrationCompleted;

        registerForm.setAttribute(
            "aria-busy",
            String(submitting)
        );

        registerBtn.textContent = registrationCompleted
            ? "Account Created"
            : submitting
                ? "Creating Account..."
                : "Create Account";

        validationFields.forEach(function (field) {

            field.disabled =
                submitting || registrationCompleted;
        });

        passwordToggles.forEach(function (button) {

            button.disabled =
                submitting || registrationCompleted;
        });

        termsBtn.disabled =
            submitting || registrationCompleted;

        privacyBtn.disabled =
            submitting || registrationCompleted;
    }

    // =====================================
    // HANDLE BACKEND VALIDATION ERRORS
    // =====================================

    function handleBackendErrors(errors) {

        let firstInvalidField = null;

        Object.entries(errors).forEach(function ([key, message]) {

            const field = fieldMap[key];

            if (field && typeof message === "string") {

                showFieldError(field, message);

                if (!firstInvalidField) {

                    firstInvalidField = field;
                }
            }
        });

        focusInvalidField(firstInvalidField);
    }

    // =====================================
    // REGISTRATION FORM SUBMISSION
    // =====================================

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (isSubmitting || registrationCompleted) {
            return;
        }

        clearMessage();

        let firstInvalidField = null;

        // Validate all required fields.

        validationFields.forEach(function (field) {

            const isValid = validateField(field);

            if (!isValid && !firstInvalidField) {

                firstInvalidField = field;
            }
        });

        if (firstInvalidField) {

            showMessage(
                "Please complete all required fields correctly.",
                true
            );

            focusInvalidField(firstInvalidField);

            return;
        }

        // Prepare data for the PHP registration API.

        const registrationData = {

            first_name: firstName.value.trim(),

            middle_name: null,

            last_name: lastName.value.trim(),

            email: registerEmail.value.trim().toLowerCase(),

            contact_number: normalizeContactNumber(
                contactNumber.value
            ),

            password: registerPassword.value,

            confirm_password: confirmPassword.value,

            terms_accepted: agreeTerms.checked
        };

        setSubmitting(true);

        try {

            // Send registration request to PHP backend.

            const response = await fetch(API_URL, {

                method: "POST",

                headers: {

                    "Content-Type": "application/json",

                    "Accept": "application/json"
                },

                credentials: "same-origin",

                cache: "no-store",

                body: JSON.stringify(registrationData)
            });

            // Read the API response.

            let result;

            try {

                result = await response.json();

            } catch {

                showMessage(
                    "The server returned an invalid response. " +
                    "Please check the server connection.",
                    true
                );

                return;
            }

            // Handle unsuccessful registration.

            if (!response.ok || result.success !== true) {

                setSubmitting(false);

                showMessage(
                    result.message ||
                    "Registration could not be completed.",
                    true
                );

                if (result.errors) {

                    handleBackendErrors(result.errors);
                }

                return;
            }

            // Confirm successful account creation.

            if (
                response.status !== 201 ||
                !result.data ||
                !result.data.student_number
            ) {

                showMessage(
                    "Unable to confirm account creation. " +
                    "Please contact the administrator.",
                    true
                );

                return;
            }

            registrationCompleted = true;

            const studentNumber =
                result.data.student_number;

            // Clear registration information.

            registerForm.reset();

            validationFields.forEach(function (field) {

                clearFieldError(field);
            });

            // Restore hidden password fields.

            passwordToggles.forEach(function (button) {

                const passwordInput = document.getElementById(
                    button.dataset.target
                );

                if (passwordInput.type === "text") {

                    button.click();
                }
            });

            // Show successful registration message.

            showMessage(
                "Registration successful! " +
                "Your Student Number is " +
                studentNumber +
                ". Your account is pending activation."
            );

            registerMessage.scrollIntoView({

                behavior: "smooth",

                block: "center"
            });

        } catch (error) {

            showMessage(
                "Unable to confirm registration. " +
                "Please check your server connection " +
                "before trying again.",
                true
            );

        } finally {

            setSubmitting(false);
        }
    });

    // =====================================
    // INITIALIZE REGISTRATION PAGE
    // =====================================

    registerBtn.disabled = false;

});
