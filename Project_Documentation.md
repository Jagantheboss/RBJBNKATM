# 📘 COVER PAGE

**PROJECT REPORT ON**
## ATM BANKING MANAGEMENT SYSTEM
**(RBJ BANK)**

**Submitted in partial fulfillment of the requirements for the award of the degree of**
**[Degree Name, e.g., Bachelor of Technology in Computer Science & Engineering]**

---

**SESSION:** 2025–2026

**SUBMITTED BY:**
* **Student Name:** P.Jagan Patro
* **Registration Number:** 23PBCA0678

**UNDER THE GUIDANCE OF:**
* **Guide Name:**Pradyumna Mishra

**COLLEGE NAME:**  Gandhi Globa;l Business Studies
**UNIVERSITY NAME:** Brahamput University

---
<br>

# 📄 CERTIFICATE

This is to certify that the project entitled **"ATM Banking Management System (RBJ Bank)"** submitted by  P.Jagan Patro bearing Registration Number 23PBCA0678 in partial fulfillment of the requirements for the award of the degree of BCA from Gandhi Global Business Studies,is a bonafide record of the project work carried out by them under my supervision and guidance during the academic session 2023–2026.

The work embodied in this project report has not been submitted to any other University or Institution for the award of any other degree or diploma.

<br><br><br>

**___________________________**                           **___________________________**
**Signature of Guide**                                  **Signature of HOD**
**[Guide Name]**                                        **[HOD Name]**
**[Designation]**                                       **[Department Name]**

**Date:** _______________

---
<br>

# 🙏 ACKNOWLEDGEMENT

I would like to express my profound gratitude to everyone who supported me throughout the course of this project.

First and foremost, I express my sincere thanks to my project guide, **[Guide Name]**, for their continuous support, patience, and excellent guidance. Their profound knowledge and valuable insights were instrumental in the successful completion of this project.

I am also highly obliged to our Head of Department, **[HOD Name]**, and our Principal, **[Principal Name]**, for providing the necessary infrastructure and a conducive environment to carry out this research work.

I extend my heartfelt thanks to **[College Name]** for offering me the opportunity to work on this exciting project. Finally, I would like to thank my family, friends, and classmates for their unwavering support, encouragement, and constructive feedback throughout my academic journey.

**[Your Name]**
**[Registration Number]**

---
<br>

# 📑 ABSTRACT

The **ATM Banking Management System (RBJ Bank)** is a web-based simulation of an Automated Teller Machine interface. The primary objective of this project is to model the fundamental banking operations of a real-world ATM in a highly interactive and user-friendly digital environment. It serves to bridge the gap between theoretical knowledge of banking transactions and practical, software-driven implementations.

This system provides a realistic, secure, and intuitive graphical user interface mimicking a physical ATM. Users can register for an account, securely log in using an auto-generated Account Number and a custom PIN, and perform a variety of essential banking transactions. These include depositing and withdrawing funds, checking account balances, generating mini-statements for the last five transactions, changing or resetting PINs, and viewing/printing professional transaction receipts.

The project is built using modern web technologies—HTML5, CSS3, and Vanilla JavaScript—relying on the browser's LocalStorage to persist user and transaction data securely without requiring a complex backend infrastructure. This architecture ensures a fast, lightweight, and responsive application that is accessible on various devices. The system incorporates robust input validation, account type verification, and comprehensive error handling to prevent unauthorized access and invalid transactions, ensuring a secure and realistic banking experience.

---
<br>

# 📚 TABLE OF CONTENTS

