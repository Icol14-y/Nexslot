
/* =========================================
   NEXSLOT - MESSAGES JAVASCRIPT
   ADMIN COMMUNICATION CENTER
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const $ = id => document.getElementById(id);

    const conversationList = $("conversationList");

    if (!conversationList) return;

    const layout = document.querySelector(".messages-layout");

    const mailboxTabs = document.querySelectorAll(".mailbox-tab");

    const filterButtons = document.querySelectorAll(
        ".conversation-filter"
    );

    let currentMailbox = "inbox";
    let currentFilter = "all";
    let selectedConversation = null;

    /* =====================================
       SAMPLE RECIPIENTS
    ===================================== */

    const recipients = [

        {
            id: "STU-001",
            name: "Juan Dela Cruz",
            initials: "JD",
            type: "student",
            email: "juan@example.com",
            appointment: "APT-001"
        },
        {
            id: "STU-002",
            name: "Alex Reyes",
            initials: "AR",
            type: "student",
            email: "alex@example.com",
            appointment: "APT-004"
        },
        {
            id: "STU-003",
            name: "Mark Garcia",
            initials: "MG",
            type: "student",
            email: "mark@example.com",
            appointment: "APT-007"
        },
        {
            id: "INS-001",
            name: "Instructor A",
            initials: "IA",
            type: "instructor",
            email: "instructor.a@example.com",
            appointment: "Not applicable"
        },
        {
            id: "INS-002",
            name: "Instructor B",
            initials: "IB",
            type: "instructor",
            email: "instructor.b@example.com",
            appointment: "Not applicable"
        },
        {
            id: "INS-003",
            name: "Instructor C",
            initials: "IC",
            type: "instructor",
            email: "instructor.c@example.com",
            appointment: "Not applicable"
        },
        {
            id: "GST-001",
            name: "Maria Santos",
            initials: "MS",
            type: "guest",
            email: "maria@example.com",
            appointment: "APT-003"
        },
        {
            id: "GST-002",
            name: "Angela Cruz",
            initials: "AC",
            type: "guest",
            email: "angela@example.com",
            appointment: "APT-006"
        },
        {
            id: "GST-003",
            name: "Sofia Ramos",
            initials: "SR",
            type: "guest",
            email: "sofia@example.com",
            appointment: "APT-008"
        }

    ];

    /* =====================================
       DATE AND TIME HELPERS
    ===================================== */

    function sampleDate(minutesAgo) {

        return new Date(
            Date.now() - minutesAgo * 60000
        ).toISOString();

    }

    function formatTime(value) {

        return new Date(value).toLocaleTimeString(
            "en-PH",
            {
                hour: "numeric",
                minute: "2-digit"
            }
        );

    }

    function formatDate(value) {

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

        return date.toLocaleDateString("en-PH", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });

    }

    function formatListTime(value) {

        return formatDate(value) === "Today"
            ? formatTime(value)
            : formatDate(value);

    }

    function roleLabel(type) {

        const labels = {
            student: "Registered Student",
            instructor: "Instructor",
            guest: "Guest Student"
        };

        return labels[type] || "Recipient";

    }

    /* =====================================
       SAMPLE CONVERSATIONS
    ===================================== */

    const conversations = [

        {
            id: "CON-001",
            recipientId: "STU-001",
            unread: true,

            messages: [
                {
                    direction: "received",
                    subject: "Appointment Inquiry",
                    text: "Good day! I would like to ask about my upcoming driving appointment.",
                    date: sampleDate(90)
                },
                {
                    direction: "sent",
                    text: "Good day! How can we assist you with your appointment?",
                    date: sampleDate(85)
                },
                {
                    direction: "received",
                    text: "Can I request a different schedule if I become unavailable?",
                    date: sampleDate(80)
                }
            ]
        },

        {
            id: "CON-002",
            recipientId: "INS-001",
            unread: true,

            messages: [
                {
                    direction: "received",
                    subject: "Instructor Availability",
                    text: "Good morning. I would like to update my available schedule for tomorrow.",
                    date: sampleDate(120)
                }
            ]
        },

        {
            id: "CON-003",
            recipientId: "GST-001",
            unread: false,

            messages: [
                {
                    direction: "received",
                    subject: "Rescheduling Inquiry",
                    text: "How can I reschedule my appointment without creating an account?",
                    date: sampleDate(1600)
                },
                {
                    direction: "sent",
                    text: "You may use the Manage Appointment link provided in your confirmation email once the service is available.",
                    date: sampleDate(1580)
                }
            ]
        },

        {
            id: "CON-004",
            recipientId: "STU-003",
            unread: true,

            messages: [
                {
                    direction: "received",
                    subject: "Standby Recovery",
                    text: "Will I receive a notification if my preferred alternative schedule becomes available?",
                    date: sampleDate(1800)
                }
            ]
        },

        {
            id: "CON-005",
            recipientId: "INS-002",
            unread: false,

            messages: [
                {
                    direction: "sent",
                    subject: "Schedule Reminder",
                    text: "Please review your assigned appointments and available schedules.",
                    date: sampleDate(2200)
                }
            ]
        },

        {
            id: "CON-006",
            recipientId: "GST-003",
            unread: false,

            messages: [
                {
                    direction: "received",
                    subject: "Payment Inquiry",
                    text: "Can I pay at the driving school instead of using an online payment method?",
                    date: sampleDate(3000)
                },
                {
                    direction: "sent",
                    text: "Cash payment at the driving school is one of the proposed payment options.",
                    date: sampleDate(2980)
                }
            ]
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

    function refreshIcons() {

        if (window.lucide) {
            window.lucide.createIcons();
        }

    }

    function getRecipient(conversation) {

        return recipients.find(
            recipient => recipient.id === conversation.recipientId
        );

    }

    function getLastMessage(conversation) {

        return conversation.messages[
            conversation.messages.length - 1
        ];

    }

    /* =====================================
       UNREAD MESSAGE COUNTER
    ===================================== */

    function updateUnreadCount() {

        const count = conversations.filter(
            conversation => conversation.unread
        ).length;

        $("unreadMessageCount").textContent = count;

        $("markAllReadBtn").disabled = count === 0;

    }

    /* =====================================
       FILTER CONVERSATIONS
    ===================================== */

    function getFilteredConversations() {

        const search = $("messageSearch")
            .value.trim().toLowerCase();

        return conversations.filter(conversation => {

            const recipient = getRecipient(conversation);

            const mailboxMatch = conversation.messages.some(
                message => message.direction === (
                    currentMailbox === "inbox"
                        ? "received"
                        : "sent"
                )
            );

            if (!mailboxMatch) return false;

            let filterMatch = true;

            if (currentFilter === "unread") {

                filterMatch = conversation.unread;

            } else if (currentFilter !== "all") {

                filterMatch =
                    recipient.type === currentFilter;

            }

            const searchableText = [

                recipient.name,
                recipient.email,
                roleLabel(recipient.type),
                recipient.appointment,

                ...conversation.messages.map(message =>
                    `${message.subject || ""} ${message.text}`
                )

            ].join(" ").toLowerCase();

            return filterMatch &&
                searchableText.includes(search);

        }).sort((a, b) => {

            return new Date(getLastMessage(b).date) -
                new Date(getLastMessage(a).date);

        });

    }

    /* =====================================
       RENDER CONVERSATION LIST
    ===================================== */

    function renderConversations() {

        conversationList.replaceChildren();

        const filtered = getFilteredConversations();

        $("conversationEmpty").hidden =
            filtered.length !== 0;

        conversationList.hidden =
            filtered.length === 0;

        filtered.forEach(conversation => {

            const recipient = getRecipient(conversation);
            const lastMessage = getLastMessage(conversation);

            const item = createElement(
                "button",
                "conversation-item"
            );

            item.type = "button";

            item.classList.toggle(
                "unread",
                conversation.unread
            );

            item.classList.toggle(
                "active",
                selectedConversation?.id === conversation.id
            );

            item.setAttribute(
                "aria-pressed",
                String(selectedConversation?.id === conversation.id)
            );

            item.setAttribute(
                "aria-label",
                `${recipient.name}${conversation.unread ? ", unread" : ""}`
            );

            const avatar = createElement(
                "div",
                `conversation-avatar ${recipient.type}-avatar`,
                recipient.initials
            );

            const info = createElement(
                "div",
                "conversation-info"
            );

            const top = createElement(
                "div",
                "conversation-top"
            );

            top.append(
                createElement("strong", "", recipient.name),
                createElement(
                    "time",
                    "",
                    formatListTime(lastMessage.date)
                )
            );

            const role = createElement(
                "span",
                `conversation-role ${recipient.type}`,
                roleLabel(recipient.type)
            );

            const bottom = createElement(
                "div",
                "conversation-bottom"
            );

            const preview = lastMessage.direction === "sent"
                ? `You: ${lastMessage.text}`
                : lastMessage.text;

            bottom.appendChild(
                createElement("p", "", preview)
            );

            if (conversation.unread) {

                bottom.appendChild(
                    createElement("span", "unread-indicator")
                );

            }

            info.append(top, role, bottom);

            item.append(avatar, info);

            item.addEventListener("click", function () {

                openConversation(conversation.id);

            });

            conversationList.appendChild(item);

        });

        updateUnreadCount();

    }

    /* =====================================
       RENDER MESSAGE HISTORY
    ===================================== */

    function renderMessageHistory() {

        const history = $("messageHistory");

        history.replaceChildren();

        if (!selectedConversation) return;

        const recipient = getRecipient(selectedConversation);

        let previousDate = "";

        selectedConversation.messages.forEach(message => {

            const currentDate =
                new Date(message.date).toDateString();

            if (currentDate !== previousDate) {

                history.appendChild(
                    createElement(
                        "div",
                        "message-date-divider",
                        formatDate(message.date)
                    )
                );

                previousDate = currentDate;

            }

            const row = createElement(
                "div",
                `message-row ${message.direction}`
            );

            if (message.direction === "received") {

                row.appendChild(
                    createElement(
                        "div",
                        `conversation-avatar ${recipient.type}-avatar`,
                        recipient.initials
                    )
                );

            }

            const bubble = createElement(
                "div",
                "message-bubble"
            );

            if (message.subject) {

                bubble.appendChild(
                    createElement(
                        "strong",
                        "message-subject",
                        message.subject
                    )
                );

            }

            bubble.appendChild(
                createElement("p", "", message.text)
            );

            const meta = createElement(
                "div",
                "message-meta"
            );

            meta.appendChild(
                createElement(
                    "span",
                    "",
                    formatTime(message.date)
                )
            );

            if (message.direction === "sent") {

                meta.appendChild(
                    createElement("span", "", "• Preview")
                );

            }

            bubble.appendChild(meta);

            row.appendChild(bubble);

            history.appendChild(row);

        });

        requestAnimationFrame(function () {

            history.scrollTop = history.scrollHeight;

        });

    }

    /* =====================================
       OPEN CONVERSATION
    ===================================== */

    function openConversation(id) {

        const conversation = conversations.find(
            item => item.id === id
        );

        if (!conversation) return;

        // Avoid silently losing an unfinished reply.
        if (
            selectedConversation &&
            selectedConversation.id !== id &&
            $("replyMessage").value.trim()
        ) {

            if (!window.confirm("Discard your unfinished reply?")) {
                return;
            }

        }

        selectedConversation = conversation;

        selectedConversation.unread = false;

        const recipient = getRecipient(conversation);

        $("messageEmptyState").hidden = true;
        $("activeConversation").hidden = false;

        $("activeConversationName").textContent =
            recipient.name;

        $("activeConversationRole").textContent =
            roleLabel(recipient.type);

        const avatar = $("activeConversationAvatar");

        avatar.textContent = recipient.initials;

        avatar.className =
            `conversation-avatar ${recipient.type}-avatar`;

        $("guestMessageNotice").hidden =
            recipient.type !== "guest";

        $("replyMessage").value = "";
        $("replyMessageStatus").hidden = true;

        updateReplyCount();

        layout.classList.add("show-conversation");

        renderMessageHistory();
        renderConversations();

    }

    /* =====================================
       INBOX AND SENT TABS
    ===================================== */

    function updateFilterButtons() {

        filterButtons.forEach(button => {

            const active =
                button.dataset.filter === currentFilter;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

            button.disabled =
                currentMailbox === "sent" &&
                button.dataset.filter === "unread";

        });

    }

    function setMailbox(mailbox) {

        currentMailbox = mailbox;
        currentFilter = "all";

        mailboxTabs.forEach(button => {

            const active =
                button.dataset.mailbox === mailbox;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        updateFilterButtons();
        renderConversations();

    }

    mailboxTabs.forEach(button => {

        button.disabled = false;

        button.addEventListener("click", function () {

            setMailbox(button.dataset.mailbox);

        });

    });

    /* =====================================
       CONVERSATION FILTER BUTTONS
    ===================================== */

    filterButtons.forEach(button => {

        button.disabled = false;

        button.addEventListener("click", function () {

            currentFilter = button.dataset.filter;

            updateFilterButtons();
            renderConversations();

        });

    });

    /* =====================================
       SEARCH CONVERSATIONS
    ===================================== */

    $("messageSearch").disabled = false;

    $("messageSearch").addEventListener(
        "input",
        renderConversations
    );

    /* =====================================
       MARK ALL AS READ
    ===================================== */

    $("markAllReadBtn").addEventListener("click", function () {

        conversations.forEach(conversation => {

            conversation.unread = false;

        });

        renderConversations();

    });

    /* =====================================
       MOBILE BACK BUTTON
    ===================================== */

    $("backToConversations").addEventListener(
        "click",
        function () {

            layout.classList.remove("show-conversation");

        }
    );

    /* =====================================
       REPLY CHARACTER COUNTER
    ===================================== */

    function updateReplyCount() {

        const length = $("replyMessage").value.length;

        $("replyCharacterCount").textContent =
            `${length} / 2000`;

        $("sendReplyBtn").disabled =
            !$("replyMessage").value.trim();

    }

    $("replyMessage").addEventListener("input", function () {

        $("replyMessageStatus").hidden = true;

        updateReplyCount();

    });

    /* =====================================
       SEND REPLY - LOCAL PREVIEW ONLY
    ===================================== */

    $("messageReplyForm").addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            if (!selectedConversation) return;

            const text = $("replyMessage").value.trim();

            if (!text || text.length > 2000) return;

            selectedConversation.messages.push({

                direction: "sent",
                text: text,
                date: new Date().toISOString()

            });

            $("replyMessage").value = "";

            $("replyMessageStatus").textContent =
                "Reply added to preview. No actual message was sent.";

            $("replyMessageStatus").classList.remove("error");

            $("replyMessageStatus").hidden = false;

            updateReplyCount();

            renderMessageHistory();
            renderConversations();

        }
    );

    /* =====================================
       COMPOSE MESSAGE MODAL
    ===================================== */

    const composeModal = $("composeMessageModal");

    const composeForm = $("composeMessageForm");

    function resetComposeForm() {

        composeForm.reset();

        $("messageRecipient").replaceChildren(
            new Option("Select recipient", "")
        );

        $("messageRecipient").disabled = true;

        $("composeCharacterCount").textContent =
            "0 / 2000";

        $("composeFormMessage").hidden = true;

    }

    $("composeMessageBtn").disabled = false;

    $("composeMessageBtn").addEventListener(
        "click",
        function () {

            resetComposeForm();

            composeModal.showModal();

            $("recipientType").focus();

        }
    );

    function closeCompose() {

        const hasDraft =
            $("messageSubject").value.trim() ||
            $("composeMessageText").value.trim();

        if (
            hasDraft &&
            !window.confirm("Discard this unfinished message?")
        ) {
            return;
        }

        composeModal.close();

        resetComposeForm();

    }

    $("closeComposeModal").addEventListener(
        "click",
        closeCompose
    );

    $("cancelComposeMessage").addEventListener(
        "click",
        closeCompose
    );

    composeModal.addEventListener("cancel", function (event) {

        event.preventDefault();

        closeCompose();

    });

    /* =====================================
       DYNAMIC RECIPIENT SELECTION
    ===================================== */

    $("recipientType").addEventListener("change", function () {

        const type = this.value;

        const select = $("messageRecipient");

        select.replaceChildren(
            new Option("Select recipient", "")
        );

        recipients.filter(recipient => {

            return recipient.type === type;

        }).forEach(recipient => {

            select.appendChild(
                new Option(recipient.name, recipient.id)
            );

        });

        select.disabled = !type;

        $("composeFormMessage").hidden = true;

    });

    /* =====================================
       COMPOSE CHARACTER COUNTER
    ===================================== */

    $("composeMessageText").addEventListener(
        "input",
        function () {

            $("composeCharacterCount").textContent =
                `${this.value.length} / 2000`;

        }
    );

    /* =====================================
       COMPOSE VALIDATION MESSAGE
    ===================================== */

    function showComposeError(message) {

        const feedback = $("composeFormMessage");

        feedback.textContent = message;

        feedback.classList.add("error");

        feedback.hidden = false;

    }

    /* =====================================
       SEND NEW MESSAGE - LOCAL PREVIEW
    ===================================== */

    composeForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const type = $("recipientType").value;

        const recipientId = $("messageRecipient").value;

        const subject = $("messageSubject").value.trim();

        const text = $("composeMessageText").value.trim();

        const recipient = recipients.find(item => {

            return item.id === recipientId &&
                item.type === type;

        });

        if (!recipient) {

            showComposeError("Please select a valid recipient.");

            return;

        }

        if (!subject || subject.length > 100) {

            showComposeError("Enter a subject of up to 100 characters.");

            return;

        }

        if (!text || text.length > 2000) {

            showComposeError("Enter a message of up to 2000 characters.");

            return;

        }

        if ($("replyMessage").value.trim()) {

            if (!window.confirm("Discard your unfinished reply before opening the new message?")) {
                return;
            }

            $("replyMessage").value = "";

        }

        let conversation = conversations.find(
            item => item.recipientId === recipientId
        );

        if (!conversation) {

            conversation = {

                id: `CON-${String(
                    conversations.length + 1
                ).padStart(3, "0")}`,

                recipientId: recipientId,

                unread: false,

                messages: []

            };

            conversations.push(conversation);

        }

        conversation.messages.push({

            direction: "sent",

            subject: subject,

            text: text,

            date: new Date().toISOString()

        });

        composeModal.close();

        resetComposeForm();

        $("messageSearch").value = "";

        setMailbox("sent");

        openConversation(conversation.id);

        $("replyMessageStatus").textContent =
            "New message added to preview. No actual delivery occurred.";

        $("replyMessageStatus").hidden = false;

    });

    /* =====================================
       CONVERSATION DETAILS MODAL
    ===================================== */

    const detailsModal = $("conversationDetailsModal");

    $("conversationDetailsBtn").addEventListener(
        "click",
        function () {

            if (!selectedConversation) return;

            const recipient = getRecipient(
                selectedConversation
            );

            const lastMessage = getLastMessage(
                selectedConversation
            );

            $("detailConversationId").textContent =
                selectedConversation.id;

            $("detailRecipientName").textContent =
                recipient.name;

            $("detailRecipientType").textContent =
                roleLabel(recipient.type);

            $("detailRecipientEmail").textContent =
                recipient.email;

            $("detailRelatedAppointment").textContent =
                recipient.appointment;

            $("detailLastMessage").textContent =
                `${formatDate(lastMessage.date)}, ${formatTime(lastMessage.date)}`;

            $("detailMessageChannel").textContent =
                recipient.type === "guest"
                    ? "Email (planned integration)"
                    : "In-system messaging (preview)";

            $("detailTotalMessages").textContent =
                selectedConversation.messages.length;

            detailsModal.showModal();

        }
    );

    $("closeConversationDetails").addEventListener(
        "click",
        function () {

            detailsModal.close();

        }
    );

    $("conversationDetailsDone").addEventListener(
        "click",
        function () {

            detailsModal.close();

        }
    );

    /* =====================================
       INITIALIZE MESSAGES
    ===================================== */

    $("sendReplyBtn").setAttribute(
        "aria-label",
        "Send reply"
    );

    $("activeConversation").hidden = true;

    $("messageEmptyState").hidden = false;

    updateReplyCount();

    setMailbox("inbox");

    refreshIcons();

});
