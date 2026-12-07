
/* =========================================
   NEXSLOT - SCHEDULE MANAGEMENT
   JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const $ = (id) => document.getElementById(id);

    if (!$("scheduleCalendarDays")) return;

    /* =====================================
       HTML ELEMENTS
    ===================================== */

    const calendarDays = $("scheduleCalendarDays");
    const monthYear = $("scheduleMonthYear");

    const instructorFilter =
        $("scheduleInstructorFilter");

    const statusFilter =
        $("scheduleStatusFilter");

    const scheduleTableBody =
        $("scheduleTableBody");

    const adjustmentsTableBody =
        $("adjustmentsTableBody");

    const availabilityModal =
        $("availabilityModal");

    const availabilityForm =
        $("availabilityForm");

    const adjustInstructor =
        $("adjustInstructor");

    const adjustDate =
        $("adjustDate");

    const adjustmentType =
        $("adjustmentType");

    const adjustStartTime =
        $("adjustStartTime");

    const adjustEndTime =
        $("adjustEndTime");

    const adjustReason =
        $("adjustReason");

    const workingHoursFields =
        $("workingHoursFields");

    const formMessage =
        $("availabilityFormMessage");

    const scheduleDetailsModal =
        $("scheduleDetailsModal");


    /* =====================================
       INSTRUCTOR SAMPLE DATA
    ===================================== */

    const instructors = [
        "Instructor A",
        "Instructor B",
        "Instructor C"
    ];

const statusLabels = {

    available: "Available",

    confirmed: "Occupied",

    urgent: "Urgent Vacancy",

    completed: "Completed",

    unavailable: "Blocked"

};

    const adjustmentLabels = {
        "custom-hours": "Custom Working Hours",
        unavailable: "Unavailable Entire Day",
        "additional-day": "Additional Working Day"
    };


    /* =====================================
       DATE AND TIME FUNCTIONS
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

    function parseDate(dateKey) {

        const [year, month, day] =
            dateKey.split("-").map(Number);

        return new Date(year, month - 1, day);

    }

    function getRelativeDate(offset) {

        const date = new Date();

        date.setDate(date.getDate() + offset);

        return getDateKey(date);

    }

    function formatDate(dateKey) {

        return parseDate(dateKey).toLocaleDateString(
            "en-US",
            {
                month: "long",
                day: "numeric",
                year: "numeric"
            }
        );

    }

    function timeToMinutes(time) {

        const [hours, minutes] =
            time.split(":").map(Number);

        return hours * 60 + minutes;

    }

    function minutesToTime(minutes) {

        const hours = Math.floor(minutes / 60);

        const mins = minutes % 60;

        return (
            String(hours).padStart(2, "0") +
            ":" +
            String(mins).padStart(2, "0")
        );

    }

    function formatTime(time) {

        if (!time) return "—";

        const [hours, minutes] =
            time.split(":").map(Number);

        const period = hours >= 12 ? "PM" : "AM";

        return `${hours % 12 || 12}:${
            String(minutes).padStart(2, "0")
        } ${period}`;

    }

    function formatTimeRange(start, end) {

        if (!start || !end) {

            return "Entire Day";

        }

        return `${formatTime(start)} - ${formatTime(end)}`;

    }

    function isWeekday(dateKey) {

        const day = parseDate(dateKey).getDay();

        return day >= 1 && day <= 5;

    }


    /* =====================================
       CALENDAR STATE
    ===================================== */

    const today = getDateKey(new Date());

    let selectedDate = today;

    /* CALENDAR VIEW STATE */

let calendarView = "month";

/* =====================================
   SEARCH AND FILTER STATE
===================================== */

const scheduleFilterModal = $("scheduleFilterModal");

const scheduleSearch = $("scheduleSearch");

const scheduleCourseFilter = $("scheduleCourseFilter");

const scheduleDateFilter = $("scheduleDateFilter");

const openFilterButton = $("openScheduleFilters");

let appliedFilters = {
    search: "",
    instructor: "all",
    status: "all",
    course: "all"
};

const calendarViewButtons =
    document.querySelectorAll(".schedule-view-btn");

