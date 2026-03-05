document.addEventListener('DOMContentLoaded', () => {
    // Logout functionality (if added to sidebar)
    const logoutBtn = document.querySelector('.sidebar-footer a[href="index.html"]');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('adminLoggedIn');
        });
    }

    // === FIREBASE INTEGRATION ===
    // For Firebase JS SDK v7.20.0 and later, measurementId is optional
    const firebaseConfig = {
        apiKey: "AIzaSyDEjazvm7FCEg8koIudoS5SFwzDnsC0xqs",
        authDomain: "derma-defyn.firebaseapp.com",
        projectId: "derma-defyn",
        storageBucket: "derma-defyn.firebasestorage.app",
        messagingSenderId: "1027381020270",
        appId: "1:1027381020270:web:f81f4b04b56e1894fe887f",
        measurementId: "G-4DLV676MX5"
    };

    // We import dynamically because type="module" allows root level await or dynamic imports
    import("https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js").then((module) => {
        const app = module.initializeApp(firebaseConfig);
        import("https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js").then((fs) => {
            const db = fs.getFirestore(app);
            const { collection, onSnapshot, query, orderBy, limit } = fs;

            const tableBody = document.getElementById('inquiriesTableBody');
            const totalInquiriesStat = document.getElementById('totalInquiriesStat');
            const badge = document.getElementById('inquiryBadge');
            let initialLoad = true;

            if (tableBody) {
                // Querying bookings ordered by creation date descending
                const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));

                onSnapshot(q, (snapshot) => {
                    // Update Stats and Badge
                    if (totalInquiriesStat) totalInquiriesStat.textContent = snapshot.size;
                    if (badge) badge.textContent = snapshot.size;

                    // Clear existing table
                    tableBody.innerHTML = '';

                    if (snapshot.empty) {
                        tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px;">No inquiries found yet.</td></tr>';
                    }

                    snapshot.docChanges().forEach((change) => {
                        const inquiry = change.doc.data();

                        // Trigger SweetAlert only for completely NEW documents added after the initial page load
                        if (change.type === "added" && !initialLoad) {
                            if (typeof Swal !== 'undefined') {
                                Swal.fire({
                                    title: 'New Booking Inquiry!',
                                    text: `${inquiry.fullName} is interested in ${inquiry.service}.`,
                                    icon: 'info',
                                    toast: true,
                                    position: 'top-end',
                                    showConfirmButton: false,
                                    timer: 4000,
                                    timerProgressBar: true
                                });
                            }
                        }
                    });

                    // Render all documents into the table
                    snapshot.forEach((doc) => {
                        const inquiry = doc.data();
                        const initials = inquiry.fullName ? inquiry.fullName.split(' ').map(n => n[0]).join('') : 'U';

                        const tr = document.createElement('tr');
                        tr.innerHTML = `
                            <td>
                                <div class="patient-info">
                                    <div class="patient-avatar">${initials}</div>
                                    <span>${inquiry.fullName}</span>
                                </div>
                            </td>
                            <td>${inquiry.service}</td>
                            <td>${inquiry.preferredDate || 'Not specified'}</td>
                            <td><span style="font-size: 0.8em; color: gray;">${inquiry.timestamp}</span></td>
                            <td><span class="status ${inquiry.status || 'new'}">${inquiry.statusText || 'New'}</span></td>
                            <td>
                                <button class="btn-icon" title="View Details"><i class="fa-regular fa-eye"></i></button>
                                <button class="btn-icon" title="Contact (Call ${inquiry.phone})"><i class="fa-solid fa-phone"></i></button>
                                <button class="btn-icon" title="Mark as Done"><i class="fa-solid fa-check"></i></button>
                            </td>
                        `;
                        tableBody.appendChild(tr);
                    });

                    initialLoad = false;
                }, (error) => {
                    console.error("Error fetching real-time data: ", error);
                    if (tableBody) tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #ef4444;">Error loading data. Check console. Please ensure your Firebase config is correct.</td></tr>';
                });
            }
        }).catch(err => {
            console.error("Firebase Firestore SDK Load Error:", err);
            const tableBody = document.getElementById('inquiriesTableBody');
            if (tableBody) tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #ef4444;">Firebase Configuration Missing/Invalid. Please update admin.js with your keys.</td></tr>';
        });
    }).catch(err => {
        console.error("Firebase App SDK Load Error:", err);
        const tableBody = document.getElementById('inquiriesTableBody');
        if (tableBody) tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #ef4444;">Firebase Configuration Missing/Invalid. Please update admin.js with your keys.</td></tr>';
    });

    console.log("Admin Dashboard Logic Loaded");
});
