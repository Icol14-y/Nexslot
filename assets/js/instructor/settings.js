
/* =========================================
   NEXSLOT - INSTRUCTOR SETTINGS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    const form = $("instructorSettingsForm");

if (!form) return;

const instructor =
    window.NexSlotInstructor?.instructor || {};

    const STORAGE_KEY = "nexslot-instructor-preferences";

    const systemTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    const validThemes = ["light", "dark", "system"];

const themeInputs = form.querySelectorAll(
    'input[name="themeMode"]'
);

    const navigationButtons = document.querySelectorAll(
        ".settings-nav-btn[data-panel]"
    );

    const panels = form.querySelectorAll(
        "[data-settings-panel]"
    );

    const saveButton = $("saveInstructorSettings");
    const discardButton = $("discardInstructorSettings");
    const saveStatus = $("instructorSettingsSaveStatus");

    const pictureInput = $("instructorProfilePicture");
    const pictureAvatar = $("instructorSettingsAvatar");
    const pictureMessage = $("instructorPictureMessage");
    const removePictureButton = $("removeInstructorPicture");

    let profilePicture = "";
    let savedPicture = "";
    let savedValues = {};
    let pictureRequest = 0;
    let pictureLoading = false;

    form.noValidate = true;

    /* =====================================
       EDITABLE FIELDS
    ===================================== */

    const editableFields = [...form.querySelectorAll(
        "input, select, textarea"
    )].filter(field =>

        !field.disabled &&
        !field.readOnly &&
        field.type !== "file"

    );

    const notificationIds = [

        "instructorEmailNotifications",
        "instructorSystemNotifications",
        "instructorNotifyNewAppointment",
        "instructorNotifyConfirmation",
        "instructorNotifyCancellation",
        "instructorNotifyRescheduling",
        "instructorNotifyUrgent",
        "instructorNotifyRecovery",
        "instructorNotifyReminders",
        "instructorNotifyMessages",
        "instructorLoginAlerts"

    ];

    /* =====================================
       HELPER FUNCTIONS
    ===================================== */

    function setValue(id, value) {

        const element = $(id);

        if (element) {
            element.value = value ?? "";
        }

    }

