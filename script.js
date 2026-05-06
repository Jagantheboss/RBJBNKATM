function formatDate(dateObj) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
}

const API_URL = 'http://localhost:5000/api';

class ATMDatabase {
    constructor() {}

    async getUser(accNo) {
        try {
            const res = await fetch(`${API_URL}/user/${accNo}`);
            if (!res.ok) return null;
            return await res.json();
        } catch (e) { console.error(e); return null; }
    }

    async deleteUser(accNo) {
        try {
            const res = await fetch(`${API_URL}/delete-account`, {
                method: 'DELETE', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ accountNumber: accNo })
            });
            return res.ok;
        } catch (e) { return false; }
    }
    
    async login(accountNumber, pin) {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accountNumber, pin })
        });
        return await res.json();
    }

    async withdraw(accountNumber, amount) {
        const res = await fetch(`${API_URL}/withdraw`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accountNumber, amount })
        });
        return await res.json();
    }

    async deposit(accountNumber, amount) {
        const res = await fetch(`${API_URL}/deposit`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accountNumber, amount })
        });
        return await res.json();
    }

    async changePin(accountNumber, newPin) {
        const res = await fetch(`${API_URL}/change-pin`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accountNumber, newPin })
        });
        return await res.json();
    }

    async resetPin(accountNumber, mobile, newPin) {
        const res = await fetch(`${API_URL}/reset-pin`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accountNumber, mobile, newPin })
        });
        return await res.json();
    }
    
    async registerAccount(name, mobile, pin, deposit, accountType) {
        const res = await fetch(`${API_URL}/register`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, mobile, pin, deposit, accountType })
        });
        return await res.json();
    }
}

// ATM Logic
class ATMMachine {
    constructor() {
        this.db = new ATMDatabase();
        this.currentScreen = 'loading-screen';
        this.currentUser = null;
        this.currentAccNo = null;
        this.inputMode = null; // 'login-acc', 'login-pin', 'action', null
        this.activeAction = null; // 'withdraw', 'deposit', 'pin'
        this.sessionAccountType = 'Savings';

        // Audio
        this.audioBeep = document.getElementById('beep-sound');
        this.audioCash = document.getElementById('cash-sound');
        this.audioError = document.getElementById('error-sound');
        this.audioSuccess = document.getElementById('success-sound');
        this.audioCard = document.getElementById('card-sound');

        this.init();
        this.setupKeyboardEvents();
    }

    setupKeyboardEvents() {
        // Global Keyboard Listener
        document.addEventListener('keydown', (e) => {
            if (this.currentScreen === 'loading-screen' || this.currentScreen === 'result-screen' || this.currentScreen === 'welcome-screen' || this.currentScreen === 'reg-success-screen') return;
            
            if (this.currentScreen === 'register-screen') {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const inputs = ['reg-fname', 'reg-lname', 'reg-mobile', 'reg-pin', 'reg-deposit'];
                    const activeId = document.activeElement ? document.activeElement.id : '';
                    const idx = inputs.indexOf(activeId);
                    if (idx !== -1 && idx < inputs.length - 1) {
                        document.getElementById(inputs[idx + 1]).focus();
                    } else {
                        this.registerAccount();
                    }
                }
                return;
            }

            if (this.currentScreen === 'delete-screen') {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.processDeleteAccount();
                }
                return;
            }

            if (this.currentScreen === 'pin-recovery-screen') {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.verifyRecoveryDetails();
                }
                return;
            }

