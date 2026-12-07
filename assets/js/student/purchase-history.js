
/* =============================================
   NEXSLOT - STUDENT PURCHASE HISTORY
   FRONTEND PREVIEW
============================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";


    /* =========================================
       HELPERS
    ========================================= */

    const $ = (id) => document.getElementById(id);

function refreshIcons() {

    if (typeof window.lucide?.createIcons === "function") {

        window.lucide.createIcons();

    }

}

    function setText(id, value) {

        const element = $(id);

        if (element) {

            element.textContent = value ?? "--";

        }

    }

    function formatCurrency(amount) {

        return new Intl.NumberFormat("en-PH", {

            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 2

        }).format(amount);

    }

    function formatDate(value) {

        return new Intl.DateTimeFormat("en-PH", {

            month: "short",
            day: "numeric",
            year: "numeric"

        }).format(new Date(value));

    }

    function daysAgo(days) {

        const date = new Date();

        date.setDate(date.getDate() - days);

        return date.toISOString();

    }

    function escapeHTML(value) {

        const element = document.createElement("div");

        element.textContent = String(value ?? "");

        return element.innerHTML
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    }


    /* =========================================
       GET HTML ELEMENTS
    ========================================= */

    const tableBody = $("purchaseHistoryBody");

    const searchInput = $("purchaseSearch");

    const statusFilter = $("purchaseStatusFilter");

    const dateFilter = $("purchaseDateFilter");

    const resetButton = $("resetPurchaseFilters");

    const emptyState = $("purchaseEmptyState");

    const previousButton = $("purchasePreviousPage");

    const nextButton = $("purchaseNextPage");

    const detailsModal = $("purchaseDetailsModal");

    const receiptModal = $("purchaseReceiptModal");

    const receiptButton = $("viewPurchaseReceipt");

    const toast = $("purchaseToast");


if (!tableBody) return;

const requiredElements = [
    searchInput,
    statusFilter,
    dateFilter,
    resetButton,
    emptyState,
    previousButton,
    nextButton,
    detailsModal,
    receiptModal,
    receiptButton,
    $("purchaseDetailStatus"),
    $("closePurchaseDetails"),
    $("purchaseDetailsDone"),
    $("closePurchaseReceipt"),
    $("purchaseReceiptDone")
];

if (requiredElements.some(element => !element)) {

    console.warn(
        "[NexSlot] Missing Purchase History elements."
    );

    return;

}


    /* =========================================
       SAMPLE PAYMENT RECORDS
       FRONTEND DEMONSTRATION ONLY
    ========================================= */

    const purchases = [

        {
            id: 1,

            reference: "DEMO-PAY-0001",

            appointment: "DEMO-APT-0001",

            course: "Theoretical Driving Course",

            vehicle: "Not Applicable",

            duration: "15 Hours / 2 Days",

            method: "GCash",

            amount: 1000,

            date: daysAgo(20),

            status: "paid",

            transaction: "DEMO-TXN-0001",

            remarks: "Sample verified payment."
        },

        {
            id: 2,

            reference: "DEMO-PAY-0002",

            appointment: "DEMO-APT-0002",

            course: "Practical Driving Course",

            vehicle: "4 Wheels - Manual",

            duration: "4 Days",

            method: "Cash",

            amount: 5000,

            date: daysAgo(10),

            status: "paid",

            transaction: "DEMO-TXN-0002",

            remarks: "Sample completed payment."
        },

        {
            id: 3,

            reference: "DEMO-PAY-0003",

            appointment: "DEMO-APT-0003",

            course: "Theoretical Driving Course",

            vehicle: "Not Applicable",

            duration: "15 Hours / 2 Days",

            method: "GCash",

            amount: 1000,

            date: daysAgo(2),

            status: "pending",

            transaction: "DEMO-TXN-0003",

            remarks: "Sample payment awaiting verification."
        }

    ];


    /* =========================================
       STATE
    ========================================= */

    const recordsPerPage = 5;

    let currentPage = 1;

    let selectedPurchase = null;

    let toastTimer = null;

    let lastViewButton = null;


    /* =========================================
       CURRENT DATE
    ========================================= */

    function displayCurrentDate() {

        const date = new Date();

        const formattedDate = date.toLocaleDateString(
            "en-PH",
            {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric"
            }
        );

        setText("currentDate", formattedDate);

    }


    
/* =========================================
   MOBILE SIDEBAR
========================================= */

const sidebar = $("sidebar");

const sidebarOverlay = $("sidebarOverlay");

const menuToggle = $("menuToggle");

const mobileScreen = window.matchMedia(
    "(max-width: 1024px)"
);


