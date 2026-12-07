
/* =========================================
   NEXSLOT - STUDENT SETTINGS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

const form = $("studentSettingsForm");

if (!form) return;

const student = {
    ...(window.NexSlotStudent?.student || {})
};

const STORAGE_KEY = "nexslot-student-preferences";

const validThemes = ["light", "dark", "system"];

    /* =====================================
       SETTINGS ELEMENTS
    ===================================== */

    const tabs = document.querySelectorAll(
        ".student-settings-tab"
    );

    const panels = document.querySelectorAll(
        "[data-settings-panel]"
    );

    const themeInputs = document.querySelectorAll(
        'input[name="studentTheme"]'
    );

    const firstName = $("settingsFirstName");
    const lastName = $("settingsLastName");
    const email = $("settingsEmail");
    const contact = $("settingsContact");

    const photoInput = $("studentPhotoInput");
    const photoPreview = $("studentProfilePreview");
    const initials = $("settingsStudentInitials");

    const saveButton = $("saveStudentSettings");
    const discardButton = $("discardStudentSettings");
    const saveBar = $("studentSettingsSaveBar");

    let currentPhoto = "";
    let savedPhoto = "";
    let toastTimer;
    let photoReadVersion = 0;

let photoLoading = false;

    const systemTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    /* =====================================
       NOTIFICATION PREFERENCES
    ===================================== */

    const notificationFields = {

        appointmentConfirmation:
            "notifyAppointmentConfirmation",

        appointmentReminder:
            "notifyAppointmentReminder",

        rescheduleUpdate:
            "notifyRescheduleUpdate",

        cancellationUpdate:
            "notifyCancellationUpdate",

        standbyRecovery:
            "notifyStandbyRecovery",

        paymentUpdate:
            "notifyPaymentUpdate",

        supportUpdate:
            "notifySupportUpdate",

        newMessage:
            "notifyNewMessage",

        email:
            "notifyEmail"

    };

    const defaultNotifications = Object.fromEntries(

        Object.keys(notificationFields).map(
            key => [key, true]
        )

    );

    /* =====================================
       GENERAL HELPERS
    ===================================== */

    function setText(id, value) {

        const element = $(id);

        if (element) {
            element.textContent = value;
        }

    }

function refreshIcons() {

    if (typeof window.lucide?.createIcons === "function") {

        window.lucide.createIcons();

    }

}

    function createIcon(name) {

        const icon = document.createElement("i");

        icon.setAttribute("data-lucide", name);

        return icon;

    }


/* =====================================
   READ LOCAL PREFERENCES
===================================== */

function getStoredPreferences() {

    try {

        const stored = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "{}"
        );

        return stored &&
            typeof stored === "object" &&
            !Array.isArray(stored)
                ? stored
                : {};

    } catch (error) {

        console.warn(
            "Unable to load student preferences.",
            error
        );

        return {};

    }

}


/* =====================================
   LOAD SAVED PREFERENCES
===================================== */

function loadPreferences() {

    const stored = getStoredPreferences();

    const notifications = {
        ...defaultNotifications
    };

    Object.keys(notifications).forEach(key => {

        if (
            typeof stored.notifications?.[key] === "boolean"
        ) {

            notifications[key] =
                stored.notifications[key];

        }

    });

    return {

        theme: validThemes.includes(stored.theme)
            ? stored.theme
            : "light",

        notifications

    };

}


/* =====================================
   SAVE LOCAL PREFERENCES
===================================== */

