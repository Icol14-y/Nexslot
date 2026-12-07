
/* =========================================
   NEXSLOT - APPOINTMENT MANAGEMENT
   JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       GET HTML ELEMENTS
    ===================================== */

    const searchInput =
        document.getElementById("appointmentSearch");

    const statusFilter =
        document.getElementById("statusFilter");

    const courseFilter =
        document.getElementById("courseFilter");

    const instructorFilter =
        document.getElementById("instructorFilter");

    const dateFilter =
        document.getElementById("dateFilter");

    const studentTypeFilter =
        document.getElementById("studentTypeFilter");

    const resetFiltersBtn =
        document.getElementById("resetFilters");

    const recordsTableBody =
        document.getElementById("recordsTableBody");

    const recordsEmptyState =
        document.getElementById("recordsEmptyState");

    const recordsSummary =
        document.getElementById("recordsSummary");

const recordsExpand =
    document.getElementById("recordsExpand");

const seeAllRecordsBtn =
    document.getElementById("seeAllRecords");

    const recordDetailsModal =
        document.getElementById("recordDetailsModal");

    const closeRecordModalBtn =
        document.getElementById("closeRecordModal");

    const recordModalDone =
        document.getElementById("recordModalDone");

    const recordHistory =
        document.getElementById("recordHistory");


    if (!recordsTableBody) return;


    /* =====================================
       INITIALIZE ICONS
    ===================================== */

    function initializeIcons() {

        if (window.lucide) {

            window.lucide.createIcons();

        }

    }


    /* =====================================
       DATE FUNCTIONS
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


    function getRelativeDate(offset) {

        const date = new Date();

        date.setDate(date.getDate() + offset);

        return getDateKey(date);

    }


    function formatDate(dateKey) {

        if (!dateKey) return "Not Available";

        const [year, month, day] =
            dateKey.split("-").map(Number);

        return new Date(
            year,
            month - 1,
            day
        ).toLocaleDateString("en-US", {

            month: "short",
            day: "numeric",
            year: "numeric"

        });

    }


    function formatCurrency(amount) {

        if (amount === null) {

            return "Not Applicable";

        }

        return new Intl.NumberFormat("en-PH", {

            style: "currency",
            currency: "PHP"

        }).format(amount);

    }


    /* =====================================
       APPOINTMENT STATUS LABELS
    ===================================== */

    const statusLabels = {

        pending: "Pending",

        confirmed: "Confirmed",

        urgent: "Urgent Vacancy",

        completed: "Completed",

        rescheduled: "Rescheduled",

        canceled: "Canceled"

    };


    /* =====================================
       PAYMENT STATUS LABELS
    ===================================== */