function setSidebar(open, restoreFocus = true) {

    if (!sidebar || !sidebarOverlay || !menuToggle) {
        return;
    }

    const isOpen = open && mobileScreen.matches;

    sidebar.classList.toggle("open", isOpen);

    sidebarOverlay.hidden = !isOpen;

    document.body.classList.toggle(
        "sidebar-open",
        isOpen
    );

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    sidebar.inert =
        mobileScreen.matches && !isOpen;

    if (isOpen) {

        sidebar.querySelector("a")?.focus();

    } else if (restoreFocus && mobileScreen.matches) {

        menuToggle.focus();

    }

}


if (sidebar && sidebarOverlay && menuToggle) {

    menuToggle.addEventListener("click", () => {

        setSidebar(
            !sidebar.classList.contains("open")
        );

    });


    sidebarOverlay.addEventListener("click", () => {

        setSidebar(false);

    });


    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            sidebar.classList.contains("open") &&
            !detailsModal.open &&
            !receiptModal.open
        ) {

            setSidebar(false);

        }

    });


    mobileScreen.addEventListener("change", () => {

        setSidebar(false, false);

    });


    setSidebar(false, false);

}



    /* =========================================
       PAYMENT STATISTICS
    ========================================= */

    function updateStatistics() {

        const totalPaid = purchases

            .filter((purchase) => purchase.status === "paid")

            .reduce(
                (total, purchase) => total + purchase.amount,
                0
            );

        const pendingAmount = purchases

            .filter((purchase) => purchase.status === "pending")

            .reduce(
                (total, purchase) => total + purchase.amount,
                0
            );

        setText(
            "totalPaidAmount",
            formatCurrency(totalPaid)
        );

        setText(
            "totalPurchaseTransactions",
            purchases.length
        );

        setText(
            "pendingPurchaseAmount",
            formatCurrency(pendingAmount)
        );

    }


    /* =========================================
       PAYMENT STATUS
    ========================================= */

    const statusInformation = {

        paid: {
            label: "Paid",
            icon: "circle-check"
        },

        pending: {
            label: "Pending",
            icon: "clock"
        },

        failed: {
            label: "Failed",
            icon: "circle-x"
        }

    };


function getStatusInformation(status) {

    const validStatus =
        Object.prototype.hasOwnProperty.call(
            statusInformation,
            status
        );

    if (!validStatus) {

        return {
            className: "unknown",
            label: "Unknown",
            icon: "circle-help"
        };

    }

    return {
        className: status,
        ...statusInformation[status]
    };

}


