
/* =============================================
   NEXSLOT - SHARED PROFILE MODULE
   ADMIN | INSTRUCTOR | STUDENT
   FRONTEND PROTOTYPE
============================================= */

(function () {

    "use strict";

    let currentProfile = null;

    /* =========================================
       DEMO PROFILE DATA
    ========================================= */

    const profiles = {

        admin: {
            user_id: 1,
            first_name: "Demo",
            middle_name: "",
            last_name: "Admin",
            full_name: "Demo Admin",
            email: "admin@example.com",
            contact_number: "",
            role: "admin",
            status: "active"
        },

        instructor: {
            user_id: 2,
            first_name: "Demo",
            middle_name: "",
            last_name: "Instructor",
            full_name: "Demo Instructor",
            email: "instructor@example.com",
            contact_number: "",
            instructor_number: "INS-001",
            employment_status: "active",
            role: "instructor",
            status: "active"
        },

        student: {
            user_id: 3,
            first_name: "Demo",
            middle_name: "",
            last_name: "Student",
            full_name: "Demo Student",
            email: "student@example.com",
            contact_number: "",
            student_number: "STU-001",
            role: "student",
            status: "active"
        }

    };

    /* =========================================
       DETECT PORTAL ROLE
    ========================================= */

    function getPortalRole() {

        const path = window.location.pathname
            .split("/");

        return Object.keys(profiles).find(
            role => path.includes(role)
        ) || null;

    }

    /* =========================================
       GET FRONTEND PROFILE
    ========================================= */

    function getProfile() {

        const role = getPortalRole();

        return role
            ? { ...profiles[role] }
            : null;

    }

    /* =========================================
       FORMAT TEXT
    ========================================= */

    function formatText(value) {

        return value === null ||
               value === undefined ||
               value === ""
            ? "Not provided"
            : String(value);

    }

    /* =========================================
       FORMAT ROLE
    ========================================= */

    function formatRole(role) {

        const roles = {
            admin: "Administrator",
            instructor: "Instructor",
            student: "Student"
        };

        return roles[role] || "Unknown";

    }

    /* =========================================
       FORMAT STATUS
    ========================================= */

    function formatStatus(status) {

        if (!status) return "Not provided";

        return String(status)
            .replace(/_/g, " ")
            .replace(/\b\w/g, letter =>
                letter.toUpperCase()
            );

    }

    /* =========================================
       FORMAT DATE
    ========================================= */

    function formatDate(value, includeTime = false) {

        if (!value) return "Not available";

        let normalized = String(value)
            .replace(" ", "T");

        if (/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {

            normalized += "T00:00:00+08:00";

        } else if (!/(Z|[+-]\d{2}:\d{2})$/i.test(normalized)) {

            normalized += "+08:00";

        }

        const date = new Date(normalized);

        if (Number.isNaN(date.getTime())) {

            return "Not available";

        }

        const options = {
            year: "numeric",
            month: "long",
            day: "numeric",
            timeZone: "Asia/Manila"
        };

        if (includeTime) {

            options.hour = "numeric";
            options.minute = "2-digit";
            options.hour12 = true;

        }

        return new Intl.DateTimeFormat(
            "en-PH",
            options
        ).format(date);

    }

    /* =========================================
       UPDATE PROFILE ELEMENTS
    ========================================= */

    function updateField(
        field,
        value,
        displayValue = null
    ) {

        document.querySelectorAll(
            `[data-profile-field="${field}"]`
        ).forEach(element => {

            if (element.matches("input, textarea, select")) {

                element.value = value ?? "";

            } else {

                element.textContent =
                    displayValue ?? formatText(value);

            }

        });

    }

    /* =========================================
       RENDER PROFILE
    ========================================= */

    function renderProfile(profile) {

        const fields = [
            "first_name",
            "middle_name",
            "last_name",
            "full_name",
            "email",
            "contact_number",
            "student_number",
            "instructor_number"
        ];

        fields.forEach(field => {

            updateField(field, profile[field]);

        });

        updateField(
            "role",
            profile.role,
            formatRole(profile.role)
        );

        updateField(
            "status",
            profile.status,
            formatStatus(profile.status)
        );

        updateField(
            "employment_status",
            profile.employment_status,
            formatStatus(profile.employment_status)
        );

        updateField(
            "created_at",
            profile.created_at,
            formatDate(profile.created_at)
        );

        updateField(
            "date_hired",
            profile.date_hired,
            formatDate(profile.date_hired)
        );

        updateField(
            "last_login_at",
            profile.last_login_at,
            formatDate(profile.last_login_at, true)
        );

        updateField(
            "email_verified_at",
            profile.email_verified_at,
            profile.email_verified_at
                ? formatDate(profile.email_verified_at)
                : "Not verified"
        );

    }

    /* =========================================
       LOAD PROFILE
    ========================================= */

    async function loadProfile() {

        currentProfile = getProfile();

        if (!currentProfile) return;

        renderProfile(currentProfile);

    }

    /* =========================================
       INITIALIZE
    ========================================= */

    function initialize() {

        if (!window.location.pathname.endsWith("/profile.html")) {

            return;

        }

        loadProfile();

    }

    /* =========================================
       SHARED PROFILE MODULE
    ========================================= */

    window.NexSlotProfile = Object.freeze({

        loadProfile,

        getCurrentProfile() {

            return currentProfile
                ? { ...currentProfile }
                : null;

        }

    });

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
