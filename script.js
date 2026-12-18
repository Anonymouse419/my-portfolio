
document.addEventListener("DOMContentLoaded", function () {
    initCWACalculator();
    initContactForm();
    initHoverButton();
    initScrollSpy();
    initImageFallback();
});

/* =================================
   GRADING SYSTEM
================================= */

function getKNUSTGrade(mark) {
    if (mark >= 70) {
        return { grade: "A", className: "grade-a" };
    }

    if (mark >= 60) {
        return { grade: "B", className: "grade-b" };
    }

    if (mark >= 50) {
        return { grade: "C", className: "grade-c" };
    }

    if (mark >= 40) {
        return { grade: "D", className: "grade-d" };
    }

    return { grade: "F", className: "grade-f" };
}


/* =================================
   CWA CALCULATOR
================================= */

function initCWACalculator() {
    const courseBody = document.querySelector("#courseBody");
    const addCourseBtn = document.querySelector("#addCourseBtn");
    const summary = document.querySelector("#cwa-summary");
    const totalCreditsDisplay = document.querySelector("#totalCredits");

    if (!courseBody || !addCourseBtn || !summary) return;

    function calculateCWA() {
        const rows = Array.from(
            courseBody.querySelectorAll(".course-row")
        );

        let totalCredits = 0;
        let weightedMarks = 0;
        let completedCourses = 0;
        let invalidCourses = 0;

        rows.forEach(function (row) {
            const creditInput = row.querySelector(".credit-input");
            const markInput = row.querySelector(".mark-input");
            const gradeBadge = row.querySelector(".grade-pill");

            const credits = Number(creditInput.value);
            const markText = markInput.value.trim();

            // Validate credit hours
            if (
                creditInput.value.trim() === "" ||
                !Number.isFinite(credits) ||
                credits <= 0
            ) {
                creditInput.setCustomValidity(
                    "Enter credit hours greater than zero."
                );
                invalidCourses++;
            } else {
                creditInput.setCustomValidity("");
            }

            // No mark entered yet
            if (markText === "") {
                gradeBadge.textContent = "—";
                gradeBadge.className = "grade-pill grade-empty";
                markInput.setCustomValidity("");
                return;
            }

            const mark = Number(markText);

            // Validate marks
            if (
                !Number.isFinite(mark) ||
                mark < 0 ||
                mark > 100
            ) {
                gradeBadge.textContent = "Invalid";
                gradeBadge.className = "grade-pill grade-empty";

                markInput.setCustomValidity(
                    "Enter a mark between 0 and 100."
                );

                invalidCourses++;
                return;
            }

            markInput.setCustomValidity("");

            // Calculate grade
            const result = getKNUSTGrade(mark);

            gradeBadge.textContent = result.grade;
            gradeBadge.className =
                "grade-pill " + result.className;

            // Include valid completed courses in CWA
            if (
                creditInput.value.trim() !== "" &&
                Number.isFinite(credits) &&
                credits > 0
            ) {
                totalCredits += credits;
                weightedMarks += mark * credits;
                completedCourses++;
            }
        });

        // Display total credits for all valid courses
        const allCredits = rows.reduce(function (sum, row) {
            const value = Number(
                row.querySelector(".credit-input").value
            );

            if (Number.isFinite(value) && value > 0) {
                return sum + value;
            }

            return sum;
        }, 0);

        totalCreditsDisplay.textContent = allCredits.toFixed(1)
            .replace(/\.0$/, "");

        if (invalidCourses > 0) {
            summary.textContent =
                "Please correct the invalid course information.";
            return;
        }

        if (completedCourses === 0) {
            summary.textContent =
                "Enter your course marks to calculate your CWA.";
            return;
        }

        const cwa = weightedMarks / totalCredits;

        summary.innerHTML =
            "<strong>Current CWA: " +
            cwa.toFixed(2) +
            "%</strong>" +
            "<br>Completed Courses: " +
            completedCourses +
            " of " +
            rows.length +
            "<br>Credit Hours Counted: " +
            totalCredits.toFixed(1).replace(/\.0$/, "");
    }


    /* ADD COURSE */

    function addCourse() {
        const row = document.createElement("tr");

        row.className = "course-row";

        row.innerHTML = `
            <td>
                <input type="text"
                       class="course-code"
                       placeholder="Course code">
            </td>

            <td>
                <input type="text"
                       class="course-title"
                       placeholder="Course title">
            </td>

            <td>
                <input type="number"
                       class="credit-input"
                       min="0.5"
                       step="0.5"
                       placeholder="Credits">
            </td>

            <td>
                <input type="number"
                       class="mark-input"
                       min="0"
                       max="100"
                       step="0.01"
                       placeholder="Mark">
            </td>

            <td>
                <span class="grade-pill grade-empty">—</span>
            </td>

            <td>
                <button type="button" class="remove-btn">
                    Remove
                </button>
            </td>
        `;

        courseBody.appendChild(row);

        calculateCWA();

        row.querySelector(".course-code").focus();
    }


    /* REMOVE COURSE AND UPDATE CALCULATIONS */

    courseBody.addEventListener("click", function (event) {
        if (event.target.classList.contains("remove-btn")) {
            event.target.closest(".course-row").remove();
            calculateCWA();
        }
    });


    /* UPDATE CALCULATIONS WHEN INPUT CHANGES */

    courseBody.addEventListener("input", function (event) {
        if (
            event.target.matches(".mark-input") ||
            event.target.matches(".credit-input")
        ) {
            calculateCWA();
        }
    });

    addCourseBtn.addEventListener("click", addCourse);

    calculateCWA();
}