const paymentLabels = {

    paid: "Paid"

};


    /* =====================================
       STUDENT TYPE LABELS
    ===================================== */

    const studentTypeLabels = {

        registered: "Registered Student",

        guest: "Guest Student",

        vacancy: "Student Cancellation"

    };


    /* =====================================
       SAMPLE APPOINTMENT RECORDS

       These are temporary frontend records.
       No actual payments or bookings exist.
    ===================================== */

    const appointments = [

        {
            reference: "APT-001",
            student: "Juan Dela Cruz",
            studentType: "registered",
            initials: "JD",
            contact: "Sample contact",
            email: "juan@example.com",
            course: "PDC - Manual",
            instructor: "Instructor A",
            date: getRelativeDate(0),
            time: "8:00 AM - 10:00 AM",
            amount: 4000,
            paymentMethod: "Cash",
            paymentStatus: "paid",
            status: "confirmed",
            alternative: "Not Selected"
        },

        {
            reference: "VAC-001",
            student: "Vacant Schedule",
            studentType: "vacancy",
            initials: "",
            contact: "Not Applicable",
            email: "Not Applicable",
            course: "PDC - Automatic",
            instructor: "Instructor B",
            date: getRelativeDate(0),
            time: "10:00 AM - 12:00 PM",
            amount: 4500,
paymentMethod: "GCash",
paymentStatus: "paid",
            status: "urgent",
            alternative: "Available for Standby Recovery"
        },

        {
            reference: "APT-003",
            student: "Maria Santos",
            studentType: "guest",
            initials: "MS",
            contact: "Sample contact",
            email: "maria@example.com",
            course: "PDC - Manual",
            instructor: "Instructor C",
            date: getRelativeDate(0),
            time: "8:00 AM - 10:00 AM",
            amount: 4000,
            paymentMethod: "GCash",
            paymentStatus: "paid",
            status: "completed",
            alternative: "Not Selected"
        },

        {
            reference: "APT-004",
            student: "Alex Reyes",
            studentType: "registered",
            initials: "AR",
            contact: "Sample contact",
            email: "alex@example.com",
            course: "PDC - Motorcycle",
            instructor: "Instructor A",
            date: getRelativeDate(1),
            time: "1:00 PM - 3:00 PM",
            amount: 2000,
            paymentMethod: "Maya",
            paymentStatus: "paid",
            status: "confirmed",
            alternative: "Not Selected"
        },

        {
            reference: "VAC-002",
            student: "Vacant Schedule",
            studentType: "vacancy",
            initials: "",
            contact: "Not Applicable",
            email: "Not Applicable",
            course: "PDC - Manual",
            instructor: "Instructor C",
            date: getRelativeDate(1),
            time: "3:00 PM - 5:00 PM",
            amount: 4000,
paymentMethod: "Maya",
paymentStatus: "paid",
            status: "urgent",
            alternative: "Available for Standby Recovery"
        },

        {
            reference: "APT-006",
            student: "Angela Cruz",
            studentType: "guest",
            initials: "AC",
            contact: "Sample contact",
            email: "angela@example.com",
            course: "PDC - Automatic",
            instructor: "Instructor B",
            date: getRelativeDate(-1),
            time: "8:00 AM - 10:00 AM",
            amount: 4500,
            paymentMethod: "Cash",
            paymentStatus: "paid",
            status: "completed",
            alternative: "Not Selected"
        },

        {
            reference: "APT-007",
            student: "Mark Garcia",
            studentType: "registered",
            initials: "MG",
            contact: "Sample contact",
            email: "mark@example.com",
            course: "PDC - Manual",
            instructor: "Instructor A",
            date: getRelativeDate(3),
            time: "10:00 AM - 12:00 PM",
            amount: 4000,
            paymentMethod: "Bank Transfer",
            paymentStatus: "paid",
            status: "confirmed",
            alternative: "Not Selected"
        },

        {
            reference: "APT-008",
            student: "Sofia Ramos",
            studentType: "guest",
            initials: "SR",
            contact: "Sample contact",
            email: "sofia@example.com",
            course: "PDC - Automatic",
            instructor: "Instructor C",
            date: getRelativeDate(4),
            time: "1:00 PM - 3:00 PM",
            amount: 4500,
            paymentMethod: "Credit/Debit Card",
            paymentStatus: "paid",
            status: "confirmed",
            alternative: "Not Selected"
        },

        {
            reference: "APT-009",
            student: "Daniel Flores",
            studentType: "registered",
            initials: "DF",
            contact: "Sample contact",
            email: "daniel@example.com",
            course: "PDC - Manual",
            instructor: "Unassigned",
            date: getRelativeDate(5),
            time: "Pending Confirmation",
            amount: 4000,
            paymentMethod: "Cash",
            paymentStatus: "unpaid",
            status: "pending",
            alternative: "Not Selected"
        },

        {
            reference: "APT-010",
            student: "Isabel Mendoza",
            studentType: "guest",
            initials: "IM",
            contact: "Sample contact",
            email: "isabel@example.com",
            course: "PDC - Automatic",
            instructor: "Instructor B",
            date: getRelativeDate(-2),
            time: "10:00 AM - 12:00 PM",
            amount: 4500,
            paymentMethod: "GCash",
            paymentStatus: "paid",
            status: "canceled",
            alternative: "Not Applicable"
        },

        {
            reference: "APT-011",
            student: "Joshua Lim",
            studentType: "registered",
            initials: "JL",
            contact: "Sample contact",
            email: "joshua@example.com",
            course: "PDC - Motorcycle",
            instructor: "Instructor C",
            date: getRelativeDate(6),
            time: "3:00 PM - 5:00 PM",
            amount: 2000,
            paymentMethod: "Maya",
            paymentStatus: "paid",
            status: "rescheduled",
            alternative: "Not Selected"
        },

        {
            reference: "APT-012",
            student: "Ella Torres",
            studentType: "guest",
            initials: "ET",
            contact: "Sample contact",
            email: "ella@example.com",
            course: "TDC",
            instructor: "Unassigned",
            date: "",
            time: "Pending Schedule",
            amount: 1000,
            paymentMethod: "Bank Transfer",
            paymentStatus: "verification",
            status: "pending",
            alternative: "Not Applicable"
        }

    ];