| Chapter | Title |
| :--- | :--- |
| **1** | **INTRODUCTION** |
| 1.1 | Background of ATM Systems |
| 1.2 | Objectives of the Project |
| 1.3 | Scope of the Project |
| 1.4 | Need for Automation |
| **2** | **SYSTEM ANALYSIS** |
| 2.1 | Existing System and its Problems |
| 2.2 | Proposed System |
| 2.3 | Advantages of the Proposed System |
| **3** | **SYSTEM REQUIREMENTS** |
| 3.1 | Hardware Requirements |
| 3.2 | Software Requirements |
| 3.3 | Technologies Used |
| **4** | **SYSTEM DESIGN** |
| 4.1 | Architecture Overview |
| 4.2 | Data Flow Diagram (DFD) Explanation |
| 4.3 | Use Case Description |
| 4.4 | Database Structure |
| **5** | **IMPLEMENTATION** |
| 5.1 | User Registration |
| 5.2 | Login and Authentication |
| 5.3 | Core Banking Operations |
| 5.4 | Advanced Features (Mini Statement, Receipt, Delete) |
| **6** | **OUTPUT SCREENS** |
| 6.1 | Overview of Interfaces |
| **7** | **TESTING** |
| 7.1 | Test Cases |
| 7.2 | Error Handling |
| **8** | **ADVANTAGES & LIMITATIONS** |
| 8.1 | Advantages |
| 8.2 | Limitations |
| **9** | **FUTURE ENHANCEMENT** |
| 9.1 | Planned Upgrades |
| **10** | **CONCLUSION** |
| | **REFERENCES** |

---
<br>

# CHAPTER 1: INTRODUCTION

### 1.1 Background of ATM Systems
An Automated Teller Machine (ATM) is an electronic telecommunications device that enables customers of financial institutions to perform financial transactions, such as cash withdrawals, deposits, transfer funds, or obtaining account information, at any time and without the need for direct interaction with bank staff. The advent of ATMs revolutionized the banking industry by providing 24/7 service availability. This project aims to simulate this vital banking infrastructure through a web-based application, offering a comprehensive understanding of how transaction processing, user authentication, and data management interact in a secure environment.

### 1.2 Objectives of the Project
The primary objectives of the RBJ Bank ATM System are:
* To develop a highly interactive and responsive web interface that closely mimics a modern, physical ATM machine.
* To implement a secure user authentication mechanism involving account numbers, account type validation, and PIN verification.
* To simulate core banking transactions including deposits, withdrawals, and balance inquiries accurately.
* To maintain a persistent record of user data and transaction history using client-side storage mechanisms.
* To provide features like mini-statements, receipt generation, and PIN management to replicate real-world banking convenience.

### 1.3 Scope of the Project
The scope of this project is confined to a software-based simulation operating within a web browser. It encompasses the complete flow of a user interacting with an ATM, from initial account creation to performing secure transactions and generating receipts. While it does not interface with actual banking networks or physical card readers, it fully models the logical data flow, state management, and user interface dynamics of a standalone banking terminal.

### 1.4 Need for Automation
Traditional manual banking requires customers to visit a branch during specific hours, wait in queues, and interact with tellers for every minor transaction. This process is time-consuming, prone to human error, and lacks the convenience of round-the-clock availability. Automating these processes through an ATM system drastically reduces the operational load on bank staff, accelerates transaction times, and provides users with unparalleled convenience, privacy, and control over their finances.

---

# CHAPTER 2: SYSTEM ANALYSIS

### 2.1 Existing System (Manual ATM Simulation Problems)
In basic, conceptual academic models of ATMs, or in manual banking scenarios, several critical flaws exist:
* **Lack of Persistence:** Basic software models often lose data once the program closes.
* **Poor User Interface:** Command-line interfaces or poorly designed GUIs fail to replicate the intuitive touchscreen experience of modern ATMs.
* **Inadequate Security:** Weak validation allows incorrect data types, bypasses authentication, or permits overdrawing of accounts.
* **Missing Transaction History:** Users cannot track their previous financial activities, making the simulation unrealistic.

### 2.2 Proposed System
The proposed RBJ Bank ATM System addresses these shortcomings by implementing a robust, web-based solution:
* It uses browser LocalStorage to ensure data persistence across sessions.
* It features a modern, dark-themed, highly responsive UI with interactive components simulating a real keypad and screen.
* It enforces strict business logic (e.g., minimum balances, valid account types) and secure authentication before any transaction.
* It provides a detailed, date-stamped transaction history accessible via a Mini Statement feature.

