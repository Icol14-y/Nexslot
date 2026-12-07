
/* =========================================
   NEXSLOT - INSTRUCTOR PORTAL
   SHARED DATA AND DASHBOARD FUNCTIONS
========================================= */

(function () {

    "use strict";

    const $ = id => document.getElementById(id);

    /* =====================================
       SHARED DATE HELPERS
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

        if (!value) return "Not applicable";

        return new Date(
            `${value}T00:00:00`
        ).toLocaleDateString("en-PH", {

            month: "short",
            day: "numeric",
            year: "numeric"

        });

    }

    function formatTime(value) {

        const [hour, minute] = value.split(":").map(Number);

        const period = hour >= 12 ? "PM" : "AM";

        return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${period}`;

    }

    function timeRange(start, end) {

        return `${formatTime(start)} - ${formatTime(end)}`;

    }

    /* =====================================
       CURRENT INSTRUCTOR - SAMPLE ACCOUNT
    ===================================== */

    const instructor = {

        id: "INS-001",
        firstName: "Instructor",
        lastName: "A",
        name: "Instructor A",
        email: "instructor.a@example.com",
        contact: "Not provided",
        role: "Instructor",
        status: "Active",

        specializations: [
            "PDC - Manual",
            "PDC - Motorcycle"
        ],

        availability: {

            workingDays: [1, 2, 3, 4, 5],
            startTime: "08:00",
            endTime: "17:00",
            lessonDuration: 120

        }

    };

    /* =====================================
       SHARED STUDENT RECORDS
    ===================================== */

    const students = [

        {
            id: "STU-001",
            name: "Juan Dela Cruz",
            initials: "JD",
            type: "Registered Student",
            email: "juan@example.com"
        },

        {
            id: "GST-001",
            name: "Maria Santos",
            initials: "MS",
            type: "Guest Student",
            email: "maria@example.com"
        },

        {
            id: "STU-002",
            name: "Alex Reyes",
            initials: "AR",
            type: "Registered Student",
            email: "alex@example.com"
        },

        {
            id: "STU-003",
            name: "Mark Garcia",
            initials: "MG",
            type: "Registered Student",
            email: "mark@example.com"
        },

        {
            id: "GST-003",
            name: "Sofia Ramos",
            initials: "SR",
            type: "Guest Student",
            email: "sofia@example.com"
        },

        {
            id: "STU-004",
            name: "Joshua Lim",
            initials: "JL",
            type: "Registered Student",
            email: "joshua@example.com"
        },

        {
            id: "STU-005",
            name: "Nicole Mendoza",
            initials: "NM",
            type: "Registered Student",
            email: "nicole@example.com"
        }

    ];

    /* =====================================
       SHARED APPOINTMENT RECORDS
    ===================================== */

    const appointments = [

        {
            id: "APT-001",
            studentId: "STU-001",
            instructorId: "INS-001",
            course: "PDC - Manual",
            date: dateOffset(0),
            startTime: "08:00",
            endTime: "10:00",
            status: "confirmed",
            updatedDate: dateOffset(-2),
            remarks: "Appointment confirmed."
        },

        {
            id: "APT-004",
            studentId: "STU-002",
            instructorId: "INS-001",
            course: "PDC - Motorcycle",
            date: dateOffset(1),
            startTime: "13:00",
            endTime: "15:00",
            status: "confirmed",
            updatedDate: dateOffset(-1),
            remarks: "Appointment confirmed."
        },

        {
            id: "APT-007",
            studentId: "STU-003",
            instructorId: "INS-001",
            course: "PDC - Manual",
            date: dateOffset(3),
            startTime: "10:00",
            endTime: "12:00",
            status: "confirmed",
            updatedDate: dateOffset(-1),
            remarks: "Appointment confirmed."
        },

        {
            id: "APT-018",
            studentId: "STU-001",
            instructorId: "INS-001",
            course: "PDC - Manual",
            date: dateOffset(-1),
            startTime: "08:00",
            endTime: "10:00",
            status: "completed",
            updatedDate: dateOffset(-1),
            remarks: "Driving appointment completed."
        },

        {
            id: "APT-019",
            studentId: "GST-001",
            instructorId: "INS-001",
            course: "PDC - Manual",
            date: dateOffset(-2),
            startTime: "10:00",
            endTime: "12:00",
            status: "canceled",
            updatedDate: dateOffset(-3),
            remarks: "Appointment canceled by the student. The No Refund Policy applies to payments already made."
        },

        {
            id: "APT-020",
            studentId: "STU-002",
            instructorId: "INS-001",
            course: "PDC - Motorcycle",
            date: dateOffset(-3),
            startTime: "13:00",
            endTime: "15:00",
            status: "rescheduled",
            updatedDate: dateOffset(-4),
            newDate: dateOffset(1),
            newStartTime: "13:00",
            newEndTime: "15:00",
            replacementReference: "APT-004",
            remarks: "Rescheduling was confirmed. The replacement schedule is recorded under APT-004."
        },

        {
            id: "APT-021",
            studentId: "GST-003",
            instructorId: "INS-001",
            course: "PDC - Manual",
            date: dateOffset(-5),
            startTime: "08:00",
            endTime: "10:00",
            status: "completed",
            updatedDate: dateOffset(-5),
            remarks: "Driving appointment completed."
        },

        {
            id: "APT-022",
            studentId: "STU-004",
            instructorId: "INS-001",
            course: "PDC - Motorcycle",
            date: dateOffset(-7),
            startTime: "10:00",
            endTime: "12:00",
            status: "completed",
            updatedDate: dateOffset(-7),
            remarks: "Driving appointment completed."
        },

        {
            id: "APT-023",
            studentId: "STU-005",
            instructorId: "INS-001",
            course: "PDC - Manual",
            date: dateOffset(-10),
            startTime: "15:00",
            endTime: "17:00",
            status: "canceled",
            updatedDate: dateOffset(-11),
            remarks: "Appointment canceled by the student."
        },

        {
            id: "APT-024",
            studentId: "STU-003",
            instructorId: "INS-001",
            course: "PDC - Manual",
            date: dateOffset(-12),
            startTime: "13:00",
            endTime: "15:00",
            status: "completed",
            updatedDate: dateOffset(-12),
            remarks: "Driving appointment completed."
        },

        {
            id: "APT-025",
            studentId: "STU-005",
            instructorId: "INS-001",
            course: "PDC - Manual",
            date: dateOffset(5),
            startTime: "08:00",
            endTime: "10:00",
            status: "confirmed",
            updatedDate: dateOffset(-1),
            remarks: "Appointment confirmed."
        },

        {
            id: "APT-026",
            studentId: "STU-004",
            instructorId: "INS-001",
            course: "PDC - Motorcycle",
            date: dateOffset(6),
            startTime: "15:00",
            endTime: "17:00",
            status: "confirmed",
            updatedDate: dateOffset(-1),
            remarks: "Appointment confirmed."
        }

    ];

    /* =====================================
       SHARED DATA FUNCTIONS
    ===================================== */

    const historyStatuses = [
        "completed",
        "canceled",
        "rescheduled"
    ];

    const statusLabels = {

        confirmed: "Confirmed",
        completed: "Completed",
        canceled: "Canceled",
        rescheduled: "Rescheduled",
        urgent: "Urgent",
        pending: "Pending"

    };

    function getAssignedAppointments() {

        return appointments.filter(
            appointment =>
                appointment.instructorId === instructor.id
        );

    }

    function getStudent(studentId) {

        return students.find(
            student => student.id === studentId
        ) || null;

    }

    function getAssignedStudents() {

        const assignedIds = new Set(

            getAssignedAppointments().map(
                appointment => appointment.studentId
            )

        );

        return students.filter(
            student => assignedIds.has(student.id)
        );

    }

    function getAppointmentHistory() {

        return getAssignedAppointments().filter(
            appointment =>
                historyStatuses.includes(appointment.status)
        );

    }

    function getUpcomingAppointments() {

        const now = new Date();

        return getAssignedAppointments().filter(
            appointment => {

                const start = new Date(
                    `${appointment.date}T${appointment.startTime}:00`
                );

                return appointment.status === "confirmed" &&
                    start >= now;

            }
        );

    }

    /* =====================================
       EXPORT SHARED INSTRUCTOR DATA

       Other instructor modules can access
       these functions using NexSlotInstructor.
    ===================================== */

    window.NexSlotInstructor = {

        instructor,
        getAssignedAppointments,
        getAssignedStudents,
        getStudent,
        getAppointmentHistory,
        getUpcomingAppointments,
        statusLabels,
        localDate,
        dateOffset,
        formatDate,
        formatTime,
        timeRange

    };

    /* =====================================
       SHARED ELEMENT HELPERS
    ===================================== */

    function setText(id, value) {

        const element = $(id);

        if (element) {
            element.textContent = value;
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

    function refreshIcons() {

        if (window.lucide) {
            window.lucide.createIcons();
        }

    }

    /* =====================================
       INSTRUCTOR APPEARANCE PREFERENCES
    ===================================== */

    const preferenceKey = "nexslot-instructor-preferences";

    const systemTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    function getPreferences() {

        try {

            return JSON.parse(
                localStorage.getItem(preferenceKey)
            ) || {};

        } catch {

            return {};

        }

    }

    function applyTheme() {

        const preferences = getPreferences();

        const theme = ["light", "dark", "system"].includes(
            preferences.theme
        ) ? preferences.theme : "light";

        const resolvedTheme = theme === "system"
            ? (systemTheme.matches ? "dark" : "light")
            : theme;

        document.documentElement.dataset.theme =
            resolvedTheme;

    }

    applyTheme();

    systemTheme.addEventListener("change", function () {

        if (getPreferences().theme === "system") {

            applyTheme();

        }

    });

    window.addEventListener("storage", function (event) {

        if (event.key === preferenceKey || event.key === null) {

            applyTheme();

        }

    });

    /* =====================================
       SHARED INSTRUCTOR LAYOUT
    ===================================== */

    document.addEventListener("DOMContentLoaded", function () {

        const sidebar = $("sidebar");
        const overlay = $("sidebarOverlay");
        const menuToggle = $("menuToggle");

        const mobileScreen = window.matchMedia(
            "(max-width: 1024px)"
        );

        /* RESPONSIVE SIDEBAR */

        function setSidebar(open) {

            if (!sidebar || !overlay || !menuToggle) return;

            const isOpen = mobileScreen.matches && open;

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

        if (sidebar && overlay && menuToggle) {

            menuToggle.addEventListener("click", function () {

                setSidebar(
                    !sidebar.classList.contains("open")
                );

            });

            overlay.addEventListener("click", function () {

                setSidebar(false);

                menuToggle.focus();

            });

            document.addEventListener("keydown", function (event) {

                if (
                    event.key === "Escape" &&
                    sidebar.classList.contains("open")
                ) {

                    setSidebar(false);

                    menuToggle.focus();

                }

            });

            sidebar.querySelectorAll("a").forEach(link => {

                link.addEventListener("click", function () {

                    if (mobileScreen.matches) {

                        setSidebar(false);

                    }

                });

            });

            mobileScreen.addEventListener("change", function () {

                setSidebar(false);

            });

            setSidebar(false);

        }

        /* CURRENT DATE */

        function updateCurrentDate() {

            const currentDate = new Date();

            setText(

                "currentDate",

                currentDate.toLocaleDateString("en-PH", {

                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric"

                })

            );

        }

        updateCurrentDate();

        /* INSTRUCTOR NAME */

        setText("topbarInstructorName", instructor.name);

        setText("dashboardInstructorName", instructor.name);

        refreshIcons();

        /* =====================================
           DASHBOARD-SPECIFIC FUNCTIONS
        ===================================== */

        const historyBody = $("instructorHistoryBody");

        // Other instructor pages can use the shared
        // layout and data without running dashboard code.

        if (!historyBody) return;

        const searchInput = $("instructorHistorySearch");

        const statusFilter = $("instructorHistoryStatus");

        const dateFilter = $("instructorHistoryDate");

        const resetButton = $("resetInstructorHistory");

        const previousButton = $("instructorHistoryPrevious");

        const nextButton = $("instructorHistoryNext");

        const detailsModal = $("instructorDetailsModal");

        let currentPage = 1;

        const recordsPerPage = 5;

        /* =====================================
           AUTOMATIC STATISTIC COUNTERS
        ===================================== */

        function updateStatistics() {

            const assigned = getAssignedAppointments();

            const completed = assigned.filter(
                appointment =>
                    appointment.status === "completed"
            );

            setText(
                "instructorTotalCount",
                assigned.length
            );

            setText(
                "instructorConfirmedCount",
                getUpcomingAppointments().length
            );

            setText(
                "instructorCompletedCount",
                completed.length
            );

            setText(
                "instructorHistoryCount",
                getAppointmentHistory().length
            );

        }

        /* =====================================
           DATE FILTER
           Based on original appointment date
        ===================================== */

        function matchesDate(appointment, filter) {

            const today = localDate();

            if (filter === "today") {

                return appointment.date === today;

            }

            if (filter === "week") {

                return appointment.date >= dateOffset(-6) &&
                    appointment.date <= today;

            }

            if (filter === "month") {

                return appointment.date.startsWith(
                    today.substring(0, 7)
                );

            }

            return true;

        }

        /* =====================================
           SEARCH AND FILTER HISTORY
        ===================================== */

        function getFilteredHistory() {

            const search = searchInput.value
                .trim()
                .toLowerCase();

            const status = statusFilter.value;

            const date = dateFilter.value;

            return getAppointmentHistory()

                .filter(appointment => {

                    const student = getStudent(
                        appointment.studentId
                    );

                    if (
                        status !== "all" &&
                        appointment.status !== status
                    ) {

                        return false;

                    }

                    if (!matchesDate(appointment, date)) {

                        return false;

                    }

                    const searchableText = [

                        appointment.id,
                        student?.name || "",
                        student?.type || "",
                        appointment.course,
                        statusLabels[appointment.status]

                    ].join(" ").toLowerCase();

                    return searchableText.includes(search);

                })

                .sort((a, b) => {

                    return b.date.localeCompare(a.date) ||
                        b.startTime.localeCompare(a.startTime);

                });

        }

        /* =====================================
           CREATE TABLE ROW
        ===================================== */

        function createHistoryRow(appointment) {

            const student = getStudent(
                appointment.studentId
            );

            const row = createElement(
                "tr",
                `${appointment.status}-row`
            );

            /* REFERENCE */

            row.appendChild(

                createElement(
                    "td",
                    "",
                    appointment.id
                )

            );

            /* STUDENT INFORMATION */

            const studentColumn = createElement("td");

            const studentCell = createElement(
                "div",
                "student-cell"
            );

            const avatar = createElement(
                "div",
                "student-avatar",
                student?.initials || "?"
            );

            const studentDetails = createElement("div");

            studentDetails.append(

                createElement(
                    "strong",
                    "",
                    student?.name || "Unknown Student"
                ),

                createElement(
                    "small",
                    "",
                    student?.type || "Not available"
                )

            );

            studentCell.append(
                avatar,
                studentDetails
            );

            studentColumn.appendChild(studentCell);

            row.appendChild(studentColumn);

            /* COURSE, DATE AND TIME */

            row.append(

                createElement(
                    "td",
                    "",
                    appointment.course
                ),

                createElement(
                    "td",
                    "",
                    formatDate(appointment.date)
                ),

                createElement(
                    "td",
                    "",
                    timeRange(
                        appointment.startTime,
                        appointment.endTime
                    )
                )

            );

            /* STATUS */

            const statusColumn = createElement("td");

            const badge = createElement(

                "span",

                `status-badge ${appointment.status}`,

                statusLabels[appointment.status]

            );

            statusColumn.appendChild(badge);

            row.appendChild(statusColumn);

            /* VIEW DETAILS BUTTON */

            const actionColumn = createElement("td");

            const viewButton = createElement(
                "button",
                "table-action"
            );

            viewButton.type = "button";

            viewButton.setAttribute(
                "aria-label",
                `View appointment ${appointment.id}`
            );

            viewButton.title = "View Details";

            viewButton.appendChild(
                createIcon("eye")
            );

            viewButton.addEventListener("click", function () {

                openAppointmentDetails(appointment.id);

            });

            actionColumn.appendChild(viewButton);

            row.appendChild(actionColumn);

            return row;

        }

        /* =====================================
           RENDER APPOINTMENT HISTORY
        ===================================== */

        function renderHistory() {

            const records = getFilteredHistory();

            const totalPages = Math.max(

                1,

                Math.ceil(
                    records.length / recordsPerPage
                )

            );

            currentPage = Math.max(

                1,

                Math.min(currentPage, totalPages)

            );

            const startIndex =
                (currentPage - 1) * recordsPerPage;

            const visibleRecords = records.slice(

                startIndex,

                startIndex + recordsPerPage

            );

            historyBody.replaceChildren();

            visibleRecords.forEach(appointment => {

                historyBody.appendChild(
                    createHistoryRow(appointment)
                );

            });

            $("instructorHistoryEmpty").hidden =
                records.length !== 0;

            historyBody.closest(
                ".instructor-table-wrapper"
            ).hidden = records.length === 0;

            const firstRecord = records.length
                ? startIndex + 1
                : 0;

            const lastRecord = Math.min(
                startIndex + recordsPerPage,
                records.length
            );

            setText(

                "instructorHistoryRecordCount",

                `Showing ${firstRecord}-${lastRecord} of ${records.length} records`

            );

            setText(

                "instructorHistoryPage",

                `Page ${currentPage} of ${totalPages}`

            );

            previousButton.disabled =
                currentPage <= 1;

            nextButton.disabled =
                currentPage >= totalPages;

            updateStatistics();

            refreshIcons();

        }

        /* =====================================
           APPOINTMENT DETAILS MODAL
        ===================================== */

        function openAppointmentDetails(reference) {

            const appointment = getAssignedAppointments()
                .find(item => item.id === reference);

            if (!appointment) return;

            const student = getStudent(
                appointment.studentId
            );

            setText(
                "instructorDetailReference",
                appointment.id
            );

            setText(
                "instructorDetailStudent",
                student?.name || "Unknown Student"
            );

            setText(
                "instructorDetailStudentType",
                student?.type || "Not available"
            );

            setText(
                "instructorDetailCourse",
                appointment.course
            );

            setText(
                "instructorDetailInstructor",
                instructor.name
            );

            setText(
                "instructorDetailDate",
                formatDate(appointment.date)
            );

            setText(

                "instructorDetailTime",

                timeRange(
                    appointment.startTime,
                    appointment.endTime
                )

            );

            setText(

                "instructorDetailStatus",

                statusLabels[appointment.status]

            );

            setText(

                "instructorDetailUpdated",

                formatDate(appointment.updatedDate)

            );

            /* RESCHEDULED APPOINTMENT INFORMATION */

            if (
                appointment.status === "rescheduled" &&
                appointment.newDate
            ) {

                setText(

                    "instructorDetailNewSchedule",

                    `${formatDate(appointment.newDate)} | ${
                        timeRange(
                            appointment.newStartTime,
                            appointment.newEndTime
                        )
                    }`

                );

            } else {

                setText(
                    "instructorDetailNewSchedule",
                    "Not applicable"
                );

            }

            setText(

                "instructorDetailRemarks",

                appointment.remarks || "No additional remarks."

            );

            detailsModal.showModal();

            refreshIcons();

        }

        /* =====================================
           CLOSE MODAL
        ===================================== */

        $("closeInstructorDetails").addEventListener(
            "click",
            function () {

                detailsModal.close();

            }
        );

        $("instructorDetailsDone").addEventListener(
            "click",
            function () {

                detailsModal.close();

            }
        );

        /* =====================================
           ENABLE SEARCH AND FILTERS
        ===================================== */

        searchInput.disabled = false;

        statusFilter.disabled = false;

        dateFilter.disabled = false;

        resetButton.disabled = false;

        searchInput.addEventListener("input", function () {

            currentPage = 1;

            renderHistory();

        });

        statusFilter.addEventListener("change", function () {

            currentPage = 1;

            renderHistory();

        });

        dateFilter.addEventListener("change", function () {

            currentPage = 1;

            renderHistory();

        });

        /* =====================================
           RESET FILTERS
        ===================================== */

        resetButton.addEventListener("click", function () {

            searchInput.value = "";

            statusFilter.value = "all";

            dateFilter.value = "all";

            currentPage = 1;

            renderHistory();

        });

        /* =====================================
           PAGINATION
        ===================================== */

        previousButton.addEventListener("click", function () {

            if (currentPage > 1) {

                currentPage--;

                renderHistory();

            }

        });

        nextButton.addEventListener("click", function () {

            const totalPages = Math.ceil(

                getFilteredHistory().length / recordsPerPage

            );

            if (currentPage < totalPages) {

                currentPage++;

                renderHistory();

            }

        });

        /* =====================================
           INITIALIZE DASHBOARD
        ===================================== */

        renderHistory();

        // Refresh date and upcoming appointment count
        // while the dashboard remains open.

        setInterval(function () {

            updateCurrentDate();

            updateStatistics();

        }, 60000);

    });

})();
