/* =========================================
   NEXSLOT - BOOKING PAGE JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const $ = (id) => document.getElementById(id);

    const bookingForm = $("bookingForm");

    if (!bookingForm) return;

    /* =====================================
       HTML ELEMENTS
    ====================================== */

    const course = $("course");
    const pdcOptions = $("pdcOptions");
    const vehicleType = $("vehicleType");
    const duration = $("duration");

    const appointmentDate = $("appointmentDate");
    const appointmentTime = $("appointmentTime");

    const alternativeSlot = $("alternativeSlot");
    const alternativeDate = $("alternativeDate");
    const alternativeTime = $("alternativeTime");

    const joinStandby = $("joinStandby");
    const standbyPreferences = $("standbyPreferences");

    const studentName = $("studentName");
    const studentEmail = $("studentEmail");
    const studentPhone = $("studentPhone");
    const createAccount = $("createAccount");
    const accountFields = $("accountFields");
    const accountPassword = $("accountPassword");
    const confirmPassword = $("confirmPassword");
    const verificationPhone = $("verificationPhone");
const sendOtpBtn = $("sendOtpBtn");
const otpCode = $("otpCode");
const verifyOtpBtn = $("verifyOtpBtn");
const phoneVerificationStatus = $("phoneVerificationStatus");

    const bookingBackBtn = $("bookingBackBtn");
    const reviewBookingBtn = $("reviewBookingBtn");
    const bookingReviewModal = $("bookingReviewModal");
    const closeReviewModalBtn = $("closeReviewModal");
    const editBookingBtn = $("editBookingBtn");

    let previousFocus = null;

 /* =====================================
   COURSE CONFIGURATION
====================================== */

const courseNames = {
    tdc: "Theoretical Driving Course (TDC)",
    pdc: "Practical Driving Course (PDC)"
};

const vehicleNames = {
    manual: "4 Wheels - Manual",
    automatic: "4 Wheels - Automatic",
    motorcycle_manual: "2 Wheels - Manual",
    motorcycle_automatic: "2 Wheels - Automatic"
};

const vehicleCategories = {
    manual: [
        "manual",
        "motorcycle_manual"
    ],

    automatic: [
        "automatic",
        "motorcycle_automatic"
    ],

    all: [
        "manual",
        "automatic",
        "motorcycle_manual",
        "motorcycle_automatic"
    ]
};

const tdcPrice = 1000;

const pdcPrices = {
    manual: {
        4: 4000,
        7: 7000,
        10: 10000,
        15: 15000
    },

    automatic: {
        4: 4500,
        7: 7850,
        10: 11250,
        15: 16850
    },

    motorcycle_manual: {
        4: 2000,
        7: 2500,
        10: 3500,
        15: 5000
    },

    motorcycle_automatic: {
        4: 2000,
        7: 2500,
        10: 3500,
        15: 5000
    }
};


/* =====================================
   URL PARAMETERS
====================================== */

const params = new URLSearchParams(
    window.location.search
);

const selectedCourse = params.get("course");
const selectedVehicle = params.get("vehicle");
const selectedTransmission = params.get("transmission");

const transmissionFilter =
    selectedCourse === "pdc" &&
    ["manual", "automatic"].includes(selectedTransmission)
        ? selectedTransmission
        : "all";

    /* =====================================
       HELPER FUNCTIONS
    ====================================== */

/* PHILIPPINE MOBILE NUMBER VALIDATION */

function normalizePhoneNumber(value) {

    const phone = value.trim().replace(/[\s-]/g, "");

    if (/^09\d{9}$/.test(phone)) {

        return "+63" + phone.slice(1);

    }

    if (/^\+639\d{9}$/.test(phone)) {

        return phone;

    }

    if (/^639\d{9}$/.test(phone)) {

        return "+" + phone;

    }

    return "";

}

