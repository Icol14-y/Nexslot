/* =========================================
   NEXSLOT - HOMEPAGE JAVASCRIPT
   SMOOTH SCROLL TRANSITIONS
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* CHECK BROWSER SUPPORT */

    if (!("IntersectionObserver" in window)) {
        return;
    }

    /* REDUCED MOTION ACCESSIBILITY */

    if (window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches) {
        return;
    }

    /* SELECT ELEMENTS TO ANIMATE */

    const revealElements = document.querySelectorAll(`
        .features-heading,
        .feature-card,
        .courses-heading,
        .course-card,
        .cta-container,
        .footer-brand,
        .footer-links,
        .footer-contact
    `);

    /* ADD SCROLL REVEAL CLASS */

    revealElements.forEach((element) => {
        element.classList.add("scroll-reveal");
    });

    /* FEATURE CARD TRANSITION DELAY */

    document.querySelectorAll(".feature-card")
        .forEach((card, index) => {
            card.style.transitionDelay =
                `${index * 120}ms`;
        });

    /* COURSE CARD TRANSITION DELAY */

    document.querySelectorAll(".course-card")
        .forEach((card, index) => {
            card.style.transitionDelay =
                `${index * 150}ms`;
        });

    /* SCROLL REVEAL OBSERVER */

    const revealObserver = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        "is-visible"
                    );

                    revealObserver.unobserve(
                        entry.target
                    );

                }

            });

        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -20px 0px"
        }
    );

    /* ACTIVATE SCROLL TRANSITIONS */

    revealElements.forEach((element) => {
        revealObserver.observe(element);
    });

});