/* =====================================
   APPOINTMENT RECORDS DISPLAY STATE
===================================== */

const previewLimit = 5;

let showAllRecords = false;

let filteredAppointments = [...appointments];


    /* =====================================
       CREATE ICON
    ===================================== */

    function createIcon(iconName) {

        const icon = document.createElement("i");

        icon.setAttribute("data-lucide", iconName);

        return icon;

    }


    /* =====================================
       CREATE STANDARD TABLE CELL
    ===================================== */

    function createTableCell(value) {

        const cell = document.createElement("td");

        cell.textContent = value;

        return cell;

    }


    /* =====================================
       CREATE STUDENT CELL
    ===================================== */

    function createStudentCell(appointment) {

        const cell = document.createElement("td");

        const wrapper = document.createElement("div");

        wrapper.className = "student-cell";


        const avatar = document.createElement("div");

        avatar.className = "student-avatar";


        if (appointment.studentType === "vacancy") {

            avatar.classList.add("vacancy-avatar");

            avatar.appendChild(
                createIcon("user-round-x")
            );

        } else {

            avatar.textContent = appointment.initials;

        }


        if (appointment.status === "completed") {

            avatar.classList.add("completed-avatar");

        }


        const information =
            document.createElement("div");

        const name =
            document.createElement("strong");

        const type =
            document.createElement("span");


        name.textContent = appointment.student;

        type.textContent =
            studentTypeLabels[appointment.studentType];


        information.append(name, type);

        wrapper.append(avatar, information);

        cell.appendChild(wrapper);


        return cell;

    }


    /* =====================================
       CREATE DATE AND TIME CELL
    ===================================== */

    function createScheduleCell(appointment) {

        const cell = document.createElement("td");

        const wrapper = document.createElement("div");

        wrapper.className = "schedule-cell";


        const date = document.createElement("strong");

        date.textContent =
            formatDate(appointment.date);


        const time = document.createElement("span");

        time.textContent = appointment.time;


        wrapper.append(date, time);

        cell.appendChild(wrapper);


        return cell;

    }


 function createPaymentCell(appointment) {

    const cell = document.createElement("td");

    const wrapper = document.createElement("div");

    wrapper.className = "payment-cell";


    const badge = document.createElement("span");

    badge.className =
        `payment-badge ${appointment.paymentStatus}`;

    badge.textContent =
        paymentLabels[appointment.paymentStatus];


    const method = document.createElement("small");

    method.textContent = appointment.paymentMethod;


    wrapper.append(badge, method);


    if (appointment.status === "urgent") {

        const note = document.createElement("small");

        note.textContent = "Original booking";

        wrapper.appendChild(note);

    }


    cell.appendChild(wrapper);

    return cell;

}
    /* =====================================
       CREATE STATUS CELL
    ===================================== */

    function createStatusCell(appointment) {

        const cell = document.createElement("td");

        const badge = document.createElement("span");


        badge.className =
            `status-badge ${appointment.status}`;

        badge.textContent =
            statusLabels[appointment.status];


        cell.appendChild(badge);


        return cell;

    }


    /* =====================================
       CREATE VIEW DETAILS BUTTON
    ===================================== */

    function createActionCell(appointment) {

        const cell = document.createElement("td");

        const button = document.createElement("button");


        button.type = "button";

        button.className = "table-action";

        button.title = "View Details";

        button.setAttribute(

            "aria-label",

            `View details for ${appointment.reference}`

        );


        button.appendChild(
            createIcon("eye")
        );


        button.addEventListener("click", function () {

            openRecordDetails(appointment);

        });


        cell.appendChild(button);


        return cell;

    }