const calendarWeekdays =
    document.querySelector(".schedule-weekdays");

    let calendarDate = new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        1
    );

    let editingAdjustmentId = null;

    let adjustmentCounter = 1;


    /* =====================================
       SAMPLE APPOINTMENT SCHEDULES

       Frontend demonstration records only.
    ===================================== */

    const bookedSchedules = [

        {
            reference: "SCH-001",
            appointment: "APT-001",
            instructor: "Instructor A",
            student: "Juan Dela Cruz",
            course: "PDC - Manual",
            date: getRelativeDate(0),
            start: "08:00",
            end: "10:00",
            status: "confirmed"
        },

        {
            reference: "SCH-002",
            appointment: "VAC-001",
            instructor: "Instructor B",
            student: "Vacant Schedule",
            course: "PDC - Automatic",
            date: getRelativeDate(0),
            start: "10:00",
            end: "12:00",
            status: "urgent"
        },

        {
            reference: "SCH-003",
            appointment: "APT-003",
            instructor: "Instructor C",
            student: "Maria Santos",
            course: "PDC - Manual",
            date: getRelativeDate(0),
            start: "08:00",
            end: "10:00",
            status: "completed"
        },

        {
            reference: "SCH-004",
            appointment: "APT-004",
            instructor: "Instructor A",
            student: "Alex Reyes",
            course: "PDC - Motorcycle",
            date: getRelativeDate(1),
            start: "13:00",
            end: "15:00",
            status: "confirmed"
        },

        {
            reference: "SCH-005",
            appointment: "VAC-002",
            instructor: "Instructor C",
            student: "Vacant Schedule",
            course: "PDC - Manual",
            date: getRelativeDate(1),
            start: "15:00",
            end: "17:00",
            status: "urgent"
        },

        {
            reference: "SCH-006",
            appointment: "APT-006",
            instructor: "Instructor B",
            student: "Angela Cruz",
            course: "PDC - Automatic",
            date: getRelativeDate(-1),
            start: "08:00",
            end: "10:00",
            status: "completed"
        },

        {
            reference: "SCH-007",
            appointment: "APT-007",
            instructor: "Instructor A",
            student: "Mark Garcia",
            course: "PDC - Manual",
            date: getRelativeDate(3),
            start: "10:00",
            end: "12:00",
            status: "confirmed"
        },

        {
            reference: "SCH-008",
            appointment: "APT-008",
            instructor: "Instructor C",
            student: "Sofia Ramos",
            course: "PDC - Automatic",
            date: getRelativeDate(4),
            start: "13:00",
            end: "15:00",
            status: "confirmed"
        },

        {
            reference: "SCH-009",
            appointment: "APT-011",
            instructor: "Instructor C",
            student: "Joshua Lim",
            course: "PDC - Motorcycle",
            date: getRelativeDate(6),
            start: "15:00",
            end: "17:00",
            status: "confirmed"
        }

    ];


    /* =====================================
       AVAILABILITY ADJUSTMENTS

       Temporary data for this page session.
    ===================================== */

    let availabilityAdjustments = [];


    /* =====================================
       HELPER FUNCTIONS
    ===================================== */

    function initializeIcons() {

        if (window.lucide) {

            window.lucide.createIcons();

        }

    }

    function createIcon(name) {

        const icon = document.createElement("i");

        icon.setAttribute("data-lucide", name);

        return icon;

    }

    function createCell(value) {

        const cell = document.createElement("td");

        cell.textContent = value;

        return cell;

    }

    function setText(id, value) {

        const element = $(id);

        if (element) {

            element.textContent = value;

        }

    }

    function createActionButton(
        iconName,
        title,
        className,
        action
    ) {

        const button = document.createElement("button");

        button.type = "button";

        button.className = className;

        button.title = title;

        button.setAttribute("aria-label", title);

        button.appendChild(createIcon(iconName));

        button.addEventListener("click", action);

        return button;

    }


    /* =====================================
       GET INSTRUCTOR AVAILABILITY
    ===================================== */

    function getAvailability(
        instructor,
        dateKey,
        ignoredAdjustmentId = null
    ) {

        const adjustment =
            availabilityAdjustments.find(item =>

                item.instructor === instructor &&

                item.date === dateKey &&

                item.id !== ignoredAdjustmentId

            );

        if (adjustment) {

            if (adjustment.type === "unavailable") {

                return {
                    available: false,
                    start: null,
                    end: null
                };

            }

            return {
                available: true,
                start: adjustment.start,
                end: adjustment.end
            };

        }

        /* DEFAULT MONDAY - FRIDAY */

        if (!isWeekday(dateKey)) {

            return {
                available: false,
                start: null,
                end: null
            };

        }

        return {
            available: true,
            start: "08:00",
            end: "17:00"
        };

    }


    /* =====================================
       CHECK TIME OVERLAP
    ===================================== */

    function timesOverlap(
        firstStart,
        firstEnd,
        secondStart,
        secondEnd
    ) {

        return (

            timeToMinutes(firstStart) <
            timeToMinutes(secondEnd)

            &&

            timeToMinutes(firstEnd) >
            timeToMinutes(secondStart)

        );

    }


    /* =====================================
       GENERATE AVAILABLE TIME SLOTS

       Sample PDC duration: 2 hours.
       Default break: 12 PM - 1 PM.
    ===================================== */

    function generateAvailableSlots(
        instructor,
        dateKey
    ) {

        const availability =
            getAvailability(instructor, dateKey);

        const existingSchedules =
            bookedSchedules.filter(item =>

                item.instructor === instructor &&

                item.date === dateKey

            );

        const slots = [];

        /* DO NOT GENERATE PAST AVAILABILITY */

        if (dateKey < today) {

            return slots;

        }

        /* UNAVAILABLE INSTRUCTOR */

        if (!availability.available) {

            slots.push({

                reference:
                    `UNAVAILABLE-${instructor}-${dateKey}`,

                appointment: "Not Applicable",

                instructor: instructor,

                student: "Not Assigned",

                course: "Not Assigned",

                date: dateKey,

                start: null,

                end: null,

                status: "unavailable"

            });

            return slots;

        }

        const startMinutes =
            timeToMinutes(availability.start);

        const endMinutes =
            timeToMinutes(availability.end);

        const slotDuration = 120;

        const breakStart = 12 * 60;

        const breakEnd = 13 * 60;

        const now = new Date();

        const currentMinutes =
            now.getHours() * 60 + now.getMinutes();

        let current = startMinutes;

        while (current + slotDuration <= endMinutes) {

            const slotEnd = current + slotDuration;

            /* SKIP LUNCH BREAK */

            if (
                current < breakEnd &&
                slotEnd > breakStart
            ) {

                current = breakEnd;

                continue;

            }

            const start = minutesToTime(current);

            const end = minutesToTime(slotEnd);

            /* CHECK EXISTING APPOINTMENTS */

            const conflict = existingSchedules.some(
                schedule => timesOverlap(

                    start,

                    end,

                    schedule.start,

                    schedule.end

                )
            );

            const alreadyStarted =

                dateKey === today &&

                current <= currentMinutes;

            if (!conflict && !alreadyStarted) {

                slots.push({

                    reference:
                        `OPEN-${instructor}-${dateKey}-${start}`,

                    appointment: "Not Assigned",

                    instructor: instructor,

                    student: "Not Assigned",

                    course: "Not Assigned",

                    date: dateKey,

                    start: start,

                    end: end,

                    status: "available"

                });

            }

            current += slotDuration;

        }

        return slots;

    }


    /* =====================================
       GET DAILY SCHEDULES
    ===================================== */

    function getDailySchedules(dateKey) {

        const records = bookedSchedules.filter(

            item => item.date === dateKey

        );

        instructors.forEach(instructor => {

            records.push(

                ...generateAvailableSlots(
                    instructor,
                    dateKey
                )

            );

        });

        return records.sort((a, b) => {

            const instructorOrder =
                a.instructor.localeCompare(b.instructor);

            if (instructorOrder !== 0) {

                return instructorOrder;

            }

            return (a.start || "00:00").localeCompare(
                b.start || "00:00"
            );

        });

    }


    /* =====================================
       FILTER SCHEDULES
    ===================================== */

 function getFilteredSchedules(
    dateKey,
    includeStatus = true
) {

    return getDailySchedules(dateKey).filter(schedule => {

        const matchesInstructor =
            appliedFilters.instructor === "all" ||
            schedule.instructor === appliedFilters.instructor;

        const matchesStatus =
            !includeStatus ||
            appliedFilters.status === "all" ||
            schedule.status === appliedFilters.status;

        const matchesCourse =
            appliedFilters.course === "all" ||
            schedule.course === appliedFilters.course;

        const searchableText = [

            schedule.reference,
            schedule.appointment,
            schedule.instructor,
            schedule.student,
            schedule.course,
            statusLabels[schedule.status]

        ].join(" ").toLowerCase();

        const matchesSearch =
            !appliedFilters.search ||
            searchableText.includes(appliedFilters.search);

        return (
            matchesInstructor &&
            matchesStatus &&
            matchesCourse &&
            matchesSearch
        );

    });

}


    /* =====================================
       RENDER SCHEDULE CALENDAR
    ===================================== */

    function renderMonthCalendar() {

        calendarDays.replaceChildren();

        const year = calendarDate.getFullYear();

        const month = calendarDate.getMonth();

        monthYear.textContent =
            calendarDate.toLocaleDateString(
                "en-US",
                {
                    month: "long",
                    year: "numeric"
                }
            );

        const firstDay =
            new Date(year, month, 1).getDay();

        const totalDays =
            new Date(year, month + 1, 0).getDate();


        /* EMPTY CELLS BEFORE FIRST DAY */

        for (let i = 0; i < firstDay; i++) {

            const empty = document.createElement("div");

            empty.className = "schedule-day empty";

            empty.setAttribute("aria-hidden", "true");

            calendarDays.appendChild(empty);

        }


        /* GENERATE CALENDAR DATES */

        for (let day = 1; day <= totalDays; day++) {

            const date = new Date(year, month, day);

            const dateKey = getDateKey(date);

            const schedules =
                getFilteredSchedules(dateKey);

            const statuses = [

                ...new Set(
                    schedules.map(item => item.status)
                )

            ];

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "schedule-day";

            button.dataset.date = dateKey;

            button.setAttribute(
                "aria-label",
                `${formatDate(dateKey)}, ${schedules.length} matching schedules`
            );

            button.setAttribute(
                "aria-pressed",
                String(dateKey === selectedDate)
            );


            /* STATUS COLOR PRIORITY */

            const priority = [
                "urgent",
                "confirmed",
                "completed",
                "available",
                "unavailable"
            ];

            const mainStatus = priority.find(
                status => statuses.includes(status)
            );

            if (mainStatus) {

                button.classList.add(
                    `has-${mainStatus}`
                );

            }

            if (dateKey === today) {

                button.classList.add("today");

                button.setAttribute(
                    "aria-current",
                    "date"
                );

            }

            if (dateKey === selectedDate) {

                button.classList.add("selected");

            }


            /* DAY NUMBER */

            const number =
                document.createElement("span");

            number.textContent = day;

            button.appendChild(number);


            /* STATUS INDICATORS */

            const indicators =
                document.createElement("div");

            indicators.className =
                "schedule-day-indicators";

            statuses.forEach(status => {

                const dot =
                    document.createElement("span");

                dot.className =
                    `schedule-dot ${status}`;

                dot.title = statusLabels[status];

                indicators.appendChild(dot);

            });

            button.appendChild(indicators);


            /* SELECT DATE */

            button.addEventListener("click", () => {

                selectedDate = dateKey;

                renderAll();

                calendarDays
                    .querySelector(
                        `[data-date="${dateKey}"]`
                    )
                    ?.focus();

            });

            calendarDays.appendChild(button);

        }

    }

    /* =====================================
   CALENDAR VIEW CONTROLLER
===================================== */

