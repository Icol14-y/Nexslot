
/* =========================================
   NEXSLOT - INSTRUCTOR APPOINTMENT HISTORY
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    const tableBody = $("fullHistoryTableBody");

    if (!tableBody || !window.NexSlotInstructor) return;

    /* =====================================
       SHARED INSTRUCTOR DATA
    ===================================== */

    const {
        instructor,
        getAppointmentHistory,
        getStudent,
        formatDate,
        timeRange,
        localDate,
        dateOffset
    } = window.NexSlotInstructor;

    const statusLabels = {
        completed: "Completed",
        canceled: "Canceled",
        rescheduled: "Rescheduled"
    };

    const validStatuses = [
        "completed",
        "canceled",
        "rescheduled"
    ];

    const recordsPerPage = 5;

    let currentPage = 1;
    let selectedStatus = "all";

    /* =====================================
       ELEMENT REFERENCES
    ===================================== */

    const searchInput = $("fullHistorySearch");
    const courseFilter = $("fullHistoryCourse");
    const dateFilter = $("fullHistoryDate");

    const customRange = $("fullHistoryCustomRange");
    const startDate = $("fullHistoryStartDate");
    const endDate = $("fullHistoryEndDate");
    const dateError = $("fullHistoryDateError");

    const previousButton = $("fullHistoryPrevious");
    const nextButton = $("fullHistoryNext");

    const detailsModal = $("fullHistoryDetailsModal");

    const statusTabs = document.querySelectorAll(
        ".full-history-tab"
    );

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

    function displayDate(value) {

        return value
            ? formatDate(value)
            : "Not provided";

    }

    function displayTime(start, end) {

        return start && end
            ? timeRange(start, end)
            : "Not provided";

    }

    function getStudentInformation(appointment) {

        return getStudent(appointment.studentId) || {
            name: "Unknown Student",
            type: "Not specified",
            initials: "?"
        };

    }

    /* =====================================
       RETRIEVE APPOINTMENT HISTORY
    ===================================== */

    function getHistoryRecords() {

        const uniqueRecords = new Map();

        getAppointmentHistory().forEach(appointment => {

            if (validStatuses.includes(appointment.status)) {

                uniqueRecords.set(
                    appointment.id,
                    appointment
                );

            }

        });

        return [...uniqueRecords.values()].sort((a, b) => {

            const dateA = `${a.date || ""} ${a.startTime || ""}`;

            const dateB = `${b.date || ""} ${b.startTime || ""}`;

            return dateB.localeCompare(dateA);

        });

    }

    /* =====================================
       AUTOMATIC STATISTIC CARDS
    ===================================== */

    function updateStatistics() {

        const records = getHistoryRecords();

        setText(
            "fullHistoryTotalCount",
            records.length
        );

        setText(
            "fullHistoryCompletedCount",
            records.filter(
                item => item.status === "completed"
            ).length
        );

        setText(
            "fullHistoryCanceledCount",
            records.filter(
                item => item.status === "canceled"
            ).length
        );

        setText(
            "fullHistoryRescheduledCount",
            records.filter(
                item => item.status === "rescheduled"
            ).length
        );

        setText(
            "fullHistoryTabCount",
            records.length
        );

    }

    /* =====================================
       POPULATE COURSE FILTER
    ===================================== */

    function populateCourseFilter() {

        const courses = [...new Set(

            getHistoryRecords()

                .map(item => item.course)

                .filter(Boolean)

        )].sort();

        courseFilter.replaceChildren(
            new Option("All Courses", "all")
        );

        courses.forEach(course => {

            courseFilter.add(
                new Option(course, course)
            );

        });

    }

    /* =====================================
       STATUS TABS
    ===================================== */

    function updateStatusTabs() {

        statusTabs.forEach(tab => {

            const active =
                tab.dataset.status === selectedStatus;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    statusTabs.forEach(tab => {

        tab.addEventListener("click", function () {

            selectedStatus = tab.dataset.status;

            currentPage = 1;

            updateStatusTabs();

            renderHistory();

        });

    });

    /* =====================================
       CUSTOM DATE RANGE
    ===================================== */

    function updateCustomDateRange() {

        const isCustom =
            dateFilter.value === "custom";

        customRange.hidden = !isCustom;

        startDate.disabled = !isCustom;
        endDate.disabled = !isCustom;

        dateError.hidden = true;

    }

    function validateDateRange() {

        dateError.hidden = true;

        startDate.removeAttribute("aria-invalid");
        endDate.removeAttribute("aria-invalid");

        if (dateFilter.value !== "custom") {
            return true;
        }

        if (!startDate.value || !endDate.value) {

            dateError.textContent =
                "Please select both a start date and an end date.";

            dateError.hidden = false;

            return false;

        }

        if (startDate.value > endDate.value) {

            dateError.textContent =
                "The start date cannot be later than the end date.";

            dateError.hidden = false;

            startDate.setAttribute("aria-invalid", "true");
            endDate.setAttribute("aria-invalid", "true");

            return false;

        }

        return true;

    }

    /* =====================================
       DATE FILTERING

       Based on original appointment date.
    ===================================== */

    function matchesDate(appointment) {

        const selectedDate = dateFilter.value;

        const appointmentDate = appointment.date;

        const today = localDate();

        if (selectedDate === "all") {
            return true;
        }

        if (!appointmentDate) {
            return false;
        }

        switch (selectedDate) {

            case "today":

                return appointmentDate === today;

            case "week":

                return (
                    appointmentDate >= dateOffset(-6) &&
                    appointmentDate <= today
                );

            case "month":

                return (
                    appointmentDate.slice(0, 7) ===
                    today.slice(0, 7)
                );

            case "custom":

                return (
                    appointmentDate >= startDate.value &&
                    appointmentDate <= endDate.value
                );

            default:

                return true;

        }

    }

    /* =====================================
       SEARCH AND FILTER RECORDS
    ===================================== */

    function getFilteredRecords() {

        if (!validateDateRange()) {
            return [];
        }

        const query = searchInput.value
            .trim()
            .toLowerCase();

        return getHistoryRecords().filter(appointment => {

            const student =
                getStudentInformation(appointment);

            const searchableText = [

                appointment.id,
                student.name,
                student.type,
                appointment.course,
                appointment.status,
                appointment.remarks,
                appointment.replacementReference

            ].filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                searchableText.includes(query);

            const matchesStatus =

                selectedStatus === "all" ||

                appointment.status === selectedStatus;

            const matchesCourse =

                courseFilter.value === "all" ||

                appointment.course === courseFilter.value;

            return (

                matchesSearch &&

                matchesStatus &&

                matchesCourse &&

                matchesDate(appointment)

            );

        });

    }

    /* =====================================
       CREATE STUDENT NAME CELL
    ===================================== */

    function createStudentCell(student) {

        const cell = createElement("td");

        const wrapper = createElement(
            "div",
            "student-cell"
        );

        const avatar = createElement(
            "div",
            "student-avatar",
            student.initials || "?"
        );

        const information = createElement("div");

        information.append(

            createElement(
                "strong",
                "",
                student.name
            ),

            createElement(
                "small",
                "",
                student.type || "Not specified"
            )

        );

        wrapper.append(avatar, information);

        cell.appendChild(wrapper);

        return cell;

    }

    /* =====================================
       CREATE SCHEDULE CELL
    ===================================== */

    function createScheduleCell(
        date,
        start,
        end,
        updated = false,
        reference = ""
    ) {

        const cell = createElement("td");

        if (!date) {

            cell.appendChild(

                createElement(
                    "span",
                    "history-schedule-placeholder",
                    updated ? "Not applicable" : "Not provided"
                )

            );

            return cell;

        }

        const wrapper = createElement(

            "div",

            updated
                ? "history-schedule-cell updated"
                : "history-schedule-cell"

        );

        wrapper.append(

            createElement(
                "strong",
                "",
                displayDate(date)
            ),

            createElement(
                "small",
                "",
                displayTime(start, end)
            )

        );

        if (updated && reference) {

            wrapper.appendChild(

                createElement(
                    "span",
                    "history-replacement-reference",
                    reference
                )

            );

        }

        cell.appendChild(wrapper);

        return cell;

    }

    /* =====================================
       OPEN APPOINTMENT DETAILS
    ===================================== */

    function openDetails(appointment) {

        const student =
            getStudentInformation(appointment);

        const status = appointment.status;

        const isRescheduled =
            status === "rescheduled";

        const isCanceled =
            status === "canceled";

        /* APPOINTMENT SUMMARY */

        setText(
            "fullHistoryDetailStudentName",
            student.name
        );

        setText(
            "fullHistoryDetailReference",
            appointment.id
        );

        $("fullHistoryDetailSummary").className =
            `full-history-detail-summary ${status}`;

        const statusBadge =
            $("fullHistoryDetailStatusBadge");

        statusBadge.className =
            `status-badge ${status}`;

        statusBadge.textContent =
            statusLabels[status];

        /* APPOINTMENT INFORMATION */

        setText(
            "fullHistoryDetailId",
            appointment.id
        );

        setText(
            "fullHistoryDetailStudent",
            student.name
        );

        setText(
            "fullHistoryDetailStudentType",
            student.type || "Not specified"
        );

        setText(
            "fullHistoryDetailInstructor",
            instructor.name
        );

        setText(
            "fullHistoryDetailCourse",
            appointment.course || "Not specified"
        );

        setText(
            "fullHistoryDetailStatus",
            statusLabels[status]
        );

        setText(
            "fullHistoryDetailUpdated",
            displayDate(appointment.updatedDate)
        );

        /* ORIGINAL APPOINTMENT SCHEDULE */

        setText(
            "fullHistoryDetailOriginalDate",
            displayDate(appointment.date)
        );

        setText(
            "fullHistoryDetailOriginalTime",
            displayTime(
                appointment.startTime,
                appointment.endTime
            )
        );

        /* UPDATED APPOINTMENT SCHEDULE */

        $("fullHistoryUpdatedSection").hidden =
            !isRescheduled;

        setText(
            "fullHistoryDetailNewDate",
            displayDate(appointment.newDate)
        );

        setText(
            "fullHistoryDetailNewTime",
            displayTime(
                appointment.newStartTime,
                appointment.newEndTime
            )
        );

        setText(
            "fullHistoryDetailReplacement",
            appointment.replacementReference ||
            "Not provided"
        );

        /* APPOINTMENT REMARKS */

        setText(
            "fullHistoryDetailRemarks",
            appointment.remarks ||
            "No additional remarks."
        );

        /* CANCELLATION NOTICE */

        $("fullHistoryCancellationNotice").hidden =
            !isCanceled;

        /* UPDATE SUMMARY ICON */

        const iconNames = {
            completed: "calendar-check",
            canceled: "calendar-x",
            rescheduled: "calendar-clock"
        };

        const iconContainer =
            detailsModal.querySelector(
                ".full-history-detail-icon"
            );

        iconContainer.replaceChildren(
            createIcon(iconNames[status])
        );

        /* SHOW MODAL */

        detailsModal.showModal();

        refreshIcons();

    }

    /* =====================================
       CREATE APPOINTMENT HISTORY ROW
    ===================================== */

    function createHistoryRow(appointment) {

        const student =
            getStudentInformation(appointment);

        const status = appointment.status;

        const row = createElement(
            "tr",
            `${status}-row`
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
            createStudentCell(student)
        );

        /* COURSE */

        row.appendChild(

            createElement(
                "td",
                "",
                appointment.course || "Not specified"
            )

        );

        /* ORIGINAL SCHEDULE */

        row.appendChild(

            createScheduleCell(
                appointment.date,
                appointment.startTime,
                appointment.endTime
            )

        );

        /* UPDATED SCHEDULE */

        if (status === "rescheduled") {

            if (appointment.newDate) {

                row.appendChild(

                    createScheduleCell(
                        appointment.newDate,
                        appointment.newStartTime,
                        appointment.newEndTime,
                        true,
                        appointment.replacementReference
                    )

                );

            } else {

                row.appendChild(
                    createElement(
                        "td",
                        "history-schedule-placeholder",
                        "Not provided"
                    )
                );

            }

        } else {

            row.appendChild(
                createScheduleCell(null, null, null, true)
            );

        }

        /* STATUS BADGE */

        const statusCell = createElement("td");

        statusCell.appendChild(

            createElement(
                "span",
                `status-badge ${status}`,
                statusLabels[status]
            )

        );

        row.appendChild(statusCell);

        /* VIEW DETAILS BUTTON */

        const actionCell = createElement("td");

        const viewButton = createElement(
            "button",
            "table-action"
        );

        viewButton.type = "button";

        viewButton.title = "View Appointment Details";

        viewButton.setAttribute(
            "aria-label",
            `View appointment ${appointment.id}`
        );

        viewButton.appendChild(
            createIcon("eye")
        );

        viewButton.addEventListener(
            "click",
            () => openDetails(appointment)
        );

        actionCell.appendChild(viewButton);

        row.appendChild(actionCell);

        return row;

    }

    /* =====================================
       RENDER HISTORY TABLE
    ===================================== */

    function renderHistory() {

        const records = getFilteredRecords();

        const totalRecords = records.length;

        const totalPages = Math.max(

            1,

            Math.ceil(
                totalRecords / recordsPerPage
            )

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

        tableBody.replaceChildren();

        records.slice(startIndex, endIndex)

            .forEach(appointment => {

                tableBody.appendChild(
                    createHistoryRow(appointment)
                );

            });

        /* EMPTY STATE */

        const emptyState = $("fullHistoryEmpty");

        emptyState.hidden = totalRecords !== 0;

        tableBody.closest(
            ".instructor-table-wrapper"
        ).hidden = totalRecords === 0;

        emptyState.querySelector("h3").textContent =
            dateError.hidden
                ? "No appointment records found"
                : "Select a valid date range";

        emptyState.querySelector("p").textContent =
            dateError.hidden
                ? "Try changing your search or selected filters."
                : "Complete or correct the custom date filter.";

        /* RECORD COUNT */

        setText(

            "fullHistoryRecordCount",

            totalRecords === 0

                ? "Showing 0 history records"

                : `Showing ${startIndex + 1}–${endIndex} of ${totalRecords} history records`

        );

        /* PAGINATION */

        setText(
            "fullHistoryPageNumber",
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

        renderHistory();

    }

    searchInput.addEventListener(
        "input",
        handleFilterChange
    );

    courseFilter.addEventListener(
        "change",
        handleFilterChange
    );

    dateFilter.addEventListener("change", function () {

        updateCustomDateRange();

        handleFilterChange();

    });

    startDate.addEventListener(
        "change",
        handleFilterChange
    );

    endDate.addEventListener(
        "change",
        handleFilterChange
    );

    /* =====================================
       RESET FILTERS
    ===================================== */

    $("resetFullHistoryFilters").addEventListener(
        "click",
        function () {

            searchInput.value = "";

            courseFilter.value = "all";

            dateFilter.value = "all";

            startDate.value = "";
            endDate.value = "";

            selectedStatus = "all";

            currentPage = 1;

            updateStatusTabs();

            updateCustomDateRange();

            renderHistory();

        }
    );

    /* =====================================
       PAGINATION
    ===================================== */

    previousButton.addEventListener(
        "click",
        function () {

            if (currentPage > 1) {

                currentPage--;

                renderHistory();

            }

        }
    );

    nextButton.addEventListener(
        "click",
        function () {

            const totalPages = Math.ceil(

                getFilteredRecords().length /
                recordsPerPage

            );

            if (currentPage < totalPages) {

                currentPage++;

                renderHistory();

            }

        }
    );

    /* =====================================
       CLOSE DETAILS MODAL
    ===================================== */

    $("closeFullHistoryDetails").addEventListener(

        "click",

        () => detailsModal.close()

    );

    $("fullHistoryDetailsDone").addEventListener(

        "click",

        () => detailsModal.close()

    );

    /* =====================================
       READ STATUS FROM DASHBOARD LINKS

       Example:
       appointment-history.html?status=completed
    ===================================== */

    function applyURLFilters() {

        const params = new URLSearchParams(
            window.location.search
        );

        const requestedStatus =
            params.get("status");

        if (validStatuses.includes(requestedStatus)) {

            selectedStatus = requestedStatus;

        }

    }

    /* =====================================
       ENABLE PAGE CONTROLS
    ===================================== */

    [

        searchInput,

        courseFilter,

        dateFilter,

        $("resetFullHistoryFilters"),

        ...statusTabs

    ].forEach(element => {

        element.disabled = false;

    });

    /* =====================================
       INITIALIZE APPOINTMENT HISTORY
    ===================================== */

    populateCourseFilter();

    applyURLFilters();

    updateStatusTabs();

    updateCustomDateRange();

    updateStatistics();

    renderHistory();

});
