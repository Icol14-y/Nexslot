
/* =========================================
   NEXSLOT - SHARED STUDENT PORTAL
========================================= */

(function () {

    "use strict";

    const $ = id => document.getElementById(id);

    /* =====================================
       DATE AND TIME HELPERS
    ===================================== */

    function localDate(date = new Date()) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;

    }

    function dateOffset(days) {

        const date = new Date();

        date.setDate(date.getDate() + days);

        return localDate(date);

    }

function formatDate(value) {

    if (!value) return "Not provided";

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return date.toLocaleDateString("en-PH", {
        month: "long",
        day: "numeric",
        year: "numeric"
    });

}

    function formatTime(value) {

        if (!value) return "Not provided";

        const [hours, minutes] = value.split(":").map(Number);

        const period = hours >= 12 ? "PM" : "AM";

        const hour = hours % 12 || 12;

        return `${hour}:${String(minutes).padStart(2, "0")} ${period}`;

    }

    function timeRange(start, end) {

        if (!start || !end) return "Not provided";

        return `${formatTime(start)} – ${formatTime(end)}`;

    }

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

    /* =====================================
       SAMPLE STUDENT ACCOUNT
    ===================================== */

    const student = {

        id: "STU-001",

        firstName: "Juan",

        lastName: "Dela Cruz",

        name: "Juan Dela Cruz",

        initials: "JD",

        email: "juan@example.com",

        contact: "Not provided",

        role: "Student",

        type: "Registered Student",

        status: "Active"

    };

    /* =====================================
       SAMPLE INSTRUCTORS
    ===================================== */

    const instructors = [

{
    id: "INS-001",
    name: "Mr. Santos",
    specializations: [
        "PDC - Manual",
        "PDC - Motorcycle"
    ]
},

        {
            id: "INS-002",
            name: "Instructor B",
            specializations: [
                "PDC - Automatic"
            ]
        },

        {
            id: "INS-003",
            name: "Instructor C",
            specializations: [
                "TDC",
                "PDC - Manual"
            ]
        }

    ];

    function getInstructor(id) {

        return instructors.find(
            instructor => instructor.id === id
        ) || null;

    }

    function getInstructorName(id) {

        return getInstructor(id)?.name || "To be assigned";

    }

    /* =====================================
       SAMPLE APPOINTMENT RECORDS
    ===================================== */

    const appointments = [

        /* UPCOMING APPOINTMENT */

        {
            id: "APT-001",
            studentId: "STU-001",
            instructorId: "INS-001",

            course: "PDC - Manual",

            date: dateOffset(2),

            startTime: "08:00",
            endTime: "10:00",

            status: "confirmed",

            paymentStatus: "Paid",
            paymentMethod: "Cash at School",

            alternativeDate: dateOffset(1),
            alternativeStartTime: "13:00",
            alternativeEndTime: "15:00",

            standbyEligible: true,

            updatedDate: dateOffset(-1),

            remarks: "Appointment confirmed."

        },

        /* REPLACEMENT APPOINTMENT */

        {
            id: "APT-027",
            studentId: "STU-001",
            instructorId: "INS-001",

            course: "PDC - Manual",

            date: dateOffset(5),

            startTime: "10:00",
            endTime: "12:00",

            status: "confirmed",

            paymentStatus: "Paid",
            paymentMethod: "Cash at School",

            alternativeDate: null,

            standbyEligible: true,

            originalReference: "APT-028",

            updatedDate: dateOffset(-2),

            remarks: "Confirmed replacement schedule."

        },

        /* COMPLETED APPOINTMENTS */

        {
            id: "APT-018",
            studentId: "STU-001",
            instructorId: "INS-001",

            course: "PDC - Manual",

            date: dateOffset(-1),

            startTime: "08:00",
            endTime: "10:00",

            status: "completed",

            paymentStatus: "Paid",

            updatedDate: dateOffset(-1),

            remarks: "Driving appointment completed."

        },

        {
            id: "APT-029",
            studentId: "STU-001",
            instructorId: "INS-001",

            course: "PDC - Manual",

            date: dateOffset(-7),

            startTime: "13:00",
            endTime: "15:00",

            status: "completed",

            paymentStatus: "Paid",

            updatedDate: dateOffset(-7),

            remarks: "Driving appointment completed."

        },

        {
            id: "APT-030",
            studentId: "STU-001",
            instructorId: "INS-003",

            course: "TDC",

            date: dateOffset(-14),

            startTime: "08:00",
            endTime: "17:00",

            status: "completed",

            paymentStatus: "Paid",

            updatedDate: dateOffset(-14),

            remarks: "Theoretical driving appointment completed."

        },

        /* RESCHEDULED APPOINTMENT */

        {
            id: "APT-028",
            studentId: "STU-001",
            instructorId: "INS-001",

            course: "PDC - Manual",

            date: dateOffset(-3),

            startTime: "10:00",
            endTime: "12:00",

            status: "rescheduled",

            paymentStatus: "Paid",

            newDate: dateOffset(5),

            newStartTime: "10:00",
            newEndTime: "12:00",

            replacementReference: "APT-027",

            updatedDate: dateOffset(-4),

            remarks: "Student requested a new schedule."

        },

        /* CANCELED APPOINTMENT */

        {
            id: "APT-031",
            studentId: "STU-001",
            instructorId: "INS-002",

            course: "PDC - Automatic",

            date: dateOffset(-10),

            startTime: "15:00",
            endTime: "17:00",

            status: "canceled",

            paymentStatus: "Paid",

            updatedDate: dateOffset(-11),

            remarks:
                "Canceled by the student. " +
                "No Refund Policy acknowledged."

        }

    ];

    /* =====================================
       APPOINTMENT STATUS LABELS
    ===================================== */

    const statusLabels = {

        confirmed: "Confirmed",

        pending: "Pending",

        completed: "Completed",

        rescheduled: "Rescheduled",

        canceled: "Canceled",

        reschedule_requested: "Reschedule Requested"

    };

    /* =====================================
       STUDENT APPOINTMENT HELPERS
    ===================================== */

    function getStudentAppointments() {

        return appointments.filter(

            appointment =>
                appointment.studentId === student.id

        );

    }

    function getAppointment(id) {

        return getStudentAppointments().find(

            appointment => appointment.id === id

        ) || null;

    }

    function getAppointmentStart(appointment) {

        return new Date(

            `${appointment.date}T${appointment.startTime}:00`

        );

    }

    function getUpcomingAppointments() {

    const now = new Date();

    return getStudentAppointments()

        .filter(appointment =>

            [
                "confirmed",
                "reschedule_requested"
            ].includes(appointment.status) &&

            getAppointmentStart(appointment) >= now

        )

        .sort((a, b) =>

            getAppointmentStart(a) -
            getAppointmentStart(b)

        );

}

    function getAppointmentHistory() {

        const historyStatuses = [

            "completed",
            "rescheduled",
            "canceled"

        ];

        return getStudentAppointments()

            .filter(appointment =>

                historyStatuses.includes(
                    appointment.status
                )

            )

            .sort((a, b) =>

                getAppointmentStart(b) -
                getAppointmentStart(a)

            );

    }

    function formatAlternativeSchedule(appointment) {

        if (!appointment.alternativeDate) {

            return "None selected";

        }

        return `${formatDate(appointment.alternativeDate)}, ` +

            timeRange(

                appointment.alternativeStartTime,

                appointment.alternativeEndTime

            );

    }

    /* =====================================
       STANDBY RECOVERY OFFERS
       Empty until an eligible offer exists.
    ===================================== */

    const recoveryOffers = [];

/* =====================================
   CREATE SAMPLE STANDBY RECOVERY OFFER
===================================== */

function createPreviewRecoveryOffer() {

    const appointment = getStudentAppointments().find(item =>

        item.status === "confirmed" &&
        item.standbyEligible === true &&
        item.course.startsWith("PDC") &&
        item.alternativeDate &&
        item.alternativeStartTime &&
        item.alternativeEndTime &&
        getAppointmentStart(item) > new Date() &&
        new Date(
            `${item.alternativeDate}T${item.alternativeStartTime}:00`
        ) > new Date()

    );

    if (!appointment) {
        return;
    }

    const alternativeStart = new Date(
        `${appointment.alternativeDate}T${appointment.alternativeStartTime}:00`
    ).getTime();

    recoveryOffers.push({

        id: "REC-001",

        studentId: student.id,

        appointmentId: appointment.id,

        instructorId: appointment.instructorId,

        course: appointment.course,

        date: appointment.alternativeDate,

        startTime: appointment.alternativeStartTime,

        endTime: appointment.alternativeEndTime,

        status: "pending",

        createdAt: new Date().toISOString(),

        expiresAt: new Date(
            Math.min(
                Date.now() + 30 * 60 * 1000,
                alternativeStart
            )
        ).toISOString()

    });

}

    function getActiveRecoveryOffers() {

        const now = new Date();

        return recoveryOffers.filter(offer => {

            const appointment = getAppointment(
                offer.appointmentId
            );

            return (

                offer.studentId === student.id &&

                offer.status === "pending" &&

                new Date(offer.expiresAt) > now &&

                appointment &&

                appointment.status === "confirmed" &&

                appointment.standbyEligible === true &&

                appointment.alternativeDate === offer.date &&

                appointment.alternativeStartTime === offer.startTime &&

                appointment.alternativeEndTime === offer.endTime &&

                appointment.course === offer.course &&

                getAppointmentStart(appointment) > now &&

                getAppointmentStart(offer) > now

            );

        });

    }

    /* =====================================
       SHARED STUDENT DATA
       Available to other student JS files.
    ===================================== */

    window.NexSlotStudent = {

        student,

        instructors,

        getInstructor,

        getInstructorName,

        getStudentAppointments,

        getAppointment,

        getAppointmentHistory,

        getUpcomingAppointments,

        getAppointmentStart,

        getActiveRecoveryOffers,

        formatAlternativeSchedule,

        statusLabels,

        localDate,

        dateOffset,

        formatDate,

        formatTime,

        timeRange

    };

    /* =====================================
       THEME INITIALIZATION
    ===================================== */

    const preferenceKey =
        "nexslot-student-preferences";

    const systemTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    function getPreferences() {

        try {

            return JSON.parse(

                localStorage.getItem(preferenceKey) || "{}"

            ) || {};

        } catch {

            return {};

        }

    }

    function applyTheme() {

        const preferences = getPreferences();

        const mode = preferences.theme || "light";

        const darkMode =

            mode === "dark" ||

            (mode === "system" && systemTheme.matches);

        document.documentElement.dataset.theme =

            darkMode ? "dark" : "light";

    }

    applyTheme();

    systemTheme.addEventListener("change", applyTheme);

    window.addEventListener("storage", event => {

        if (
            event.key === preferenceKey ||
            event.key === null
        ) {

            applyTheme();

        }

    });

    /* =====================================
       DOM INITIALIZATION
    ===================================== */

    document.addEventListener("DOMContentLoaded", function () {

        /* =================================
           RESPONSIVE SIDEBAR
        ================================= */

        const sidebar = $("sidebar");

        const overlay = $("sidebarOverlay");

        const menuToggle = $("menuToggle");

        const mobileScreen = window.matchMedia(
            "(max-width: 1024px)"
        );

        function setSidebar(open) {

            if (!sidebar || !overlay || !menuToggle) {
                return;
            }

            const isOpen = open && mobileScreen.matches;

            sidebar.classList.toggle("open", isOpen);

            overlay.hidden = !isOpen;

            document.body.classList.toggle(
                "sidebar-open",
                isOpen
            );

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            sidebar.inert =
                mobileScreen.matches && !isOpen;

        }

        if (menuToggle && sidebar && overlay) {

            setSidebar(false);

            menuToggle.addEventListener("click", () => {

                setSidebar(
                    !sidebar.classList.contains("open")
                );

            });

            overlay.addEventListener("click", () => {

                setSidebar(false);

                menuToggle.focus();

            });

            document.addEventListener("keydown", event => {

                if (
                    event.key === "Escape" &&
                    sidebar.classList.contains("open")
                ) {

                    setSidebar(false);

                    menuToggle.focus();

                }

            });

            mobileScreen.addEventListener("change", () => {

                setSidebar(false);

            });

            sidebar.querySelectorAll("a").forEach(link => {

                link.addEventListener("click", () => {

                    setSidebar(false);

                });

            });

        }

        /* =================================
           CURRENT DATE AND STUDENT NAME
        ================================= */

        function updateCurrentDate() {

            setText(

                "currentDate",

                new Date().toLocaleDateString("en-PH", {

                    weekday: "long",

                    month: "long",

                    day: "numeric",

                    year: "numeric"

                })

            );

        }

        updateCurrentDate();

        setText("topbarStudentName", student.name);

        setText("dashboardStudentName", student.firstName);

        refreshIcons();

/* =========================================
   CLEAN STUDENT DASHBOARD
========================================= */

const cleanDashboard = $("cleanStudentDashboard");

if (cleanDashboard) {

    /* STUDENT INFORMATION */

    setText("topbarStudentName", student.name);

    setText("dashboardStudentName", student.firstName);

    setText("studentProfileInitials", student.initials);


    /* =====================================
       UPCOMING APPOINTMENT
    ===================================== */

    function renderCleanAppointment() {

        const appointment = getUpcomingAppointments()[0];

        const container = $("studentUpcomingAppointment");

        const empty = $("studentUpcomingEmpty");

        const status = $("upcomingStatus");

        if (!container || !empty) return;

        container.hidden = !appointment;

        empty.hidden = Boolean(appointment);

        if (status) {

            status.hidden = !appointment;

        }

        if (!appointment) return;


        /* COURSE INFORMATION */

        const isPDC = appointment.course.startsWith("PDC");

        setText(

            "upcomingCourse",

            isPDC

                ? "Practical Driving Course"

                : "Theoretical Driving Course"

        );

        setText(

            "upcomingCourseType",

            appointment.course

        );


        /* APPOINTMENT DETAILS */

        setText(

            "upcomingDate",

            formatDate(appointment.date)

        );

        setText(

            "upcomingTime",

            timeRange(

                appointment.startTime,

                appointment.endTime

            )

        );

        setText(

            "upcomingInstructor",

            getInstructorName(appointment.instructorId)

        );


        /* APPOINTMENT STATUS */

        if (status) {

            status.textContent =

                statusLabels[appointment.status] ||

                appointment.status;

            status.className =

                `status-badge ${appointment.status}`;

        }


        /* RESCHEDULE AND CANCEL LINKS */

        const reschedule = $("rescheduleUpcoming");

        const cancel = $("cancelUpcoming");

        const reference = encodeURIComponent(

            appointment.id

        );

        if (reschedule) {

            reschedule.href =

                `my-appointment.html?appointment=${reference}&action=reschedule`;

        }

        if (cancel) {

            cancel.href =

                `my-appointment.html?appointment=${reference}&action=cancel`;

        }

    }


    /* =====================================
       STUDENT CALENDAR
    ===================================== */

    const calendarDays = $("studentCalendarDays");

    const calendarMonth = $("studentCalendarMonth");

    const previousMonth = $("studentCalendarPrevious");

    const nextMonth = $("studentCalendarNext");

    const now = new Date();

    let displayedMonth = new Date(

        now.getFullYear(),

        now.getMonth(),

        1

    );


    function renderStudentCalendar() {

        if (!calendarDays || !calendarMonth) return;

        const year = displayedMonth.getFullYear();

        const month = displayedMonth.getMonth();

        const firstDay = new Date(

            year,

            month,

            1

        ).getDay();

        const totalDays = new Date(

            year,

            month + 1,

            0

        ).getDate();

        const totalCells = Math.ceil(

            (firstDay + totalDays) / 7

        ) * 7;


        /* CALENDAR MONTH TITLE */

        calendarMonth.textContent =

            displayedMonth.toLocaleDateString("en-PH", {

                month: "long",

                year: "numeric"

            });


        /* UPCOMING APPOINTMENT DATES */

        const appointmentDates = new Set(

            getUpcomingAppointments().map(

                appointment => appointment.date

            )

        );

        const today = localDate();

        calendarDays.replaceChildren();


        /* GENERATE CALENDAR DATES */

        for (let index = 0; index < totalCells; index++) {

            const date = new Date(

                year,

                month,

                index - firstDay + 1

            );

            const dateValue = localDate(date);

            const cell = document.createElement("span");

            cell.className = "student-calendar-date";

            cell.textContent = date.getDate();

            const labels = [

                formatDate(dateValue)

            ];


            /* OTHER MONTH */

            if (date.getMonth() !== month) {

                cell.classList.add("other-month");

            }


            /* CURRENT DATE */

            if (dateValue === today) {

                cell.classList.add("today");

                labels.push("Today");

            }


            /* APPOINTMENT DATE */

            if (appointmentDates.has(dateValue)) {

                cell.classList.add("has-appointment");

                labels.push("Scheduled appointment");

            }

            cell.title = labels.join(" — ");

            cell.setAttribute(

                "aria-label",

                labels.join(", ")

            );

            calendarDays.appendChild(cell);

        }

    }


    /* PREVIOUS MONTH */

    previousMonth?.addEventListener("click", () => {

        displayedMonth = new Date(

            displayedMonth.getFullYear(),

            displayedMonth.getMonth() - 1,

            1

        );

        renderStudentCalendar();

    });


    /* NEXT MONTH */

    nextMonth?.addEventListener("click", () => {

        displayedMonth = new Date(

            displayedMonth.getFullYear(),

            displayedMonth.getMonth() + 1,

            1

        );

        renderStudentCalendar();

    });


    /* =====================================
       STANDBY RECOVERY OFFER
    ===================================== */

    function renderCleanRecoveryOffer() {

        const card = $("studentRecoveryCard");

        if (!card) return;

        const offer = getActiveRecoveryOffers()[0];

        card.hidden = !offer;

        if (!offer) return;

        setText(

            "recoveryOfferCourse",

            offer.course

        );

        setText(

            "recoveryOfferDate",

            formatDate(offer.date)

        );

        setText(

            "recoveryOfferTime",

            timeRange(

                offer.startTime,

                offer.endTime

            )

        );

        setText(

            "recoveryOfferInstructor",

            getInstructorName(offer.instructorId)

        );

        const link = $("viewRecoveryOffer");

        if (link) {

            link.href =

                "my-appointment.html?offer=" +

                encodeURIComponent(offer.id);

        }

    }


    /* =====================================
       INITIAL DASHBOARD RENDER
    ===================================== */

    renderCleanAppointment();

    renderStudentCalendar();

    renderCleanRecoveryOffer();

    refreshIcons();


    /* AUTOMATIC REFRESH */

    setInterval(() => {

        renderCleanAppointment();

        renderStudentCalendar();

        renderCleanRecoveryOffer();

    }, 60000);


    /* STOP OLD DASHBOARD INITIALIZATION */

    return;

}


/* =========================================
   EXISTING HISTORY PAGE GUARD
========================================= */

const historyBody = $("studentHistoryTableBody");

if (!historyBody) {

    return;

}

        /* =================================
           STATISTIC CARDS
        ================================= */

        function updateStatistics() {

            const records = getStudentAppointments();

            setText(

                "studentUpcomingCount",

                getUpcomingAppointments().length

            );

            setText(

                "studentCompletedCount",

                records.filter(
                    item => item.status === "completed"
                ).length

            );

            setText(

                "studentRescheduledCount",

                records.filter(
                    item => item.status === "rescheduled"
                ).length

            );

            setText(

                "studentCanceledCount",

                records.filter(
                    item => item.status === "canceled"
                ).length

            );

        }

        /* =================================
           UPCOMING APPOINTMENT
        ================================= */

        function renderUpcomingAppointment() {

            const container = $("studentUpcomingAppointment");

            const empty = $("studentUpcomingEmpty");

            const appointment = getUpcomingAppointments()[0];

            if (!container || !empty) return;

            container.hidden = !appointment;

            empty.hidden = Boolean(appointment);

            if (!appointment) return;

            setText(

                "upcomingCourse",

                appointment.course

            );

            setText(

                "upcomingReference",

                appointment.id

            );

            setText(

                "upcomingDate",

                formatDate(appointment.date)

            );

            setText(

                "upcomingTime",

                timeRange(

                    appointment.startTime,

                    appointment.endTime

                )

            );

            setText(

                "upcomingInstructor",

                getInstructorName(appointment.instructorId)

            );

            setText(

                "upcomingPaymentStatus",

                appointment.paymentStatus

            );

            setText(

                "upcomingAlternative",

                formatAlternativeSchedule(appointment)

            );

            const manageLink = $("manageUpcomingAppointment");

            if (manageLink) {

                manageLink.href =

                    "my-appointment.html?appointment=" +

                    encodeURIComponent(appointment.id);

            }

        }

        /* =================================
           STANDBY RECOVERY CARD
        ================================= */

        function renderRecoveryOffer() {

            const card = $("studentRecoveryCard");

            if (!card) return;

            const offer = getActiveRecoveryOffers()[0];

            card.hidden = !offer;

            if (!offer) return;

            setText("recoveryOfferCourse", offer.course);

            setText(

                "recoveryOfferDate",

                formatDate(offer.date)

            );

            setText(

                "recoveryOfferTime",

                timeRange(offer.startTime, offer.endTime)

            );

            setText(

                "recoveryOfferInstructor",

                getInstructorName(offer.instructorId)

            );

            const link = $("viewRecoveryOffer");

            if (link) {

                link.href =

                    "my-appointment.html?offer=" +

                    encodeURIComponent(offer.id);

            }

        }

        /* =================================
           HISTORY FILTERS AND PAGINATION
        ================================= */

        const searchInput = $("studentHistorySearch");

        const statusFilter = $("studentHistoryStatus");

        const dateFilter = $("studentHistoryDate");

        const resetButton = $("resetStudentHistory");

        const previousButton = $("studentHistoryPrevious");

        const nextButton = $("studentHistoryNext");

        const pageSize = 5;

        let currentPage = 1;

        let totalPages = 1;

        function matchesDate(appointment, filter) {

            const today = localDate();

            if (filter === "today") {

                return appointment.date === today;

            }

            if (filter === "week") {

                return (

                    appointment.date >= dateOffset(-6) &&

                    appointment.date <= today

                );

            }

            if (filter === "month") {

                return appointment.date.slice(0, 7) ===

                    today.slice(0, 7);

            }

            return true;

        }

        function getFilteredHistory() {

            const search = searchInput.value

                .trim()

                .toLowerCase();

            const status = statusFilter.value;

            const date = dateFilter.value;

            return getAppointmentHistory().filter(appointment => {

                const searchableText = [

                    appointment.id,

                    appointment.course,

                    getInstructorName(
                        appointment.instructorId
                    ),

                    statusLabels[appointment.status],

                    appointment.date,

                    appointment.replacementReference,

                    appointment.remarks

                ]

                    .filter(Boolean)

                    .join(" ")

                    .toLowerCase();

                const matchesSearch =

                    searchableText.includes(search);

                const matchesStatus =

                    status === "all" ||

                    appointment.status === status;

                return (

                    matchesSearch &&

                    matchesStatus &&

                    matchesDate(appointment, date)

                );

            });

        }

        /* =================================
           SAFE TABLE ELEMENT CREATION
        ================================= */

        function createCell(value) {

            const cell = document.createElement("td");

            cell.textContent = value ?? "—";

            return cell;

        }

        function createStatusBadge(status) {

            const badge = document.createElement("span");

            badge.className = `status-badge ${status}`;

            badge.textContent =

                statusLabels[status] || status;

            return badge;

        }

        function createHistoryRow(appointment) {

            const row = document.createElement("tr");

            row.className = appointment.status;

            row.append(

                createCell(appointment.id),

                createCell(appointment.course),

                createCell(

                    getInstructorName(
                        appointment.instructorId
                    )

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

            /* STATUS CELL */

            const statusCell = document.createElement("td");

            statusCell.appendChild(

                createStatusBadge(appointment.status)

            );

            row.appendChild(statusCell);

            /* VIEW DETAILS BUTTON */

            const actionCell = document.createElement("td");

            const button = document.createElement("button");

            button.type = "button";

            button.className = "table-action";

            button.title = "View appointment details";

            button.setAttribute(

                "aria-label",

                `View details for ${appointment.id}`

            );

            const icon = document.createElement("i");

            icon.setAttribute("data-lucide", "eye");

            button.appendChild(icon);

            button.addEventListener("click", () => {

                openHistoryDetails(appointment.id);

            });

            actionCell.appendChild(button);

            row.appendChild(actionCell);

            return row;

        }

        /* =================================
           RENDER HISTORY TABLE
        ================================= */

        function renderHistory() {

            const records = getFilteredHistory();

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

            historyBody.replaceChildren();

            visibleRecords.forEach(appointment => {

                historyBody.appendChild(

                    createHistoryRow(appointment)

                );

            });

            const empty = $("studentHistoryEmpty");

            if (empty) {

                empty.hidden = records.length > 0;

                const heading = empty.querySelector("h4");

                const description = empty.querySelector("p");

                const hasHistory =

                    getAppointmentHistory().length > 0;

                if (heading) {

                    heading.textContent = hasHistory

                        ? "No Matching Records"

                        : "No Appointment Records";

                }

                if (description) {

                    description.textContent = hasHistory

                        ? "Try changing your search or filters."

                        : "Your previous appointment records will appear here.";

                }

            }

            setText(

                "studentHistoryRecordCount",

                records.length === 0

                    ? "Showing 0 records"

                    : `Showing ${start + 1}–${
                        start + visibleRecords.length
                    } of ${records.length} records`

            );

            setText(

                "studentHistoryPageNumber",

                `Page ${currentPage} of ${totalPages}`

            );

            previousButton.disabled = currentPage <= 1;

            nextButton.disabled = currentPage >= totalPages;

            refreshIcons();

        }

        /* =================================
           FILTER EVENTS
        ================================= */

        [

            searchInput,

            statusFilter,

            dateFilter,

            resetButton

        ].forEach(control => {

            control.disabled = false;

        });

        searchInput.addEventListener("input", () => {

            currentPage = 1;

            renderHistory();

        });

        statusFilter.addEventListener("change", () => {

            currentPage = 1;

            renderHistory();

        });

        dateFilter.addEventListener("change", () => {

            currentPage = 1;

            renderHistory();

        });

        resetButton.addEventListener("click", () => {

            searchInput.value = "";

            statusFilter.value = "all";

            dateFilter.value = "all";

            currentPage = 1;

            renderHistory();

        });

        previousButton.addEventListener("click", () => {

            if (currentPage > 1) {

                currentPage--;

                renderHistory();

            }

        });

        nextButton.addEventListener("click", () => {

            if (currentPage < totalPages) {

                currentPage++;

                renderHistory();

            }

        });

        /* =================================
           APPOINTMENT DETAILS MODAL
        ================================= */

        const detailsModal = $("studentHistoryDetailsModal");

        function openHistoryDetails(id) {

            const appointment = getAppointment(id);

            if (!appointment || !detailsModal) return;

            if (!getAppointmentHistory().some(
                item => item.id === id
            )) return;

            /* SUMMARY */

            setText(

                "studentDetailCourseHeading",

                appointment.course

            );

            setText(

                "studentDetailReferenceHeading",

                appointment.id

            );

            const summary = $("studentHistoryDetailSummary");

            summary.className =

                `student-history-detail-summary ${appointment.status}`;

            const badge = $("studentDetailStatusBadge");

            badge.className =

                `status-badge ${appointment.status}`;

            badge.textContent =

                statusLabels[appointment.status];

            /* BASIC INFORMATION */

            setText(

                "studentDetailReference",

                appointment.id

            );

            setText(

                "studentDetailName",

                student.name

            );

            setText(

                "studentDetailCourse",

                appointment.course

            );

            setText(

                "studentDetailInstructor",

                getInstructorName(appointment.instructorId)

            );

            setText(

                "studentDetailDate",

                formatDate(appointment.date)

            );

            setText(

                "studentDetailTime",

                timeRange(

                    appointment.startTime,

                    appointment.endTime

                )

            );

            setText(

                "studentDetailStatus",

                statusLabels[appointment.status]

            );

            setText(

                "studentDetailPayment",

                appointment.paymentStatus

            );

            /* UPDATED SCHEDULE */

            const updatedSection = $("studentDetailUpdatedSection");

            updatedSection.hidden =

                appointment.status !== "rescheduled";

            if (appointment.status === "rescheduled") {

                setText(

                    "studentDetailNewDate",

                    formatDate(appointment.newDate)

                );

                setText(

                    "studentDetailNewTime",

                    timeRange(

                        appointment.newStartTime,

                        appointment.newEndTime

                    )

                );

                setText(

                    "studentDetailReplacement",

                    appointment.replacementReference

                );

            }

            /* REMARKS */

            setText(

                "studentDetailRemarks",

                appointment.remarks ||

                "No additional remarks."

            );

            /* NO REFUND NOTICE */

            $("studentDetailCancellationNotice").hidden =

                appointment.status !== "canceled";

            if (!detailsModal.open) {

                detailsModal.showModal();

            }

            refreshIcons();

        }

        function closeHistoryDetails() {

            if (detailsModal && detailsModal.open) {

                detailsModal.close();

            }

        }

        $("closeStudentHistoryDetails")

            ?.addEventListener(

                "click",

                closeHistoryDetails

            );

        $("studentHistoryDetailsDone")

            ?.addEventListener(

                "click",

                closeHistoryDetails

            );

        /* =================================
           INITIAL DASHBOARD RENDER
        ================================= */

        updateStatistics();

        renderUpcomingAppointment();

        renderRecoveryOffer();

        renderHistory();

        /* =================================
           AUTOMATIC DASHBOARD REFRESH
        ================================= */

        setInterval(() => {

            updateCurrentDate();

            updateStatistics();

            renderUpcomingAppointment();

            renderRecoveryOffer();

        }, 60000);

    });

})();