            if (this.currentScreen === 'account-type-screen') {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.confirmAccountType();
                }
                return;
            }

            if (this.currentScreen === 'set-new-pin-screen') {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.resetPin();
                }
                return;
            }

            if (e.key >= '0' && e.key <= '9') {
                e.preventDefault(); // Prevent native typing so we strictly control values
                this.pressKey(e.key);
                this.animateKey('key-' + e.key);
            } else if (e.key === 'Backspace') {
                e.preventDefault();
                this.deleteKey();
                this.animateKey('key-clear');
            } else if (e.key === 'Enter') {
                e.preventDefault();
                this.cmdKey('ENTER');
                this.animateKey('key-enter');
            } else if (e.key === 'Escape') {
                e.preventDefault();
                this.cmdKey('CANCEL');
                this.animateKey('key-cancel');
            }
            this.focusInput();
        });

        // Always keep focus on active input to show blinking cursor if clicking elsewhere
        document.addEventListener('click', (e) => {
            if (this.currentScreen !== 'register-screen') {
                this.focusInput();
            }
        });
    }

    focusInput() {
        if (!this.inputMode) return;
        setTimeout(() => {
            let el = null;
            if (this.inputMode === 'login-acc') el = document.getElementById('login-acc');
            else if (this.inputMode === 'login-pin') el = document.getElementById('login-pin');
            else if (this.inputMode === 'action') el = document.getElementById('action-input');
            
            if (el) {
                el.focus();
                // Move cursor to the end
                const val = el.value;
                el.value = '';
                el.value = val;
            }
        }, 10);
    }

    animateKey(keyId) {
        const el = document.getElementById(keyId);
        if (el) {
            el.classList.add('active-key');
            setTimeout(() => el.classList.remove('active-key'), 150);
        }
    }

    playSound(type) {
        let audio;
        if (type === 'beep' && this.audioBeep) {
            audio = this.audioBeep;
        } else if (type === 'cash' && this.audioCash) {
            audio = this.audioCash;
        } else if (type === 'error' && this.audioError) {
            audio = this.audioError;
        } else if (type === 'success' && this.audioSuccess) {
            audio = this.audioSuccess;
        } else if (type === 'card' && this.audioCard) {
            audio = this.audioCard;
        }
        
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(e => {});
        }
    }

    init() {
        this.showScreen('welcome-screen');
        this.setCardLight(true);
    }

    showScreen(screenId) {
        const screens = document.querySelectorAll('.screen');
        screens.forEach(s => s.classList.remove('active'));
        screens.forEach(s => s.classList.add('hidden'));
        
        document.getElementById(screenId).classList.remove('hidden');
        document.getElementById(screenId).classList.add('active');
        this.currentScreen = screenId;

        // Reset states based on screen
        if(screenId === 'welcome-screen') {
            this.currentUser = null;
            this.currentAccNo = null;
            this.inputMode = null;
            this.setCardLight(true);
            document.querySelector('.card').classList.remove('inserted');
        } else if (screenId === 'login-pin-screen') {
            document.getElementById('forgot-pin-container').classList.add('hidden');
            this.setCardLight(false);
        } else {
            this.setCardLight(false);
        }
    }

    setCardLight(active) {
        const light = document.getElementById('card-light');
        if (active) {
            light.classList.add('blinking-green');
            light.classList.remove('blinking-red');
        } else {
            light.classList.remove('blinking-green');
        }
    }

    setCashLight(active) {
        const light = document.getElementById('cash-light');
        if (active) {
            light.classList.add('blinking-green');
        } else {
            light.classList.remove('blinking-green');
        }
    }

    showMessage(elementId, msg, isError = false) {
        const el = document.getElementById(elementId);
        el.innerText = msg;
        el.className = 'msg ' + (isError ? 'error' : 'success');
        if (isError) this.playSound('error');
    }

    insertCard() {
        document.querySelector('.card').classList.add('inserted');
        this.playSound('card');
        setTimeout(() => {
            this.showScreen('login-acc-screen');
            this.inputMode = 'login-acc';
            document.getElementById('login-acc').value = '';
            document.getElementById('login-pin').value = '';
            this.showMessage('login-acc-msg', 'Enter Account Number via Keypad', false);
            this.focusInput();
        }, 1200);
    }

    // Keypad Logic
    pressKey(num) {
        this.playSound('beep');
        
        if (this.currentScreen === 'register-screen') return; // Handled by standard inputs

        if (this.inputMode === 'login-acc') {
            const inp = document.getElementById('login-acc');
            inp.value += num;
        } else if (this.inputMode === 'login-pin') {
            const inp = document.getElementById('login-pin');
            if (inp.value.length < 4) inp.value += num;
        } else if (this.inputMode === 'action') {
            const inp = document.getElementById('action-input');
            if (this.activeAction === 'pin' && inp.value.length >= 4) return;
            inp.value += num;
        }
        this.focusInput();
    }

    deleteKey() {
        this.playSound('beep');
        if (this.currentScreen === 'register-screen') return;

        if (this.inputMode === 'login-acc') {
            const inp = document.getElementById('login-acc');
            inp.value = inp.value.slice(0, -1);
        } else if (this.inputMode === 'login-pin') {
            const inp = document.getElementById('login-pin');
            inp.value = inp.value.slice(0, -1);
        } else if (this.inputMode === 'action') {
            const inp = document.getElementById('action-input');
            inp.value = inp.value.slice(0, -1);
        }
    }

    async cmdKey(cmd) {
        this.playSound('beep');

        if (cmd === 'CANCEL') {
            this.logout();
            return;
        }

        if (cmd === 'CLEAR') {
            this.deleteKey(); // Clearing one digit at a time like backspace is more standard
            this.focusInput();
            return;
        }

        if (cmd === 'ENTER') {
            if (this.inputMode === 'login-acc') {
                const acc = document.getElementById('login-acc').value.trim();
                if (!acc) {
                    this.showMessage('login-acc-msg', 'Please enter account number', true);
                    return;
                }
                const user = await this.db.getUser(acc);
                if (!user) {
                    this.showMessage('login-acc-msg', 'Invalid Account Number', true);
                    return;
                }
                this.currentAccNo = acc;
                this.currentUser = user;
                this.showAccountTypeScreen();
            } else if (this.inputMode === 'login-pin') {
                await this.authenticate();
            } else if (this.inputMode === 'action') {
                await this.processAction();
            }
        }
    }

    async authenticate() {
        const pin = document.getElementById('login-pin').value;
        if (pin.length !== 4) {
            this.showMessage('login-pin-msg', 'PIN must be 4 digits', true);
            document.getElementById('login-pin').value = '';
            return;
        }

        const res = await this.db.login(this.currentAccNo, pin);

        if (res.error === 'Account blocked') {
            this.showMessage('login-pin-msg', 'CARD BLOCKED. Contact Branch.', true);
            setTimeout(() => this.logout(), 3000);
            return;
        }

        if (res.error) {
            const remaining = 3 - (res.failedAttempts || 0);
            document.getElementById('attempts').innerText = remaining;
            
            if (remaining <= 0) {
                // Remove blocking, show reset option instead
                this.showMessage('login-pin-msg', 'Too many failed attempts. Reset PIN required.', true);
                document.getElementById('forgot-pin-container').classList.remove('hidden');
            } else {
                this.showMessage('login-pin-msg', 'Incorrect PIN.', true);
                document.getElementById('login-pin').value = '';
            }
            return;
        }

        // Success
        this.currentUser = res.user;
        
        this.showScreen('processing-screen');
        document.getElementById('processing-title').innerText = 'LOADING ACCOUNT...';
        document.getElementById('processing-message').innerText = `Loading your ${this.sessionAccountType} Account`;
        
        setTimeout(() => {
            this.showMainMenu();
        }, 1500);
    }

    showPinRecoveryScreen() {
        this.showScreen('pin-recovery-screen');
        this.inputMode = null;
        document.getElementById('recovery-acc').value = this.currentAccNo || '';
        document.getElementById('recovery-mobile').value = '';
        this.showMessage('recovery-msg', '', false);
    }

    async verifyRecoveryDetails() {
        const acc = document.getElementById('recovery-acc').value.trim();
        const mob = document.getElementById('recovery-mobile').value.trim();
        
        if (!acc || !mob) {
            this.showMessage('recovery-msg', 'Please fill all fields', true);
            return;
        }

        const user = await this.db.getUser(acc);
        if (!user || user.mobile !== mob) {
            this.showMessage('recovery-msg', 'Invalid Account or Mobile Number', true);
            return;
        }

        this.tempRecoveryAcc = acc;
        this.showScreen('set-new-pin-screen');
        this.inputMode = null;
        document.getElementById('new-recovery-pin').value = '';
        this.showMessage('new-pin-msg', '', false);
    }

    async resetPin() {
        const newPin = document.getElementById('new-recovery-pin').value;
        const mob = document.getElementById('recovery-mobile').value.trim();
        if (newPin.length !== 4) {
            this.showMessage('new-pin-msg', 'PIN must be 4 digits', true);
            return;
        }

        const res = await this.db.resetPin(this.tempRecoveryAcc, mob, newPin);

        this.showScreen('processing-screen');
        document.getElementById('processing-title').innerText = 'RESETTING PIN...';
        document.getElementById('processing-message').innerText = 'Please wait';

        setTimeout(() => {
            this.showScreen('login-acc-screen');
            this.inputMode = 'login-acc';
            document.getElementById('login-acc').value = '';
            document.getElementById('login-pin').value = '';
            this.showMessage('login-acc-msg', 'PIN Reset Successful. Please Login.', false);
            this.focusInput();
        }, 2000);
    }

    showAccountTypeScreen() {
        this.showScreen('account-type-screen');
        this.inputMode = null; // Disable keypad input for this screen
        document.getElementById('user-name-display').innerText = this.currentUser.name;
        document.getElementById('display-account-type').innerText = this.currentUser.accountType + ' Account';
        this.showMessage('account-type-msg', 'Verify account type to proceed', false);
    }

    confirmAccountType() {
        this.sessionAccountType = this.currentUser.accountType;
        this.showScreen('loading-screen');
        setTimeout(() => {
            this.showPinScreen();
        }, 1000);
    }

    showPinScreen() {
        this.showScreen('login-pin-screen');
        this.inputMode = 'login-pin';
        document.getElementById('login-pin').value = '';
        this.showMessage('login-pin-msg', 'Enter PIN via Keypad', false);
        document.getElementById('attempts').innerText = 3 - this.currentUser.failedAttempts;
        this.focusInput();
    }

    async showMainMenu() {
        this.showScreen('main-menu');
        this.inputMode = null;
        // Reload user data to get latest balance
        this.currentUser = await this.db.getUser(this.currentAccNo);
        this.updateMainMenuDisplay();
    }

    updateMainMenuDisplay() {
        document.getElementById('user-name-main').innerText = this.currentUser.name;
        document.getElementById('account-type-display').innerText = this.sessionAccountType;
        document.getElementById('balance-display').innerText = this.currentUser.balance.toLocaleString();
    }

    async prepareAction(action) {
        this.activeAction = action;
        
        if (action === 'balance') {
            // Reload user data to get latest balance
            this.currentUser = await this.db.getUser(this.currentAccNo);
            this.showResult('BALANCE INQUIRY', `Available Balance:<br><h2>₹${this.currentUser.balance.toLocaleString()}</h2>`);
            return;
        }

        if (action === 'history') {
            await this.showHistory();
            return;
        }

        this.showScreen('action-screen');
        this.inputMode = 'action';
        document.getElementById('action-input').value = '';
        document.getElementById('action-input').type = action === 'pin' ? 'password' : 'text';
        
        const title = document.getElementById('action-title');
        const label = document.getElementById('action-label');
        const msg = document.getElementById('action-msg');
        msg.innerText = '';

        if (action === 'withdraw') {
            title.innerText = 'CASH WITHDRAWAL';
            label.innerText = 'Enter Amount (Multiples of 100):';
        } else if (action === 'deposit') {
            title.innerText = 'CASH DEPOSIT';
            label.innerText = 'Enter Amount to Deposit:';
        } else if (action === 'pin') {
            title.innerText = 'CHANGE PIN';
            label.innerText = 'Enter New 4-Digit PIN:';
        }
        this.focusInput();
    }

    async processAction() {
        const inputVal = document.getElementById('action-input').value;
        if (!inputVal) return;

        if (this.activeAction === 'withdraw') {
            const amt = parseInt(inputVal);
            if (amt <= 0 || amt % 100 !== 0) {
                this.showMessage('action-msg', 'Enter valid amount (multiples of 100)', true);
                return;
            }
            
            this.showScreen('processing-screen');
            document.getElementById('processing-title').innerText = 'PROCESSING WITHDRAWAL...';
            document.getElementById('processing-message').innerText = 'Please wait while we dispense cash';
            
            const res = await this.db.withdraw(this.currentAccNo, amt);
            if (res.error) {
                this.showScreen('action-screen');
                this.showMessage('action-msg', res.error, true);
                return;
            }

            setTimeout(() => {
                this.currentUser.balance = res.balance;
                this.updateMainMenuDisplay(); // Instant balance update
                
                this.playSound('cash');
                this.setCashLight(true);
                
                setTimeout(() => {
                    this.setCashLight(false);
                    this.showResult('TRANSACTION SUCCESSFUL', `Please collect your cash.<br>Amount Withdrawn: ₹${amt.toLocaleString()}<br>Available Balance: ₹${this.currentUser.balance.toLocaleString()}`);
                }, 2000);
            }, 2000);
        }
        else if (this.activeAction === 'deposit') {
            const amt = parseInt(inputVal);
            if (amt <= 0) {
                this.showMessage('action-msg', 'Enter valid amount', true);
                return;
            }
            if (this.sessionAccountType === 'Savings' && amt < 500) {
                this.showMessage('action-msg', 'Minimum deposit is ₹500 for Savings account', true);
                return;
            }
            
            this.showScreen('processing-screen');
            document.getElementById('processing-title').innerText = 'PROCESSING DEPOSIT...';
            document.getElementById('processing-message').innerText = 'Please insert cash into the slot';
            
            const res = await this.db.deposit(this.currentAccNo, amt);
            if (res.error) {
                this.showScreen('action-screen');
                this.showMessage('action-msg', res.error, true);
                return;
            }

            setTimeout(() => {
                this.setCashLight(true);
                setTimeout(() => {
                    this.setCashLight(false);
                    this.currentUser.balance = res.balance;
                    this.updateMainMenuDisplay(); // Instant balance update
                    
                    this.playSound('cash');
                    this.showResult('CASH DEPOSITED', `Amount Deposited: ₹${amt.toLocaleString()}<br>Available Balance: ₹${this.currentUser.balance.toLocaleString()}`);
                }, 1500);
            }, 1000);
        }
        else if (this.activeAction === 'pin') {
            if (inputVal.length !== 4) {
                this.showMessage('action-msg', 'PIN must be 4 digits', true);
                return;
            }
            
            this.showScreen('processing-screen');
            document.getElementById('processing-title').innerText = 'CHANGING PIN...';
            document.getElementById('processing-message').innerText = 'Please wait';
            
            const res = await this.db.changePin(this.currentAccNo, inputVal);

            setTimeout(() => {
                this.showResult('PIN CHANGED', `Your ATM PIN has been successfully changed.`);
            }, 1500);
        }
    }

    showResult(title, htmlContent) {
        this.showScreen('result-screen');
        document.getElementById('result-title').innerText = title;
        document.getElementById('receipt-details').innerHTML = `
            <p><strong>Date:</strong> ${formatDate(new Date())}</p>
            <p><strong>Account:</strong> XXXX${this.currentAccNo.slice(-2)} (${this.sessionAccountType})</p>
            <br>
            ${htmlContent}
        `;
        this.playSound('success');
    }

    async showHistory() {
        // Reload user data from database to get latest transactions
        this.currentUser = await this.db.getUser(this.currentAccNo);
        
        this.showScreen('history-screen');
        const list = document.getElementById('history-list');
        list.innerHTML = '';
        
        if (this.currentUser.history.length === 0) {
            list.innerHTML = '<p>No transactions found.</p>';
            return;
        }

        // Show only the last 5 transactions
        const lastFiveTransactions = this.currentUser.history.slice(-5).reverse();
        
        if (lastFiveTransactions.length === 0) {
            list.innerHTML = '<p>No transactions found.</p>';
            return;
        }
        
        lastFiveTransactions.forEach(tx => {
            const isCredit = tx.type === 'Deposit' || tx.type === 'Initial Deposit';
            const displayDate = tx.date; // Use full stored DD/MM/YYYY format
            list.innerHTML += `
                <div class="transaction-item">
                    <div class="transaction-header">
                        <small class="transaction-date">${displayDate}</small>
                        <span class="transaction-type">${tx.type}</span>
                    </div>
                    <div class="transaction-details">
                        <span class="transaction-amount ${isCredit ? 'success' : 'error'}">${isCredit ? '+' : '-'}₹${tx.amount.toLocaleString()}</span>
                        <div style="display: flex; flex-direction: column; align-items: flex-end;">
                            <span class="transaction-balance">Balance: ₹${tx.balance.toLocaleString()}</span>
                            <button class="action-btn glow-btn" style="font-size: 10px; padding: 2px 6px; margin-top: 5px; color: #fff;" onclick="atm.viewTransactionReceipt('${tx.date}', '${tx.type}', ${tx.amount}, ${tx.balance})">View Receipt</button>
                        </div>
                    </div>
                </div>
            `;
        });
    }

    showReceiptModal() {
        const modal = document.getElementById('receipt-modal');
        const content = document.getElementById('receipt-print-content');
        
        content.innerHTML = `
            <div class="receipt-header">
                <h3>RBJ ATM RECEIPT</h3>
                <p>Transaction Date: ${formatDate(new Date())}</p>
                <p>Account No: XXXX${this.currentAccNo.slice(-2)}</p>
                <p>Account Type: ${this.sessionAccountType}</p>
                <p>Name: ${this.currentUser.name}</p>
            </div>
            <div class="receipt-body">
                ${document.getElementById('receipt-details').innerHTML}
            </div>
            <div class="receipt-footer">
                <p>Thank you for banking with RBJ</p>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    viewTransactionReceipt(date, type, amount, balance) {
        const modal = document.getElementById('receipt-modal');
        const content = document.getElementById('receipt-print-content');
        
        content.innerHTML = `
            <div class="receipt-header">
                <h3>RBJ ATM RECEIPT</h3>
                <p>Transaction Date: ${date}</p>
                <p>Account No: XXXX${this.currentAccNo.slice(-2)}</p>
                <p>Account Type: ${this.sessionAccountType}</p>
                <p>Name: ${this.currentUser.name}</p>
            </div>
            <div class="receipt-body">
                <p><strong>Transaction Type:</strong> ${type}</p>
                <p><strong>Amount:</strong> ₹${amount.toLocaleString()}</p>
                <p><strong>Available Balance:</strong> ₹${balance.toLocaleString()}</p>
            </div>
            <div class="receipt-footer">
                <p>Thank you for banking with RBJ</p>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    closeReceiptModal() {
        document.getElementById('receipt-modal').classList.add('hidden');
    }

    printReceipt() {
        const printContent = document.getElementById('receipt-print-content').innerHTML;
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>RBJ Bank Receipt</title>
                    <style>
                        body { font-family: 'Courier New', monospace; margin: 20px; }
                        .receipt-header, .receipt-body, .receipt-footer { margin: 20px 0; }
                        h3 { text-align: center; border-bottom: 1px solid #000; padding-bottom: 10px; }
                        p { margin: 5px 0; }
                        .receipt-footer { text-align: center; font-size: 12px; margin-top: 30px; }
                    </style>
                </head>
                <body>
                    ${printContent}
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }

    cancelAction() {
        this.activeAction = null;
        this.inputMode = null;
        this.showScreen('main-menu');
        this.updateMainMenuDisplay();
    }

    logout() {
        // Show confirmation dialog
        const confirmed = confirm('Are you sure you want to exit? Your card will be returned.');
        if (confirmed) {
            this.playSound('card');
            this.showScreen('loading-screen');
            setTimeout(() => {
                this.showScreen('welcome-screen');
            }, 1500);
        }
    }

    downloadReceipt() {
        if (!window.jspdf) {
            alert('PDF Library not loaded yet.');
            return;
        }
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        doc.setFontSize(22);
        doc.text("RBJ ATM RECEIPT", 20, 20);
        
        doc.setFontSize(12);
        doc.text(`Date & Time: ${formatDate(new Date())}`, 20, 35);
        doc.text(`Account No: XXXX${this.currentAccNo.slice(-2)}`, 20, 45);
        doc.text(`Account Type: ${this.sessionAccountType}`, 20, 55);
        doc.text(`Name: ${this.currentUser.name}`, 20, 65);
        
        doc.line(20, 70, 190, 70);
        
        let y = 80;
        doc.setFontSize(14);
        doc.text("Mini Statement (Last 5)", 20, y);
        y += 10;
        doc.setFontSize(10);
        
        const lastFive = this.currentUser.history.slice(0, 5);
        lastFive.forEach(tx => {
            doc.text(`${tx.date} | ${tx.type} | Rs.${tx.amount}`, 20, y);
            y += 8;
        });
        
        doc.line(20, y+2, 190, y+2);
        y += 15;
        doc.setFontSize(14);
        doc.text(`Available Balance: Rs. ${this.currentUser.balance}`, 20, y);
        
        doc.save(`Receipt_RBJ_${this.currentAccNo}.pdf`);
    }

    // Registration (Extra Feature for new users)
    async registerAccount() {
        const fname = document.getElementById('reg-fname').value.trim();
        const lname = document.getElementById('reg-lname').value.trim();
        const mobile = document.getElementById('reg-mobile').value.trim();
        const pin = document.getElementById('reg-pin').value;
        const dep = document.getElementById('reg-deposit').value;
        const accountType = document.querySelector('input[name="account-type"]:checked').value;
        
        if (!fname || !lname || pin.length !== 4 || !dep || parseInt(dep) < 0) {
            this.showMessage('reg-msg', 'Please fill all fields correctly. PIN must be 4 digits.', true);
            return;
        }

        if (mobile.length !== 10 || !/^\d+$/.test(mobile)) {
            this.showMessage('reg-msg', 'Mobile number must be exactly 10 digits.', true);
            return;
        }

        if (accountType === 'Savings' && parseInt(dep) < 500) {
            this.showMessage('reg-msg', 'Minimum deposit is ₹500 for Savings account.', true);
            return;
        }

        const name = fname + ' ' + lname;
        
        this.showScreen('loading-screen');

        const res = await this.db.registerAccount(name, mobile, pin, parseInt(dep), accountType);
        if (res.error) {
            this.showScreen('register-screen');
            this.showMessage('reg-msg', res.error, true);
            return;
        }

        const accNo = res.accountNumber;
        
        this.tempRegData = {
            accNo: accNo,
            name: name,
            mobile: mobile,
            accountType: accountType,
            balance: parseInt(dep)
        };
        
        setTimeout(() => {
            this.showScreen('reg-success-screen');
            document.getElementById('new-account-no').innerText = accNo;
            document.getElementById('reg-fname').value = '';
            document.getElementById('reg-lname').value = '';
            document.getElementById('reg-mobile').value = '';
            document.getElementById('reg-pin').value = '';
            document.getElementById('reg-deposit').value = '';
        }, 1500);
    }

    showRegReceiptModal() {
        const modal = document.getElementById('receipt-modal');
        const content = document.getElementById('receipt-print-content');
        
        content.innerHTML = `
            <div class="receipt-header">
                <h3>RBJ BANK - NEW ACCOUNT</h3>
                <p>Date: ${formatDate(new Date())}</p>
            </div>
            <div class="receipt-body">
                <p><strong>Account Name:</strong> ${this.tempRegData.name}</p>
                <p><strong>Account No:</strong> ${this.tempRegData.accNo}</p>
                <p><strong>Account Type:</strong> ${this.tempRegData.accountType}</p>
                <p><strong>Initial Deposit:</strong> ₹${this.tempRegData.balance.toLocaleString()}</p>
            </div>
            <div class="receipt-footer">
                <p>Thank you for choosing RBJ</p>
                <p>Please keep your Account No safe.</p>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    printRegReceipt() {
        const printContent = `
            <div class="receipt-header">
                <h3>RBJ BANK - NEW ACCOUNT</h3>
                <p>Date: ${formatDate(new Date())}</p>
            </div>
            <div class="receipt-body">
                <p><strong>Account Name:</strong> ${this.tempRegData.name}</p>
                <p><strong>Account No:</strong> ${this.tempRegData.accNo}</p>
                <p><strong>Account Type:</strong> ${this.tempRegData.accountType}</p>
                <p><strong>Initial Deposit:</strong> ₹${this.tempRegData.balance.toLocaleString()}</p>
            </div>
            <div class="receipt-footer">
                <p>Thank you for choosing RBJ</p>
                <p>Please keep your Account No safe.</p>
            </div>
        `;
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>RBJ - New Account Receipt</title>
                    <style>
                        body { font-family: 'Courier New', monospace; margin: 20px; }
                        .receipt-header, .receipt-body, .receipt-footer { margin: 20px 0; }
                        h3 { text-align: center; border-bottom: 1px solid #000; padding-bottom: 10px; }
                        p { margin: 5px 0; }
                        .receipt-footer { text-align: center; font-size: 12px; margin-top: 30px; border-top: 1px solid #000; padding-top: 15px;}
                    </style>
                </head>
                <body>
                    ${printContent}
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }

    showDeleteScreen() {
        this.showScreen('delete-screen');
        document.getElementById('delete-acc-no').value = '';
        this.showMessage('delete-msg', '', false);
        setTimeout(() => document.getElementById('delete-acc-no').focus(), 100);
    }

    async processDeleteAccount() {
        const accNo = document.getElementById('delete-acc-no').value.trim();
        if (!accNo) {
            this.showMessage('delete-msg', 'Please enter an Account Number', true);
            return;
        }

        const user = await this.db.getUser(accNo);
        if (!user) {
            this.showMessage('delete-msg', 'Account does not exist', true);
            return;
        }

        const confirmed = confirm(`Are you sure you want to delete account ${accNo} (${user.name})? This action cannot be undone.`);
        if (confirmed) {
            const success = await this.db.deleteUser(accNo);
            if (success) {
                this.showMessage('delete-msg', 'Account deleted successfully', false);
                setTimeout(() => this.showScreen('welcome-screen'), 2000);
            }
        }
    }
}

// Initialize ATM
window.atm = new ATMMachine();
