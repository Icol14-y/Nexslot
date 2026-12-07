
/* =========================================
   NEXSLOT - STUDENT MESSAGES
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    if (!$("studentMessageLayout") || !window.NexSlotStudent) {
        return;
    }

    const {
        student,
        getStudentAppointments,
        getAppointment,
        getInstructorName,
        formatDate,
        localDate
    } = window.NexSlotStudent;

    /* =====================================
       ELEMENTS AND STATE
    ===================================== */

    const layout = $("studentMessageLayout");
    const conversationList = $("studentConversationList");

    const searchInput = $("studentMessageSearch");
    const roleFilter = $("studentMessageRoleFilter");
    const readFilter = $("studentMessageReadFilter");

    const tabs = document.querySelectorAll(
        ".student-message-tab"
    );

    const composeModal = $("studentComposeModal");
    const composeForm = $("studentComposeForm");

    const recipientInput = $("studentMessageRecipient");
    const appointmentInput = $("studentMessageAppointment");
    const subjectInput = $("studentMessageSubject");
    const bodyInput = $("studentMessageBody");

    const replyInput = $("studentReplyMessage");

    let currentView = "inbox";
    let selectedConversationId = null;
    let toastTimer;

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

    function formatMessageTime(value) {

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

    function createId(prefix) {

        return prefix + "-" +
            Date.now() + "-" +
            Math.random().toString(36).slice(2, 8);
    }

    /* =====================================
       AUTHORIZED RECIPIENTS - PREVIEW
    ===================================== */

    function getRecipients() {

        const recipients = [
            {
                id: "ADM-001",
                name: "Administrator",
                role: "admin",
                roleLabel: "School Administrator"
            }
        ];

        const instructorIds = new Set(
            getStudentAppointments()
                .filter(appointment => appointment.instructorId)
                .map(appointment => appointment.instructorId)
        );

        instructorIds.forEach(id => {

            recipients.push({
                id,
                name: getInstructorName(id),
                role: "instructor",
                roleLabel: "Driving Instructor"
            });

        });

        return recipients;
    }

    function getRecipient(id) {

        return getRecipients().find(
            recipient => recipient.id === id
        ) || null;
    }

    function getRelatedAppointments(recipientId) {

        const recipient = getRecipient(recipientId);

        if (!recipient) {
            return [];
        }

        return getStudentAppointments().filter(appointment => {

            return recipient.role === "admin" ||
                appointment.instructorId === recipientId;

        });
    }

    /* =====================================
       SAMPLE CONVERSATIONS
    ===================================== */

    const appointments = getStudentAppointments();

    const confirmedAppointment = appointments.find(
        appointment => appointment.status === "confirmed"
    );

    const conversations = [

        {
            id: "CON-001",
            studentId: student.id,
            recipientId: "ADM-001",
            appointmentId: confirmedAppointment?.id || "",
            subject: "Appointment Inquiry",
            unread: true,
            createdAt: sampleTimestamp(5),

            messages: [
                {
                    sender: "student",
                    body: "Good day! What requirements should I bring for my driving lesson?",
                    timestamp: sampleTimestamp(5)
                },
                {
                    sender: "contact",
                    body: "Good day! Please bring your valid identification and the required documents for your scheduled course.",
                    timestamp: sampleTimestamp(4)
                }
            ]
        },

        {
            id: "CON-002",
            studentId: student.id,
            recipientId: "ADM-001",
            appointmentId: "",
            subject: "Rescheduling Policy",
            unread: false,
            createdAt: sampleTimestamp(48),

            messages: [
                {
                    sender: "student",
                    body: "May I ask how to request a different appointment schedule?",
                    timestamp: sampleTimestamp(48)
                },
                {
                    sender: "contact",
                    body: "You may submit a reschedule request through My Appointment. Your replacement schedule is subject to availability and confirmation.",
                    timestamp: sampleTimestamp(47)
                }
            ]
        },

        {
            id: "CON-003",
            studentId: student.id,
            recipientId: "ADM-001",
            appointmentId: "",
            subject: "Payment Inquiry",
            unread: false,
            createdAt: sampleTimestamp(72),

            messages: [
                {
                    sender: "student",
                    body: "I would like to inquire about the available payment methods.",
                    timestamp: sampleTimestamp(72)
                }
            ]
        }

    ];

    if (confirmedAppointment?.instructorId &&
        getRecipient(confirmedAppointment.instructorId)) {

        conversations.push({

            id: "CON-004",
            studentId: student.id,
            recipientId: confirmedAppointment.instructorId,
            appointmentId: confirmedAppointment.id,
            subject: "Driving Lesson Reminder",
            unread: true,
            createdAt: sampleTimestamp(2),

            messages: [
                {
                    sender: "contact",
                    body: "Good day! Please arrive before your scheduled driving lesson and bring your required documents.",
                    timestamp: sampleTimestamp(2)
                }
            ]

        });
    }

    /* =====================================
       CONVERSATION HELPERS
    ===================================== */

    function getConversations() {

        return conversations.filter(conversation => {

            return conversation.studentId === student.id &&
                getRecipient(conversation.recipientId);

        });
    }

    function getSelectedConversation() {

        return getConversations().find(
            conversation =>
                conversation.id === selectedConversationId
        ) || null;
    }

    function getLastMessage(conversation) {

        return conversation.messages[
            conversation.messages.length - 1
        ];
    }

    function hasIncoming(conversation) {

        return conversation.messages.some(
            message => message.sender === "contact"
        );
    }

    function hasOutgoing(conversation) {

        return conversation.messages.some(
            message => message.sender === "student"
        );
    }

    /* =====================================
       MESSAGE STATISTICS
    ===================================== */

    function updateStatistics() {

        const records = getConversations();

        setText(
            "studentUnreadMessageCount",
            records.filter(item => item.unread).length
        );

        setText(
            "studentInboxCount",
            records.filter(hasIncoming).length
        );

        setText(
            "studentSentCount",
            records.filter(hasOutgoing).length
        );
    }

    /* =====================================
       SEARCH AND FILTERS
    ===================================== */

    function getFilteredConversations() {

        const query = searchInput.value.trim().toLowerCase();

        return getConversations()

            .filter(conversation => {

                const recipient = getRecipient(
                    conversation.recipientId
                );

                const searchableText = [
                    recipient.name,
                    recipient.roleLabel,
                    conversation.subject,
                    conversation.appointmentId,
                    ...conversation.messages.map(
                        message => message.body
                    )
                ].join(" ").toLowerCase();

                const matchesView = currentView === "inbox"
                    ? hasIncoming(conversation)
                    : hasOutgoing(conversation);

                const matchesRole =
                    roleFilter.value === "all" ||
                    recipient.role === roleFilter.value;

                const matchesRead =
                    readFilter.value === "all" ||
                    (
                        readFilter.value === "unread" &&
                        conversation.unread
                    ) ||
                    (
                        readFilter.value === "read" &&
                        !conversation.unread
                    );

                return matchesView &&
                    matchesRole &&
                    matchesRead &&
                    searchableText.includes(query);

            })

            .sort((a, b) => {

                return new Date(getLastMessage(b).timestamp) -
                    new Date(getLastMessage(a).timestamp);

            });
    }

    /* =====================================
       CONVERSATION LIST
    ===================================== */

    function createConversationItem(conversation) {

        const recipient = getRecipient(
            conversation.recipientId
        );

        const lastMessage = getLastMessage(conversation);

        const button = createElement(
            "button",
            "student-conversation-item"
        );

        button.type = "button";

        button.classList.toggle(
            "active",
            conversation.id === selectedConversationId
        );

        button.classList.toggle(
            "unread",
            conversation.unread
        );

        button.setAttribute(
            "aria-pressed",
            String(conversation.id === selectedConversationId)
        );

        const avatar = createElement(
            "div",
            "student-conversation-avatar " + recipient.role
        );

        avatar.appendChild(
            createIcon(
                recipient.role === "admin"
                    ? "shield-check"
                    : "user-round"
            )
        );

        const content = createElement(
            "div",
            "student-conversation-content"
        );

        const top = createElement(
            "div",
            "student-conversation-top"
        );

        top.append(
            createElement(
                "strong",
                "student-conversation-name",
                recipient.name
            ),

            createElement(
                "span",
                "student-conversation-time",
                formatMessageTime(lastMessage.timestamp)
            )
        );

        content.append(
            top,

            createElement(
                "span",
                "student-conversation-role",
                recipient.roleLabel
            ),

            createElement(
                "strong",
                "student-conversation-subject",
                conversation.subject
            ),

            createElement(
                "p",
                "student-conversation-preview",
                (lastMessage.sender === "student" ? "You: " : "") +
                lastMessage.body
            )
        );

        button.append(avatar, content);

        if (conversation.unread) {

            const dot = createElement(
                "span",
                "student-unread-dot"
            );

            dot.setAttribute("aria-label", "Unread");

            button.appendChild(dot);
        }

        button.addEventListener("click", () => {

            openConversation(conversation.id);

        });

        return button;
    }

    function renderConversationList() {

        const records = getFilteredConversations();

        conversationList.replaceChildren();

        records.forEach(conversation => {

            conversationList.appendChild(
                createConversationItem(conversation)
            );

        });

        $("studentConversationEmpty").hidden =
            records.length !== 0;

        setText("studentConversationCount", records.length);

        updateStatistics();
        refreshIcons();
    }

    /* =====================================
       INBOX AND SENT NAVIGATION
    ===================================== */

    function setView(view) {

        currentView = view === "sent" ? "sent" : "inbox";

        tabs.forEach(tab => {

            const active = tab.dataset.view === currentView;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        closeConversation();
        renderConversationList();
    }

    tabs.forEach(tab => {

        tab.disabled = false;

        tab.addEventListener("click", () => {

            setView(tab.dataset.view);

        });

    });

    [searchInput, roleFilter, readFilter].forEach(input => {

        input.disabled = false;

        input.addEventListener(
            input === searchInput ? "input" : "change",
            renderConversationList
        );

    });

    /* =====================================
       MESSAGE BUBBLES
    ===================================== */

    function createMessageBubble(message, recipient) {

        const outgoing = message.sender === "student";

        const row = createElement(
            "div",
            "student-chat-message " +
            (outgoing ? "outgoing" : "incoming")
        );

        const wrapper = createElement(
            "div",
            "student-message-bubble-wrapper"
        );

        const sender = createElement(
            "span",
            "student-message-sender",
            outgoing ? "You" : recipient.name
        );

        const bubble = createElement(
            "div",
            "student-message-bubble",
            message.body
        );

        const meta = createElement(
            "div",
            "student-message-meta",
            formatMessageTime(message.timestamp)
        );

        if (outgoing) {

            meta.appendChild(
                createElement("span", "", " · Preview")
            );
        }

        wrapper.append(sender, bubble, meta);

        if (!outgoing) {

            const avatar = createElement(
                "div",
                "student-message-avatar"
            );

            avatar.appendChild(
                createIcon(
                    recipient.role === "admin"
                        ? "shield-check"
                        : "user-round"
                )
            );

            row.appendChild(avatar);
        }

        row.appendChild(wrapper);

        return row;
    }

    function renderMessages(conversation) {

        const container = $("studentChatMessages");

        const recipient = getRecipient(
            conversation.recipientId
        );

        container.replaceChildren();

        let previousDate = "";

        conversation.messages.forEach(message => {

            const messageDate = localDate(
                new Date(message.timestamp)
            );

            if (messageDate !== previousDate) {

                container.appendChild(

                    createElement(
                        "div",
                        "student-message-date-divider",
                        messageDate === localDate()
                            ? "Today"
                            : formatDate(messageDate)
                    )

                );

                previousDate = messageDate;
            }

            container.appendChild(
                createMessageBubble(message, recipient)
            );

        });

        refreshIcons();

        container.scrollTop = container.scrollHeight;
    }

    /* =====================================
       OPEN CONVERSATION
    ===================================== */

    function openConversation(id) {

        const conversation = getConversations().find(
            item => item.id === id
        );

        if (!conversation) {
            return;
        }

        selectedConversationId = id;
        conversation.unread = false;

        const recipient = getRecipient(
            conversation.recipientId
        );

        $("studentMessagePlaceholder").hidden = true;
        $("studentActiveConversation").hidden = false;

        layout.classList.add("conversation-open");

        setText("studentChatName", recipient.name);
        setText("studentChatRole", recipient.roleLabel);
        setText("studentChatSubject", conversation.subject);

        const avatar = $("studentChatAvatar");

        avatar.className =
            "student-chat-avatar " + recipient.role;

        avatar.replaceChildren(
            createIcon(
                recipient.role === "admin"
                    ? "shield-check"
                    : "user-round"
            )
        );

        const appointment = getAppointment(
            conversation.appointmentId
        );

        $("studentChatAppointmentSection").hidden =
            !appointment;

        if (appointment) {

            const link = $("studentChatAppointmentLink");

            link.textContent = appointment.id;

            link.href = "my-appointment.html?appointment=" +
                encodeURIComponent(appointment.id);
        }

        replyInput.value = "";
        replyInput.disabled = false;

        $("studentReplyFormMessage").hidden = true;

        updateReplyButton();
        renderMessages(conversation);
        renderConversationList();
    }

    function closeConversation() {

        selectedConversationId = null;

        $("studentActiveConversation").hidden = true;
        $("studentMessagePlaceholder").hidden = false;

        layout.classList.remove("conversation-open");

        replyInput.value = "";
        replyInput.disabled = true;

        updateReplyButton();
    }

    $("backToStudentMessages").addEventListener("click", () => {

        closeConversation();
        renderConversationList();

    });

    /* =====================================
       MARK AS UNREAD
    ===================================== */

    $("markStudentConversationUnread")
        .addEventListener("click", () => {

            const conversation = getSelectedConversation();

            if (!conversation) {
                return;
            }

            if (!hasIncoming(conversation)) {

                showToast(
                    "No Received Messages",
                    "This conversation has no incoming messages.",
                    "info"
                );

                return;
            }

            conversation.unread = true;

            closeConversation();
            renderConversationList();

            showToast(
                "Marked as Unread",
                "The conversation has been marked as unread."
            );

        });

    /* =====================================
       REPLY FUNCTIONALITY
    ===================================== */

    function updateReplyButton() {

        const value = replyInput.value.trim();

        setText(
            "studentReplyCount",
            replyInput.value.length
        );

        $("sendStudentReply").disabled =
            !getSelectedConversation() ||
            !value ||
            value.length > 2000;
    }

    replyInput.addEventListener(
        "input",
        updateReplyButton
    );

    $("studentReplyForm").addEventListener("submit", event => {

        event.preventDefault();

        const conversation = getSelectedConversation();

        const message = replyInput.value.trim();

        if (!conversation || !message || message.length > 2000) {
            return;
        }

        conversation.messages.push({

            sender: "student",
            body: message,
            timestamp: new Date().toISOString()

        });

        replyInput.value = "";

        updateReplyButton();
        renderMessages(conversation);
        renderConversationList();

        showToast(
            "Reply Added",
            "Your reply was added to the preview conversation. No actual message was delivered."
        );

    });

    /* =====================================
       COMPOSE RECIPIENT OPTIONS
    ===================================== */

    function populateRecipients() {

        recipientInput.replaceChildren(
            new Option("Select recipient", "")
        );

        getRecipients().forEach(recipient => {

            recipientInput.add(
                new Option(
                    recipient.name + " — " + recipient.roleLabel,
                    recipient.id
                )
            );

        });
    }

    function populateAppointments() {

        appointmentInput.replaceChildren(
            new Option("No related appointment", "")
        );

        const records = getRelatedAppointments(
            recipientInput.value
        );

        records.forEach(appointment => {

            appointmentInput.add(
                new Option(
                    appointment.id + " — " +
                    appointment.course + " — " +
                    formatDate(appointment.date),
                    appointment.id
                )
            );

        });

        appointmentInput.disabled =
            !recipientInput.value || records.length === 0;
    }

    /* =====================================
       COMPOSE MESSAGE MODAL
    ===================================== */

    function updateComposeButton() {

        const subject = subjectInput.value.trim();
        const message = bodyInput.value.trim();

        setText(
            "studentComposeCount",
            bodyInput.value.length
        );

        $("sendStudentMessage").disabled =
            !getRecipient(recipientInput.value) ||
            !subject ||
            subject.length > 100 ||
            !message ||
            message.length > 2000;
    }

    function openComposeModal() {

        composeForm.reset();

        populateRecipients();
        populateAppointments();

        $("studentComposeFormMessage").hidden = true;

        updateComposeButton();

        if (!composeModal.open) {
            composeModal.showModal();
        }

        refreshIcons();
    }

    function closeComposeModal() {

        composeModal.close();

        composeForm.reset();

        $("studentComposeFormMessage").hidden = true;

        updateComposeButton();
    }

    [
        "composeStudentMessage",
        "startStudentConversation"
    ].forEach(id => {

        $(id).disabled = false;

        $(id).addEventListener(
            "click",
            openComposeModal
        );

    });

    [
        "closeStudentCompose",
        "cancelStudentCompose"
    ].forEach(id => {

        $(id).addEventListener(
            "click",
            closeComposeModal
        );

    });

    composeModal.addEventListener("cancel", event => {

        event.preventDefault();

        closeComposeModal();

    });

    [
        recipientInput,
        subjectInput,
        bodyInput
    ].forEach(input => {

        input.disabled = false;

        input.addEventListener(
            "input",
            updateComposeButton
        );

    });

    recipientInput.addEventListener("change", () => {

        populateAppointments();
        updateComposeButton();

    });

    /* =====================================
       COMPOSE VALIDATION
    ===================================== */

    function showComposeError(message) {

        const element = $("studentComposeFormMessage");

        element.className =
            "student-message-form-message error";

        element.textContent = message;
        element.hidden = false;
    }

    /* =====================================
       CREATE NEW CONVERSATION
    ===================================== */

    composeForm.addEventListener("submit", event => {

        event.preventDefault();

        const recipient = getRecipient(
            recipientInput.value
        );

        const appointmentId = appointmentInput.value;
        const subject = subjectInput.value.trim();
        const message = bodyInput.value.trim();

        if (!recipient) {

            showComposeError(
                "Please select an authorized recipient."
            );

            return;
        }

        if (!subject || subject.length > 100) {

            showComposeError(
                "Please enter a valid subject."
            );

            return;
        }

        if (!message || message.length > 2000) {

            showComposeError(
                "Please enter a message of up to 2,000 characters."
            );

            return;
        }

        if (
            appointmentId &&
            !getRelatedAppointments(recipient.id).some(
                appointment => appointment.id === appointmentId
            )
        ) {

            showComposeError(
                "The selected appointment is not available for this recipient."
            );

            return;
        }

        const timestamp = new Date().toISOString();

        const conversation = {

            id: createId("CON"),
            studentId: student.id,
            recipientId: recipient.id,
            appointmentId,
            subject,
            unread: false,
            createdAt: timestamp,

            messages: [
                {
                    sender: "student",
                    body: message,
                    timestamp
                }
            ]

        };

        conversations.push(conversation);

        closeComposeModal();

        searchInput.value = "";
        roleFilter.value = "all";
        readFilter.value = "all";

        setView("sent");

        openConversation(conversation.id);

        showToast(
            "Message Added",
            "Your message was added to Sent in preview mode. No actual message was delivered."
        );

    });

    /* =====================================
       CONVERSATION DETAILS
    ===================================== */

    const detailsModal = $("studentConversationDetailsModal");

    $("viewStudentConversationDetails")
        .addEventListener("click", () => {

            const conversation = getSelectedConversation();

            if (!conversation) {
                return;
            }

            const recipient = getRecipient(
                conversation.recipientId
            );

            setText(
                "studentConversationReference",
                conversation.id
            );

            setText(
                "studentConversationContact",
                recipient.name
            );

            setText(
                "studentConversationRole",
                recipient.roleLabel
            );

            setText(
                "studentConversationSubject",
                conversation.subject
            );

            setText(
                "studentConversationAppointment",
                conversation.appointmentId || "Not specified"
            );

            setText(
                "studentConversationCreated",
                formatTimestamp(conversation.createdAt)
            );

            setText(
                "studentConversationUpdated",
                formatTimestamp(
                    getLastMessage(conversation).timestamp
                )
            );

            setText(
                "studentConversationMessageTotal",
                conversation.messages.length
            );

            if (!detailsModal.open) {
                detailsModal.showModal();
            }

            refreshIcons();

        });

    [
        "closeStudentConversationDetails",
        "studentConversationDetailsDone"
    ].forEach(id => {

        $(id).addEventListener("click", () => {

            detailsModal.close();

        });

    });

    /* =====================================
       TOAST NOTIFICATIONS
    ===================================== */

    function showToast(title, message, type = "success") {

        const toast = $("studentMessageToast");

        clearTimeout(toastTimer);

        toast.className =
            "student-message-toast " + type;

        setText("studentMessageToastTitle", title);
        setText("studentMessageToastText", message);

        const icons = {
            success: "circle-check",
            error: "circle-alert",
            warning: "triangle-alert",
            info: "info"
        };

        $("studentMessageToastIcon").replaceChildren(
            createIcon(icons[type] || "info")
        );

        toast.hidden = false;

        refreshIcons();

        toastTimer = setTimeout(() => {

            toast.hidden = true;

        }, 6000);
    }

    $("closeStudentMessageToast")
        .addEventListener("click", () => {

            clearTimeout(toastTimer);

            $("studentMessageToast").hidden = true;

        });

    /* =====================================
       INITIAL PAGE RENDER
    ===================================== */

    populateRecipients();

    updateComposeButton();
    updateReplyButton();

    renderConversationList();
    refreshIcons();

});
