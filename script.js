import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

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

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

document.addEventListener('DOMContentLoaded', () => {
    // Sticky Header
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Form Submission to Firebase
    const inquiryForm = document.getElementById('inquiryForm');
    if (inquiryForm) {
        inquiryForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const btn = inquiryForm.querySelector('button');
            const originalText = btn.textContent;

            btn.textContent = 'SENDING...';
            btn.style.opacity = '0.7';
            btn.disabled = true;

            try {
                // Gather Data (Accessing inputs without IDs by index, assuming structure remains fixed or using IDs)
                const inputs = inquiryForm.querySelectorAll('input, select');
                const fullName = inputs[0].value;
                const phone = inputs[1].value;
                const service = inputs[2].value;
                const preferredDate = document.getElementById('inquiryPreferredDate').value;
                const timestamp = new Date().toLocaleString();

                // Save to Firestore
                await addDoc(collection(db, "bookings"), {
                    fullName: fullName,
                    phone: phone,
                    service: service,
                    preferredDate: preferredDate,
                    timestamp: timestamp,
                    status: "new",
                    statusText: "New",
                    createdAt: new Date() // Raw date object for sorting queries if needed
                });

                // Success UI
                btn.textContent = 'MESSAGE SENT!';
                btn.style.backgroundColor = '#10b981'; // Success green
                btn.style.opacity = '1';
                inquiryForm.reset();

                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.backgroundColor = '';
                    btn.disabled = false;
                }, 3000);

            } catch (error) {
                console.error("Error adding document: ", error);
                btn.textContent = 'ERROR, TRY AGAIN';
                btn.style.backgroundColor = '#ef4444'; // Error red

                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.backgroundColor = '';
                    btn.style.opacity = '1';
                    btn.disabled = false;
                }, 3000);
            }
        });
    }

    // Smooth Scroll for Navigation Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();

            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                // Account for fixed header height
                const headerHeight = header.offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
});
