
/* =========================================
   NEXSLOT - SETTINGS
   JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const $ = id => document.getElementById(id);

    const form = $("settingsForm");

    if (!form) return;

    const saveBtn = $("saveSettingsBtn");
    const discardBtn = $("discardSettingsBtn");
    const saveStatus = $("settingsSaveStatus");

    const navigationButtons = document.querySelectorAll(
        ".settings-nav-btn"
    );

    const panels = document.querySelectorAll(
        "[data-settings-panel]"
    );

const storageKey = "nexslot-admin-preferences";

const validThemes = ["light", "dark", "system"];

const themeInputs = form.querySelectorAll(
    'input[name="themeMode"]'
);

    const systemTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    let profileImage = "";
    let savedProfileImage = "";

    /* =====================================
       EDITABLE SETTINGS FIELDS
    ===================================== */

    const fields = Array.from(
        form.querySelectorAll("input, select, textarea")
    ).filter(field => {

        return (
            !field.disabled &&
            !field.readOnly &&
            field.type !== "file"
        );

    });

    /* =====================================
       LOCAL STORAGE PREFERENCES

       Only non-sensitive personal
       preferences are stored permanently.
    ===================================== */

    const persistentFields = [

        "emailNotifications",
        "systemNotifications",
        "notifyNewAppointment",
        "notifyConfirmation",
        "notifyCancellation",
        "notifyRescheduling",
        "notifyUrgentVacancy",
        "notifyReminders",
        "notifyPayments"

    ];

    /* =====================================
       CATEGORY NAVIGATION
    ===================================== */

    function openPanel(panelName) {

        const target = $(`panel-${panelName}`);

        if (!target) return;

        navigationButtons.forEach(button => {

            const active =
                button.dataset.panel === panelName;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        panels.forEach(panel => {

            panel.hidden =
                panel.dataset.settingsPanel !== panelName;

        });

    }

    navigationButtons.forEach(button => {

        button.addEventListener("click", function () {

            openPanel(button.dataset.panel);

        });

    });


/* =====================================
   THEME MANAGEMENT
===================================== */

function getSelectedTheme() {

    const selected = form.querySelector(
        'input[name="themeMode"]:checked'
    );

    return validThemes.includes(selected?.value)
        ? selected.value
        : "light";

}


function applyTheme(mode) {

    const selectedTheme = validThemes.includes(mode)
        ? mode
        : "light";

    const actualTheme = selectedTheme === "system"
        ? (systemTheme.matches ? "dark" : "light")
        : selectedTheme;

    document.documentElement.dataset.theme = actualTheme;

    document.querySelectorAll(
        "[data-profile-menu] [data-theme-value]"
    ).forEach(button => {

        const active =
            button.dataset.themeValue === selectedTheme;

        button.classList.toggle("active", active);

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

    });

}


themeInputs.forEach(input => {

    input.addEventListener("change", () => {

        applyTheme(getSelectedTheme());

    });

});


systemTheme.addEventListener("change", () => {

    applyTheme(getSelectedTheme());

});


    /* =====================================
       PROFILE PICTURE PREVIEW
    ===================================== */

    const pictureInput = $("profilePicture");
    const avatar = $("settingsAvatar");

    let imageRequest = 0;

function renderProfilePicture() {

    if (!avatar) return;

    avatar.replaceChildren();

        if (profileImage) {

            const image = document.createElement("img");

            image.src = profileImage;
            image.alt = "Administrator profile preview";

            avatar.appendChild(image);

        } else {

            const icon = document.createElement("i");

            icon.setAttribute(
                "data-lucide",
                "user-round"
            );

            avatar.appendChild(icon);

if (typeof window.lucide?.createIcons === "function") {

    window.lucide.createIcons();

}

        }

    }

pictureInput?.addEventListener("change", function () {

        const request = ++imageRequest;

        const file = pictureInput.files[0];

        if (!file) return;

        const allowedTypes = [

            "image/jpeg",
            "image/png",
            "image/webp"

        ];

        if (!allowedTypes.includes(file.type)) {

            showStatus(
                "Please select a JPG, PNG or WEBP image.",
                "error"
            );

            pictureInput.value = "";

            return;

        }

        if (file.size > 2 * 1024 * 1024) {

            showStatus(
                "Profile picture must not exceed 2 MB.",
                "error"
            );

            pictureInput.value = "";

            return;

        }

        const reader = new FileReader();

        reader.onload = function () {

            if (request !== imageRequest) return;

            const testImage = new Image();

            testImage.onload = function () {

                if (request !== imageRequest) return;

                profileImage = reader.result;

                renderProfilePicture();

                updateUnsavedStatus();

            };

            testImage.onerror = function () {

                if (request !== imageRequest) return;

                showStatus(
                    "The selected image could not be opened.",
                    "error"
                );

            };

            testImage.src = reader.result;

        };

        reader.onerror = function () {

            if (request !== imageRequest) return;

            showStatus(
                "Unable to read the selected image.",
                "error"
            );

        };

        reader.readAsDataURL(file);

        pictureInput.value = "";

    });

$("removeProfilePicture")
    ?.addEventListener("click", function () {

            imageRequest++;

            profileImage = "";

            pictureInput.value = "";

            renderProfilePicture();

            updateUnsavedStatus();

        });

    /* =====================================
       CAPTURE SETTINGS VALUES
    ===================================== */

    function getFieldKey(field) {

        return field.id ||
            `${field.name}:${field.value}`;

    }

    function captureSettings() {

        const values = {};

        fields.forEach(field => {

            const key = getFieldKey(field);

            if (
                field.type === "checkbox" ||
                field.type === "radio"
            ) {

                values[key] = field.checked;

            } else {

                values[key] = field.value;

            }

        });

        return values;

    }

    function restoreSettings(values) {

        fields.forEach(field => {

            const key = getFieldKey(field);

            if (!(key in values)) return;

            if (
                field.type === "checkbox" ||
                field.type === "radio"
            ) {

                field.checked = values[key] === true;

            } else {

                field.value = values[key];

            }

        });

    }


/* =====================================
   READ LOCAL PREFERENCES
===================================== */

function getPreferences() {

    try {

        const preferences = JSON.parse(
            localStorage.getItem(storageKey) || "{}"
        );

        return preferences &&
            typeof preferences === "object" &&
            !Array.isArray(preferences)
            ? preferences
            : {};

    } catch (error) {

        console.warn(
            "Unable to load local preferences.",
            error
        );

        return {};

    }

}


/* =====================================
   LOAD SAVED PREFERENCES
===================================== */

function loadPreferences() {

    const preferences = getPreferences();

    persistentFields.forEach(id => {

        const field = $(id);

        if (
            field &&
            typeof preferences[id] === "boolean"
        ) {

            field.checked = preferences[id];

        }

    });

    if (validThemes.includes(preferences.theme)) {

        themeInputs.forEach(input => {

            input.checked =
                input.value === preferences.theme;

        });

    }

}


/* =====================================
   SAVE NON-SENSITIVE PREFERENCES
===================================== */

function savePreferences() {

    const preferences = getPreferences();

    preferences.theme = getSelectedTheme();

    persistentFields.forEach(id => {

        const field = $(id);

        if (field) {

            preferences[id] = field.checked;

        }

    });

    try {

        localStorage.setItem(
            storageKey,
            JSON.stringify(preferences)
        );

        return true;

    } catch (error) {

        console.warn(
            "Unable to save local preferences.",
            error
        );

        return false;

    }

}


    /* =====================================
       SAVE STATUS
    ===================================== */

    function showStatus(message, type = "") {

        saveStatus.textContent = message;

        saveStatus.classList.remove(
            "unsaved",
            "success",
            "error"
        );

        if (type) {

            saveStatus.classList.add(type);

        }

    }

/* =====================================
   INITIAL SETTINGS SNAPSHOT
===================================== */

loadPreferences();

applyTheme(getSelectedTheme());

let savedSettings = captureSettings();



/* =====================================
   PROFILE DROPDOWN THEME SYNCHRONIZATION
===================================== */

document.addEventListener(
    "nexslot:theme-changed",
    function (event) {

        const mode = event.detail?.theme;

        if (!validThemes.includes(mode)) {
            return;
        }

        const persisted =
            event.detail?.persisted === true;

        themeInputs.forEach(input => {

            const selected = input.value === mode;

            input.checked = selected;

            if (persisted) {

                savedSettings[getFieldKey(input)] =
                    selected;

            }

        });

        applyTheme(mode);

        updateUnsavedStatus();

    }
);

    /* =====================================
       UNSAVED CHANGES DETECTION
    ===================================== */

    function hasUnsavedChanges() {

        return (

            JSON.stringify(captureSettings()) !==
            JSON.stringify(savedSettings) ||

            profileImage !== savedProfileImage

        );

    }

    function updateUnsavedStatus() {

        const changed = hasUnsavedChanges();

        saveBtn.disabled = !changed;

        discardBtn.disabled = !changed;

        if (changed) {

            showStatus(
                "You have unsaved changes.",
                "unsaved"
            );

        } else {

            showStatus("No unsaved changes.");

        }

    }

    fields.forEach(field => {

        field.addEventListener(
            "input",
            updateUnsavedStatus
        );

        field.addEventListener(
            "change",
            updateUnsavedStatus
        );

    });

    /* =====================================
       VALIDATION ERROR
    ===================================== */

    function validationError(panel, field, message) {

        openPanel(panel);

        showStatus(message, "error");

        if (field) {

            field.focus();

        }

        return false;

    }

    /* =====================================
       VALIDATE SETTINGS
    ===================================== */

    function validateSettings() {

        /* ACCOUNT INFORMATION */

        if (!$("adminFirstName").value.trim()) {

            return validationError(
                "account",
                $("adminFirstName"),
                "First name is required."
            );

        }

        if (!$("adminLastName").value.trim()) {

            return validationError(
                "account",
                $("adminLastName"),
                "Last name is required."
            );

        }

        const email = $("adminEmail");

        if (
            !email.value.trim() ||
            !email.validity.valid
        ) {

            return validationError(
                "account",
                email,
                "Please enter a valid email address."
            );

        }

        const contact = $("adminContact").value.trim();

        const phonePattern = /^(09\d{9}|\+639\d{9})$/;

        if (contact && !phonePattern.test(contact)) {

            return validationError(
                "account",
                $("adminContact"),
                "Please enter a valid Philippine mobile number."
            );

        }

        /* WORKING DAYS */

        const workingDays = form.querySelectorAll(
            'input[name="workingDays"]:checked'
        );

        if (!workingDays.length) {

            return validationError(
                "availability",
                form.querySelector(
                    'input[name="workingDays"]'
                ),
                "Select at least one working day."
            );

        }

        /* WORKING HOURS */

        const start = $("defaultStartTime").value;
        const end = $("defaultEndTime").value;

        if (!start || !end || start >= end) {

            return validationError(
                "availability",
                $("defaultEndTime"),
                "End time must be later than start time."
            );

        }

        function toMinutes(time) {

            const [hours, minutes] =
                time.split(":").map(Number);

            return hours * 60 + minutes;

        }

        const workingMinutes =
            toMinutes(end) - toMinutes(start);

        const lessonDuration = Number(
            $("defaultLessonDuration").value
        );

        if (workingMinutes < lessonDuration) {

            return validationError(
                "availability",
                $("defaultEndTime"),
                "Working hours must accommodate at least one complete lesson."
            );

        }

        /* STANDBY RECOVERY */

        if (
            $("enableStandbyRecovery").checked &&
            !$("enableAlternativeSchedule").checked
        ) {

            return validationError(
                "recovery",
                $("enableAlternativeSchedule"),
                "Alternative schedule selection is required when Standby Recovery is enabled."
            );

        }

        /* PAYMENT METHODS */

        const paymentMethods = [

            "paymentGCash",
            "paymentMaya",
            "paymentCard",
            "paymentBank",
            "paymentCash"

        ];

        const hasPaymentMethod = paymentMethods.some(
            id => $(id).checked
        );

        if (!hasPaymentMethod) {

            return validationError(
                "payments",
                $("paymentCash"),
                "Enable at least one payment method."
            );

        }

        /* SCHOOL INFORMATION */

        if (!$("schoolName").value.trim()) {

            return validationError(
                "system",
                $("schoolName"),
                "School name is required."
            );

        }

        const schoolEmail = $("schoolEmail");

        if (
            schoolEmail.value &&
            !schoolEmail.validity.valid
        ) {

            return validationError(
                "system",
                schoolEmail,
                "Please enter a valid school email."
            );

        }

        return true;

    }

    /* =====================================
       SAVE SETTINGS
    ===================================== */

    // Custom validation handles fields
    // inside hidden settings panels.

    form.noValidate = true;

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!hasUnsavedChanges()) return;

        if (!validateSettings()) return;

        const stored = savePreferences();

        savedSettings = captureSettings();

        savedProfileImage = profileImage;

        applyTheme(getSelectedTheme());

        saveBtn.disabled = true;

        discardBtn.disabled = true;

        if (stored) {

            showStatus(
                "Preview saved. Theme and notification preferences are saved locally. Other changes are temporary.",
                "success"
            );

        } else {

            showStatus(
                "Changes applied to this page only. Browser storage is unavailable.",
                "error"
            );

        }

    });

    /* =====================================
       DISCARD CHANGES
    ===================================== */

    discardBtn.addEventListener("click", function () {

        if (!hasUnsavedChanges()) return;

        const confirmed = window.confirm(
            "Discard all unsaved settings changes?"
        );

        if (!confirmed) return;

        imageRequest++;

        restoreSettings(savedSettings);

        profileImage = savedProfileImage;

        pictureInput.value = "";

        renderProfilePicture();

        applyTheme(getSelectedTheme());

        updateUnsavedStatus();

        showStatus(
            "Unsaved changes discarded.",
            "success"
        );

    });

    /* =====================================
       UNSAVED CHANGES WARNING
    ===================================== */

    window.addEventListener(
        "beforeunload",
        function (event) {

            if (!hasUnsavedChanges()) return;

            event.preventDefault();

            event.returnValue = "";

        }
    );


/* =====================================
   DIRECT SECTION NAVIGATION
===================================== */

function openRequestedPanel() {

    const requestedPanel = window.location.hash
        .substring(1)
        .toLowerCase();

    const exists = Array.from(panels).some(panel => {

        return panel.dataset.settingsPanel ===
            requestedPanel;

    });

    openPanel(
        exists ? requestedPanel : "account"
    );

}


window.addEventListener(
    "hashchange",
    openRequestedPanel
);


/* =====================================
   INITIALIZE SETTINGS
===================================== */

openRequestedPanel();

renderProfilePicture();

updateUnsavedStatus();

if (typeof window.lucide?.createIcons === "function") {

    window.lucide.createIcons();

}

});



