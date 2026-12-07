
/* =========================================
   NEXSLOT - ADMIN PORTAL
   ADMIN DASHBOARD JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       INITIALIZE LUCIDE ICONS
    ===================================== */

function initializeIcons() {

    if (
        typeof window.lucide?.createIcons !== "function"
    ) {
        return;
    }

    if (!document.querySelector("i[data-lucide]")) {
        return;
    }

    window.lucide.createIcons();

}

    initializeIcons();



/* =====================================
   RESPONSIVE SIDEBAR
====================================== */

const sidebar = document.getElementById("sidebar");

const menuToggle = document.getElementById("menuToggle");

const sidebarOverlay = document.getElementById("sidebarOverlay");

const mobileScreen = window.matchMedia("(max-width: 1024px)");


function updateSidebarAccessibility() {

    if (!sidebar) return;

    sidebar.inert =
        mobileScreen.matches &&
        !sidebar.classList.contains("open");

}


function setSidebar(open, restoreFocus = true) {

    if (!sidebar || !sidebarOverlay || !menuToggle) {
        return;
    }

    const isOpen = open && mobileScreen.matches;

    sidebar.classList.toggle("open", isOpen);

    sidebarOverlay.hidden = !isOpen;

    document.body.classList.toggle(
        "sidebar-open",
        isOpen
    );

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    updateSidebarAccessibility();

    if (isOpen) {

        sidebar.querySelector("a")?.focus();

    } else if (restoreFocus && mobileScreen.matches) {

        menuToggle.focus();

    }

}


if (menuToggle && sidebar && sidebarOverlay) {

    menuToggle.addEventListener("click", () => {

        setSidebar(
            !sidebar.classList.contains("open")
        );

    });


    sidebarOverlay.addEventListener("click", () => {

        setSidebar(false);

    });


    document.addEventListener("keydown", (event) => {

        if (
            event.key === "Escape" &&
            sidebar.classList.contains("open")
        ) {

            setSidebar(false);

        }

    });


    mobileScreen.addEventListener("change", () => {

        setSidebar(false, false);

    });


    setSidebar(false, false);

}



    /* =====================================
       DATE FUNCTIONS
    ===================================== */

    function getDateKey(date) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;

    }


    function formatDate(date) {

        return date.toLocaleDateString("en-US", {

            month: "long",
            day: "numeric",
            year: "numeric"

        });

    }


    function dateFromKey(dateKey) {

        const [year, month, day] =
            dateKey.split("-").map(Number);

        return new Date(year, month - 1, day);

    }


    function getRelativeDate(offset) {

        const date = new Date();

        date.setDate(date.getDate() + offset);

        return getDateKey(date);

    }


    /* =====================================
       DISPLAY CURRENT DATE
    ===================================== */

    const currentDate =
        document.getElementById("currentDate");

    if (currentDate) {

        currentDate.textContent =
            new Date().toLocaleDateString("en-US", {

                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric"

            });

    }


    /* =====================================
       DASHBOARD ELEMENTS
    ===================================== */

    const calendarDays =
        document.getElementById("calendarDays");

    const calendarMonthYear =
        document.getElementById("calendarMonthYear");

    const previousMonthBtn =
        document.getElementById("prevMonth");

    const nextMonthBtn =
        document.getElementById("nextMonth");

    const todayBtn =
        document.getElementById("todayBtn");

    const selectedDateElement =
        document.getElementById("selectedDate");

    const appointmentTableBody =
        document.getElementById("appointmentTableBody");

    const appointmentEmptyState =
        document.getElementById("appointmentEmptyState");

    const appointmentCount =
        document.getElementById("appointmentCount");