function refreshIcons() {

    if (typeof window.lucide?.createIcons === "function") {

        window.lucide.createIcons();

    }

}

    function showSaveStatus(message, type = "") {

        saveStatus.textContent = message;
        saveStatus.className = type;

    }

    /* =====================================
       SETTINGS NAVIGATION
    ===================================== */

    function showPanel(panelName) {

        const exists = [...panels].some(panel =>

            panel.dataset.settingsPanel === panelName

        );

        if (!exists) return;

        panels.forEach(panel => {

            panel.hidden =
                panel.dataset.settingsPanel !== panelName;

        });

        navigationButtons.forEach(button => {

            const active =
                button.dataset.panel === panelName;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    navigationButtons.forEach(button => {

        button.addEventListener("click", function () {

            showPanel(button.dataset.panel);

        });

    });

    function applyURLPanel() {

        const requestedPanel =
            window.location.hash.slice(1);

        if (requestedPanel) {
            showPanel(requestedPanel);
        }

    }

    window.addEventListener(
        "hashchange",
        applyURLPanel
    );

    /* =====================================
       LOAD INSTRUCTOR INFORMATION
    ===================================== */

    function loadInstructorInformation() {

        setValue(
            "instructorFirstName",
            instructor.firstName
        );

        setValue(
            "instructorLastName",
            instructor.lastName
        );

        setValue(
            "instructorEmail",
            instructor.email
        );

        const contact = instructor.contact || "";

        setValue(
            "instructorContact",
            contact === "Not provided" ? "" : contact
        );

        setValue(
            "instructorAccountId",
            instructor.id
        );

        setValue(
            "instructorAccountRole",
            instructor.role || "Instructor"
        );

        setValue(
            "instructorAccountStatus",
            instructor.status
        );

        setValue(
            "instructorSpecialization",
            (instructor.specializations || []).join(", ")
        );

    }

    /* =====================================
       LOAD DEFAULT WORKING SCHEDULE
    ===================================== */

    function loadAvailability() {

        const availability = instructor.availability;

        if (!availability) return;

        const dayNames = [

            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"

        ];

        const workingDays =
            availability.workingDays || [];

        const daysOff = dayNames.filter(
            (_, index) => !workingDays.includes(index)
        );

        const workingDayText = workingDays
            .map(day => dayNames[day])
            .filter(Boolean)
            .join(", ");

        const isMondayToFriday =

            workingDays.length === 5 &&

            [1, 2, 3, 4, 5].every(
                day => workingDays.includes(day)
            );

        setValue(

            "instructorWorkingDays",

            isMondayToFriday
                ? "Monday – Friday"
                : workingDayText || "Not configured"

        );

        setValue(
            "instructorDaysOff",
            daysOff.join(", ") || "None"
        );

        setValue(
            "instructorWorkingStart",
            availability.startTime
        );

        setValue(
            "instructorWorkingEnd",
            availability.endTime
        );

        const duration = availability.lessonDuration;

        setValue(

            "instructorLessonDuration",

            duration
                ? `${duration / 60} hour(s) per session`
                : "Not configured"

        );

    }


/* =====================================
   APPEARANCE SETTINGS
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

    /* Synchronize profile dropdown */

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
   READ LOCAL PREFERENCES
===================================== */

function getPreferences() {

    try {

        const preferences = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "{}"
        );

        return preferences &&
            typeof preferences === "object" &&
            !Array.isArray(preferences)
            ? preferences
            : {};

    } catch (error) {

        console.warn(
            "Unable to load instructor preferences.",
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

    const theme = validThemes.includes(preferences.theme)
        ? preferences.theme
        : "light";

    themeInputs.forEach(input => {

        input.checked = input.value === theme;

    });

    notificationIds.forEach(id => {

        const field = $(id);

        const savedPreference =
            preferences.notifications?.[id];

        if (
            field &&
            typeof savedPreference === "boolean"
        ) {

            field.checked = savedPreference;

        }

    });

    applyTheme(theme);

}


/* =====================================
   SAVE LOCAL PREFERENCES
===================================== */

function savePreferences() {

    const preferences = getPreferences();

    const existingNotifications =
        preferences.notifications;

    const notifications =
        existingNotifications &&
        typeof existingNotifications === "object" &&
        !Array.isArray(existingNotifications)
            ? { ...existingNotifications }
            : {};

    notificationIds.forEach(id => {

        const field = $(id);

        if (field) {

            notifications[id] = field.checked;

        }

    });

    preferences.theme = getSelectedTheme();

    preferences.notifications = notifications;

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(preferences)
        );

        return true;

    } catch (error) {

        console.warn(
            "Unable to save instructor preferences.",
            error
        );

        return false;

    }

}

    /* =====================================
       PROFILE PICTURE
    ===================================== */

    function showPictureMessage(message, type = "") {

        pictureMessage.textContent = message;

        pictureMessage.className =
            `settings-help ${type}`;

        pictureMessage.hidden = !message;

    }

    function renderProfilePicture() {

        pictureAvatar.replaceChildren();

        if (profilePicture) {

            const image = document.createElement("img");

            image.src = profilePicture;
            image.alt = "Instructor profile picture preview";

            pictureAvatar.appendChild(image);

        } else {

            const icon = document.createElement("i");

            icon.setAttribute(
                "data-lucide",
                "user-round"
            );

            pictureAvatar.appendChild(icon);

        }

        removePictureButton.disabled =
            !profilePicture && !pictureLoading;

        refreshIcons();

    }

    pictureInput.addEventListener("change", async function () {

        const file = pictureInput.files[0];

        if (!file) return;

        const request = ++pictureRequest;

        pictureLoading = false;

        const allowedTypes = [

            "image/jpeg",
            "image/png",
            "image/webp"

        ];

        if (!allowedTypes.includes(file.type)) {

            showPictureMessage(
                "Please select a JPG, PNG, or WEBP image.",
                "error"
            );

            pictureInput.value = "";

            renderProfilePicture();
            updateUnsavedState();

            return;

        }

        if (file.size > 2 * 1024 * 1024) {

            showPictureMessage(
                "The profile picture must not exceed 2 MB.",
                "error"
            );

            pictureInput.value = "";

            renderProfilePicture();
            updateUnsavedState();

            return;

        }

        pictureLoading = true;

        showPictureMessage("Loading image preview...");

        renderProfilePicture();
        updateUnsavedState();

        try {

            const imageData = await new Promise(
                (resolve, reject) => {

                    const reader = new FileReader();

                    reader.onload = () =>
                        resolve(reader.result);

                    reader.onerror = reject;

                    reader.readAsDataURL(file);

                }
            );

            const image = new Image();

            image.src = imageData;

            await image.decode();

            if (request !== pictureRequest) return;

            profilePicture = imageData;

            showPictureMessage(
                "Profile picture preview updated.",
                "success"
            );

        } catch (error) {

            if (request !== pictureRequest) return;

            showPictureMessage(
                "Unable to read the selected image.",
                "error"
            );

        } finally {

            if (request === pictureRequest) {

                pictureLoading = false;

                pictureInput.value = "";

                renderProfilePicture();

                updateUnsavedState();

            }

        }

    });

    removePictureButton.addEventListener("click", function () {

        pictureRequest++;

        pictureLoading = false;

        profilePicture = "";

        pictureInput.value = "";

        showPictureMessage(
            "Profile picture removed from preview."
        );

        renderProfilePicture();

        updateUnsavedState();

    });

    /* =====================================
       KEYBOARD ACCESS FOR UPLOAD
    ===================================== */

    const uploadLabel = form.querySelector(
        'label[for="instructorProfilePicture"]'
    );

    if (uploadLabel) {

        uploadLabel.tabIndex = 0;

        uploadLabel.setAttribute("role", "button");

        uploadLabel.addEventListener("keydown", event => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                pictureInput.click();

            }

        });

    }

    /* =====================================
       CAPTURE CURRENT FORM VALUES
    ===================================== */

    function getFieldKey(field) {

        return field.id ||
            `${field.name}:${field.value}`;

    }

    function captureValues() {

        const values = {};

        editableFields.forEach(field => {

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

    function restoreValues(values) {

        editableFields.forEach(field => {

            const key = getFieldKey(field);

            if (!(key in values)) return;

            if (
                field.type === "checkbox" ||
                field.type === "radio"
            ) {

                field.checked = values[key];

            } else {

                field.value = values[key];

            }

        });

    }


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

                savedValues[getFieldKey(input)] =
                    selected;

            }

        });

        applyTheme(mode);

        updateUnsavedState();

    }
);


    /* =====================================
       UNSAVED CHANGES DETECTION
    ===================================== */

    function hasUnsavedChanges() {

        return (

            JSON.stringify(captureValues()) !==

            JSON.stringify(savedValues)

        ) || profilePicture !== savedPicture;

    }

    function updateUnsavedState() {

        const changed = hasUnsavedChanges();

        saveButton.disabled =
            !changed || pictureLoading;

        discardButton.disabled =
            !changed && !pictureLoading;

        if (pictureLoading) {

            showSaveStatus(
                "Preparing profile picture..."
            );

        } else if (changed) {

            showSaveStatus(
                "You have unsaved changes.",
                "unsaved"
            );

        } else {

            showSaveStatus(
                "No unsaved changes."
            );

        }

    }

    form.addEventListener("input", function (event) {

        event.target.removeAttribute("aria-invalid");

        if (event.target.type !== "file") {

            updateUnsavedState();

        }

    });

    form.addEventListener("change", function (event) {

        if (event.target.type !== "file") {

            updateUnsavedState();

        }

    });

    /* =====================================
       PERSONAL INFORMATION VALIDATION
    ===================================== */

    function showValidationError(field, message) {

        showPanel("account");

        field.setAttribute("aria-invalid", "true");

        field.focus();

        showSaveStatus(message, "error");

        return false;

    }

    function validatePersonalInformation() {

        const firstName = $("instructorFirstName");
        const lastName = $("instructorLastName");
        const email = $("instructorEmail");
        const contact = $("instructorContact");

        if (!firstName.value.trim()) {

            return showValidationError(
                firstName,
                "Please enter your first name."
            );

        }

        if (!lastName.value.trim()) {

            return showValidationError(
                lastName,
                "Please enter your last name."
            );

        }

        if (
            !email.value.trim() ||
            !email.validity.valid
        ) {

            return showValidationError(
                email,
                "Please enter a valid email address."
            );

        }

        const contactNumber = contact.value.trim();

        const phonePattern =
            /^(09\d{9}|\+639\d{9})$/;

        if (
            contactNumber &&
            !phonePattern.test(contactNumber)
        ) {

            return showValidationError(
                contact,
                "Please enter a valid Philippine mobile number."
            );

        }

        return true;

    }

    /* =====================================
       SAVE SETTINGS
    ===================================== */

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        if (pictureLoading || !hasUnsavedChanges()) {
            return;
        }

        const accountFieldIds = [
    "instructorFirstName",
    "instructorLastName",
    "instructorEmail",
    "instructorContact"
];

