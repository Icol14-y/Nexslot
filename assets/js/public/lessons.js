
/* =========================================
   NEXSLOT - PUBLIC LESSONS PAGE
   JAVASCRIPT WITH SMOOTH TRANSITIONS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";


    /* =====================================
       COURSE IMAGE FALLBACK
    ===================================== */

    const courseImages = document.querySelectorAll(
        "[data-course-image]"
    );

    courseImages.forEach(function (image) {

        function showFallback() {

            image.hidden = true;

        }

        image.addEventListener(
            "error",
            showFallback
        );

        if (
            image.complete &&
            image.naturalWidth === 0
        ) {

            showFallback();

        }

    });


    /* =====================================
       MANAGE MY BOOKING
    ===================================== */

    const manageButton = document.getElementById(
        "manage-button"
    );

    const manageHelp = document.getElementById(
        "manage-help"
    );

    if (manageButton && manageHelp) {

        manageButton.addEventListener(
            "click",
            function () {

                const isExpanded =
                    manageButton.getAttribute(
                        "aria-expanded"
                    ) === "true";

                manageButton.setAttribute(
                    "aria-expanded",
                    String(!isExpanded)
                );

                manageHelp.hidden = isExpanded;

            }
        );

    }


    /* =====================================
       FAQ ACCORDION FUNCTIONALITY
    ===================================== */

    const faqItems = document.querySelectorAll(
        ".faq-list details"
    );

    faqItems.forEach(function (item) {

        item.addEventListener(
            "toggle",
            function () {

                if (item.open) {

                    faqItems.forEach(
                        function (otherItem) {

                            if (otherItem !== item) {

                                otherItem.open = false;

                            }

                        }
                    );

                }

            }
        );

    });


    /* =====================================
       SMOOTH SCROLL REVEAL ANIMATIONS
    ===================================== */

    function initializeScrollAnimations() {


        /* CHECK BROWSER SUPPORT */

        if (!("IntersectionObserver" in window)) {

            return;

        }


        /* REDUCED MOTION ACCESSIBILITY */

        if (
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) {

            return;

        }


        /* =================================
           SELECT ELEMENTS TO ANIMATE
        ================================= */

        const revealElements = document.querySelectorAll(`

            .lessons-intro > .eyebrow,
            .lessons-intro > h1,
            .lessons-intro > p,

            .course-card,

            .lesson-section .section-heading,
            .pricing-wrapper,

            .booking-step,

            .info-card,
            .manage-card,

            .faq-list details,

            .lessons-cta-container,

            .footer-brand,
            .footer-links,
            .footer-contact,
            .footer-follow,
            .footer-bottom

        `);


        /* =================================
           STAGGERED ANIMATION GROUPS
        ================================= */

        const animationGroups = [

            {
                selector: ".lessons-intro > *",
                delay: 100
            },

            {
                selector: ".course-grid > .course-card",
                delay: 120
            },

            {
                selector: ".booking-process-grid > .booking-step",
                delay: 100
            },

            {
                selector: ".info-grid > .info-card",
                delay: 120
            },

            {
                selector: ".faq-list > details",
                delay: 60
            },

            {
                selector: ".footer-container > div",
                delay: 80
            }

        ];


        animationGroups.forEach(function (group) {

            const elements = document.querySelectorAll(
                group.selector
            );

            elements.forEach(function (element, index) {

                element.style.setProperty(
                    "--reveal-delay",
                    `${index * group.delay}ms`
                );

            });

        });


        /* =================================
           INTERSECTION OBSERVER
        ================================= */

        const observer = new IntersectionObserver(

            function (entries) {

                entries.forEach(function (entry) {

                    if (!entry.isIntersecting) {

                        return;

                    }

                    const element = entry.target;


                    /* SHOW ELEMENT */

                    element.classList.add(
                        "is-visible"
                    );


                    /* GET ANIMATION DELAY */

                    const delay = parseFloat(
                        element.style.getPropertyValue(
                            "--reveal-delay"
                        )
                    ) || 0;


                    /* ENABLE NORMAL HOVER AFTER REVEAL */

                    window.setTimeout(function () {

                        element.classList.add(
                            "reveal-complete"
                        );

                        element.style.removeProperty(
                            "--reveal-delay"
                        );

                    }, 750 + delay);


                    /* PLAY ANIMATION ONLY ONCE */

                    observer.unobserve(element);

                });

            },

            {
                threshold: 0.05,
                rootMargin: "0px 0px -15px 0px"
            }

        );


        /* =================================
           REGISTER ANIMATED ELEMENTS
        ================================= */

        revealElements.forEach(function (element) {

            element.classList.add(
                "lessons-reveal"
            );

            observer.observe(element);

        });

    }


    /* =====================================
       INITIALIZE PAGE ANIMATIONS
    ===================================== */

    initializeScrollAnimations();

});
