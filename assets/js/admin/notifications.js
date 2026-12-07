
/* =========================================
   NEXSLOT - NOTIFICATIONS JAVASCRIPT
   ADMIN NOTIFICATION CENTER
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const $ = id => document.getElementById(id);

    const notificationList = $("notificationList");

    if (!notificationList) return;

    const tabs = document.querySelectorAll(
        ".notification-tab"
    );

    const detailsModal = $("notificationDetailsModal");

    let currentFilter = "all";
    let currentPage = 1;
    let selectedNotification = null;

    const recordsPerPage = 5;

    /* =====================================
       DATE AND TIME HELPERS
    ===================================== */

    function sampleDate(minutesAgo) {

        return new Date(
            Date.now() - minutesAgo * 60000
        ).toISOString();

    }

    function formatDate(value) {

        return new Date(value).toLocaleString(
            "en-PH",
            {
                month: "long",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit"
            }
        );

    }

    function relativeTime(value) {

        const minutes = Math.max(
            0,
            Math.floor(
                (Date.now() - new Date(value).getTime()) / 60000
            )
        );

        if (minutes < 1) return "Just now";

        if (minutes < 60) {

            return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;

        }

        const hours = Math.floor(minutes / 60);

        if (hours < 24) {

            return `${hours} hour${hours === 1 ? "" : "s"} ago`;

        }

        const days = Math.floor(hours / 24);

        return `${days} day${days === 1 ? "" : "s"} ago`;

    }

    function dateGroup(value) {

        const date = new Date(value);
        const today = new Date();
        const yesterday = new Date();

        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {

            return "Today";

        }

        if (date.toDateString() === yesterday.toDateString()) {

            return "Yesterday";

        }

        return "Earlier";

    }

    /* =====================================
       NOTIFICATION CATEGORY CONFIGURATION
    ===================================== */

    const categories = {

        confirmation: {
            label: "Appointment Confirmation",
            icon: "calendar-check",
            color: "blue",
            link: "appointments.html?status=confirmed",
            linkLabel: "Open Appointments"
        },

        cancellation: {
            label: "Cancellation",
            icon: "calendar-x",
            color: "red",
            link: "appointments.html?status=canceled",
            linkLabel: "Open Canceled Appointments"
        },

        rescheduling: {
            label: "Rescheduling",
            icon: "calendar-clock",
            color: "blue",
            link: "appointments.html",
            linkLabel: "Open Appointments"
        },

        vacancy: {
            label: "Urgent Vacancy",
            icon: "alert-circle",
            color: "orange",
            link: "standby-recovery.html",
            linkLabel: "Open Standby Recovery"
        },

        recovery: {
            label: "Standby Recovery",
            icon: "refresh-cw",
            color: "blue",
            link: "standby-recovery.html",
            linkLabel: "Open Standby Recovery"
        },

        payment: {
            label: "Payment",
            icon: "wallet",
            color: "blue",
            link: "appointments.html",
            linkLabel: "Open Appointment Records"
        },

        reminder: {
            label: "Reminder",
            icon: "clock",
            color: "gray",
            link: "schedules.html",
            linkLabel: "Open Schedules"
        },

        system: {
            label: "System Update",
            icon: "settings",
            color: "gray",
            link: "settings.html",
            linkLabel: "Open Settings"
        }

    };

    /* =====================================
       SAMPLE NOTIFICATION RECORDS
    ===================================== */

    const notifications = [

        {
            id: "NTF-001",
            category: "vacancy",
            title: "Urgent Vacancy Detected",
            description: "A canceled appointment has created a vacant schedule for Instructor B.",
            date: sampleDate(10),
            priority: "urgent",
            read: false,
            student: "Sample Student A",
            instructor: "Instructor B",
            reference: "VAC-001",
            information: "Review eligible students who selected this schedule as an alternative. Any replacement must accept the standby offer before reassignment."
        },

        {
            id: "NTF-002",
            category: "confirmation",
            title: "Appointment Confirmed",
            description: "Juan Dela Cruz's practical driving appointment has been confirmed.",
            date: sampleDate(30),
            priority: "normal",
            read: false,
            student: "Juan Dela Cruz",
            instructor: "Instructor A",
            reference: "APT-001",
            information: "The sample appointment has a confirmed schedule and a recorded payment status of Paid."
        },

        {
            id: "NTF-003",
            category: "cancellation",
            title: "Appointment Canceled by Student",
            description: "A student has canceled an appointment. The original appointment record has been retained.",
            date: sampleDate(45),
            priority: "normal",
            read: false,
            student: "Sample Student A",
            instructor: "Instructor B",
            reference: "APT-002",
            information: "The driving school's No Refund Policy applies to payments already made. Eligible vacant practical driving schedules may enter Standby Recovery."
        },

        {
            id: "NTF-004",
            category: "rescheduling",
            title: "Rescheduling Request Received",
            description: "A student has requested a different appointment schedule.",
            date: sampleDate(60),
            priority: "normal",
            read: false,
            student: "Joshua Lim",
            instructor: "Instructor C",
            reference: "APT-011",
            information: "The requested schedule must be checked for instructor availability. The original schedule remains reserved until the rescheduling process is confirmed."
        },

        {
            id: "NTF-005",
            category: "vacancy",
            title: "Vacant Instructor Schedule",
            description: "Instructor C has a vacant practical driving schedule requiring standby matching.",
            date: sampleDate(90),
            priority: "urgent",
            read: false,
            student: "Sample Student B",
            instructor: "Instructor C",
            reference: "VAC-002",
            information: "Review the current standby offer and eligible students. Reading this notification does not resolve the vacancy."
        },

        {
            id: "NTF-006",
            category: "payment",
            title: "Payment Recorded",
            description: "A sample GCash payment has been recorded for Maria Santos.",
            date: sampleDate(150),
            priority: "normal",
            read: true,
            student: "Maria Santos",
            instructor: "Instructor C",
            reference: "APT-003",
            information: "Recorded amount: PHP 4,000.00. Payment method: GCash. Sample payment status: Paid. No actual payment was processed."
        },

        {
            id: "NTF-007",
            category: "reminder",
            title: "Upcoming Appointment Reminder",
            description: "Alex Reyes has an upcoming practical motorcycle driving appointment.",
            date: sampleDate(240),
            priority: "normal",
            read: true,
            student: "Alex Reyes",
            instructor: "Instructor A",
            reference: "APT-004",
            information: "Review the assigned schedule and remind the student about the required documents before the appointment."
        },

        {
            id: "NTF-008",
            category: "recovery",
            title: "Standby Recovery Completed",
            description: "An eligible student accepted an available schedule in this sample recovery record.",
            date: sampleDate(1600),
            priority: "normal",
            read: true,
            student: "Alex Reyes",
            instructor: "Instructor A",
            reference: "VAC-003",
            information: "The sample vacancy was successfully recovered. The original canceled appointment and replacement appointment must remain traceable."
        },

        {
            id: "NTF-009",
            category: "payment",
            title: "Payment Verification Pending",
            description: "A sample bank transfer payment requires verification.",
            date: sampleDate(1800),
            priority: "normal",
            read: true,
            student: "Ella Torres",
            instructor: "Unassigned",
            reference: "APT-012",
            information: "The payment must be verified by an authorized administrator before it can be marked as Paid."
        },

        {
            id: "NTF-010",
            category: "recovery",
            title: "Standby Offer Awaiting Response",
            description: "A sample standby offer for Mark Garcia is awaiting a response.",
            date: sampleDate(2000),
            priority: "normal",
            read: true,
            student: "Mark Garcia",
            instructor: "Instructor C",
            reference: "OFR-001",
            information: "The replacement appointment must not be confirmed until the eligible student accepts the offer and availability is verified."
        },

        {
            id: "NTF-011",
            category: "reminder",
            title: "Instructor Schedule Reminder",
            description: "Review instructor availability and upcoming assigned appointments.",
            date: sampleDate(3000),
            priority: "normal",
            read: true,
            student: "Not applicable",
            instructor: "Instructor A",
            reference: "INS-001",
            information: "Default instructor availability is Monday to Friday, 8:00 AM to 5:00 PM, subject to approved schedule adjustments."
        },

        {
            id: "NTF-012",
            category: "system",
            title: "Notification Preferences Available",
            description: "Notification preferences can be configured in the Settings module.",
            date: sampleDate(4500),
            priority: "normal",
            read: true,
            student: "Not applicable",
            instructor: "Not applicable",
            reference: "SYS-001",
            information: "Email and in-system notification preferences are available as frontend settings. Actual notification delivery requires backend integration."
        }

    ];

    /* =====================================
       SAFE ELEMENT CREATION
    ===================================== */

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
       AUTOMATIC NOTIFICATION COUNTERS
    ===================================== */

    function updateCounters() {

        const total = notifications.length;

        const unread = notifications.filter(
            notification => !notification.read
        ).length;

        const urgent = notifications.filter(
            notification =>
                notification.priority === "urgent" &&
                !notification.read
        ).length;

        $("totalNotificationCount").textContent = total;

        $("unreadNotificationCount").textContent = unread;

        $("urgentNotificationCount").textContent = urgent;

        $("unreadTabCount").textContent = unread;

        const badge = $("notificationTopbarBadge");

        badge.textContent = unread > 99 ? "99+" : unread;

        badge.hidden = unread === 0;

        const bell = badge.closest("a");

        if (bell) {

            bell.setAttribute(
                "aria-label",
                `Notifications, ${unread} unread`
            );

        }

        $("markAllNotificationsRead").disabled =
            unread === 0;

    }

    /* =====================================
       DATE FILTERING
    ===================================== */

    function matchesDate(notification, filter) {

        const date = new Date(notification.date);
        const today = new Date();

        if (filter === "today") {

            return date.toDateString() ===
                today.toDateString();

        }

        if (filter === "week") {

            const start = new Date();

            start.setDate(start.getDate() - 6);
            start.setHours(0, 0, 0, 0);

            return date >= start && date <= today;

        }

        if (filter === "month") {

            return date.getMonth() === today.getMonth() &&
                date.getFullYear() === today.getFullYear();

        }

        return true;

    }

    /* =====================================
       SEARCH AND FILTER NOTIFICATIONS
    ===================================== */

    function getFilteredNotifications() {

        const search = $("notificationSearch")
            .value.trim().toLowerCase();

        const category = $("notificationCategory").value;

        const dateFilter = $("notificationDateFilter").value;

        return notifications.filter(notification => {

            if (
                currentFilter === "unread" &&
                notification.read
            ) return false;

            if (
                currentFilter === "read" &&
                !notification.read
            ) return false;

            if (
                currentFilter === "urgent" &&
                notification.priority !== "urgent"
            ) return false;

            if (
                category !== "all" &&
                notification.category !== category
            ) return false;

            if (!matchesDate(notification, dateFilter)) {

                return false;

            }

            const searchableText = [

                notification.id,
                notification.title,
                notification.description,
                notification.student,
                notification.instructor,
                notification.reference,
                notification.information,
                categories[notification.category].label

            ].join(" ").toLowerCase();

            return searchableText.includes(search);

        }).sort((a, b) => {

            return new Date(b.date) - new Date(a.date);

        });

    }

    /* =====================================
       CREATE NOTIFICATION ITEM
    ===================================== */

    function createNotificationItem(notification) {

        const category = categories[notification.category];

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

        /* ICON */

        const icon = createElement(
            "div",
            `notification-icon ${category.color}`
        );

        icon.appendChild(
            createIcon(category.icon)
        );

        /* CONTENT */

        const content = createElement(
            "div",
            "notification-content"
        );

        const heading = createElement(
            "div",
            "notification-item-heading"
        );

        heading.appendChild(
            createElement(
                "h4",
                "",
                notification.title
            )
        );

        if (notification.priority === "urgent") {

            heading.appendChild(
                createElement(
                    "span",
                    "notification-priority",
                    "Urgent"
                )
            );

        }

        const description = createElement(
            "p",
            "",
            notification.description
        );

        /* METADATA */

        const meta = createElement(
            "div",
            "notification-meta"
        );

        const time = createElement(
            "time",
            "",
            relativeTime(notification.date)
        );

        time.dateTime = notification.date;

        time.title = formatDate(notification.date);

        meta.append(

            createElement(
                "span",
                "notification-category",
                category.label
            ),

            createElement(
                "span",
                "notification-meta-dot"
            ),

            time

        );

        content.append(
            heading,
            description,
            meta
        );

        /* ACTIONS */

        const actions = createElement(
            "div",
            "notification-item-actions"
        );

        if (!notification.read) {

            const dot = createElement(
                "span",
                "notification-unread-dot"
            );

            dot.setAttribute("aria-label", "Unread");

            dot.setAttribute("role", "img");

            actions.appendChild(dot);

        }

        const viewButton = createElement(
            "button",
            "notification-view-btn",
            "View Details"
        );

        viewButton.type = "button";

        viewButton.setAttribute(
            "aria-label",
            `View details: ${notification.title}`
        );

        viewButton.appendChild(
            createIcon("chevron-right")
        );

        viewButton.addEventListener("click", function () {

            openNotification(notification.id);

        });

        actions.appendChild(viewButton);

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

        const filtered = getFilteredNotifications();

        const totalPages = Math.max(
            1,
            Math.ceil(filtered.length / recordsPerPage)
        );

        currentPage = Math.min(
            currentPage,
            totalPages
        );

        currentPage = Math.max(1, currentPage);

        const startIndex =
            (currentPage - 1) * recordsPerPage;

        const visibleNotifications = filtered.slice(
            startIndex,
            startIndex + recordsPerPage
        );

        notificationList.replaceChildren();

        let previousGroup = "";

        visibleNotifications.forEach(notification => {

            const group = dateGroup(notification.date);

            if (group !== previousGroup) {

                notificationList.appendChild(
                    createElement(
                        "h4",
                        "notification-date-heading",
                        group
                    )
                );

                previousGroup = group;

            }

            notificationList.appendChild(
                createNotificationItem(notification)
            );

        });

        $("notificationEmptyState").hidden =
            filtered.length !== 0;

        notificationList.hidden =
            filtered.length === 0;

        /* RECORD COUNT */

        const firstRecord = filtered.length
            ? startIndex + 1
            : 0;

        const lastRecord = Math.min(
            startIndex + recordsPerPage,
            filtered.length
        );

        $("notificationRecordCount").textContent =
            `Showing ${firstRecord}-${lastRecord} of ${filtered.length} notifications`;

        $("notificationPageNumber").textContent =
            `Page ${currentPage} of ${totalPages}`;

        $("notificationPreviousPage").disabled =
            currentPage <= 1;

        $("notificationNextPage").disabled =
            currentPage >= totalPages;

        updateCounters();

        refreshIcons();

    }

    /* =====================================
       NOTIFICATION TABS
    ===================================== */

    function updateTabs() {

        tabs.forEach(tab => {

            const active =
                tab.dataset.filter === currentFilter;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    tabs.forEach(tab => {

        tab.disabled = false;

        tab.addEventListener("click", function () {

            currentFilter = tab.dataset.filter;

            currentPage = 1;

            updateTabs();

            renderNotifications();

        });

    });

    /* =====================================
       SEARCH AND FILTER EVENTS
    ===================================== */

    $("notificationSearch").disabled = false;

    $("notificationCategory").disabled = false;

    $("notificationDateFilter").disabled = false;

    $("resetNotificationFilters").disabled = false;

    $("notificationSearch").addEventListener(
        "input",
        function () {

            currentPage = 1;

            renderNotifications();

        }
    );

    $("notificationCategory").addEventListener(
        "change",
        function () {

            currentPage = 1;

            renderNotifications();

        }
    );

    $("notificationDateFilter").addEventListener(
        "change",
        function () {

            currentPage = 1;

            renderNotifications();

        }
    );

    /* =====================================
       RESET FILTERS
    ===================================== */

    $("resetNotificationFilters").addEventListener(
        "click",
        function () {

            $("notificationSearch").value = "";

            $("notificationCategory").value = "all";

            $("notificationDateFilter").value = "all";

            currentFilter = "all";

            currentPage = 1;

            updateTabs();

            renderNotifications();

        }
    );

    /* =====================================
       MARK ALL NOTIFICATIONS AS READ
    ===================================== */

    $("markAllNotificationsRead").addEventListener(
        "click",
        function () {

            notifications.forEach(notification => {

                notification.read = true;

            });

            currentPage = 1;

            renderNotifications();

        }
    );

    /* =====================================
       NOTIFICATION DETAILS MODAL
    ===================================== */

    function openNotification(id) {

        const notification = notifications.find(
            item => item.id === id
        );

        if (!notification) return;

        selectedNotification = notification;

        // Viewing a notification marks it as read.
        notification.read = true;

        const category = categories[notification.category];

        const icon = $("detailNotificationIcon");

        icon.className =
            `notification-icon ${category.color}`;

        icon.replaceChildren(
            createIcon(category.icon)
        );

        $("detailNotificationHeading").textContent =
            notification.title;

        $("detailNotificationDescription").textContent =
            notification.description;

        $("detailNotificationId").textContent =
            notification.id;

        $("detailNotificationCategory").textContent =
            category.label;

        $("detailNotificationDate").textContent =
            formatDate(notification.date);

        $("detailNotificationPriority").textContent =
            notification.priority === "urgent"
                ? "Urgent"
                : "Normal";

        $("detailNotificationStudent").textContent =
            notification.student;

        $("detailNotificationInstructor").textContent =
            notification.instructor;

        $("detailNotificationReference").textContent =
            notification.reference;

        $("detailNotificationReadStatus").textContent =
            "Read";

        $("detailNotificationInformation").textContent =
            notification.information;

        /* RELATED MODULE LINK */

        const relatedLink = $("notificationRelatedLink");

        relatedLink.href = category.link;

        relatedLink.replaceChildren(
            document.createTextNode(category.linkLabel),
            createIcon("arrow-up-right")
        );

        relatedLink.hidden = false;

        $("markNotificationUnread").disabled = false;

        detailsModal.showModal();

        renderNotifications();

        refreshIcons();

    }

    /* =====================================
       MARK NOTIFICATION AS UNREAD
    ===================================== */

    $("markNotificationUnread").addEventListener(
        "click",
        function () {

            if (!selectedNotification) return;

            selectedNotification.read = false;

            detailsModal.close();

            renderNotifications();

        }
    );

    /* =====================================
       CLOSE DETAILS MODAL
    ===================================== */

    $("closeNotificationDetails").addEventListener(
        "click",
        function () {

            detailsModal.close();

        }
    );

    $("notificationDetailsDone").addEventListener(
        "click",
        function () {

            detailsModal.close();

        }
    );

    detailsModal.addEventListener("close", function () {

        selectedNotification = null;

    });

    /* =====================================
       PAGINATION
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

            const totalPages = Math.ceil(
                getFilteredNotifications().length /
                recordsPerPage
            );

            if (currentPage < totalPages) {

                currentPage++;

                renderNotifications();

            }

        }
    );

    /* =====================================
       INITIALIZE NOTIFICATIONS
    ===================================== */

    updateTabs();

    renderNotifications();

});