const filterButtons =
    document.querySelectorAll(
        ".appointment-filters .filter-btn[data-filter]"
    );


    /*
       Stop dashboard-specific functions when
       admin.js is used on other Admin pages.
    */

    if (
        !calendarDays ||
        !calendarMonthYear ||
        !previousMonthBtn ||
        !nextMonthBtn ||
        !todayBtn ||
        !selectedDateElement ||
        !appointmentTableBody ||
        !appointmentEmptyState ||
        !appointmentCount
    ) {

        return;

    }


    /* =====================================
       CALENDAR STATE
    ===================================== */

    const today = new Date();

    let currentMonth = today.getMonth();

    let currentYear = today.getFullYear();

    let selectedDate = getDateKey(today);

    let activeFilter = "all";


    /* =====================================
       SAMPLE APPOINTMENT DATA

       Temporary records for frontend testing.
       Replace with database records later.
    ===================================== */

    const appointments = [

        {
            reference: "APT-001",
            student: "Juan Dela Cruz",
            studentType: "Registered Student",
            initials: "JD",
            course: "PDC - Manual",
            instructor: "Instructor A",
            date: getRelativeDate(0),
            time: "8:00 AM - 10:00 AM",
            paymentMethod: "Cash",
            paymentStatus: "Paid",
            status: "confirmed"
        },

        {
            reference: "VAC-001",
            student: "Vacant Schedule",
            studentType: "Student Cancellation",
            initials: "",
            course: "PDC - Automatic",
            instructor: "Instructor B",
            date: getRelativeDate(0),
            time: "10:00 AM - 12:00 PM",
            paymentMethod: "Not Applicable",
            paymentStatus: "Not Applicable",
            status: "urgent"
        },

        {
            reference: "APT-003",
            student: "Maria Santos",
            studentType: "Guest Student",
            initials: "MS",
            course: "PDC - Manual",
            instructor: "Instructor C",
            date: getRelativeDate(0),
            time: "8:00 AM - 10:00 AM",
            paymentMethod: "GCash",
            paymentStatus: "Paid",
            status: "completed"
        },

        {
            reference: "APT-004",
            student: "Alex Reyes",
            studentType: "Registered Student",
            initials: "AR",
            course: "PDC - Motorcycle",
            instructor: "Instructor A",
            date: getRelativeDate(1),
            time: "1:00 PM - 3:00 PM",
            paymentMethod: "Maya",
            paymentStatus: "Paid",
            status: "confirmed"
        },

        {
            reference: "VAC-002",
            student: "Vacant Schedule",
            studentType: "Student Cancellation",
            initials: "",
            course: "PDC - Manual",
            instructor: "Instructor C",
            date: getRelativeDate(1),
            time: "3:00 PM - 5:00 PM",
            paymentMethod: "Not Applicable",
            paymentStatus: "Not Applicable",
            status: "urgent"
        },

        {
            reference: "APT-006",
            student: "Angela Cruz",
            studentType: "Guest Student",
            initials: "AC",
            course: "PDC - Automatic",
            instructor: "Instructor B",
            date: getRelativeDate(-1),
            time: "8:00 AM - 10:00 AM",
            paymentMethod: "Cash",
            paymentStatus: "Paid",
            status: "completed"
        },

        {
            reference: "APT-007",
            student: "Mark Garcia",
            studentType: "Registered Student",
            initials: "MG",
            course: "PDC - Manual",
            instructor: "Instructor A",
            date: getRelativeDate(3),
            time: "10:00 AM - 12:00 PM",
            paymentMethod: "Bank Transfer",
            paymentStatus: "Paid",
            status: "confirmed"
        },

        {
            reference: "APT-008",
            student: "Sofia Ramos",
            studentType: "Guest Student",
            initials: "SR",
            course: "PDC - Automatic",
            instructor: "Instructor C",
            date: getRelativeDate(4),
            time: "1:00 PM - 3:00 PM",
            paymentMethod: "Credit/Debit Card",
            paymentStatus: "Paid",
            status: "confirmed"
        }

    ];


    /* =====================================
       APPOINTMENT STATUS LABELS
    ===================================== */

    const statusLabels = {

        confirmed: "Confirmed",
        urgent: "Urgent Vacancy",
        completed: "Completed"

    };


    /* =====================================
       UPDATE STATISTIC CARDS
    ===================================== */

    function updateStatistics() {

        const todayKey = getDateKey(new Date());

        const currentMonthKey =
            todayKey.substring(0, 7);


        const confirmedAppointments =
            appointments.filter(function (appointment) {

                return (
                    appointment.status === "confirmed" &&
                    appointment.date >= todayKey
                );

            });


        const urgentVacancies =
            appointments.filter(function (appointment) {

                return (
                    appointment.status === "urgent" &&
                    appointment.date >= todayKey
                );

            });


        const completedAppointments =
            appointments.filter(function (appointment) {

                return (
                    appointment.status === "completed" &&
                    appointment.date.startsWith(currentMonthKey) &&
                    appointment.date <= todayKey
                );

            });


        const confirmedCount =
            document.getElementById("confirmedCount");

        const urgentCount =
            document.getElementById("urgentCount");

        const completedCount =
            document.getElementById("completedCount");


        if (confirmedCount) {

            confirmedCount.textContent =
                confirmedAppointments.length;

        }


        if (urgentCount) {

            urgentCount.textContent =
                urgentVacancies.length;

        }


if (completedCount) {

    completedCount.textContent =
        completedAppointments.length;

}


/* UPDATE STANDBY RECOVERY REMINDER */

const recoveryReminder =
    document.getElementById("recoveryReminder");

const recoveryMessage =
    document.getElementById("recoveryMessage");


if (recoveryReminder && recoveryMessage) {

    const vacancyCount = urgentVacancies.length;

    recoveryReminder.hidden = vacancyCount === 0;

    recoveryMessage.textContent =
        vacancyCount === 1
            ? "1 vacant schedule requires recovery."
            : `${vacancyCount} vacant schedules require recovery.`;

}

    }


    /* =====================================
       GET APPOINTMENTS BY DATE
    ===================================== */

    function getAppointmentsByDate(dateKey) {

        return appointments.filter(function (appointment) {

            return appointment.date === dateKey;

        });

    }


    /* =====================================
       GENERATE APPOINTMENT CALENDAR
    ===================================== */

    function renderCalendar() {

        calendarDays.replaceChildren();


        const firstDay = new Date(
            currentYear,
            currentMonth,
            1
        ).getDay();


        const totalDays = new Date(
            currentYear,
            currentMonth + 1,
            0
        ).getDate();


        calendarMonthYear.textContent =
            new Date(
                currentYear,
                currentMonth,
                1
            ).toLocaleDateString("en-US", {

                month: "long",
                year: "numeric"

            });


        /* EMPTY CELLS BEFORE FIRST DATE */

        for (let i = 0; i < firstDay; i++) {

            const emptyCell =
                document.createElement("div");

            emptyCell.className = "calendar-day empty";

            emptyCell.setAttribute("aria-hidden", "true");

            calendarDays.appendChild(emptyCell);

        }


        /* GENERATE DAYS */

        for (let day = 1; day <= totalDays; day++) {

            const date = new Date(
                currentYear,
                currentMonth,
                day
            );

            const dateKey = getDateKey(date);

            const dayAppointments =
                getAppointmentsByDate(dateKey);


            const statuses = [
                ...new Set(
                    dayAppointments.map(function (appointment) {

                        return appointment.status;

                    })
                )
            ];


            const dayButton =
                document.createElement("button");

            dayButton.type = "button";

            dayButton.className = "calendar-day";

            dayButton.dataset.date = dateKey;


            /* CURRENT DATE */

            if (dateKey === getDateKey(new Date())) {

                dayButton.classList.add("today");

                dayButton.setAttribute(
                    "aria-current",
                    "date"
                );

            }


            /* SELECTED DATE */

            const isSelected = dateKey === selectedDate;

            dayButton.classList.toggle(
                "selected",
                isSelected
            );

            dayButton.setAttribute(
                "aria-pressed",
                String(isSelected)
            );


            /* STATUS BACKGROUND PRIORITY */

            if (statuses.includes("urgent")) {

                dayButton.classList.add("has-urgent");

            } else if (statuses.includes("confirmed")) {

                dayButton.classList.add("has-confirmed");

            } else if (statuses.includes("completed")) {

                dayButton.classList.add("has-completed");

            }


            /* DAY NUMBER */

            const dayNumber =
                document.createElement("span");

            dayNumber.className = "day-number";

            dayNumber.textContent = day;

            dayButton.appendChild(dayNumber);


            /* STATUS INDICATORS */

            if (statuses.length > 0) {

                const indicators =
                    document.createElement("div");

                indicators.className = "day-indicators";

                indicators.setAttribute("aria-hidden", "true");


                statuses.forEach(function (status) {

                    const dot =
                        document.createElement("span");

                    dot.className =
                        `calendar-dot ${status}`;

                    indicators.appendChild(dot);

                });


                dayButton.appendChild(indicators);

            }


            /* ACCESSIBLE DATE DESCRIPTION */

            const statusDescription =
                statuses.map(function (status) {

                    return statusLabels[status];

                }).join(", ");


            dayButton.setAttribute(

                "aria-label",

                `${formatDate(date)}. ${
                    dayAppointments.length
                } appointment or vacancy records. ${
                    statusDescription || "No appointments"
                }`

            );


            /* DATE CLICK EVENT */

            dayButton.addEventListener("click", function () {

                selectedDate = dateKey;

                renderCalendar();

                renderAppointments();

                calendarDays.querySelector(
                    `[data-date="${dateKey}"]`
                )?.focus();

            });


            calendarDays.appendChild(dayButton);

        }

    }


    /* =====================================
       CREATE TABLE CELL
    ===================================== */

    function createTableCell(value) {

        const cell = document.createElement("td");

        cell.textContent = value;

        return cell;

    }


    /* =====================================
       CREATE STUDENT CELL
    ===================================== */

    function createStudentCell(appointment) {

    const cell = document.createElement("td");

    const button = document.createElement("button");

    button.type = "button";

    button.className = "appointment-student-link";

    button.textContent = appointment.student;

    button.title = "View Appointment Details";

    button.setAttribute(
        "aria-label",
        `View details for ${appointment.student}, ${appointment.reference}`
    );

    button.addEventListener("click", function () {

        openAppointmentModal(appointment);

    });

    cell.appendChild(button);

    return cell;

}


    /* =====================================
       CREATE STATUS CELL
    ===================================== */

    function createStatusCell(appointment) {

        const cell = document.createElement("td");

        const badge = document.createElement("span");


        badge.className =
            `status-badge ${appointment.status}`;

        badge.textContent =
            statusLabels[appointment.status];


        cell.appendChild(badge);


        return cell;

    }


    /* =====================================
       DISPLAY APPOINTMENTS
    ===================================== */