function renderAppointments() {

    recordsTableBody.replaceChildren();

    const totalRecords =
        filteredAppointments.length;

    const visibleAppointments =
        showAllRecords
            ? filteredAppointments
            : filteredAppointments.slice(0, previewLimit);


    /* RENDER APPOINTMENT ROWS */

    visibleAppointments.forEach(function (appointment) {

        const row = document.createElement("tr");

        row.className =
            `appointment-row ${appointment.status}-row`;

        row.dataset.reference =
            appointment.reference;

        row.dataset.status =
            appointment.status;

        row.append(

            createTableCell(appointment.reference),

            createStudentCell(appointment),

            createTableCell(appointment.course),

            createTableCell(appointment.instructor),

            createScheduleCell(appointment),

            createPaymentCell(appointment),

            createStatusCell(appointment),

            createActionCell(appointment)

        );

        recordsTableBody.appendChild(row);

    });


    /* EMPTY STATE */

    recordsEmptyState.hidden =
        totalRecords !== 0;


    /* RECORD SUMMARY */

    recordsSummary.textContent =
        `${totalRecords} matching sample records`;


    /* SEE ALL / SEE LESS BUTTON */

    recordsExpand.hidden =
        totalRecords <= previewLimit;

    const buttonText =
        document.createElement("span");

    buttonText.textContent =
        showAllRecords ? "See Less" : "See All";

    seeAllRecordsBtn.replaceChildren(

        buttonText,

        createIcon(
            showAllRecords
                ? "chevron-up"
                : "chevron-down"
        )

    );

    seeAllRecordsBtn.setAttribute(
        "aria-expanded",
        String(showAllRecords)
    );


    /* INITIALIZE ICONS */

    initializeIcons();

}


    /* =====================================
       SEARCH AND FILTER APPOINTMENTS
    ===================================== */

    function applyFilters() {

        const searchTerm =
            searchInput.value.trim().toLowerCase();

        const selectedStatus =
            statusFilter.value;

        const selectedCourse =
            courseFilter.value;

        const selectedInstructor =
            instructorFilter.value;

        const selectedDate =
            dateFilter.value;

        const selectedStudentType =
            studentTypeFilter.value;


        filteredAppointments =
            appointments.filter(function (appointment) {

                /* SEARCH */

                const matchesSearch =

                    appointment.student
                        .toLowerCase()
                        .includes(searchTerm)

                    ||

                    appointment.reference
                        .toLowerCase()
                        .includes(searchTerm);


                /* STATUS */

                const matchesStatus =

                    selectedStatus === "all"

                    ||

                    appointment.status === selectedStatus;


                /* COURSE */

                const matchesCourse =

                    selectedCourse === "all"

                    ||

                    appointment.course === selectedCourse;


                /* INSTRUCTOR */

                const matchesInstructor =

                    selectedInstructor === "all"

                    ||

                    appointment.instructor === selectedInstructor;


                /* DATE */

                const matchesDate =

                    selectedDate === ""

                    ||

                    appointment.date === selectedDate;


                /* STUDENT TYPE */

                const matchesStudentType =

                    selectedStudentType === "all"

                    ||

                    appointment.studentType === selectedStudentType;


                return (

                    matchesSearch &&

                    matchesStatus &&

                    matchesCourse &&

                    matchesInstructor &&

                    matchesDate &&

                   matchesStudentType

                );

            });


        showAllRecords = false;

        renderAppointments();

    }


/* =====================================
   FILTER ELEMENTS
===================================== */

const filterElements = [

    statusFilter,
    courseFilter,
    instructorFilter,
    dateFilter,
    studentTypeFilter

];


/* =====================================
   APPLY SELECTED FILTERS
===================================== */

const applyFiltersBtn =
    document.getElementById("applyFilters");

if (applyFiltersBtn) {

    applyFiltersBtn.addEventListener(
        "click",
        applyFilters
    );

}

/* =====================================
   RESET ALL FILTERS
===================================== */

resetFiltersBtn.addEventListener(
    "click",
    function () {

        searchInput.value = "";

        statusFilter.value = "all";

        courseFilter.value = "all";

        instructorFilter.value = "all";

        dateFilter.value = "";

        studentTypeFilter.value = "all";

    }
);

/* =====================================
   SEE ALL / SEE LESS APPOINTMENTS
===================================== */

