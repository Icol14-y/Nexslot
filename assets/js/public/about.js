
/* =========================================
   SUCCESS DRIVING SCHOOL
   ABOUT US PAGE JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       REDUCED MOTION PREFERENCE
    ===================================== */

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    /* =====================================
       SCROLL REVEAL ELEMENTS
    ===================================== */

    const revealElements = document.querySelectorAll(

        ".story-image, " +
        ".story-content, " +
        ".vm-heading, " +
        ".vm-card, " +
        ".why-choose-heading, " +
        ".why-choose-card, " +
        ".training-heading, " +
        ".training-card, " +
        ".about-cta-container"

    );


    /* =====================================
       CHECK ANIMATION SUPPORT
    ===================================== */

    if (

        !reducedMotion.matches &&
        "IntersectionObserver" in window

    ) {

        /* CREATE OBSERVER */

        const revealObserver = new IntersectionObserver(

            function (entries, observer) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "is-visible"
                        );

                        observer.unobserve(entry.target);

                    }

                });

            },

            {

                threshold: 0.1,

                rootMargin: "0px 0px -15px 0px"

            }

        );


        /* APPLY SCROLL REVEAL */

        revealElements.forEach(function (element) {

            element.classList.add("scroll-reveal");

            revealObserver.observe(element);

        });


        /* =====================================
           STAGGERED CARD ANIMATIONS
        ===================================== */

        const cardGroups = [

            ".vm-grid",
            ".why-choose-grid",
            ".training-grid"

        ];

        cardGroups.forEach(function (selector) {

            const group = document.querySelector(selector);

            if (!group) {

                return;

            }

            Array.from(group.children).forEach(

                function (card, index) {

                    card.style.setProperty(

                        "--reveal-delay",

                        `${index * 100}ms`

                    );

                }

            );

        });


        /* REMOVE ANIMATION DELAY AFTER REVEAL */

        revealElements.forEach(function (element) {

            element.addEventListener(

                "transitionend",

                function (event) {

                    if (

                        event.target === element &&
                        event.propertyName === "opacity"

                    ) {

                        element.style.setProperty(

                            "--reveal-delay",

                            "0ms"

                        );

                    }

                }

            );

        });


        /* RESPOND TO REDUCED MOTION CHANGES */

        function handleMotionChange(event) {

            if (event.matches) {

                revealObserver.disconnect();

                revealElements.forEach(function (element) {

                    element.classList.remove(
                        "scroll-reveal"
                    );

                    element.classList.add(
                        "is-visible"
                    );

                });

            }

        }

        if (reducedMotion.addEventListener) {

            reducedMotion.addEventListener(

                "change",

                handleMotionChange

            );

        }

    }


    /* =====================================
       IMAGE FALLBACK

       DISPLAY A PLACEHOLDER IF AN IMAGE
       HAS NOT YET BEEN ADDED
    ===================================== */

    const aboutImages = document.querySelectorAll(

        ".about-hero-image img, " +
        ".story-image img, " +
        ".training-image img"

    );

    aboutImages.forEach(function (image) {

        function showImagePlaceholder() {

            if (image.dataset.fallbackApplied === "true") {

                return;

            }

            image.dataset.fallbackApplied = "true";

            const placeholder = document.createElement("div");

            placeholder.textContent = image.alt;

            placeholder.setAttribute("role", "img");

            placeholder.setAttribute(
                "aria-label",
                image.alt
            );

            Object.assign(placeholder.style, {

                width: "100%",
                height: "100%",

                display: "flex",

                alignItems: "center",
                justifyContent: "center",

                padding: "25px",

                background: "#eaf3fc",

                color: "#64748b",

                fontSize: "14px",

                textAlign: "center"

            });

            image.replaceWith(placeholder);

        }

        image.addEventListener(

            "error",

            showImagePlaceholder

        );

        if (image.complete && image.naturalWidth === 0) {

            showImagePlaceholder();

        }

    });

});
