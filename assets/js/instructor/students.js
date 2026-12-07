
/* =========================================
   NEXSLOT - INSTRUCTOR MY STUDENTS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    const tableBody = $("myStudentTableBody");

    if (!tableBody || !window.NexSlotInstructor) return;

    /* =====================================
       SHARED INSTRUCTOR DATA
    ===================================== */

    const {
        instructor,
        getAssignedAppointments,
        getStudent,
        formatDate,
        timeRange
    } = window.NexSlotInstructor;

    const statusLabels = {
        confirmed: "Confirmed",
        completed: "Completed",
        canceled: "Canceled",
        rescheduled: "Rescheduled",
        pending: "Pending"
    };

    let currentPage = 1;

    const recordsPerPage = 5;

    /* =====================================
       ELEMENT REFERENCES
    ===================================== */

    const searchInput = $("myStudentSearch");

    const typeFilter = $("myStudentTypeFilter");

    const courseFilter = $("myStudentCourseFilter");

    const statusFilter = $("myStudentStatusFilter");

    const previousButton = $("myStudentPrevious");

    const nextButton = $("myStudentNext");

    const detailsModal = $("myStudentDetailsModal");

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

    function getStudentType(student) {

        const type = String(student.type || "")
            .toLowerCase();

        if (type === "registered") return "registered";

        if (type === "guest") return "guest";

        return "unknown";

    }

    function getTypeLabel(student) {

        const type = getStudentType(student);

        if (type === "registered") return "Registered";

        if (type === "guest") return "Guest";

        return "Not specified";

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
            `${appointment.date}T${appointment.startTime}`
        ) >= new Date();

    }

    /* =====================================
       GET UNIQUE ASSIGNED STUDENTS
    ===================================== */

    function getAssignedStudents() {

        const studentMap = new Map();

        const appointmentIds = new Set();

        const appointments = getAssignedAppointments();

        appointments.forEach(appointment => {

            /* EXCLUDE VACANT SCHEDULES */

            if (
                appointment.status === "urgent" ||
                !appointment.studentId
            ) {
                return;
            }

            /* PREVENT DUPLICATE APPOINTMENTS */

            if (appointmentIds.has(appointment.id)) {
                return;
            }

            appointmentIds.add(appointment.id);

            const student = getStudent(
                appointment.studentId
            );

            if (!student) return;

            /* CREATE UNIQUE STUDENT RECORD */

            if (!studentMap.has(student.id)) {

                studentMap.set(student.id, {

                    student: student,

                    appointments: []

                });

            }

            /* ASSIGN RELATED APPOINTMENTS */

            studentMap.get(student.id)
                .appointments.push(appointment);

        });

        return [...studentMap.values()].sort(
            (a, b) => a.student.name.localeCompare(
                b.student.name
            )
        );

    }

    /* =====================================
       GET STUDENT COURSES
    ===================================== */

    function getStudentCourses(record) {

        return [...new Set(

            record.appointments

                .map(appointment => appointment.course)

                .filter(Boolean)

        )].sort();

    }

    /* =====================================
       GET LATEST SCHEDULED APPOINTMENT
    ===================================== */

    function getLatestAppointment(record) {

        return [...record.appointments]

            .filter(appointment => appointment.date)

            .sort((a, b) => {

                const dateA =
                    `${a.date} ${a.startTime || ""}`;

                const dateB =
                    `${b.date} ${b.startTime || ""}`;

                return dateB.localeCompare(dateA);

            })[0] || null;

    }

    /* =====================================
       AUTOMATIC STATISTICS
    ===================================== */

    function updateStatistics() {

        const records = getAssignedStudents();

        const registered = records.filter(record =>

            getStudentType(record.student) === "registered"

        );

        const guests = records.filter(record =>

            getStudentType(record.student) === "guest"

        );

        setText(
            "myTotalStudentCount",
            records.length
        );

        setText(
            "myRegisteredStudentCount",
            registered.length
        );

        setText(
            "myGuestStudentCount",
            guests.length
        );

    }

    /* =====================================
       GENERATE COURSE FILTER OPTIONS
    ===================================== */

    function populateCourseFilter() {

        const courses = new Set();

        getAssignedStudents().forEach(record => {

            getStudentCourses(record).forEach(course => {

                courses.add(course);

            });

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
       SEARCH AND FILTER STUDENTS
    ===================================== */

    function getFilteredStudents() {

        const query = searchInput.value
            .trim()
            .toLowerCase();

        const selectedType = typeFilter.value;

        const selectedCourse = courseFilter.value;

        const selectedStatus = statusFilter.value;

        return getAssignedStudents().filter(record => {

            const student = record.student;

            const searchableText = [

                student.id,

                student.name,

                student.email,

                ...record.appointments.map(
                    appointment => appointment.id
                ),

                ...getStudentCourses(record)

            ].filter(Boolean)
                .join(" ")
                .toLowerCase();

            /* SEARCH */

            const matchesSearch =
                searchableText.includes(query);

            /* STUDENT TYPE */

            const matchesType =

                selectedType === "all" ||

                getStudentType(student) === selectedType;

            /* COURSE AND STATUS

               Both filters must match the same
               appointment when selected together.
            */

            const matchesAppointment =
                record.appointments.some(appointment => {

                    const matchesCourse =

                        selectedCourse === "all" ||

                        appointment.course === selectedCourse;

                    const matchesStatus =

                        selectedStatus === "all" ||

                        appointment.status === selectedStatus;

                    return matchesCourse && matchesStatus;

                });

            return (

                matchesSearch &&

                matchesType &&

                matchesAppointment

            );

        });

    }

    /* =====================================
       CREATE STUDENT TYPE BADGE
    ===================================== */

    function createStudentTypeBadge(student) {

        return createElement(

            "span",

            `student-type-badge ${getStudentType(student)}`,

            getTypeLabel(student)

        );

    }

    /* =====================================
       CREATE STUDENT NAME CELL
    ===================================== */

    function createStudentNameCell(student) {

        const cell = createElement("td");

        const wrapper = createElement(
            "div",
            "student-cell"
        );

        const avatar = createElement(

            "div",

            `student-avatar ${getStudentType(student)}`,

            getInitials(student.name)

        );

        const information = createElement(
            "div",
            "student-info"
        );

        information.append(

            createElement(
                "strong",
                "",
                student.name
            ),

            createElement(
                "small",
                "",
                student.email || "No email provided"
            )

        );

        wrapper.append(avatar, information);

        cell.appendChild(wrapper);

        return cell;

    }

    /* =====================================
       STUDENT APPOINTMENT SUMMARY
    ===================================== */

    function updateStudentSummary(record) {

        const appointments = record.appointments;

        const confirmed = appointments.filter(
            appointment =>

                appointment.status === "confirmed" &&

                isUpcoming(appointment)
        );

        const completed = appointments.filter(
            appointment =>
                appointment.status === "completed"
        );

        const canceled = appointments.filter(
            appointment =>
                appointment.status === "canceled"
        );

        const rescheduled = appointments.filter(
            appointment =>
                appointment.status === "rescheduled"
        );

        setText(
            "myStudentDetailTotal",
            appointments.length
        );

        setText(
            "myStudentDetailConfirmed",
            confirmed.length
        );

        setText(
            "myStudentDetailCompleted",
            completed.length
        );

        setText(
            "myStudentDetailCanceled",
            canceled.length
        );

        setText(
            "myStudentDetailRescheduled",
            rescheduled.length
        );

    }

    /* =====================================
       RENDER INDIVIDUAL APPOINTMENT HISTORY
    ===================================== */

    function renderStudentHistory(record) {

        const historyBody =
            $("myStudentDetailHistoryBody");

        const appointments = [

            ...record.appointments

        ].sort((a, b) => {

            const dateA =
                `${a.date || ""} ${a.startTime || ""}`;

            const dateB =
                `${b.date || ""} ${b.startTime || ""}`;

            return dateB.localeCompare(dateA);

        });

        historyBody.replaceChildren();

        appointments.forEach(appointment => {

            const status = appointment.status;

            const row = createElement(

                "tr",

                `${status}-row`

            );

            row.append(

                createElement(
                    "td",
                    "",
                    appointment.id
                ),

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

            const statusCell = createElement("td");

            const badge = createElement(

                "span",

                `status-badge ${status}`,

                statusLabels[status] || "Unknown"

            );

            statusCell.appendChild(badge);

            row.appendChild(statusCell);

            historyBody.appendChild(row);

        });

        /* EMPTY STATE */

        $("myStudentDetailHistoryEmpty").hidden =
            appointments.length !== 0;

        historyBody.closest(
            ".my-student-history-wrapper"
        ).hidden = appointments.length === 0;

    }

    /* =====================================
       OPEN STUDENT DETAILS MODAL
    ===================================== */

    function openStudentDetails(record) {

        const student = record.student;

        const type = getStudentType(student);

        /* PROFILE SUMMARY */

        setText(

            "myStudentDetailAvatar",

            getInitials(student.name)

        );

        setText(
            "myStudentDetailName",
            student.name
        );

        setText(
            "myStudentDetailReference",
            student.id
        );

        const typeBadge =
            $("myStudentDetailTypeBadge");

        typeBadge.className =
            `student-type-badge ${type}`;

        typeBadge.textContent =
            getTypeLabel(student);

        const profileSummary =
            detailsModal.querySelector(
                ".my-student-profile-summary"
            );

        profileSummary.className =
            `my-student-profile-summary ${type}`;

        /* PERSONAL INFORMATION */

        setText(
            "myStudentDetailId",
            student.id
        );

        setText(
            "myStudentDetailFullName",
            student.name
        );

        setText(

            "myStudentDetailEmail",

            student.email || "Not provided"

        );

        setText(

            "myStudentDetailContact",

            student.contact ||

            student.contactNumber ||

            student.phone ||

            "Not provided"

        );

        setText(

            "myStudentDetailType",

            getTypeLabel(student)

        );

        setText(

            "myStudentDetailInstructor",

            instructor.name

        );

        /* APPOINTMENT SUMMARY */

        updateStudentSummary(record);

        /* APPOINTMENT HISTORY */

        renderStudentHistory(record);

        /* GUEST STUDENT NOTICE */

        $("myStudentGuestNotice").hidden =
            type !== "guest";

        /* SHOW MODAL */

        detailsModal.showModal();

        refreshIcons();

    }

    /* =====================================
       CREATE STUDENT TABLE ROW
    ===================================== */

    function createStudentRow(record) {

        const student = record.student;

        const latestAppointment =
            getLatestAppointment(record);

        const courses = getStudentCourses(record);

        const row = createElement("tr");

        /* STUDENT ID */

        row.appendChild(

            createElement(
                "td",
                "",
                student.id
            )

        );

        /* STUDENT NAME */

        row.appendChild(

            createStudentNameCell(student)

        );

        /* STUDENT TYPE */

        const typeCell = createElement("td");

        typeCell.appendChild(

            createStudentTypeBadge(student)

        );

        row.appendChild(typeCell);

        /* COURSE */

        row.appendChild(

            createElement(

                "td",

                "",

                courses.join(", ") || "Not specified"

            )

        );

        /* TOTAL APPOINTMENTS */

        const countCell = createElement("td");

        const countBadge = createElement(

            "span",

            "student-appointment-count",

            record.appointments.length

        );

        countCell.appendChild(countBadge);

        row.appendChild(countCell);

        /* LATEST SCHEDULED DATE */

        row.appendChild(

            createElement(

                "td",

                "",

                latestAppointment

                    ? formatDate(latestAppointment.date)

                    : "Not scheduled"

            )

        );

        /* VIEW DETAILS BUTTON */

        const actionCell = createElement("td");

        const viewButton = createElement(

            "button",

            "table-action"

        );

        viewButton.type = "button";

        viewButton.title = "View Student Details";

        viewButton.setAttribute(

            "aria-label",

            `View details of ${student.name}`

        );

        viewButton.appendChild(

            createIcon("eye")

        );

        viewButton.addEventListener(

            "click",

            () => openStudentDetails(record)

        );

        actionCell.appendChild(viewButton);

        row.appendChild(actionCell);

        return row;

    }

    /* =====================================
       RENDER STUDENT TABLE
    ===================================== */

    function renderStudents() {

        const records = getFilteredStudents();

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

        visibleRecords.forEach(record => {

            tableBody.appendChild(

                createStudentRow(record)

            );

        });

        /* EMPTY STATE */

        $("myStudentEmpty").hidden =
            totalRecords !== 0;

        tableBody.closest(
            ".instructor-table-wrapper"
        ).hidden = totalRecords === 0;

        /* RECORD COUNT */

        setText(

            "myStudentRecordCount",

            totalRecords === 0

                ? "Showing 0 student records"

                : `Showing ${startIndex + 1}–${endIndex} of ${totalRecords} student records`

        );

        /* PAGINATION */

        setText(

            "myStudentPageNumber",

            `Page ${currentPage} of ${totalPages}`

        );

        previousButton.disabled =
            currentPage <= 1;

        nextButton.disabled =
            currentPage >= totalPages;

        refreshIcons();

    }

    /* =====================================
       SEARCH AND FILTER EVENTS
    ===================================== */

    function handleFilterChange() {

        currentPage = 1;

        renderStudents();

    }

    searchInput.addEventListener(

        "input",

        handleFilterChange

    );

    typeFilter.addEventListener(

        "change",

        handleFilterChange

    );

    courseFilter.addEventListener(

        "change",

        handleFilterChange

    );

    statusFilter.addEventListener(

        "change",

        handleFilterChange

    );

    /* =====================================
       RESET FILTERS
    ===================================== */

    $("resetMyStudentFilters").addEventListener(

        "click",

        function () {

            searchInput.value = "";

            typeFilter.value = "all";

            courseFilter.value = "all";

            statusFilter.value = "all";

            currentPage = 1;

            renderStudents();

        }

    );

    /* =====================================
       PAGINATION EVENTS
    ===================================== */

    previousButton.addEventListener(

        "click",

        function () {

            if (currentPage > 1) {

                currentPage--;

                renderStudents();

            }

        }

    );

    nextButton.addEventListener(

        "click",

        function () {

            const totalPages = Math.ceil(

                getFilteredStudents().length /
                recordsPerPage

            );

            if (currentPage < totalPages) {

                currentPage++;

                renderStudents();

            }

        }

    );

    /* =====================================
       CLOSE STUDENT DETAILS MODAL
    ===================================== */

    $("closeMyStudentDetails").addEventListener(

        "click",

        () => detailsModal.close()

    );

    $("myStudentDetailsDone").addEventListener(

        "click",

        () => detailsModal.close()

    );

    /* =====================================
       ENABLE PAGE CONTROLS
    ===================================== */

    [

        searchInput,

        typeFilter,

        courseFilter,

        statusFilter,

        $("resetMyStudentFilters")

    ].forEach(element => {

        element.disabled = false;

    });

    /* =====================================
       INITIALIZE MY STUDENTS MODULE
    ===================================== */

    populateCourseFilter();

    updateStatistics();

    renderStudents();

});