const accountChanged = accountFieldIds.some(id => {

    const field = $(id);

    return field &&
        Object.prototype.hasOwnProperty.call(
            savedValues,
            id
        ) &&
        field.value !== savedValues[id];

});

if (
    accountChanged &&
    !validatePersonalInformation()
) {

    return;

}

        const preferencesSaved = savePreferences();

        if (!preferencesSaved) {

            showSaveStatus(
                "Unable to save preferences. Please try again.",
                "error"
            );

            return;

        }

        if (accountChanged) {

    accountFieldIds.forEach(id => {

        const field = $(id);

        if (field) {

            field.value = field.value.trim();

        }

    });

}

        savedValues = captureValues();

        savedPicture = profilePicture;

        applyTheme(getSelectedTheme());

        saveButton.disabled = true;

        discardButton.disabled = true;

        showSaveStatus(

            "Preferences saved locally. Account changes are preview only.",

            "success"

        );

    });

    /* =====================================
       DISCARD CHANGES
    ===================================== */

    discardButton.addEventListener("click", function () {

        if (!hasUnsavedChanges() && !pictureLoading) {
            return;
        }

        const confirmed = window.confirm(

            "Discard all unsaved settings changes?"

        );

        if (!confirmed) return;

        pictureRequest++;

        pictureLoading = false;

        restoreValues(savedValues);

        profilePicture = savedPicture;

        pictureInput.value = "";

        editableFields.forEach(field => {

            field.removeAttribute("aria-invalid");

        });

        showPictureMessage("");

        renderProfilePicture();

        applyTheme(getSelectedTheme());

        updateUnsavedState();

        showSaveStatus(
            "Unsaved changes discarded."
        );

    });

    /* =====================================
       UNSAVED CHANGES WARNING
    ===================================== */

    window.addEventListener("beforeunload", function (event) {

        if (hasUnsavedChanges() || pictureLoading) {

            event.preventDefault();

            event.returnValue = "";

        }

    });

    /* =====================================
       INITIALIZE SETTINGS
    ===================================== */

    loadInstructorInformation();

    loadAvailability();

    loadPreferences();

    savedValues = captureValues();

    savedPicture = profilePicture;

    renderProfilePicture();

    applyURLPanel();

    updateUnsavedState();

    refreshIcons();

});
