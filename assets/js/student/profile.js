
/* =========================================
   NEXSLOT - STUDENT PROFILE
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const $ = id => document.getElementById(id);

    if (
        !document.querySelector(".student-profile-page") ||
        !window.NexSlotStudent
    ) {
        return;
    }

    const {
        student,
        getStudentAppointments,
        getUpcomingAppointments
    } = window.NexSlotStudent;

    /* =====================================
       GENERAL HELPERS
    ===================================== */

    function setText(id, value) {

        const element = $(id);

        if (element) {
            element.textContent =
                value === null ||
                value === undefined ||
                String(value).trim() === ""
                    ? "Not provided"
                    : value;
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

    /* =====================================
       STUDENT NAME AND INITIALS
    ===================================== */

    function getFullName() {

        const fullName = [

            student.firstName,
            student.lastName

        ].filter(Boolean).join(" ").trim();

        return fullName ||
            student.name ||
            "Student";
    }

    function getInitials() {

        const initials = [

            student.firstName,
            student.lastName

        ].filter(Boolean)

            .map(name => name.trim().charAt(0))

            .join("")

            .toUpperCase();

        return initials ||
            student.initials ||
            "ST";
    }

    /* =====================================
       PROFILE OVERVIEW
    ===================================== */

    function renderProfileOverview() {

        setText(
            "profileStudentInitials",
            getInitials()
        );

        setText(
            "profileStudentName",
            getFullName()
        );

        setText(
            "profileStudentEmail",
            student.email
        );

        setText(
            "profileHeaderStudentId",
            student.id
        );

        setText(
            "profileHeaderAccountType",
            student.type || "Registered Student"
        );

        setText(
            "profileAccountBadge",
            student.role || "Student"
        );
    }

    /* =====================================
       PERSONAL INFORMATION
    ===================================== */

    function renderPersonalInformation() {

        setText(
            "profileFirstName",
            student.firstName
        );

        setText(
            "profileLastName",
            student.lastName
        );

        setText(
            "profileFullName",
            getFullName()
        );

        setText(
            "profileEmailAddress",
            student.email
        );

        setText(
            "profileContactNumber",
            student.contact
        );
    }

    /* =====================================
       ACCOUNT INFORMATION
    ===================================== */

    function renderAccountInformation() {

        setText(
            "profileStudentId",
            student.id
        );

        setText(
            "profileAccountRole",
            student.role || "Student"
        );

        setText(
            "profileAccountType",
            student.type || "Registered Student"
        );

        const status = $("profileAccountStatus");

        const accountStatus =
            student.status || "Unknown";

        const validStatuses = [

            "active",
            "inactive",
            "pending",
            "suspended"

        ];

        const statusClass =
            accountStatus.toLowerCase().trim();

        status.className = "student-profile-status";

        if (validStatuses.includes(statusClass)) {

            status.classList.add(statusClass);

        }

        status.textContent = accountStatus;
    }

    /* =====================================
       DRIVING COURSE ICONS
    ===================================== */

    function getCourseIcon(course) {

        const courseName = course.toLowerCase();

        if (
            courseName.includes("tdc") ||
            courseName.includes("theoretical")
        ) {
            return "book-open";
        }

        if (courseName.includes("motorcycle")) {

            return "bike";

        }

        if (
            courseName.includes("pdc") ||
            courseName.includes("practical")
        ) {
            return "car-front";
        }

        return "graduation-cap";
    }

    /* =====================================
       GROUP STUDENT COURSE RECORDS
    ===================================== */

    function getCourseRecords() {

        const appointments = getStudentAppointments();

        const upcomingIds = new Set(

            getUpcomingAppointments().map(
                appointment => appointment.id
            )

        );

        const courses = new Map();

        appointments.forEach(appointment => {

            const course =
                String(appointment.course || "").trim();

            if (!course) {
                return;
            }

            const key = course.toLowerCase();

            if (!courses.has(key)) {

                courses.set(key, {

                    name: course,
                    total: 0,
                    completed: 0,
                    upcoming: 0,
                    canceled: 0,
                    rescheduled: 0,
                    pending: 0

                });
            }

            const record = courses.get(key);

            record.total++;

            if (appointment.status === "completed") {

                record.completed++;

            }

            if (upcomingIds.has(appointment.id)) {

                record.upcoming++;

            }

            if (appointment.status === "canceled") {

                record.canceled++;

            }

            if (appointment.status === "rescheduled") {

                record.rescheduled++;

            }

            if (
                appointment.status === "pending" ||
                appointment.status === "reschedule_requested"
            ) {

                record.pending++;

            }

        });

        return Array.from(courses.values())

            .sort((a, b) => {

                return b.upcoming - a.upcoming ||
                    a.name.localeCompare(b.name);

            });
    }

    /* =====================================
       CREATE COURSE BADGE
    ===================================== */

    function createCourseBadge(text, type) {

        return createElement(

            "span",

            "student-profile-course-badge " + type,

            text

        );
    }

    /* =====================================
       CREATE COURSE CARD
    ===================================== */

    function createCourseCard(course) {

        const card = createElement(

            "article",

            "student-profile-course-item"

        );

        const icon = createElement(

            "div",

            "student-profile-course-icon"

        );

        icon.appendChild(
            createIcon(getCourseIcon(course.name))
        );

        const content = createElement(

            "div",

            "student-profile-course-content"

        );

        const title = createElement(

            "h4",

            "",

            course.name

        );

        const description = createElement(

            "p",

            "",

            course.total +

            (
                course.total === 1
                    ? " appointment record"
                    : " appointment records"
            )

        );

        const badges = createElement(

            "div",

            "student-profile-course-meta"

        );

        if (course.upcoming > 0) {

            badges.appendChild(

                createCourseBadge(

                    course.upcoming + " Upcoming",

                    "upcoming"

                )

            );
        }

        if (course.completed > 0) {

            badges.appendChild(

                createCourseBadge(

                    course.completed + " Completed",

                    "completed"

                )

            );
        }

        if (course.pending > 0) {

            badges.appendChild(

                createCourseBadge(

                    course.pending + " Pending Request",

                    "pending"

                )

            );
        }

        if (course.rescheduled > 0) {

            badges.appendChild(

                createCourseBadge(

                    course.rescheduled + " Rescheduled",

                    "rescheduled"

                )

            );
        }

        if (course.canceled > 0) {

            badges.appendChild(

                createCourseBadge(

                    course.canceled + " Canceled",

                    "canceled"

                )

            );
        }

        content.append(

            title,
            description,
            badges

        );

        card.append(icon, content);

        return card;
    }

    /* =====================================
       RENDER DRIVING COURSES
    ===================================== */

    function renderDrivingCourses() {

        const courseList =
            $("profileStudentCourseList");

        const emptyState =
            $("profileStudentCourseEmpty");

        const courses = getCourseRecords();

        courseList.replaceChildren();

        emptyState.hidden = courses.length !== 0;

        courseList.hidden = courses.length === 0;

        courses.forEach(course => {

            courseList.appendChild(

                createCourseCard(course)

            );

        });

        refreshIcons();
    }

    /* =====================================
       INITIAL PAGE RENDER
    ===================================== */

    renderProfileOverview();

    renderPersonalInformation();

    renderAccountInformation();

    renderDrivingCourses();

    refreshIcons();

});
