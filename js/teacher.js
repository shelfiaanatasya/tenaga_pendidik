document.addEventListener("DOMContentLoaded", function () {
    // Identity verification checks
    const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));
    if (!currentUser || currentUser.role !== "teacher") {
        window.location.href = "../index.html";
        return;
    }

    // Assign presentation context attributes
    document.getElementById("teacherUserDisplay").textContent = currentUser.name;

    // Load transactional references arrays from system core store
    let attendanceData = JSON.parse(localStorage.getItem("attendance")) || [];
    let schedulesData = JSON.parse(localStorage.getItem("schedules")) || [];

    // Filter structural scope items isolating current logged context elements only
    const myAttendance = attendanceData.filter(a => a.name === currentUser.name);
    const mySchedules = schedulesData.filter(s => s.name === currentUser.name);

    // Dynamic Navigation System Handler
    const navLinks = document.querySelectorAll("#sidebarMenu .list-group-item[data-section]");
    const sections = document.querySelectorAll(".content-section");
    const sectionTitleText = document.getElementById("currentSectionTitle");

    navLinks.forEach(link => {
        link.addEventListener("click", function (e) {
            e.preventDefault();
            const targetSection = this.getAttribute("data-section");

            navLinks.forEach(l => l.classList.remove("active"));
            this.classList.add("active");

            sections.forEach(sec => {
                if (sec.id === targetSection) {
                    sec.classList.remove("d-none");
                } else {
                    sec.classList.add("d-none");
                }
            });

            sectionTitleText.textContent = this.textContent.trim();
            runSectionSpecificLogic(targetSection);
        });
    });

    function runSectionSpecificLogic(sectionId) {
        if (sectionId === "dashboard-section") loadDashboardCards();
        if (sectionId === "input-section") setupInputSection();
        if (sectionId === "history-section") loadHistorySection();
        if (sectionId === "schedule-section") loadScheduleSection();
        if (sectionId === "profile-section") loadProfileSection();
    }

    // Logout implementation
    document.getElementById("btnLogout").addEventListener("click", function(e){
        e.preventDefault();
        sessionStorage.clear();
        window.location.href = "../index.html";
    });

    // 1. DASHBOARD SUMMARY LOGIC
    function loadDashboardCards() {
        // Attendance percentage calculation
        const presents = myAttendance.filter(a => a.status === "Present").length;
        const total = myAttendance.length;
        const pct = total > 0 ? Math.round((presents / total) * 100) : 0;
        document.getElementById("cardAttendancePct").textContent = pct + "%";

        // Filter this current mock tracking months context volume counts
        document.getElementById("cardMonthlyCount").textContent = presents + " Hari";

        // Structural schedules volume mapping context metric evaluations
        document.getElementById("cardClassesToday").textContent = mySchedules.length + " Kelas";
        document.getElementById("cardWeeklyHours").textContent = (mySchedules.length * 2) + " Jam";
    }

    // 2. SELF ATTENDANCE FORM LOGIC
    function setupInputSection() {
        document.getElementById("insDate").value = new Date().toISOString().split('T')[0];
        const form = document.getElementById("teacherAttendanceForm");
        
        // Remove prior event duplication layers cleanly
        form.onsubmit = function(e) {
            e.preventDefault();
            const record = {
                name: currentUser.name,
                date: document.getElementById("insDate").value,
                status: document.getElementById("insStatus").value,
                notes: document.getElementById("insNotes").value.trim()
            };

            // Read state snapshot arrays, attach mutation push, update storage target
            let freshAttendance = JSON.parse(localStorage.getItem("attendance")) || [];
            freshAttendance.push(record);
            localStorage.setItem("attendance", JSON.stringify(freshAttendance));

            // Hot reload operational internal vectors definitions
            attendanceData = freshAttendance;
            myAttendance.push(record);

            const alertBox = document.getElementById("inputAlert");
            alertBox.classList.remove("d-none");
            form.reset();
            document.getElementById("insDate").value = new Date().toISOString().split('T')[0];

            setTimeout(() => alertBox.classList.add("d-none"), 4000);
        };
    }

    // 3. HISTORY TRACKER VIEW RENDERS
    function loadHistorySection() {
        const tbody = document.getElementById("historyTableBody");
        tbody.innerHTML = "";

        const counts = { Present: 0, Sick: 0, Permission: 0, Absent: 0 };
        
        myAttendance.forEach(a => {
            if(counts[a.status] !== undefined) counts[a.status]++;
            
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${a.date}</strong></td>
                <td><span class="badge-status badge-${a.status.toLowerCase()}">${a.status}</span></td>
                <td><small class="text-muted">${a.notes || '-'}</small></td>
            `;
            tbody.appendChild(tr);
        });

        // Summary widgets map layout definitions
        document.getElementById("sumPresent").textContent = counts.Present;
        document.getElementById("sumSick").textContent = counts.Sick;
        document.getElementById("sumPermission").textContent = counts.Permission;
        document.getElementById("sumAbsent").textContent = counts.Absent;
    }

    // 4. SCHEDULE PRESENTATION VIEW
    function loadScheduleSection() {
        const tbody = document.getElementById("scheduleTableBody");
        tbody.innerHTML = "";

        if(mySchedules.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">Belum ada jadwal mengajar terdaftar.</td></tr>`;
            return;
        }

        mySchedules.forEach(s => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${s.day}</strong></td>
                <td>${s.time}</td>
                <td>${s.subject}</td>
                <td><span class="badge bg-info text-white">${s.room}</span></td>
            `;
            tbody.appendChild(tr);
        });
    }

    // 5. PROFILE EXTRACTION DETAILS BINDINGS
    function loadProfileSection() {
        document.getElementById("profName").textContent = currentUser.name;
        
        if (currentUser.teacherData) {
            document.getElementById("profSubject").textContent = "Spesialisasi: " + currentUser.teacherData.subject;
            document.getElementById("profEmail").textContent = currentUser.teacherData.email;
            document.getElementById("profPhone").textContent = currentUser.teacherData.phone;
        } else {
            // Context structural template variables fill mapping backup defaults
            document.getElementById("profSubject").textContent = "Tenaga Pendidik Terdaftar";
            document.getElementById("profEmail").textContent = currentUser.email;
            document.getElementById("profPhone").textContent = "0812XXXXXXXX";
        }
    }

    // Kickstart primary default view loading components execution
    loadDashboardCards();
});