seeAllRecordsBtn.addEventListener(
    "click",
    function () {

        showAllRecords = !showAllRecords;

        renderAppointments();

    }
);

    /* =====================================
       SET MODAL DETAIL
    ===================================== */

    function setDetail(elementId, value) {

        const element =
            document.getElementById(elementId);


        if (element) {

            element.textContent = value;

        }

    }


    /* =====================================
       SAMPLE APPOINTMENT HISTORY
    ===================================== */

    function getAppointmentHistory(appointment) {

        const history = [];


        if (appointment.status === "urgent") {

            history.push({

                title: "Student Canceled Appointment",

                description:
                    "The student canceled the original appointment.",

                date: "Sample history",

                status: "canceled",

                icon: "calendar-x"

            });


            history.push({

                title: "Urgent Vacancy Created",

                description:
                    "The vacant schedule is awaiting an eligible standby student.",

                date: "Sample history",

                status: "urgent",

                icon: "refresh-cw"

            });


            return history;

        }


        history.push({

            title: "Appointment Booked",

            description:
                "The student submitted an appointment request.",

            date: "Sample history",

            status: "pending",

            icon: "calendar-plus"

        });


        if (appointment.paymentStatus === "paid") {

            history.push({

                title: "Payment Recorded",

                description:
                    `Sample payment through ${appointment.paymentMethod}.`,

                date: "Sample history",

                status: "confirmed",

                icon: "wallet"

            });

        }


        if (appointment.status !== "pending") {

            history.push({

                title: "Appointment Confirmed",

                description:
                    "The appointment schedule was confirmed.",

                date: "Sample history",

                status: "confirmed",

                icon: "calendar-check"

            });

        }


        if (appointment.status === "completed") {

            history.push({

                title: "Appointment Completed",

                description:
                    "The scheduled appointment was completed.",

                date: formatDate(appointment.date),

                status: "completed",

                icon: "circle-check"

            });

        }


        if (appointment.status === "rescheduled") {

            history.push({

                title: "Appointment Rescheduled",

                description:
                    `The new appointment date is ${formatDate(appointment.date)}.`,

                date: "Sample history",

                status: "rescheduled",

                icon: "calendar-clock"

            });

        }


        if (appointment.status === "canceled") {

            history.push({

                title: "Appointment Canceled by Student",

                description:
                    "The student confirmed cancellation. Any recorded payment remains subject to the school's No Refund Policy.",

                date: "Sample history",

                status: "canceled",

                icon: "calendar-x"

            });

        }


        return history;

    }


    /* =====================================
       RENDER APPOINTMENT HISTORY
    ===================================== */

    function renderHistory(appointment) {

        recordHistory.replaceChildren();


        const history =
            getAppointmentHistory(appointment);


        history.forEach(function (event) {

            const item =
                document.createElement("div");

            item.className = "history-item";


            const iconWrapper =
                document.createElement("div");

            iconWrapper.className =
                `history-icon ${event.status}`;

            iconWrapper.appendChild(
                createIcon(event.icon)
            );


            const content =
                document.createElement("div");

            content.className = "history-content";


            const title =
                document.createElement("strong");

            title.textContent = event.title;


            const description =
                document.createElement("p");

            description.textContent =
                event.description;


            const date =
                document.createElement("time");

            date.textContent = event.date;


            content.append(

                title,

                description,

                date

            );


            item.append(

                iconWrapper,

                content

            );


            recordHistory.appendChild(item);

        });


        initializeIcons();

    }


    /* =====================================
       OPEN APPOINTMENT DETAILS MODAL
    ===================================== */

    function openRecordDetails(appointment) {

        setDetail(

            "recordModalTitle",

            appointment.status === "urgent"

                ? "Urgent Vacancy Details"

                : "Appointment Details"

        );


        /* STUDENT INFORMATION */

        setDetail(
            "recordReference",
            appointment.reference
        );

        setDetail(
            "recordStudent",
            appointment.student
        );

        setDetail(
            "recordStudentType",
            studentTypeLabels[appointment.studentType]
        );

        setDetail(
            "recordContact",
            appointment.contact
        );

        setDetail(
            "recordEmail",
            appointment.email
        );


        /* APPOINTMENT INFORMATION */

        setDetail(
            "recordCourse",
            appointment.course
        );

        setDetail(
            "recordInstructor",
            appointment.instructor
        );

        setDetail(
            "recordDate",
            formatDate(appointment.date)
        );

        setDetail(
            "recordTime",
            appointment.time
        );

        setDetail(
            "recordStatus",
            statusLabels[appointment.status]
        );

        setDetail(
            "recordAlternative",
            appointment.alternative
        );


        /* PAYMENT INFORMATION */

        setDetail(
            "recordAmount",
            formatCurrency(appointment.amount)
        );

        setDetail(
            "recordPaymentMethod",
            appointment.paymentMethod
        );
setDetail(

    "recordPaymentStatus",

    appointment.status === "urgent"

        ? "Paid (Original Booking)"

        : paymentLabels[appointment.paymentStatus]

);


        /* APPOINTMENT HISTORY */

        renderHistory(appointment);


        if (!recordDetailsModal.open) {

            recordDetailsModal.showModal();

        }

    }


    /* =====================================
       CLOSE DETAILS MODAL
    ===================================== */

    function closeRecordDetails() {

        if (recordDetailsModal.open) {

            recordDetailsModal.close();

        }

    }


    closeRecordModalBtn.addEventListener(

        "click",

        closeRecordDetails

    );


    recordModalDone.addEventListener(

        "click",

        closeRecordDetails

    );


    /* =====================================
       DASHBOARD STATUS FILTER INTEGRATION

       Example:
       appointments.html?status=confirmed
    ===================================== */

    function applyDashboardFilter() {

        const parameters =
            new URLSearchParams(
                window.location.search
            );


        const requestedStatus =
            parameters.get("status");


        const validStatuses = [

            "all",

            "pending",

            "confirmed",

            "urgent",

            "completed",

            "rescheduled",

            "canceled"

        ];


        if (
            validStatuses.includes(requestedStatus)
        ) {

            statusFilter.value = requestedStatus;

        }

    }


    /* =====================================
       ENABLE SEARCH AND FILTER CONTROLS
    ===================================== */

    searchInput.disabled = false;

    resetFiltersBtn.disabled = false;


    filterElements.forEach(function (element) {

        element.disabled = false;

    });


    /* =====================================
       INITIALIZE APPOINTMENT MANAGEMENT
    ===================================== */

    applyDashboardFilter();

    applyFilters();

    initializeIcons();

});