function renderCalendar() {

    calendarDays.dataset.view = calendarView;

    calendarWeekdays.hidden =
        calendarView !== "month";

    calendarViewButtons.forEach(button => {

        const active =
            button.dataset.view === calendarView;

        button.classList.toggle("active", active);

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

    });

    $("schedulePrevMonth").setAttribute(
        "aria-label",
        `Previous ${calendarView}`
    );

    $("scheduleNextMonth").setAttribute(
        "aria-label",
        `Next ${calendarView}`
    );

    if (calendarView === "day") {

        renderDayCalendar();

    } else if (calendarView === "week") {

        renderWeekCalendar();

    } else {

        renderMonthCalendar();

    }

}


/* =====================================
   CREATE CALENDAR SCHEDULE ITEM
===================================== */

function createCalendarSchedule(schedule) {

    const button = document.createElement("button");

    button.type = "button";

    button.className =
        `calendar-slot ${schedule.status}`;

    const time = document.createElement("strong");

    time.className = "calendar-slot-time";

    time.textContent = formatTimeRange(
        schedule.start,
        schedule.end
    );

    const instructor =
        document.createElement("span");

    instructor.className =
        "calendar-slot-instructor";

    instructor.textContent =
        schedule.instructor;

    const status =
        document.createElement("span");

    status.className = "calendar-slot-status";

    status.textContent =
    statusLabels[schedule.status] || "Unknown";

    button.append(
        time,
        instructor,
        status
    );

    button.addEventListener("click", () => {

        openScheduleDetails(schedule);

    });

    return button;

}