function createStatus(status) {

    const information =
        getStatusInformation(status);

    return `
        <span class="purchase-status ${information.className}">

            <i data-lucide="${information.icon}"></i>

            ${information.label}

        </span>
    `;

}



    /* =========================================
       DATE FILTER
    ========================================= */

    function matchesDateFilter(purchase, filter) {

        if (filter === "all") {

            return true;

        }

        const today = new Date();

        const paymentDate = new Date(purchase.date);

        const currentMonth = new Date(
            today.getFullYear(),
            today.getMonth(),
            1
        );

        const nextMonth = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            1
        );

        const previousMonth = new Date(
            today.getFullYear(),
            today.getMonth() - 1,
            1
        );

        switch (filter) {

            case "month":

                return (
                    paymentDate >= currentMonth &&
                    paymentDate < nextMonth
                );

            case "last-month":

                return (
                    paymentDate >= previousMonth &&
                    paymentDate < currentMonth
                );

            case "year":

                return (
                    paymentDate.getFullYear() ===
                    today.getFullYear()
                );

            default:

                return true;

        }

    }


    /* =========================================
       SEARCH AND FILTER
    ========================================= */

    function getFilteredPurchases() {

        const search = searchInput.value

            .trim()

            .toLowerCase();

        const status = statusFilter.value;

        const date = dateFilter.value;

        return purchases.filter(function (purchase) {

            const searchableText = [
    purchase.reference,
    purchase.appointment,
    purchase.course,
    purchase.vehicle,
    purchase.duration,
    purchase.method,
    purchase.transaction,
    purchase.status,
    purchase.amount,
    formatCurrency(purchase.amount),
    formatDate(purchase.date)
].join(" ").toLowerCase();

            const matchesSearch =

                !search ||

                searchableText.includes(search);

            const matchesStatus =

                status === "all" ||

                purchase.status === status;

            const matchesDate =

                matchesDateFilter(purchase, date);

            return (

                matchesSearch &&

                matchesStatus &&

                matchesDate

            );

        }).sort(function (first, second) {

            return new Date(second.date) -

                   new Date(first.date);

        });

    }


    /* =========================================
       RENDER TRANSACTION TABLE
    ========================================= */

    function renderPurchases() {

        const filteredPurchases = getFilteredPurchases();

        const totalRecords = filteredPurchases.length;

        const totalPages = Math.max(

            1,

            Math.ceil(totalRecords / recordsPerPage)

        );

        currentPage = Math.max(

            1,

            Math.min(currentPage, totalPages)

        );

        const start = (currentPage - 1) * recordsPerPage;

        const end = start + recordsPerPage;

        const visiblePurchases = filteredPurchases.slice(

            start,

            end

        );


        /* EMPTY STATE */

        emptyState.hidden = totalRecords !== 0;

        tableBody.innerHTML = "";


        /* GENERATE TABLE ROWS */

        visiblePurchases.forEach(function (purchase) {

            const row = document.createElement("tr");

            row.innerHTML = `

                <td>

                    <span class="purchase-reference">

                        ${escapeHTML(purchase.reference)}

                    </span>

                    <small>

                        ${escapeHTML(purchase.appointment)}

                    </small>

                </td>

                <td>

                    <strong>

                        ${escapeHTML(purchase.course)}

                    </strong>

                    <small>

                        ${escapeHTML(purchase.vehicle)}

                    </small>

                </td>

                <td>

                    ${formatDate(purchase.date)}

                </td>

                <td>

                    ${escapeHTML(purchase.method)}

                </td>

                <td>

                    <span class="purchase-amount">

                        ${formatCurrency(purchase.amount)}

                    </span>

                </td>

                <td>

                    ${createStatus(purchase.status)}

                </td>

                <td>

                    <button type="button"
                            class="purchase-view-btn"
                            data-purchase-id="${purchase.id}"
                            aria-label="View ${escapeHTML(purchase.reference)}">

                        <i data-lucide="eye"></i>

                        View

                    </button>

                </td>

            `;

            tableBody.appendChild(row);

        });


        /* RECORD COUNT */

        if (totalRecords === 0) {

            setText(

                "purchaseRecordCount",

                "Showing 0 transactions"

            );

        } else {

            setText(

                "purchaseRecordCount",

                `Showing ${start + 1}–${Math.min(
                    end,
                    totalRecords
                )} of ${totalRecords} transactions`

            );

        }


        /* PAGINATION */

        setText(

            "purchasePageNumber",

            `Page ${currentPage} of ${totalPages}`

        );

        previousButton.disabled = currentPage <= 1;

        nextButton.disabled = currentPage >= totalPages;

        refreshIcons();

    }


    /* =========================================
       FILTER EVENTS
    ========================================= */

    function applyFilters() {

        currentPage = 1;

        renderPurchases();

    }

    searchInput.addEventListener(

        "input",

        applyFilters

    );

    statusFilter.addEventListener(

        "change",

        applyFilters

    );

    dateFilter.addEventListener(

        "change",

        applyFilters

    );

    resetButton.addEventListener("click", function () {

        searchInput.value = "";

        statusFilter.value = "all";

        dateFilter.value = "all";

        currentPage = 1;

        renderPurchases();

        showToast(

            "Filters Reset",

            "All transactions are now displayed."

        );

    });


    /* =========================================
       PAGINATION EVENTS
    ========================================= */

    previousButton.addEventListener("click", function () {

        if (currentPage > 1) {

            currentPage--;

            renderPurchases();

        }

    });

    nextButton.addEventListener("click", function () {

        const totalPages = Math.ceil(

            getFilteredPurchases().length /

            recordsPerPage

        );

        if (currentPage < totalPages) {

            currentPage++;

            renderPurchases();

        }

    });


    /* =========================================
       TRANSACTION DETAILS
    ========================================= */

    function openPurchaseDetails(purchaseId) {

        const purchase = purchases.find(

            (item) => item.id === purchaseId

        );

        if (!purchase) {

            return;

        }

        selectedPurchase = purchase;

        setText(

            "purchaseDetailAmount",

            formatCurrency(purchase.amount)

        );

        setText(

            "purchaseDetailReference",

            purchase.reference

        );

        setText(

            "purchaseDetailAppointment",

            purchase.appointment

        );

        setText(

            "purchaseDetailCourse",

            purchase.course

        );

        setText(

            "purchaseDetailVehicle",

            purchase.vehicle

        );

        setText(

            "purchaseDetailDuration",

            purchase.duration

        );

        setText(

            "purchaseDetailMethod",

            purchase.method

        );

        setText(

            "purchaseDetailDate",

            formatDate(purchase.date)

        );

        setText(

            "purchaseDetailTransaction",

            purchase.transaction

        );

        setText(

            "purchaseDetailRemarks",

            purchase.remarks

        );


        /* PAYMENT STATUS */

        const statusElement = $("purchaseDetailStatus");

        const information = getStatusInformation(

            purchase.status

        );

        statusElement.className =
    `purchase-status ${information.className}`;

        statusElement.textContent = information.label;


        /* RECEIPT AVAILABILITY */

        receiptButton.disabled = purchase.status !== "paid";

        receiptButton.title =

            purchase.status === "paid"

                ? "View sample receipt"

                : "Receipt available after payment verification";


        /* OPEN MODAL */

        if (!detailsModal.open) {

            detailsModal.showModal();

        }

        refreshIcons();

    }



