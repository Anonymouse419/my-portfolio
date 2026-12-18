
"use strict";

// =========================
// STUDENT PROFILE
// =========================

const studentName = document.getElementById("studentName");
const programme = document.getElementById("programme");
const level = document.getElementById("level");

function loadProfile() {
    try {
        const profile = JSON.parse(
            localStorage.getItem("studentProfile")
        );

        if (profile) {
            studentName.value = profile.name || "";
            programme.value = profile.programme || "";
            level.value = profile.level || "";
        }
    } catch (error) {
        console.log("Could not load profile.");
    }
}

document.getElementById("saveProfile").addEventListener("click", function () {
    const profile = {
        name: studentName.value,
        programme: programme.value,
        level: level.value
    };

    localStorage.setItem("studentProfile", JSON.stringify(profile));

    document.getElementById("profileMessage").textContent =
        "Your profile has been saved.";
});


// =========================
// CWA CALCULATOR
// =========================

const courseBody = document.getElementById("courseBody");

let courses = [];

try {
    courses = JSON.parse(localStorage.getItem("studentCourses")) || [];
} catch (error) {
    courses = [];
}

function saveCourses() {
    localStorage.setItem("studentCourses", JSON.stringify(courses));
}

function grade(mark) {
    if (mark >= 70) return "A";
    if (mark >= 60) return "B";
    if (mark >= 50) return "C";
    if (mark >= 40) return "D";
    return "F";
}

function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

function calculateCWA() {
    let creditsTotal = 0;
    let weightedTotal = 0;
    let count = 0;

    courses.forEach(function (course) {
        const credits = Number(course.credits);
        const mark = Number(course.mark);

        if (
            course.credits !== "" &&
            course.mark !== "" &&
            Number.isFinite(credits) &&
            Number.isFinite(mark) &&
            credits > 0 &&
            mark >= 0 &&
            mark <= 100
        ) {
            creditsTotal += credits;
            weightedTotal += credits * mark;
            count++;
        }
    });

    const result = creditsTotal > 0
        ? weightedTotal / creditsTotal
        : 0;

    document.getElementById("totalCredits").textContent =
        creditsTotal.toFixed(1);

    document.getElementById("courseCount").textContent = count;

    document.getElementById("cwaResult").textContent =
        result.toFixed(2);
}

function renderCourses() {
    courseBody.innerHTML = "";

    courses.forEach(function (course, index) {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td><input data-field="code" value="${safeText(course.code)}"></td>
            <td><input data-field="name" value="${safeText(course.name)}"></td>
            <td><input data-field="credits" type="number" min="0" step="0.5" value="${safeText(course.credits)}"></td>
            <td><input data-field="mark" type="number" min="0" max="100" value="${safeText(course.mark)}"></td>
            <td class="grade">${course.mark === "" ? "-" : grade(Number(course.mark))}</td>
            <td><button class="delete-button" data-delete="${index}">Delete</button></td>
        `;

        courseBody.appendChild(row);
    });

    calculateCWA();
}

document.getElementById("addCourse").addEventListener("click", function () {
    courses.push({
        code: "",
        name: "",
        credits: "",
        mark: ""
    });

    saveCourses();
    renderCourses();
});

courseBody.addEventListener("input", function (event) {
    const field = event.target.dataset.field;
    if (!field) return;

    const row = event.target.closest("tr");
    const index = Array.from(courseBody.children).indexOf(row);

    courses[index][field] = event.target.value;

    if (field === "mark") {
        const mark = Number(event.target.value);
        row.querySelector(".grade").textContent =
            event.target.value !== "" && mark >= 0 && mark <= 100
                ? grade(mark)
                : "-";
    }

    saveCourses();
    calculateCWA();
});

courseBody.addEventListener("click", function (event) {
    if (event.target.dataset.delete === undefined) return;

    courses.splice(Number(event.target.dataset.delete), 1);

    saveCourses();
    renderCourses();
});

document.getElementById("calculateCWA").addEventListener("click", calculateCWA);


// =========================
// TIMETABLE
// =========================

const timetableBody = document.getElementById("timetableBody");

let timetable = [];

try {
    timetable = JSON.parse(localStorage.getItem("studentTimetable")) || [];
} catch (error) {
    timetable = [];
}

function saveTimetable() {
    localStorage.setItem("studentTimetable", JSON.stringify(timetable));
}

function minutes(time) {
    const parts = time.split(":");
    return Number(parts[0]) * 60 + Number(parts[1]);
}

function renderTimetable() {
    timetableBody.innerHTML = "";

    const days = [
        "Monday", "Tuesday", "Wednesday",
        "Thursday", "Friday", "Saturday"
    ];

    timetable.sort(function (a, b) {
        const difference = days.indexOf(a.day) - days.indexOf(b.day);

        return difference || a.start.localeCompare(b.start);
    });

    timetable.forEach(function (item, index) {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${safeText(item.day)}</td>
            <td>${safeText(item.course)}</td>
            <td>${safeText(item.start)} - ${safeText(item.end)}</td>
            <td>${safeText(item.venue)}</td>
            <td>${safeText(item.lecturer)}</td>
            <td><button class="delete-button" data-remove="${index}">Delete</button></td>
        `;

        timetableBody.appendChild(row);
    });
}

document.getElementById("addTimetable").addEventListener("click", function () {
    const course = document.getElementById("courseTitle").value.trim();
    const day = document.getElementById("courseDay").value;
    const start = document.getElementById("startTime").value;
    const end = document.getElementById("endTime").value;
    const venue = document.getElementById("venue").value.trim();
    const lecturer = document.getElementById("lecturer").value.trim();

    const message = document.getElementById("timetableMessage");

    if (!course || !start || !end) {
        message.textContent = "Enter the course name and both times.";
        return;
    }

    if (minutes(end) <= minutes(start)) {
        message.textContent = "Ending time must be after starting time.";
        return;
    }

    const conflict = timetable.some(function (item) {
        return item.day === day &&
            minutes(start) < minutes(item.end) &&
            minutes(end) > minutes(item.start);
    });

    if (conflict) {
        message.textContent = "This lecture overlaps with another lecture.";
        return;
    }

    timetable.push({
        course: course,
        day: day,
        start: start,
        end: end,
        venue: venue,
        lecturer: lecturer
    });

    saveTimetable();
    renderTimetable();

    document.getElementById("courseTitle").value = "";
    document.getElementById("startTime").value = "";
    document.getElementById("endTime").value = "";
    document.getElementById("venue").value = "";
    document.getElementById("lecturer").value = "";

    message.textContent = "Lecture successfully added.";
});

timetableBody.addEventListener("click", function (event) {
    if (event.target.dataset.remove === undefined) return;

    timetable.splice(Number(event.target.dataset.remove), 1);

    saveTimetable();
    renderTimetable();
});


// =========================
// START THE WEBSITE
// =========================

loadProfile();
renderCourses();
renderTimetable();
