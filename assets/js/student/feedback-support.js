
/* =========================================
   NEXSLOT - STUDENT FEEDBACK AND SUPPORT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    if (!$("studentFeedbackForm") || !window.NexSlotStudent) {
        return;
    }

    /* =====================================
       SHARED STUDENT DATA
    ===================================== */

    const {
        student,
        getStudentAppointments,
        getAppointment,
        getInstructorName,
        localDate,
        dateOffset,
        formatDate
    } = window.NexSlotStudent;

    /* =====================================
       PAGE STATE
    ===================================== */

    let selectedRating = 0;
    let currentView = "feedback";
    let currentPage = 1;
    let totalPages = 1;
    let toastTimer;

    const pageSize = 5;

    const feedbackForm = $("studentFeedbackForm");
    const supportForm = $("studentSupportForm");

    const feedbackAppointment = $("feedbackAppointment");
    const feedbackCategory = $("feedbackCategory");
    const feedbackComment = $("feedbackComment");

    const supportCategory = $("supportCategory");
    const supportAppointment = $("supportAppointment");
    const supportSubject = $("supportSubject");
    const supportDescription = $("supportDescription");

    const searchInput = $("feedbackHistorySearch");
    const statusFilter = $("feedbackHistoryStatus");

    const stars = document.querySelectorAll(
        "#feedbackStarRating button"
    );

    const tabs = document.querySelectorAll(
        ".feedback-history-tab"
    );

    /* =====================================
       CATEGORY LABELS
    ===================================== */

    const feedbackCategories = {

        instructor: "Instructor Performance",
        lesson: "Driving Lesson Experience",
        scheduling: "Appointment Scheduling",
        facilities: "Facilities and Equipment",
        service: "Overall Service",
        other: "Other"

    };

    const supportCategories = {

        appointment: "Appointment Concern",
        rescheduling: "Rescheduling Concern",
        cancellation: "Cancellation Concern",
        payment: "Payment Concern",
        instructor: "Instructor Concern",
        standby: "Standby Recovery Concern",
        account: "Account Concern",
        technical: "Technical Issue",
        other: "Other Concern"

    };

    const statusLabels = {

        submitted: "Submitted",
        pending: "Pending",
        in_progress: "In Progress",
        resolved: "Resolved"

    };

    const ratingLabels = {

        0: "Select your rating",
        1: "Very Poor",
        2: "Poor",
        3: "Average",
        4: "Good",
        5: "Excellent"

    };

    /* =====================================
       TEMPORARY SAMPLE FEEDBACK RECORDS
    ===================================== */

    const feedbackRecords = [];

    const completedAppointments =
        getStudentAppointments().filter(

            appointment =>
                appointment.status === "completed"

        );

    if (completedAppointments.length > 0) {

        feedbackRecords.push({

            id: "FB-001",

            studentId: student.id,

            appointmentId: completedAppointments[0].id,

            category: "instructor",

            rating: 5,

            comment:
                "The instructor explained the driving procedures clearly and patiently.",

            submittedDate: dateOffset(-1),

            createdAt: new Date(
                dateOffset(-1) + "T10:00:00"
            ).toISOString(),

            status: "submitted"

        });

    }

    /* =====================================
       TEMPORARY SAMPLE SUPPORT RECORDS
    ===================================== */

    const supportRecords = [

        {
            id: "SUP-001",
            studentId: student.id,
            appointmentId: null,
            category: "account",
            subject: "Account information inquiry",
            description:
                "I would like to know how to update my account information.",
            submittedDate: dateOffset(-7),
            updatedDate: dateOffset(-6),
            createdAt: new Date(
                dateOffset(-7) + "T09:00:00"
            ).toISOString(),
            status: "resolved",
            response:
                "You can review your account information through the Profile and Settings pages. This is a sample administrator response."
        },

        {
            id: "SUP-002",
            studentId: student.id,
            appointmentId: null,
            category: "appointment",
            subject: "Appointment requirements",
            description:
                "I would like to confirm the requirements for my driving lesson.",
            submittedDate: dateOffset(-3),
            updatedDate: dateOffset(-2),
            createdAt: new Date(
                dateOffset(-3) + "T09:00:00"
            ).toISOString(),
            status: "in_progress",
            response:
                "Your concern is being reviewed. This is a sample administrator response."
        },

        {
            id: "SUP-003",
            studentId: student.id,
            appointmentId: null,
            category: "payment",
            subject: "Payment verification inquiry",
            description:
                "I would like to ask about the payment verification process.",
            submittedDate: dateOffset(-1),
            updatedDate: dateOffset(-1),
            createdAt: new Date(
                dateOffset(-1) + "T09:00:00"
            ).toISOString(),
            status: "pending",
            response: ""
        }

    ];

    let feedbackSequence = feedbackRecords.length + 1;
    let supportSequence = supportRecords.length + 1;

    /* =====================================
       GENERAL HELPERS
    ===================================== */

    function setText(id, value) {

        const element = $(id);

        if (element) {
            element.textContent = value ?? "Not provided";
        }

    }

    function refreshIcons() {

        if (window.lucide) {
            window.lucide.createIcons();
        }

    }

    function createElement(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;

    }

    function createIcon(name) {

        const icon = document.createElement("i");

        icon.setAttribute("data-lucide", name);

        return icon;

    }

    function createCell(value) {

        return createElement("td", "", value ?? "—");

    }

    function getOwnFeedback() {

        return feedbackRecords.filter(

            record => record.studentId === student.id

        );

    }

    function getOwnSupportRequests() {

        return supportRecords.filter(

            record => record.studentId === student.id

        );

    }

    /* =====================================
       GENERATE REFERENCE NUMBERS
    ===================================== */

    function generateFeedbackReference() {

        return "FB-" +

            String(feedbackSequence++).padStart(3, "0");

    }

    function generateSupportReference() {

        return "SUP-" +

            String(supportSequence++).padStart(3, "0");

    }

    /* =====================================
       STATISTIC CARDS
    ===================================== */

    function updateStatistics() {

        const feedback = getOwnFeedback();

        const support = getOwnSupportRequests();

        const openRequests = support.filter(

            record =>

                ["pending", "in_progress"]
                    .includes(record.status)

        );

        const resolvedRequests = support.filter(

            record => record.status === "resolved"

        );

        setText(
            "submittedFeedbackCount",
            feedback.length
        );

        setText(
            "openSupportCount",
            openRequests.length
        );

        setText(
            "resolvedSupportCount",
            resolvedRequests.length
        );

        setText(
            "feedbackHistoryCount",
            feedback.length
        );

        setText(
            "supportHistoryCount",
            support.length
        );

    }

    /* =====================================
       ELIGIBLE FEEDBACK APPOINTMENTS
    ===================================== */

    function getEligibleFeedbackAppointments() {

        const reviewedAppointments = new Set(

            getOwnFeedback().map(
                record => record.appointmentId
            )

        );

        return getStudentAppointments().filter(

            appointment =>

                appointment.status === "completed" &&

                !reviewedAppointments.has(appointment.id)

        );

    }

    /* =====================================
       POPULATE APPOINTMENT OPTIONS
    ===================================== */

    function populateAppointmentOptions() {

        const eligibleAppointments =
            getEligibleFeedbackAppointments();

        feedbackAppointment.replaceChildren();

        feedbackAppointment.add(

            new Option(

                eligibleAppointments.length > 0

                    ? "Select a completed appointment"

                    : "No eligible completed appointments",

                ""

            )

        );

        eligibleAppointments.forEach(appointment => {

            feedbackAppointment.add(

                new Option(

                    `${appointment.id} - ${appointment.course} - ${formatDate(appointment.date)}`,

                    appointment.id

                )

            );

        });

        feedbackAppointment.disabled =
            eligibleAppointments.length === 0;

        /* SUPPORT APPOINTMENTS */

        const selectedSupportAppointment =
            supportAppointment.value;

        supportAppointment.replaceChildren();

        supportAppointment.add(

            new Option("No related appointment", "")

        );

        getStudentAppointments().forEach(appointment => {

            supportAppointment.add(

                new Option(

                    `${appointment.id} - ${appointment.course} - ${formatDate(appointment.date)}`,

                    appointment.id

                )

            );

        });

        if (getAppointment(selectedSupportAppointment)) {

            supportAppointment.value =
                selectedSupportAppointment;

        }

    }

    /* =====================================
       STAR RATING
    ===================================== */

    function displayRating(rating) {

        stars.forEach(button => {

            const value = Number(button.dataset.rating);

            button.classList.toggle(

                "active",

                value <= rating

            );

        });

        setText(
            "feedbackRatingLabel",
            ratingLabels[rating]
        );

    }

    function setRating(rating) {

        selectedRating = rating;

        $("feedbackRating").value = String(rating);

        stars.forEach(button => {

            button.setAttribute(

                "aria-pressed",

                String(
                    Number(button.dataset.rating) === rating
                )

            );

        });

        displayRating(rating);

        updateFeedbackSubmitButton();

    }

    stars.forEach(button => {

        button.addEventListener("click", () => {

            setRating(Number(button.dataset.rating));

        });

        button.addEventListener("mouseenter", () => {

            if (!button.disabled) {

                displayRating(
                    Number(button.dataset.rating)
                );

            }

        });

    });

    $("feedbackStarRating").addEventListener(

        "mouseleave",

        () => displayRating(selectedRating)

    );

    /* =====================================
       CHARACTER COUNTERS
    ===================================== */

    function updateCharacterCount(input, countId) {

        setText(countId, input.value.length);

        const counter = $(countId).parentElement;

        counter.classList.toggle(

            "limit-reached",

            input.value.length >= input.maxLength

        );

    }

    feedbackComment.addEventListener("input", () => {

        updateCharacterCount(
            feedbackComment,
            "feedbackCommentCount"
        );

        updateFeedbackSubmitButton();

    });

    supportDescription.addEventListener("input", () => {

        updateCharacterCount(
            supportDescription,
            "supportDescriptionCount"
        );

        updateSupportSubmitButton();

    });

    /* =====================================
       FORM MESSAGES
    ===================================== */

    function showFormMessage(id, message, type = "error") {

        const element = $(id);

        element.className =
            `feedback-form-message ${type}`;

        element.textContent = message;

        element.hidden = false;

    }

    function clearFormMessage(id) {

        $(id).textContent = "";

        $(id).hidden = true;

    }

    /* =====================================
       UPDATE FEEDBACK SUBMIT BUTTON
    ===================================== */

    function updateFeedbackSubmitButton() {

        const eligible = getEligibleFeedbackAppointments()
            .some(

                appointment =>
                    appointment.id === feedbackAppointment.value

            );

        $("submitFeedbackBtn").disabled = !(

            eligible &&

            selectedRating >= 1 &&

            selectedRating <= 5 &&

            feedbackCategories[feedbackCategory.value] &&

            feedbackComment.value.trim().length > 0 &&

            feedbackComment.value.trim().length <= 1000

        );

    }

    /* =====================================
       UPDATE SUPPORT SUBMIT BUTTON
    ===================================== */

    function updateSupportSubmitButton() {

        $("submitSupportBtn").disabled = !(

            supportCategories[supportCategory.value] &&

            supportSubject.value.trim().length > 0 &&

            supportSubject.value.trim().length <= 100 &&

            supportDescription.value.trim().length > 0 &&

            supportDescription.value.trim().length <= 1500

        );

    }

    feedbackAppointment.addEventListener(

        "change",

        updateFeedbackSubmitButton

    );

    feedbackCategory.addEventListener(

        "change",

        updateFeedbackSubmitButton

    );

    supportCategory.addEventListener(

        "change",

        updateSupportSubmitButton

    );

    supportSubject.addEventListener(

        "input",

        updateSupportSubmitButton

    );

    /* =====================================
       SUBMIT FEEDBACK
    ===================================== */

    feedbackForm.addEventListener("submit", event => {

        event.preventDefault();

        clearFormMessage("feedbackFormMessage");

        const appointment = getAppointment(
            feedbackAppointment.value
        );

        const category = feedbackCategory.value;

        const comment = feedbackComment.value.trim();

        /* CHECK APPOINTMENT ELIGIBILITY */

        if (
            !appointment ||
            appointment.status !== "completed"
        ) {

            showFormMessage(

                "feedbackFormMessage",

                "Please select a valid completed appointment."

            );

            return;

        }

        /* PREVENT DUPLICATE FEEDBACK */

        const alreadyReviewed = getOwnFeedback().some(

            record =>

                record.appointmentId === appointment.id

        );

        if (alreadyReviewed) {

            showFormMessage(

                "feedbackFormMessage",

                "You have already submitted feedback for this appointment."

            );

            return;

        }

        /* VALIDATE RATING */

        if (
            !Number.isInteger(selectedRating) ||
            selectedRating < 1 ||
            selectedRating > 5
        ) {

            showFormMessage(

                "feedbackFormMessage",

                "Please select a rating from 1 to 5 stars."

            );

            return;

        }

        /* VALIDATE CATEGORY AND COMMENT */

        if (
            !feedbackCategories[category] ||
            !comment ||
            comment.length > 1000
        ) {

            showFormMessage(

                "feedbackFormMessage",

                "Please provide a valid category and comment."

            );

            return;

        }

        /* SAVE TEMPORARY FEEDBACK */

        const record = {

            id: generateFeedbackReference(),

            studentId: student.id,

            appointmentId: appointment.id,

            category: category,

            rating: selectedRating,

            comment: comment,

            submittedDate: localDate(),

            createdAt: new Date().toISOString(),

            status: "submitted"

        };

        feedbackRecords.unshift(record);

        /* RESET FORM */

        feedbackForm.reset();

        setRating(0);

        updateCharacterCount(

            feedbackComment,

            "feedbackCommentCount"

        );

        populateAppointmentOptions();

        updateFeedbackSubmitButton();

        updateStatistics();

        resetHistoryFilters();

        setView("feedback");

        showFormMessage(

            "feedbackFormMessage",

            `Sample feedback ${record.id} was added to your history.`,

            "success"

        );

        showToast(

            "Feedback Submitted",

            "Your feedback has been recorded in this preview.",

            "success"

        );

    });

    /* =====================================
       SUBMIT SUPPORT REQUEST
    ===================================== */

    supportForm.addEventListener("submit", event => {

        event.preventDefault();

        clearFormMessage("supportFormMessage");

        const category = supportCategory.value;

        const appointmentId =
            supportAppointment.value || null;

        const subject = supportSubject.value.trim();

        const description =
            supportDescription.value.trim();

        /* VALIDATE CATEGORY */

        if (!supportCategories[category]) {

            showFormMessage(

                "supportFormMessage",

                "Please select a valid concern category."

            );

            return;

        }

        /* VALIDATE RELATED APPOINTMENT */

        if (appointmentId && !getAppointment(appointmentId)) {

            showFormMessage(

                "supportFormMessage",

                "The selected appointment is not available in your records."

            );

            return;

        }

        /* VALIDATE SUBJECT AND DESCRIPTION */

        if (
            !subject ||
            subject.length > 100 ||
            !description ||
            description.length > 1500
        ) {

            showFormMessage(

                "supportFormMessage",

                "Please provide a valid subject and description."

            );

            return;

        }

        /* CREATE TEMPORARY SUPPORT TICKET */

        const record = {

            id: generateSupportReference(),

            studentId: student.id,

            appointmentId: appointmentId,

            category: category,

            subject: subject,

            description: description,

            submittedDate: localDate(),

            updatedDate: localDate(),

            createdAt: new Date().toISOString(),

            status: "pending",

            response: ""

        };

        supportRecords.unshift(record);

        /* RESET FORM */

        supportForm.reset();

        updateCharacterCount(

            supportDescription,

            "supportDescriptionCount"

        );

        updateSupportSubmitButton();

        updateStatistics();

        resetHistoryFilters();

        setView("support");

        showFormMessage(

            "supportFormMessage",

            `Sample support ticket ${record.id} was created.`,

            "success"

        );

        showToast(

            "Support Request Submitted",

            `Your sample ticket reference is ${record.id}.`,

            "success"

        );

    });

    /* =====================================
       STATUS FILTER OPTIONS
    ===================================== */

    function populateStatusFilter() {

        statusFilter.replaceChildren();

        statusFilter.add(

            new Option("All Statuses", "all")

        );

        const statuses = currentView === "feedback"

            ? ["submitted"]

            : ["pending", "in_progress", "resolved"];

        statuses.forEach(status => {

            statusFilter.add(

                new Option(statusLabels[status], status)

            );

        });

        statusFilter.value = "all";

    }

    /* =====================================
       HISTORY TABS
    ===================================== */

    function setView(view) {

        if (!["feedback", "support"].includes(view)) {
            return;
        }

        currentView = view;

        currentPage = 1;

        tabs.forEach(tab => {

            const active = tab.dataset.view === view;

            tab.classList.toggle("active", active);

            tab.setAttribute(

                "aria-pressed",

                String(active)

            );

        });

        $("feedbackHistoryPanel").hidden =
            view !== "feedback";

        $("supportHistoryPanel").hidden =
            view !== "support";

        populateStatusFilter();

        renderHistory();

    }

    tabs.forEach(tab => {

        tab.addEventListener("click", () => {

            setView(tab.dataset.view);

        });

    });

    /* =====================================
       SEARCH AND FILTER HISTORY
    ===================================== */

    function getFilteredRecords() {

        const search = searchInput.value
            .trim()
            .toLowerCase();

        const status = statusFilter.value;

        const records = currentView === "feedback"

            ? getOwnFeedback()

            : getOwnSupportRequests();

        return records.filter(record => {

            const appointment =
                getAppointment(record.appointmentId);

            const category = currentView === "feedback"

                ? feedbackCategories[record.category]

                : supportCategories[record.category];

            const searchableText = [

                record.id,

                record.appointmentId,

                appointment?.course,

                category,

                record.subject,

                record.comment,

                record.description,

                statusLabels[record.status]

            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return (

                searchableText.includes(search) &&

                (
                    status === "all" ||
                    record.status === status
                )

            );

        }).sort(

            (a, b) =>

                new Date(b.createdAt) -
                new Date(a.createdAt)

        );

    }

    /* =====================================
       STATUS BADGE
    ===================================== */

    function createStatusBadge(status) {

        return createElement(

            "span",

            `feedback-status-badge ${status}`,

            statusLabels[status] || status

        );

    }

    /* =====================================
       VIEW DETAILS BUTTON
    ===================================== */

    function createViewButton(record, type) {

        const button = createElement(

            "button",

            "table-action"

        );

        button.type = "button";

        button.title = "View Details";

        button.setAttribute(

            "aria-label",

            `View details for ${record.id}`

        );

        button.appendChild(createIcon("eye"));

        button.addEventListener("click", () => {

            if (type === "feedback") {

                openFeedbackDetails(record.id);

            } else {

                openSupportDetails(record.id);

            }

        });

        return button;

    }

    /* =====================================
       CREATE FEEDBACK TABLE ROW
    ===================================== */

    function createFeedbackRow(record) {

        const row = createElement("tr");

        const appointment =
            getAppointment(record.appointmentId);

        row.append(

            createCell(record.id),

            createCell(

                appointment

                    ? `${appointment.id} - ${appointment.course}`

                    : record.appointmentId

            ),

            createCell(
                feedbackCategories[record.category]
            )

        );

        /* RATING */

        const ratingCell = createElement("td");

        const rating = createElement(

            "span",

            "feedback-table-rating"

        );

        rating.append(

            createIcon("star"),

            document.createTextNode(
                `${record.rating}/5`
            )

        );

        ratingCell.appendChild(rating);

        row.appendChild(ratingCell);

        row.appendChild(

            createCell(
                formatDate(record.submittedDate)
            )

        );

        const statusCell = createElement("td");

        statusCell.appendChild(
            createStatusBadge(record.status)
        );

        row.appendChild(statusCell);

        const actionCell = createElement("td");

        actionCell.appendChild(

            createViewButton(record, "feedback")

        );

        row.appendChild(actionCell);

        return row;

    }

    /* =====================================
       CREATE SUPPORT TABLE ROW
    ===================================== */

    function createSupportRow(record) {

        const row = createElement("tr");

        row.append(

            createCell(record.id),

            createCell(record.subject),

            createCell(
                supportCategories[record.category]
            ),

            createCell(
                formatDate(record.submittedDate)
            ),

            createCell(
                formatDate(record.updatedDate)
            )

        );

        const statusCell = createElement("td");

        statusCell.appendChild(
            createStatusBadge(record.status)
        );

        row.appendChild(statusCell);

        const actionCell = createElement("td");

        actionCell.appendChild(

            createViewButton(record, "support")

        );

        row.appendChild(actionCell);

        return row;

    }

    /* =====================================
       RENDER HISTORY TABLE
    ===================================== */

    function renderHistory() {

        const records = getFilteredRecords();

        totalPages = Math.max(

            1,

            Math.ceil(records.length / pageSize)

        );

        currentPage = Math.min(

            Math.max(currentPage, 1),

            totalPages

        );

        const start = (currentPage - 1) * pageSize;

        const visibleRecords = records.slice(

            start,

            start + pageSize

        );

        const tableBody = currentView === "feedback"

            ? $("feedbackHistoryBody")

            : $("supportHistoryBody");

        const emptyState = currentView === "feedback"

            ? $("feedbackHistoryEmpty")

            : $("supportHistoryEmpty");

        tableBody.replaceChildren();

        visibleRecords.forEach(record => {

            const row = currentView === "feedback"

                ? createFeedbackRow(record)

                : createSupportRow(record);

            tableBody.appendChild(row);

        });

        emptyState.hidden = records.length > 0;

        if (records.length === 0) {

            emptyState.querySelector("h4").textContent =
                "No Matching Records";

            emptyState.querySelector("p").textContent =
                "No records match your current search or filter.";

        }

        setText(

            "feedbackRecordCount",

            records.length === 0

                ? "Showing 0 records"

                : `Showing ${start + 1}–${start + visibleRecords.length} of ${records.length} records`

        );

        setText(

            "feedbackPageNumber",

            `Page ${currentPage} of ${totalPages}`

        );

        $("feedbackPreviousPage").disabled =
            currentPage <= 1;

        $("feedbackNextPage").disabled =
            currentPage >= totalPages;

        refreshIcons();

    }

    /* =====================================
       FILTER EVENTS
    ===================================== */

    searchInput.addEventListener("input", () => {

        currentPage = 1;

        renderHistory();

    });

    statusFilter.addEventListener("change", () => {

        currentPage = 1;

        renderHistory();

    });

    function resetHistoryFilters() {

        searchInput.value = "";

        statusFilter.value = "all";

        currentPage = 1;

    }

    $("resetFeedbackFilters").addEventListener(

        "click",

        () => {

            resetHistoryFilters();

            renderHistory();

        }

    );

    /* =====================================
       PAGINATION
    ===================================== */

    $("feedbackPreviousPage").addEventListener(

        "click",

        () => {

            if (currentPage > 1) {

                currentPage--;

                renderHistory();

            }

        }

    );

    $("feedbackNextPage").addEventListener(

        "click",

        () => {

            if (currentPage < totalPages) {

                currentPage++;

                renderHistory();

            }

        }

    );

    /* =====================================
       FEEDBACK DETAILS MODAL
    ===================================== */

    function openFeedbackDetails(id) {

        const record = getOwnFeedback().find(

            item => item.id === id

        );

        if (!record) {
            return;
        }

        const appointment =
            getAppointment(record.appointmentId);

        setText(
            "feedbackDetailReference",
            record.id
        );

        setText(
            "feedbackDetailAppointment",
            record.appointmentId
        );

        setText(
            "feedbackDetailCourse",
            appointment?.course
        );

        setText(

            "feedbackDetailInstructor",

            appointment

                ? getInstructorName(appointment.instructorId)

                : "Not provided"

        );

        setText(

            "feedbackDetailCategory",

            feedbackCategories[record.category]

        );

        setText(

            "feedbackDetailDate",

            formatDate(record.submittedDate)

        );

        setText(

            "feedbackDetailRating",

            `${record.rating}/5 - ${ratingLabels[record.rating]}`

        );

        setText(
            "feedbackDetailComment",
            record.comment
        );

        const badge = $("feedbackDetailStatus");

        badge.className =
            `feedback-status-badge ${record.status}`;

        badge.textContent =
            statusLabels[record.status];

        $("feedbackDetailsModal").showModal();

        refreshIcons();

    }

    /* =====================================
       SUPPORT DETAILS MODAL
    ===================================== */

    function openSupportDetails(id) {

        const record = getOwnSupportRequests().find(

            item => item.id === id

        );

        if (!record) {
            return;
        }

        setText(
            "supportDetailReference",
            record.id
        );

        setText(
            "supportDetailSubject",
            record.subject
        );

        setText(

            "supportDetailCategory",

            supportCategories[record.category]

        );

        setText(

            "supportDetailAppointment",

            record.appointmentId ||
            "No related appointment"

        );

        setText(

            "supportDetailDate",

            formatDate(record.submittedDate)

        );

        setText(

            "supportDetailUpdated",

            formatDate(record.updatedDate)

        );

        setText(

            "supportDetailDescription",

            record.description

        );

        setText(

            "supportDetailResponse",

            record.response || "No response yet."

        );

        const badge = $("supportDetailStatus");

        badge.className =
            `feedback-status-badge ${record.status}`;

        badge.textContent =
            statusLabels[record.status];

        $("supportDetailsModal").showModal();

        refreshIcons();

    }

    /* =====================================
       CLOSE DETAILS MODALS
    ===================================== */

    [

        ["closeFeedbackDetails", "feedbackDetailsModal"],

        ["feedbackDetailsDone", "feedbackDetailsModal"],

        ["closeSupportDetails", "supportDetailsModal"],

        ["supportDetailsDone", "supportDetailsModal"]

    ].forEach(([buttonId, modalId]) => {

        $(buttonId).addEventListener("click", () => {

            if ($(modalId).open) {

                $(modalId).close();

            }

        });

    });

    /* =====================================
       TOAST NOTIFICATION
    ===================================== */

    function showToast(title, message, type = "success") {

        const toast = $("feedbackToast");

        clearTimeout(toastTimer);

        toast.className = `feedback-toast ${type}`;

        setText("feedbackToastTitle", title);

        setText("feedbackToastMessage", message);

        const icons = {

            success: "circle-check",

            error: "circle-alert",

            warning: "triangle-alert",

            info: "info"

        };

        $("feedbackToastIcon").replaceChildren(

            createIcon(icons[type] || "info")

        );

        toast.hidden = false;

        refreshIcons();

        toastTimer = setTimeout(() => {

            toast.hidden = true;

        }, 6000);

    }

    $("closeFeedbackToast").addEventListener(

        "click",

        () => {

            clearTimeout(toastTimer);

            $("feedbackToast").hidden = true;

        }

    );

    /* =====================================
       ENABLE FORM CONTROLS
    ===================================== */

    [

        feedbackCategory,

        feedbackComment,

        supportCategory,

        supportAppointment,

        supportSubject,

        supportDescription,

        searchInput,

        statusFilter,

        $("resetFeedbackFilters"),

        ...stars,

        ...tabs

    ].forEach(control => {

        control.disabled = false;

    });

    /* =====================================
       INITIAL PAGE RENDER
    ===================================== */

    populateAppointmentOptions();

    updateStatistics();

    setRating(0);

    updateFeedbackSubmitButton();

    updateSupportSubmitButton();

    updateCharacterCount(

        feedbackComment,

        "feedbackCommentCount"

    );

    updateCharacterCount(

        supportDescription,

        "supportDescriptionCount"

    );

    setView("feedback");

    refreshIcons();

});