function renderAppointments() {

    appointmentTableBody.replaceChildren();


    /* UPDATE SELECTED DATE */

    selectedDateElement.textContent =
        formatDate(dateFromKey(selectedDate));


    /* UPDATE APPOINTMENT HEADING */

    const appointmentHeading =
        document.getElementById("appointmentHeading");

    if (appointmentHeading) {

        const todayKey = getDateKey(new Date());

        appointmentHeading.textContent =
            selectedDate === todayKey
                ? "Today's Appointments"
                : "Appointment Schedule";

    }


    /* GET APPOINTMENTS */

    let filteredAppointments =
        getAppointmentsByDate(selectedDate);


    /* APPLY STATUS FILTER */

    if (activeFilter !== "all") {

        filteredAppointments =
            filteredAppointments.filter(
                function (appointment) {

                    return appointment.status === activeFilter;

                }
            );

    }


    /* EMPTY STATE */

    appointmentEmptyState.hidden =
        filteredAppointments.length !== 0;


    /* GENERATE TABLE ROWS */

    filteredAppointments.forEach(
        function (appointment) {

            const row = document.createElement("tr");

            row.className =
                `appointment-row ${appointment.status}-row`;

            row.dataset.status = appointment.status;

            row.dataset.date = appointment.date;


            /* STUDENT */

            row.appendChild(
                createStudentCell(appointment)
            );


            /* COURSE */

            row.appendChild(
                createTableCell(appointment.course)
            );


            /* TIME */

            row.appendChild(
                createTableCell(appointment.time)
            );


            /* STATUS */

            row.appendChild(
                createStatusCell(appointment)
            );


            appointmentTableBody.appendChild(row);

        }
    );


    /* UPDATE APPOINTMENT COUNT */

    appointmentCount.textContent =
        `Showing ${filteredAppointments.length} sample ${
            filteredAppointments.length === 1
                ? "record"
                : "records"
        }`;

}


    /* =====================================
       CALENDAR MONTH NAVIGATION
    ===================================== */

    function changeMonth(offset) {

        const newMonth = new Date(

            currentYear,

            currentMonth + offset,

            1

        );


        currentMonth = newMonth.getMonth();

        currentYear = newMonth.getFullYear();

        selectedDate = getDateKey(newMonth);


        renderCalendar();

        renderAppointments();

    }


    previousMonthBtn.addEventListener("click", function () {

        changeMonth(-1);

    });


    nextMonthBtn.addEventListener("click", function () {

        changeMonth(1);

    });


    /* =====================================
       TODAY BUTTON
    ===================================== */

    todayBtn.addEventListener("click", function () {

        const currentToday = new Date();

        currentMonth = currentToday.getMonth();

        currentYear = currentToday.getFullYear();

        selectedDate = getDateKey(currentToday);


        renderCalendar();

        renderAppointments();

    });


    /* =====================================
       APPOINTMENT STATUS FILTERS
    ===================================== */

    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const selectedFilter = button.dataset.filter;