/* =================================
   CONTACT FORM
================================= */

function initContactForm() {
    const form = document.querySelector(".contact-form");

    if (!form) return;

    const statusEl = document.createElement("p");

    statusEl.className = "form-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");

    form.appendChild(statusEl);

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const data = new FormData(form);

        const name = String(data.get("name") || "").trim();
        const email = String(data.get("email") || "").trim();
        const message = String(data.get("message") || "").trim();

        if (name.length < 2) {
            setStatus("Please enter your full name.", "#f87171");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setStatus("Please enter a valid email address.", "#f87171");
            return;
        }

        if (message.length < 5) {
            setStatus("Please write a short message.", "#f87171");
            return;
        }

        setStatus(
            "Thank you, " + name +
            "! Your form has been checked. A real message service is not connected yet.",
            "#4ade80"
        );

        form.reset();
    });

    function setStatus(message, color) {
        statusEl.textContent = message;
        statusEl.style.color = color;
    }
}


/* =================================
   INTERACTIVE BUTTON
================================= */

function initHoverButton() {
    const btn = document.querySelector("#hoverButton");

    if (!btn) return;

    const messages = [
        "Hover me",
        "Keep shipping!",
        "COE 100 Level Ready",
        "Resetting..."
    ];

    let index = 0;

    btn.addEventListener("click", function () {
        index = (index + 1) % messages.length;

        btn.textContent = messages[index];

        if (index === messages.length - 1) {
            setTimeout(function () {
                index = 0;
                btn.textContent = messages[0];
            }, 900);
        }
    });
}


/* =================================
   ACTIVE NAVIGATION
================================= */

function initScrollSpy() {
    const navLinks = [
        ...document.querySelectorAll('.hero-nav a[href^="#"]')
    ];

    const sections = navLinks
        .map(function (link) {
            return document.querySelector(link.getAttribute("href"));
        })
        .filter(Boolean);

    if (
        navLinks.length === 0 ||
        sections.length === 0 ||
        !("IntersectionObserver" in window)
    ) {
        return;
    }

    const observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;

                const id = "#" + entry.target.id;

                navLinks.forEach(function (link) {
                    const isActive =
                        link.getAttribute("href") === id;

                    link.style.color =
                        isActive ? "#38bdf8" : "";

                    link.style.textDecoration =
                        isActive ? "underline" : "";
                });
            });
        },
        {
            rootMargin: "-25% 0px -60% 0px"
        }
    );

    sections.forEach(function (section) {
        observer.observe(section);
    });
}


/* =================================
   IMAGE FALLBACK
================================= */

function initImageFallback() {
    const featuredImg = document.querySelector(".featured-media img");

    if (!featuredImg) return;

    featuredImg.addEventListener("error", function () {
        featuredImg.style.display = "none";

        const caption =
            featuredImg.parentElement.querySelector("figcaption");

        if (caption) {
            caption.textContent =
                "Image unavailable. Please check the image filename.";
        }
    });
}