### 2.3 Advantages of Proposed System
* **High Realism:** Replicates the exact sequence of actions a user takes at a real physical ATM.
* **Immediate Feedback:** Uses dynamic JavaScript to instantly validate inputs, process transactions, and update UI states without page reloads.
* **Platform Independence:** Being web-based, it can run on any device with a modern web browser (Windows, Mac, Linux, Mobile).
* **Cost-Effective:** Requires no server-side hosting or database infrastructure for deployment and demonstration.

---

# CHAPTER 3: SYSTEM REQUIREMENTS

### 3.1 Hardware Requirements
* **Processor:** Intel Core i3 or equivalent (or higher)
* **RAM:** 4 GB Minimum (8 GB recommended for smooth browser performance)
* **Storage:** Minimum 50 MB of free hard disk space
* **Display:** Standard monitor with at least 1024x768 resolution
* **Input Devices:** Keyboard and Mouse

### 3.2 Software Requirements
* **Operating System:** Windows 10/11, macOS, or Linux
* **Web Browser:** Modern browsers like Google Chrome, Mozilla Firefox, Microsoft Edge, or Safari (Must support LocalStorage and ES6 JavaScript)
* **Code Editor (For Development):** Visual Studio Code, Sublime Text, or Notepad++

### 3.3 Technologies Used
* **HTML5:** Used for creating the semantic structure and layout of the web application, defining input fields, buttons, and content areas.
* **CSS3:** Utilized for styling the application, implementing a premium dark theme, animations, transitions, and ensuring responsive design for different screen sizes.
* **JavaScript (Vanilla):** Serves as the core logic engine of the application. It handles DOM manipulation, user input validation, arithmetic calculations for banking, and routing between different "screens."
* **LocalStorage (Web Storage API):** Acts as the database for the application. It stores user account objects and arrays of transaction histories in JSON format, allowing the data to persist even when the browser is closed or refreshed.

---

# CHAPTER 4: SYSTEM DESIGN

### 4.1 Architecture Diagram Explanation
The system follows a Client-Side Monolithic architecture. The entire application logic, user interface, and data storage reside within the user's web browser.
1. **Presentation Layer (UI):** Built with HTML and CSS, this layer captures user interactions (button clicks, form submissions).
2. **Application Logic Layer:** JavaScript processes these interactions, validates rules (e.g., sufficient balance), and coordinates state changes (e.g., switching from the Login screen to the Main Menu).
3. **Data Access Layer:** JavaScript interfaces with the browser's LocalStorage API to read and write user and transaction data.

### 4.2 Data Flow Diagram (DFD) Explanation
* **Level 0 (Context Diagram):** The "User" interacts with the "ATM System." The user provides credentials and transaction requests. The system responds with system states (success/error), balance updates, and receipts.
* **Level 1:** The user flows through distinct modules: 
  * *Authentication Module* (validates Account No, Type, and PIN against Storage).
  * *Transaction Module* (receives deposit/withdraw requests, updates the balance variable, and logs the event).
  * *Reporting Module* (fetches transaction history and renders the Mini Statement or Receipt).

### 4.3 Use Case Description
* **Actor:** Bank Customer.
* **Use Cases:**
  * **Register:** Customer creates a new account, system generates an Account Number.
  * **Login:** Customer inputs Account No., selects type, enters PIN. System grants access.
  * **Withdraw:** Customer inputs amount. System checks balance, deducts amount, records transaction.
  * **Deposit:** Customer inputs amount. System adds amount, records transaction.
  * **Mini Statement:** System displays the 5 most recent transactions with timestamps.
  * **Delete Account:** Customer securely removes their account and all associated data.

### 4.4 Database Structure (LocalStorage)
The data is stored in the browser's LocalStorage as JSON strings.