const validFilters = [
    "all",
    "confirmed",
    "urgent",
    "completed"
];

if (!validFilters.includes(selectedFilter)) {
    return;
}

activeFilter = selectedFilter;


            filterButtons.forEach(function (filterButton) {

                const isActive = filterButton === button;

                filterButton.classList.toggle(
                    "active",
                    isActive
                );

                filterButton.setAttribute(
                    "aria-pressed",
                    String(isActive)
                );

            });


            renderAppointments();

        });

    });


    /* =====================================
       APPOINTMENT DETAILS MODAL
    ===================================== */

    const appointmentModal =
        document.getElementById("appointmentModal");

    const closeAppointmentModalBtn =
        document.getElementById("closeAppointmentModal");

    const modalDoneBtn =
        document.getElementById("modalDoneBtn");

    const modalTitle =
        document.getElementById("modalTitle");


    function setDetail(elementId, value) {

        const element =
            document.getElementById(elementId);

        if (element) {

            element.textContent = value;

        }

    }


    function openAppointmentModal(appointment) {

        if (!appointmentModal) return;


        if (modalTitle) {

            modalTitle.textContent =
                appointment.status === "urgent"
                    ? "Urgent Vacancy Details"
                    : "Appointment Details";

        }


        setDetail(
            "detailReference",
            appointment.reference
        );

        setDetail(
            "detailStudent",
            appointment.student
        );

        setDetail(
            "detailStudentType",
            appointment.studentType
        );

        setDetail(
            "detailCourse",
            appointment.course
        );

        setDetail(
            "detailInstructor",
            appointment.instructor
        );

        setDetail(
            "detailDate",
            formatDate(dateFromKey(appointment.date))
        );

        setDetail(
            "detailTime",
            appointment.time
        );

        setDetail(
            "detailPaymentMethod",
            appointment.paymentMethod
        );

        setDetail(
            "detailPaymentStatus",
            appointment.paymentStatus
        );

        setDetail(
            "detailStatus",
            statusLabels[appointment.status]
        );


        if (!appointmentModal.open) {

            appointmentModal.showModal();

        }

    }


    /* CLOSE APPOINTMENT MODAL */

    function closeAppointmentModal() {

        if (appointmentModal && appointmentModal.open) {

            appointmentModal.close();

        }

    }


    if (closeAppointmentModalBtn) {

        closeAppointmentModalBtn.addEventListener(

            "click",

            closeAppointmentModal

        );

    }


    if (modalDoneBtn) {

        modalDoneBtn.addEventListener(

            "click",

            closeAppointmentModal

        );

    }


    /* =====================================
       ENABLE DASHBOARD BUTTONS
    ===================================== */

    previousMonthBtn.disabled = false;

    nextMonthBtn.disabled = false;

    todayBtn.disabled = false;


    filterButtons.forEach(function (button) {

        button.disabled = false;

    });


    /* =====================================
       INITIALIZE DASHBOARD
    ===================================== */

updateStatistics();

renderCalendar();

renderAppointments();

});

