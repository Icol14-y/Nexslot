
/* =========================================
   NEXSLOT - INSTRUCTOR MESSAGES
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    if (!$("conversationList") || !window.NexSlotInstructor) {
        return;
    }

    /* =====================================
       SHARED INSTRUCTOR DATA
    ===================================== */

    const {
        getAssignedAppointments,
        getStudent
    } = window.NexSlotInstructor;

    const messagesLayout = document.querySelector(
        ".messages-layout"
    );

    const conversationList = $("conversationList");
    const conversationEmpty = $("conversationEmpty");

    const composeModal = $("composeMessageModal");
    const detailsModal = $("conversationDetailsModal");

    const recipientType = $("recipientType");
    const recipientSelect = $("messageRecipient");

    const composeForm = $("composeMessageForm");
    const composeText = $("composeMessageText");
    const messageSubject = $("messageSubject");

    const replyInput = $("replyMessage");

    let activeConversationId = null;
    let selectedMailbox = "inbox";
    let selectedFilter = "all";
    let conversationCounter = 0;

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

    function refreshIcons() {

        if (window.lucide) {
            window.lucide.createIcons();
        }

    }

    function getInitials(name) {

        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0))
            .join("")
            .toUpperCase();

    }

    function formatMessageTime(value) {

        return new Date(value).toLocaleTimeString(
            "en-PH",
            {
                hour: "numeric",
                minute: "2-digit"
            }
        );

    }

    function formatMessageDate(value) {

        return new Date(value).toLocaleDateString(
            "en-PH",
            {
                month: "short",
                day: "numeric",
                year: "numeric"
            }
        );

    }

    function formatConversationTime(value) {

        const date = new Date(value);
        const today = new Date();

        if (date.toDateString() === today.toDateString()) {
            return formatMessageTime(value);
        }

        const yesterday = new Date();

        yesterday.setDate(yesterday.getDate() - 1);

        if (
            date.toDateString() ===
            yesterday.toDateString()
        ) {
            return "Yesterday";
        }

        return formatMessageDate(value);

    }

    function sampleTime(daysAgo, hour, minute) {

        const date = new Date();

        date.setDate(date.getDate() - daysAgo);
        date.setHours(hour, minute, 0, 0);

        return new Date(
            Math.min(date.getTime(), Date.now())
        ).toISOString();

    }

    /* =====================================
       AUTHORIZED RECIPIENTS
    ===================================== */

    function getAuthorizedRecipients() {

        const recipients = new Map();

        /* ADMINISTRATOR */

        recipients.set("ADM-001", {

            id: "ADM-001",
            name: "Administrator",
            initials: "AD",
            role: "admin",
            type: "Administrator",
            email: "admin@example.com",
            appointmentReferences: []

        });

        /* ASSIGNED STUDENTS ONLY */

        getAssignedAppointments().forEach(appointment => {

            if (!appointment.studentId) return;

            const student = getStudent(
                appointment.studentId
            );

            if (!student) return;

            const studentType = String(student.type || "")
                .trim()
                .toLowerCase();

            const isGuest =
                studentType.startsWith("guest");

            const isRegistered =
                studentType.startsWith("registered");

            if (!isGuest && !isRegistered) return;

            if (!recipients.has(student.id)) {

                recipients.set(student.id, {

                    id: student.id,
                    name: student.name,

                    initials: student.initials ||
                        getInitials(student.name),

                    role: isGuest ? "guest" : "student",

                    type: isGuest
                        ? "Guest Student"
                        : "Registered Student",

                    email: student.email || "Not provided",

                    appointmentReferences: []

                });

            }

            const recipient = recipients.get(student.id);

            if (
                !recipient.appointmentReferences.includes(
                    appointment.id
                )
            ) {

                recipient.appointmentReferences.push(
                    appointment.id
                );

            }

        });

        return [...recipients.values()];

    }

    const recipients = getAuthorizedRecipients();

    function getRecipient(id) {

        return recipients.find(
            recipient => recipient.id === id
        );

    }

    /* =====================================
       SAMPLE CONVERSATIONS
    ===================================== */

    const conversations = [];

    function addSampleConversation(
        recipientId,
        subject,
        unread,
        messages
    ) {

        const recipient = getRecipient(recipientId);

        if (!recipient) return;

        conversations.push({

            id: `CON-${String(
                ++conversationCounter
            ).padStart(3, "0")}`,

            recipientId,
            subject,
            unread,
            messages

        });

    }

    addSampleConversation(

        "ADM-001",

        "Weekly Schedule Update",

        true,

        [

            {
                direction: "received",
                text: "Good morning! Please review your assigned appointments for this week.",
                timestamp: sampleTime(1, 10, 30)
            },

            {
                direction: "sent",
                text: "Thank you. I will review my schedule.",
                timestamp: sampleTime(1, 10, 35)
            },

            {
                direction: "received",
                text: "Please check your notifications for any appointment changes.",
                timestamp: sampleTime(0, 9, 0)
            }

        ]

    );

    addSampleConversation(

        "STU001",

        "Driving Lesson Inquiry",

        true,

        [

            {
                direction: "received",
                text: "Good day! What should I prepare for my practical driving lesson?",
                timestamp: sampleTime(0, 8, 15)
            }

        ]

    );

    addSampleConversation(

        "STU002",

        "Appointment Schedule",

        false,

        [

            {
                direction: "received",
                text: "Good day! Where can I check my updated appointment schedule?",
                timestamp: sampleTime(2, 13, 0)
            },

            {
                direction: "sent",
                text: "Please check your appointment details in the Student Portal.",
                timestamp: sampleTime(2, 13, 10)
            }

        ]

    );

    addSampleConversation(

        "GST001",

        "Appointment Information",

        false,

        [

            {
                direction: "received",
                text: "Good day! How can I access my appointment without a registered account?",
                timestamp: sampleTime(3, 11, 0)
            },

            {
                direction: "sent",
                text: "In the completed system, you can use the Manage Appointment link in your confirmation email.",
                timestamp: sampleTime(3, 11, 15)
            }

        ]

    );

    /* =====================================
       CONVERSATION HELPERS
    ===================================== */

    function getActiveConversation() {

        return conversations.find(

            conversation =>
                conversation.id === activeConversationId

        );

    }

    function getLastMessage(conversation) {

        return conversation.messages[
            conversation.messages.length - 1
        ];

    }

    function updateUnreadCount() {

        const unreadCount = conversations.filter(

            conversation => conversation.unread

        ).length;

        setText("unreadMessageCount", unreadCount);

        $("markAllReadBtn").disabled =
            unreadCount === 0;

    }

    /* =====================================
       FILTER CONVERSATIONS
    ===================================== */

    function getFilteredConversations() {

        const query = $("messageSearch").value
            .trim()
            .toLowerCase();

        return conversations.filter(conversation => {

            const recipient = getRecipient(
                conversation.recipientId
            );

            if (!recipient) return false;

            const requiredDirection =

                selectedMailbox === "sent"
                    ? "sent"
                    : "received";

            const matchesMailbox =
                conversation.messages.some(

                    message =>
                        message.direction === requiredDirection

                );

            const matchesFilter =

                selectedFilter === "all" ||

                (
                    selectedFilter === "unread" &&
                    conversation.unread
                ) ||

                recipient.role === selectedFilter;

            const searchableText = [

                recipient.name,
                recipient.type,
                conversation.subject,

                ...conversation.messages.map(
                    message => message.text
                )

            ].join(" ").toLowerCase();

            return (

                matchesMailbox &&
                matchesFilter &&
                searchableText.includes(query)

            );

        }).sort((a, b) => {

            return new Date(
                getLastMessage(b).timestamp
            ) - new Date(
                getLastMessage(a).timestamp
            );

        });

    }

    /* =====================================
       CREATE CONVERSATION ITEM
    ===================================== */

    function createConversationItem(conversation) {

        const recipient = getRecipient(
            conversation.recipientId
        );

        const lastMessage =
            getLastMessage(conversation);

        const item = createElement(

            "button",
            "conversation-item"

        );

        item.type = "button";

        item.classList.toggle(

            "active",

            conversation.id === activeConversationId

        );

        item.classList.toggle(
            "unread",
            conversation.unread
        );

        item.setAttribute(

            "aria-pressed",

            String(
                conversation.id === activeConversationId
            )

        );

        const avatar = createElement(

            "div",

            `conversation-avatar ${recipient.role}`,

            recipient.initials

        );

        const information = createElement(
            "div",
            "conversation-info"
        );

        const topRow = createElement(
            "div",
            "conversation-item-top"
        );

        topRow.append(

            createElement(
                "strong",
                "conversation-name",
                recipient.name
            ),

            createElement(
                "span",
                "conversation-time",
                formatConversationTime(
                    lastMessage.timestamp
                )
            )

        );

        const subject = createElement(

            "p",
            "conversation-subject",
            conversation.subject

        );

        const preview = createElement(

            "p",
            "conversation-preview",

            (
                lastMessage.direction === "sent"
                    ? "You: "
                    : ""
            ) + lastMessage.text

        );

        information.append(
            topRow,
            subject,
            preview
        );

        item.append(avatar, information);

        if (conversation.unread) {

            const unreadDot = createElement(
                "span",
                "unread-dot"
            );

            unreadDot.setAttribute(
                "aria-label",
                "Unread conversation"
            );

            item.appendChild(unreadDot);

        }

        item.addEventListener("click", function () {

            openConversation(conversation.id);

        });

        return item;

    }

    /* =====================================
       RENDER CONVERSATION LIST
    ===================================== */

    function renderConversationList() {

        const filteredConversations =
            getFilteredConversations();

        conversationList.replaceChildren();

        filteredConversations.forEach(conversation => {

            conversationList.appendChild(

                createConversationItem(conversation)

            );

        });

        conversationEmpty.hidden =
            filteredConversations.length !== 0;

        updateUnreadCount();

    }

    /* =====================================
       RENDER MESSAGE HISTORY
    ===================================== */

    function renderMessageHistory(conversation) {

        const history = $("messageHistory");

        history.replaceChildren();

        let previousDate = "";

        conversation.messages.forEach(message => {

            const messageDate =
                formatMessageDate(message.timestamp);

            if (messageDate !== previousDate) {

                history.appendChild(

                    createElement(
                        "div",
                        "message-date-divider",
                        messageDate
                    )

                );

                previousDate = messageDate;

            }

            const messageRow = createElement(

                "div",

                `message-row ${message.direction}`

            );

            const bubble = createElement(

                "div",
                "message-bubble"

            );

            const text = createElement(

                "p",
                "message-text",
                message.text

            );

            text.style.whiteSpace = "pre-wrap";
            text.style.overflowWrap = "anywhere";

            const time = createElement(

                "span",
                "message-time",

                formatMessageTime(message.timestamp)

            );

            bubble.append(text, time);

            messageRow.appendChild(bubble);

            history.appendChild(messageRow);

        });

        history.scrollTop = history.scrollHeight;

    }

    /* =====================================
       OPEN CONVERSATION
    ===================================== */

    function openConversation(conversationId) {

        const conversation = conversations.find(

            item => item.id === conversationId

        );

        if (!conversation) return;

        const recipient = getRecipient(
            conversation.recipientId
        );

        if (!recipient) return;

        if (activeConversationId !== conversationId) {

            replyInput.value = "";

            $("replyMessageStatus").hidden = true;

        }

        activeConversationId = conversationId;

        conversation.unread = false;

        $("messageEmptyState").hidden = true;
        $("activeConversation").hidden = false;

        messagesLayout.classList.add(
            "show-conversation"
        );

        setText(
            "activeConversationName",
            recipient.name
        );

        setText(
            "activeConversationRole",
            `${recipient.type} · ${conversation.subject}`
        );

        const avatar = $("activeConversationAvatar");

        avatar.className =
            `conversation-avatar ${recipient.role}`;

        avatar.textContent = recipient.initials;

        $("guestMessageNotice").hidden =
            recipient.role !== "guest";

        replyInput.disabled = false;

        updateReplyState();

        renderMessageHistory(conversation);

        renderConversationList();

        refreshIcons();

    }

    /* =====================================
       MAILBOX TABS
    ===================================== */

    const mailboxTabs = document.querySelectorAll(
        ".mailbox-tab"
    );

    function updateMailboxTabs() {

        mailboxTabs.forEach(tab => {

            const active =
                tab.dataset.mailbox === selectedMailbox;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    mailboxTabs.forEach(tab => {

        tab.addEventListener("click", function () {

            selectedMailbox = tab.dataset.mailbox;

            selectedFilter = "all";

            updateMailboxTabs();
            updateConversationFilters();

            renderConversationList();

        });

    });

    /* =====================================
       CONVERSATION FILTERS
    ===================================== */

    const filterButtons = document.querySelectorAll(
        ".conversation-filter"
    );

    function updateConversationFilters() {

        filterButtons.forEach(button => {

            const active =
                button.dataset.filter === selectedFilter;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    filterButtons.forEach(button => {

        button.addEventListener("click", function () {

            selectedFilter = button.dataset.filter;

            updateConversationFilters();

            renderConversationList();

        });

    });

    /* SEARCH */

    $("messageSearch").addEventListener(
        "input",
        renderConversationList
    );

    /* =====================================
       MARK ALL AS READ
    ===================================== */

    $("markAllReadBtn").addEventListener(
        "click",
        function () {

            conversations.forEach(conversation => {

                conversation.unread = false;

            });

            renderConversationList();

        }
    );

    /* =====================================
       MOBILE BACK BUTTON
    ===================================== */

    $("backToConversations").addEventListener(
        "click",
        function () {

            messagesLayout.classList.remove(
                "show-conversation"
            );

        }
    );

    /* =====================================
       REPLY MESSAGE
    ===================================== */

    function updateReplyState() {

        const length = replyInput.value.length;

        setText(
            "replyCharacterCount",
            `${length} / 2000`
        );

        $("sendReplyBtn").disabled =

            !getActiveConversation() ||

            !replyInput.value.trim() ||

            length > 2000;

    }

    replyInput.addEventListener("input", function () {

        $("replyMessageStatus").hidden = true;

        updateReplyState();

    });

    $("messageReplyForm").addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const conversation =
                getActiveConversation();

            const message = replyInput.value.trim();

            if (
                !conversation ||
                !message ||
                message.length > 2000
            ) {
                return;
            }

            const recipient = getRecipient(
                conversation.recipientId
            );

            if (!recipient) return;

            conversation.messages.push({

                direction: "sent",
                text: message,
                timestamp: new Date().toISOString()

            });

            replyInput.value = "";

            conversation.unread = false;

            updateReplyState();

            renderMessageHistory(conversation);

            renderConversationList();

            const status = $("replyMessageStatus");

            status.textContent =

                recipient.role === "guest"

                    ? "Email reply simulated. No actual email was sent."

                    : "Message added to preview conversation.";

            status.hidden = false;

        }
    );

    /* =====================================
       COMPOSE MESSAGE RECIPIENTS
    ===================================== */

    function populateRecipients() {

        const role = recipientType.value;

        recipientSelect.replaceChildren(

            new Option(
                "Select Recipient",
                ""
            )

        );

        const availableRecipients = recipients.filter(

            recipient => recipient.role === role

        );

        availableRecipients.forEach(recipient => {

            recipientSelect.add(

                new Option(
                    recipient.name,
                    recipient.id
                )

            );

        });

        recipientSelect.disabled =
            availableRecipients.length === 0;

        updateComposeState();

    }

    recipientType.addEventListener(
        "change",
        populateRecipients
    );

    /* =====================================
       COMPOSE FORM VALIDATION
    ===================================== */

    function updateComposeState() {

        const recipient = getRecipient(
            recipientSelect.value
        );

        const validRecipient =

            recipient &&

            recipient.role === recipientType.value;

        setText(

            "composeCharacterCount",

            `${composeText.value.length} / 2000`

        );

        $("sendComposeMessage").disabled =

            !validRecipient ||

            !messageSubject.value.trim() ||

            !composeText.value.trim() ||

            messageSubject.value.length > 100 ||

            composeText.value.length > 2000;

    }

    recipientSelect.addEventListener(
        "change",
        updateComposeState
    );

    messageSubject.addEventListener(
        "input",
        updateComposeState
    );

    composeText.addEventListener(
        "input",
        updateComposeState
    );

    /* =====================================
       OPEN COMPOSE MODAL
    ===================================== */

    $("composeMessageBtn").addEventListener(
        "click",
        function () {

            composeForm.reset();

            $("composeFormMessage").hidden = true;

            populateRecipients();

            composeModal.showModal();

        }
    );

    /* =====================================
       SEND COMPOSED MESSAGE
    ===================================== */

    composeForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const recipient = getRecipient(
                recipientSelect.value
            );

            const subject =
                messageSubject.value.trim();

            const message =
                composeText.value.trim();

            if (

                !recipient ||

                recipient.role !== recipientType.value ||

                !subject ||

                !message ||

                subject.length > 100 ||

                message.length > 2000

            ) {

                setText(
                    "composeFormMessage",
                    "Please complete all required fields."
                );

                $("composeFormMessage").hidden = false;

                return;

            }

            /* FIND MATCHING CONVERSATION */

            let conversation = conversations.find(

                item =>

                    item.recipientId === recipient.id &&

                    item.subject.toLowerCase() ===
                    subject.toLowerCase()

            );

            /* CREATE NEW CONVERSATION IF NEEDED */

            if (!conversation) {

                conversation = {

                    id: `CON-${String(
                        ++conversationCounter
                    ).padStart(3, "0")}`,

                    recipientId: recipient.id,
                    subject,
                    unread: false,
                    messages: []

                };

                conversations.push(conversation);

            }

            conversation.messages.push({

                direction: "sent",
                text: message,
                timestamp: new Date().toISOString()

            });

            conversation.unread = false;

            composeModal.close();

            selectedMailbox = "sent";

            selectedFilter = "all";

            $("messageSearch").value = "";

            updateMailboxTabs();

            updateConversationFilters();

            openConversation(conversation.id);

            const status = $("replyMessageStatus");

            status.textContent =

                recipient.role === "guest"

                    ? "Email simulated. No actual email was sent."

                    : "Message added to preview conversation.";

            status.hidden = false;

        }
    );

    /* =====================================
       CONVERSATION DETAILS
    ===================================== */

    $("conversationDetailsBtn").addEventListener(
        "click",
        function () {

            const conversation =
                getActiveConversation();

            if (!conversation) return;

            const recipient = getRecipient(
                conversation.recipientId
            );

            if (!recipient) return;

            const lastMessage =
                getLastMessage(conversation);

            setText(
                "detailConversationId",
                conversation.id
            );

            setText(
                "detailRecipientName",
                recipient.name
            );

            setText(
                "detailRecipientType",
                recipient.type
            );

            setText(
                "detailRecipientEmail",
                recipient.email
            );

            setText(

                "detailRelatedAppointment",

                recipient.appointmentReferences.join(", ") ||
                "Not applicable"

            );

            setText(

                "detailLastMessage",

                `${formatMessageDate(lastMessage.timestamp)} · ${formatMessageTime(lastMessage.timestamp)}`

            );

            setText(

                "detailMessageChannel",

                recipient.role === "guest"

                    ? "Email (Preview)"

                    : "In-System Messaging (Preview)"

            );

            setText(
                "detailTotalMessages",
                conversation.messages.length
            );

            detailsModal.showModal();

        }
    );

    /* =====================================
       CLOSE MODALS
    ===================================== */

    $("closeComposeModal").addEventListener(
        "click",
        () => composeModal.close()
    );

    $("cancelComposeMessage").addEventListener(
        "click",
        () => composeModal.close()
    );

    $("closeConversationDetails").addEventListener(
        "click",
        () => detailsModal.close()
    );

    $("conversationDetailsDone").addEventListener(
        "click",
        () => detailsModal.close()
    );

    /* =====================================
       INITIALIZE MESSAGES
    ===================================== */

    [

        $("composeMessageBtn"),

        $("messageSearch"),

        ...mailboxTabs,

        ...filterButtons

    ].forEach(element => {

        element.disabled = false;

    });

    updateMailboxTabs();

    updateConversationFilters();

    renderConversationList();

    updateReplyState();

    refreshIcons();

});