**User Collection Structure:**
A dictionary where the key is the generated `accountNumber` and the value is an object:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "mobile": "9876543210",
  "accountType": "Savings",
  "pin": "1234",
  "balance": 5000,
  "accountNumber": "RBJ847362"
}
```

**Transaction Collection Structure:**
A dictionary where the key is `transactions_<accountNumber>` and the value is an array of objects:
```json
[
  {
    "type": "Deposit",
    "amount": 5000,
    "date": "24/04/2026",
    "time": "14:30:00",
    "transactionId": "TXN9837482"
  },
  {
    "type": "Withdraw",
    "amount": 1000,
    "date": "24/04/2026",
    "time": "15:45:12",
    "transactionId": "TXN4738291"
  }
]
```

---

# CHAPTER 5: IMPLEMENTATION

### 5.1 User Registration
The registration module captures the user's First Name, Last Name, Mobile Number, and preferred Account Type (Savings/Current). Upon submission, the system validates the inputs, auto-generates a unique 6-digit Account Number prefixed with "RBJ", and allows the user to set a 4-digit PIN. This data is securely stringified and saved to LocalStorage.

### 5.2 Login and Authentication
Security is enforced through a multi-step login process:
1. The user enters their Account Number.
2. The user selects their Account Type (must match the registered type).
3. The user inputs their 4-digit PIN.
The system queries LocalStorage. If the credentials match perfectly, the user is redirected to the Main Menu. Incorrect attempts yield specific error messages.

### 5.3 Core Banking Operations
* **Deposit Money:** Users enter an amount to deposit. The system parses the value as a float, adds it to the current balance, and immediately updates LocalStorage. A transaction record is created and appended to the user's transaction history array.
* **Withdraw Money:** The system first checks if the requested withdrawal amount is less than or equal to the current balance. If valid, the amount is deducted, LocalStorage is updated, and a withdrawal transaction is recorded. If funds are insufficient, a strict "Insufficient Balance" warning is displayed.
* **Check Balance:** Retrieves the current balance from the active user object and displays it formatted on the screen.

### 5.4 Advanced Features
* **Mini Statement:** Fetches the user's transaction array, reverses it, and slices the first 5 records to show the most recent transactions in descending order. Data includes date (DD/MM/YYYY), time, transaction ID, type, and amount.
* **Receipt Generation:** After a transaction, or from the Mini Statement, users can generate a visual "ATM Slip." This interface mimics a printed thermal paper receipt in black and white, featuring the bank logo, transaction specifics, and an option to print using the browser's print API.
* **PIN Management:** Users can change their PIN by providing the old PIN and confirming a new one. A "Forgot PIN" feature allows resetting the PIN by verifying the registered mobile number.
* **Delete Account:** Users can permanently delete their account. The system requires confirmation via PIN and Account Number before purging the user object and transaction arrays from LocalStorage.

---

# CHAPTER 6: OUTPUT SCREENS

### 6.1 Welcome Screen
The landing page of the application. It features the RBJ Bank branding, a clean interface, and prominent buttons for "Insert Card / Login", "Register New Account", and "Delete Account".

### 6.2 Login Screen
A realistic ATM interface featuring an interactive keypad. It guides the user sequentially through entering their Account Number, selecting the Account Type, and entering the hidden PIN.

### 6.3 Main Menu
Upon successful authentication, the main dashboard is presented. It features a grid of clearly labeled buttons for all available operations (Deposit, Withdraw, Balance Inquiry, Mini Statement, Change PIN, Logout), styled in a premium dark mode.

### 6.4 Transaction Screens
Dynamic screens for depositing and withdrawing. They feature input fields that accept both physical keyboard inputs and clicks from the on-screen ATM keypad. Success screens show green checkmarks and updated balances.

### 6.5 Mini Statement
A structured tabular view showing the latest 5 transactions. It includes a "View Receipt" button next to each entry for deeper details.

### 6.6 Receipt Page
A high-contrast, black-and-white modal designed to look like a physical ATM printout. It includes all transactional metadata and a "Print Receipt" button.

---

# CHAPTER 7: TESTING

### 7.1 Test Cases

| Test Case ID | Feature | Test Scenario | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| TC_01 | Registration | Submit empty fields | System shows validation error. | Pass |
| TC_02 | Registration | Successful registration | Unique Account Number generated, data saved to LocalStorage. | Pass |
| TC_03 | Login | Invalid Account Number | Error message: "Account not found." | Pass |
| TC_04 | Login | Incorrect Account Type | Error message: "Invalid Account Type selected." | Pass |
| TC_05 | Withdrawal | Amount > Balance | Error message: "Insufficient Balance." | Pass |
| TC_06 | Deposit | Enter negative amount | Input rejected / Error message shown. | Pass |
| TC_07 | History | View Mini Statement | Displays maximum of 5 recent transactions accurately. | Pass |

### 7.2 Error Handling
The application employs robust client-side error handling.
* **Input Restrictions:** Number fields restrict alphabetical characters.
* **State Management:** Users cannot access the Main Menu without a valid logged-in session object in JavaScript memory.
* **Graceful Degradation:** If LocalStorage is disabled or unavailable in the browser, the application provides a warning to the user rather than crashing abruptly.

---

# CHAPTER 8: ADVANTAGES & LIMITATIONS

### 8.1 Advantages of the System
* **Highly Intuitive:** The user interface mimics real-world ATMs, ensuring zero learning curve for standard users.
* **Performance:** Relying on LocalStorage and Vanilla JavaScript ensures instantaneous loading and zero latency in transaction processing compared to server-based models.
* **Accessibility:** Keyboard support (e.g., using the 'Enter' key to submit forms) greatly enhances usability.
* **Complete Lifecycle:** Handles everything from account creation to deletion, making it a comprehensive, standalone simulation.

### 8.2 Limitations
* **Local Storage Dependency:** Because data is stored in the browser's LocalStorage, it is local to the specific machine and browser. If the user clears their browser cache, all banking data is permanently lost.
* **Lack of True Security:** While it simulates PIN authentication, the data in LocalStorage is not encrypted and can be viewed or modified by anyone with access to browser developer tools.
* **No Real Transactions:** The system does not connect to real financial gateways; it operates strictly as a local simulation.

---

# CHAPTER 9: FUTURE ENHANCEMENT

### 9.1 Planned Upgrades
* **Database Integration:** Migrating data storage from browser LocalStorage to a robust backend database (e.g., MySQL, MongoDB, or Firebase) to allow users to access their accounts across different devices.
* **Backend API Integration:** Implementing a server-side framework (like Node.js or Python Django/Flask) to handle secure authentication and encrypt data.
* **OTP Verification:** Integrating a third-party SMS API (like Twilio) to send real One-Time Passwords for registration and high-value transactions.
* **Card Scanning (RFID/NFC):** For a hardware-integrated version of the project, adding functionality to read actual NFC tags or smart cards instead of manual Account Number entry.

---

# CHAPTER 10: CONCLUSION

The **ATM Banking Management System (RBJ Bank)** project successfully simulates the core functionalities of a real-world ATM terminal in a modern, web-based environment. By utilizing HTML, CSS, and JavaScript alongside browser LocalStorage, the project demonstrates a solid understanding of frontend development, state management, and user interface design. 

The system provides a seamless, secure, and highly interactive user experience, encompassing essential banking operations with rigorous validation and error handling. This project not only meets its initial objectives of bridging theoretical concepts with practical implementation but also serves as a robust foundational model that can be easily scaled and integrated with secure backend technologies in the future. It stands as a comprehensive demonstration of software engineering principles applied to real-world financial systems.

---

# REFERENCES

* **Books:**
  * *JavaScript and JQuery: Interactive Front-End Web Development* by Jon Duckett.
  * *HTML and CSS: Design and Build Websites* by Jon Duckett.
* **Websites / Documentation:**
  * Mozilla Developer Network (MDN) Web Docs - HTML, CSS, and JavaScript Reference (https://developer.mozilla.org)
  * W3Schools - Frontend Web Development Tutorials (https://www.w3schools.com)
  * Web Storage API Documentation (LocalStorage implementations)
* **Tools:**
  * Visual Studio Code (IDE)
  * Google Chrome Developer Tools (for debugging and testing)

---
*End of Document*
