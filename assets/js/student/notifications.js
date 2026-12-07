
/* =========================================
   NEXSLOT - STUDENT NOTIFICATIONS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    if (!$("studentNotificationList") || !window.NexSlotStudent) {
        return;
    }

    const {
        student,
        getStudentAppointments,
        getAppointment,
        getInstructorName,
        getAppointmentStart,
        getActiveRecoveryOffers,
        localDate,
        dateOffset,
        formatDate,
        timeRange
    } = window.NexSlotStudent;

    /* =====================================
       ELEMENTS AND STATE
    ===================================== */

    const notificationList = $("studentNotificationList");
    const searchInput = $("studentNotificationSearch");
    const categoryFilter = $("studentNotificationCategory");
    const dateFilter = $("studentNotificationDate");

    const detailsModal = $("studentNotificationDetailsModal");

    const tabs = document.querySelectorAll(
        ".student-notification-tab"
    );

    const previousButton = $("studentNotificationPrevious");
    const nextButton = $("studentNotificationNext");

    let currentView = "all";
    let currentPage = 1;
    let totalPages = 1;
    let selectedNotificationId = null;
    let toastTimer;

    const pageSize = 5;

    /* =====================================
       NOTIFICATION CATEGORIES
    ===================================== */

    const categories = {

        confirmation: {
            label: "Appointment Confirmation",
            icon: "calendar-check"
        },

        reminder: {
            label: "Appointment Reminder",
            icon: "alarm-clock"
        },

        rescheduling: {
            label: "Rescheduling Update",
            icon: "calendar-clock"
        },

        cancellation: {
            label: "Cancellation Update",
            icon: "calendar-x"
        },

        recovery: {
            label: "Standby Recovery",
            icon: "calendar-sync"
        },

        payment: {
            label: "Payment Update",
            icon: "wallet"
        },

        support: {
            label: "Feedback and Support",
            icon: "headset"
        },

        message: {
            label: "New Message",
            icon: "mail"
        },

        system: {
            label: "System Announcement",
            icon: "megaphone"
        }

    };

    /* =====================================
       GENERAL HELPERS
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

    function formatTimestamp(value) {

        return new Date(value).toLocaleString("en-PH", {

            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"

        });
    }

    function formatNotificationTime(value) {

        return new Date(value).toLocaleTimeString("en-PH", {

            hour: "numeric",
            minute: "2-digit"

        });
    }

    function sampleTimestamp(hoursAgo) {

        return new Date(
            Date.now() - hoursAgo * 60 * 60 * 1000
        ).toISOString();
    }

    function appointmentSchedule(appointment) {

        return formatDate(appointment.date) +
            " at " +
            timeRange(
                appointment.startTime,
                appointment.endTime
            );
    }

    /* =====================================
       SAMPLE NOTIFICATION RECORDS
    ===================================== */

    const notifications = [];

    function addNotification(record) {

        if (notifications.some(item => item.id === record.id)) {
            return;
        }

        notifications.push({

            studentId: student.id,
            sender: "NexSlot System",
            appointmentId: "",
            offerId: "",
            expiresAt: null,
            unread: true,
            ...record

        });
    }

    /* =====================================
       GENERATE APPOINTMENT NOTIFICATIONS
    ===================================== */

    function generateAppointmentNotifications() {

        const appointments = getStudentAppointments();

        appointments.forEach(appointment => {

            const receivedAt = new Date(
                (appointment.updatedDate || localDate()) +
                "T08:00:00"
            );

            const timestamp = new Date(
                Math.min(receivedAt.getTime(), Date.now())
            ).toISOString();

            /* CONFIRMED APPOINTMENT */

            if (appointment.status === "confirmed") {

                addNotification({

                    id: "NTF-CON-" + appointment.id,

                    category: "confirmation",

                    title: "Appointment Confirmed",

                    message:
                        "Your " + appointment.course +
                        " appointment (" + appointment.id +
                        ") is confirmed for " +
                        appointmentSchedule(appointment) +
                        ". Assigned instructor: " +
                        getInstructorName(appointment.instructorId) +
                        ".",

                    appointmentId: appointment.id,

                    receivedAt: timestamp,

                    unread:
                        getAppointmentStart(appointment) > new Date()

                });
            }

            /* UPCOMING APPOINTMENT REMINDER */

            const remainingTime =
                getAppointmentStart(appointment).getTime() -
                Date.now();

            if (
                ["confirmed", "reschedule_requested"]
                    .includes(appointment.status) &&
                remainingTime > 0 &&
                remainingTime <= 72 * 60 * 60 * 1000
            ) {

                addNotification({

                    id: "NTF-REM-" + appointment.id,

                    category: "reminder",

                    title: "Upcoming Driving Appointment",

                    message:
                        "Your " + appointment.course +
                        " appointment is scheduled for " +
                        appointmentSchedule(appointment) +
                        ". Please arrive before your scheduled time " +
                        "and bring the required documents.",

                    appointmentId: appointment.id,

                    receivedAt: new Date().toISOString(),

                    unread: true

                });
            }

            /* RESCHEDULED APPOINTMENT */

            if (appointment.status === "rescheduled") {

                const replacementSchedule =
                    appointment.newDate &&
                    appointment.newStartTime &&
                    appointment.newEndTime

                    ? formatDate(appointment.newDate) +
                        " at " +
                        timeRange(
                            appointment.newStartTime,
                            appointment.newEndTime
                        )

                    : "the replacement schedule in My Appointment";

                addNotification({

                    id: "NTF-RES-" + appointment.id,

                    category: "rescheduling",

                    title: "Appointment Rescheduled",

                    message:
                        "Your appointment " + appointment.id +
                        " has been rescheduled to " +
                        replacementSchedule + ". " +
                        "Please review your updated appointment details.",

                    appointmentId: appointment.id,

                    receivedAt: timestamp,

                    unread: false

                });
            }

            /* PENDING RESCHEDULE REQUEST */

            if (appointment.status === "reschedule_requested") {

                addNotification({

                    id: "NTF-REQ-" + appointment.id,

                    category: "rescheduling",

                    title: "Reschedule Request Pending",

                    message:
                        "Your reschedule request for " +
                        appointment.id +
                        " is awaiting confirmation. Your original " +
                        "appointment remains valid until a replacement " +
                        "schedule is confirmed.",

                    appointmentId: appointment.id,

                    receivedAt: timestamp,

                    unread: true

                });
            }

            /* CANCELED APPOINTMENT */

            if (appointment.status === "canceled") {

                addNotification({

                    id: "NTF-CAN-" + appointment.id,

                    category: "cancellation",

                    title: "Appointment Canceled",

                    message:
                        "Your appointment " + appointment.id +
                        " for " + appointment.course +
                        " has been canceled. In accordance with the " +
                        "driving school's No Refund Policy, any payment " +
                        "already made will not be refunded.",

                    appointmentId: appointment.id,

                    receivedAt: timestamp,

                    unread: false

                });
            }

            /* PAYMENT UPDATE */

            if (
                String(appointment.paymentStatus)
                    .toLowerCase() === "paid" &&
                appointment.status === "confirmed"
            ) {

                addNotification({

                    id: "NTF-PAY-" + appointment.id,

                    category: "payment",

                    title: "Appointment Payment Recorded",

                    message:
                        "The payment status for your appointment " +
                        appointment.id +
                        " is recorded as Paid in the sample records. " +
                        "View your appointment for payment details.",

                    appointmentId: appointment.id,

                    receivedAt: timestamp,

                    unread: false

                });
            }

        });
    }

    /* =====================================
       STANDBY RECOVERY NOTIFICATIONS
    ===================================== */

    function generateRecoveryNotifications() {

        getActiveRecoveryOffers().forEach(offer => {

            addNotification({

                id: "NTF-REC-" + offer.id,

                category: "recovery",

                title: "Standby Recovery Offer Available",

                message:
                    "A sample replacement schedule matching your " +
                    "alternative schedule is available for " +
                    offer.course + " on " +
                    formatDate(offer.date) + " at " +
                    timeRange(offer.startTime, offer.endTime) +
                    ". Review the offer before its expiration. " +
                    "Your original appointment remains valid until " +
                    "a replacement is confirmed.",

                appointmentId: offer.appointmentId,

                offerId: offer.id,

                expiresAt: offer.expiresAt,

                receivedAt: offer.createdAt,

                unread: true

            });

        });
    }

    /* =====================================
       OTHER SAMPLE NOTIFICATIONS
    ===================================== */

    function generateOtherNotifications() {

        addNotification({

            id: "NTF-SUPPORT-001",

            category: "support",

            title: "Feedback and Support Center",

            message:
                "Sample notice: You can submit feedback about " +
                "completed driving lessons or request assistance " +
                "through Feedback and Support.",

            receivedAt: sampleTimestamp(24),

            unread: false

        });

        addNotification({

            id: "NTF-MESSAGE-001",

            category: "message",

            title: "New Message from Administrator",

            message:
                "A sample conversation is available in your " +
                "Message Center. Open Messages to review it.",

            sender: "Administrator (Sample)",

            receivedAt: sampleTimestamp(4),

            unread: true

        });

        addNotification({

            id: "NTF-SYSTEM-001",

            category: "system",

            title: "Welcome to NexSlot",

            message:
                "Welcome to the NexSlot Student Portal. You can " +
                "manage appointments, review schedules, submit " +
                "feedback, and view appointment updates in one place.",

            receivedAt: sampleTimestamp(72),

            unread: false

        });
    }

    /* =====================================
       NOTIFICATION HELPERS
    ===================================== */

    function getNotifications() {

        return notifications.filter(
            item => item.studentId === student.id
        );
    }

    function getNotification(id) {

        return getNotifications().find(
            item => item.id === id
        ) || null;
    }

    function isRecoveryActive(notification) {

        if (notification.category !== "recovery") {
            return false;
        }

        if (
            !notification.expiresAt ||
            new Date(notification.expiresAt) <= new Date()
        ) {
            return false;
        }

        return getActiveRecoveryOffers().some(

            offer => offer.id === notification.offerId

        );
    }

    function isUrgent(notification) {

        return notification.category === "recovery" &&
            isRecoveryActive(notification);
    }

    function getRemainingTime(expiresAt) {

        const remaining =
            new Date(expiresAt).getTime() - Date.now();

        if (remaining <= 0) {
            return "Expired";
        }

        const seconds = Math.ceil(remaining / 1000);

        const hours = Math.floor(seconds / 3600);

        const minutes = Math.floor(
            (seconds % 3600) / 60
        );

        const remainingSeconds = seconds % 60;

        const clock =
            String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(2, "0");

        return hours > 0
            ? hours + ":" + clock
            : clock;
    }

    /* =====================================
       NOTIFICATION STATISTICS
    ===================================== */

    function updateStatistics() {

        const records = getNotifications();

        const total = records.length;

        const unread = records.filter(
            item => item.unread
        ).length;

        const urgent = records.filter(
            isUrgent
        ).length;

        const read = total - unread;

        setText("studentTotalNotificationCount", total);
        setText("studentUnreadNotificationCount", unread);
        setText("studentUrgentNotificationCount", urgent);
        setText("studentReadNotificationCount", read);

        setText("studentUnreadNotificationSummary", unread);

        setText("studentNotificationAllTabCount", total);
        setText("studentNotificationUnreadTabCount", unread);
        setText("studentNotificationUrgentTabCount", urgent);
        setText("studentNotificationReadTabCount", read);

        const badge = $("studentNotificationBadge");

        if (badge) {

            badge.textContent = unread > 99
                ? "99+"
                : unread;

            badge.hidden = unread === 0;

            badge.setAttribute(
                "aria-label",
                unread + " unread notifications"
            );
        }

        $("markAllStudentNotificationsRead").disabled =
            unread === 0;
    }

    /* =====================================
       DATE FILTER
    ===================================== */

    function matchesDate(notification) {

        const date = localDate(
            new Date(notification.receivedAt)
        );

        const today = localDate();

        switch (dateFilter.value) {

            case "today":
                return date === today;

            case "week":
                return date >= dateOffset(-6) &&
                    date <= today;

            case "month":
                return date.slice(0, 7) ===
                    today.slice(0, 7);

            default:
                return true;
        }
    }

    /* =====================================
       SEARCH AND FILTERS
    ===================================== */

    function getFilteredNotifications() {

        const query =
            searchInput.value.trim().toLowerCase();

        return getNotifications()

            .filter(notification => {

                const matchesView =

                    currentView === "all" ||

                    (
                        currentView === "unread" &&
                        notification.unread
                    ) ||

                    (
                        currentView === "read" &&
                        !notification.unread
                    ) ||

                    (
                        currentView === "urgent" &&
                        isUrgent(notification)
                    );

                const matchesCategory =

                    categoryFilter.value === "all" ||

                    notification.category ===
                    categoryFilter.value;

                const searchableText = [

                    notification.id,
                    notification.title,
                    notification.message,
                    notification.sender,
                    notification.appointmentId,
                    categories[notification.category].label

                ].join(" ").toLowerCase();

                return matchesView &&
                    matchesCategory &&
                    matchesDate(notification) &&
                    searchableText.includes(query);

            })

            .sort((a, b) =>

                new Date(b.receivedAt) -
                new Date(a.receivedAt)

            );
    }

    /* =====================================
       CREATE ACTION BUTTON
    ===================================== */

    function createActionButton(icon, label, handler) {

        const button = createElement(
            "button",
            "notification-item-action"
        );

        button.type = "button";
        button.title = label;

        button.setAttribute("aria-label", label);

        button.appendChild(createIcon(icon));

        button.addEventListener("click", handler);

        return button;
    }

    /* =====================================
       CREATE NOTIFICATION ITEM
    ===================================== */

    function createNotificationItem(notification) {

        const category =
            categories[notification.category];

        const urgent = isUrgent(notification);

        const item = createElement(

            "article",

            "student-notification-item " +

            (notification.unread ? "unread" : "read") +

            (urgent ? " urgent" : "")

        );

        const icon = createElement(

            "div",

            "notification-item-icon " +
            notification.category

        );

        icon.appendChild(createIcon(category.icon));

        const content = createElement(
            "div",
            "notification-item-content"
        );

        const heading = createElement(
            "div",
            "notification-item-heading"
        );

        heading.appendChild(

            createElement(
                "h4",
                "notification-item-title",
                notification.title
            )

        );

        /* UNREAD INDICATOR */

        if (notification.unread) {

            const dot = createElement(
                "span",
                "notification-unread-dot"
            );

            dot.setAttribute("aria-label", "Unread");

            heading.appendChild(dot);
        }

        /* URGENT BADGE */

        if (urgent) {

            const badge = createElement(
                "span",
                "notification-priority-badge"
            );

            badge.append(

                createIcon("clock"),

                document.createTextNode("Urgent")

            );

            heading.appendChild(badge);
        }

        /* MESSAGE CONTENT */

        const message = createElement(
            "p",
            "notification-item-message",
            notification.message
        );

        const meta = createElement(
            "div",
            "notification-item-meta"
        );

        const categoryLabel = createElement(

            "span",

            "notification-item-category",

            category.label

        );

        const time = createElement("span");

        time.append(

            createIcon("clock"),

            document.createTextNode(
                formatNotificationTime(
                    notification.receivedAt
                )
            )

        );

        meta.append(categoryLabel, time);

        if (notification.appointmentId) {

            meta.appendChild(

                createElement(

                    "span",

                    "notification-item-reference",

                    notification.appointmentId

                )

            );
        }

        content.append(heading, message, meta);

        /* RECOVERY EXPIRATION */

        if (notification.category === "recovery") {

            const expiry = createElement(
                "div",
                "notification-expiry"
            );

            const expiryText = createElement("span");

            expiryText.dataset.notificationId =
                notification.id;

            expiryText.textContent = urgent

                ? "Expires in " +
                    getRemainingTime(notification.expiresAt)

                : "Offer no longer available";

            expiry.append(
                createIcon("timer"),
                expiryText
            );

            content.appendChild(expiry);
        }

        /* ACTION BUTTONS */

        const actions = createElement(
            "div",
            "notification-item-actions"
        );

        actions.append(

            createActionButton(

                "eye",

                "View notification",

                () => openNotificationDetails(
                    notification.id
                )

            ),

            createActionButton(

                notification.unread
                    ? "mail-check"
                    : "mail",

                notification.unread
                    ? "Mark as read"
                    : "Mark as unread",

                () => toggleReadStatus(
                    notification.id
                )

            )

        );

        item.append(icon, content, actions);

        return item;
    }

    /* =====================================
       RENDER NOTIFICATIONS
    ===================================== */

    function renderNotifications() {

        const records = getFilteredNotifications();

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

        notificationList.replaceChildren();

        let previousDate = "";

        visibleRecords.forEach(notification => {

            const date = localDate(
                new Date(notification.receivedAt)
            );

            if (date !== previousDate) {

                let dateLabel = formatDate(date);

                if (date === localDate()) {

                    dateLabel = "Today";

                } else if (date === dateOffset(-1)) {

                    dateLabel = "Yesterday";

                }

                notificationList.appendChild(

                    createElement(

                        "div",

                        "notification-date-group",

                        dateLabel

                    )

                );

                previousDate = date;
            }

            notificationList.appendChild(
                createNotificationItem(notification)
            );

        });

        $("studentNotificationEmpty").hidden =
            records.length !== 0;

        setText(

            "studentNotificationRecordCount",

            records.length === 0

                ? "Showing 0 notifications"

                : "Showing " + (start + 1) +
                    "–" + (start + visibleRecords.length) +
                    " of " + records.length + " notifications"

        );

        setText(

            "studentNotificationPageNumber",

            "Page " + currentPage + " of " + totalPages

        );

        previousButton.disabled = currentPage <= 1;

        nextButton.disabled = currentPage >= totalPages;

        updateStatistics();
        refreshIcons();
    }

    /* =====================================
       NOTIFICATION TABS
    ===================================== */

    function setView(view) {

        const validViews = [
            "all",
            "unread",
            "urgent",
            "read"
        ];

        currentView = validViews.includes(view)
            ? view
            : "all";

        currentPage = 1;

        tabs.forEach(tab => {

            const active =
                tab.dataset.view === currentView;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        renderNotifications();
    }

    tabs.forEach(tab => {

        tab.disabled = false;

        tab.addEventListener("click", () => {

            setView(tab.dataset.view);

        });

    });

    /* =====================================
       FILTER EVENTS
    ===================================== */

    [
        searchInput,
        categoryFilter,
        dateFilter

    ].forEach(input => {

        input.disabled = false;

        input.addEventListener(

            input === searchInput
                ? "input"
                : "change",

            () => {

                currentPage = 1;

                renderNotifications();

            }

        );

    });

    const resetButton =
        $("resetStudentNotificationFilters");

    resetButton.disabled = false;

    resetButton.addEventListener("click", () => {

        searchInput.value = "";
        categoryFilter.value = "all";
        dateFilter.value = "all";

        setView("all");

    });

    /* =====================================
       PAGINATION EVENTS
    ===================================== */

    previousButton.addEventListener("click", () => {

        if (currentPage > 1) {

            currentPage--;

            renderNotifications();
        }

    });

    nextButton.addEventListener("click", () => {

        if (currentPage < totalPages) {

            currentPage++;

            renderNotifications();
        }

    });

    /* =====================================
       READ AND UNREAD FUNCTIONALITY
    ===================================== */

    function toggleReadStatus(id) {

        const notification = getNotification(id);

        if (!notification) {
            return;
        }

        notification.unread = !notification.unread;

        renderNotifications();

        showToast(

            notification.unread
                ? "Marked as Unread"
                : "Marked as Read",

            "Notification status updated in preview mode."

        );
    }

    $("markAllStudentNotificationsRead")
        .addEventListener("click", () => {

            getNotifications().forEach(notification => {

                notification.unread = false;

            });

            renderNotifications();

            showToast(

                "Notifications Updated",

                "All notifications have been marked as read."

            );

        });

    /* =====================================
       NOTIFICATION ACTION LINKS
    ===================================== */

    function updateActionLink(notification) {

        const link = $("studentNotificationActionLink");

        link.hidden = true;

        link.removeAttribute("href");

        let href = "";
        let label = "";

        const appointment = getAppointment(
            notification.appointmentId
        );

        switch (notification.category) {

            case "recovery":

                if (isRecoveryActive(notification)) {

                    href = "my-appointment.html";

                    label = "Review Offer";
                }

                break;

            case "support":

                href = "feedback-support.html";

                label = "View Support";

                break;

            case "message":

                href = "messages.html";

                label = "View Messages";

                break;

            case "system":

                break;

            default:

                if (appointment) {

                    href =
                        "my-appointment.html?appointment=" +
                        encodeURIComponent(appointment.id);

                    label = "View Appointment";

                }

                break;
        }

        if (href) {

            link.href = href;

            setText(
                "studentNotificationActionLabel",
                label
            );

            link.hidden = false;
        }
    }

    /* =====================================
       NOTIFICATION DETAILS MODAL
    ===================================== */

    function openNotificationDetails(id) {

        const notification = getNotification(id);

        if (!notification) {
            return;
        }

        selectedNotificationId = id;

        notification.unread = false;

        const category =
            categories[notification.category];

        const urgent = isUrgent(notification);

        const summary =
            $("studentNotificationDetailSummary");

        summary.classList.toggle("urgent", urgent);

        const icon =
            $("studentNotificationDetailIcon");

        icon.className =
            "notification-detail-icon " +
            notification.category;

        icon.replaceChildren(
            createIcon(category.icon)
        );

        setText(
            "studentNotificationDetailTitle",
            notification.title
        );

        setText(
            "studentNotificationDetailCategory",
            category.label
        );

        setText(
            "studentNotificationDetailReference",
            notification.id
        );

        setText(
            "studentNotificationDetailSender",
            notification.sender
        );

        setText(
            "studentNotificationDetailDate",
            formatTimestamp(notification.receivedAt)
        );

        setText(
            "studentNotificationDetailStatus",
            "Read"
        );

        setText(
            "studentNotificationDetailMessage",
            notification.message
        );

        $("studentNotificationDetailPriority").hidden =
            !urgent;

        /* RELATED APPOINTMENT */

        const appointment = getAppointment(
            notification.appointmentId
        );

        $("studentNotificationDetailAppointmentSection")
            .hidden = !appointment;

        if (appointment) {

            setText(

                "studentNotificationDetailAppointment",

                appointment.id + " — " +
                appointment.course

            );
        }

        /* RECOVERY EXPIRATION */

        $("studentNotificationDetailExpirySection")
            .hidden = !notification.expiresAt;

        if (notification.expiresAt) {

            setText(

                "studentNotificationDetailExpiry",

                formatTimestamp(notification.expiresAt) +

                (
                    urgent
                        ? " — " +
                            getRemainingTime(
                                notification.expiresAt
                            )

                        : " — Offer no longer available"
                )

            );
        }

        $("studentNotificationRecoveryInformation").hidden =
            notification.category !== "recovery";

        updateActionLink(notification);

        renderNotifications();

        if (!detailsModal.open) {

            detailsModal.showModal();

        }

        refreshIcons();
    }

    /* =====================================
       CLOSE DETAILS MODAL
    ===================================== */

    function closeNotificationDetails() {

        detailsModal.close();

        selectedNotificationId = null;
    }

    [
        "closeStudentNotificationDetails",
        "studentNotificationDetailsDone"

    ].forEach(id => {

        $(id).addEventListener(
            "click",
            closeNotificationDetails
        );

    });

    detailsModal.addEventListener("cancel", event => {

        event.preventDefault();

        closeNotificationDetails();

    });

    /* =====================================
       MARK AS UNREAD FROM DETAILS
    ===================================== */

    $("markStudentNotificationUnread")
        .addEventListener("click", () => {

            const notification = getNotification(
                selectedNotificationId
            );

            if (!notification) {
                return;
            }

            notification.unread = true;

            closeNotificationDetails();

            renderNotifications();

            showToast(

                "Marked as Unread",

                "The notification has been marked as unread."

            );

        });

    /* =====================================
       TOAST NOTIFICATIONS
    ===================================== */

    function showToast(title, message, type = "success") {

        const toast = $("studentNotificationToast");

        clearTimeout(toastTimer);

        toast.className =
            "student-notification-toast " + type;

        setText(
            "studentNotificationToastTitle",
            title
        );

        setText(
            "studentNotificationToastMessage",
            message
        );

        const icons = {

            success: "circle-check",
            error: "circle-alert",
            warning: "triangle-alert",
            info: "info"

        };

        $("studentNotificationToastIcon")
            .replaceChildren(

                createIcon(icons[type] || "info")

            );

        toast.hidden = false;

        refreshIcons();

        toastTimer = setTimeout(() => {

            toast.hidden = true;

        }, 6000);
    }

    $("closeStudentNotificationToast")
        .addEventListener("click", () => {

            clearTimeout(toastTimer);

            $("studentNotificationToast").hidden = true;

        });

    /* =====================================
       LIVE RECOVERY EXPIRATION CHECK
    ===================================== */

    let previousUrgentCount = 0;

    function updateRecoveryCountdowns() {

        const urgentCount = getNotifications()
            .filter(isUrgent).length;

        if (urgentCount !== previousUrgentCount) {

            previousUrgentCount = urgentCount;

            renderNotifications();
        }

        document.querySelectorAll(
            ".notification-expiry [data-notification-id]"
        ).forEach(element => {

            const notification = getNotification(
                element.dataset.notificationId
            );

            if (!notification) {
                return;
            }

            element.textContent =
                isRecoveryActive(notification)

                ? "Expires in " +
                    getRemainingTime(
                        notification.expiresAt
                    )

                : "Offer no longer available";

        });

        /* UPDATE OPEN MODAL */

        if (detailsModal.open && selectedNotificationId) {

            const notification = getNotification(
                selectedNotificationId
            );

            if (
                notification &&
                notification.category === "recovery"
            ) {

                const urgent = isUrgent(notification);

                $("studentNotificationDetailPriority")
                    .hidden = !urgent;

                $("studentNotificationDetailSummary")
                    .classList.toggle("urgent", urgent);

                setText(

                    "studentNotificationDetailExpiry",

                    formatTimestamp(
                        notification.expiresAt
                    ) +

                    (
                        urgent

                        ? " — " +
                            getRemainingTime(
                                notification.expiresAt
                            )

                        : " — Offer no longer available"
                    )

                );

                updateActionLink(notification);
            }
        }
    }

    /* =====================================
       INITIAL PAGE RENDER
    ===================================== */

    generateAppointmentNotifications();

    generateRecoveryNotifications();

    generateOtherNotifications();

    previousUrgentCount = getNotifications()
        .filter(isUrgent).length;

    renderNotifications();

    refreshIcons();

    /* CHECK RECOVERY EXPIRATION EVERY SECOND */

    setInterval(
        updateRecoveryCountdowns,
        1000
    );

});
