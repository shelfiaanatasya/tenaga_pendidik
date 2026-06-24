document.addEventListener("DOMContentLoaded", function () {
    // Executive authority session route confirmation guard 
    const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));
    if (!currentUser || currentUser.role !== "principal") {
        window.location.href = "../index.html";
        return;
    }

    // Global arrays assignment
    let teachersData = JSON.parse(localStorage.getItem("teachers")) || [];
    let attendanceData = JSON.parse(localStorage.getItem("attendance")) || [];
    
    let barChartInstance = null;
    let pieChartInstance = null;

    // View router mechanics initialization mapping loop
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
        // Hot load mutations storage snapshot checks array definition values synchronization
        teachersData = JSON.parse(localStorage.getItem("teachers")) || [];
        attendanceData = JSON.parse(localStorage.getItem("attendance")) || [];

        if (sectionId === "dashboard-section") loadExecutiveChartsAndCards();
        if (sectionId === "monitoring-section") loadLiveMonitoringTable();
        if (sectionId === "reports-section") loadReportSectionTable();
        if (sectionId === "analytics-section") calculateAdvancedAnalytics();
    }

    // Logout system operational interface button click binding 
    document.getElementById("btnLogout").addEventListener("click", function(e){
        e.preventDefault();
        sessionStorage.clear();
        window.location.href = "../index.html";
    });

    // 1. EXECUTIVE CHARTS AND METRIC SYSTEM BINDINGS
    function loadExecutiveChartsAndCards() {
        document.getElementById("cardTotalTeachers").textContent = teachersData.length;

        // Extract metrics matching target temporal date context markers
        const todayString = new Date().toISOString().split('T')[0];
        const todaysRecords = attendanceData.filter(a => a.date === todayString);
        
        const presentsToday = todaysRecords.filter(a => a.status === "Present").length;
        const absentsToday = todaysRecords.filter(a => a.status === "Absent").length;

        document.getElementById("cardPresentToday").textContent = presentsToday;
        document.getElementById("cardAbsentToday").textContent = absentsToday;

        // Global percentage context evaluation 
        const totalPresents = attendanceData.filter(a => a.status === "Present").length;
        const globalRate = attendanceData.length > 0 ? Math.round((totalPresents / attendanceData.length) * 100) : 0;
        document.getElementById("cardGlobalRate").textContent = globalRate + "%";

        // Aggregate analytics variables counts
        const stats = { Present: 0, Sick: 0, Permission: 0, Absent: 0 };
        attendanceData.forEach(a => { if (stats[a.status] !== undefined) stats[a.status]++; });

        // Build / Rebuild High-level Charts implementation
        const barCtx = document.getElementById("principalBarChart").getContext("2d");
        if(barChartInstance) barChartInstance.destroy();
        barChartInstance = new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: ['Hadir (Present)', 'Sakit (Sick)', 'Izin (Permission)', 'Alpa (Absent)'],
                datasets: [{
                    label: 'Total Akumulasi Rekap Absensi',
                    data: [stats.Present, stats.Sick, stats.Permission, stats.Absent],
                    backgroundColor: ['#28a745', '#007bff', '#ffc107', '#dc3545'],
                    borderRadius: 5
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        const pieCtx = document.getElementById("principalPieChart").getContext("2d");
        if(pieChartInstance) pieChartInstance.destroy();
        pieChartInstance = new Chart(pieCtx, {
            type: 'pie',
            data: {
                labels: ['Hadir', 'Sakit', 'Izin', 'Alpa'],
                datasets: [{
                    data: [stats.Present, stats.Sick, stats.Permission, stats.Absent],
                    backgroundColor: ['#28a745', '#007bff', '#ffc107', '#dc3545']
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }

    // 2. MONITORING LIVE LOG TABLE PRESENTATION MANAGEMENT
    function loadLiveMonitoringTable() {
        const tbody = document.getElementById("monitoringTableBody");
        tbody.innerHTML = "";

        const counts = { Present: 0, Sick: 0, Permission: 0, Absent: 0 };

        attendanceData.forEach(a => {
            if(counts[a.status] !== undefined) counts[a.status]++;

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${a.name}</strong></td>
                <td>${a.date}</td>
                <td><span class="badge-status badge-${a.status.toLowerCase()}">${a.status}</span></td>
                <td><small class="text-muted">${a.notes || 'No comments logging written'}</small></td>
            `;
            tbody.appendChild(tr);
        });

        // Push values to internal live display monitors counter widgets 
        document.getElementById("statLiveP").textContent = counts.Present;
        document.getElementById("statLiveS").textContent = counts.Sick;
        document.getElementById("statLiveI").textContent = counts.Permission;
        document.getElementById("statLiveA").textContent = counts.Absent;

        // Connect structural instant reactive input filter listener actions
        document.getElementById("liveSearchInput").oninput = function() {
            const query = this.value.toLowerCase();
            const rows = tbody.querySelectorAll("tr");
            rows.forEach(r => {
                r.style.display = r.textContent.toLowerCase().includes(query) ? "" : "none";
            });
        };
    }

    // 3. AUDIT REPORTS DATA FILTER EXTRACTION ENGINE
    function loadReportSectionTable() {
        renderFilteredReportRows(attendanceData);

        document.getElementById("btnApplyReportFilter").onclick = function() {
            const sName = document.getElementById("repSearchName").value.toLowerCase();
            const fStatus = document.getElementById("repFilterStatus").value;

            const filteredMatches = attendanceData.filter(a => {
                const matchName = a.name.toLowerCase().includes(sName);
                const matchStatus = (fStatus === "ALL" || a.status === fStatus);
                return matchName && matchStatus;
            });

            renderFilteredReportRows(filteredMatches);
        };
    }

    function renderFilteredReportRows(dataSet) {
        const tbody = document.getElementById("reportTableBody");
        tbody.innerHTML = "";
        
        if(dataSet.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-3">Tidak ditemukan kecocokan log data laporan.</td></tr>`;
            return;
        }

        dataSet.forEach(a => {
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

    // 4. ADVANCED ANALYTICS STRUC CALCULATION ENGINE
    function calculateAdvancedAnalytics() {
        // Group and evaluate total presents occurrences for teachers
        const teacherAttendanceMap = {};
        
        // Seed initialization map vectors safely
        teachersData.forEach(t => { teacherAttendanceMap[t.name] = 0; });
        
        // Increment frequency metrics matching verification vectors
        attendanceData.forEach(a => {
            if (a.status === "Present") {
                if (teacherAttendanceMap[a.name] !== undefined) {
                    teacherAttendanceMap[a.name]++;
                } else {
                    teacherAttendanceMap[a.name] = 1;
                }
            }
        });

        // Convert lookup structure map mapping dictionary entries to sortable listing elements arrays
        let rankingArray = [];
        for (let key in teacherAttendanceMap) {
            rankingArray.push({ name: key, count: teacherAttendanceMap[key] });
        }
        rankingArray.sort((x, y) => y.count - x.count);

        const rankTbody = document.getElementById("rankingTableBody");
        rankTbody.innerHTML = "";
        rankingArray.forEach((item, index) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><span class="me-2 text-secondary font-monospace">#${index+1}</span> <strong>${item.name}</strong></td>
                <td class="text-end fw-bold text-success">${item.count} Hari Hadir</td>
            `;
            rankTbody.appendChild(tr);
        });

        // Calculate macro global indicators summarization points
        const presents = attendanceData.filter(a => a.status === "Present").length;
        const absents = attendanceData.filter(a => a.status === "Absent").length;
        const rest = attendanceData.filter(a => a.status === "Sick" || a.status === "Permission").length;

        const globalPct = attendanceData.length > 0 ? Math.round((presents / attendanceData.length) * 100) : 0;
        document.getElementById("alyPosRate").textContent = globalPct + "%";
        document.getElementById("alyTotalAb").textContent = absents;
        document.getElementById("alyTotalSI").textContent = rest;
    }

    // Launch core initial module render automatically
    loadExecutiveChartsAndCards();
});