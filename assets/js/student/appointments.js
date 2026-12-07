
/* =========================================
   NEXSLOT - STUDENT APPOINTMENT MANAGEMENT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    const tableBody = $("myAppointmentTableBody");

    if (!tableBody || !window.NexSlotStudent) {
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
        getUpcomingAppointments,
        getAppointmentHistory,
        getAppointmentStart,
        getActiveRecoveryOffers,
        formatAlternativeSchedule,
        statusLabels,
        localDate,
        dateOffset,
        formatDate,
        formatTime,
        timeRange
    } = window.NexSlotStudent;

    /* =====================================
       PAGE STATE
    ===================================== */

    let currentView = "all";
    let currentPage = 1;
    let totalPages = 1;

    let selectedAppointmentId = null;

    const pageSize = 5;

    const tabs = document.querySelectorAll(
        ".student-appointment-tab"
    );

    const searchInput = $("myAppointmentSearch");
    const courseFilter = $("myAppointmentCourse");
    const statusFilter = $("myAppointmentStatus");
    const dateFilter = $("myAppointmentDate");

    const previousButton = $("myAppointmentPrevious");
    const nextButton = $("myAppointmentNext");

    const detailsModal = $("myAppointmentDetailsModal");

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

        return createElement(
            "td",
            "",
            value ?? "—"
        );

    }

    function getSelectedAppointment() {

        return getAppointment(selectedAppointmentId);

    }

    function isPracticalAppointment(appointment) {

        return Boolean(
            appointment &&
            appointment.course.startsWith("PDC") &&
            appointment.standbyEligible === true
        );

    }

    function canReschedule(appointment) {

        return Boolean(
            appointment &&
            appointment.status === "confirmed" &&
            getAppointmentStart(appointment) > new Date()
        );

    }

    function canCancel(appointment) {

        return Boolean(
            appointment &&
            [
                "confirmed",
                "pending",
                "reschedule_requested"
            ].includes(appointment.status) &&
            getAppointmentStart(appointment) > new Date()
        );

    }

    function canEditAlternative(appointment) {

        return (
            canReschedule(appointment) &&
            isPracticalAppointment(appointment)
        );

    }

    /* =====================================
       STATISTIC CARDS
    ===================================== */

    function updateStatistics() {

        const records = getStudentAppointments();

        setText(
            "myAppointmentUpcomingCount",
            getUpcomingAppointments().length
        );

        setText(
            "myAppointmentCompletedCount",
            records.filter(
                item => item.status === "completed"
            ).length
        );

        setText(
            "myAppointmentRescheduledCount",
            records.filter(
                item => item.status === "rescheduled"
            ).length
        );

        setText(
            "myAppointmentCanceledCount",
            records.filter(
                item => item.status === "canceled"
            ).length
        );

        setText(
            "myAppointmentAllCount",
            records.length
        );

    }

    /* =====================================
       COURSE FILTER OPTIONS
    ===================================== */

    function populateCourseFilter() {

        const selectedCourse = courseFilter.value;

        const courses = [
            ...new Set(
                getStudentAppointments().map(
                    appointment => appointment.course
                )
            )
        ].sort();

        courseFilter.replaceChildren();

        courseFilter.add(
            new Option("All Courses", "all")
        );

        courses.forEach(course => {

            courseFilter.add(
                new Option(course, course)
            );

        });

        courseFilter.value = courses.includes(selectedCourse)
            ? selectedCourse
            : "all";

    }

    /* =====================================
       APPOINTMENT TABS
    ===================================== */

    function getRecordsByView() {

        const records = getStudentAppointments();

        switch (currentView) {

            case "upcoming":

                return getUpcomingAppointments();

            case "pending":

                return records.filter(appointment =>

                    [
                        "pending",
                        "reschedule_requested"
                    ].includes(appointment.status)

                );

            case "history":

                return getAppointmentHistory();

            default:

                return records;

        }

    }

    function setView(view) {

        const allowedViews = [
            "all",
            "upcoming",
            "pending",
            "history"
        ];

        if (!allowedViews.includes(view)) {
            return;
        }

        currentView = view;
        currentPage = 1;

        statusFilter.value = "all";

        tabs.forEach(tab => {

            const active = tab.dataset.view === view;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        renderAppointments();

    }

    /* =====================================
       DATE FILTER
    ===================================== */

    function matchesDate(appointment, filter) {

        const today = localDate();

        switch (filter) {

            case "today":

                return appointment.date === today;

            case "upcoming":

                return getAppointmentStart(appointment) >= new Date();

            case "month":

                return appointment.date.slice(0, 7) ===
                    today.slice(0, 7);

            case "past":

                return getAppointmentStart(appointment) < new Date();

            default:

                return true;

        }

    }

    /* =====================================
       SEARCH AND FILTER APPOINTMENTS
    ===================================== */

    function getFilteredAppointments() {

        const search = searchInput.value
            .trim()
            .toLowerCase();

        const course = courseFilter.value;
        const status = statusFilter.value;
        const date = dateFilter.value;

        return getRecordsByView()

            .filter(appointment => {

                const searchableText = [

                    appointment.id,
                    appointment.course,

                    getInstructorName(
                        appointment.instructorId
                    ),

                    statusLabels[appointment.status],

                    appointment.paymentStatus,
                    appointment.date,
                    appointment.originalReference,
                    appointment.replacementReference

                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();

                return (

                    searchableText.includes(search) &&

                    (
                        course === "all" ||
                        appointment.course === course
                    ) &&

                    (
                        status === "all" ||
                        appointment.status === status
                    ) &&

                    matchesDate(appointment, date)

                );

            })

            .sort((a, b) => {

                const now = new Date();

                const activeStatuses = [
                    "confirmed",
                    "pending",
                    "reschedule_requested"
                ];

                const aUpcoming =
                    activeStatuses.includes(a.status) &&
                    getAppointmentStart(a) >= now;

                const bUpcoming =
                    activeStatuses.includes(b.status) &&
                    getAppointmentStart(b) >= now;

                if (aUpcoming !== bUpcoming) {
                    return aUpcoming ? -1 : 1;
                }

                if (aUpcoming && bUpcoming) {

                    return getAppointmentStart(a) -
                        getAppointmentStart(b);

                }

                return getAppointmentStart(b) -
                    getAppointmentStart(a);

            });

    }

    /* =====================================
       STATUS AND PAYMENT BADGES
    ===================================== */

    function createStatusBadge(status) {

        return createElement(

            "span",

            `status-badge ${status}`,

            statusLabels[status] || status

        );

    }

    function createPaymentBadge(paymentStatus) {

        const label = paymentStatus || "Not provided";

        const badgeClass = label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-");

        return createElement(

            "span",

            `student-payment-badge ${badgeClass}`,

            label

        );

    }

    /* =====================================
       TABLE ACTION BUTTON
    ===================================== */

    function createActionButton(
        icon,
        label,
        className,
        handler
    ) {

        const button = createElement(

            "button",

            `table-action ${className || ""}`

        );

        button.type = "button";
        button.title = label;

        button.setAttribute("aria-label", label);

        button.appendChild(createIcon(icon));

        button.addEventListener("click", handler);

        return button;

    }

    /* =====================================
       CREATE APPOINTMENT TABLE ROW
    ===================================== */

    function createAppointmentRow(appointment) {

        const row = createElement(
            "tr",
            appointment.status
        );

        /* REFERENCE */

        const referenceCell = createElement("td");

        referenceCell.appendChild(

            createElement(
                "strong",
                "appointment-reference",
                appointment.id
            )

        );

        if (appointment.originalReference) {

            referenceCell.appendChild(

                createElement(
                    "small",
                    "appointment-reference-note",
                    `From ${appointment.originalReference}`
                )

            );

        }

        if (appointment.replacementReference) {

            referenceCell.appendChild(

                createElement(
                    "small",
                    "appointment-reference-note",
                    `New: ${appointment.replacementReference}`
                )

            );

        }

        row.appendChild(referenceCell);

        /* COURSE */

        const courseCell = createElement("td");

        const courseWrapper = createElement(
            "div",
            "student-appointment-course"
        );

        const courseIcon = createElement(
            "div",
            "student-appointment-course-icon"
        );

        let iconName = "car-front";

        if (appointment.course === "TDC") {

            iconName = "book-open";

        } else if (
            appointment.course.includes("Motorcycle")
        ) {

            iconName = "bike";

        }

        courseIcon.appendChild(
            createIcon(iconName)
        );

        const courseInfo = createElement("div");

        courseInfo.appendChild(

            createElement(
                "strong",
                "",
                appointment.course
            )

        );

        courseInfo.appendChild(

            createElement(

                "small",

                "",

                appointment.course === "TDC"
                    ? "Theoretical Driving"
                    : "Practical Driving"

            )

        );

        courseWrapper.append(
            courseIcon,
            courseInfo
        );

        courseCell.appendChild(courseWrapper);

        row.appendChild(courseCell);

        /* INSTRUCTOR, DATE, AND TIME */

        row.append(

            createCell(
                getInstructorName(appointment.instructorId)
            ),

            createCell(
                formatDate(appointment.date)
            ),

            createCell(
                timeRange(
                    appointment.startTime,
                    appointment.endTime
                )
            )

        );

        /* PAYMENT */

        const paymentCell = createElement("td");

        paymentCell.appendChild(
            createPaymentBadge(appointment.paymentStatus)
        );

        row.appendChild(paymentCell);

        /* STATUS */

        const statusCell = createElement("td");

        statusCell.appendChild(
            createStatusBadge(appointment.status)
        );

        row.appendChild(statusCell);

        /* ACTION */

        const actionCell = createElement("td");

        const actions = createElement(
            "div",
            "student-appointment-actions"
        );

        actions.appendChild(

            createActionButton(

                "eye",

                `View details for ${appointment.id}`,

                "",

                () => openAppointmentDetails(appointment.id)

            )

        );

        actionCell.appendChild(actions);

        row.appendChild(actionCell);

        return row;

    }

    /* =====================================
       RENDER APPOINTMENT TABLE
    ===================================== */

    function renderAppointments() {

        const records = getFilteredAppointments();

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

        tableBody.replaceChildren();

        visibleRecords.forEach(appointment => {

            tableBody.appendChild(
                createAppointmentRow(appointment)
            );

        });

        /* EMPTY STATE */

        const emptyState = $("myAppointmentEmpty");

        emptyState.hidden = records.length > 0;

        if (records.length === 0) {

            const heading = emptyState.querySelector("h4");
            const description = emptyState.querySelector("p");

            if (heading) {

                heading.textContent = "No Matching Appointments";

            }

            if (description) {

                description.textContent =
                    "There are no appointments matching your current view or filters.";

            }

        }

        /* RECORD COUNT */

        setText(

            "myAppointmentRecordCount",

            records.length === 0

                ? "Showing 0 records"

                : `Showing ${start + 1}–${
                    start + visibleRecords.length
                } of ${records.length} records`

        );

        /* PAGINATION */

        setText(

            "myAppointmentPageNumber",

            `Page ${currentPage} of ${totalPages}`

        );

        previousButton.disabled = currentPage <= 1;

        nextButton.disabled = currentPage >= totalPages;

        refreshIcons();

    }

    /* =====================================
       APPOINTMENT DETAILS MODAL
    ===================================== */

    function openAppointmentDetails(id) {

        const appointment = getAppointment(id);

        if (!appointment) {
            return;
        }

        selectedAppointmentId = id;

        /* SUMMARY */

        setText(
            "myDetailCourseHeading",
            appointment.course
        );

        setText(
            "myDetailReferenceHeading",
            appointment.id
        );

        const summary = $("myAppointmentDetailSummary");

        summary.className =
            `student-history-detail-summary ${appointment.status}`;

        const badge = $("myDetailStatusBadge");

        badge.className =
            `status-badge ${appointment.status}`;

        badge.textContent =
            statusLabels[appointment.status] ||
            appointment.status;

        /* APPOINTMENT INFORMATION */

        setText("myDetailReference", appointment.id);

        setText("myDetailStudent", student.name);

        setText("myDetailCourse", appointment.course);

        setText(

            "myDetailInstructor",

            getInstructorName(appointment.instructorId)

        );

        setText(

            "myDetailDate",

            formatDate(appointment.date)

        );

        setText(

            "myDetailTime",

            timeRange(
                appointment.startTime,
                appointment.endTime
            )

        );

        setText(

            "myDetailStatus",

            statusLabels[appointment.status]

        );

        setText(

            "myDetailPaymentStatus",

            appointment.paymentStatus || "Not provided"

        );

        setText(

            "myDetailPaymentMethod",

            appointment.paymentMethod || "Not provided"

        );

        setText(

            "myDetailUpdatedDate",

            formatDate(appointment.updatedDate)

        );

        /* ALTERNATIVE SCHEDULE */

        const alternativeSection =
            $("myDetailAlternativeSection");

        alternativeSection.hidden = !(

            isPracticalAppointment(appointment) ||

            appointment.alternativeDate

        );

        setText(

            "myDetailAlternativeSchedule",

            formatAlternativeSchedule(appointment)

        );

        /* UPDATED SCHEDULE */

        const updatedSection =
            $("myDetailUpdatedSection");

        updatedSection.hidden =
            appointment.status !== "rescheduled";

        setText(

            "myDetailNewDate",

            formatDate(appointment.newDate)

        );

        setText(

            "myDetailNewTime",

            timeRange(
                appointment.newStartTime,
                appointment.newEndTime
            )

        );

        setText(

            "myDetailReplacement",

            appointment.replacementReference || "Not provided"

        );

        /* PENDING RESCHEDULE REQUEST */

        $("myDetailPendingRequest").hidden =
            appointment.status !== "reschedule_requested";

        setText(

            "myDetailRequestedDate",

            formatDate(appointment.requestedDate)

        );

        setText(

            "myDetailRequestedTime",

            timeRange(
                appointment.requestedStartTime,
                appointment.requestedEndTime
            )

        );

        /* REMARKS */

        setText(

            "myDetailRemarks",

            appointment.remarks || "No additional remarks."

        );

        /* CANCELLATION POLICY */

        $("myDetailCancellationNotice").hidden =
            appointment.status !== "canceled";

        /* ELIGIBLE APPOINTMENT ACTIONS */

        const rescheduleButton =
            $("openRescheduleAppointment");

        const cancelButton =
            $("openCancelAppointment");

        const alternativeButton =
            $("editAlternativeSchedule");

        rescheduleButton.hidden =
            !canReschedule(appointment);

        cancelButton.hidden =
            !canCancel(appointment);

        alternativeButton.hidden =
            !canEditAlternative(appointment);

        /*
           Actions remain disabled until their
           respective functionality is implemented.
        */

        rescheduleButton.disabled = !canReschedule(appointment);

        cancelButton.disabled = !canCancel(appointment);

        alternativeButton.disabled = !canEditAlternative(appointment);

        alternativeButton.innerHTML = appointment.alternativeDate
            ? '<i data-lucide="pencil"></i> Edit Alternative Schedule'
            : '<i data-lucide="calendar-plus"></i> Add Alternative Schedule';

        /* OPEN MODAL */

        if (!detailsModal.open) {

            detailsModal.showModal();

        }

        refreshIcons();

    }

    function closeAppointmentDetails() {

        if (detailsModal.open) {

            detailsModal.close();

        }

    }

    $("closeMyAppointmentDetails").addEventListener(

        "click",

        closeAppointmentDetails

    );

    $("myAppointmentDetailsDone").addEventListener(

        "click",

        closeAppointmentDetails

    );

    /* =====================================
       ENABLE SEARCH AND FILTER CONTROLS
    ===================================== */

    [

        searchInput,

        courseFilter,

        statusFilter,

        dateFilter,

        $("resetMyAppointmentFilters"),

        ...tabs

    ].forEach(control => {

        control.disabled = false;

    });

    /* =====================================
       TAB EVENTS
    ===================================== */

    tabs.forEach(tab => {

        tab.addEventListener("click", () => {

            setView(tab.dataset.view);

        });

    });

    /* =====================================
       FILTER EVENTS
    ===================================== */

    searchInput.addEventListener("input", () => {

        currentPage = 1;

        renderAppointments();

    });

    [

        courseFilter,

        statusFilter,

        dateFilter

    ].forEach(filter => {

        filter.addEventListener("change", () => {

            currentPage = 1;

            renderAppointments();

        });

    });

    /* =====================================
       RESET FILTERS
    ===================================== */

    $("resetMyAppointmentFilters").addEventListener(

        "click",

        () => {

            searchInput.value = "";

            courseFilter.value = "all";

            statusFilter.value = "all";

            dateFilter.value = "all";

            setView("all");

        }

    );

    /* =====================================
       PAGINATION EVENTS
    ===================================== */

    previousButton.addEventListener("click", () => {

        if (currentPage > 1) {

            currentPage--;

            renderAppointments();

        }

    });

    nextButton.addEventListener("click", () => {

        if (currentPage < totalPages) {

            currentPage++;

            renderAppointments();

        }

    });

    /* =====================================
       ACTION FEEDBACK TOAST
    ===================================== */

    let toastTimer;

    function showToast(title, message, type = "success") {

        const toast = $("studentAppointmentToast");

        clearTimeout(toastTimer);

        toast.className = `student-action-toast ${type}`;

        setText("studentAppointmentToastTitle", title);

        setText("studentAppointmentToastMessage", message);

        const iconContainer = $("studentAppointmentToastIcon");

        const icons = {

            success: "circle-check",

            error: "circle-alert",

            warning: "triangle-alert",

            info: "info"

        };

        iconContainer.replaceChildren(

            createIcon(icons[type] || "info")

        );

        toast.hidden = false;

        refreshIcons();

        toastTimer = setTimeout(() => {

            toast.hidden = true;

        }, 6000);

    }

    $("closeStudentAppointmentToast").addEventListener(

        "click",

        () => {

            clearTimeout(toastTimer);

            $("studentAppointmentToast").hidden = true;

        }

    );

   
/* =====================================
   STEP 130.2 - RESCHEDULING FUNCTIONALITY
===================================== */

const rescheduleModal = $("rescheduleAppointmentModal");

const rescheduleForm = $("rescheduleAppointmentForm");

const rescheduleDate = $("rescheduleNewDate");

const rescheduleTime = $("rescheduleNewTime");

const rescheduleReason = $("rescheduleReason");

const rescheduleAcknowledgment =
    $("rescheduleAcknowledgment");

const submitRescheduleButton =
    $("submitRescheduleRequest");

/* =====================================
   TIME CONVERSION HELPERS
===================================== */

function timeToMinutes(time) {

    const [hours, minutes] = time.split(":").map(Number);

    return hours * 60 + minutes;

}

function minutesToTime(minutes) {

    const hours = Math.floor(minutes / 60);

    const remainingMinutes = minutes % 60;

    return (
        String(hours).padStart(2, "0") +
        ":" +
        String(remainingMinutes).padStart(2, "0")
    );

}

/* =====================================
   CHECK SCHEDULE OVERLAP
===================================== */

function schedulesOverlap(
    firstStart,
    firstEnd,
    secondStart,
    secondEnd
) {

    return (

        timeToMinutes(firstStart) <
        timeToMinutes(secondEnd) &&

        timeToMinutes(firstEnd) >
        timeToMinutes(secondStart)

    );

}

/* =====================================
   CHECK STUDENT SCHEDULE CONFLICT
===================================== */

function hasStudentScheduleConflict(
    appointmentId,
    date,
    startTime,
    endTime
) {

    const activeStatuses = [
        "confirmed",
        "pending",
        "reschedule_requested"
    ];

    return getStudentAppointments().some(record => {

        if (record.id === appointmentId) {
            return false;
        }

        if (!activeStatuses.includes(record.status)) {
            return false;
        }

        const originalConflict =

            record.date === date &&

            schedulesOverlap(
                startTime,
                endTime,
                record.startTime,
                record.endTime
            );

        const requestedConflict =

            record.status === "reschedule_requested" &&

            record.requestedDate === date &&

            record.requestedStartTime &&

            record.requestedEndTime &&

            schedulesOverlap(
                startTime,
                endTime,
                record.requestedStartTime,
                record.requestedEndTime
            );

        return originalConflict || requestedConflict;

    });

}

/* =====================================
   GENERATE DEMONSTRATION TIME SLOTS

   These are sample schedules only.
   Actual instructor availability will
   come from the backend.
===================================== */

function getPreviewRescheduleSlots(appointment, date) {

    if (!appointment || !date || date < localDate()) {

        return [];

    }

    if (date > dateOffset(90)) {

        return [];

    }

    const selectedDate = new Date(date + "T00:00:00");

    const day = selectedDate.getDay();

    let candidateSlots = [];

    /* THEORETICAL DRIVING COURSE */

    if (appointment.course === "TDC") {

        // Friday and Saturday sample schedule

        if (day !== 5 && day !== 6) {

            return [];

        }

        candidateSlots = [

            {
                startTime: "08:00",
                endTime: "17:00"
            }

        ];

    } else if (appointment.course.startsWith("PDC")) {

        /* PRACTICAL DRIVING COURSE */

        // Default instructor working days:
        // Monday to Friday

        if (day === 0 || day === 6) {

            return [];

        }

        const duration =

            timeToMinutes(appointment.endTime) -

            timeToMinutes(appointment.startTime);

        if (duration <= 0) {

            return [];

        }

        const workingPeriods = [

            {
                start: 8 * 60,
                end: 12 * 60
            },

            {
                start: 13 * 60,
                end: 17 * 60
            }

        ];

        workingPeriods.forEach(period => {

            for (

                let start = period.start;

                start + duration <= period.end;

                start += duration

            ) {

                candidateSlots.push({

                    startTime: minutesToTime(start),

                    endTime: minutesToTime(start + duration)

                });

            }

        });

    }

    /* VALIDATE GENERATED SLOTS */

    return candidateSlots.filter(slot => {

        const slotStart = new Date(

            `${date}T${slot.startTime}:00`

        );

        /* Prevent past time slots */

        if (slotStart <= new Date()) {

            return false;

        }

        /* Prevent selecting the original schedule */

        if (

            date === appointment.date &&

            schedulesOverlap(
                slot.startTime,
                slot.endTime,
                appointment.startTime,
                appointment.endTime
            )

        ) {

            return false;

        }

        /* Prevent conflicts with other student appointments */

        if (

            hasStudentScheduleConflict(

                appointment.id,

                date,

                slot.startTime,

                slot.endTime

            )

        ) {

            return false;

        }

        return true;

    });

}

/* =====================================
   FORM FEEDBACK MESSAGE
===================================== */

function showRescheduleMessage(message, type = "error") {

    const messageElement = $("rescheduleFormMessage");

    messageElement.className =
        `student-form-message ${type}`;

    messageElement.textContent = message;

    messageElement.hidden = false;

}

function clearRescheduleMessage() {

    const messageElement = $("rescheduleFormMessage");

    messageElement.textContent = "";

    messageElement.hidden = true;

}

/* =====================================
   UPDATE SUBMIT BUTTON
===================================== */

function updateRescheduleSubmitButton() {

    const appointment = getSelectedAppointment();

    submitRescheduleButton.disabled = !(

        canReschedule(appointment) &&

        rescheduleDate.value &&

        rescheduleTime.value &&

        rescheduleReason.value.trim() &&

        rescheduleAcknowledgment.checked

    );

}

/* =====================================
   LOAD SAMPLE TIME SLOTS
===================================== */

function loadRescheduleTimeSlots() {

    const appointment = getSelectedAppointment();

    const selectedDate = rescheduleDate.value;

    clearRescheduleMessage();

    rescheduleTime.replaceChildren();

    rescheduleTime.disabled = true;

    if (!selectedDate) {

        rescheduleTime.add(

            new Option("Select a date first", "")

        );

        updateRescheduleSubmitButton();

        return;

    }

    const slots = getPreviewRescheduleSlots(

        appointment,

        selectedDate

    );

    if (slots.length === 0) {

        rescheduleTime.add(

            new Option("No sample time slots", "")

        );

        showRescheduleMessage(

            "No eligible sample time slots for this date. " +

            "Please select another date.",

            "error"

        );

        updateRescheduleSubmitButton();

        return;

    }

    rescheduleTime.add(

        new Option("Select a time slot", "")

    );

    slots.forEach(slot => {

        const value =

            `${slot.startTime}|${slot.endTime}`;

        const label = timeRange(

            slot.startTime,

            slot.endTime

        );

        rescheduleTime.add(

            new Option(label, value)

        );

    });

    rescheduleTime.disabled = false;

    showRescheduleMessage(

        "These are demonstration time slots. " +

        "Actual availability requires backend verification.",

        "info"

    );

    updateRescheduleSubmitButton();

}

/* =====================================
   OPEN RESCHEDULE MODAL
===================================== */

function openRescheduleModal() {

    const appointment = getSelectedAppointment();

    if (!canReschedule(appointment)) {

        showToast(

            "Rescheduling Unavailable",

            "This appointment is no longer eligible for rescheduling.",

            "warning"

        );

        return;

    }

    /* RESET FORM */

    rescheduleForm.reset();

    clearRescheduleMessage();

    rescheduleDate.min = localDate();

    rescheduleDate.max = dateOffset(90);

    rescheduleDate.disabled = false;

    rescheduleReason.disabled = false;

    rescheduleAcknowledgment.disabled = false;

    rescheduleTime.replaceChildren();

    rescheduleTime.add(

        new Option("Select a date first", "")

    );

    rescheduleTime.disabled = true;

    submitRescheduleButton.disabled = true;

    /* DISPLAY ORIGINAL APPOINTMENT */

    setText(

        "rescheduleReference",

        appointment.id

    );

    setText(

        "rescheduleCourse",

        appointment.course

    );

    setText(

        "rescheduleCurrentDate",

        formatDate(appointment.date)

    );

    setText(

        "rescheduleCurrentTime",

        timeRange(
            appointment.startTime,
            appointment.endTime
        )

    );

    closeAppointmentDetails();

    if (!rescheduleModal.open) {

        rescheduleModal.showModal();

    }

    refreshIcons();

}

/* =====================================
   CLOSE RESCHEDULE MODAL
===================================== */

function closeRescheduleModal(returnToDetails = true) {

    if (rescheduleModal.open) {

        rescheduleModal.close();

    }

    rescheduleForm.reset();

    clearRescheduleMessage();

    if (returnToDetails && selectedAppointmentId) {

        openAppointmentDetails(selectedAppointmentId);

    }

}

/* =====================================
   RESCHEDULE FORM EVENTS
===================================== */

$("openRescheduleAppointment").addEventListener(

    "click",

    openRescheduleModal

);

$("closeRescheduleModal").addEventListener(

    "click",

    () => closeRescheduleModal()

);

$("backFromReschedule").addEventListener(

    "click",

    () => closeRescheduleModal()

);

rescheduleModal.addEventListener("cancel", event => {

    event.preventDefault();

    closeRescheduleModal();

});

rescheduleDate.addEventListener(

    "change",

    loadRescheduleTimeSlots

);

rescheduleTime.addEventListener(

    "change",

    updateRescheduleSubmitButton

);

rescheduleReason.addEventListener(

    "input",

    updateRescheduleSubmitButton

);

rescheduleAcknowledgment.addEventListener(

    "change",

    updateRescheduleSubmitButton

);

/* =====================================
   SUBMIT RESCHEDULE REQUEST
===================================== */

rescheduleForm.addEventListener("submit", event => {

    event.preventDefault();

    clearRescheduleMessage();

    const appointment = getSelectedAppointment();

    /* VALIDATE APPOINTMENT ELIGIBILITY */

    if (!canReschedule(appointment)) {

        showRescheduleMessage(

            "This appointment is no longer eligible for rescheduling."

        );

        updateRescheduleSubmitButton();

        return;

    }

    const newDate = rescheduleDate.value;

    const selectedTime = rescheduleTime.value;

    const reason = rescheduleReason.value.trim();

    /* VALIDATE REQUIRED FIELDS */

    if (!newDate || !selectedTime || !reason) {

        showRescheduleMessage(

            "Please complete all required fields."

        );

        return;

    }

    if (reason.length > 500) {

        showRescheduleMessage(

            "The reason must not exceed 500 characters."

        );

        return;

    }

    /* VALIDATE ACKNOWLEDGMENT */

    if (!rescheduleAcknowledgment.checked) {

        showRescheduleMessage(

            "Please acknowledge the rescheduling conditions."

        );

        return;

    }

    /* VALIDATE SELECTED TIME SLOT AGAIN */

    const [newStartTime, newEndTime] =
        selectedTime.split("|");

    const validSlots = getPreviewRescheduleSlots(

        appointment,

        newDate

    );

    const validSelection = validSlots.some(slot =>

        slot.startTime === newStartTime &&

        slot.endTime === newEndTime

    );

    if (!validSelection) {

        showRescheduleMessage(

            "The selected time slot is no longer eligible. " +

            "Please select another schedule."

        );

        return;

    }

    /* =================================
       SAVE DEMONSTRATION REQUEST

       Do not overwrite the original
       appointment date or time.

       Do not change payment status.
    ================================= */

    appointment.requestedDate = newDate;

    appointment.requestedStartTime = newStartTime;

    appointment.requestedEndTime = newEndTime;

    appointment.rescheduleReason = reason;

    appointment.requestedAt = new Date().toISOString();

    appointment.status = "reschedule_requested";

    appointment.updatedDate = localDate();

    appointment.remarks =

        "Reschedule request awaiting approval. " +

        "The original appointment remains valid. " +

        "Reason: " + reason;

    /* CLOSE FORM */

    closeRescheduleModal(false);

    /* REFRESH APPOINTMENT RECORDS */

    updateStatistics();

    searchInput.value = "";

    courseFilter.value = "all";

    dateFilter.value = "all";

    setView("pending");

    /* DISPLAY FEEDBACK */

    showToast(

        "Sample Reschedule Request Submitted",

        "Your requested schedule is awaiting approval in this preview. " +

        "Your original appointment remains unchanged.",

        "success"

    );

});


/* =====================================
   STEP 130.3 - CANCELLATION FUNCTIONALITY
===================================== */

const cancelModal = $("cancelAppointmentModal");

const cancelForm = $("cancelAppointmentForm");

const cancellationReason = $("cancellationReason");

const otherCancellationReason =
    $("otherCancellationReason");

const otherCancellationReasonField =
    $("otherCancellationReasonField");

const cancelPolicyAcknowledgment =
    $("cancelPolicyAcknowledgment");

const confirmCancellationButton =
    $("confirmCancellationBtn");

const rescheduleInsteadButton =
    $("rescheduleInsteadBtn");

/* =====================================
   CANCELLATION FORM MESSAGE
===================================== */

function showCancellationMessage(
    message,
    type = "error"
) {

    const element = $("cancelFormMessage");

    element.className =
        `student-form-message ${type}`;

    element.textContent = message;

    element.hidden = false;

}

function clearCancellationMessage() {

    const element = $("cancelFormMessage");

    element.textContent = "";

    element.hidden = true;

}

/* =====================================
   GET CANCELLATION REASON
===================================== */

function getCancellationReason() {

    if (cancellationReason.value === "other") {

        return otherCancellationReason.value.trim();

    }

    return cancellationReason.value.trim();

}

/* =====================================
   UPDATE CONFIRM CANCELLATION BUTTON
===================================== */

function updateCancellationButton() {

    const appointment = getSelectedAppointment();

    const reason = getCancellationReason();

    confirmCancellationButton.disabled = !(

        canCancel(appointment) &&

        reason.length > 0 &&

        reason.length <= 500 &&

        cancelPolicyAcknowledgment.checked

    );

}

/* =====================================
   HANDLE OTHER CANCELLATION REASON
===================================== */

function handleCancellationReason() {

    const isOther =
        cancellationReason.value === "other";

    otherCancellationReasonField.hidden = !isOther;

    otherCancellationReason.disabled = !isOther;

    otherCancellationReason.required = isOther;

    if (!isOther) {

        otherCancellationReason.value = "";

    }

    clearCancellationMessage();

    updateCancellationButton();

}

/* =====================================
   RESET CANCELLATION FORM
===================================== */

function resetCancellationForm() {

    cancelForm.reset();

    otherCancellationReasonField.hidden = true;

    otherCancellationReason.disabled = true;

    otherCancellationReason.required = false;

    confirmCancellationButton.disabled = true;

    clearCancellationMessage();

}

/* =====================================
   OPEN CANCELLATION MODAL
===================================== */

function openCancellationModal() {

    const appointment = getSelectedAppointment();

    /* CHECK APPOINTMENT ELIGIBILITY */

    if (!canCancel(appointment)) {

        showToast(

            "Cancellation Unavailable",

            "This appointment is no longer eligible for cancellation.",

            "warning"

        );

        return;

    }

    resetCancellationForm();

    cancellationReason.disabled = false;

    cancelPolicyAcknowledgment.disabled = false;

    /* DISPLAY APPOINTMENT INFORMATION */

    setText(

        "cancelAppointmentReference",

        appointment.id

    );

    setText(

        "cancelAppointmentCourse",

        appointment.course

    );

    setText(

        "cancelAppointmentDate",

        formatDate(appointment.date)

    );

    setText(

        "cancelAppointmentTime",

        timeRange(

            appointment.startTime,

            appointment.endTime

        )

    );

    setText(

        "cancelAppointmentPayment",

        appointment.paymentStatus || "Not provided"

    );

    /* RESCHEDULE INSTEAD AVAILABILITY */

    rescheduleInsteadButton.hidden =
        !canReschedule(appointment);

    rescheduleInsteadButton.disabled =
        !canReschedule(appointment);

    /* OPEN MODAL */

    closeAppointmentDetails();

    if (!cancelModal.open) {

        cancelModal.showModal();

    }

    refreshIcons();

}

/* =====================================
   CLOSE CANCELLATION MODAL
===================================== */

function closeCancellationModal(
    returnToDetails = true
) {

    if (cancelModal.open) {

        cancelModal.close();

    }

    resetCancellationForm();

    if (returnToDetails && selectedAppointmentId) {

        openAppointmentDetails(
            selectedAppointmentId
        );

    }

}

/* =====================================
   OPEN CANCELLATION FORM
===================================== */

$("openCancelAppointment").addEventListener(

    "click",

    openCancellationModal

);

/* =====================================
   KEEP APPOINTMENT
===================================== */

$("keepAppointmentBtn").addEventListener(

    "click",

    () => {

        closeCancellationModal();

    }

);

/* =====================================
   CLOSE MODAL BUTTON
===================================== */

$("closeCancelModal").addEventListener(

    "click",

    () => {

        closeCancellationModal();

    }

);

/* =====================================
   ESCAPE KEY
===================================== */

cancelModal.addEventListener(

    "cancel",

    event => {

        event.preventDefault();

        closeCancellationModal();

    }

);

/* =====================================
   RESCHEDULE INSTEAD
===================================== */

rescheduleInsteadButton.addEventListener(

    "click",

    () => {

        const appointment = getSelectedAppointment();

        if (!canReschedule(appointment)) {

            showCancellationMessage(

                "This appointment is not eligible for a new reschedule request."

            );

            return;

        }

        closeCancellationModal(false);

        openRescheduleModal();

    }

);

/* =====================================
   CANCELLATION FORM EVENTS
===================================== */

cancellationReason.addEventListener(

    "change",

    handleCancellationReason

);

otherCancellationReason.addEventListener(

    "input",

    () => {

        clearCancellationMessage();

        updateCancellationButton();

    }

);

cancelPolicyAcknowledgment.addEventListener(

    "change",

    updateCancellationButton

);

/* =====================================
   CONFIRM APPOINTMENT CANCELLATION
===================================== */

cancelForm.addEventListener(

    "submit",

    event => {

        event.preventDefault();

        clearCancellationMessage();

        const appointment =
            getSelectedAppointment();

        /* VALIDATE APPOINTMENT OWNERSHIP */

        const belongsToStudent =
            appointment &&
            getStudentAppointments().some(

                record => record.id === appointment.id

            );

        if (!belongsToStudent) {

            showCancellationMessage(

                "This appointment is not available in your records."

            );

            return;

        }

        /* VALIDATE APPOINTMENT ELIGIBILITY */

        if (!canCancel(appointment)) {

            showCancellationMessage(

                "This appointment can no longer be canceled."

            );

            updateCancellationButton();

            return;

        }

        /* VALIDATE CANCELLATION REASON */

        const reason = getCancellationReason();

        if (!reason) {

            showCancellationMessage(

                "Please provide a cancellation reason."

            );

            return;

        }

        if (reason.length > 500) {

            showCancellationMessage(

                "The cancellation reason must not exceed 500 characters."

            );

            return;

        }

        /* VALIDATE NO REFUND POLICY */

        if (!cancelPolicyAcknowledgment.checked) {

            showCancellationMessage(

                "Please acknowledge the No Refund Policy before proceeding."

            );

            return;

        }

        /* PREVENT REPEATED SUBMISSION */

        confirmCancellationButton.disabled = true;

        /* =================================
           PRESERVE ORIGINAL APPOINTMENT DATA
        ================================= */

        const previousStatus = appointment.status;

        const canceledDate = localDate();

        const canceledAt = new Date().toISOString();

        /* =================================
           UPDATE SAMPLE APPOINTMENT RECORD
        ================================= */

        appointment.previousStatus = previousStatus;

        appointment.status = "canceled";

        appointment.cancellationReason = reason;

        appointment.canceledBy = "student";

        appointment.canceledAt = canceledAt;

        appointment.canceledDate = canceledDate;

        appointment.updatedDate = canceledDate;

        appointment.noRefundAcknowledged = true;

        /* =================================
           CLEAR PENDING RESCHEDULE REQUEST

           The original schedule is canceled,
           so its pending request is no longer
           active.
        ================================= */

        if (previousStatus === "reschedule_requested") {

            appointment.rescheduleRequestStatus =
                "withdrawn_due_to_cancellation";

            appointment.requestedDate = null;

            appointment.requestedStartTime = null;

            appointment.requestedEndTime = null;

        }

        /* =================================
           REMOVE ACTIVE ALTERNATIVE SCHEDULE
        ================================= */

        appointment.alternativeDate = null;

        appointment.alternativeStartTime = null;

        appointment.alternativeEndTime = null;

        /* =================================
           STANDBY RECOVERY ELIGIBILITY

           Flag only a previously confirmed
           eligible practical appointment.

           Actual vacancy creation and matching
           require backend integration.
        ================================= */

        const previouslyConfirmed = [

            "confirmed",

            "reschedule_requested"

        ].includes(previousStatus);

        const recoveryEligible =

            previouslyConfirmed &&

            isPracticalAppointment(appointment) &&

            getAppointmentStart(appointment) > new Date();

        appointment.recoveryCandidate =
            recoveryEligible;

        /* =================================
           PRESERVE PAYMENT INFORMATION

           Do not change payment status,
           payment method, or paid amount.

           No refund transaction is created.
        ================================= */

        appointment.remarks =

            "Appointment canceled by the student. " +

            "Reason: " + reason + ". " +

            "No Refund Policy acknowledged. " +

            "Existing payment information retained.";

        /* =================================
           CLOSE CANCELLATION MODAL
        ================================= */

        closeCancellationModal(false);

        /* =================================
           REFRESH STATISTICS AND RECORDS
        ================================= */

        updateStatistics();

        searchInput.value = "";

        courseFilter.value = "all";

        dateFilter.value = "all";

        setView("history");

        statusFilter.value = "canceled";

        renderAppointments();

        /* =================================
           DISPLAY SUCCESS MESSAGE
        ================================= */

        showToast(

            "Sample Appointment Canceled",

            "The appointment has been canceled in this preview. " +

            "Any payment already made remains non-refundable.",

            "success"

        );

    }

);

    
/* =====================================
   STEP 130.4 - ALTERNATIVE SCHEDULE
===================================== */

const alternativeModal =
    $("alternativeScheduleModal");

const alternativeForm =
    $("alternativeScheduleForm");

const alternativeDate =
    $("alternativePreferredDate");

const alternativeTime =
    $("alternativePreferredTime");

const alternativeAcknowledgment =
    $("alternativeAcknowledgment");

const saveAlternativeButton =
    $("saveAlternativeSchedule");

const removeAlternativeButton =
    $("removeAlternativeSchedule");

/* =====================================
   ALTERNATIVE FORM MESSAGE
===================================== */

function showAlternativeMessage(
    message,
    type = "error"
) {

    const element = $("alternativeFormMessage");

    element.className =
        `student-form-message ${type}`;

    element.textContent = message;

    element.hidden = false;

}

function clearAlternativeMessage() {

    const element = $("alternativeFormMessage");

    element.textContent = "";

    element.hidden = true;

}

/* =====================================
   GENERATE ALTERNATIVE TIME SLOTS

   These are preferred backup schedules.
   They are not verified available slots.
===================================== */

function getPreviewAlternativeSlots(
    appointment,
    date
) {

    if (!canEditAlternative(appointment)) {

        return [];

    }

    if (!date || date < localDate()) {

        return [];

    }

    if (date > dateOffset(90)) {

        return [];

    }

    /*
       Reuse the sample scheduling helper
       from Step 130.2.

       This checks:
       - Default working days
       - Appointment duration
       - Past time slots
       - Original schedule overlap
       - Student schedule conflicts
    */

    return getPreviewRescheduleSlots(
        appointment,
        date
    );

}

/* =====================================
   UPDATE SAVE BUTTON
===================================== */

function updateAlternativeSaveButton() {

    const appointment = getSelectedAppointment();

    saveAlternativeButton.disabled = !(

        canEditAlternative(appointment) &&

        alternativeDate.value &&

        alternativeTime.value &&

        alternativeAcknowledgment.checked

    );

}

/* =====================================
   LOAD ALTERNATIVE TIME SLOTS
===================================== */

function loadAlternativeTimeSlots(
    preferredValue = ""
) {

    const appointment = getSelectedAppointment();

    const date = alternativeDate.value;

    clearAlternativeMessage();

    alternativeTime.replaceChildren();

    alternativeTime.disabled = true;

    if (!date) {

        alternativeTime.add(

            new Option("Select a date first", "")

        );

        updateAlternativeSaveButton();

        return;

    }

    const slots = getPreviewAlternativeSlots(
        appointment,
        date
    );

    if (slots.length === 0) {

        alternativeTime.add(

            new Option("No eligible sample time slots", "")

        );

        showAlternativeMessage(

            "No eligible backup schedules for this date. " +

            "Please select another date."

        );

        updateAlternativeSaveButton();

        return;

    }

    alternativeTime.add(

        new Option("Select preferred time", "")

    );

    slots.forEach(slot => {

        const value =

            `${slot.startTime}|${slot.endTime}`;

        const label = timeRange(

            slot.startTime,

            slot.endTime

        );

        alternativeTime.add(

            new Option(label, value)

        );

    });

    alternativeTime.disabled = false;

    const validPreference = Array.from(

        alternativeTime.options

    ).some(option =>

        option.value === preferredValue

    );

    if (validPreference) {

        alternativeTime.value = preferredValue;

    }

    showAlternativeMessage(

        "This is a preferred backup schedule only. " +

        "Selecting it does not reserve or confirm the slot.",

        "info"

    );

    updateAlternativeSaveButton();

}

/* =====================================
   RESET ALTERNATIVE FORM
===================================== */

function resetAlternativeForm() {

    alternativeForm.reset();

    alternativeTime.replaceChildren();

    alternativeTime.add(

        new Option("Select a date first", "")

    );

    alternativeTime.disabled = true;

    saveAlternativeButton.disabled = true;

    removeAlternativeButton.disabled = true;

    removeAlternativeButton.hidden = true;

    clearAlternativeMessage();

}

/* =====================================
   OPEN ALTERNATIVE SCHEDULE MODAL
===================================== */

function openAlternativeModal() {

    const appointment = getSelectedAppointment();

    if (!canEditAlternative(appointment)) {

        showToast(

            "Alternative Schedule Unavailable",

            "This appointment is not eligible for an alternative schedule.",

            "warning"

        );

        return;

    }

    resetAlternativeForm();

    alternativeDate.min = localDate();

    alternativeDate.max = dateOffset(90);

    alternativeDate.disabled = false;

    alternativeAcknowledgment.disabled = false;

    /* DISPLAY CURRENT APPOINTMENT */

    setText(

        "alternativeReference",

        appointment.id

    );

    setText(

        "alternativeCourse",

        appointment.course

    );

    setText(

        "alternativeCurrentDate",

        formatDate(appointment.date)

    );

    setText(

        "alternativeCurrentTime",

        timeRange(

            appointment.startTime,

            appointment.endTime

        )

    );

    /* LOAD EXISTING ALTERNATIVE SCHEDULE */

    const hasAlternative = Boolean(

        appointment.alternativeDate &&

        appointment.alternativeStartTime &&

        appointment.alternativeEndTime

    );

    if (hasAlternative) {

        alternativeDate.value =
            appointment.alternativeDate;

        const preferredValue =

            appointment.alternativeStartTime +

            "|" +

            appointment.alternativeEndTime;

        loadAlternativeTimeSlots(preferredValue);

        removeAlternativeButton.hidden = false;

        removeAlternativeButton.disabled = false;

    }

    /* OPEN MODAL */

    closeAppointmentDetails();

    if (!alternativeModal.open) {

        alternativeModal.showModal();

    }

    updateAlternativeSaveButton();

    refreshIcons();

}

/* =====================================
   CLOSE ALTERNATIVE MODAL
===================================== */

function closeAlternativeModal(
    returnToDetails = true
) {

    if (alternativeModal.open) {

        alternativeModal.close();

    }

    resetAlternativeForm();

    if (returnToDetails && selectedAppointmentId) {

        openAppointmentDetails(

            selectedAppointmentId

        );

    }

}

/* =====================================
   MODAL EVENTS
===================================== */

$("editAlternativeSchedule").addEventListener(

    "click",

    openAlternativeModal

);

$("closeAlternativeModal").addEventListener(

    "click",

    () => closeAlternativeModal()

);

$("backFromAlternative").addEventListener(

    "click",

    () => closeAlternativeModal()

);

alternativeModal.addEventListener(

    "cancel",

    event => {

        event.preventDefault();

        closeAlternativeModal();

    }

);

/* =====================================
   FORM EVENTS
===================================== */

alternativeDate.addEventListener(

    "change",

    () => loadAlternativeTimeSlots()

);

alternativeTime.addEventListener(

    "change",

    updateAlternativeSaveButton

);

alternativeAcknowledgment.addEventListener(

    "change",

    updateAlternativeSaveButton

);

/* =====================================
   SAVE ALTERNATIVE SCHEDULE
===================================== */

alternativeForm.addEventListener(

    "submit",

    event => {

        event.preventDefault();

        clearAlternativeMessage();

        const appointment =
            getSelectedAppointment();

        /* VALIDATE OWNERSHIP */

        const belongsToStudent =

            appointment &&

            getStudentAppointments().some(

                record => record.id === appointment.id

            );

        if (!belongsToStudent) {

            showAlternativeMessage(

                "This appointment is not available in your records."

            );

            return;

        }

        /* VALIDATE ELIGIBILITY */

        if (!canEditAlternative(appointment)) {

            showAlternativeMessage(

                "This appointment is no longer eligible for an alternative schedule."

            );

            updateAlternativeSaveButton();

            return;

        }

        const preferredDate =
            alternativeDate.value;

        const preferredTime =
            alternativeTime.value;

        /* VALIDATE REQUIRED FIELDS */

        if (!preferredDate || !preferredTime) {

            showAlternativeMessage(

                "Please select your preferred date and time."

            );

            return;

        }

        /* VALIDATE ACKNOWLEDGMENT */

        if (!alternativeAcknowledgment.checked) {

            showAlternativeMessage(

                "Please acknowledge the alternative schedule conditions."

            );

            return;

        }

        const [startTime, endTime] =
            preferredTime.split("|");

        /* VALIDATE PREFERRED TIME SLOT */

        const validSlots =
            getPreviewAlternativeSlots(

                appointment,

                preferredDate

            );

        const validSelection = validSlots.some(

            slot =>

                slot.startTime === startTime &&

                slot.endTime === endTime

        );

        if (!validSelection) {

            showAlternativeMessage(

                "The selected backup schedule is no longer eligible. " +

                "Please select another schedule."

            );

            return;

        }

        /* =================================
           SAVE ALTERNATIVE PREFERENCE

           Do not change the confirmed
           appointment date, time, status,
           instructor, or payment.
        ================================= */

        appointment.alternativeDate =
            preferredDate;

        appointment.alternativeStartTime =
            startTime;

        appointment.alternativeEndTime =
            endTime;

        appointment.alternativeUpdatedAt =
            new Date().toISOString();

        appointment.updatedDate =
            localDate();

        appointment.alternativeAcknowledged =
            true;

        /* REFRESH APPOINTMENT DETAILS */

        closeAlternativeModal(false);

        renderAppointments();

        openAppointmentDetails(

            appointment.id

        );

        showToast(

            "Alternative Schedule Saved",

            "Your preferred backup schedule has been updated in this preview. " +

            "Your original appointment remains unchanged.",

            "success"

        );

    }

);

/* =====================================
   REMOVE ALTERNATIVE SCHEDULE
===================================== */

removeAlternativeButton.addEventListener(

    "click",

    () => {

        const appointment =
            getSelectedAppointment();

        if (

            !canEditAlternative(appointment) ||

            !getStudentAppointments().some(

                record => record.id === appointment.id

            )

        ) {

            showAlternativeMessage(

                "This alternative schedule can no longer be modified."

            );

            return;

        }

        if (!appointment.alternativeDate) {

            showAlternativeMessage(

                "There is no alternative schedule to remove."

            );

            return;

        }

        const confirmed = window.confirm(

            "Remove your preferred alternative schedule? " +

            "Your original confirmed appointment will remain unchanged."

        );

        if (!confirmed) {

            return;

        }

        /* REMOVE ALTERNATIVE PREFERENCE */

        appointment.alternativeDate = null;

        appointment.alternativeStartTime = null;

        appointment.alternativeEndTime = null;

        appointment.alternativeAcknowledged = false;

        appointment.alternativeUpdatedAt =
            new Date().toISOString();

        appointment.updatedDate =
            localDate();

        /* REFRESH APPOINTMENT DETAILS */

        closeAlternativeModal(false);

        renderAppointments();

        openAppointmentDetails(

            appointment.id

        );

        showToast(

            "Alternative Schedule Removed",

            "Your backup schedule has been removed. " +

            "Your original appointment remains unchanged.",

            "success"

        );

    }

);


/* =====================================
   STEP 130.5 - STANDBY RECOVERY
===================================== */

const recoverySection = $("myRecoveryOffersSection");
const recoveryList = $("myRecoveryOffersList");
const recoveryModal = $("recoveryOfferModal");

const recoveryAcknowledgment =
    $("recoveryOfferAcknowledgment");

const acceptRecoveryButton =
    $("acceptRecoveryOffer");

const declineRecoveryButton =
    $("declineRecoveryOffer");

let selectedRecoveryOffer = null;

/* =====================================
   CHECK OFFER ELIGIBILITY
===================================== */

function isRecoveryOfferEligible(offer) {

    if (!offer || offer.status !== "pending") {
        return false;
    }

    if (new Date(offer.expiresAt) <= new Date()) {
        return false;
    }

    if (offer.studentId !== student.id) {
        return false;
    }

    const appointment = getAppointment(
        offer.appointmentId
    );

    if (!canEditAlternative(appointment)) {
        return false;
    }

    if (
        appointment.course !== offer.course ||
        appointment.alternativeDate !== offer.date ||
        appointment.alternativeStartTime !== offer.startTime ||
        appointment.alternativeEndTime !== offer.endTime
    ) {
        return false;
    }

    const offeredStart = new Date(
        `${offer.date}T${offer.startTime}:00`
    );

    if (offeredStart <= new Date()) {
        return false;
    }

    return !hasStudentScheduleConflict(
        appointment.id,
        offer.date,
        offer.startTime,
        offer.endTime
    );

}

/* =====================================
   OFFER EXPIRATION COUNTDOWN
===================================== */

function getRecoveryRemainingTime(offer) {

    const remaining = Math.max(
        0,
        new Date(offer.expiresAt).getTime() - Date.now()
    );

    const seconds = Math.ceil(remaining / 1000);

    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = seconds % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );

}

/* =====================================
   RENDER RECOVERY OFFERS
===================================== */

function renderRecoveryOffers() {

    const offers = getActiveRecoveryOffers()
        .filter(isRecoveryOfferEligible);

    recoveryList.replaceChildren();

    recoverySection.hidden = offers.length === 0;

    setText(
        "myRecoveryOfferCount",
        offers.length
    );

    offers.forEach(offer => {

        const card = createElement(
            "article",
            "student-recovery-offer-item"
        );

        const header = createElement(
            "div",
            "student-recovery-offer-header"
        );

        header.append(

            createElement(
                "h4",
                "",
                "Standby Recovery Offer"
            ),

            createElement(
                "span",
                "status-badge pending",
                "Sample Offer"
            )

        );

        const description = createElement(
            "p",
            "",
            "A sample replacement schedule matches your preferred alternative."
        );

        const details = createElement(
            "div",
            "student-recovery-details"
        );

        const fields = [

            ["Reference", offer.id],

            ["Course", offer.course],

            ["Offered Date", formatDate(offer.date)],

            [
                "Offered Time",
                timeRange(
                    offer.startTime,
                    offer.endTime
                )
            ],

            [
                "Instructor",
                getInstructorName(offer.instructorId)
            ]

        ];

        fields.forEach(([label, value]) => {

            const item = createElement(
                "div",
                "detail-item"
            );

            item.append(

                createElement("dt", "", label),

                createElement("dd", "", value)

            );

            details.appendChild(item);

        });

        const expiry = createElement(
            "div",
            "student-offer-expiry"
        );

        const countdown = createElement(
            "span",
            "",
            `Expires in ${getRecoveryRemainingTime(offer)}`
        );

        countdown.dataset.recoveryCountdown = offer.id;

        expiry.append(
            createIcon("timer"),
            countdown
        );

        const button = createElement(
            "button",
            "student-primary-btn"
        );

        button.type = "button";

        button.append(
            createIcon("calendar-check"),
            document.createTextNode("View Recovery Offer")
        );

        button.addEventListener(
            "click",
            () => openRecoveryOffer(offer)
        );

        card.append(
            header,
            description,
            details,
            expiry,
            button
        );

        recoveryList.appendChild(card);

    });

    refreshIcons();

}

/* =====================================
   RECOVERY FORM MESSAGE
===================================== */

function showRecoveryMessage(
    message,
    type = "error"
) {

    const element = $("recoveryOfferMessage");

    element.className =
        `student-form-message ${type}`;

    element.textContent = message;

    element.hidden = false;

}

/* =====================================
   UPDATE ACCEPT BUTTON
===================================== */

function updateRecoveryAcceptButton() {

    acceptRecoveryButton.disabled = !(

        isRecoveryOfferEligible(
            selectedRecoveryOffer
        ) &&

        recoveryAcknowledgment.checked

    );

}

/* =====================================
   OPEN RECOVERY OFFER MODAL
===================================== */

function openRecoveryOffer(offer) {

    if (!isRecoveryOfferEligible(offer)) {

        showToast(
            "Offer Unavailable",
            "This recovery offer is no longer eligible.",
            "warning"
        );

        renderRecoveryOffers();

        return;

    }

    selectedRecoveryOffer = offer;

    const appointment = getAppointment(
        offer.appointmentId
    );

    recoveryAcknowledgment.checked = false;

    recoveryAcknowledgment.disabled = false;

    acceptRecoveryButton.disabled = true;

    declineRecoveryButton.disabled = false;

    $("recoveryOfferMessage").hidden = true;

    /* ORIGINAL APPOINTMENT */

    setText(
        "offerCurrentReference",
        appointment.id
    );

    setText(
        "offerCurrentCourse",
        appointment.course
    );

    setText(
        "offerCurrentDate",
        formatDate(appointment.date)
    );

    setText(
        "offerCurrentTime",
        timeRange(
            appointment.startTime,
            appointment.endTime
        )
    );

    /* OFFERED REPLACEMENT SCHEDULE */

    setText(
        "offerReference",
        offer.id
    );

    setText(
        "offerNewDate",
        formatDate(offer.date)
    );

    setText(
        "offerNewTime",
        timeRange(
            offer.startTime,
            offer.endTime
        )
    );

    setText(
        "offerNewInstructor",
        getInstructorName(offer.instructorId)
    );

    setText(
        "recoveryOfferExpiration",
        `Expires in ${getRecoveryRemainingTime(offer)}`
    );

    if (!recoveryModal.open) {
        recoveryModal.showModal();
    }

    refreshIcons();

}

/* =====================================
   CLOSE RECOVERY MODAL
===================================== */

function closeRecoveryOffer() {

    if (recoveryModal.open) {
        recoveryModal.close();
    }

    selectedRecoveryOffer = null;

    recoveryAcknowledgment.checked = false;

    acceptRecoveryButton.disabled = true;

}

/* =====================================
   ACKNOWLEDGMENT EVENT
===================================== */

recoveryAcknowledgment.addEventListener(
    "change",
    updateRecoveryAcceptButton
);

/* =====================================
   CLOSE BUTTON AND ESCAPE
===================================== */

const closeRecoveryButton =
    recoveryModal.querySelector(".modal-close") ||
    $("closeRecoveryOfferModal") ||
    $("closeRecoveryOffer");

if (closeRecoveryButton) {

    closeRecoveryButton.addEventListener(
        "click",
        closeRecoveryOffer
    );

}

recoveryModal.addEventListener(
    "cancel",
    event => {

        event.preventDefault();

        closeRecoveryOffer();

    }
);

/* =====================================
   ACCEPT RECOVERY OFFER
===================================== */

acceptRecoveryButton.addEventListener(
    "click",
    event => {

        event.preventDefault();

        const offer = selectedRecoveryOffer;

        if (!isRecoveryOfferEligible(offer)) {

            showRecoveryMessage(
                "This offer has expired or is no longer eligible."
            );

            updateRecoveryAcceptButton();

            return;

        }

        if (!recoveryAcknowledgment.checked) {

            showRecoveryMessage(
                "Please acknowledge the recovery offer conditions."
            );

            return;

        }

        const appointment = getAppointment(
            offer.appointmentId
        );

        acceptRecoveryButton.disabled = true;

        declineRecoveryButton.disabled = true;

        /* RECORD SAMPLE ACCEPTANCE */

        offer.status = "accepted";

        offer.respondedAt =
            new Date().toISOString();

        /* PRESERVE ORIGINAL APPOINTMENT */

        appointment.recoveryOfferId = offer.id;

        appointment.recoveryStatus =
            "accepted_pending_verification";

        appointment.recoveryRequestedDate =
            offer.date;

        appointment.recoveryRequestedStartTime =
            offer.startTime;

        appointment.recoveryRequestedEndTime =
            offer.endTime;

        appointment.recoveryRequestedInstructorId =
            offer.instructorId;

        appointment.updatedDate = localDate();

        appointment.remarks =
            "Sample Standby Recovery offer accepted. " +
            "Replacement schedule is pending verification. " +
            "Original appointment remains valid.";

        closeRecoveryOffer();

        renderRecoveryOffers();

        renderAppointments();

        updateStatistics();

        showToast(

            "Sample Recovery Offer Accepted",

            "Your replacement schedule is pending verification. " +
            "Your original appointment remains unchanged.",

            "success"

        );

    }
);

/* =====================================
   DECLINE RECOVERY OFFER
===================================== */

declineRecoveryButton.addEventListener(
    "click",
    event => {

        event.preventDefault();

        const offer = selectedRecoveryOffer;

        if (!isRecoveryOfferEligible(offer)) {

            showRecoveryMessage(
                "This offer is no longer active."
            );

            return;

        }

        const confirmed = window.confirm(

            "Decline this recovery offer? " +
            "Your original appointment will remain unchanged."

        );

        if (!confirmed) {
            return;
        }

        offer.status = "declined";

        offer.respondedAt =
            new Date().toISOString();

        closeRecoveryOffer();

        renderRecoveryOffers();

        showToast(

            "Recovery Offer Declined",

            "Your original appointment remains unchanged.",

            "info"

        );

    }
);

/* =====================================
   AUTOMATIC OFFER COUNTDOWN
===================================== */

setInterval(() => {

    const activeOffers = getActiveRecoveryOffers()
        .filter(isRecoveryOfferEligible);

    const countdowns = recoveryList.querySelectorAll(
        "[data-recovery-countdown]"
    );

    let needsRefresh =
        countdowns.length !== activeOffers.length;

    countdowns.forEach(element => {

        const offer = activeOffers.find(
            item =>
                item.id === element.dataset.recoveryCountdown
        );

        if (!offer) {

            needsRefresh = true;

            return;

        }

        element.textContent =
            `Expires in ${getRecoveryRemainingTime(offer)}`;

    });

    if (needsRefresh) {

        renderRecoveryOffers();

    }

    if (
        recoveryModal.open &&
        selectedRecoveryOffer
    ) {

        setText(
            "recoveryOfferExpiration",
            `Expires in ${
                getRecoveryRemainingTime(
                    selectedRecoveryOffer
                )
            }`
        );

        if (
            !isRecoveryOfferEligible(
                selectedRecoveryOffer
            )
        ) {

            acceptRecoveryButton.disabled = true;

            declineRecoveryButton.disabled = true;

            recoveryAcknowledgment.disabled = true;

            showRecoveryMessage(
                "This recovery offer has expired or is no longer eligible."
            );

        }

    }

}, 1000);

    /* =====================================
       INITIAL PAGE RENDER
    ===================================== */

    populateCourseFilter();

    updateStatistics();

    renderAppointments();

    renderRecoveryOffers();

    /* =====================================
       OPEN APPOINTMENT FROM DASHBOARD
    ===================================== */

    const params = new URLSearchParams(
        window.location.search
    );

    const requestedView = params.get("view");

    const requestedStatus = params.get("status");

    const requestedAppointment =
        params.get("appointment");

    if (requestedView) {

        setView(requestedView);

    }

    if (

        requestedStatus &&

        Array.from(statusFilter.options).some(

            option => option.value === requestedStatus

        )

    ) {

        statusFilter.value = requestedStatus;

        renderAppointments();

    }

    if (requestedAppointment) {

        const appointment = getAppointment(
            requestedAppointment
        );

        if (appointment) {

            openAppointmentDetails(appointment.id);

        } else {

            showToast(

                "Appointment Not Found",

                "The requested appointment is not available in your records.",

                "warning"

            );

        }

    }

    /* =====================================
       AUTOMATIC REFRESH
    ===================================== */

    setInterval(() => {

        updateStatistics();

        if (!document.querySelector("dialog[open]")) {

            renderAppointments();

        }

    }, 60000);

});