/* =====================================
   CREATE EMPTY CALENDAR MESSAGE
===================================== */

function createCalendarEmptyMessage() {

    const message =
        document.createElement("p");

    message.className =
        "calendar-empty-message";

    message.textContent =
        "No matching schedules.";

    return message;

}


/* =====================================
   DAY CALENDAR
===================================== */

function renderDayCalendar() {

    calendarDays.replaceChildren();

    setText(
        "scheduleMonthYear",
        formatDate(selectedDate)
    );

    const schedules =
        getFilteredSchedules(selectedDate);

    if (!schedules.length) {

        calendarDays.appendChild(
            createCalendarEmptyMessage()
        );

        return;

    }

    schedules.forEach(schedule => {

        calendarDays.appendChild(
            createCalendarSchedule(schedule)
        );

    });

}


/* =====================================
   WEEK CALENDAR
===================================== */

function renderWeekCalendar() {

    calendarDays.replaceChildren();

    const start = parseDate(selectedDate);

    start.setDate(
        start.getDate() - start.getDay()
    );

    const end = new Date(start);

    end.setDate(start.getDate() + 6);

    setText(
        "scheduleMonthYear",
        `${formatDate(getDateKey(start))} – ${
            formatDate(getDateKey(end))
        }`
    );

    for (let index = 0; index < 7; index++) {

        const date = new Date(start);

        date.setDate(
            start.getDate() + index
        );

        const dateKey = getDateKey(date);

        const schedules =
            getFilteredSchedules(dateKey);

        const column =
            document.createElement("div");

        column.className = "calendar-week-column";

        const heading =
            document.createElement("button");

        heading.type = "button";

        heading.className =
            "calendar-week-heading";

        heading.dataset.date = dateKey;

        heading.textContent =
            date.toLocaleDateString("en-US", {

                weekday: "short",
                month: "short",
                day: "numeric"

            });

        const selected =
            dateKey === selectedDate;

        heading.classList.toggle(
            "selected",
            selected
        );

        heading.setAttribute(
            "aria-pressed",
            String(selected)
        );

        heading.addEventListener("click", () => {

            selectedDate = dateKey;

            calendarDate = new Date(
                date.getFullYear(),
                date.getMonth(),
                1
            );

            renderAll();

            calendarDays.querySelector(
                `[data-date="${dateKey}"]`
            )?.focus();

        });

        column.appendChild(heading);

        if (!schedules.length) {

            column.appendChild(
                createCalendarEmptyMessage()
            );

        } else {

            schedules.forEach(schedule => {

                column.appendChild(
                    createCalendarSchedule(schedule)
                );

            });

        }

        calendarDays.appendChild(column);

    }

}


    /* =====================================
       DAILY OVERVIEW COUNTS

       Counts follow the selected instructor.
       Status filter affects the table/calendar.
    ===================================== */

function updateDailyOverview() {

    const schedules =
        getFilteredSchedules(selectedDate, false);

    function countStatus(status) {

        return schedules.filter(
            item => item.status === status
        ).length;

    }

    setText(
        "dailyOverviewDate",
        formatDate(selectedDate)
    );

    setText(
        "availableSlotCount",
        countStatus("available")
    );

    setText(
        "confirmedScheduleCount",
        countStatus("confirmed")
    );

    setText(
        "urgentScheduleCount",
        countStatus("urgent")
    );

    setText(
        "blockedSlotCount",
        countStatus("unavailable")
    );

    setText(
        "completedScheduleCount",
        countStatus("completed")
    );

}


    /* =====================================
       CREATE INSTRUCTOR TABLE CELL
    ===================================== */
