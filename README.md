# RBJ Bank ATM System

A complete front-end "ATM Banking Management System" simulation that looks and behaves like a real ATM machine. Built with HTML, CSS, and pure JavaScript mapping functionalities to LocalStorage for data persistence.

## 🌟 Features

### 🎨 UI & UX
- **Hyper-Realistic Machine Interface:** Designed resembling an actual physical ATM with hardware structure and embedded screen.
- **Neo-Retro Aesthetic:** Dark background color palette, monospace digital font, and neon cyan glowing elements exactly mimicking an ATM display.
- **Physical Keypad simulation:** Functional on-screen physical buttons for digits (`0-9`), `CLEAR`, `CANCEL`, and `ENTER`.
- **Card Insertion Animation:** Authentic user experience starting with "Insert Card" flow and an animated card reader.
- **Hardware Lights:** Simulated LED indicators blinking green for card input or cash dispensing.
- **Audio Feedback:** Authentic ATM Keypad beep sounds, error alerts, and cash dispenser sound effects using web audio.

### 🔐 Authentication System
- **Secure Log-in:** Login requires Account Number and a 4-Digit PIN matching the LocalStorage database.
- **Security Protocols:** Maximum 3 attempts allowed. "Account Blocked" condition met upon surpassing 3 incorrect successive PIN entries.

### 🏦 Core Banking Functional Features
1. **Balance Inquiry:** Real-time checking of current account balances.
2. **Cash Deposit:** Validates input and adds virtual funds to the account.
3. **Cash Withdrawal:** Validates multi-of-hundreds and checks for insufficient balance prior to modifying.
4. **Change PIN:** Allows user transformation of their existing 4-digit numeric code.
5. **Mini Statement (Transaction History):** Maintains tracking of latest transactions (date, type, sum, remainder).
6. **New User Set-Up:** Account creation mock-panel included within UI for generating new profiles directly from "Start" screen.
7. **Receipt Generation:** Capability to generate and download a PDF `.pdf` copy of the statement via `jsPDF`.

## 💻 Technology Stack

- **Frontend:** HTML5, Vanilla CSS3 (Custom Properties, Grid/Flexbox Layouts, Animations), Vanilla JavaScript (ES6+ Classes).
- **Data Storage:** Browser `LocalStorage` acting as a persistent JSON Document Database.

## 🚀 How to Run Locally

You do not need to install any software packages like Node or Python.
1. Download or clone this repository.
2. Open `index.html` directly in any modern web browser (Edge, Chrome, Firefox, Safari).
3. The project functions entirely offline utilizing browser Local Storage.

### **Default Test Credentials** 
When initialized, a default user is present:
- **Account Number:** `1001`
- **PIN:** `1234`
- **Starting Balance:** ₹50,000

*Alternatively, click "Create Account" on the Welcome screen to create a new profile!*

## 🌐 Deployment Instructions

Since this is purely HTML/CSS/JS, it can be hosted absolutely free of charge using **GitHub Pages**.

1. Create a GitHub Account (if non-existent) and create a New Repository.
2. Upload `index.html`, `style.css`, and `script.js` to the repository.
3. Once uploaded, navigate to **Settings** > **Pages** (on the left sidebar).
4. Under the "Source" drop-down menus, select the `main` branch and `/root` folder.
5. Click **Save**. Within a minute, GitHub will provide you a live URL to your deployed ATM Simulator!
