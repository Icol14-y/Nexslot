
/* =============================================
   NEXSLOT - SHARED PROFILE DROPDOWN
   ADMIN | INSTRUCTOR | STUDENT
============================================= */

(function () {

    "use strict";

    /* Prevent duplicate initialization */

    if (window.NexSlotProfileDropdownInitialized) {
        return;
    }

    window.NexSlotProfileDropdownInitialized = true;


    /* =========================================
       CONFIGURATION
    ========================================= */

    const portalPath = window.location.pathname.toLowerCase();

    const STORAGE_KEY = portalPath.includes("/instructor/")
        ? "nexslot-instructor-preferences"
        : portalPath.includes("/student/")
            ? "nexslot-student-preferences"
            : "nexslot-admin-preferences";

    const validThemes = ["light", "dark", "system"];

    const systemTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    const profileMenus = [];

    let temporaryTheme = null;


    /* =========================================
       THEME PREFERENCES
    ========================================= */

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

        } catch {

            return {};

        }

    }

    function getSavedTheme() {

        const theme = getPreferences().theme;

        return validThemes.includes(theme)
            ? theme
            : "light";

    }

    function getCurrentTheme() {

        return temporaryTheme ?? getSavedTheme();

    }


    /* =========================================
       UPDATE THEME BUTTONS
    ========================================= */

    function updateThemeButtons(theme) {

        document.querySelectorAll(
            "[data-profile-menu] [data-theme-value]"
        ).forEach((button) => {

            const isActive =
                button.dataset.themeValue === theme;

            button.classList.toggle("active", isActive);

            button.setAttribute(
                "aria-pressed",
                String(isActive)
            );

        });

    }


    /* =========================================
       APPLY THEME
    ========================================= */

    function applyTheme(theme) {

        const selectedTheme = validThemes.includes(theme)
            ? theme
            : "light";

        const actualTheme = selectedTheme === "system"
            ? (systemTheme.matches ? "dark" : "light")
            : selectedTheme;

        document.documentElement.dataset.theme = actualTheme;

        updateThemeButtons(selectedTheme);

    }


    /* =========================================
       NOTIFY SETTINGS
    ========================================= */

    function notifyThemeChange(theme, persisted) {

        document.dispatchEvent(

            new CustomEvent("nexslot:theme-changed", {

                detail: {
                    theme,
                    persisted
                }

            })

        );

    }


    /* =========================================
       SAVE THEME
    ========================================= */

    function saveTheme(theme) {

        if (!validThemes.includes(theme)) {
            return;
        }

        const preferences = getPreferences();

        preferences.theme = theme;

        let persisted = false;

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(preferences)
            );

            persisted = true;

        } catch (error) {

            console.warn(
                "Unable to save theme preference.",
                error
            );

        }

        temporaryTheme = persisted ? null : theme;

        applyTheme(theme);

        notifyThemeChange(theme, persisted);

    }


    /* Apply theme before dropdown initialization */

    applyTheme(getCurrentTheme());


    /* =========================================
       THEME SUBMENU
    ========================================= */

    function setThemeOptions(menu, open) {

        if (!menu.themeToggle || !menu.themeOptions) {
            return;
        }

        menu.themeOptions.hidden = !open;

        menu.themeToggle.setAttribute(
            "aria-expanded",
            String(open)
        );

    }


    /* =========================================
       PROFILE DROPDOWN STATE
    ========================================= */

    function setDropdown(menu, open) {

        menu.dropdown.hidden = !open;

        menu.toggleButton.setAttribute(
            "aria-expanded",
            String(open)
        );

        menu.toggleButton.setAttribute(
            "aria-label",
            open
                ? "Close profile dropdown"
                : "Open profile dropdown"
        );

        if (!open) {
            setThemeOptions(menu, false);
        }

    }

    function closeAllDropdowns(exceptMenu = null) {

        profileMenus.forEach((menu) => {

            if (menu !== exceptMenu) {
                setDropdown(menu, false);
            }

        });

    }


    /* =========================================
       INITIALIZE PROFILE MENU
    ========================================= */

    function initializeMenu(element) {

        const menu = {

            element,

            toggleButton: element.querySelector(
                ".profile-dropdown-toggle"
            ),

            dropdown: element.querySelector(
                ".profile-dropdown"
            ),

            themeToggle: element.querySelector(
                "[data-theme-toggle]"
            ),

            themeOptions: element.querySelector(
                ".profile-theme-options"
            )

        };

        if (!menu.toggleButton || !menu.dropdown) {
            return;
        }

        profileMenus.push(menu);


        /* Profile arrow */

        menu.toggleButton.addEventListener("click", () => {

            const shouldOpen = menu.dropdown.hidden;

            closeAllDropdowns(menu);

            setDropdown(menu, shouldOpen);

        });


        /* Theme submenu */

        if (menu.themeToggle && menu.themeOptions) {

            menu.themeToggle.addEventListener("click", () => {

                setThemeOptions(
                    menu,
                    menu.themeOptions.hidden
                );

            });

        }


        /* Theme selection */

        element.querySelectorAll(
            "[data-theme-value]"
        ).forEach((button) => {

            button.addEventListener("click", () => {

                saveTheme(button.dataset.themeValue);

                setThemeOptions(menu, false);

                menu.themeToggle?.focus();

            });

        });


        /* Initial state */

        setDropdown(menu, false);

    }


    /* =========================================
       CLOSE WHEN CLICKING OUTSIDE
    ========================================= */

    document.addEventListener("click", (event) => {

        profileMenus.forEach((menu) => {

            if (
                !menu.dropdown.hidden &&
                !menu.element.contains(event.target)
            ) {

                setDropdown(menu, false);

            }

        });

    });


    /* =========================================
       ESCAPE KEY
    ========================================= */

    document.addEventListener("keydown", (event) => {

        if (event.key !== "Escape") {
            return;
        }

        profileMenus.forEach((menu) => {

            if (!menu.dropdown.hidden) {

                setDropdown(menu, false);

                menu.toggleButton.focus();

            }

        });

    });


    /* =========================================
       SYSTEM THEME CHANGES
    ========================================= */

    function handleSystemThemeChange() {

        if (getCurrentTheme() === "system") {

            applyTheme("system");

        }

    }

    if (typeof systemTheme.addEventListener === "function") {

        systemTheme.addEventListener(
            "change",
            handleSystemThemeChange
        );

    } else if (typeof systemTheme.addListener === "function") {

        systemTheme.addListener(
            handleSystemThemeChange
        );

    }


    /* =========================================
       SYNCHRONIZE THEME BETWEEN TABS
    ========================================= */

    window.addEventListener("storage", (event) => {

        if (event.storageArea !== localStorage) {
            return;
        }

        if (
            event.key !== STORAGE_KEY &&
            event.key !== null
        ) {
            return;
        }

        temporaryTheme = null;

        const theme = getSavedTheme();

        applyTheme(theme);

        notifyThemeChange(theme, true);

    });


    /* =========================================
       INITIALIZATION
    ========================================= */

    function initializeProfileDropdown() {

        document.querySelectorAll(
            "[data-profile-menu]"
        ).forEach(initializeMenu);

        applyTheme(getCurrentTheme());

if (
    typeof window.lucide?.createIcons === "function" &&
    document.querySelector("i[data-lucide]")
) {

    window.lucide.createIcons();

}

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeProfileDropdown,
            { once: true }
        );

    } else {

        initializeProfileDropdown();

    }

})();
