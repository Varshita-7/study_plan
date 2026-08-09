/* =====================================
   LOGIN / ACCOUNT
===================================== */

function showSignup() {
    document.getElementById("loginBox").classList.add("hidden");
    document.getElementById("signupBox").classList.remove("hidden");
}

function showLogin() {
    document.getElementById("signupBox").classList.add("hidden");
    document.getElementById("loginBox").classList.remove("hidden");
}


function signup() {

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    if (!name || !email || !password) {
        alert("Please fill all fields.");
        return;
    }

    localStorage.setItem("user", JSON.stringify({
        name: name,
        email: email,
        password: password
    }));

    alert("Account created successfully!");

    showLogin();
}


function login() {

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
        alert("Account not found. Please create an account.");
        return;
    }

    if (email !== user.email || password !== user.password) {
        alert("Incorrect email or password.");
        return;
    }

    localStorage.setItem("loggedIn", "true");

    window.location.href = "dashboard.html";
}


function logout() {

    localStorage.removeItem("loggedIn");

    window.location.href = "index.html";
}


/* =====================================
   DASHBOARD START
===================================== */

if (window.location.pathname.endsWith("dashboard.html")) {

    if (localStorage.getItem("loggedIn") !== "true") {
        window.location.href = "index.html";
    }

    loadUser();
    setDate();
    setupNavigation();
    updateEverything();
}


/* =====================================
   USER
===================================== */

function loadUser() {

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) return;

    const greeting = document.getElementById("dashboardGreeting");

    if (greeting) {
        greeting.textContent =
            `Welcome back, ${user.name} 👋`;
    }

    const nameInput = document.getElementById("settingsName");
    const emailInput = document.getElementById("settingsEmail");

    if (nameInput) nameInput.value = user.name;
    if (emailInput) emailInput.value = user.email;
}


function saveSettings() {

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) return;

    user.name = document.getElementById("settingsName").value.trim();
    user.email = document.getElementById("settingsEmail").value.trim();

    if (!user.name || !user.email) {
        alert("Please fill all fields.");
        return;
    }

    localStorage.setItem("user", JSON.stringify(user));

    loadUser();

    alert("Profile updated successfully.");
}


/* =====================================
   DATE
===================================== */

function setDate() {

    const date = document.getElementById("currentDate");

    if (!date) return;

    date.textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            weekday: "long",
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


/* =====================================
   PAGE NAVIGATION
===================================== */

function setupNavigation() {

    const buttons = document.querySelectorAll(".nav-btn");

    buttons.forEach(button => {

        button.addEventListener("click", function () {

            const page = this.dataset.page;

            openPage(page);

        });

    });
}


function openPage(page) {

    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active-page");
    });

    const selectedPage =
        document.getElementById(page + "Page");

    if (selectedPage) {
        selectedPage.classList.add("active-page");
    }


    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.remove("active");
    });

    const activeButton =
        document.querySelector(`[data-page="${page}"]`);

    if (activeButton) {
        activeButton.classList.add("active");
    }


    const titles = {

        dashboard: [
            "Dashboard",
            "Your study overview"
        ],

        subjects: [
            "Subjects",
            "Manage your study subjects"
        ],

        tasks: [
            "Tasks",
            "Manage your study tasks"
        ],

        schedule: [
            "Schedule",
            "Plan your study sessions"
        ],

        progress: [
            "Progress",
            "Track your study progress"
        ],

        settings: [
            "Settings",
            "Manage your account"
        ]

    };


    document.getElementById("pageTitle").textContent =
        titles[page][0];

    document.getElementById("pageSubtitle").textContent =
        titles[page][1];

    updateEverything();
}


/* =====================================
   LOCAL STORAGE
===================================== */

function getSubjects() {
    return JSON.parse(localStorage.getItem("subjects")) || [];
}

function getTasks() {
    return JSON.parse(localStorage.getItem("tasks")) || [];
}

function getSchedule() {
    return JSON.parse(localStorage.getItem("schedule")) || [];
}


/* =====================================
   MODALS
===================================== */

function openModal(id) {

    updateSubjectDropdowns();

    document.getElementById(id).classList.add("show");
}


function closeModal(id) {

    document.getElementById(id).classList.remove("show");
}


/* =====================================
   SUBJECTS
===================================== */

function saveSubject() {

    const name =
        document.getElementById("subjectName").value.trim();

    const description =
        document.getElementById("subjectDescription").value.trim();

    if (!name) {
        alert("Please enter a subject name.");
        return;
    }

    const subjects = getSubjects();

    subjects.push({
        id: Date.now(),
        name: name,
        description: description || "No description"
    });

    localStorage.setItem(
        "subjects",
        JSON.stringify(subjects)
    );

    document.getElementById("subjectName").value = "";
    document.getElementById("subjectDescription").value = "";

    closeModal("subjectModal");

    updateEverything();
}


