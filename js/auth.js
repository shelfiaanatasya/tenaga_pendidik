document.addEventListener("DOMContentLoaded", function () {
    const loginForm = document.getElementById("loginForm");
    const loginAlert = document.getElementById("loginAlert");

    // Seed dummy initial administrative/teacher base config if completely blank
    if (!localStorage.getItem("teachers")) {
        const dummyTeachers = [
            { id: "198501", name: "Budi Santoso, M.Pd", subject: "Matematika", email: "budi@sekolah.sch.id", phone: "081234567890" },
            { id: "198902", name: "Siti Aminah, S.Si", subject: "Fisika", email: "siti@sekolah.sch.id", phone: "081398765432" },
            { id: "199203", name: "Ahmad Subarjo, S.Pd", subject: "Bahasa Indonesia", email: "ahmad@sekolah.sch.id", phone: "085712345678" }
        ];
        localStorage.setItem("teachers", JSON.stringify(dummyTeachers));
    }

    if (!localStorage.getItem("attendance")) {
        const dummyAttendance = [
            { name: "Budi Santoso, M.Pd", date: "2026-06-15", status: "Present", notes: "Hadir tepat waktu" },
            { name: "Siti Aminah, S.Si", date: "2026-06-15", status: "Present", notes: "Hadir tepat waktu" },
            { name: "Ahmad Subarjo, S.Pd", date: "2026-06-15", status: "Sick", notes: "Surat dokter terlampir" },
            { name: "Budi Santoso, M.Pd", date: "2026-06-16", status: "Present", notes: "Mengajar di kelas XII" },
            { name: "Siti Aminah, S.Si", date: "2026-06-16", status: "Permission", notes: "Acara keluarga" }
        ];
        localStorage.setItem("attendance", JSON.stringify(dummyAttendance));
    }

    if (!localStorage.getItem("schedules")) {
        const dummySchedules = [
            { name: "Budi Santoso, M.Pd", subject: "Matematika", day: "Senin", time: "07:30 - 09:00", room: "Kelas XII IPA 1" },
            { name: "Siti Aminah, S.Si", subject: "Fisika", day: "Senin", time: "09:15 - 10:45", room: "Laboratorium Fisika" },
            { name: "Ahmad Subarjo, S.Pd", day: "Selasa", subject: "Bahasa Indonesia", time: "08:00 - 09:30", room: "Kelas XI IPS 2" }
        ];
        localStorage.setItem("schedules", JSON.stringify(dummySchedules));
    }

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();
            
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;
            const role = document.getElementById("role").value;

            if (!role) {
                showAlert("Silahkan pilih role hak akses terlebih dahulu.");
                return;
            }

            // Simplistic structural authentication verification matching validation targets
            if (role === "admin" && email === "admin@sekolah.sch.id" && password === "admin123") {
                sessionStorage.setItem("currentUser", JSON.stringify({ name: "Administrator System", role: "admin", email: email }));
                window.location.href = "pages/admin.html";
            } else if (role === "principal" && email === "kepsek@sekolah.sch.id" && password === "kepsek123") {
                sessionStorage.setItem("currentUser", JSON.stringify({ name: "Dr. H. Mulyadi, M.Pd", role: "principal", email: email }));
                window.location.href = "pages/principal.html";
            } else if (role === "teacher") {
                // Dynamic verification against seeded/added structural local storage listing
                const teachers = JSON.parse(localStorage.getItem("teachers")) || [];
                const found = teachers.find(t => t.email.toLowerCase() === email.toLowerCase());
                
                if (found && password === "guru123") {
                    sessionStorage.setItem("currentUser", JSON.stringify({ name: found.name, role: "teacher", email: found.email, teacherData: found }));
                    window.location.href = "pages/teacher.html";
                } else if (email === "guru@sekolah.sch.id" && password === "guru123") {
                    // Fallback baseline teacher profile mapping
                    sessionStorage.setItem("currentUser", JSON.stringify({ name: "Budi Santoso, M.Pd", role: "teacher", email: "budi@sekolah.sch.id" }));
                    window.location.href = "pages/teacher.html";
                } else {
                    showAlert("Kredensial guru tidak valid atau password salah (Gunakan password: guru123).");
                }
            } else {
                showAlert("Email atau Password kombinasi salah untuk role yang dipilih.");
            }
        });
    }

    function showAlert(msg) {
        loginAlert.textContent = msg;
        loginAlert.classList.remove("d-none");
    }
});