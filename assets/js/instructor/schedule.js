
/* =========================================
   NEXSLOT - INSTRUCTOR MY SCHEDULE
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    const calendarDays = $("instructorScheduleCalendarDays");

    if (!calendarDays || !window.NexSlotInstructor) return;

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

    const defaultAvailability = instructor.availability;

    const adjustments = [];

    let adjustmentCounter = 1;

    let selectedDate = localDate();

    let calendarMonth = new Date();

    calendarMonth.setDate(1);

    const statusLabels = {
        available: "Available",
        confirmed: "Confirmed",
        urgent: "Urgent",
        completed: "Completed",
        unavailable: "Unavailable"
    };

    const adjustmentLabels = {
        "custom-hours": "Modified Working Hours",
        "additional-day": "Additional Working Day",
        unavailable: "Unavailable for the Entire Day"
    };

    /* =====================================
       ELEMENT REFERENCES
    ===================================== */

    const scheduleBody = $("instructorScheduleTableBody");
    const adjustmentsBody = $("instructorAdjustmentsBody");

    const statusFilter = $("instructorScheduleStatusFilter");

    const availabilityModal = $("instructorAvailabilityModal");
    const availabilityForm = $("instructorAvailabilityForm");

    const adjustmentId = $("editInstructorAdjustmentId");
    const adjustmentDate = $("instructorAdjustmentDate");
    const adjustmentType = $("instructorAdjustmentType");
    const adjustmentStart = $("instructorAdjustmentStart");
    const adjustmentEnd = $("instructorAdjustmentEnd");
    const adjustmentReason = $("instructorAdjustmentReason");

    const hoursFields = $("instructorAdjustmentHours");
    const formMessage = $("instructorAvailabilityMessage");

    const detailsModal = $("instructorScheduleDetailsModal");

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

    function toMinutes(time) {

        const [hours, minutes] = time.split(":").map(Number);

        return hours * 60 + minutes;

    }

    function toTime(minutes) {

        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;

        return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;

    }

    function overlaps(startA, endA, startB, endB) {

        return startA < endB && endA > startB;

    }

    function isDefaultWorkingDay(date) {

        const day = new Date(`${date}T00:00:00`).getDay();

        return defaultAvailability.workingDays.includes(day);

    }

    function isFutureSlot(date, startTime) {

        return new Date(
            `${date}T${startTime}:00`
        ) > new Date();

    }

    /* =====================================
       DEFAULT AVAILABILITY DISPLAY
    ===================================== */

    function displayDefaultAvailability() {

        const dayNames = [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
        ];

        const workingDays = defaultAvailability.workingDays
            .map(day => dayNames[day]);

        const daysOff = dayNames.filter(
            (_, index) =>
                !defaultAvailability.workingDays.includes(index)
        );

        setText(
            "defaultWorkingDays",
            workingDays.join(", ")
        );

        setText(
            "defaultWorkingHours",
            timeRange(
                defaultAvailability.startTime,
                defaultAvailability.endTime
            )
        );

        setText(
            "defaultLessonDuration",
            `${defaultAvailability.lessonDuration / 60} Hours`
        );

        setText(
            "defaultDaysOff",
            daysOff.join(", ")
        );

    }

    /* =====================================
       GET DEFAULT AVAILABILITY
    ===================================== */

    function getDefaultAvailability(date) {

        return {

            available: isDefaultWorkingDay(date),

            startTime: defaultAvailability.startTime,

            endTime: defaultAvailability.endTime,

            adjusted: false,

            reason: ""

        };

    }

    /* =====================================
       GET EFFECTIVE AVAILABILITY
    ===================================== */

    function getAvailability(date) {

        const adjustment = adjustments.find(
            item => item.date === date
        );

        if (!adjustment) {

            return getDefaultAvailability(date);

        }

        return {

            available: adjustment.type !== "unavailable",

            startTime: adjustment.startTime,

            endTime: adjustment.endTime,

            adjusted: true,

            reason: adjustment.reason

        };

    }

    /* =====================================
       GET ASSIGNED DAILY APPOINTMENTS
    ===================================== */

    function getDailyAppointments(date) {

        return getAssignedAppointments().filter(
            appointment =>

                appointment.date === date &&

                ["confirmed", "completed", "urgent"]
                    .includes(appointment.status)

        );

    }

    /* =====================================
       GENERATE AVAILABLE TIME SLOTS

       Default sample lunch break:
       12:00 PM - 1:00 PM
    ===================================== */

    function generateAvailableSlots(date) {

        const availability = getAvailability(date);

        if (!availability.available) return [];

        const booked = getDailyAppointments(date);

        const start = toMinutes(availability.startTime);

        const end = toMinutes(availability.endTime);

        const duration = defaultAvailability.lessonDuration;

        const lunchStart = 12 * 60;

        const lunchEnd = 13 * 60;

        const slots = [];

        let current = start;

        while (current + duration <= end) {

            const slotEnd = current + duration;

            /* SKIP LUNCH BREAK */

            if (
                overlaps(
                    current,
                    slotEnd,
                    lunchStart,
                    lunchEnd
                )
            ) {

                current = lunchEnd;

                continue;

            }

            /* CHECK APPOINTMENT CONFLICT */

            const conflict = booked.find(appointment =>

                overlaps(

                    current,

                    slotEnd,

                    toMinutes(appointment.startTime),

                    toMinutes(appointment.endTime)

                )

            );

            if (conflict) {

                current = toMinutes(conflict.endTime);

                continue;

            }

            const startTime = toTime(current);

            const endTime = toTime(slotEnd);

            /* DO NOT OFFER PAST TIME SLOTS */

            if (isFutureSlot(date, startTime)) {

                slots.push({

                    id: `SLOT-${date}-${startTime}`,

                    date,

                    startTime,

                    endTime,

                    status: "available",

                    studentId: null,

                    course: "Not assigned",

                    remarks: "Available time slot in the schedule preview."

                });

            }

            current += duration;

        }

        return slots;

    }

    /* =====================================
       GET COMPLETE DAILY SCHEDULE
    ===================================== */

    function getDailySchedule(date) {

        const availability = getAvailability(date);

        const appointments = getDailyAppointments(date);

        const availableSlots = generateAvailableSlots(date);

        const records = [
            ...appointments,
            ...availableSlots
        ];

        /* UNAVAILABLE DAY */

        if (!availability.available) {

            records.push({

                id: "Not applicable",

                date,

                startTime: null,

                endTime: null,

                status: "unavailable",

                studentId: null,

                course: "Not applicable",

                remarks: availability.reason ||
                    "Regular non-working day."

            });

        }

        return records.sort((a, b) =>

            (a.startTime || "").localeCompare(
                b.startTime || ""
            )

        );

    }

    /* =====================================
       CALENDAR STATUS
    ===================================== */

    function getCalendarStatuses(date) {

        const records = getDailySchedule(date);

        const statuses = new Set(
            records.map(record => record.status)
        );

        return [

            "urgent",
            "confirmed",
            "completed",
            "available",
            "unavailable"

        ].filter(status => statuses.has(status));

    }

    /* =====================================
       RENDER MONTHLY CALENDAR
    ===================================== */

    function renderCalendar() {

        const year = calendarMonth.getFullYear();

        const month = calendarMonth.getMonth();

        const firstDay = new Date(year, month, 1).getDay();

        const totalDays = new Date(
            year,
            month + 1,
            0
        ).getDate();

        setText(

            "instructorScheduleMonthYear",

            calendarMonth.toLocaleDateString("en-PH", {

                month: "long",

                year: "numeric"

            })

        );

        calendarDays.replaceChildren();

        /* EMPTY CELLS BEFORE FIRST DAY */

        for (let i = 0; i < firstDay; i++) {

            calendarDays.appendChild(

                createElement(
                    "div",
                    "instructor-calendar-day empty"
                )

            );

        }

        /* GENERATE MONTH DAYS */

        for (let day = 1; day <= totalDays; day++) {

            const date = localDate(
                new Date(year, month, day)
            );

            const statuses = getCalendarStatuses(date);

            const button = createElement(
                "button",
                "instructor-calendar-day"
            );

            button.type = "button";

            button.dataset.date = date;

            if (statuses.length) {

                button.classList.add(statuses[0]);

            }

            if (date === localDate()) {

                button.classList.add("today");

            }

            if (date === selectedDate) {

                button.classList.add("selected");

            }

            button.setAttribute(
                "aria-pressed",
                String(date === selectedDate)
            );

            button.setAttribute(

                "aria-label",

                `${formatDate(date)}. ${
                    statuses.map(status => statusLabels[status])
                        .join(", ") || "No schedule"
                }`

            );

            button.appendChild(

                createElement(
                    "span",
                    "",
                    day
                )

            );

            const dots = createElement(
                "div",
                "calendar-day-dots"
            );

            statuses.forEach(status => {

                dots.appendChild(

                    createElement(
                        "span",
                        `calendar-day-dot ${status}`
                    )

                );

            });

            button.appendChild(dots);

            button.addEventListener("click", function () {

                selectedDate = date;

                renderCalendar();

                renderDailySchedule();

                calendarDays.querySelector(
                    `[data-date="${date}"]`
                )?.focus();

            });

            calendarDays.appendChild(button);

        }

    }

    /* =====================================
       DAILY OVERVIEW COUNTERS
    ===================================== */

    function updateDailyOverview(records) {

        const availability = getAvailability(selectedDate);

        setText(
            "instructorDailyOverviewDate",
            formatDate(selectedDate)
        );

        setText(

            "selectedWorkingHours",

            availability.available

                ? timeRange(
                    availability.startTime,
                    availability.endTime
                )

                : "Not available"

        );

        const badge = $("selectedAvailabilityStatus");

        badge.className =

            `daily-availability-badge ${
                availability.available
                    ? "available"
                    : "unavailable"
            }`;

        badge.textContent = availability.available

            ? (
                availability.adjusted
                    ? "Adjusted Availability"
                    : "Regular Working Day"
            )

            : "Unavailable";

        const counters = {

            available: "instructorAvailableCount",

            confirmed: "instructorScheduleConfirmedCount",

            urgent: "instructorUrgentCount",

            completed: "instructorScheduleCompletedCount"

        };

        Object.entries(counters).forEach(([status, id]) => {

            setText(

                id,

                records.filter(
                    record => record.status === status
                ).length

            );

        });

    }

    /* =====================================
       SCHEDULE DETAILS MODAL
    ===================================== */

    function openScheduleDetails(record) {

        const student = getStudent(record.studentId);

        setText(

            "scheduleDetailReference",

            record.status === "available"
                ? "Unassigned Slot"
                : record.id

        );

        setText(
            "scheduleDetailInstructor",
            instructor.name
        );

        setText(
            "scheduleDetailStudent",
            student?.name || "Not assigned"
        );

        setText(
            "scheduleDetailCourse",
            record.course
        );

        setText(
            "scheduleDetailDate",
            formatDate(record.date)
        );

        setText(

            "scheduleDetailTime",

            record.startTime && record.endTime

                ? timeRange(
                    record.startTime,
                    record.endTime
                )

                : "Entire Day"

        );

        setText(
            "scheduleDetailStatus",
            statusLabels[record.status]
        );

        setText(
            "scheduleDetailStudentType",
            student?.type || "Not applicable"
        );

        setText(
            "scheduleDetailRemarks",
            record.remarks || "No additional information."
        );

        detailsModal.showModal();

        refreshIcons();

    }

    /* =====================================
       CREATE DAILY SCHEDULE ROW
    ===================================== */

    function createScheduleRow(record) {

        const student = getStudent(record.studentId);

        const row = createElement(
            "tr",
            `${record.status}-row`
        );

        const time = record.startTime && record.endTime

            ? timeRange(
                record.startTime,
                record.endTime
            )

            : "Entire Day";

        row.append(

            createElement("td", "", time),

            createElement(
                "td",
                "",
                record.status === "available" ? "—" : record.id
            ),

            createElement(
                "td",
                "",
                student?.name || "—"
            ),

            createElement(
                "td",
                "",
                record.course
            )

        );

        /* STATUS BADGE */

        const statusColumn = createElement("td");

        statusColumn.appendChild(

            createElement(

                "span",

                `status-badge ${record.status}`,

                statusLabels[record.status]

            )

        );

        row.appendChild(statusColumn);

        /* VIEW DETAILS */

        const actionColumn = createElement("td");

        const viewButton = createElement(
            "button",
            "table-action"
        );

        viewButton.type = "button";

        viewButton.title = "View Details";

        viewButton.setAttribute(
            "aria-label",
            `View schedule details: ${time}`
        );

        viewButton.appendChild(createIcon("eye"));

        viewButton.addEventListener("click", function () {

            openScheduleDetails(record);

        });

        actionColumn.appendChild(viewButton);

        row.appendChild(actionColumn);

        return row;

    }

    /* =====================================
       RENDER DAILY SCHEDULE
    ===================================== */

    function renderDailySchedule() {

        const records = getDailySchedule(selectedDate);

        const filter = statusFilter.value;

        const filtered = records.filter(record =>

            filter === "all" ||
            record.status === filter

        );

        updateDailyOverview(records);

        setText(

            "instructorSelectedScheduleDate",

            new Date(
                `${selectedDate}T00:00:00`
            ).toLocaleDateString("en-PH", {

                weekday: "long",

                month: "long",

                day: "numeric",

                year: "numeric"

            })

        );

        scheduleBody.replaceChildren();

        filtered.forEach(record => {

            scheduleBody.appendChild(
                createScheduleRow(record)
            );

        });

        $("instructorScheduleEmpty").hidden =
            filtered.length !== 0;

        scheduleBody.closest(
            ".instructor-table-wrapper"
        ).hidden = filtered.length === 0;

        setText(

            "instructorScheduleRecordCount",

            `Showing ${filtered.length} of ${records.length} schedule records`

        );

        refreshIcons();

    }

    /* =====================================
       AVAILABILITY FORM MESSAGE
    ===================================== */

    function showFormMessage(message) {

        formMessage.textContent = message;

        formMessage.className =
            "availability-form-message error";

        formMessage.hidden = false;

    }

    function clearFormMessage() {

        formMessage.textContent = "";

        formMessage.hidden = true;

    }

    /* =====================================
       SHOW OR HIDE WORKING HOURS
    ===================================== */

    function updateHoursFields() {

        const showHours = [

            "custom-hours",

            "additional-day"

        ].includes(adjustmentType.value);

        hoursFields.hidden = !showHours;

        adjustmentStart.disabled = !showHours;

        adjustmentEnd.disabled = !showHours;

        adjustmentStart.required = showHours;

        adjustmentEnd.required = showHours;

    }

    /* =====================================
       OPEN AVAILABILITY FORM
    ===================================== */

    function openAvailabilityForm(adjustment = null) {

        availabilityForm.reset();

        clearFormMessage();

        adjustmentDate.min = localDate();

        adjustmentId.value = adjustment?.id || "";

        adjustmentDate.value = adjustment?.date ||

            (
                selectedDate >= localDate()
                    ? selectedDate
                    : localDate()
            );

        adjustmentType.value = adjustment?.type || "";

        adjustmentStart.value = adjustment?.startTime ||
            defaultAvailability.startTime;

        adjustmentEnd.value = adjustment?.endTime ||
            defaultAvailability.endTime;

        adjustmentReason.value = adjustment?.reason || "";

        setText(

            "instructorAvailabilityTitle",

            adjustment
                ? "Edit Availability Adjustment"
                : "Adjust Availability"

        );

        updateHoursFields();

        availabilityModal.showModal();

        refreshIcons();

    }

    /* =====================================
       PROTECT EXISTING APPOINTMENTS
    ===================================== */

    function findAvailabilityConflict(date, availability) {

        const appointments = getDailyAppointments(date);

        return appointments.find(appointment => {

            if (!availability.available) {

                return true;

            }

            return (

                toMinutes(appointment.startTime) <
                    toMinutes(availability.startTime)

                ||

                toMinutes(appointment.endTime) >
                    toMinutes(availability.endTime)

            );

        });

    }

    /* =====================================
       VALIDATE AND SAVE ADJUSTMENT
    ===================================== */

    availabilityForm.addEventListener("submit", function (event) {

        event.preventDefault();

        clearFormMessage();

        const id = adjustmentId.value;

        const date = adjustmentDate.value;

        const type = adjustmentType.value;

        const reason = adjustmentReason.value.trim();

        const startTime = adjustmentStart.value;

        const endTime = adjustmentEnd.value;

        /* REQUIRED FIELDS */

        if (!date || !type || !reason) {

            showFormMessage(
                "Please complete all required fields."
            );

            return;

        }

        /* PAST DATE VALIDATION */

        if (date < localDate()) {

            showFormMessage(
                "Availability cannot be adjusted for a past date."
            );

            return;

        }

        /* VALID ADJUSTMENT TYPE */

        if (!Object.hasOwn(adjustmentLabels, type)) {

            showFormMessage(
                "Please select a valid adjustment type."
            );

            return;

        }

        /* PREVENT DUPLICATE ADJUSTMENTS */

        const duplicate = adjustments.some(item =>

            item.date === date &&
            item.id !== id

        );

        if (duplicate) {

            showFormMessage(
                "An adjustment already exists for this date. Please edit the existing record."
            );

            return;

        }

        /* WORKING DAY VALIDATION */

        if (
            type === "custom-hours" &&
            !isDefaultWorkingDay(date)
        ) {

            showFormMessage(
                "For a regular day off, please select Additional Working Day."
            );

            return;

        }

        if (
            type === "additional-day" &&
            isDefaultWorkingDay(date)
        ) {

            showFormMessage(
                "This is already a regular working day. Select Modify Working Hours instead."
            );

            return;

        }

        /* WORKING HOURS VALIDATION */

        if (type !== "unavailable") {

            if (!startTime || !endTime) {

                showFormMessage(
                    "Please enter the start and end time."
                );

                return;

            }

            if (toMinutes(endTime) <= toMinutes(startTime)) {

                showFormMessage(
                    "End time must be later than start time."
                );

                return;

            }

            const duration =
                toMinutes(endTime) - toMinutes(startTime);

            if (duration < defaultAvailability.lessonDuration) {

                showFormMessage(
                    "Working hours must allow at least one two-hour lesson."
                );

                return;

            }

        }

        /* CHECK APPOINTMENT CONFLICT */

        const proposedAvailability = {

            available: type !== "unavailable",

            startTime,

            endTime

        };

        const conflict = findAvailabilityConflict(
            date,
            proposedAvailability
        );

        if (conflict) {

            showFormMessage(

                `Cannot save this adjustment. It conflicts with appointment ${conflict.id}. Existing appointments must remain protected.`

            );

            return;

        }

        /* PROTECT ORIGINAL DATE WHEN EDITING */

        const existing = adjustments.find(
            item => item.id === id
        );

        if (existing && existing.date !== date) {

            const originalConflict = findAvailabilityConflict(

                existing.date,

                getDefaultAvailability(existing.date)

            );

            if (originalConflict) {

                showFormMessage(
                    "Changing the adjustment date would affect an existing appointment on the original date."
                );

                return;

            }

        }

        /* CREATE ADJUSTMENT RECORD */

        const record = {

            id: id ||

                `ADJ-${String(adjustmentCounter++).padStart(3, "0")}`,

            date,

            type,

            startTime: type === "unavailable"
                ? null
                : startTime,

            endTime: type === "unavailable"
                ? null
                : endTime,

            reason

        };

        /* ADD OR UPDATE RECORD */

        if (existing) {

            Object.assign(existing, record);

        } else {

            adjustments.push(record);

        }

        selectedDate = date;

        calendarMonth = new Date(`${date}T00:00:00`);

        calendarMonth.setDate(1);

        availabilityModal.close();

        renderAll();

    });

    /* =====================================
       REMOVE AVAILABILITY ADJUSTMENT
    ===================================== */

    function removeAdjustment(id) {

        const index = adjustments.findIndex(
            item => item.id === id
        );

        if (index === -1) return;

        const adjustment = adjustments[index];

        if (adjustment.date < localDate()) {

            alert(
                "Past availability records cannot be removed."
            );

            return;

        }

        const conflict = findAvailabilityConflict(

            adjustment.date,

            getDefaultAvailability(adjustment.date)

        );

        if (conflict) {

            alert(

                `Cannot remove this adjustment because restoring the default schedule would affect appointment ${conflict.id}.`

            );

            return;

        }

        const confirmed = window.confirm(

            "Remove this availability adjustment and restore the default working schedule?"

        );

        if (!confirmed) return;

        adjustments.splice(index, 1);

        renderAll();

    }

    /* =====================================
       CREATE ADJUSTMENT ACTION BUTTON
    ===================================== */

    function createAdjustmentButton(
        iconName,
        title,
        className,
        handler
    ) {

        const button = createElement(

            "button",

            `adjustment-action-btn ${className || ""}`

        );

        button.type = "button";

        button.title = title;

        button.setAttribute("aria-label", title);

        button.appendChild(createIcon(iconName));

        button.addEventListener("click", handler);

        return button;

    }

    /* =====================================
       RENDER AVAILABILITY ADJUSTMENTS
    ===================================== */

    function renderAdjustments() {

        adjustmentsBody.replaceChildren();

        const sorted = [...adjustments].sort(

            (a, b) => b.date.localeCompare(a.date)

        );

        sorted.forEach(adjustment => {

            const row = createElement("tr");

            row.appendChild(

                createElement(
                    "td",
                    "",
                    formatDate(adjustment.date)
                )

            );

            /* ADJUSTMENT TYPE */

            const typeColumn = createElement("td");

            typeColumn.appendChild(

                createElement(

                    "span",

                    `adjustment-type-badge ${adjustment.type}`,

                    adjustmentLabels[adjustment.type]

                )

            );

            row.appendChild(typeColumn);

            /* WORKING HOURS AND REASON */

            row.append(

                createElement(

                    "td",

                    "",

                    adjustment.type === "unavailable"

                        ? "Not available"

                        : timeRange(
                            adjustment.startTime,
                            adjustment.endTime
                        )

                ),

                createElement(
                    "td",
                    "",
                    adjustment.reason
                )

            );

            /* ACTION BUTTONS */

            const actionColumn = createElement("td");

            const actions = createElement(
                "div",
                "adjustment-actions"
            );

            const editButton = createAdjustmentButton(

                "pencil",

                "Edit Adjustment",

                "",

                () => openAvailabilityForm(adjustment)

            );

            const removeButton = createAdjustmentButton(

                "trash-2",

                "Remove Adjustment",

                "remove",

                () => removeAdjustment(adjustment.id)

            );

            const pastDate = adjustment.date < localDate();

            editButton.disabled = pastDate;

            removeButton.disabled = pastDate;

            actions.append(editButton, removeButton);

            actionColumn.appendChild(actions);

            row.appendChild(actionColumn);

            adjustmentsBody.appendChild(row);

        });

        $("instructorAdjustmentsEmpty").hidden =
            adjustments.length !== 0;

        adjustmentsBody.closest(
            ".instructor-table-wrapper"
        ).hidden = adjustments.length === 0;

        setText(

            "instructorAdjustmentsCount",

            `${adjustments.length} adjustment records`

        );

        refreshIcons();

    }

    /* =====================================
       RENDER ALL SECTIONS
    ===================================== */

    function renderAll() {

        renderCalendar();

        renderDailySchedule();

        renderAdjustments();

    }

    /* =====================================
       CALENDAR NAVIGATION
    ===================================== */

    $("instructorSchedulePrev").addEventListener(
        "click",
        function () {

            calendarMonth.setMonth(
                calendarMonth.getMonth() - 1
            );

            renderCalendar();

        }
    );

    $("instructorScheduleNext").addEventListener(
        "click",
        function () {

            calendarMonth.setMonth(
                calendarMonth.getMonth() + 1
            );

            renderCalendar();

        }
    );

    $("instructorScheduleToday").addEventListener(
        "click",
        function () {

            selectedDate = localDate();

            calendarMonth = new Date();

            calendarMonth.setDate(1);

            renderAll();

        }
    );

    /* =====================================
       FILTER EVENTS
    ===================================== */

    statusFilter.addEventListener(
        "change",
        renderDailySchedule
    );

    /* =====================================
       AVAILABILITY FORM EVENTS
    ===================================== */

    $("adjustInstructorAvailability").addEventListener(
        "click",
        () => openAvailabilityForm()
    );

    adjustmentType.addEventListener(
        "change",
        function () {

            clearFormMessage();

            updateHoursFields();

        }
    );

    $("closeInstructorAvailability").addEventListener(
        "click",
        () => availabilityModal.close()
    );

    $("closeInstructorAvailabilityForm").addEventListener(
        "click",
        () => availabilityModal.close()
    );

    /* =====================================
       CLOSE DETAILS MODAL
    ===================================== */

    $("closeInstructorScheduleDetails").addEventListener(
        "click",
        () => detailsModal.close()
    );

    $("instructorScheduleDetailsDone").addEventListener(
        "click",
        () => detailsModal.close()
    );

    /* =====================================
       ENABLE CONTROLS
    ===================================== */

    [

        "adjustInstructorAvailability",

        "instructorScheduleToday",

        "instructorSchedulePrev",

        "instructorScheduleNext",

        "instructorScheduleStatusFilter",

        "saveInstructorAvailability"

    ].forEach(id => {

        $(id).disabled = false;

    });

    /* =====================================
       INITIALIZE MODULE
    ===================================== */

    displayDefaultAvailability();

    renderAll();

    /* REFRESH AVAILABLE SLOTS EVERY MINUTE */

    setInterval(function () {

        if (
            !availabilityModal.open &&
            !detailsModal.open &&
            !calendarDays.contains(document.activeElement)
        ) {

            renderCalendar();

            renderDailySchedule();

        }

    }, 60000);

});
