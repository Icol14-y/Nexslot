
/* =========================================
   NEXSLOT - INSTRUCTOR NOTIFICATIONS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    if (!$("notificationList") || !window.NexSlotInstructor) {
        return;
    }

    /* =====================================
       SHARED INSTRUCTOR DATA
    ===================================== */

    const {
        instructor,
        getAssignedAppointments,
        getStudent,
        localDate,
        dateOffset,
        formatDate,
        timeRange
    } = window.NexSlotInstructor;

    const notificationList = $("notificationList");
    const detailsModal = $("notificationDetailsModal");

    const searchInput = $("notificationSearch");
    const categoryFilter = $("notificationCategory");
    const dateFilter = $("notificationDateFilter");

    const tabs = document.querySelectorAll(".notification-tab");

    let selectedFilter = "all";
    let currentPage = 1;
    let activeNotificationId = null;

    const recordsPerPage = 5;

    /* =====================================
       NOTIFICATION CATEGORIES
    ===================================== */

    const categories = {

        confirmation: {
            label: "Confirmation",
            icon: "calendar-check"
        },

        cancellation: {
            label: "Cancellation",
            icon: "calendar-x"
        },

        rescheduling: {
            label: "Rescheduling",
            icon: "calendar-clock"
        },

        vacancy: {
            label: "Urgent Vacancy",
            icon: "bell-ring"
        },

        recovery: {
            label: "Standby Recovery",
            icon: "refresh-cw"
        },

        reminder: {
            label: "Reminder",
            icon: "clock"
        },

        system: {
            label: "System",
            icon: "info"
        }

    };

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

    function sampleTimestamp(date, time = "09:00") {

        const value = new Date(`${date}T${time}:00`);

        const timestamp = Number.isNaN(value.getTime())
            ? Date.now()
            : Math.min(value.getTime(), Date.now());

        return new Date(timestamp).toISOString();

    }

    function formatNotificationDate(timestamp) {

        return new Date(timestamp).toLocaleString(
            "en-PH",
            {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit"
            }
        );

    }

    function getDateGroup(timestamp) {

        const date = localDate(new Date(timestamp));

        if (date === localDate()) {
            return "Today";
        }

        if (date === dateOffset(-1)) {
            return "Yesterday";
        }

        return formatDate(date);

    }

    function getStudentName(appointment) {

        const student = getStudent(
            appointment.studentId
        );

        return student
            ? student.name
            : "Not assigned";

    }

    function getScheduleText(appointment) {

        return `${formatDate(appointment.date)} · ${
            timeRange(
                appointment.startTime,
                appointment.endTime
            )
        }`;

    }

    /* =====================================
       NOTIFICATION RECORDS
    ===================================== */

    const notifications = [];

    let notificationCounter = 0;

    function addNotification(data) {

        notifications.push({

            id: `NTF-INS-${String(
                ++notificationCounter
            ).padStart(3, "0")}`,

            instructor: instructor.name,

            student: "Not applicable",
            reference: "Not applicable",
            priority: "normal",
            read: false,
            information: "No additional information.",
            link: "",

            ...data

        });

    }

    /* =====================================
       GENERATE SAMPLE NOTIFICATIONS
       FROM ASSIGNED APPOINTMENTS
    ===================================== */

    const appointments = getAssignedAppointments();

    const uniqueAppointments = [
        ...new Map(
            appointments.map(item => [item.id, item])
        ).values()
    ];

    uniqueAppointments.forEach(appointment => {

        const studentName = getStudentName(appointment);

        const schedule = getScheduleText(appointment);

        const timestamp = sampleTimestamp(
            appointment.updatedDate || dateOffset(-1)
        );

        /* CONFIRMED APPOINTMENT */

        if (appointment.status === "confirmed") {

            addNotification({

                category: "confirmation",

                title: "Appointment Confirmed",

                description:
                    `${studentName}'s ${appointment.course} ` +
                    `appointment has been confirmed.`,

                student: studentName,

                reference: appointment.id,

                timestamp,

                read: true,

                information:
                    `Assigned schedule: ${schedule}. ` +
                    `Review your assigned appointment records.`,

                link: "my-appointments.html?status=confirmed"

            });

        }

        /* CANCELED APPOINTMENT */

        if (appointment.status === "canceled") {

            addNotification({

                category: "cancellation",

                title: "Appointment Canceled",

                description:
                    `${studentName} has canceled an assigned ` +
                    `${appointment.course} appointment.`,

                student: studentName,

                reference: appointment.id,

                timestamp,

                read: true,

                information:
                    `Original schedule: ${schedule}. ` +
                    `The cancellation is recorded in Appointment History. ` +
                    `The school's No Refund Policy applies.`,

                link: "appointment-history.html?status=canceled"

            });

        }

        /* RESCHEDULED APPOINTMENT */

        if (appointment.status === "rescheduled") {

            const updatedSchedule =
                appointment.newDate &&
                appointment.newStartTime &&
                appointment.newEndTime

                    ? `${formatDate(appointment.newDate)} · ${
                        timeRange(
                            appointment.newStartTime,
                            appointment.newEndTime
                        )
                    }`

                    : "Updated schedule not provided";

            addNotification({

                category: "rescheduling",

                title: "Appointment Rescheduled",

                description:
                    `${studentName}'s appointment schedule ` +
                    `has been updated.`,

                student: studentName,

                reference: appointment.id,

                timestamp,

                read: false,

                information:
                    `Original schedule: ${schedule}. ` +
                    `Updated schedule: ${updatedSchedule}. ` +
                    `Replacement reference: ${
                        appointment.replacementReference ||
                        "Not provided"
                    }.`,

                link: "appointment-history.html?status=rescheduled"

            });

        }

        /* URGENT VACANCY */

        const appointmentStart = new Date(
            `${appointment.date}T${appointment.startTime}:00`
        );

        if (
            appointment.status === "urgent" &&
            appointmentStart.getTime() > Date.now()
        ) {

            addNotification({

                category: "vacancy",

                title: "Urgent Schedule Vacancy",

                description:
                    `A vacant ${appointment.course} schedule ` +
                    `requires attention.`,

                reference: appointment.id,

                timestamp,

                priority: "urgent",

                information:
                    `Vacant schedule: ${schedule}. ` +
                    `Standby recovery is managed by the ` +
                    `administrator and the system.`,

                link: "my-appointments.html?status=urgent"

            });

        }

        /* RECOVERY UPDATE
           Only when recovery information exists
        */

        if (
            appointment.status === "confirmed" &&
            appointment.recoveryStatus === "recovered"
        ) {

            addNotification({

                category: "recovery",

                title: "Vacant Schedule Recovered",

                description:
                    `A previously vacant schedule has been ` +
                    `reassigned to ${studentName}.`,

                student: studentName,

                reference: appointment.id,

                timestamp,

                information:
                    `Recovered schedule: ${schedule}.`,

                link: "my-appointments.html?status=confirmed"

            });

        }

    });

    /* =====================================
       UPCOMING APPOINTMENT REMINDERS
    ===================================== */

    uniqueAppointments.forEach(appointment => {

        if (appointment.status !== "confirmed") {
            return;
        }

        const start = new Date(
            `${appointment.date}T${appointment.startTime}:00`
        );

        const remainingTime =
            start.getTime() - Date.now();

        const twentyFourHours =
            24 * 60 * 60 * 1000;

        if (
            remainingTime > 0 &&
            remainingTime <= twentyFourHours
        ) {

            addNotification({

                category: "reminder",

                title: "Upcoming Appointment Reminder",

                description:
                    `You have an upcoming ${appointment.course} ` +
                    `appointment with ${getStudentName(appointment)}.`,

                student: getStudentName(appointment),

                reference: appointment.id,

                timestamp: new Date().toISOString(),

                information:
                    `Scheduled appointment: ${
                        getScheduleText(appointment)
                    }. Please review your schedule.`,

                link: "my-schedule.html"

            });

        }

    });

    /* =====================================
       SAMPLE SYSTEM ANNOUNCEMENTS
    ===================================== */

    addNotification({

        category: "system",

        title: "Weekly Schedule Reminder",

        description:
            "Please review your assigned appointments " +
            "and working availability for this week.",

        timestamp: sampleTimestamp(localDate(), "08:00"),

        information:
            "Availability adjustments can be previewed " +
            "through the My Schedule module.",

        link: "my-schedule.html"

    });

    addNotification({

        category: "system",

        title: "Appointment Cancellation Policy",

        description:
            "Appointment cancellation remains a student-only action.",

        timestamp: sampleTimestamp(dateOffset(-2)),

        read: true,

        information:
            "Instructors may view cancellation and rescheduling " +
            "records but cannot cancel student appointments. " +
            "The driving school's No Refund Policy applies."

    });

    /* =====================================
       UPDATE STATISTIC CARDS
    ===================================== */

    function updateStatistics() {

        const total = notifications.length;

        const unread = notifications.filter(
            item => !item.read
        ).length;

        const urgent = notifications.filter(
            item =>
                item.priority === "urgent" &&
                !item.read
        ).length;

        setText("totalNotificationCount", total);

        setText("unreadNotificationCount", unread);

        setText("urgentNotificationCount", urgent);

        setText("unreadTabCount", unread);

        const badge = $("instructorNotificationBadge");

        if (badge) {

            badge.textContent =
                unread > 99 ? "99+" : unread;

            badge.hidden = unread === 0;

        }

        $("markAllNotificationsRead").disabled =
            unread === 0;

    }

    /* =====================================
       FILTER NOTIFICATIONS
    ===================================== */

    function getFilteredNotifications() {

        const query = searchInput.value
            .trim()
            .toLowerCase();

        const selectedCategory = categoryFilter.value;

        const selectedDate = dateFilter.value;

        const today = localDate();

        return notifications.filter(notification => {

            const matchesTab =

                selectedFilter === "all" ||

                (
                    selectedFilter === "unread" &&
                    !notification.read
                ) ||

                (
                    selectedFilter === "read" &&
                    notification.read
                ) ||

                (
                    selectedFilter === "urgent" &&
                    notification.priority === "urgent"
                );

            const matchesCategory =

                selectedCategory === "all" ||

                notification.category === selectedCategory;

            const notificationDate = localDate(
                new Date(notification.timestamp)
            );

            let matchesDate = true;

            if (selectedDate === "today") {

                matchesDate =
                    notificationDate === today;

            } else if (selectedDate === "week") {

                matchesDate =
                    notificationDate >= dateOffset(-6) &&
                    notificationDate <= today;

            } else if (selectedDate === "month") {

                matchesDate =
                    notificationDate.slice(0, 7) ===
                    today.slice(0, 7);

            }

            const searchableText = [

                notification.id,
                notification.title,
                notification.description,
                notification.student,
                notification.reference,
                notification.information,
                categories[notification.category].label

            ].join(" ").toLowerCase();

            return (

                matchesTab &&
                matchesCategory &&
                matchesDate &&
                searchableText.includes(query)

            );

        }).sort((a, b) => {

            return new Date(b.timestamp) -
                new Date(a.timestamp);

        });

    }

    /* =====================================
       CREATE NOTIFICATION ACTION BUTTON
    ===================================== */

    function createActionButton(icon, label, action) {

        const button = createElement(
            "button",
            "notification-action-btn"
        );

        button.type = "button";

        button.title = label;

        button.setAttribute("aria-label", label);

        button.appendChild(createIcon(icon));

        button.addEventListener("click", action);

        return button;

    }

    /* =====================================
       CREATE NOTIFICATION ITEM
    ===================================== */

    function createNotificationItem(notification) {

        const category = categories[
            notification.category
        ];

        const item = createElement(
            "article",
            "notification-item"
        );

        item.classList.toggle(
            "unread",
            !notification.read
        );

        item.classList.toggle(
            "urgent",
            notification.priority === "urgent"
        );

        /* CATEGORY ICON */

        const icon = createElement(
            "div",
            `notification-icon ${notification.category}`
        );

        icon.appendChild(createIcon(category.icon));

        /* CONTENT */

        const content = createElement(
            "div",
            "notification-content"
        );

        const titleRow = createElement(
            "div",
            "notification-title-row"
        );

        const title = createElement(
            "h4",
            "notification-title",
            notification.title
        );

        titleRow.appendChild(title);

        /* UNREAD INDICATOR */

        if (!notification.read) {

            const unreadDot = createElement(
                "span",
                "notification-unread-dot"
            );

            unreadDot.setAttribute(
                "aria-label",
                "Unread notification"
            );

            titleRow.appendChild(unreadDot);

        }

        /* CATEGORY BADGE */

        const categoryBadge = createElement(

            "span",

            `notification-category-badge ${notification.category}`,

            category.label

        );

        titleRow.appendChild(categoryBadge);

        /* URGENT BADGE */

        if (notification.priority === "urgent") {

            titleRow.appendChild(

                createElement(
                    "span",
                    "notification-priority-badge urgent",
                    "Urgent"
                )

            );

        }

        /* DESCRIPTION */

        const description = createElement(

            "p",

            "notification-description",

            notification.description

        );

        /* NOTIFICATION META */

        const meta = createElement(
            "div",
            "notification-meta"
        );

        const date = createElement("span");

        date.append(

            createIcon("clock"),

            document.createTextNode(
                formatNotificationDate(
                    notification.timestamp
                )
            )

        );

        meta.appendChild(date);

        if (notification.reference !== "Not applicable") {

            const reference = createElement("span");

            reference.append(

                createIcon("calendar-days"),

                document.createTextNode(
                    notification.reference
                )

            );

            meta.appendChild(reference);

        }

        const readStatus = createElement("span");

        readStatus.append(

            createIcon(
                notification.read
                    ? "mail-open"
                    : "mail"
            ),

            document.createTextNode(
                notification.read
                    ? "Read"
                    : "Unread"
            )

        );

        meta.appendChild(readStatus);

        content.append(
            titleRow,
            description,
            meta
        );

        /* ACTION BUTTONS */

        const actions = createElement(
            "div",
            "notification-actions"
        );

        const viewButton = createActionButton(

            "eye",

            "View notification details",

            () => openNotificationDetails(
                notification.id
            )

        );

        const readButton = createActionButton(

            notification.read
                ? "mail"
                : "check-check",

            notification.read
                ? "Mark as unread"
                : "Mark as read",

            () => {

                notification.read =
                    !notification.read;

                renderNotifications();

            }

        );

        actions.append(
            viewButton,
            readButton
        );

        item.append(
            icon,
            content,
            actions
        );

        return item;

    }

    /* =====================================
       RENDER NOTIFICATIONS
    ===================================== */

    function renderNotifications() {

        const filteredNotifications =
            getFilteredNotifications();

        const total = filteredNotifications.length;

        const totalPages = Math.max(
            1,
            Math.ceil(total / recordsPerPage)
        );

        currentPage = Math.min(
            Math.max(currentPage, 1),
            totalPages
        );

        const startIndex =
            (currentPage - 1) * recordsPerPage;

        const endIndex = Math.min(
            startIndex + recordsPerPage,
            total
        );

        const pageRecords = filteredNotifications.slice(
            startIndex,
            endIndex
        );

        notificationList.replaceChildren();

        let previousGroup = "";

        pageRecords.forEach(notification => {

            const group = getDateGroup(
                notification.timestamp
            );

            if (group !== previousGroup) {

                notificationList.appendChild(

                    createElement(
                        "h4",
                        "notification-date-group",
                        group
                    )

                );

                previousGroup = group;

            }

            notificationList.appendChild(

                createNotificationItem(notification)

            );

        });

        /* EMPTY STATE */

        $("notificationEmptyState").hidden =
            total !== 0;

        /* RECORD COUNT */

        setText(

            "notificationRecordCount",

            total === 0

                ? "Showing 0 notifications"

                : `Showing ${startIndex + 1}–${endIndex} ` +
                  `of ${total} notifications`

        );

        /* PAGINATION */

        setText(

            "notificationPageNumber",

            `Page ${currentPage} of ${totalPages}`

        );

        $("notificationPreviousPage").disabled =
            currentPage <= 1;

        $("notificationNextPage").disabled =
            currentPage >= totalPages;

        updateStatistics();

        refreshIcons();

    }

    /* =====================================
       NOTIFICATION TABS
    ===================================== */

    function updateTabs() {

        tabs.forEach(tab => {

            const active =
                tab.dataset.filter === selectedFilter;

            tab.classList.toggle(
                "active",
                active
            );

            tab.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    tabs.forEach(tab => {

        tab.addEventListener("click", function () {

            selectedFilter = tab.dataset.filter;

            currentPage = 1;

            updateTabs();

            renderNotifications();

        });

    });

    /* =====================================
       SEARCH AND FILTER EVENTS
    ===================================== */

    function applyFilters() {

        currentPage = 1;

        renderNotifications();

    }

    searchInput.addEventListener(
        "input",
        applyFilters
    );

    categoryFilter.addEventListener(
        "change",
        applyFilters
    );

    dateFilter.addEventListener(
        "change",
        applyFilters
    );

    /* RESET FILTERS */

    $("resetNotificationFilters").addEventListener(
        "click",
        function () {

            searchInput.value = "";

            categoryFilter.value = "all";

            dateFilter.value = "all";

            selectedFilter = "all";

            currentPage = 1;

            updateTabs();

            renderNotifications();

        }
    );

    /* =====================================
       MARK ALL AS READ
    ===================================== */

    $("markAllNotificationsRead").addEventListener(
        "click",
        function () {

            notifications.forEach(notification => {

                notification.read = true;

            });

            renderNotifications();

        }
    );

    /* =====================================
       PAGINATION BUTTONS
    ===================================== */

    $("notificationPreviousPage").addEventListener(
        "click",
        function () {

            if (currentPage > 1) {

                currentPage--;

                renderNotifications();

            }

        }
    );

    $("notificationNextPage").addEventListener(
        "click",
        function () {

            const totalPages = Math.max(

                1,

                Math.ceil(
                    getFilteredNotifications().length /
                    recordsPerPage
                )

            );

            if (currentPage < totalPages) {

                currentPage++;

                renderNotifications();

            }

        }
    );

    /* =====================================
       NOTIFICATION DETAILS MODAL
    ===================================== */

    function openNotificationDetails(notificationId) {

        const notification = notifications.find(

            item => item.id === notificationId

        );

        if (!notification) return;

        activeNotificationId = notification.id;

        /* OPENING MARKS NOTIFICATION AS READ */

        notification.read = true;

        const category = categories[
            notification.category
        ];

        const summary = $("notificationDetailSummary");

        summary.classList.toggle(

            "urgent",

            notification.priority === "urgent"

        );

        const icon = $("notificationDetailIcon");

        icon.className =
            `notification-detail-icon ${notification.category}`;

        icon.replaceChildren(
            createIcon(category.icon)
        );

        /* NOTIFICATION INFORMATION */

        setText(
            "detailNotificationHeading",
            notification.title
        );

        setText(
            "detailNotificationDescription",
            notification.description
        );

        setText(
            "detailNotificationId",
            notification.id
        );

        setText(
            "detailNotificationCategory",
            category.label
        );

        setText(

            "detailNotificationDate",

            formatNotificationDate(
                notification.timestamp
            )

        );

        setText(

            "detailNotificationPriority",

            notification.priority === "urgent"
                ? "Urgent"
                : "Normal"

        );

        setText(
            "detailNotificationStudent",
            notification.student
        );

        setText(
            "detailNotificationInstructor",
            notification.instructor
        );

        setText(
            "detailNotificationReference",
            notification.reference
        );

        setText(
            "detailNotificationReadStatus",
            "Read"
        );

        setText(
            "detailNotificationInformation",
            notification.information
        );

        /* RELATED RECORD LINK */

        const relatedLink = $("notificationRelatedLink");

        relatedLink.hidden = !notification.link;

        if (notification.link) {

            relatedLink.href = notification.link;

        } else {

            relatedLink.removeAttribute("href");

        }

        $("markNotificationUnread").disabled = false;

        renderNotifications();

        detailsModal.showModal();

        refreshIcons();

    }

    /* =====================================
       MARK AS UNREAD FROM MODAL
    ===================================== */

    $("markNotificationUnread").addEventListener(
        "click",
        function () {

            const notification = notifications.find(

                item =>
                    item.id === activeNotificationId

            );

            if (!notification) return;

            notification.read = false;

            detailsModal.close();

            renderNotifications();

        }
    );

    /* =====================================
       CLOSE DETAILS MODAL
    ===================================== */

    $("closeNotificationDetails").addEventListener(
        "click",
        () => detailsModal.close()
    );

    $("notificationDetailsDone").addEventListener(
        "click",
        () => detailsModal.close()
    );

    detailsModal.addEventListener(
        "close",
        function () {

            activeNotificationId = null;

        }
    );

    /* =====================================
       ENABLE CONTROLS
    ===================================== */

    [

        searchInput,

        categoryFilter,

        dateFilter,

        $("resetNotificationFilters"),

        ...tabs

    ].forEach(element => {

        element.disabled = false;

    });

    /* =====================================
       INITIALIZE NOTIFICATION CENTER
    ===================================== */

    updateTabs();

    renderNotifications();

    refreshIcons();

});
