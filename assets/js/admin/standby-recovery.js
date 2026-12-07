
/* =========================================
   NEXSLOT - STANDBY RECOVERY
   JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const $ = id => document.getElementById(id);

    if (!$("vacancyTableBody")) return;

    const search = $("recoverySearch");
    const statusFilter = $("recoveryStatusFilter");
    const courseFilter = $("recoveryCourseFilter");
    const dateFilter = $("recoveryDateFilter");

    const vacancyModal = $("vacancyDetailsModal");
    const offerModal = $("offerDetailsModal");
    const recoveryModal = $("recoveryDetailsModal");

    let selectedVacancy = null;
    let nextOfferId = 2;

    /* =====================================
       HELPER FUNCTIONS
    ===================================== */

    function setText(id, value) {
        if ($(id)) {
            $(id).textContent = value;
        }
    }

    function initializeIcons() {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    function getRelativeDate(offset = 0) {

        const date = new Date();

        date.setDate(date.getDate() + offset);

        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");
    }

    function formatDate(value) {

        if (!value) return "—";

        const [year, month, day] =
            value.split("-").map(Number);

        return new Date(
            year, month - 1, day
        ).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric"
        });
    }

    function formatDateTime(value) {

        if (!value) return "—";

        return new Date(value).toLocaleString(
            "en-US",
            {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit"
            }
        );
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

    function createCell(content) {

        const cell = document.createElement("td");

        if (content instanceof Node) {
            cell.appendChild(content);
        } else {
            cell.textContent = content;
        }

        return cell;
    }

    function createActionButton(label, callback) {

        const button = createElement(
            "button",
            "table-action"
        );

        button.type = "button";
        button.title = label;

        button.setAttribute("aria-label", label);

        button.appendChild(createIcon("eye"));

        button.addEventListener("click", callback);

        return button;
    }

    const statusLabels = {

        urgent: "Urgent Vacancy",
        matching: "Matching Students",
        pending: "Offer Pending",
        recovered: "Recovered",
        expired: "Expired",
        accepted: "Accepted",
        declined: "Declined",
        eligible: "Eligible",
        "not-sent": "Not Sent"
    };

    function createBadge(status, label) {

        return createElement(
            "span",
            `recovery-status-badge ${status}`,
            label || statusLabels[status] || status
        );
    }

    function createScheduleCell(date, time) {

        const wrapper = createElement(
            "div",
            "recovery-schedule-cell"
        );

        wrapper.append(
            createElement("strong", "", formatDate(date)),
            createElement("span", "", time)
        );

        return wrapper;
    }

    function slotStart(vacancy) {

        return new Date(
            `${vacancy.date}T${vacancy.start}`
        ).getTime();
    }

    /* =====================================
       SAMPLE VACANCY RECORDS
    ===================================== */

    const vacancies = [

        {
            id: "VAC-001",
            originalAppointment: "APT-002",
            originalStudent: "Sample Student A",
            instructor: "Instructor B",
            course: "PDC - Automatic",
            date: getRelativeDate(0),
            start: "10:00",
            end: "12:00",
            time: "10:00 AM - 12:00 PM",
            cancellationDate: getRelativeDate(0),
            status: "urgent",
            activity: [
                {
                    title: "Appointment Canceled",
                    description:
                        "Original student canceled the appointment.",
                    status: "urgent",
                    icon: "calendar-x",
                    time: Date.now() - 3600000
                },
                {
                    title: "Urgent Vacancy Created",
                    description:
                        "Instructor schedule marked for standby recovery.",
                    status: "urgent",
                    icon: "calendar-clock",
                    time: Date.now() - 3500000
                }
            ]
        },

        {
            id: "VAC-002",
            originalAppointment: "APT-005",
            originalStudent: "Sample Student B",
            instructor: "Instructor C",
            course: "PDC - Manual",
            date: getRelativeDate(1),
            start: "15:00",
            end: "17:00",
            time: "3:00 PM - 5:00 PM",
            cancellationDate: getRelativeDate(0),
            status: "pending",
            activity: [
                {
                    title: "Appointment Canceled",
                    description:
                        "An eligible appointment was canceled.",
                    status: "urgent",
                    icon: "calendar-x",
                    time: Date.now() - 7200000
                },
                {
                    title: "Eligible Student Identified",
                    description:
                        "Mark Garcia matched the alternative schedule.",
                    status: "matching",
                    icon: "users",
                    time: Date.now() - 1800000
                },
                {
                    title: "Standby Offer Created",
                    description:
                        "A simulated offer was created for Mark Garcia.",
                    status: "pending",
                    icon: "bell-ring",
                    time: Date.now() - 300000
                }
            ]
        },

        {
            id: "VAC-003",
            originalAppointment: "APT-016",
            originalStudent: "Sample Student C",
            instructor: "Instructor A",
            course: "PDC - Motorcycle",
            date: getRelativeDate(1),
            start: "13:00",
            end: "15:00",
            time: "1:00 PM - 3:00 PM",
            cancellationDate: getRelativeDate(-1),
            status: "recovered",
            activity: []
        }

    ];

    /* =====================================
       SAMPLE STANDBY STUDENTS
    ===================================== */

    const standbyStudents = [

        {
            id: "STU-001",
            name: "Sofia Ramos",
            type: "Guest",
            appointment: "APT-008",
            course: "PDC - Automatic",
            alternativeDate: getRelativeDate(0),
            alternativeStart: "10:00",
            alternativeEnd: "12:00",
            alternativeTime: "10:00 AM - 12:00 PM",
            optedIn: true,
            status: "confirmed"
        },

        {
            id: "STU-002",
            name: "Isabel Mendoza",
            type: "Guest",
            appointment: "APT-017",
            course: "PDC - Automatic",
            alternativeDate: getRelativeDate(0),
            alternativeStart: "10:00",
            alternativeEnd: "12:00",
            alternativeTime: "10:00 AM - 12:00 PM",
            optedIn: true,
            status: "confirmed"
        },

        {
            id: "STU-003",
            name: "Mark Garcia",
            type: "Registered",
            appointment: "APT-007",
            course: "PDC - Manual",
            alternativeDate: getRelativeDate(1),
            alternativeStart: "15:00",
            alternativeEnd: "17:00",
            alternativeTime: "3:00 PM - 5:00 PM",
            optedIn: true,
            status: "confirmed"
        },

        {
            id: "STU-004",
            name: "Alex Reyes",
            type: "Registered",
            appointment: "APT-004",
            course: "PDC - Motorcycle",
            alternativeDate: getRelativeDate(1),
            alternativeStart: "13:00",
            alternativeEnd: "15:00",
            alternativeTime: "1:00 PM - 3:00 PM",
            optedIn: false,
            status: "confirmed"
        }

    ];

    /* =====================================
       SAMPLE CONFIRMED SCHEDULES
       USED FOR CONFLICT CHECKING
    ===================================== */

    const confirmedSchedules = [

        {
            appointment: "APT-001",
            student: "Juan Dela Cruz",
            instructor: "Instructor A",
            date: getRelativeDate(0),
            start: "08:00",
            end: "10:00"
        },

        {
            appointment: "APT-004",
            student: "Alex Reyes",
            instructor: "Instructor A",
            date: getRelativeDate(1),
            start: "13:00",
            end: "15:00"
        },

        {
            appointment: "APT-007",
            student: "Mark Garcia",
            instructor: "Instructor A",
            date: getRelativeDate(3),
            start: "10:00",
            end: "12:00"
        },

        {
            appointment: "APT-008",
            student: "Sofia Ramos",
            instructor: "Instructor C",
            date: getRelativeDate(4),
            start: "13:00",
            end: "15:00"
        },

        {
            appointment: "APT-017",
            student: "Isabel Mendoza",
            instructor: "Instructor B",
            date: getRelativeDate(2),
            start: "10:00",
            end: "12:00"
        }

    ];

    /* =====================================
       SAMPLE STANDBY OFFERS
    ===================================== */

    const offers = [

        {
            id: "OFR-001",
            vacancyId: "VAC-002",
            studentId: "STU-003",
            student: "Mark Garcia",
            course: "PDC - Manual",
            date: getRelativeDate(1),
            time: "3:00 PM - 5:00 PM",
            channel: "Simulated In-System Notification",
            created: Date.now() - 300000,
            expiration: Math.min(
                Date.now() + 1500000,
                slotStart(vacancies[1])
            ),
            status: "pending",
            responseDate: null
        }

    ];

    /* =====================================
       SAMPLE RECOVERY HISTORY
    ===================================== */

    const recoveryHistory = [

        {
            id: "REC-001",
            vacancyId: "VAC-003",
            originalAppointment: "APT-016",
            replacementAppointment: "APT-004",
            instructor: "Instructor A",
            student: "Alex Reyes",
            course: "PDC - Motorcycle",
            date: getRelativeDate(1),
            time: "1:00 PM - 3:00 PM",
            recoveryDate: getRelativeDate(0),
            status: "recovered"
        }

    ];

    /* =====================================
       CHECK ACTIVE VACANCY
    ===================================== */

    function isActiveVacancy(vacancy) {

        return [

            "urgent",
            "matching",
            "pending"

        ].includes(vacancy.status) &&

        slotStart(vacancy) > Date.now();
    }

    /* =====================================
       SCHEDULE CONFLICT VALIDATION
    ===================================== */

    function hasScheduleConflict(student, vacancy) {

        return confirmedSchedules.some(schedule => {

            const sameDate =
                schedule.date === vacancy.date;

            const overlappingTime =
                schedule.start < vacancy.end &&
                schedule.end > vacancy.start;

            const sameInstructor =
                schedule.instructor === vacancy.instructor;

            const sameStudent =
                schedule.student === student.name;

            return sameDate &&
                overlappingTime &&
                (sameInstructor || sameStudent);
        });
    }

    /* =====================================
       AUTOMATIC ELIGIBLE STUDENT MATCHING
    ===================================== */

    function getEligibleStudents(vacancy) {

        if (!isActiveVacancy(vacancy)) {
            return [];
        }

        return standbyStudents.filter(student => {

            const matchingCourse =
                student.course === vacancy.course;

            const matchingDate =
                student.alternativeDate === vacancy.date;

            const matchingTime =
                student.alternativeStart === vacancy.start &&
                student.alternativeEnd === vacancy.end;

            const activeAppointment =
                student.status === "confirmed";

            const previousOffer = offers.find(offer =>

                offer.vacancyId === vacancy.id &&

                offer.studentId === student.id
            );

            const alreadyRejected =
                previousOffer &&
                ["declined", "expired"].includes(
                    previousOffer.status
                );

            return student.optedIn &&
                activeAppointment &&
                matchingCourse &&
                matchingDate &&
                matchingTime &&
                !alreadyRejected &&
                !hasScheduleConflict(student, vacancy);
        });
    }

    /* =====================================
       OFFER AND VACANCY EXPIRATION
    ===================================== */

    function updateExpirations() {

        const now = Date.now();

        offers.forEach(offer => {

            if (
                offer.status === "pending" &&
                now >= offer.expiration
            ) {

                offer.status = "expired";

                const vacancy = vacancies.find(
                    item => item.id === offer.vacancyId
                );

                if (vacancy) {

                    vacancy.activity.push({
                        title: "Standby Offer Expired",
                        description:
                            `${offer.student}'s simulated offer expired.`,
                        status: "expired",
                        icon: "clock",
                        time: now
                    });
                }
            }
        });

        vacancies.forEach(vacancy => {

            if (
                vacancy.status === "recovered" ||
                vacancy.status === "expired"
            ) return;

            if (now >= slotStart(vacancy)) {

                vacancy.status = "expired";

                vacancy.activity.push({
                    title: "Recovery Period Ended",
                    description:
                        "The vacant schedule is no longer available.",
                    status: "expired",
                    icon: "calendar-off",
                    time: now
                });

                recoveryHistory.push({

                    id: "REC-" + String(
                        recoveryHistory.length + 1
                    ).padStart(3, "0"),

                    vacancyId: vacancy.id,
                    originalAppointment:
                        vacancy.originalAppointment,
                    replacementAppointment: "Not Assigned",
                    instructor: vacancy.instructor,
                    student: "Not Assigned",
                    course: vacancy.course,
                    date: vacancy.date,
                    time: vacancy.time,
                    recoveryDate: getRelativeDate(),
                    status: "expired"
                });

                return;
            }

            const pendingOffer = offers.some(offer =>

                offer.vacancyId === vacancy.id &&

                offer.status === "pending"
            );

            if (pendingOffer) {

                vacancy.status = "pending";

            } else if (vacancy.status === "pending") {

                vacancy.status = "urgent";
            }
        });
    }

    /* =====================================
       AUTOMATIC STATISTICS
    ===================================== */

    function updateStatistics() {

        const activeVacancies =
            vacancies.filter(isActiveVacancy);

        const eligibleIds = new Set();

        activeVacancies.forEach(vacancy => {

            getEligibleStudents(vacancy)
                .forEach(student => {

                    eligibleIds.add(student.id);
                });
        });

        const pendingOffers = offers.filter(
            offer => offer.status === "pending"
        );

        const currentMonth =
            getRelativeDate().slice(0, 7);

        const recoveredThisMonth =
            recoveryHistory.filter(record =>

                record.status === "recovered" &&

                record.recoveryDate.startsWith(
                    currentMonth
                )
            );

        setText(
            "urgentVacancyCount",
            activeVacancies.length
        );

        setText(
            "eligibleStudentCount",
            eligibleIds.size
        );

        setText(
            "pendingOfferCount",
            pendingOffers.length
        );

        setText(
            "recoveredAppointmentCount",
            recoveredThisMonth.length
        );
    }

    /* =====================================
       SEARCH AND FILTER VACANCIES
    ===================================== */

    function getFilteredVacancies() {

        const keyword =
            search.value.trim().toLowerCase();

        return vacancies.filter(vacancy => {

            const searchableText = [

                vacancy.id,
                vacancy.instructor,
                vacancy.course,
                vacancy.originalAppointment

            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(keyword);

            const matchesStatus =
                statusFilter.value === "all"
                    ? isActiveVacancy(vacancy)
                    : vacancy.status === statusFilter.value;

            const matchesCourse =
                courseFilter.value === "all" ||
                vacancy.course === courseFilter.value;

            const matchesDate =
                !dateFilter.value ||
                vacancy.date === dateFilter.value;

            return matchesSearch &&
                matchesStatus &&
                matchesCourse &&
                matchesDate;
        });
    }

    /* =====================================
       RENDER VACANCY TABLE
    ===================================== */

    function renderVacancies() {

        const records = getFilteredVacancies();

        const body = $("vacancyTableBody");

        body.replaceChildren();

        records.forEach(vacancy => {

            const row = createElement(
                "tr",
                `appointment-row ${vacancy.status}-row`
            );

            const eligible =
                getEligibleStudents(vacancy);

            row.append(

                createCell(vacancy.id),

                createCell(vacancy.instructor),

                createCell(vacancy.course),

                createCell(
                    createScheduleCell(
                        vacancy.date,
                        vacancy.time
                    )
                ),

                createCell(
                    `${eligible.length} Student(s)`
                ),

                createCell(
                    createBadge(vacancy.status)
                ),

                createCell(
                    createActionButton(
                        `View ${vacancy.id}`,
                        () => openVacancyDetails(vacancy)
                    )
                )
            );

            body.appendChild(row);
        });

        $("vacancyEmptyState").hidden =
            records.length !== 0;

        setText(
            "vacancyRecordsSummary",
            `${records.length} matching vacancy records`
        );

        setText(
            "vacancyRecordCount",
            `Showing ${records.length} sample vacancies`
        );

        initializeIcons();
    }

    /* =====================================
       RENDER STANDBY OFFERS
    ===================================== */

    function renderOffers() {

        const body = $("standbyOffersBody");

        body.replaceChildren();

        offers.forEach(offer => {

            const row = createElement(
                "tr",
                `appointment-row ${offer.status}-row`
            );

            row.append(

                createCell(offer.id),

                createCell(offer.vacancyId),

                createCell(offer.student),

                createCell("Simulated Offer"),

                createCell(
                    formatDateTime(offer.expiration)
                ),

                createCell(
                    createBadge(
                        offer.status,
                        offer.status === "pending"
                            ? "Pending"
                            : undefined
                    )
                ),

                createCell(
                    createActionButton(
                        `View ${offer.id}`,
                        () => openOfferDetails(offer)
                    )
                )
            );

            body.appendChild(row);
        });

        $("standbyOffersEmptyState").hidden =
            offers.length !== 0;

        setText(
            "standbyOfferRecordCount",
            `Showing ${offers.length} sample offers`
        );

        initializeIcons();
    }

    /* =====================================
       RENDER RECOVERY HISTORY
    ===================================== */

    function renderRecoveryHistory() {

        const body = $("recoveryHistoryBody");

        body.replaceChildren();

        recoveryHistory.forEach(record => {

            const row = createElement(
                "tr",
                `appointment-row ${record.status}-row`
            );

            row.append(

                createCell(record.id),

                createCell(record.vacancyId),

                createCell(record.instructor),

                createCell(record.student),

                createCell(
                    createScheduleCell(
                        record.date,
                        record.time
                    )
                ),

                createCell(
                    createBadge(record.status)
                ),

                createCell(
                    createActionButton(
                        `View ${record.id}`,
                        () => openRecoveryDetails(record)
                    )
                )
            );

            body.appendChild(row);
        });

        $("recoveryHistoryEmptyState").hidden =
            recoveryHistory.length !== 0;

        setText(
            "recoveryHistoryCount",
            `Showing ${recoveryHistory.length} sample recovery records`
        );

        initializeIcons();
    }

    /* =====================================
       ELIGIBLE STUDENTS TABLE
    ===================================== */

    function renderEligibleStudents(vacancy) {

        const students =
            getEligibleStudents(vacancy);

        const body = $("eligibleStudentsBody");

        body.replaceChildren();

        students.forEach(student => {

            const row = document.createElement("tr");

            const nameWrapper = createElement(
                "div",
                "eligible-student-cell"
            );

            const initials = student.name
                .split(" ")
                .slice(0, 2)
                .map(word => word.charAt(0))
                .join("")
                .toUpperCase();

            nameWrapper.append(

                createElement(
                    "div",
                    "eligible-student-avatar",
                    initials
                ),

                createElement(
                    "strong",
                    "",
                    student.name
                )
            );

            const existingOffer = offers.find(offer =>

                offer.vacancyId === vacancy.id &&

                offer.studentId === student.id
            );

            const offerStatus = existingOffer
                ? existingOffer.status
                : "not-sent";

            row.append(

                createCell(nameWrapper),

                createCell(student.type),

                createCell(student.appointment),

                createCell(
                    createScheduleCell(
                        student.alternativeDate,
                        student.alternativeTime
                    )
                ),

                createCell(createBadge("eligible")),

                createCell(createBadge(offerStatus))
            );

            body.appendChild(row);
        });

        $("eligibleStudentsEmptyState").hidden =
            students.length !== 0;

        body.closest(".table-wrapper").hidden =
            students.length === 0;

        setText(
            "detailEligibleCount",
            students.length
        );
    }

    /* =====================================
       RECOVERY ACTIVITY TIMELINE
    ===================================== */

    function renderActivity(vacancy) {

        const container =
            $("recoveryActivityList");

        container.replaceChildren();

        if (!vacancy.activity.length) {

            container.appendChild(
                createElement(
                    "p",
                    "",
                    "No recovery activity available."
                )
            );

            return;
        }

        vacancy.activity.forEach(activity => {

            const item = createElement(
                "div",
                "recovery-activity-item"
            );

            const icon = createElement(
                "div",
                `recovery-activity-icon ${activity.status}`
            );

            icon.appendChild(
                createIcon(activity.icon)
            );

            const content = createElement(
                "div",
                "recovery-activity-content"
            );

            content.append(

                createElement(
                    "h5",
                    "",
                    activity.title
                ),

                createElement(
                    "p",
                    "",
                    activity.description
                ),

                createElement(
                    "small",
                    "",
                    formatDateTime(activity.time)
                )
            );

            item.append(icon, content);

            container.appendChild(item);
        });
    }

    /* =====================================
       VACANCY DETAILS MODAL
    ===================================== */

    function populateVacancyDetails(vacancy) {

        setText("detailVacancyId", vacancy.id);

        setText(
            "detailOriginalAppointment",
            vacancy.originalAppointment
        );

        setText(
            "detailOriginalStudent",
            vacancy.originalStudent
        );

        setText(
            "detailVacancyInstructor",
            vacancy.instructor
        );

        setText(
            "detailVacancyCourse",
            vacancy.course
        );

        setText(
            "detailVacancyDate",
            formatDate(vacancy.date)
        );

        setText(
            "detailVacancyTime",
            vacancy.time
        );

        setText(
            "detailCancellationDate",
            formatDate(vacancy.cancellationDate)
        );

        setText(
            "detailVacancyStatus",
            statusLabels[vacancy.status]
        );

        renderEligibleStudents(vacancy);

        renderActivity(vacancy);

        $("previewMatchingBtn").disabled =
            !isActiveVacancy(vacancy);

        initializeIcons();
    }

    function openVacancyDetails(vacancy) {

        updateExpirations();

        selectedVacancy = vacancy;

        populateVacancyDetails(vacancy);

        vacancyModal.showModal();

        vacancyModal.scrollTop = 0;
    }

    /* =====================================
       PREVIEW AUTOMATED MATCHING
    ===================================== */

    $("previewMatchingBtn")
        .addEventListener("click", function () {

            if (!selectedVacancy) return;

            updateExpirations();

            const vacancy = selectedVacancy;

            if (!isActiveVacancy(vacancy)) {

                alert("This vacancy is no longer active.");

                refreshInterface();

                return;
            }

            const students =
                getEligibleStudents(vacancy);

            /* PREVENT MULTIPLE PENDING OFFERS
               FOR THE SAME VACANCY */

            const existingPendingOffer =
                offers.some(offer =>

                    offer.vacancyId === vacancy.id &&

                    offer.status === "pending"
                );

            if (existingPendingOffer) {

                alert(
                    "This vacancy already has a pending standby offer."
                );

                refreshInterface();

                return;
            }

            /* FIND STUDENTS WITHOUT PREVIOUS OFFERS
               OR OTHER ACTIVE OFFERS */

            const availableStudents =
                students.filter(student => {

                    return !offers.some(offer =>

                        offer.studentId === student.id &&

                        (
                            offer.vacancyId === vacancy.id ||

                            offer.status === "pending"
                        )
                    );
                });

            vacancy.activity.push({

                title: "Student Matching Preview",

                description:
                    `${students.length} eligible student(s) identified.`,

                status: "matching",

                icon: "users",

                time: Date.now()
            });

            if (!availableStudents.length) {

                vacancy.status = "urgent";

                alert(
                    "No additional eligible students are available for a new offer."
                );

                refreshInterface();

                return;
            }

            /* SAMPLE SEQUENTIAL OFFER */

            const student = availableStudents[0];

            const created = Date.now();

            // Demo offer duration: 30 minutes.
            // Never extends beyond the schedule start.

            const expiration = Math.min(

                created + (30 * 60 * 1000),

                slotStart(vacancy)
            );

            if (expiration <= created) {

                refreshInterface();

                return;
            }

            const newOffer = {

                id: "OFR-" +
                    String(nextOfferId++)
                        .padStart(3, "0"),

                vacancyId: vacancy.id,

                studentId: student.id,

                student: student.name,

                course: vacancy.course,

                date: vacancy.date,

                time: vacancy.time,

                channel:
                    student.type === "Guest"
                        ? "Simulated Email"
                        : "Simulated In-System Notification",

                created,

                expiration,

                status: "pending",

                responseDate: null
            };

            offers.push(newOffer);

            vacancy.status = "pending";

            vacancy.activity.push({

                title: "Standby Offer Created",

                description:
                    `A simulated offer was created for ${student.name}. No actual notification was sent.`,

                status: "pending",

                icon: "bell-ring",

                time: created
            });

            refreshInterface();

            alert(
                `Matching preview completed. A sample standby offer was created for ${student.name}.`
            );
        });

    /* =====================================
       STANDBY OFFER DETAILS
    ===================================== */

    function populateOfferDetails(offer) {

        setText("detailOfferId", offer.id);

        setText(
            "detailOfferVacancy",
            offer.vacancyId
        );

        setText(
            "detailOfferStudent",
            offer.student
        );

        setText(
            "detailOfferCourse",
            offer.course
        );

        setText(
            "detailOfferSchedule",
            `${formatDate(offer.date)} | ${offer.time}`
        );

        setText(
            "detailOfferChannel",
            offer.channel
        );

        setText(
            "detailOfferCreated",
            formatDateTime(offer.created)
        );

        setText(
            "detailOfferExpiration",
            formatDateTime(offer.expiration)
        );

        setText(
            "detailOfferResponse",
            offer.status === "pending"
                ? "Awaiting Student Response"
                : statusLabels[offer.status]
        );

        setText(
            "detailOfferResponseDate",
            formatDateTime(offer.responseDate)
        );
    }

    let selectedOffer = null;

    function openOfferDetails(offer) {

        updateExpirations();

        selectedOffer = offer;

        populateOfferDetails(offer);

        offerModal.showModal();

        offerModal.scrollTop = 0;
    }

    /* =====================================
       RECOVERY HISTORY DETAILS
    ===================================== */

    function openRecoveryDetails(record) {

        setText(
            "detailRecoveryId",
            record.id
        );

        setText(
            "detailRecoveryVacancy",
            record.vacancyId
        );

        setText(
            "detailRecoveryOriginal",
            record.originalAppointment
        );

        setText(
            "detailRecoveryReplacement",
            record.replacementAppointment
        );

        setText(
            "detailRecoveryInstructor",
            record.instructor
        );

        setText(
            "detailRecoveryStudent",
            record.student
        );

        setText(
            "detailRecoveryCourse",
            record.course
        );

        setText(
            "detailRecoverySchedule",
            `${formatDate(record.date)} | ${record.time}`
        );

        setText(
            "detailRecoveryDate",
            formatDate(record.recoveryDate)
        );

        setText(
            "detailRecoveryResult",
            statusLabels[record.status]
        );

        recoveryModal.showModal();

        recoveryModal.scrollTop = 0;
    }

    /* =====================================
       FILTER EVENTS
    ===================================== */

    search.addEventListener(
        "input",
        renderVacancies
    );

    statusFilter.addEventListener(
        "change",
        renderVacancies
    );

    courseFilter.addEventListener(
        "change",
        renderVacancies
    );

    dateFilter.addEventListener(
        "change",
        renderVacancies
    );

    $("resetRecoveryFilters")
        .addEventListener("click", function () {

            search.value = "";

            statusFilter.value = "all";

            courseFilter.value = "all";

            dateFilter.value = "";

            renderVacancies();
        });

    /* =====================================
       CLOSE MODALS
    ===================================== */

    const modalControls = [

        ["closeVacancyDetails", vacancyModal],

        ["vacancyDetailsDone", vacancyModal],

        ["closeOfferDetails", offerModal],

        ["offerDetailsDone", offerModal],

        ["closeRecoveryDetails", recoveryModal],

        ["recoveryDetailsDone", recoveryModal]

    ];

    modalControls.forEach(([id, modal]) => {

        $(id).addEventListener("click", () => {

            modal.close();
        });
    });

    vacancyModal.addEventListener("close", () => {

        selectedVacancy = null;
    });

    offerModal.addEventListener("close", () => {

        selectedOffer = null;
    });

    /* =====================================
       REFRESH ALL INTERFACE DATA
    ===================================== */

    function refreshInterface() {

        updateExpirations();

        updateStatistics();

        renderVacancies();

        renderOffers();

        renderRecoveryHistory();

        if (vacancyModal.open && selectedVacancy) {

            populateVacancyDetails(selectedVacancy);
        }

        if (offerModal.open && selectedOffer) {

            populateOfferDetails(selectedOffer);
        }

        initializeIcons();
    }

    /* =====================================
       ENABLE INTERFACE CONTROLS
    ===================================== */

    const controls = [

        "recoverySearch",

        "recoveryStatusFilter",

        "recoveryCourseFilter",

        "recoveryDateFilter",

        "resetRecoveryFilters"

    ];

    controls.forEach(id => {

        if ($(id)) {
            $(id).disabled = false;
        }
    });

    /* =====================================
       INITIALIZE STANDBY RECOVERY
    ===================================== */

    refreshInterface();

    /* CHECK EXPIRATIONS EVERY 30 SECONDS */

    setInterval(refreshInterface, 30000);

});
