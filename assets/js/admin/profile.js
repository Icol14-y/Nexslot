
/* =========================================
   NEXSLOT - ADMIN PROFILE
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const profilePage = document.querySelector(
        ".admin-profile-page"
    );

    if (!profilePage) return;

    /* =====================================
       PROFILE INFORMATION

       Actual account information is loaded
       by the shared profile-service.js module.
    ===================================== */

    /* =====================================
       INITIALIZE ICONS
    ===================================== */

    if (window.lucide) {
        window.lucide.createIcons();
    }

});