function createInstructorCell(instructor) {

    const cell = document.createElement("td");

    cell.className = "instructor-name-cell";

    cell.textContent = instructor;

    return cell;

}


    /* =====================================
       RENDER SCHEDULE TABLE
    ===================================== */

    function renderScheduleTable() {

        scheduleTableBody.replaceChildren();

        const schedules =
            getFilteredSchedules(selectedDate);

        setText(
            "selectedScheduleDate",
            formatDate(selectedDate)
        );

        schedules.forEach(schedule => {

            const row = document.createElement("tr");

            row.className =
                `appointment-row ${schedule.status}-row`;

            const statusCell =
                document.createElement("td");

            const badge =
                document.createElement("span");

            badge.className =
                `status-badge ${schedule.status}`;

            badge.textContent =
                statusLabels[schedule.status];

            statusCell.appendChild(badge);

            const actionCell =
                document.createElement("td");

            actionCell.appendChild(

                createActionButton(

                    "eye",

                    "View Schedule Details",

                    "table-action",

                    () => openScheduleDetails(schedule)

                )

            );

            row.append(

                createInstructorCell(
                    schedule.instructor
                ),

                createCell(
                    formatTimeRange(
                        schedule.start,
                        schedule.end
                    )
                ),

                createCell(schedule.course),

                statusCell,

                actionCell

            );

            scheduleTableBody.appendChild(row);

        });

        $("scheduleEmptyState").hidden =
            schedules.length !== 0;

    }


    /* =====================================
       VIEW SCHEDULE DETAILS
    ===================================== */

function openScheduleDetails(schedule) {

    /* SCHEDULE REFERENCE */

    setText(
        "scheduleDetailReference",
        schedule.reference || "—"
    );


    /* INSTRUCTOR */

    setText(
        "scheduleDetailInstructor",
        schedule.instructor || "Not Assigned"
    );


    /* SCHEDULE DATE */

    setText(
        "scheduleDetailDate",
        formatDate(schedule.date)
    );


    /* TIME SLOT */

    setText(
        "scheduleDetailTime",
        formatTimeRange(
            schedule.start,
            schedule.end
        )
    );


    /* STUDENT */

    setText(
        "scheduleDetailStudent",
        schedule.student || "Not Assigned"
    );


    /* TRAINING COURSE */

    setText(
        "scheduleDetailCourse",
        schedule.course || "Not Assigned"
    );


    /* SCHEDULE STATUS */

    setText(
        "scheduleDetailStatus",
        statusLabels[schedule.status] || "Unknown"
    );


    /* APPOINTMENT REFERENCE */

    setText(
        "scheduleDetailAppointment",
        schedule.appointment || "—"
    );


    /* APPLY STATUS COLOR */

    $("scheduleDetailSummary").dataset.status =
        schedule.status;


    /* OPEN MODAL */

    scheduleDetailsModal.showModal();

}

    $("closeScheduleDetails").addEventListener(
        "click",
        () => scheduleDetailsModal.close()
    );

    $("scheduleDetailsDone").addEventListener(
        "click",
        () => scheduleDetailsModal.close()
    );

    /* CLOSE SCHEDULE DETAILS WHEN CLICKING OUTSIDE */