function savePreferences(preferences) {

    const stored = getStoredPreferences();

    const existingNotifications =
        stored.notifications;

    const notifications =
        existingNotifications &&
        typeof existingNotifications === "object" &&
        !Array.isArray(existingNotifications)
            ? { ...existingNotifications }
            : {};

    stored.theme = preferences.theme;

    stored.notifications = {
        ...notifications,
        ...preferences.notifications
    };

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(stored)
        );

        return true;

    } catch (error) {

        console.warn(
            "Unable to save student preferences.",
            error
        );

        return false;

    }

}


    let savedPreferences = loadPreferences();

    let savedAccount = {

        firstName: student.firstName || "",

        lastName: student.lastName || "",

        email: student.email || "",

        contact:

            student.contact === "Not provided"

                ? ""

                : student.contact || ""

    };

    /* =====================================
       SETTINGS NAVIGATION
    ===================================== */

    function openPanel(panelName, updateHash = true) {

        const validPanels = [

            "account",

            "appearance",

            "notifications",

            "security"

        ];

        if (!validPanels.includes(panelName)) {
            panelName = "account";
        }

        tabs.forEach(tab => {

            const active =
                tab.dataset.panel === panelName;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        panels.forEach(panel => {

            panel.hidden =
                panel.dataset.settingsPanel !== panelName;

        });

        if (updateHash) {

            history.replaceState(
                null,
                "",
                "#" + panelName
            );

        }

        refreshIcons();

    }

    tabs.forEach(tab => {

        tab.disabled = false;

        tab.addEventListener("click", () => {

            openPanel(tab.dataset.panel);

        });

    });

    window.addEventListener("hashchange", () => {

        openPanel(
            location.hash.substring(1),
            false
        );

    });

    /* =====================================
       ACCOUNT INFORMATION
    ===================================== */

    function populateAccount() {

        firstName.value = savedAccount.firstName;

        lastName.value = savedAccount.lastName;

        email.value = savedAccount.email;

        contact.value = savedAccount.contact;

        $("settingsStudentId").value =
            student.id || "Not provided";

        $("settingsAccountType").value =
            student.type || "Registered Student";

        $("settingsAccountRole").value =
            student.role || "Student";

        $("settingsAccountStatus").value =
            student.status || "Active";

        updateInitials();

    }

    function getAccountValues() {

        return {

            firstName: firstName.value.trim(),

            lastName: lastName.value.trim(),

            email: email.value.trim(),

            contact: contact.value.trim()

        };

    }

    function updateInitials() {

        const first = firstName.value.trim();

        const last = lastName.value.trim();

        initials.textContent = (

            (first.charAt(0) || "") +

            (last.charAt(0) || "")

        ).toUpperCase() || "ST";

    }

    /* =====================================
       PROFILE PICTURE PREVIEW
    ===================================== */

    function renderProfilePhoto() {

        if (currentPhoto) {

            photoPreview.src = currentPhoto;

            photoPreview.hidden = false;

            initials.hidden = true;

        } else {

            photoPreview.removeAttribute("src");

            photoPreview.hidden = true;

            initials.hidden = false;

        }

        $("removeStudentPhoto").disabled =
    !currentPhoto && !photoLoading;

    }

    $("uploadStudentPhoto").addEventListener(

        "click",

        () => photoInput.click()

    );


photoInput.addEventListener("change", async () => {

    const file = photoInput.files[0];

    if (!file) return;

    const version = ++photoReadVersion;

    photoLoading = false;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {

        showToast(
            "Invalid File Type",
            "Please select a JPG, PNG, or WEBP image.",
            "error"
        );

        photoInput.value = "";

        updateSaveState();

        return;

    }

    if (file.size > 2 * 1024 * 1024) {

        showToast(
            "File Too Large",
            "Your profile picture must not exceed 2 MB.",
            "error"
        );

        photoInput.value = "";

        updateSaveState();

        return;

    }

    photoLoading = true;

    updateSaveState();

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

        if (version !== photoReadVersion) return;

        currentPhoto = imageData;

        renderProfilePhoto();

    } catch (error) {

        if (version !== photoReadVersion) return;

        showToast(
            "Invalid Image",
            "Unable to display the selected image.",
            "error"
        );

    } finally {

        if (version === photoReadVersion) {

            photoLoading = false;

            photoInput.value = "";

            renderProfilePhoto();

            updateSaveState();

        }

    }

});


    $("removeStudentPhoto").addEventListener(

        "click",

        () => {

            photoReadVersion++;

photoLoading = false;

currentPhoto = "";

            photoInput.value = "";

            renderProfilePhoto();

            updateSaveState();

        }

    );


/* =====================================
   THEME MANAGEMENT
===================================== */

function getSelectedTheme() {

    const selected = form.querySelector(
        'input[name="studentTheme"]:checked'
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


function populateTheme() {

    themeInputs.forEach(input => {

        input.checked =
            input.value === savedPreferences.theme;

    });

    applyTheme(savedPreferences.theme);

}


themeInputs.forEach(input => {

    input.disabled = false;

    input.addEventListener("change", () => {

        applyTheme(getSelectedTheme());

        updateSaveState();

    });

});


systemTheme.addEventListener("change", () => {

    applyTheme(getSelectedTheme());

});


    /* =====================================
       NOTIFICATION SETTINGS
    ===================================== */

    function populateNotifications() {

        Object.entries(notificationFields).forEach(

            ([key, id]) => {

                $(id).checked =
                    savedPreferences.notifications[key];

            }

        );

    }

    function getNotificationValues() {

        const notifications = {};

        Object.entries(notificationFields).forEach(

            ([key, id]) => {

                notifications[key] = $(id).checked;

            }

        );

        return notifications;

    }

    Object.values(notificationFields).forEach(id => {

        $(id).disabled = false;

        $(id).addEventListener(

            "change",

            updateSaveState

        );

    });

    /* =====================================
       CURRENT PREFERENCES
    ===================================== */

    function getCurrentPreferences() {

        return {

            theme: getSelectedTheme(),

            notifications: getNotificationValues()

        };

    }

    /* =====================================
       UNSAVED CHANGES DETECTION
    ===================================== */

    function hasUnsavedChanges() {

        const accountChanged =

            JSON.stringify(getAccountValues()) !==

            JSON.stringify(savedAccount);

        const preferencesChanged =

            JSON.stringify(getCurrentPreferences()) !==

            JSON.stringify(savedPreferences);

        const photoChanged =

            currentPhoto !== savedPhoto;

        return (

            accountChanged ||

            preferencesChanged ||

            photoChanged

        );

    }


function updateSaveState() {

    const changed = hasUnsavedChanges();

    saveButton.disabled =
        !changed || photoLoading;

    discardButton.disabled =
        !changed && !photoLoading;

    saveBar.classList.toggle(
        "has-changes",
        changed || photoLoading
    );

    setText(
        "studentSettingsSaveTitle",

        photoLoading
            ? "Preparing profile picture"
            : changed
                ? "You have unsaved changes"
                : "No unsaved changes"
    );

    setText(
        "studentSettingsSaveDescription",

        photoLoading
            ? "Please wait while your image is being prepared."
            : changed
                ? "Save or discard your changes before leaving."
                : "Your preferences are up to date."
    );

}


    /* =====================================
       ACCOUNT FIELD EVENTS
    ===================================== */

    [firstName, lastName, email, contact].forEach(input => {

        input.disabled = false;

        input.addEventListener("input", () => {

            input.removeAttribute("aria-invalid");

            clearFormMessage();

            updateInitials();

            updateSaveState();

        });

    });

    /* =====================================
       FORM VALIDATION
    ===================================== */

    function validateAccount() {

        const account = getAccountValues();

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        const phonePattern =
            /^(09\d{9}|\+639\d{9})$/;

        const normalizedContact =
            account.contact.replace(/[\s-]/g, "");

        [firstName, lastName, email, contact]
            .forEach(input => {

                input.removeAttribute("aria-invalid");

            });

        if (
            !account.firstName ||
            account.firstName.length > 60
        ) {

            return validationError(

                firstName,

                "Please enter a valid first name."

            );

        }

        if (
            !account.lastName ||
            account.lastName.length > 60
        ) {

            return validationError(

                lastName,

                "Please enter a valid last name."

            );

        }

        if (
            !emailPattern.test(account.email) ||
            account.email.length > 254
        ) {

            return validationError(

                email,

                "Please enter a valid email address."

            );

        }

        if (
            account.contact &&
            !phonePattern.test(normalizedContact)
        ) {

            return validationError(

                contact,

                "Enter a valid Philippine mobile number, such as 09XXXXXXXXX."

            );

        }

        return true;

    }

    function validationError(input, message) {

        openPanel("account");

        input.setAttribute("aria-invalid", "true");

        input.focus();

        showFormMessage(message, "error");

        showToast(

            "Please Check Your Information",

            message,

            "error"

        );

        return false;

    }

    /* =====================================
       FORM MESSAGES
    ===================================== */

    function showFormMessage(message, type = "success") {

        const element = $("studentSettingsMessage");

        element.className =
            `settings-form-message ${type}`;

        element.textContent = message;

        element.hidden = false;

    }

    function clearFormMessage() {

        $("studentSettingsMessage").hidden = true;

        $("studentSettingsMessage").textContent = "";

    }


/* =====================================
   SAVE SETTINGS
===================================== */

form.noValidate = true;

form.addEventListener("submit", event => {

    event.preventDefault();

    clearFormMessage();

    if (photoLoading || !hasUnsavedChanges()) {
        return;
    }

    const account = getAccountValues();

    const accountChanged =
        JSON.stringify(account) !==
        JSON.stringify(savedAccount);

    if (accountChanged && !validateAccount()) {
        return;
    }

    const preferences = getCurrentPreferences();

    /* SAVE NON-SENSITIVE PREFERENCES */

    if (!savePreferences(preferences)) {

        showFormMessage(
            "Unable to save preferences in this browser.",
            "error"
        );

        showToast(
            "Settings Not Saved",
            "Browser storage is unavailable.",
            "error"
        );

        return;

    }

    /* UPDATE SAVED PREVIEW VALUES */

    savedAccount = { ...account };

    savedPhoto = currentPhoto;

    savedPreferences = {

        theme: preferences.theme,

        notifications: {
            ...preferences.notifications
        }

    };

    /* TEMPORARY ACCOUNT PREVIEW */

    if (accountChanged) {

        student.firstName = account.firstName;

        student.lastName = account.lastName;

        student.name = [
            account.firstName,
            account.lastName
        ].filter(Boolean).join(" ");

        student.email = account.email;

        student.contact =
            account.contact || "Not provided";

        student.initials = (
            account.firstName.charAt(0) +
            account.lastName.charAt(0)
        ).toUpperCase();

        setText(
            "topbarStudentName",
            student.name
        );

    }

    applyTheme(savedPreferences.theme);

    populateAccount();

    updateSaveState();

    showFormMessage(
        "Theme and notification preferences were saved in this browser. Account and profile picture changes are temporary previews only.",
        "success"
    );

    showToast(
        "Preferences Saved",
        "Your display and notification preferences have been saved.",
        "success"
    );

});


    /* =====================================
       DISCARD CHANGES
    ===================================== */

    discardButton.addEventListener("click", () => {

if (!hasUnsavedChanges() && !photoLoading) {
    return;
}

photoReadVersion++;

photoLoading = false;

currentPhoto = savedPhoto;

        photoInput.value = "";

        populateAccount();

        populateTheme();

        populateNotifications();

        renderProfilePhoto();

        [firstName, lastName, email, contact]
            .forEach(input => {

                input.removeAttribute("aria-invalid");

            });

        clearFormMessage();

        updateSaveState();

        showToast(

            "Changes Discarded",

            "Your previous settings have been restored.",

            "info"

        );

    });

    /* =====================================
       SECURITY AND PRIVACY

       Actual password and session management
       require secure backend authentication.
    ===================================== */

    [

        "currentStudentPassword",

        "newStudentPassword",

        "confirmStudentPassword",

        "changeStudentPassword",

        "manageStudentSessions",

        "signOutOtherStudentDevices"

    ].forEach(id => {

        const element = $(id);

        if (element) {

            element.disabled = true;

        }

    });

    document.querySelectorAll(

        ".settings-password-toggle"

    ).forEach(button => {

        button.disabled = true;

    });

    /* =====================================
       TOAST NOTIFICATION
    ===================================== */

    function showToast(title, message, type = "success") {

        const toast = $("studentSettingsToast");

        clearTimeout(toastTimer);

        toast.className =
            `student-settings-toast ${type}`;

        setText(

            "studentSettingsToastTitle",

            title

        );

        setText(

            "studentSettingsToastMessage",

            message

        );

        const icons = {

            success: "circle-check",

            error: "circle-alert",

            warning: "triangle-alert",

            info: "info"

        };

        $("studentSettingsToastIcon").replaceChildren(

            createIcon(icons[type] || "info")

        );

        toast.hidden = false;

        refreshIcons();

        toastTimer = setTimeout(() => {

            toast.hidden = true;

        }, 6000);

    }

    $("closeStudentSettingsToast").addEventListener(

        "click",

        () => {

            clearTimeout(toastTimer);

            $("studentSettingsToast").hidden = true;

        }

    );

    /* =====================================
       PREVENT ACCIDENTAL UNSAVED CHANGES
    ===================================== */

    window.addEventListener("beforeunload", event => {

        if (hasUnsavedChanges() || photoLoading) {

            event.preventDefault();

            event.returnValue = "";

        }

    });


/* =====================================
   PROFILE DROPDOWN THEME SYNCHRONIZATION
===================================== */

document.addEventListener(
    "nexslot:theme-changed",
    function (event) {

        const theme = event.detail?.theme;

        if (!validThemes.includes(theme)) {
            return;
        }

        themeInputs.forEach(input => {

            input.checked =
                input.value === theme;

        });

        if (event.detail?.persisted === true) {

            savedPreferences.theme = theme;

        }

        applyTheme(theme);

        updateSaveState();

    }
);



/* =====================================
   INITIAL PAGE RENDER
===================================== */

$("uploadStudentPhoto").disabled = false;

photoInput.disabled = false;

populateAccount();

populateTheme();

populateNotifications();

renderProfilePhoto();

openPanel(

    location.hash.substring(1) || "account",

    false

);

updateSaveState();

refreshIcons();

});
