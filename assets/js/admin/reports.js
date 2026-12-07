
/* =========================================
   NEXSLOT - REPORTS AND ANALYTICS
   JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const $ = id => document.getElementById(id);

    if (!$("reportPeriod")) return;

    const periodInput = $("reportPeriod");
    const typeInput = $("reportType");
    const startInput = $("reportStartDate");
    const endInput = $("reportEndDate");

    let currentPage = 1;
    const recordsPerPage = 5;

    let trendChart = null;
    let statusChart = null;

    let reportHeaders = [];
    let reportRows = [];

    let appliedPeriod = "month";
    let appliedType = "overview";
    let appliedStart = "";
    let appliedEnd = "";

    /* =====================================
       HELPER FUNCTIONS
    ===================================== */

    function setText(id, value) {
        if ($(id)) {
            $(id).textContent = value;
        }
    }

    function localDate(date) {
        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");
    }

    function relativeDate(offset = 0) {

        const date = new Date();

        date.setDate(date.getDate() + offset);

        return localDate(date);
    }

    function formatDate(value) {

        if (!value) return "—";

        return new Date(
            value + "T00:00:00"
        ).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
    }

    function currency(amount) {

        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP"
        }).format(amount);
    }

    function initializeIcons() {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    const statusLabels = {
        confirmed: "Confirmed",
        completed: "Completed",
        canceled: "Canceled",
        rescheduled: "Rescheduled",
        pending: "Pending",
        recovered: "Recovered",
        expired: "Expired",
        urgent: "Urgent Vacancy",
        paid: "Paid",
        unpaid: "Unpaid",
        verification: "Pending Verification"
    };

    const statusColors = {
        confirmed: "#2563eb",
        completed: "#94a3b8",
        canceled: "#f97316",
        rescheduled: "#8b5cf6",
        pending: "#eab308"
    };

    /* =====================================
       SAMPLE APPOINTMENT RECORDS
    ===================================== */

    const appointments = [

        {
            id: "APT-001",
            student: "Juan Dela Cruz",
            course: "PDC - Manual",
            instructor: "Instructor A",
            date: relativeDate(0),
            status: "confirmed"
        },

        {
            id: "APT-002",
            student: "Sample Student A",
            course: "PDC - Automatic",
            instructor: "Instructor B",
            date: relativeDate(0),
            status: "canceled"
        },

        {
            id: "APT-003",
            student: "Maria Santos",
            course: "PDC - Manual",
            instructor: "Instructor C",
            date: relativeDate(0),
            status: "completed"
        },

        {
            id: "APT-004",
            student: "Alex Reyes",
            course: "PDC - Motorcycle",
            instructor: "Instructor A",
            date: relativeDate(1),
            status: "confirmed"
        },

        {
            id: "APT-005",
            student: "Sample Student B",
            course: "PDC - Manual",
            instructor: "Instructor C",
            date: relativeDate(1),
            status: "canceled"
        },

        {
            id: "APT-006",
            student: "Angela Cruz",
            course: "PDC - Automatic",
            instructor: "Instructor B",
            date: relativeDate(-1),
            status: "completed"
        },

        {
            id: "APT-007",
            student: "Mark Garcia",
            course: "PDC - Manual",
            instructor: "Instructor A",
            date: relativeDate(3),
            status: "confirmed"
        },

        {
            id: "APT-008",
            student: "Sofia Ramos",
            course: "PDC - Automatic",
            instructor: "Instructor C",
            date: relativeDate(4),
            status: "confirmed"
        },

        {
            id: "APT-009",
            student: "Daniel Flores",
            course: "PDC - Manual",
            instructor: "Unassigned",
            date: relativeDate(5),
            status: "pending"
        },

        {
            id: "APT-010",
            student: "Isabel Mendoza",
            course: "PDC - Automatic",
            instructor: "Instructor B",
            date: relativeDate(-2),
            status: "canceled"
        },

        {
            id: "APT-011",
            student: "Joshua Lim",
            course: "PDC - Motorcycle",
            instructor: "Instructor C",
            date: relativeDate(6),
            status: "rescheduled"
        },

        {
            id: "APT-012",
            student: "Ella Torres",
            course: "TDC",
            instructor: "Unassigned",
            date: relativeDate(8),
            status: "pending"
        },

        {
            id: "APT-014",
            student: "Juan Dela Cruz",
            course: "TDC",
            instructor: "Instructor B",
            date: relativeDate(-14),
            status: "completed"
        },

        {
            id: "APT-016",
            student: "Sample Student C",
            course: "PDC - Motorcycle",
            instructor: "Instructor A",
            date: relativeDate(1),
            status: "canceled"
        }

    ];

    /* =====================================
       SAMPLE PAYMENT TRANSACTIONS

       Separate transaction IDs prevent
       duplicate payment calculations.
    ===================================== */

    const payments = [

        {
            id: "PAY-001",
            appointment: "APT-001",
            method: "Cash",
            amount: 4000,
            status: "paid",
            date: relativeDate(-3)
        },

        {
            id: "PAY-002",
            appointment: "APT-002",
            method: "GCash",
            amount: 4500,
            status: "paid",
            date: relativeDate(-5)
        },

        {
            id: "PAY-003",
            appointment: "APT-003",
            method: "GCash",
            amount: 4000,
            status: "paid",
            date: relativeDate(-4)
        },

        {
            id: "PAY-004",
            appointment: "APT-004",
            method: "Maya",
            amount: 2000,
            status: "paid",
            date: relativeDate(-2)
        },

        {
            id: "PAY-005",
            appointment: "APT-005",
            method: "Cash",
            amount: 4000,
            status: "paid",
            date: relativeDate(-3)
        },

        {
            id: "PAY-006",
            appointment: "APT-006",
            method: "Cash",
            amount: 4500,
            status: "paid",
            date: relativeDate(-6)
        },

        {
            id: "PAY-007",
            appointment: "APT-007",
            method: "Bank Transfer",
            amount: 4000,
            status: "paid",
            date: relativeDate(-1)
        },

        {
            id: "PAY-008",
            appointment: "APT-008",
            method: "Credit/Debit Card",
            amount: 4500,
            status: "paid",
            date: relativeDate(-1)
        },

        {
            id: "PAY-009",
            appointment: "APT-009",
            method: "Cash",
            amount: 4000,
            status: "unpaid",
            date: relativeDate(0)
        },

        {
            id: "PAY-010",
            appointment: "APT-010",
            method: "GCash",
            amount: 4500,
            status: "paid",
            date: relativeDate(-8)
        },

        {
            id: "PAY-011",
            appointment: "APT-011",
            method: "Maya",
            amount: 2000,
            status: "paid",
            date: relativeDate(-4)
        },

        {
            id: "PAY-012",
            appointment: "APT-012",
            method: "Bank Transfer",
            amount: 1000,
            status: "verification",
            date: relativeDate(0)
        },

        {
            id: "PAY-014",
            appointment: "APT-014",
            method: "Cash",
            amount: 1000,
            status: "paid",
            date: relativeDate(-15)
        },

        {
            id: "PAY-016",
            appointment: "APT-016",
            method: "Cash",
            amount: 2000,
            status: "paid",
            date: relativeDate(-3)
        }

    ];

    /* =====================================
       SAMPLE STANDBY RECOVERY RECORDS
    ===================================== */

    const recoveries = [

        {
            id: "VAC-001",
            instructor: "Instructor B",
            course: "PDC - Automatic",
            date: relativeDate(0),
            start: "10:00",
            student: "Not Assigned",
            status: "urgent"
        },

        {
            id: "VAC-002",
            instructor: "Instructor C",
            course: "PDC - Manual",
            date: relativeDate(1),
            start: "15:00",
            student: "Not Assigned",
            status: "urgent"
        },

        {
            id: "VAC-003",
            instructor: "Instructor A",
            course: "PDC - Motorcycle",
            date: relativeDate(1),
            start: "13:00",
            student: "Alex Reyes",
            status: "recovered"
        },

        {
            id: "VAC-004",
            instructor: "Instructor B",
            course: "PDC - Automatic",
            date: relativeDate(-5),
            start: "10:00",
            student: "Not Assigned",
            status: "expired"
        }

    ];

    /* =====================================
       REPORT DATE RANGE
    ===================================== */

    function getDateRange() {

        const now = new Date();

        let start = new Date(now);
        let end = new Date(now);

        switch (appliedPeriod) {

            case "today":
                break;

            case "week":

                const day = (now.getDay() + 6) % 7;

                start.setDate(now.getDate() - day);

                end = new Date(start);
                end.setDate(start.getDate() + 6);

                break;

            case "month":

                start = new Date(
                    now.getFullYear(),
                    now.getMonth(),
                    1
                );

                end = new Date(
                    now.getFullYear(),
                    now.getMonth() + 1,
                    0
                );

                break;

            case "year":

                start = new Date(
                    now.getFullYear(), 0, 1
                );

                end = new Date(
                    now.getFullYear(), 11, 31
                );

                break;

            case "custom":

                return {
                    start: appliedStart,
                    end: appliedEnd
                };

            case "all":

                return {
                    start: "",
                    end: ""
                };
        }

        return {
            start: localDate(start),
            end: localDate(end)
        };
    }

    function isWithinRange(date) {

        const range = getDateRange();

        return (
            (!range.start || date >= range.start) &&
            (!range.end || date <= range.end)
        );
    }

    function getFilteredAppointments() {

        return appointments.filter(
            item => isWithinRange(item.date)
        );
    }

    function getFilteredPayments() {

        const uniquePayments = [
            ...new Map(
                payments.map(item => [item.id, item])
            ).values()
        ];

        return uniquePayments.filter(
            item => isWithinRange(item.date)
        );
    }

    function getFilteredRecoveries() {

        return recoveries
            .filter(item => isWithinRange(item.date))
            .map(item => {

                const scheduleStart = new Date(
                    `${item.date}T${item.start}`
                ).getTime();

                if (
                    item.status === "urgent" &&
                    scheduleStart <= Date.now()
                ) {
                    return {
                        ...item,
                        status: "expired"
                    };
                }

                return item;
            });
    }

    /* =====================================
       REPORT PERIOD LABEL
    ===================================== */

    function updatePeriodLabel() {

        const labels = {
            today: "Today",
            week: "This Week",
            month: "This Month",
            year: "This Year",
            all: "All Time",
            custom: "Custom Date Range"
        };

        const range = getDateRange();

        const label = range.start
            ? `${labels[appliedPeriod]} | ${formatDate(range.start)} - ${formatDate(range.end)}`
            : "All Time";

        setText("reportPeriodLabel", label);
    }

    /* =====================================
       AUTOMATIC STATISTICS
    ===================================== */

    function countStatus(records, status) {

        return records.filter(
            item => item.status === status
        ).length;
    }

    function updateStatistics() {

        const records = getFilteredAppointments();
        const recoveryRecords = getFilteredRecoveries();

        setText(
            "reportTotalAppointments",
            records.length
        );

        setText(
            "reportConfirmedCount",
            countStatus(records, "confirmed")
        );

        setText(
            "reportCompletedCount",
            countStatus(records, "completed")
        );

        setText(
            "reportCanceledCount",
            countStatus(records, "canceled")
        );

        setText(
            "reportRescheduledCount",
            countStatus(records, "rescheduled")
        );

        setText(
            "reportRecoveredCount",
            countStatus(recoveryRecords, "recovered")
        );
    }

    /* =====================================
       APPOINTMENT CHARTS
    ===================================== */

    function renderCharts() {

        const records = getFilteredAppointments();

        const trendFallback =
            $("appointmentTrendFallback");

        const statusFallback =
            $("appointmentStatusFallback");

        const trendCanvas =
            $("appointmentTrendChart");

        const statusCanvas =
            $("appointmentStatusChart");

        if (trendChart) {
            trendChart.destroy();
            trendChart = null;
        }

        if (statusChart) {
            statusChart.destroy();
            statusChart = null;
        }

        const showCharts =
            Boolean(window.Chart) && records.length > 0;

        trendCanvas.parentElement.hidden = !showCharts;
        statusCanvas.parentElement.hidden = !showCharts;

        trendFallback.hidden = showCharts;
        statusFallback.hidden = showCharts;

        if (!showCharts) {

            const message = !records.length
                ? "No appointment records for this period."
                : "Chart library unavailable. See the report tables below.";

            trendFallback.textContent = message;
            statusFallback.textContent = message;

            return;
        }

        /* APPOINTMENT TRENDS */

        const grouped = {};

        records.forEach(item => {

            const key = (
                appliedPeriod === "year" ||
                appliedPeriod === "all"
            )
                ? item.date.slice(0, 7)
                : item.date;

            grouped[key] = (grouped[key] || 0) + 1;
        });

        const dates = Object.keys(grouped).sort();

        const chartLabels = dates.map(date => {

            if (date.length === 7) {

                return new Date(
                    date + "-01T00:00:00"
                ).toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric"
                });
            }

            return formatDate(date);
        });

        trendChart = new window.Chart(trendCanvas, {

            type: "bar",

            data: {
                labels: chartLabels,
                datasets: [{
                    label: "Appointments",
                    data: dates.map(date => grouped[date]),
                    backgroundColor: "#2563eb",
                    borderRadius: 6,
                    maxBarThickness: 42
                }]
            },

            options: {

                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {

                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0,
                            color: "#64748b"
                        },
                        grid: {
                            color: "#e2e8f0"
                        }
                    },

                    x: {
                        ticks: {
                            color: "#64748b",
                            maxTicksLimit: 10
                        },
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });

        /* APPOINTMENT STATUS CHART */

        const statuses = [
            "confirmed",
            "completed",
            "canceled",
            "rescheduled",
            "pending"
        ];

        statusChart = new window.Chart(statusCanvas, {

            type: "doughnut",

            data: {

                labels: statuses.map(
                    status => statusLabels[status]
                ),

                datasets: [{

                    data: statuses.map(
                        status => countStatus(records, status)
                    ),

                    backgroundColor: statuses.map(
                        status => statusColors[status]
                    ),

                    borderColor: "#ffffff",
                    borderWidth: 3,
                    hoverOffset: 5
                }]
            },

            options: {

                responsive: true,
                maintainAspectRatio: false,
                cutout: "68%",

                plugins: {

                    legend: {

                        position: "bottom",

                        labels: {
                            usePointStyle: true,
                            padding: 15,
                            color: "#475569",
                            font: {
                                size: 11
                            }
                        }
                    }
                }
            }
        });
    }

    /* =====================================
       STANDBY RECOVERY PERFORMANCE
    ===================================== */

    function updateRecoveryReport() {

        const records = getFilteredRecoveries();

        const recovered =
            countStatus(records, "recovered");

        const expired =
            countStatus(records, "expired");

        const active =
            countStatus(records, "urgent");

        const resolved = recovered + expired;

        const rate = resolved > 0
            ? Math.round((recovered / resolved) * 100)
            : null;

        setText(
            "reportTotalVacancies",
            records.length
        );

        setText(
            "reportSuccessfulRecovery",
            recovered
        );

        setText(
            "reportExpiredVacancies",
            expired
        );

        setText(
            "reportActiveVacancies",
            active
        );

        setText(
            "reportRecoveryRate",
            rate === null ? "N/A" : `${rate}%`
        );

        $("recoveryRateFill").style.width =
            `${rate || 0}%`;

        const track = $("recoveryRateTrack");

        if (rate === null) {

            track.removeAttribute("aria-valuenow");

            track.setAttribute(
                "aria-valuetext",
                "No resolved vacancies"
            );

        } else {

            track.setAttribute(
                "aria-valuenow",
                rate
            );

            track.setAttribute(
                "aria-valuetext",
                `${rate}% recovery success rate`
            );
        }
    }

    /* =====================================
       TABLE HELPER
    ===================================== */

    function appendRow(body, values, status = "") {

        const row = document.createElement("tr");

        if (status) {
            row.className =
                `appointment-row ${status}-row`;
        }

        values.forEach(value => {

            const cell = document.createElement("td");

            if (
                typeof value === "object" &&
                value !== null &&
                value.badge
            ) {

                const badge = document.createElement("span");

                badge.className =
                    `report-status-badge ${value.badge}`;

                badge.textContent =
                    statusLabels[value.badge] ||
                    value.badge;

                cell.appendChild(badge);

            } else {

                cell.textContent = value;
            }

            row.appendChild(cell);
        });

        body.appendChild(row);
    }

    /* =====================================
       INSTRUCTOR PERFORMANCE
    ===================================== */

    function getInstructorReport() {

        const records = getFilteredAppointments();
        const recoveryRecords = getFilteredRecoveries();

        const instructors = [
            "Instructor A",
            "Instructor B",
            "Instructor C",
            "Instructor D"
        ];

        return instructors.map(instructor => {

            const assigned = records.filter(
                item => item.instructor === instructor
            );

            const recovered = recoveryRecords.filter(
                item =>
                    item.instructor === instructor &&
                    item.status === "recovered"
            );

            return {

                instructor,

                assigned: assigned.length,

                confirmed:
                    countStatus(assigned, "confirmed"),

                completed:
                    countStatus(assigned, "completed"),

                canceled:
                    countStatus(assigned, "canceled"),

                rescheduled:
                    countStatus(assigned, "rescheduled"),

                recovered: recovered.length
            };
        });
    }

    function instructorValues(item) {

        return [
            item.instructor,
            item.assigned,
            item.confirmed,
            item.completed,
            item.canceled,
            item.rescheduled,
            item.recovered
        ];
    }

    function renderInstructorReport() {

        const body = $("instructorReportBody");

        body.replaceChildren();

        const records = getInstructorReport();

        records.forEach(item => {

            appendRow(
                body,
                instructorValues(item)
            );
        });

        $("instructorReportEmpty").hidden =
            records.length !== 0;
    }

    /* =====================================
       PAYMENT REPORT
    ===================================== */

    function updatePaymentReport() {

        const records = getFilteredPayments();

        const paid = records.filter(
            item => item.status === "paid"
        );

        const verification = records.filter(
            item => item.status === "verification"
        );

        const unpaid = records.filter(item => {

            const appointment = appointments.find(
                record => record.id === item.appointment
            );

            return (
                item.status === "unpaid" &&
                appointment &&
                [
                    "confirmed",
                    "pending",
                    "rescheduled"
                ].includes(appointment.status)
            );
        });

        function total(records) {

            return records.reduce(
                (sum, item) => sum + item.amount,
                0
            );
        }

        setText(
            "reportTotalPayments",
            currency(total(paid))
        );

        setText(
            "reportPendingPayments",
            currency(total(verification))
        );

        setText(
            "reportUnpaidPayments",
            currency(total(unpaid))
        );

        /* PAYMENT METHOD BREAKDOWN */

        const methods = [
            "Cash",
            "GCash",
            "Maya",
            "Credit/Debit Card",
            "Bank Transfer"
        ];

        const body = $("paymentReportBody");

        body.replaceChildren();

        methods.forEach(method => {

            const transactions = paid.filter(
                item => item.method === method
            );

            appendRow(body, [
                method,
                transactions.length,
                currency(total(transactions))
            ]);
        });
    }

    /* =====================================
       DETAILED REPORT TYPES
    ===================================== */

    function buildDetailedReport() {

        const records = getFilteredAppointments();

        const appointmentHeaders = [
            "Reference No.",
            "Student",
            "Course",
            "Instructor",
            "Scheduled Date",
            "Status"
        ];

        function appointmentRows(items) {

            return items.map(item => ({

                status: item.status,

                values: [
                    item.id,
                    item.student,
                    item.course,
                    item.instructor,
                    formatDate(item.date),
                    { badge: item.status }
                ]
            }));
        }

        switch (appliedType) {

            case "cancellations":

                reportHeaders = appointmentHeaders;

                reportRows = appointmentRows(
                    records.filter(
                        item => item.status === "canceled"
                    )
                );

                setText(
                    "detailedReportTitle",
                    "Cancellation Report"
                );

                break;

            case "rescheduling":

                reportHeaders = appointmentHeaders;

                reportRows = appointmentRows(
                    records.filter(
                        item => item.status === "rescheduled"
                    )
                );

                setText(
                    "detailedReportTitle",
                    "Rescheduling Report"
                );

                break;

            case "instructors":

                reportHeaders = [
                    "Instructor",
                    "Assigned",
                    "Confirmed",
                    "Completed",
                    "Canceled",
                    "Rescheduled",
                    "Recovered"
                ];

                reportRows = getInstructorReport()
                    .map(item => ({
                        values: instructorValues(item)
                    }));

                setText(
                    "detailedReportTitle",
                    "Instructor Performance Report"
                );

                break;

            case "recovery":

                reportHeaders = [
                    "Vacancy ID",
                    "Instructor",
                    "Course",
                    "Schedule Date",
                    "Replacement Student",
                    "Status"
                ];

                reportRows = getFilteredRecoveries()
                    .map(item => ({

                        status: item.status,

                        values: [
                            item.id,
                            item.instructor,
                            item.course,
                            formatDate(item.date),
                            item.student,
                            { badge: item.status }
                        ]
                    }));

                setText(
                    "detailedReportTitle",
                    "Standby Recovery Report"
                );

                break;

            case "payments":

                reportHeaders = [
                    "Payment ID",
                    "Appointment",
                    "Payment Method",
                    "Amount (PHP)",
                    "Record Date",
                    "Payment Status"
                ];

                reportRows = getFilteredPayments()
                    .map(item => ({

                        values: [
                            item.id,
                            item.appointment,
                            item.method,
                            item.amount.toFixed(2),
                            formatDate(item.date),
                            { badge: item.status }
                        ]
                    }));

                setText(
                    "detailedReportTitle",
                    "Payment Transaction Report"
                );

                break;

            default:

                reportHeaders = appointmentHeaders;

                reportRows = appointmentRows(records);

                setText(
                    "detailedReportTitle",
                    "Detailed Appointment Report"
                );

                break;
        }

        const head = $("detailedReportHead");

        head.replaceChildren();

        const row = document.createElement("tr");

        reportHeaders.forEach(header => {

            const th = document.createElement("th");

            th.scope = "col";
            th.textContent = header;

            row.appendChild(th);
        });

        head.appendChild(row);

        const dateBasis = appliedType === "payments"
            ? "payment record date"
            : "scheduled appointment or vacancy date";

        setText(
            "detailedReportSummary",
            `${reportRows.length} sample records filtered by ${dateBasis}.`
        );

        currentPage = 1;

        renderDetailedReport();
    }

    /* =====================================
       TABLE PAGINATION
    ===================================== */

    function renderDetailedReport() {

        const body = $("detailedReportBody");

        body.replaceChildren();

        const totalPages = Math.max(
            1,
            Math.ceil(
                reportRows.length / recordsPerPage
            )
        );

        currentPage = Math.min(
            currentPage,
            totalPages
        );

        const start =
            (currentPage - 1) * recordsPerPage;

        const end = Math.min(
            start + recordsPerPage,
            reportRows.length
        );

        reportRows
            .slice(start, end)
            .forEach(item => {

                appendRow(
                    body,
                    item.values,
                    item.status
                );
            });

        $("detailedReportEmpty").hidden =
            reportRows.length !== 0;

        setText(
            "detailedReportCount",
            reportRows.length
                ? `Showing ${start + 1}-${end} of ${reportRows.length} records`
                : "Showing 0 records"
        );

        setText(
            "reportPageNumber",
            `${currentPage} / ${totalPages}`
        );

        $("reportPreviousPage").disabled =
            currentPage <= 1;

        $("reportNextPage").disabled =
            currentPage >= totalPages;

        $("exportReportBtn").disabled =
            reportRows.length === 0;
    }

    $("reportPreviousPage")
        .addEventListener("click", function () {

            if (currentPage > 1) {

                currentPage--;

                renderDetailedReport();
            }
        });

    $("reportNextPage")
        .addEventListener("click", function () {

            const totalPages = Math.ceil(
                reportRows.length / recordsPerPage
            );

            if (currentPage < totalPages) {

                currentPage++;

                renderDetailedReport();
            }
        });

    /* =====================================
       CSV EXPORT
    ===================================== */

    function escapeCSV(value) {

        let text = String(value ?? "");

        // Protect spreadsheet cells from
        // formula injection.

        if (/^[\s]*[=+\-@]/.test(text)) {
            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    }

    $("exportReportBtn")
        .addEventListener("click", function () {

            if (!reportRows.length) return;

            const rows = reportRows.map(item => {

                return item.values.map(value => {

                    if (
                        typeof value === "object" &&
                        value !== null &&
                        value.badge
                    ) {

                        return statusLabels[value.badge] ||
                            value.badge;
                    }

                    return value;
                });
            });

            const csv = [

                reportHeaders,
                ...rows

            ].map(row =>

                row.map(escapeCSV).join(",")

            ).join("\r\n");

            const blob = new Blob(
                ["\uFEFF", csv],
                {
                    type: "text/csv;charset=utf-8;"
                }
            );

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;

            link.download =
                `NexSlot-Sample-${appliedType}-${relativeDate()}.csv`;

            document.body.appendChild(link);

            link.click();

            link.remove();

            setTimeout(
                () => URL.revokeObjectURL(url),
                1000
            );
        });

    /* =====================================
       FILTER MESSAGE
    ===================================== */

    function showMessage(message, isError = false) {

        const element = $("reportFilterMessage");

        element.textContent = message;

        element.classList.toggle(
            "error",
            isError
        );

        element.hidden = false;
    }

    /* =====================================
       CUSTOM DATE RANGE
    ===================================== */

    function updateCustomDateVisibility() {

        const custom =
            periodInput.value === "custom";

        $("customDateRange").hidden = !custom;

        startInput.disabled = !custom;
        endInput.disabled = !custom;

        startInput.required = custom;
        endInput.required = custom;
    }

    periodInput.addEventListener(
        "change",
        updateCustomDateVisibility
    );

    /* =====================================
       APPLY REPORT FILTERS
    ===================================== */

    $("applyReportFilters")
        .addEventListener("click", function () {

            if (periodInput.value === "custom") {

                if (!startInput.value || !endInput.value) {

                    showMessage(
                        "Please select a start date and an end date.",
                        true
                    );

                    return;
                }

                if (startInput.value > endInput.value) {

                    showMessage(
                        "End date must not be earlier than the start date.",
                        true
                    );

                    return;
                }
            }

            appliedPeriod = periodInput.value;
            appliedType = typeInput.value;

            appliedStart = startInput.value;
            appliedEnd = endInput.value;

            refreshReports();

            showMessage(
                "Report filters applied successfully."
            );
        });

    /* =====================================
       RESET FILTERS
    ===================================== */

    $("resetReportFilters")
        .addEventListener("click", function () {

            periodInput.value = "month";
            typeInput.value = "overview";

            startInput.value = "";
            endInput.value = "";

            appliedPeriod = "month";
            appliedType = "overview";

            appliedStart = "";
            appliedEnd = "";

            $("reportFilterMessage").hidden = true;

            updateCustomDateVisibility();

            refreshReports();
        });

    /* =====================================
       REFRESH ALL REPORTS
    ===================================== */

    function refreshReports() {

        updatePeriodLabel();

        updateStatistics();

        renderCharts();

        updateRecoveryReport();

        renderInstructorReport();

        updatePaymentReport();

        buildDetailedReport();

        initializeIcons();
    }

    /* =====================================
       ENABLE CONTROLS
    ===================================== */

    const controls = [

        "reportPeriod",
        "reportType",
        "applyReportFilters",
        "resetReportFilters"

    ];

    controls.forEach(id => {

        $(id).disabled = false;
    });

    /* =====================================
       INITIALIZE REPORTS
    ===================================== */

    updateCustomDateVisibility();

    refreshReports();

});