scheduleDetailsModal.addEventListener(
    "click",
    event => {

        if (
            event.target !== scheduleDetailsModal
        ) {
            return;
        }

        const rect =
            scheduleDetailsModal.getBoundingClientRect();

        const outside =
            event.clientX < rect.left
            ||
            event.clientX > rect.right
            ||
            event.clientY < rect.top
            ||
            event.clientY > rect.bottom;

        if (outside) {

            scheduleDetailsModal.close();

        }

    }
);


    /* =====================================
       AVAILABILITY FORM MESSAGES
    ===================================== */

    function showFormMessage(message, type) {

        formMessage.textContent = message;

        formMessage.className =
            `schedule-form-message ${type}`;

        formMessage.hidden = false;

    }

    function clearFormMessage() {

        formMessage.textContent = "";

        formMessage.hidden = true;

        formMessage.className =
            "schedule-form-message";

    }


    /* =====================================
       SHOW / HIDE WORKING HOURS
    ===================================== */

    function updateWorkingHoursFields() {

        const requiresHours =

            adjustmentType.value === "custom-hours"

            ||

            adjustmentType.value === "additional-day";

        workingHoursFields.hidden = !requiresHours;

        adjustStartTime.disabled = !requiresHours;

        adjustEndTime.disabled = !requiresHours;

        adjustStartTime.required = requiresHours;

        adjustEndTime.required = requiresHours;

        clearFormMessage();

    }

    adjustmentType.addEventListener(

        "change",

        updateWorkingHoursFields

    );


    /* =====================================
       OPEN ADJUST AVAILABILITY MODAL
    ===================================== */

    function openAvailabilityModal(adjustment = null) {

        availabilityForm.reset();

        clearFormMessage();

        editingAdjustmentId = null;

        adjustDate.min = today;

        adjustStartTime.value = "08:00";

        adjustEndTime.value = "17:00";

        if (adjustment) {

            editingAdjustmentId = adjustment.id;

            setText(
                "availabilityModalTitle",
                "Edit Availability Adjustment"
            );

            adjustInstructor.value =
                adjustment.instructor;

            adjustDate.value =
                adjustment.date;

            adjustmentType.value =
                adjustment.type;

            adjustStartTime.value =
                adjustment.start || "08:00";

            adjustEndTime.value =
                adjustment.end || "17:00";

            adjustReason.value =
                adjustment.reason;

        } else {

            setText(
                "availabilityModalTitle",
                "Adjust Availability"
            );

            adjustDate.value =

                selectedDate < today

                    ? today

                    : selectedDate;

            if (appliedFilters.instructor !== "all") {

    adjustInstructor.value =
        appliedFilters.instructor;

}

        }

        updateWorkingHoursFields();

        $("saveAvailabilityBtn").disabled = false;

        availabilityModal.showModal();

    }

    $("closeAvailabilityModal").addEventListener(
        "click",
        () => availabilityModal.close()
    );

    $("closeAvailabilityForm").addEventListener(
        "click",
        () => availabilityModal.close()
    );


    /* =====================================
       CHECK PROTECTED SCHEDULE CONFLICTS

       Availability adjustments cannot remove
       existing booked or reserved schedules.
    ===================================== */

    function findAvailabilityConflict(
        instructor,
        dateKey,
        available,
        start,
        end
    ) {

        const protectedSchedules =
            bookedSchedules.filter(item =>

                item.instructor === instructor &&

                item.date === dateKey &&

                (
                    item.status === "confirmed" ||

                    item.status === "urgent" ||

                    item.status === "completed"
                )

            );

        return protectedSchedules.find(schedule => {

            if (!available) {

                return true;

            }

            return (

                timeToMinutes(schedule.start) <
                timeToMinutes(start)

                ||

                timeToMinutes(schedule.end) >
                timeToMinutes(end)

            );

        });

    }


    /* =====================================
       SAVE AVAILABILITY ADJUSTMENT
    ===================================== */

    availabilityForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            clearFormMessage();

            const instructor =
                adjustInstructor.value;

            const date =
                adjustDate.value;

            const type =
                adjustmentType.value;

            const start =
                adjustStartTime.value;

            const end =
                adjustEndTime.value;

            const reason =
                adjustReason.value.trim();


            /* REQUIRED FIELD VALIDATION */

            if (
                !instructors.includes(instructor) ||
                !date ||
                !Object.hasOwn(adjustmentLabels, type) ||
                !reason
            ) {

                showFormMessage(

                    "Please complete all required fields.",

                    "error"

                );

                return;

            }


            /* PAST DATE VALIDATION */

            if (date < today) {

                showFormMessage(

                    "You cannot adjust availability for a past date.",

                    "error"

                );

                return;

            }


            /* WORKING DAY VALIDATION */

            if (
                type === "additional-day" &&
                isWeekday(date)
            ) {

                showFormMessage(

                    "Additional Working Day is intended for Saturday or Sunday. Use Custom Working Hours for weekdays.",

                    "error"

                );

                return;

            }

            if (
                type === "custom-hours" &&
                !isWeekday(date)
            ) {

                showFormMessage(

                    "Use Additional Working Day to set weekend availability.",

                    "error"

                );

                return;

            }


            /* WORKING HOURS VALIDATION */

            if (type !== "unavailable") {

                if (
                    !start ||
                    !end ||
                    timeToMinutes(start) >=
                    timeToMinutes(end)
                ) {

                    showFormMessage(

                        "End time must be later than start time.",

                        "error"

                    );

                    return;

                }

                if (
                    timeToMinutes(end) -
                    timeToMinutes(start) < 120
                ) {

                    showFormMessage(

                        "Working hours must allow at least one two-hour sample lesson.",

                        "error"

                    );

                    return;

                }

            }


            /* PREVENT DUPLICATE ADJUSTMENTS */

            const duplicate =
                availabilityAdjustments.some(item =>

                    item.instructor === instructor &&

                    item.date === date &&

                    item.id !== editingAdjustmentId

                );

            if (duplicate) {

                showFormMessage(

                    "An adjustment already exists for this instructor and date. Edit the existing adjustment instead.",

                    "error"

                );

                return;

            }


            /* PROTECT EXISTING SCHEDULES */

            const conflict =
                findAvailabilityConflict(

                    instructor,

                    date,

                    type !== "unavailable",

                    start,

                    end

                );

            if (conflict) {

                showFormMessage(

                    `Adjustment cannot be saved. It conflicts with ${conflict.appointment} (${formatTimeRange(conflict.start, conflict.end)}). Existing schedules must remain protected.`,

                    "error"

                );

                return;

            }


            /* PROTECT OLD DATE WHEN EDITING */

            const previous =
                availabilityAdjustments.find(

                    item => item.id === editingAdjustmentId

                );

            if (
                previous &&
                (
                    previous.date !== date ||
                    previous.instructor !== instructor
                )
            ) {

                const restored = getAvailability(

                    previous.instructor,

                    previous.date,

                    previous.id

                );

                const oldConflict =
                    findAvailabilityConflict(

                        previous.instructor,

                        previous.date,

                        restored.available,

                        restored.start,

                        restored.end

                    );

                if (oldConflict) {

                    showFormMessage(

                        "Moving this adjustment would affect an existing schedule on its original date.",

                        "error"

                    );

                    return;

                }

            }


            /* CREATE ADJUSTMENT RECORD */

            const adjustment = {

                id:

                    editingAdjustmentId ||

                    `ADJ-${adjustmentCounter++}`,

                instructor: instructor,

                date: date,

                type: type,

                start:

                    type === "unavailable"

                        ? null

                        : start,

                end:

                    type === "unavailable"

                        ? null

                        : end,

                reason: reason

            };


            /* UPDATE OR ADD RECORD */

            if (editingAdjustmentId) {

                availabilityAdjustments =
                    availabilityAdjustments.map(item =>

                        item.id === editingAdjustmentId

                            ? adjustment

                            : item

                    );

            } else {

                availabilityAdjustments.push(adjustment);

            }


            /* UPDATE SELECTED DATE */

            selectedDate = date;

            const parsedDate = parseDate(date);

            calendarDate = new Date(

                parsedDate.getFullYear(),

                parsedDate.getMonth(),

                1

            );