function isValidPhoneNumber(value) {

    return normalizePhoneNumber(value) !== "";

}

    function setText(id, value) {

        const element = $(id);

        if (element) {
            element.textContent = value;
        }

    }

    function formatPrice(amount) {

        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);

    }

    function getLocalToday() {

        const now = new Date();

        const year = now.getFullYear();

        const month = String(
            now.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            now.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;

    }

    function parseDate(value) {

        const [year, month, day] =
            value.split("-").map(Number);

        return new Date(year, month - 1, day);

    }

    function formatDate(value) {

        if (!value) return "—";

        return parseDate(value).toLocaleDateString(
            "en-PH",
            {
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        );

    }

    function calculateEndDate(startDate, days) {

        if (!startDate || !days) return "—";

        const date = parseDate(startDate);

        date.setDate(date.getDate() + days - 1);

        return date.toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    }

    function getTrainingDays() {

        if (course.value === "tdc") {
            return 2;
        }

        if (course.value === "pdc") {
            return Number(duration.value);
        }

        return 0;

    }

    function isValidCourseDate(dateValue, selectedCourse) {

        if (!dateValue || dateValue < getLocalToday()) {
            return false;
        }

        if (selectedCourse === "tdc") {
            return parseDate(dateValue).getDay() === 5;
        }

        return selectedCourse === "pdc";

    }

    function wantsStandby() {

        return course.value === "pdc" &&
               joinStandby.checked;

    }

    /* =====================================
   BACK BUTTON
====================================== */

const backPages = {
    home: "../index.html",
    about: "about.html",
    lessons: "lessons.html",
    contact: "contact.html"
};

const fromPage = params.get("from");

const backDestination =
    Object.hasOwn(backPages, fromPage)
        ? backPages[fromPage]
        : "../index.html";

if (bookingBackBtn) {

    bookingBackBtn.href = backDestination;

}

/* =====================================
   VEHICLE CATEGORY FILTER
====================================== */

function updateVehicleCategories() {

    const previousVehicle = vehicleType.value;

    const availableVehicles =
        vehicleCategories[transmissionFilter];

    vehicleType.replaceChildren(
        new Option("Select vehicle category", "")
    );

    availableVehicles.forEach((vehicle) => {

        vehicleType.add(
            new Option(
                vehicleNames[vehicle],
                vehicle
            )
        );

    });

    vehicleType.value =
        availableVehicles.includes(previousVehicle)
            ? previousVehicle
            : "";

}


/* =====================================
   COURSE SELECTION
====================================== */

function updateCourseSelection() {

    const isPDC = course.value === "pdc";

    pdcOptions.hidden = !isPDC;
    alternativeSlot.hidden = !isPDC;

    vehicleType.required = isPDC;
    duration.required = isPDC;

    vehicleType.disabled = !isPDC;
    duration.disabled = !isPDC;

    if (isPDC) {

        updateVehicleCategories();

    } else {

        vehicleType.value = "";
        duration.value = "";
        joinStandby.checked = false;

        clearFieldError(vehicleType);
        clearFieldError(duration);
        clearFieldError(alternativeDate);

    }

    updateStandbyPreferences();

}

    /* =====================================
       AUTOMATIC COURSE PRICE
    ====================================== */

    function calculatePrice() {

        if (course.value === "tdc") {
            return tdcPrice;
        }

        if (course.value === "pdc") {

            return pdcPrices[vehicleType.value]?.[
                duration.value
            ] ?? null;

        }

        return null;

    }

    function updatePrice() {

        const price = calculatePrice();

        setText(
            "coursePrice",
            price === null
                ? "Select course options"
                : formatPrice(price)
        );

        setText(
            "summaryPrice",
            price === null
                ? "—"
                : formatPrice(price)
        );

    }

    /* =====================================
       APPOINTMENT SCHEDULE STATUS
    ====================================== */

    function updateScheduleStatus() {

        const selectedCourse = course.value;
        const selectedDate = appointmentDate.value;

        appointmentTime.disabled = true;
        alternativeTime.disabled = true;

        appointmentTime.innerHTML =
            '<option value="">Select a date first</option>';

        alternativeTime.innerHTML =
            '<option value="">Availability pending</option>';

        let message = "";

        if (!selectedCourse) {

            message = "Please select a driving course first.";

        } else if (!selectedDate) {

            message = "Please select your preferred date.";

        } else if (selectedDate < getLocalToday()) {

            message = "Please select a current or future date.";

        } else if (
            !isValidCourseDate(selectedDate, selectedCourse)
        ) {

            message =
                "TDC classes start on Friday. Please select a Friday.";

        } else {

            appointmentTime.innerHTML =
                '<option value="">Pending availability</option>';

            message =
                "Selected date: " +
                formatDate(selectedDate) +
                ". Instructor availability is not yet connected.";

        }

        setText("scheduleStatus", message);

    }

    /* =====================================
       COURSE SCHEDULE INFORMATION
    ====================================== */

    function updateCourseScheduleInfo() {

        const selectedCourse = course.value;
        const selectedDate = appointmentDate.value;
        const trainingDays = getTrainingDays();

        $("courseScheduleInfo").hidden = !selectedCourse;

        if (!selectedCourse) return;

        const isTDC = selectedCourse === "tdc";

        setText(
            "scheduleCourseTitle",
            courseNames[selectedCourse]
        );

        setText(
            "scheduleCourseDescription",
            "General training schedule"
        );

        setText(
            "scheduleTrainingDays",
            isTDC
                ? "Friday – Saturday"
                : trainingDays
                    ? `${trainingDays} Training Days`
                    : "Select training duration"
        );

        setText(
            "scheduleTrainingHours",
            isTDC
                ? "8:00 AM – 5:00 PM"
                : "2 Hours Per Day"
        );

        setText(
            "scheduleStartDate",
            selectedDate
                ? formatDate(selectedDate)
                : "Not Selected"
        );

        const validSchedule =
            trainingDays > 0 &&
            isValidCourseDate(selectedDate, selectedCourse);

        $("scheduleEndDateRow").hidden = !validSchedule;

        setText(
            "scheduleEndDate",
            validSchedule
                ? calculateEndDate(selectedDate, trainingDays) +
                  (isTDC ? "" : " (Estimated)")
                : "—"
        );

    }

/* =====================================
   OPTIONAL ACCOUNT CREATION
====================================== */

function updatePhoneVerification() {

    const phone = normalizePhoneNumber(
        studentPhone.value
    );

    verificationPhone.value =
        phone || studentPhone.value.trim();

    // Reset previous verification information.

    otpCode.value = "";

    // SMS service is not yet connected.

    sendOtpBtn.disabled = true;
    verifyOtpBtn.disabled = true;
    otpCode.disabled = true;

    phoneVerificationStatus.classList.remove(
        "is-error",
        "is-verified"
    );

    if (!createAccount.checked) {

        phoneVerificationStatus.textContent = "";

        return;

    }

    if (!studentPhone.value.trim()) {

        phoneVerificationStatus.textContent =
            "Enter your contact number above.";

    } else if (!phone) {

        phoneVerificationStatus.textContent =
            "Please enter a valid Philippine mobile number.";

        phoneVerificationStatus.classList.add(
            "is-error"
        );

    } else {

        phoneVerificationStatus.textContent =
            "Mobile number format is valid. " +
            "SMS verification is not yet connected.";

    }

}

function updateAccountFields() {

    const selected = createAccount.checked;

    accountFields.hidden = !selected;

    accountPassword.disabled = !selected;
    confirmPassword.disabled = !selected;

    accountPassword.required = selected;
    confirmPassword.required = selected;

    if (!selected) {

        accountPassword.value = "";
        confirmPassword.value = "";

        clearFieldError(accountPassword);
        clearFieldError(confirmPassword);

    }

    updatePhoneVerification();

}
    /* =====================================
       STANDBY RECOVERY
    ====================================== */

    function updateStandbyPreferences() {

        const selected = wantsStandby();

        standbyPreferences.hidden = !selected;

        alternativeDate.disabled = !selected;
        alternativeTime.disabled = true;

        if (!selected) {

            alternativeDate.value = "";
            alternativeTime.value = "";

            clearFieldError(alternativeDate);

        }

    }

    function updateStandbySummary() {

        const selected = wantsStandby();

        setText(
            "summaryStandby",
            selected ? "Interested" : "Not Selected"
        );

        $("summaryAlternative").hidden = !selected;

        setText(
            "summaryAlternativeDate",
            selected
                ? formatDate(alternativeDate.value)
                : "—"
        );

        setText(
            "summaryAlternativeTime",
            selected
                ? alternativeTime.value || "Pending Availability"
                : "—"
        );

    }

    /* =====================================
       BOOKING SUMMARY
    ====================================== */

    function updateSummary() {

        const selectedCourse = course.value;
        const selectedDate = appointmentDate.value;
        const trainingDays = getTrainingDays();

        setText(
            "summaryCourse",
            courseNames[selectedCourse] || "—"
        );

        setText(
            "summaryVehicle",
            selectedCourse === "tdc"
                ? "Not Applicable"
                : vehicleNames[vehicleType.value] || "—"
        );

        setText(
            "summaryDuration",
            selectedCourse === "tdc"
                ? "15 Hours / 2 Days"
                : selectedCourse === "pdc" && duration.value
                    ? `${duration.value} Days`
                    : "—"
        );

        setText(
            "summaryDate",
            formatDate(selectedDate)
        );

        let timeText = "—";

        if (!selectedCourse) {

            timeText = "Select a course";

        } else if (!selectedDate) {

            timeText = "Select a date";

        } else if (
            !isValidCourseDate(selectedDate, selectedCourse)
        ) {

            timeText = "Invalid date";

        } else if (appointmentTime.disabled) {

            timeText = "Pending Availability";

        } else {

            timeText =
                appointmentTime.value || "Not Selected";

        }

        setText("summaryTime", timeText);

        const validSchedule =
            trainingDays > 0 &&
            isValidCourseDate(selectedDate, selectedCourse);

        $("summaryEndDateRow").hidden = !validSchedule;

        setText(
            "summaryEndDate",
            validSchedule
                ? calculateEndDate(selectedDate, trainingDays)
                : "—"
        );

        updatePrice();
        updateStandbySummary();

    }

    /* =====================================
       FIELD VALIDATION
    ====================================== */

    function showFieldError(field, message) {

        const group = field.closest(".form-group");

        if (!group) return;

        let error = group.querySelector(".field-error");

        if (!error) {

            error = document.createElement("p");

            error.className = "field-error";
            error.id = `${field.id}Error`;

            group.appendChild(error);

        }

        error.textContent = message;

        field.classList.add("input-error");
        field.classList.remove("input-valid");

        field.setAttribute("aria-invalid", "true");

        field.setAttribute(
            "aria-describedby",
            error.id
        );

    }

    function clearFieldError(field) {

        const group = field.closest(".form-group");

        if (!group) return;

        const error = group.querySelector(".field-error");

        if (error) {
            error.remove();
        }

        field.classList.remove("input-error");

        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");

    }

    function validateField(field) {

 const value = field.type === "password"
    ? field.value
    : field.value.trim();

        let error = "";

        switch (field.id) {

            case "course":

                if (!value) {
                    error = "Please select a driving course.";
                }

                break;

case "vehicleType":

    if (course.value === "pdc") {

        if (!value) {

            error = "Please select a vehicle category.";

        } else if (
            !vehicleCategories[transmissionFilter].includes(value)
        ) {

            error = "Please select an available vehicle category.";

        }

    }

    break;

            case "duration":

                if (course.value === "pdc" && !value) {
                    error = "Please select a training duration.";
                }

                break;

            case "appointmentDate":

                if (!value) {

                    error = "Please select your preferred date.";

                } else if (value < getLocalToday()) {

                    error = "Please select a current or future date.";

                } else if (
                    course.value === "tdc" &&
                    !isValidCourseDate(value, "tdc")
                ) {

                    error = "TDC classes start on Friday.";

                }

                break;

            case "studentName":

                if (!value) {
                    error = "Please enter your full name.";
                }

                break;

            case "studentEmail":

                if (!value) {

                    error = "Please enter your email address.";

                } else if (!field.validity.valid) {

                    error = "Please enter a valid email address.";

                }

                break;

case "studentPhone":

    if (!value) {

        error = "Please enter your contact number.";

    } else if (!isValidPhoneNumber(value)) {

        error = "Please enter a valid Philippine mobile number.";

    }

    break;

            case "accountPassword":

    if (createAccount.checked) {

        if (!value) {

            error = "Please create a password.";

        } else if (value.length < 8) {

            error = "Password must contain at least 8 characters.";

        }

    }

    break;

case "confirmPassword":

    if (createAccount.checked) {

        if (!value) {

            error = "Please confirm your password.";

        } else if (value !== accountPassword.value) {

            error = "Passwords do not match.";

        }

    }

    break;

            case "alternativeDate":

                if (
                    wantsStandby() &&
                    value &&
                    value < getLocalToday()
                ) {

                    error = "Please select a valid alternative date.";

                }

                break;

        }

        if (error) {

            showFieldError(field, error);

            return false;

        }

        clearFieldError(field);

        return true;

    }

const validationFields = [
    course,
    vehicleType,
    duration,
    appointmentDate,
    studentName,
    studentEmail,
    studentPhone,
    accountPassword,
    confirmPassword,
    alternativeDate
];

    function validateCourseSchedule() {

        if (!course.value || !appointmentDate.value) {

            clearFieldError(appointmentDate);

            return;

        }

        validateField(appointmentDate);

    }

    /* LIVE ERROR CORRECTION */

    validationFields.forEach((field) => {

        ["input", "change"].forEach((type) => {

            field.addEventListener(type, () => {

                if (field.classList.contains("input-error")) {
                    validateField(field);
                }

            });

        });

    });

    /* =====================================
       REVIEW APPOINTMENT
    ====================================== */

    function reviewAppointment() {

        let firstInvalidField = null;

        $("bookingReviewMessage").hidden = true;

        setText("bookingReviewMessage", "");

        validationFields.forEach((field) => {

            if (field.disabled) {

                clearFieldError(field);

                return;

            }

            if (!validateField(field) && !firstInvalidField) {
                firstInvalidField = field;
            }

        });

        if (firstInvalidField) {

            firstInvalidField.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            firstInvalidField.focus({
                preventScroll: true
            });

            return;

        }

        updateSummary();
        openBookingReviewModal();

    }

    /* =====================================
       OPEN REVIEW MODAL
    ====================================== */

    function openBookingReviewModal() {

        const fields = {

            reviewCourse: "summaryCourse",
            reviewVehicle: "summaryVehicle",
            reviewDuration: "summaryDuration",
            reviewDate: "summaryDate",
            reviewTime: "summaryTime",
            reviewStandby: "summaryStandby",
            reviewAlternativeDate: "summaryAlternativeDate",
            reviewAlternativeTime: "summaryAlternativeTime",
            reviewTotal: "summaryPrice"

        };

        Object.entries(fields).forEach(([reviewId, summaryId]) => {

            setText(
                reviewId,
                $(summaryId).textContent
            );

        });

        setText("reviewName", studentName.value.trim());
        setText("reviewEmail", studentEmail.value.trim());
        setText("reviewPhone", studentPhone.value.trim());
        setText(
    "reviewAccount",
    createAccount.checked
        ? "Account Creation Requested"
        : "Guest Booking"
);

$("reviewPhoneVerificationRow").hidden =
    !createAccount.checked;

setText(
    "reviewPhoneVerification",
    "Pending Verification"
);

        $("reviewAlternative").hidden = !wantsStandby();

        $("reviewEndDateRow").hidden =
            $("summaryEndDateRow").hidden;

        setText(
            "reviewEndDate",
            $("summaryEndDateRow").hidden
                ? "—"
                : $("summaryEndDate").textContent +
                  (course.value === "pdc" ? " (Estimated)" : "")
        );

        previousFocus = document.activeElement;

        bookingReviewModal.hidden = false;

        bookingForm.inert = true;

        if (bookingBackBtn) {
            bookingBackBtn.inert = true;
        }

        bookingReviewModal.querySelector(
            ".booking-modal"
        ).scrollTop = 0;

        closeReviewModalBtn.focus();

    }

    /* =====================================
       CLOSE REVIEW MODAL
    ====================================== */

    function closeBookingReviewModal() {

        bookingReviewModal.hidden = true;

        bookingForm.inert = false;

        if (bookingBackBtn) {
            bookingBackBtn.inert = false;
        }

        previousFocus?.focus();

    }

    closeReviewModalBtn.addEventListener(
        "click",
        closeBookingReviewModal
    );

    editBookingBtn.addEventListener(
        "click",
        closeBookingReviewModal
    );

    bookingReviewModal.addEventListener("click", (event) => {

        if (event.target === bookingReviewModal) {
            closeBookingReviewModal();
        }

    });

    /* =====================================
       KEYBOARD ACCESSIBILITY
    ====================================== */

    document.addEventListener("keydown", (event) => {

        if (bookingReviewModal.hidden) return;

        if (event.key === "Escape") {

            closeBookingReviewModal();

            return;

        }

        if (event.key !== "Tab") return;

        const buttons = Array.from(
            bookingReviewModal.querySelectorAll(
                "button:not([disabled])"
            )
        );

        const first = buttons[0];
        const last = buttons[buttons.length - 1];

        if (!first || !last) return;

        if (
            event.shiftKey &&
            document.activeElement === first
        ) {

            event.preventDefault();
            last.focus();

        } else if (
            !event.shiftKey &&
            document.activeElement === last
        ) {

            event.preventDefault();
            first.focus();

        }

    });

    /* =====================================
       EVENT LISTENERS
    ====================================== */

    function refreshBooking() {

        validateCourseSchedule();
        updateScheduleStatus();
        updateCourseScheduleInfo();
        updateSummary();

    }

    course.addEventListener("change", () => {

        updateCourseSelection();
        refreshBooking();

    });

    vehicleType.addEventListener(
        "change",
        updateSummary
    );

    duration.addEventListener("change", () => {

        updateCourseScheduleInfo();
        updateSummary();

    });

    appointmentDate.addEventListener(
        "change",
        refreshBooking
    );

    appointmentTime.addEventListener(
        "change",
        updateSummary
    );

    joinStandby.addEventListener("change", () => {

        updateStandbyPreferences();
        updateStandbySummary();

    });

    alternativeDate.addEventListener("change", () => {

        validateField(alternativeDate);
        updateStandbySummary();

    });

    alternativeTime.addEventListener(
        "change",
        updateStandbySummary
    );

    /* ACCOUNT CREATION EVENTS */

createAccount.addEventListener("change", () => {

    updateAccountFields();

});

/* PHONE NUMBER SYNCHRONIZATION */

studentPhone.addEventListener("input", () => {

    updatePhoneVerification();

});

accountPassword.addEventListener("input", () => {

    if (
        createAccount.checked &&
        (
            confirmPassword.value ||
            confirmPassword.classList.contains("input-error")
        )
    ) {

        validateField(confirmPassword);

    }

});

    reviewBookingBtn.addEventListener(
        "click",
        reviewAppointment
    );

    bookingForm.addEventListener("submit", (event) => {

        event.preventDefault();
        reviewAppointment();

    });

/* =====================================
   PRESELECT COURSE FROM URL
====================================== */

if (
    selectedCourse === "tdc" ||
    selectedCourse === "pdc"
) {

    course.value = selectedCourse;

}


/* =====================================
   INITIALIZE BOOKING PAGE
====================================== */

appointmentDate.min = getLocalToday();
alternativeDate.min = getLocalToday();

updateCourseSelection();


/* PRESELECT VEHICLE IF AVAILABLE */

if (
    course.value === "pdc" &&
    vehicleCategories[transmissionFilter].includes(selectedVehicle)
) {

    vehicleType.value = selectedVehicle;

}


/* INITIALIZE OPTIONAL ACCOUNT CREATION */

updateAccountFields();

/* REFRESH BOOKING INFORMATION */

refreshBooking();

});