/* =========================================
   VIEW TRANSACTION EVENT
========================================= */

tableBody.addEventListener("click", event => {

    if (!(event.target instanceof Element)) {
        return;
    }

    const button = event.target.closest(
        "[data-purchase-id]"
    );

    if (!button || !tableBody.contains(button)) {
        return;
    }

    const purchaseId = Number(
        button.dataset.purchaseId
    );

    if (!Number.isInteger(purchaseId)) {
        return;
    }

    lastViewButton = button;

    openPurchaseDetails(purchaseId);

});


    /* =========================================
       CLOSE TRANSACTION DETAILS
    ========================================= */

    function closePurchaseDetails() {

    if (detailsModal.open) {

        detailsModal.close();

    }

}

detailsModal.addEventListener("close", () => {

    if (receiptModal.open || detailsModal.open) {
        return;
    }

    selectedPurchase = null;

    if (lastViewButton?.isConnected) {

        lastViewButton.focus();

    } else {

        searchInput.focus();

    }

    lastViewButton = null;

});

    $("closePurchaseDetails").addEventListener(

        "click",

        closePurchaseDetails

    );

    $("purchaseDetailsDone").addEventListener(

        "click",

        closePurchaseDetails

    );


    /* =========================================
       RECEIPT PREVIEW
    ========================================= */

    function openReceipt() {

        if (
    !detailsModal.open ||
    !selectedPurchase ||
    selectedPurchase.status !== "paid"
) {
    return;
}

        const purchase = selectedPurchase;

        setText(

            "receiptPaymentReference",

            purchase.reference

        );

        setText(

            "receiptStudentName",

            "Sample Student"

        );

        setText(

            "receiptCourse",

            purchase.course

        );

        setText(

            "receiptPaymentDate",

            formatDate(purchase.date)

        );

        setText(

            "receiptPaymentMethod",

            purchase.method

        );

        setText(

            "receiptTotalPaid",

            formatCurrency(purchase.amount)

        );


        /* SWITCH MODALS */

        if (detailsModal.open) {

            detailsModal.close();

        }

        if (!receiptModal.open) {

            receiptModal.showModal();

        }

        refreshIcons();

    }

    receiptButton.addEventListener(

        "click",

        openReceipt

    );


    /* =========================================
       CLOSE RECEIPT
    ========================================= */

    function closeReceipt() {

        if (receiptModal.open) {

            receiptModal.close();

        }

    }

    $("closePurchaseReceipt").addEventListener(

        "click",

        closeReceipt

    );

    $("purchaseReceiptDone").addEventListener(

        "click",

        closeReceipt

    );


    /* RETURN TO TRANSACTION DETAILS */

    receiptModal.addEventListener("close", function () {

        if (selectedPurchase && !detailsModal.open) {

            openPurchaseDetails(selectedPurchase.id);

            receiptButton.focus();

        }

    });


    /* =========================================
       CLOSE MODALS BY CLICKING OUTSIDE
    ========================================= */

    function handleBackdropClick(modal, closeFunction) {

        modal.addEventListener("click", function (event) {

            if (event.target !== modal) {

                return;

            }

            const bounds = modal.getBoundingClientRect();

            const outside =

                event.clientX < bounds.left ||

                event.clientX > bounds.right ||

                event.clientY < bounds.top ||

                event.clientY > bounds.bottom;

            if (outside) {

                closeFunction();

            }

        });

    }

    handleBackdropClick(

        detailsModal,

        closePurchaseDetails

    );

    handleBackdropClick(

        receiptModal,

        closeReceipt

    );


    /* =========================================
       TOAST NOTIFICATION
    ========================================= */

    function showToast(title, message) {

        if (!toast) {

            return;

        }

        clearTimeout(toastTimer);

        setText(

            "purchaseToastTitle",

            title

        );

        setText(

            "purchaseToastMessage",

            message

        );

        toast.hidden = false;

        refreshIcons();

        toastTimer = setTimeout(function () {

            toast.hidden = true;

        }, 3500);

    }

$("closePurchaseToast")?.addEventListener(
    "click",
    () => {

        clearTimeout(toastTimer);

        if (toast) {

            toast.hidden = true;

        }

    }
);


    /* =========================================
       ENABLE PAGE CONTROLS
    ========================================= */

    function enableControls() {

        [

            searchInput,

            statusFilter,

            dateFilter,

            resetButton

        ].forEach(function (element) {

            if (element) {

                element.disabled = false;

            }

        });

    }


    /* =========================================
       INITIALIZE PURCHASE HISTORY
    ========================================= */

    displayCurrentDate();

enableControls();

updateStatistics();

renderPurchases();

});