appliedFilters = {

    search: "",

    instructor: instructor,

    status: "all",

    course: "all"

};

            availabilityModal.close();

            editingAdjustmentId = null;

            renderAll();

            alert(

                "Sample availability adjustment saved. Changes apply only to this page session."

            );

        }
    );


    /* =====================================
       REMOVE AVAILABILITY ADJUSTMENT
    ===================================== */

    function removeAdjustment(adjustment) {

        if (adjustment.date < today) {

            alert("Past availability records cannot be removed.");

            return;

        }

        const restoredAvailability =
            getAvailability(

                adjustment.instructor,

                adjustment.date,

                adjustment.id

            );

        const conflict =
            findAvailabilityConflict(

                adjustment.instructor,

                adjustment.date,

                restoredAvailability.available,

                restoredAvailability.start,

                restoredAvailability.end

            );

        if (conflict) {

            alert(

                "This adjustment cannot be removed because restoring the default availability would affect an existing schedule."

            );

            return;

        }

        const confirmed = window.confirm(

            `Remove the availability adjustment for ${adjustment.instructor} on ${formatDate(adjustment.date)}? This will restore the default availability. No appointment will be canceled.`

        );

        if (!confirmed) return;

        availabilityAdjustments =
            availabilityAdjustments.filter(

                item => item.id !== adjustment.id

            );

        renderAll();

    }


    /* =====================================
       RENDER AVAILABILITY ADJUSTMENTS
    ===================================== */

    function renderAdjustments() {

        adjustmentsTableBody.replaceChildren();

const records =
    availabilityAdjustments.filter(item =>

        appliedFilters.instructor === "all" ||

        item.instructor === appliedFilters.instructor

    ).sort(

        (a, b) => a.date.localeCompare(b.date)

    );

        records.forEach(adjustment => {

            const row = document.createElement("tr");

            const typeCell =
                document.createElement("td");

            const badge =
                document.createElement("span");

            badge.className =
                `adjustment-badge ${adjustment.type}`;

            badge.textContent =
                adjustmentLabels[adjustment.type];

            typeCell.appendChild(badge);


            /* EDIT AND REMOVE BUTTONS */

            const actionCell =
                document.createElement("td");

            const actions =
                document.createElement("div");

            actions.className = "adjustment-actions";

            const editButton = createActionButton(

                "pencil",

                "Edit Availability Adjustment",

                "adjustment-action",

                () => {

    manageAdjustmentsModal.close();

    openAvailabilityModal(adjustment);

}

            );

            const removeButton = createActionButton(

                "trash-2",

                "Remove Availability Adjustment",

                "adjustment-action remove",

                () => removeAdjustment(adjustment)

            );

            editButton.disabled =
                adjustment.date < today;

            removeButton.disabled =
                adjustment.date < today;

            actions.append(editButton, removeButton);

            actionCell.appendChild(actions);

            row.append(

                createCell(adjustment.instructor),

                createCell(formatDate(adjustment.date)),

                typeCell,

                createCell(

                    adjustment.type === "unavailable"

                        ? "Unavailable"

                        : formatTimeRange(
                            adjustment.start,
                            adjustment.end
                        )

                ),

                createCell(adjustment.reason),

                actionCell

            );

            adjustmentsTableBody.appendChild(row);

        });

        $("adjustmentsEmptyState").hidden =
            records.length !== 0;

    }


/* =====================================
   CALENDAR NAVIGATION
===================================== */

function changeCalendarPeriod(offset) {

    let date = parseDate(selectedDate);

    if (calendarView === "day") {

        date.setDate(
            date.getDate() + offset
        );

    } else if (calendarView === "week") {

        date.setDate(
            date.getDate() + (offset * 7)
        );

    } else {

        date = new Date(
            date.getFullYear(),
            date.getMonth() + offset,
            1
        );

    }

    selectedDate = getDateKey(date);

    calendarDate = new Date(
        date.getFullYear(),
        date.getMonth(),
        1
    );

    renderAll();

}


/* PREVIOUS PERIOD */

$("schedulePrevMonth").addEventListener(
    "click",
    () => changeCalendarPeriod(-1)
);


/* NEXT PERIOD */

$("scheduleNextMonth").addEventListener(
    "click",
    () => changeCalendarPeriod(1)
);


/* TODAY BUTTON */