function deleteSubject(id) {

    if (!confirm("Delete this subject?")) return;

    let subjects = getSubjects();

    subjects = subjects.filter(subject => subject.id !== id);

    localStorage.setItem(
        "subjects",
        JSON.stringify(subjects)
    );

    updateEverything();
}


function renderSubjects() {

    const container =
        document.getElementById("subjectsList");

    const subjects = getSubjects();

    if (!subjects.length) {

        container.innerHTML = `
            <div class="panel">
                <div class="empty">
                    <div class="empty-icon">📚</div>
                    <h3>No subjects yet</h3>
                    <p>Add your first subject to start.</p>
                </div>
            </div>
        `;

        return;
    }


    container.innerHTML = subjects.map(subject => `

        <div class="subject-card">

            <div class="subject-icon">
                📚
            </div>

            <h3>${escapeHTML(subject.name)}</h3>

            <p>
                ${escapeHTML(subject.description)}
            </p>

            <div class="card-actions">

                <button
                    class="small-btn delete-btn"
                    onclick="deleteSubject(${subject.id})"
                >
                    Delete
                </button>

            </div>

        </div>

    `).join("");
}


/* =====================================
   SUBJECT DROPDOWNS
===================================== */

function updateSubjectDropdowns() {

    const subjects = getSubjects();

    const dropdowns = [
        document.getElementById("taskSubject"),
        document.getElementById("scheduleSubject")
    ];

    dropdowns.forEach(dropdown => {

        if (!dropdown) return;

        dropdown.innerHTML =
            `<option value="">Select subject</option>`;

        subjects.forEach(subject => {

            dropdown.innerHTML += `
                <option value="${subject.id}">
                    ${escapeHTML(subject.name)}
                </option>
            `;

        });

    });
}


/* =====================================
   TASKS
===================================== */

function saveTask() {

    const name =
        document.getElementById("taskName").value.trim();

    const subject =
        document.getElementById("taskSubject").value;

    const date =
        document.getElementById("taskDate").value;

    const time =
        document.getElementById("taskTime").value;


    if (!name || !subject || !date) {

        alert("Please fill task, subject and date.");

        return;
    }


    const tasks = getTasks();

    tasks.push({
        id: Date.now(),
        name: name,
        subject: subject,
        date: date,
        time: time,
        completed: false
    });


    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );


    document.getElementById("taskName").value = "";
    document.getElementById("taskDate").value = "";
    document.getElementById("taskTime").value = "";


    closeModal("taskModal");

    updateEverything();
}


function toggleTask(id) {

    const tasks = getTasks();

    const task = tasks.find(item => item.id === id);

    if (!task) return;

    task.completed = !task.completed;

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

    updateEverything();
}


function deleteTask(id) {

    if (!confirm("Delete this task?")) return;

    let tasks = getTasks();

    tasks = tasks.filter(task => task.id !== id);

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

    updateEverything();
}


function renderTasks() {

    const container =
        document.getElementById("tasksList");

    const tasks = getTasks();

    if (!tasks.length) {

        container.innerHTML = `
            <div class="panel">
                <div class="empty">
                    <div class="empty-icon">✓</div>
                    <h3>No tasks yet</h3>
                    <p>Create your first study task.</p>
                </div>
            </div>
        `;

        return;
    }


    container.innerHTML = tasks.map(task => {

        const subject =
            getSubjects().find(s => s.id == task.subject);

        return `

            <div class="task-item">

                <div class="task-left">

                    <input
                        type="checkbox"
                        ${task.completed ? "checked" : ""}
                        onchange="toggleTask(${task.id})"
                    >

                    <div class="item-info">

                        <strong class="${task.completed ? "task-completed" : ""}">
                            ${escapeHTML(task.name)}
                        </strong>

                        <small>
                            ${subject ? escapeHTML(subject.name) : "Subject"}
                            • ${task.date}
                            ${task.time ? " • " + task.time : ""}
                        </small>

                    </div>

                </div>


                <button
                    class="small-btn delete-btn"
                    onclick="deleteTask(${task.id})"
                >
                    Delete
                </button>

            </div>

        `;

    }).join("");
}


/* =====================================
   SCHEDULE
===================================== */

function saveSession() {

    const subject =
        document.getElementById("scheduleSubject").value;

    const date =
        document.getElementById("scheduleDate").value;

    const start =
        document.getElementById("startTime").value;

    const end =
        document.getElementById("endTime").value;


    if (!subject || !date || !start || !end) {

        alert("Please fill all session details.");

        return;
    }


    const sessions = getSchedule();

    sessions.push({
        id: Date.now(),
        subject: subject,
        date: date,
        start: start,
        end: end
    });


    localStorage.setItem(
        "schedule",
        JSON.stringify(sessions)
    );


    document.getElementById("scheduleDate").value = "";
    document.getElementById("startTime").value = "";
    document.getElementById("endTime").value = "";


    closeModal("scheduleModal");

    updateEverything();
}


