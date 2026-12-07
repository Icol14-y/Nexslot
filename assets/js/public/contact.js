
/* =========================================
   NEXSLOT - CONTACT FORM JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {


    /* =====================================
       FORM ELEMENTS
    ====================================== */

    const contactForm =
        document.getElementById("contactForm");

    const fullName =
        document.getElementById("fullName");

    const contactNumber =
        document.getElementById("contactNumber");

    const inquiryDropdown =
        document.getElementById("inquiryDropdown");

    const inquiryInput =
        document.getElementById("subject");

    const inquiryToggle =
        document.getElementById("inquiryToggle");

    const inquiryOptions =
        document.getElementById("inquiryOptions");


    if (
        !contactForm ||
        !fullName ||
        !contactNumber ||
        !inquiryDropdown ||
        !inquiryInput ||
        !inquiryToggle ||
        !inquiryOptions
    ) {

        return;

    }


    const options = Array.from(
        inquiryOptions.querySelectorAll(
            ".inquiry-option"
        )
    );


    let activeIndex = -1;


    options.forEach(function (option, index) {

        option.id = "inquiry-option-" + index;

        option.setAttribute(
            "aria-selected",
            "false"
        );

    });


    /* =====================================
       RESET KEYBOARD HIGHLIGHT
    ====================================== */

    function resetHighlight() {

        activeIndex = -1;

        options.forEach(function (option) {

            option.classList.remove(
                "is-highlighted"
            );

        });

        inquiryInput.removeAttribute(
            "aria-activedescendant"
        );

    }


    /* =====================================
       OPEN DROPDOWN
    ====================================== */

    function openDropdown() {

        inquiryDropdown.classList.add("open");

        inquiryOptions.hidden = false;

        inquiryInput.setAttribute(
            "aria-expanded",
            "true"
        );

        inquiryToggle.setAttribute(
            "aria-expanded",
            "true"
        );

        inquiryToggle.setAttribute(
            "aria-label",
            "Hide inquiry options"
        );

    }


    /* =====================================
       CLOSE DROPDOWN
    ====================================== */

    function closeDropdown() {

        inquiryDropdown.classList.remove("open");

        inquiryOptions.hidden = true;

        inquiryInput.setAttribute(
            "aria-expanded",
            "false"
        );

        inquiryToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        inquiryToggle.setAttribute(
            "aria-label",
            "Show inquiry options"
        );

        resetHighlight();

    }


    /* =====================================
       SHOW ALL OPTIONS
    ====================================== */

    function showAllOptions() {

        options.forEach(function (option) {

            option.hidden = false;

        });

        resetHighlight();

    }


    /* =====================================
       FILTER INQUIRY OPTIONS
    ====================================== */

    function filterOptions() {

        const searchValue = inquiryInput.value
            .trim()
            .toLowerCase();

        let visibleCount = 0;


        resetHighlight();


        options.forEach(function (option) {

            const optionText = option.textContent
                .trim()
                .toLowerCase();

            const isMatch =
                optionText.includes(searchValue);

            option.hidden = !isMatch;

            option.setAttribute(
                "aria-selected",
                "false"
            );

            if (isMatch) {

                visibleCount++;

            }

        });


        if (visibleCount > 0) {

            openDropdown();

        } else {

            /*
             * No matching option.
             * Allow the user to enter
             * their own custom inquiry.
             */

            closeDropdown();

        }

    }


    /* =====================================
       SELECT AN INQUIRY
    ====================================== */

    function selectOption(option) {

        inquiryInput.value =
            option.textContent.trim();

        options.forEach(function (item) {

            item.setAttribute(
                "aria-selected",
                item === option ? "true" : "false"
            );

        });

        inquiryInput.setCustomValidity("");

        inquiryInput.focus();

        closeDropdown();

    }


    /* =====================================
       DROPDOWN ARROW CLICK
    ====================================== */

    inquiryToggle.addEventListener(
        "click",
        function () {

            const isOpen =
                inquiryDropdown.classList.contains(
                    "open"
                );

            if (isOpen) {

                closeDropdown();

            } else {

                showAllOptions();

                inquiryInput.focus();

                openDropdown();

            }

        }
    );


    /* =====================================
       SEARCH WHILE TYPING
    ====================================== */

    inquiryInput.addEventListener(
        "input",
        function () {

            inquiryInput.setCustomValidity("");

            filterOptions();

        }
    );


    /* =====================================
       INPUT CLICK
    ====================================== */

    inquiryInput.addEventListener(
        "click",
        function () {

            if (inquiryInput.value.trim() === "") {

                showAllOptions();

                openDropdown();

            }

        }
    );


    /* =====================================
       OPTION CLICK
    ====================================== */

    options.forEach(function (option) {

        option.addEventListener(
            "mousedown",
            function (event) {

                event.preventDefault();

            }
        );

        option.addEventListener(
            "click",
            function () {

                selectOption(option);

            }
        );

    });


    /* =====================================
       KEYBOARD NAVIGATION
    ====================================== */

    inquiryInput.addEventListener(
        "keydown",
        function (event) {

            const isOpen =
                inquiryDropdown.classList.contains(
                    "open"
                );


            if (
                event.key === "ArrowDown" ||
                event.key === "ArrowUp"
            ) {

                event.preventDefault();


                if (!isOpen) {

                    showAllOptions();

                    openDropdown();

                }


                const visibleOptions =
                    options.filter(function (option) {

                        return !option.hidden;

                    });


                if (visibleOptions.length === 0) {

                    return;

                }


                if (event.key === "ArrowDown") {

                    activeIndex =
                        (activeIndex + 1) %
                        visibleOptions.length;

                } else {

                    activeIndex = activeIndex <= 0
                        ? visibleOptions.length - 1
                        : activeIndex - 1;

                }


                options.forEach(function (option) {

                    option.classList.remove(
                        "is-highlighted"
                    );

                });


                const activeOption =
                    visibleOptions[activeIndex];

                activeOption.classList.add(
                    "is-highlighted"
                );

                inquiryInput.setAttribute(
                    "aria-activedescendant",
                    activeOption.id
                );

                activeOption.scrollIntoView({

                    block: "nearest"

                });

            }


            if (event.key === "Enter" && isOpen) {

                event.preventDefault();

                const visibleOptions =
                    options.filter(function (option) {

                        return !option.hidden;

                    });


                if (
                    activeIndex >= 0 &&
                    visibleOptions[activeIndex]
                ) {

                    selectOption(
                        visibleOptions[activeIndex]
                    );

                } else {

                    closeDropdown();

                }

            }


            if (
                event.key === "Escape" ||
                event.key === "Tab"
            ) {

                closeDropdown();

            }

        }
    );


    /* =====================================
       CLOSE WHEN CLICKING OUTSIDE
    ====================================== */

    document.addEventListener(
        "click",
        function (event) {

            if (
                !inquiryDropdown.contains(
                    event.target
                )
            ) {

                closeDropdown();

            }

        }
    );


    inquiryDropdown.addEventListener(
        "focusout",
        function (event) {

            if (
                !inquiryDropdown.contains(
                    event.relatedTarget
                )
            ) {

                closeDropdown();

            }

        }
    );


    /* =====================================
       CONTACT NUMBER VALIDATION
    ====================================== */

    function validateContactNumber() {

        const number =
            contactNumber.value.trim();

        const mobilePattern =
            /^(09\d{9}|\+639\d{9})$/;


        if (
            number !== "" &&
            !mobilePattern.test(number)
        ) {

            contactNumber.setCustomValidity(
                "Please enter a valid Philippine " +
                "mobile number using 09XXXXXXXXX " +
                "or +639XXXXXXXXX."
            );

            return false;

        }


        contactNumber.setCustomValidity("");

        return true;

    }


    contactNumber.addEventListener(
        "input",
        function () {

            /*
             * Allow numbers and the
             * international prefix symbol.
             */

            contactNumber.value =
                contactNumber.value.replace(
                    /[^0-9+]/g,
                    ""
                );

            validateContactNumber();

        }
    );


    fullName.addEventListener(
        "input",
        function () {

            fullName.setCustomValidity("");

        }
    );


    /* =====================================
       FORM SUBMISSION
    ====================================== */

    contactForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            fullName.value =
                fullName.value.trim();

            inquiryInput.value =
                inquiryInput.value.trim();


            /* VALIDATE FULL NAME */

            if (fullName.value === "") {

                fullName.setCustomValidity(
                    "Please enter your full name."
                );

                fullName.reportValidity();

                return;

            }


            /* VALIDATE CONTACT NUMBER */

            if (!validateContactNumber()) {

                contactNumber.reportValidity();

                return;

            }


            /* VALIDATE INQUIRY */

            if (inquiryInput.value === "") {

                inquiryInput.setCustomValidity(
                    "Please select or type your inquiry."
                );

                inquiryInput.reportValidity();

                return;

            }


            /* CHECK REQUIRED FIELDS */

            if (!contactForm.reportValidity()) {

                return;

            }


            closeDropdown();


            /*
             * Your Message is optional.
             * No message validation is required.
             *
             * Backend integration is not
             * yet available.
             */

            alert(
                "The inquiry messaging system " +
                "is not yet available. " +
                "Please try again once the " +
                "service is activated."
            );

        }
    );

});