/* =============================================
   APPOINTMENT SEARCH AND FILTER MODAL
============================================= */

document.addEventListener("DOMContentLoaded", function () {

    const filterModal =
        document.getElementById("appointmentFilterModal");

    const openFilterBtn =
        document.getElementById("openFilterModal");

    const closeFilterBtn =
        document.getElementById("closeFilterModal");

    const applyFiltersBtn =
        document.getElementById("applyFilters");


    /* CHECK REQUIRED ELEMENTS */

    if (
        !filterModal ||
        !openFilterBtn ||
        !closeFilterBtn ||
        !applyFiltersBtn
    ) {
        return;
    }


/* SAVE CURRENT FILTER VALUES */

const modalFields = [

    "appointmentSearch",
    "statusFilter",
    "courseFilter",
    "instructorFilter",
    "dateFilter",
    "studentTypeFilter"

].map(function (id) {

    return document.getElementById(id);

}).filter(Boolean);


/* OPEN FILTER MODAL */

openFilterBtn.addEventListener("click", function () {

    if (!filterModal.open) {

        savedFilterValues = modalFields.map(function (field) {

            return field.value;

        });

        filterModal.showModal();

    }

});


    /* CLOSE FILTER MODAL */

    function closeFilterModal() {

        if (filterModal.open) {

            filterModal.close();

        }

    }


    /* CLOSE BUTTON */

    closeFilterBtn.addEventListener(
        "click",
        closeFilterModal
    );


/* APPLY FILTERS BUTTON */

applyFiltersBtn.addEventListener("click", function () {

    savedFilterValues = modalFields.map(function (field) {

        return field.value;

    });

    closeFilterModal();

});


    /* CLOSE WHEN CLICKING OUTSIDE */

    filterModal.addEventListener("click", function (event) {

        if (event.target !== filterModal) {
            return;
        }

        const rect = filterModal.getBoundingClientRect();

        const outside =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;

        if (outside) {

            closeFilterModal();

        }

    });


/* RESTORE FILTER VALUES AND BUTTON FOCUS */

filterModal.addEventListener("close", function () {

    modalFields.forEach(function (field, index) {

        if (savedFilterValues[index] !== undefined) {

            field.value = savedFilterValues[index];

        }

    });

    openFilterBtn.focus();

});

});