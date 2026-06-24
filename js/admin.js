document.addEventListener("DOMContentLoaded", function () {
    // Session Guard check
    const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));
    if (!currentUser || currentUser.role !== "admin") {
        window.location.href = "../index.html";
        return;
    }

    // Elements & State mapping Variables
    let teachersData = JSON.parse(localStorage.getItem("teachers")) || [];
    let attendanceData = JSON.parse(localStorage.getItem("attendance")) || [];
    let schedulesData = JSON.parse(localStorage.getItem("schedules")) || [];
    let myChart = null;

    // View Switching Mechanics Routing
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
        if (sectionId === "dashboard-section") renderDashboardCardsAndCharts();
        if (sectionId === "teachers-section") renderTeachersTable();
        if (sectionId === "attendance-section") { renderAttendanceTable(); populateTeacherDropdowns(); }
        if (sectionId === "schedule-section") { renderSchedulesTable(); populateTeacherDropdowns(); }
        if (sectionId === "search-section") renderGlobalFilterTable();
    }

    // Logout implementation
    document.getElementById("btnLogout").addEventListener("click", function(e){
        e.preventDefault();
        sessionStorage.clear();
        window.location.href = "../index.html";
    });

    // 1. DASHBOARD LOGIC
    function renderDashboardCardsAndCharts() {
        document.getElementById("cardTotalTeachers").textContent = teachersData.length;
        document.getElementById("cardTotalAttendance").textContent = attendanceData.length;
        document.getElementById("cardTotalSchedules").textContent = schedulesData.length;

        const presents = attendanceData.filter(a => a.status === "Present").length;
        const totalAbs = attendanceData.length;
        const rate = totalAbs > 0 ? Math.round((presents / totalAbs) * 100) : 0;
        document.getElementById("cardAttendanceRate").textContent = rate + "%";

        // Chart representation
        const ctx = document.getElementById('adminMainChart').getContext('2d');
        if (myChart) myChart.destroy();

        // Grouping variables calculation counts
        const statusCounts = { Present: 0, Sick: 0, Permission: 0, Absent: 0 };
        attendanceData.forEach(item => { if (statusCounts[item.status] !== undefined) statusCounts[item.status]++; });

        myChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Present (Hadir)', 'Sick (Sakit)', 'Permission (Izin)', 'Absent (Alpa)'],
                datasets: [{
                    label: 'Jumlah Log Rekaman',
                    data: [statusCounts.Present, statusCounts.Sick, statusCounts.Permission, statusCounts.Absent],
                    backgroundColor: ['#198754', '#0d6efd', '#ffc107', '#dc3545'],
                    borderRadius: 6
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }

    // Helper option loader
    function populateTeacherDropdowns() {
        const attDropdown = document.getElementById("attName");
        const schDropdown = document.getElementById("schName");
        let optionsHtml = teachersData.map(t => `<option value="${t.name}">${t.name}</option>`).join("");
        if(attDropdown) attDropdown.innerHTML = optionsHtml;
        if(schDropdown) schDropdown.innerHTML = optionsHtml;
    }

    // 2. TEACHERS CRUD MANAGEMENT LOGIC
    const teacherForm = document.getElementById("teacherForm");
    document.getElementById("btnOpenAddTeacher").addEventListener("click", () => {
        teacherForm.reset();
        document.getElementById("teacherFormIndex").value = "";
        document.getElementById("teacherModalTitle").textContent = "Tambah Tenaga Pendidik";
    });

    teacherForm.addEventListener("submit", function(e) {
        e.preventDefault();
        const index = document.getElementById("teacherFormIndex").value;
        const newTeacher = {
            id: document.getElementById("tId").value.trim(),
            name: document.getElementById("tName").value.trim(),
            subject: document.getElementById("tSubject").value.trim(),
            email: document.getElementById("tEmail").value.trim(),
            phone: document.getElementById("tPhone").value.trim()
        };

        if(index === "") {
            teachersData.push(newTeacher);
        } else {
            teachersData[parseInt(index)] = newTeacher;
        }
        localStorage.setItem("teachers", JSON.stringify(teachersData));
        bootstrap.Modal.getInstance(document.getElementById('teacherModal')).hide();
        renderTeachersTable();
    });

    function renderTeachersTable() {
        const tbody = document.getElementById("teacherTableBody");
        tbody.innerHTML = "";
        teachersData.forEach((t, index) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${t.id}</strong></td>
                <td>${t.name}</td>
                <td><span class="badge bg-light text-dark border">${t.subject}</span></td>
                <td>${t.email}</td>
                <td>${t.phone}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-outline-primary me-1 btn-edit-teacher" data-index="${index}"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-outline-danger btn-delete-teacher" data-index="${index}"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Attach action events listeners
        document.querySelectorAll(".btn-edit-teacher").forEach(btn => {
            btn.addEventListener("click", function() {
                const idx = this.getAttribute("data-index");
                const item = teachersData[idx];
                document.getElementById("teacherFormIndex").value = idx;
                document.getElementById("tId").value = item.id;
                document.getElementById("tName").value = item.name;
                document.getElementById("tSubject").value = item.subject;
                document.getElementById("tEmail").value = item.email;
                document.getElementById("tPhone").value = item.phone;
                document.getElementById("teacherModalTitle").textContent = "Edit Tenaga Pendidik";
                new bootstrap.Modal(document.getElementById('teacherModal')).show();
            });
        });

        document.querySelectorAll(".btn-delete-teacher").forEach(btn => {
            btn.addEventListener("click", function() {
                if(confirm("Apakah Anda yakin ingin menghapus data guru ini?")) {
                    teachersData.splice(this.getAttribute("data-index"), 1);
                    localStorage.setItem("teachers", JSON.stringify(teachersData));
                    renderTeachersTable();
                }
            });
        });
    }

    document.getElementById("searchTeacherInput").addEventListener("input", function() {
        const query = this.value.toLowerCase();
        const rows = document.querySelectorAll("#teacherTableBody tr");
        rows.forEach(row => {
            row.style.display = row.textContent.toLowerCase().includes(query) ? "" : "none";
        });
    });


    // 3. ATTENDANCE CRUD MANAGEMENT LOGIC
    const attendanceForm = document.getElementById("attendanceForm");
    document.getElementById("btnOpenAddAttendance").addEventListener("click", () => {
        attendanceForm.reset();
        document.getElementById("attendanceFormIndex").value = "";
        document.getElementById("attendanceModalTitle").textContent = "Input Absen Manual";
        document.getElementById("attDate").value = new Date().toISOString().split('T')[0];
    });

    attendanceForm.addEventListener("submit", function(e) {
        e.preventDefault();
        const index = document.getElementById("attendanceFormIndex").value;
        const record = {
            name: document.getElementById("attName").value,
            date: document.getElementById("attDate").value,
            status: document.getElementById("attStatus").value,
            notes: document.getElementById("attNotes").value.trim()
        };

        if(index === "") {
            attendanceData.push(record);
        } else {
            attendanceData[parseInt(index)] = record;
        }
        localStorage.setItem("attendance", JSON.stringify(attendanceData));
        bootstrap.Modal.getInstance(document.getElementById('attendanceModal')).hide();
        renderAttendanceTable();
    });

    function renderAttendanceTable() {
        const tbody = document.getElementById("attendanceTableBody");
        tbody.innerHTML = "";
        attendanceData.forEach((a, index) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${a.name}</strong></td>
                <td>${a.date}</td>
                <td><span class="badge-status badge-${a.status.toLowerCase()}">${a.status}</span></td>
                <td><small class="text-muted">${a.notes || '-'}</small></td>
                <td class="text-center">
                    <button class="btn btn-sm btn-outline-primary me-1 btn-edit-att" data-index="${index}"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-outline-danger btn-delete-att" data-index="${index}"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        document.querySelectorAll(".btn-edit-att").forEach(btn => {
            btn.addEventListener("click", function() {
                const idx = this.getAttribute("data-index");
                const item = attendanceData[idx];
                document.getElementById("attendanceFormIndex").value = idx;
                document.getElementById("attName").value = item.name;
                document.getElementById("attDate").value = item.date;
                document.getElementById("attStatus").value = item.status;
                document.getElementById("attNotes").value = item.notes;
                document.getElementById("attendanceModalTitle").textContent = "Edit Log Absensi";
                new bootstrap.Modal(document.getElementById('attendanceModal')).show();
            });
        });

        document.querySelectorAll(".btn-delete-att").forEach(btn => {
            btn.addEventListener("click", function() {
                if(confirm("Hapus rekaman absensi ini?")) {
                    attendanceData.splice(this.getAttribute("data-index"), 1);
                    localStorage.setItem("attendance", JSON.stringify(attendanceData));
                    renderAttendanceTable();
                }
            });
        });
    }

    // 4. SCHEDULE CRUD MANAGEMENT LOGIC
    const scheduleForm = document.getElementById("scheduleForm");
    document.getElementById("btnOpenAddSchedule").addEventListener("click", () => {
        scheduleForm.reset();
        document.getElementById("scheduleFormIndex").value = "";
        document.getElementById("scheduleModalTitle").textContent = "Tambah Jadwal Baru";
    });

    scheduleForm.addEventListener("submit", function(e) {
        e.preventDefault();
        const index = document.getElementById("scheduleFormIndex").value;
        const entry = {
            name: document.getElementById("schName").value,
            subject: document.getElementById("schSubject").value.trim(),
            day: document.getElementById("schDay").value,
            time: document.getElementById("schTime").value.trim(),
            room: document.getElementById("schRoom").value.trim()
        };

        if(index === "") {
            schedulesData.push(entry);
        } else {
            schedulesData[parseInt(index)] = entry;
        }
        localStorage.setItem("schedules", JSON.stringify(schedulesData));
        bootstrap.Modal.getInstance(document.getElementById('scheduleModal')).hide();
        renderSchedulesTable();
    });

    function renderSchedulesTable() {
        const tbody = document.getElementById("scheduleTableBody");
        tbody.innerHTML = "";
        schedulesData.forEach((s, index) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${s.name}</strong></td>
                <td>${s.subject}</td>
                <td>${s.day}</td>
                <td>${s.time}</td>
                <td><span class="badge bg-secondary">${s.room}</span></td>
                <td class="text-center">
                    <button class="btn btn-sm btn-outline-primary me-1 btn-edit-sch" data-index="${index}"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-outline-danger btn-delete-sch" data-index="${index}"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        document.querySelectorAll(".btn-edit-sch").forEach(btn => {
            btn.addEventListener("click", function() {
                const idx = this.getAttribute("data-index");
                const item = schedulesData[idx];
                document.getElementById("scheduleFormIndex").value = idx;
                document.getElementById("schName").value = item.name;
                document.getElementById("schSubject").value = item.subject;
                document.getElementById("schDay").value = item.day;
                document.getElementById("schTime").value = item.time;
                document.getElementById("schRoom").value = item.room;
                document.getElementById("scheduleModalTitle").textContent = "Edit Jadwal Pembelajaran";
                new bootstrap.Modal(document.getElementById('scheduleModal')).show();
            });
        });

        document.querySelectorAll(".btn-delete-sch").forEach(btn => {
            btn.addEventListener("click", function() {
                if(confirm("Hapus item entri jadwal ini?")) {
                    schedulesData.splice(this.getAttribute("data-index"), 1);
                    localStorage.setItem("schedules", JSON.stringify(schedulesData));
                    renderSchedulesTable();
                }
            });
        });
    }

    // 5. GLOBAL SEARCH & FILTER LOGIC
    function renderGlobalFilterTable() {
        const tbody = document.getElementById("globalFilterTableBody");
        tbody.innerHTML = "";
        attendanceData.forEach(a => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${a.name}</strong></td>
                <td>${a.date}</td>
                <td><span class="badge-status badge-${a.status.toLowerCase()}">${a.status}</span></td>
                <td><small class="text-muted">${a.notes || '-'}</small></td>
            `;
            tbody.appendChild(tr);
        });
    }

    document.getElementById("globalFilterForm").addEventListener("submit", function(e) {
        e.preventDefault();
        const fName = document.getElementById("filterGlobalName").value.toLowerCase();
        const fStatus = document.getElementById("filterGlobalStatus").value;
        const fDate = document.getElementById("filterGlobalDate").value;

        const filtered = attendanceData.filter(a => {
            const matchName = a.name.toLowerCase().includes(fName);
            const matchStatus = (fStatus === "ALL" || a.status === fStatus);
            const matchDate = (!fDate || a.date === fDate);
            return matchName && matchStatus && matchDate;
        });

        const tbody = document.getElementById("globalFilterTableBody");
        tbody.innerHTML = "";
        filtered.forEach(a => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${a.name}</strong></td>
                <td>${a.date}</td>
                <td><span class="badge-status badge-${a.status.toLowerCase()}">${a.status}</span></td>
                <td><small class="text-muted">${a.notes || '-'}</small></td>
            `;
            tbody.appendChild(tr);
        });
    });

    document.getElementById("btnResetFilter").addEventListener("click", function() {
        document.getElementById("globalFilterForm").reset();
        renderGlobalFilterTable();
    });

    // Initial configuration routing run trigger
    renderDashboardCardsAndCharts();
});