/* =========================================
   NEXSLOT - CONTACT PAGE
   SMOOTH SCROLL TRANSITIONS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";


    /* =====================================
       CHECK BROWSER SUPPORT
    ====================================== */

    if (!("IntersectionObserver" in window)) {

        return;

    }


    /* =====================================
       REDUCED MOTION ACCESSIBILITY
    ====================================== */

    if (
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {

        return;

    }


    /* =====================================
       SELECT ELEMENTS TO ANIMATE
    ====================================== */

    const revealElements = document.querySelectorAll(`

        .contact-intro > .section-label,
        .contact-intro > h1,
        .contact-intro > p,

        .contact-info > .contact-label,
        .contact-info > h2,
        .contact-description,

        .contact-detail,

        .contact-form-card,

        .footer-brand,
        .footer-links,
        .footer-contact,
        .footer-follow,
        .footer-bottom

    `);


    /* =====================================
       STAGGERED ANIMATION GROUPS
    ====================================== */

    const animationGroups = [

        {
            selector: ".contact-intro > *",
            delay: 100
        },

        {
            selector: `
                .contact-info > .contact-label,
                .contact-info > h2,
                .contact-description
            `,
            delay: 80
        },

        {
            selector: ".contact-info > .contact-detail",
            delay: 90
        },

        {
            selector: ".contact-form-card",
            delay: 150
        },

        {
            selector: ".footer-container > div",
            delay: 80
        }

    ];


    /* =====================================
       APPLY ANIMATION DELAYS
    ====================================== */

    animationGroups.forEach(function (group) {

        const elements = document.querySelectorAll(
            group.selector
        );

        elements.forEach(function (element, index) {

            element.style.setProperty(

                "--contact-delay",

                `${index * group.delay}ms`

            );

        });

    });


    /* =====================================
       INTERSECTION OBSERVER
    ====================================== */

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


                /* PLAY ANIMATION ONLY ONCE */

                observer.unobserve(element);

            });

        },

        {

            threshold: 0.05,

            rootMargin: "0px 0px -10px 0px"

        }

    );


    /* =====================================
       REGISTER ANIMATED ELEMENTS
    ====================================== */

    revealElements.forEach(function (element) {

        element.classList.add(
            "contact-reveal"
        );

        observer.observe(element);


        /* SHOW IMMEDIATELY WHEN FOCUSED */

        element.addEventListener(

            "focusin",

            function () {

                element.classList.add(
                    "is-visible"
                );

                element.style.setProperty(
                    "--contact-delay",
                    "0ms"
                );

                observer.unobserve(element);

            }

        );

    });

});

