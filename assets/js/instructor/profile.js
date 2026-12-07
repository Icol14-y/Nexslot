
/* =========================================
   NEXSLOT - INSTRUCTOR PROFILE
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const profilePage = document.querySelector(
        ".instructor-profile-page"
    );

    if (!profilePage) return;

    /* =====================================
       AUTHENTICATED PROFILE INFORMATION

       Personal and account information is
       loaded by the shared profile-service.js.
    ===================================== */

    /* =====================================
       PROFESSIONAL INFORMATION

       Course specializations and working
       availability await API integration.
    ===================================== */

    /* =====================================
       INITIALIZE ICONS
    ===================================== */

    if (window.lucide) {

        window.lucide.createIcons();

    }

});