$("scheduleTodayBtn").addEventListener(
    "click",
    () => {

        const current = new Date();

        selectedDate = getDateKey(current);

        calendarDate = new Date(
            current.getFullYear(),
            current.getMonth(),
            1
        );

        renderAll();

    }
);


/* =====================================
   CALENDAR VIEW BUTTONS
===================================== */

calendarViewButtons.forEach(button => {

    button.disabled = false;

    button.addEventListener("click", () => {

        const view = button.dataset.view;

        if (
            !["day", "week", "month"].includes(view)
        ) {
            return;
        }

        calendarView = view;

        const date = parseDate(selectedDate);

        calendarDate = new Date(
            date.getFullYear(),
            date.getMonth(),
            1
        );

        renderAll();

    });

});

/* =====================================
   SEARCH AND FILTER MODAL EVENTS
===================================== */

function updateFilterButton() {

    const hasFilters =

        appliedFilters.search !== "" ||

        appliedFilters.instructor !== "all" ||

        appliedFilters.status !== "all" ||

        appliedFilters.course !== "all";

    openFilterButton.classList.toggle(
        "has-filters",
        hasFilters
    );

}


/* OPEN FILTER MODAL */

openFilterButton.addEventListener("click", () => {

    scheduleSearch.value =
        appliedFilters.search;

    instructorFilter.value =
        appliedFilters.instructor;

    statusFilter.value =
        appliedFilters.status;

    scheduleCourseFilter.value =
        appliedFilters.course;

    scheduleDateFilter.value =
        selectedDate;

    scheduleFilterModal.showModal();

});


/* CLOSE FILTER MODAL */

$("closeScheduleFilters").addEventListener(
    "click",
    () => scheduleFilterModal.close()
);


/* RESET FILTER FIELDS */

$("resetScheduleFilters").addEventListener(
    "click",
    () => {

        scheduleSearch.value = "";

        instructorFilter.value = "all";

        statusFilter.value = "all";

        scheduleCourseFilter.value = "all";

        scheduleDateFilter.value = selectedDate;

    }
);


/* APPLY FILTERS */

$("scheduleFilterForm").addEventListener(
    "submit",
    event => {

        event.preventDefault();

        appliedFilters = {

            search:
                scheduleSearch.value.trim().toLowerCase(),

            instructor:
                instructorFilter.value,

            status:
                statusFilter.value,

            course:
                scheduleCourseFilter.value

        };

        if (scheduleDateFilter.value) {

            selectedDate =
                scheduleDateFilter.value;

            const date =
                parseDate(selectedDate);

            calendarDate = new Date(
                date.getFullYear(),
                date.getMonth(),
                1
            );

        }

        scheduleFilterModal.close();

        renderAll();

    }
);


/* CLOSE WHEN CLICKING OUTSIDE */

scheduleFilterModal.addEventListener(
    "click",
    event => {

        if (event.target !== scheduleFilterModal) {
            return;
        }

        const rect =
            scheduleFilterModal.getBoundingClientRect();

        const outside =

            event.clientX < rect.left ||

            event.clientX > rect.right ||

            event.clientY < rect.top ||

            event.clientY > rect.bottom;

        if (outside) {

            scheduleFilterModal.close();

        }

    }
);

    /* =====================================
   MANAGE AVAILABILITY ADJUSTMENTS
===================================== */

const manageAdjustmentsModal =
    $("manageAdjustmentsModal");


/* OPEN MODAL */

$("manageAdjustmentsBtn").addEventListener(
    "click",
    () => {

        renderAdjustments();

        initializeIcons();

        manageAdjustmentsModal.showModal();

    }
);


/* CLOSE MODAL */

$("closeAdjustmentsModal").addEventListener(
    "click",
    () => {

        manageAdjustmentsModal.close();

    }
);


/* CLOSE WHEN CLICKING OUTSIDE */

manageAdjustmentsModal.addEventListener(
    "click",
    event => {

        if (
            event.target !== manageAdjustmentsModal
        ) {
            return;
        }

        const rect =
            manageAdjustmentsModal.getBoundingClientRect();

        const outside =
            event.clientX < rect.left
            ||
            event.clientX > rect.right
            ||
            event.clientY < rect.top
            ||
            event.clientY > rect.bottom;

        if (outside) {

            manageAdjustmentsModal.close();

        }

    }
);

    /* =====================================
       RENDER ALL COMPONENTS
    ===================================== */

function renderAll() {

    renderCalendar();

    updateDailyOverview();

    renderScheduleTable();

    renderAdjustments();

    updateFilterButton();

    initializeIcons();

}


    /* =====================================
       ENABLE INTERFACE CONTROLS
    ===================================== */

const enabledControls = [
    "resetScheduleFilters",
    "scheduleInstructorFilter",
    "scheduleStatusFilter",
    "scheduleTodayBtn",
    "schedulePrevMonth",
    "scheduleNextMonth",
    "saveAvailabilityBtn"
];

    enabledControls.forEach(id => {

        const element = $(id);

        if (element) {

            element.disabled = false;

        }

    });


    /* =====================================
       INITIALIZE SCHEDULE MANAGEMENT
    ===================================== */

    setText(

        "currentDate",

        new Date().toLocaleDateString(
            "en-US",
            {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric"
            }
        )

    );

    renderAll();

});