function deleteSession(id) {

    if (!confirm("Delete this study session?")) return;

    let sessions = getSchedule();

    sessions =
        sessions.filter(session => session.id !== id);

    localStorage.setItem(
        "schedule",
        JSON.stringify(sessions)
    );

    updateEverything();
}


function renderSchedule() {

    const container =
        document.getElementById("scheduleList");

    const sessions = getSchedule();

    if (!sessions.length) {

        container.innerHTML = `
            <div class="panel">
                <div class="empty">
                    <div class="empty-icon">▣</div>
                    <h3>No sessions planned</h3>
                    <p>Schedule your next study session.</p>
                </div>
            </div>
        `;

        return;
    }


    container.innerHTML = sessions.map(session => {

        const subject =
            getSubjects().find(s => s.id == session.subject);

        return `

            <div class="schedule-item">

                <div>

                    <strong>
                        ${subject ? escapeHTML(subject.name) : "Study Session"}
                    </strong>

                    <small>
                        ${session.date}
                        • ${session.start} - ${session.end}
                    </small>

                </div>

                <button
                    class="small-btn delete-btn"
                    onclick="deleteSession(${session.id})"
                >
                    Delete
                </button>

            </div>

        `;

    }).join("");
}


/* =====================================
   DASHBOARD
===================================== */

function updateDashboard() {

    const subjects = getSubjects();
    const tasks = getTasks();
    const sessions = getSchedule();

    const completed =
        tasks.filter(task => task.completed).length;

    const pending =
        tasks.length - completed;

    const percentage =
        tasks.length
            ? Math.round((completed / tasks.length) * 100)
            : 0;


    document.getElementById("subjectCount").textContent =
        subjects.length;

    document.getElementById("completedCount").textContent =
        completed;

    document.getElementById("pendingCount").textContent =
        pending;

    document.getElementById("progressValue").textContent =
        percentage + "%";


    /* RECENT TASKS */

    const taskBox =
        document.getElementById("dashboardTasks");

    const recentTasks =
        tasks.slice(-4).reverse();

    if (!recentTasks.length) {

        taskBox.innerHTML = `
            <div class="empty">
                <div class="empty-icon">✓</div>
                <p>No tasks yet.</p>
            </div>
        `;

    } else {

        taskBox.innerHTML =
            recentTasks.map(task => `

                <div class="task-item">

                    <div class="task-left">

                        <input
                            type="checkbox"
                            ${task.completed ? "checked" : ""}
                            onchange="toggleTask(${task.id})"
                        >

                        <div class="item-info">

                            <strong class="${task.completed ? "task-completed" : ""}">
                                ${escapeHTML(task.name)}
                            </strong>

                            <small>${task.date}</small>

                        </div>

                    </div>

                </div>

            `).join("");
    }


    /* SCHEDULE */

    const scheduleBox =
        document.getElementById("dashboardSchedule");

    const upcoming =
        sessions.slice(-4).reverse();

    if (!upcoming.length) {

        scheduleBox.innerHTML = `
            <div class="empty">
                <div class="empty-icon">▣</div>
                <p>No sessions planned.</p>
            </div>
        `;

    } else {

        scheduleBox.innerHTML =
            upcoming.map(session => {

                const subject =
                    subjects.find(s => s.id == session.subject);

                return `

                    <div class="schedule-item">

                        <div>

                            <strong>
                                ${subject ? escapeHTML(subject.name) : "Study Session"}
                            </strong>

                            <small>
                                ${session.date}
                                • ${session.start} - ${session.end}
                            </small>

                        </div>

                    </div>

                `;

            }).join("");
    }
}


/* =====================================
   PROGRESS
===================================== */

function updateProgress() {

    const tasks = getTasks();

    const completed =
        tasks.filter(task => task.completed).length;

    const pending =
        tasks.length - completed;

    const percentage =
        tasks.length
            ? Math.round((completed / tasks.length) * 100)
            : 0;


    document.getElementById("largeProgress").textContent =
        percentage + "%";


    document.getElementById("largeProgressCircle").style.background =
        `conic-gradient(#5429d0 ${percentage * 3.6}deg, #eee 0deg)`;


    document.getElementById("totalProgressTasks").textContent =
        tasks.length;

    document.getElementById("progressCompleted").textContent =
        completed;

    document.getElementById("progressPending").textContent =
        pending;


    let message = "Ready to start?";

    if (percentage > 0 && percentage < 50) {
        message = "Good start! Keep going.";
    }

    if (percentage >= 50 && percentage < 100) {
        message = "Great work! You're halfway there.";
    }

    if (percentage === 100 && tasks.length > 0) {
        message = "Amazing! All tasks completed 🎉";
    }

    document.getElementById("progressMessage").textContent =
        message;
}


/* =====================================
   UPDATE EVERYTHING
===================================== */

function updateEverything() {

    renderSubjects();
    renderTasks();
    renderSchedule();
    updateDashboard();
    updateProgress();
    updateSubjectDropdowns();
}


/* =====================================
   SECURITY / TEXT
===================================== */

function escapeHTML(text) {

    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}