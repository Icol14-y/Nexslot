
/* =========================================
   NEXSLOT - INSTRUCTOR MY APPOINTMENTS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    const tableBody = $("myAppointmentTableBody");

    if (!tableBody || !window.NexSlotInstructor) return;

    /* =====================================
       SHARED INSTRUCTOR DATA
    ===================================== */

    const {
        instructor,
        getAssignedAppointments,
        getStudent,
        localDate,
        formatDate,
        timeRange
    } = window.NexSlotInstructor;

    const statusLabels = {
        confirmed: "Confirmed",
        urgent: "Urgent",
        completed: "Completed"
    };

    let activeStatus = "all";
    let currentPage = 1;

    const recordsPerPage = 5;

    /* =====================================
       ELEMENT REFERENCES
    ===================================== */

    const searchInput = $("myAppointmentSearch");
    const courseFilter = $("myAppointmentCourse");
    const dateFilter = $("myAppointmentDate");
    const studentTypeFilter = $("myAppointmentStudentType");

    const tabs = document.querySelectorAll(
        ".instructor-appointment-tab"
    );

    const previousButton = $("myAppointmentPrevious");
    const nextButton = $("myAppointmentNext");

    const detailsModal = $("myAppointmentDetailsModal");

    /* =====================================
       HELPER FUNCTIONS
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

    function getInitials(name) {

        return String(name || "")
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("") || "—";

    }

    function capitalize(value) {

        if (!value) return "Not applicable";

        return value.charAt(0).toUpperCase() +
            value.slice(1);

    }

    function getAppointmentStudent(appointment) {

        if (
            appointment.status === "urgent" ||
            !appointment.studentId
        ) {
            return null;
        }

        return getStudent(appointment.studentId);

    }

    function getAppointmentTime(appointment) {

        if (
            !appointment.startTime ||
            !appointment.endTime
        ) {
            return "Not scheduled";
        }

        return timeRange(
            appointment.startTime,
            appointment.endTime
        );

    }

    function isUpcoming(appointment) {

        if (
            !appointment.date ||
            !appointment.startTime
        ) {
            return false;
        }

        return new Date(
            `${appointment.date}T${appointment.startTime}:00`
        ) >= new Date();

    }

    /* =====================================
       GET ASSIGNED APPOINTMENT RECORDS

       Canceled and rescheduled records
       belong to Appointment History.
    ===================================== */

    function getAppointmentRecords() {

        return getAssignedAppointments().filter(
            appointment => {

                const allowedStatuses = [
                    "confirmed",
                    "urgent",
                    "completed"
                ];

                if (
                    !allowedStatuses.includes(
                        appointment.status
                    )
                ) {
                    return false;
                }

                /* EXCLUDE EXPIRED URGENT VACANCIES */

                if (appointment.status === "urgent") {
                    return isUpcoming(appointment);
                }

                return true;

            }
        );

    }

    /* =====================================
       AUTOMATIC STATISTICS
    ===================================== */

    function updateStatistics() {

        const records = getAppointmentRecords();

        const confirmed = records.filter(
            appointment =>

                appointment.status === "confirmed" &&
                isUpcoming(appointment)
        );

        const urgent = records.filter(
            appointment =>
                appointment.status === "urgent"
        );

        const completed = records.filter(
            appointment =>
                appointment.status === "completed"
        );

        setText("myConfirmedCount", confirmed.length);

        setText("myUrgentCount", urgent.length);

        setText("myCompletedCount", completed.length);

        setText(
            "allAppointmentsTabCount",
            records.length
        );

        /* URGENT VACANCY NOTICE */

        $("instructorUrgentNotice").hidden =
            urgent.length === 0;

        setText(

            "instructorUrgentMessage",

            urgent.length === 1

                ? "You have 1 vacant schedule awaiting standby recovery."

                : `You have ${urgent.length} vacant schedules awaiting standby recovery.`

        );

    }

    /* =====================================
       GENERATE COURSE FILTER OPTIONS
    ===================================== */

    function populateCourseFilter() {

        const courses = new Set();

        const specializations =
            instructor.specializations || [];

        if (Array.isArray(specializations)) {

            specializations.forEach(course => {

                if (typeof course === "string") {
                    courses.add(course);
                }

            });

        }

        getAppointmentRecords().forEach(appointment => {

            if (appointment.course) {
                courses.add(appointment.course);
            }

        });

        courseFilter.replaceChildren(
            new Option("All Courses", "all")
        );

        [...courses].sort().forEach(course => {

            courseFilter.add(
                new Option(course, course)
            );

        });

    }

    /* =====================================
       DATE RANGE FILTERS
    ===================================== */

    function getWeekRange() {

        const today = new Date();

        const monday = new Date(today);

        const offset = (today.getDay() + 6) % 7;

        monday.setDate(
            today.getDate() - offset
        );

        const sunday = new Date(monday);

        sunday.setDate(
            monday.getDate() + 6
        );

        return {

            start: localDate(monday),

            end: localDate(sunday)

        };

    }

    function matchesDateFilter(appointment) {

        const filter = dateFilter.value;

        const today = localDate();

        const date = appointment.date;

        if (filter === "all") return true;

        if (!date) return false;

        switch (filter) {

            case "today":

                return date === today;

            case "upcoming":

                return isUpcoming(appointment);

            case "past":

                return date < today;

            case "week": {

                const week = getWeekRange();

                return date >= week.start &&
                    date <= week.end;

            }

            case "month":

                return date.slice(0, 7) ===
                    today.slice(0, 7);

            default:

                return true;

        }

    }

    /* =====================================
       SEARCH AND FILTER APPOINTMENTS
    ===================================== */

    function getFilteredAppointments() {

        const query = searchInput.value
            .trim()
            .toLowerCase();

        const selectedCourse = courseFilter.value;

        const selectedStudentType =
            studentTypeFilter.value;

        const records = getAppointmentRecords();

        return records.filter(appointment => {

            const student =
                getAppointmentStudent(appointment);

            const studentName =

                appointment.status === "urgent"

                    ? "Vacant Schedule"

                    : student?.name || "";

            /* SEARCH */

            const searchableText = [

                appointment.id,

                studentName,

                student?.id,

                student?.email,

                appointment.course,

                appointment.status

            ].filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                searchableText.includes(query);

            /* STATUS */

            const matchesStatus =

                activeStatus === "all" ||

                appointment.status === activeStatus;

            /* COURSE */

            const matchesCourse =

                selectedCourse === "all" ||

                appointment.course === selectedCourse;

            /* STUDENT TYPE */

            const matchesStudentType =

                selectedStudentType === "all" ||

                String(student?.type || "")
                    .toLowerCase() === selectedStudentType;

            return (

                matchesSearch &&

                matchesStatus &&

                matchesCourse &&

                matchesStudentType &&

                matchesDateFilter(appointment)

            );

        }).sort((a, b) => {

            /* PRIORITIZE URGENT VACANCIES */

            const priority = {

                urgent: 0,

                confirmed: 1,

                completed: 2

            };

            const difference =
                priority[a.status] - priority[b.status];

            if (difference !== 0) {
                return difference;
            }

            const dateA =
                `${a.date || ""} ${a.startTime || ""}`;

            const dateB =
                `${b.date || ""} ${b.startTime || ""}`;

            /* MOST RECENT COMPLETED RECORDS FIRST */

            if (a.status === "completed") {

                return dateB.localeCompare(dateA);

            }

            return dateA.localeCompare(dateB);

        });

    }

    /* =====================================
       CREATE STUDENT TABLE CELL
    ===================================== */

    function createStudentCell(appointment) {

        const student =
            getAppointmentStudent(appointment);

        const isUrgent =
            appointment.status === "urgent";

        const studentName = isUrgent

            ? "Vacant Schedule"

            : student?.name || "Not assigned";

        const cell = createElement("td");

        const wrapper = createElement(
            "div",
            "student-cell"
        );

        const avatar = createElement(
            "div",
            "student-avatar"
        );

        if (isUrgent) {

            avatar.appendChild(
                createIcon("alert-circle")
            );

        } else {

            avatar.textContent =
                getInitials(studentName);

        }

        const information = createElement(
            "div",
            "student-info"
        );

        information.append(

            createElement(
                "strong",
                "",
                studentName
            ),

            createElement(

                "small",

                "",

                isUrgent

                    ? "Awaiting replacement"

                    : capitalize(student?.type)

            )

        );

        wrapper.append(avatar, information);

        cell.appendChild(wrapper);

        return cell;

    }

    /* =====================================
       APPOINTMENT DETAILS MODAL
    ===================================== */

    function openAppointmentDetails(appointment) {

        const student =
            getAppointmentStudent(appointment);

        const isUrgent =
            appointment.status === "urgent";

        const studentName = isUrgent

            ? "Vacant Schedule"

            : student?.name || "Not assigned";

        const status =
            statusLabels[appointment.status];

        /* STUDENT SUMMARY */

        setText(

            "myDetailStudentAvatar",

            isUrgent
                ? "!"
                : getInitials(studentName)

        );

        setText(
            "myDetailStudentName",
            studentName
        );

        setText(

            "myDetailStudentType",

            isUrgent

                ? "Awaiting standby recovery"

                : capitalize(student?.type)

        );

        const statusBadge = $("myDetailStatusBadge");

        statusBadge.className =
            `status-badge ${appointment.status}`;

        statusBadge.textContent = status;

        const summary = detailsModal.querySelector(
            ".appointment-student-summary"
        );

        summary.className =
            `appointment-student-summary ${appointment.status}`;

        /* APPOINTMENT INFORMATION */

        setText(
            "myDetailReference",
            appointment.id
        );

        setText(
            "myDetailInstructor",
            instructor.name
        );

        setText(
            "myDetailCourse",
            appointment.course || "Not specified"
        );

        setText(

            "myDetailDate",

            appointment.date

                ? formatDate(appointment.date)

                : "Not scheduled"

        );

        setText(
            "myDetailTime",
            getAppointmentTime(appointment)
        );

        setText(
            "myDetailStatus",
            status
        );

        /* LAST UPDATED */

        const updated = appointment.updatedAt ||
            appointment.lastUpdated;

        let updatedText = "Not recorded in preview";

        if (updated) {

            const updatedDate = new Date(updated);

            if (!Number.isNaN(updatedDate.getTime())) {

                updatedText =
                    updatedDate.toLocaleString("en-PH", {

                        year: "numeric",

                        month: "short",

                        day: "numeric",

                        hour: "numeric",

                        minute: "2-digit"

                    });

            }

        }

        setText(
            "myDetailUpdated",
            updatedText
        );

        /* STUDENT INFORMATION */

        $("myDetailStudentSection").hidden =
            isUrgent || !student;

        setText(
            "myDetailStudentId",
            student?.id || "—"
        );

        setText(
            "myDetailFullName",
            student?.name || "—"
        );

        setText(
            "myDetailEmail",
            student?.email || "Not provided"
        );

        setText(
            "myDetailAccountType",
            capitalize(student?.type)
        );

        /* STANDBY RECOVERY INFORMATION */

        $("myDetailVacancyInformation").hidden =
            !isUrgent;

        /* APPOINTMENT REMARKS */

        setText(

            "myDetailRemarks",

            appointment.remarks ||

                (
                    isUrgent

                        ? "This vacant schedule is awaiting standby recovery."

                        : "No additional remarks."
                )

        );

        detailsModal.showModal();

        refreshIcons();

    }

    /* =====================================
       CREATE APPOINTMENT TABLE ROW
    ===================================== */

    function createAppointmentRow(appointment) {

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

        /* STUDENT */

        row.appendChild(
            createStudentCell(appointment)
        );

        /* COURSE, DATE AND TIME */

        row.append(

            createElement(

                "td",

                "",

                appointment.course || "Not specified"

            ),

            createElement(

                "td",

                "",

                appointment.date

                    ? formatDate(appointment.date)

                    : "Not scheduled"

            ),

            createElement(

                "td",

                "",

                getAppointmentTime(appointment)

            )

        );

        /* STATUS BADGE */

        const statusColumn = createElement("td");

        const statusBadge = createElement(

            "span",

            `status-badge ${appointment.status}`,

            statusLabels[appointment.status]

        );

        statusColumn.appendChild(statusBadge);

        row.appendChild(statusColumn);

        /* VIEW DETAILS BUTTON */

        const actionColumn = createElement("td");

        const viewButton = createElement(
            "button",
            "table-action"
        );

        viewButton.type = "button";

        viewButton.title = "View Details";

        viewButton.setAttribute(

            "aria-label",

            `View appointment ${appointment.id}`

        );

        viewButton.appendChild(
            createIcon("eye")
        );

        viewButton.addEventListener("click", function () {

            openAppointmentDetails(appointment);

        });

        actionColumn.appendChild(viewButton);

        row.appendChild(actionColumn);

        return row;

    }

    /* =====================================
       RENDER APPOINTMENT TABLE
    ===================================== */

    function renderAppointments() {

        const records = getFilteredAppointments();

        const totalRecords = records.length;

        const totalPages = Math.max(

            1,

            Math.ceil(totalRecords / recordsPerPage)

        );

        currentPage = Math.max(

            1,

            Math.min(currentPage, totalPages)

        );

        const startIndex =
            (currentPage - 1) * recordsPerPage;

        const endIndex = Math.min(

            startIndex + recordsPerPage,

            totalRecords

        );

        const visibleRecords = records.slice(
            startIndex,
            endIndex
        );

        tableBody.replaceChildren();

        visibleRecords.forEach(appointment => {

            tableBody.appendChild(
                createAppointmentRow(appointment)
            );

        });

        /* EMPTY STATE */

        $("myAppointmentEmpty").hidden =
            totalRecords !== 0;

        tableBody.closest(
            ".instructor-table-wrapper"
        ).hidden = totalRecords === 0;

        /* RECORD COUNT */

        setText(

            "myAppointmentRecordCount",

            totalRecords === 0

                ? "Showing 0 appointment records"

                : `Showing ${startIndex + 1}–${endIndex} of ${totalRecords} appointment records`

        );

        /* PAGINATION */

        setText(

            "myAppointmentPageNumber",

            `Page ${currentPage} of ${totalPages}`

        );

        previousButton.disabled =
            currentPage <= 1;

        nextButton.disabled =
            currentPage >= totalPages;

        refreshIcons();

    }

    /* =====================================
       APPOINTMENT STATUS TABS
    ===================================== */

    function selectStatus(status) {

        const allowedStatuses = [

            "all",

            "confirmed",

            "urgent",

            "completed"

        ];

        if (!allowedStatuses.includes(status)) {

            status = "all";

        }

        activeStatus = status;

        currentPage = 1;

        tabs.forEach(tab => {

            const isActive =
                tab.dataset.status === status;

            tab.classList.toggle(
                "active",
                isActive
            );

            tab.setAttribute(
                "aria-pressed",
                String(isActive)
            );

        });

        renderAppointments();

    }

    tabs.forEach(tab => {

        tab.addEventListener("click", function () {

            selectStatus(tab.dataset.status);

        });

    });

    /* =====================================
       FILTER EVENTS
    ===================================== */

    function handleFilterChange() {

        currentPage = 1;

        renderAppointments();

    }

    searchInput.addEventListener(
        "input",
        handleFilterChange
    );

    courseFilter.addEventListener(
        "change",
        handleFilterChange
    );

    dateFilter.addEventListener(
        "change",
        handleFilterChange
    );

    studentTypeFilter.addEventListener(
        "change",
        handleFilterChange
    );

    /* =====================================
       RESET FILTERS
    ===================================== */

    function resetFilters(status = "all") {

        searchInput.value = "";

        courseFilter.value = "all";

        dateFilter.value = "all";

        studentTypeFilter.value = "all";

        selectStatus(status);

    }

    $("resetMyAppointmentFilters").addEventListener(

        "click",

        () => resetFilters()

    );

    /* =====================================
       VIEW URGENT VACANCIES
    ===================================== */

    $("viewUrgentAppointments").addEventListener(

        "click",

        function () {

            resetFilters("urgent");

            document.querySelector(
                ".instructor-appointments-card"
            )?.scrollIntoView({

                behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches ? "auto" : "smooth",

                block: "start"

            });

        }

    );

    /* =====================================
       PAGINATION EVENTS
    ===================================== */

    previousButton.addEventListener("click", function () {

        if (currentPage > 1) {

            currentPage--;

            renderAppointments();

        }

    });

    nextButton.addEventListener("click", function () {

        const totalPages = Math.ceil(

            getFilteredAppointments().length /
            recordsPerPage

        );

        if (currentPage < totalPages) {

            currentPage++;

            renderAppointments();

        }

    });

    /* =====================================
       CLOSE APPOINTMENT DETAILS
    ===================================== */

    $("closeMyAppointmentDetails").addEventListener(

        "click",

        () => detailsModal.close()

    );

    $("myAppointmentDetailsDone").addEventListener(

        "click",

        () => detailsModal.close()

    );

    /* =====================================
       ENABLE PAGE CONTROLS
    ===================================== */

    [

        searchInput,

        courseFilter,

        dateFilter,

        studentTypeFilter,

        $("resetMyAppointmentFilters")

    ].forEach(element => {

        element.disabled = false;

    });

    tabs.forEach(tab => {

        tab.disabled = false;

    });

    /* =====================================
       INITIALIZE MODULE
    ===================================== */

    populateCourseFilter();

    updateStatistics();

    /* SUPPORT DASHBOARD STATUS LINKS */

    const parameters = new URLSearchParams(
        window.location.search
    );

    const requestedStatus =
        parameters.get("status") || "all";

    selectStatus(requestedStatus);

    /* =====================================
       REFRESH TIME-SENSITIVE STATISTICS
    ===================================== */

    setInterval(function () {

        updateStatistics();

        if (
            !detailsModal.open &&
            !tableBody.contains(document.activeElement)
        ) {

            renderAppointments();

        }

    }, 60000);

});
