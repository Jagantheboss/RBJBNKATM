const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new sqlite3.Database('./bank.db', (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to SQLite database.');
        
        // Create Users table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            accountNumber TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            mobile TEXT NOT NULL,
            pin TEXT NOT NULL,
            accountType TEXT NOT NULL,
            balance INTEGER DEFAULT 0,
            failedAttempts INTEGER DEFAULT 0,
            blocked INTEGER DEFAULT 0
        )`);

        // Create Transactions table
        db.run(`CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            accountNumber TEXT NOT NULL,
            date TEXT NOT NULL,
            type TEXT NOT NULL,
            amount INTEGER NOT NULL,
            balance INTEGER NOT NULL,
            FOREIGN KEY(accountNumber) REFERENCES users(accountNumber)
        )`);
    }
});

// Helper function to run DB queries with Promises
const dbGet = (query, params) => new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => err ? reject(err) : resolve(row));
});

const dbAll = (query, params) => new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => err ? reject(err) : resolve(rows));
});

const dbRun = (query, params) => new Promise((resolve, reject) => {
    db.run(query, params, function(err) {
        if (err) reject(err);
        else resolve(this);
    });
});

// Create default user if not exists
async function initDefaultUser() {
    try {
        const user = await dbGet('SELECT * FROM users WHERE accountNumber = ?', ['1001']);
        if (!user) {
            const hashedPin = await bcrypt.hash('1234', 10);
            await dbRun(
                'INSERT INTO users (accountNumber, name, mobile, pin, accountType, balance, failedAttempts, blocked) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                ['1001', 'Jagan', '9876543210', hashedPin, 'Savings', 50000, 0, 0]
            );
            
            const dateStr = new Date().toLocaleDateString('en-GB'); // DD/MM/YYYY format
            await dbRun(
                'INSERT INTO transactions (accountNumber, date, type, amount, balance) VALUES (?, ?, ?, ?, ?)',
                ['1001', dateStr, 'Initial Deposit', 50000, 50000]
            );
            console.log('Default user created.');
        }
    } catch (err) {
        console.error('Error creating default user', err);
    }
}

setTimeout(initDefaultUser, 1000);

// API Endpoints

// GET /api/user/:accountNo
app.get('/api/user/:accountNo', async (req, res) => {
    try {
        const user = await dbGet('SELECT accountNumber, name, mobile, accountType, balance, failedAttempts, blocked FROM users WHERE accountNumber = ?', [req.params.accountNo]);
        if (!user) return res.status(404).json({ error: 'User not found' });
        
        const transactions = await dbAll('SELECT * FROM transactions WHERE accountNumber = ? ORDER BY id ASC', [req.params.accountNo]);
        user.history = transactions;
        user.blocked = user.blocked === 1;
        
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/register
app.post('/api/register', async (req, res) => {
    try {
        const { name, mobile, pin, deposit, accountType } = req.body;
        
        // Generate new account number
        const row = await dbGet('SELECT MAX(CAST(accountNumber AS INTEGER)) as maxAcc FROM users');
        let newAccNo = 1001;
        if (row && row.maxAcc >= 1000) {
            newAccNo = row.maxAcc + 1;
        }
        const accNoStr = newAccNo.toString();
        
        const hashedPin = await bcrypt.hash(pin, 10);
        
        await dbRun(
            'INSERT INTO users (accountNumber, name, mobile, pin, accountType, balance, failedAttempts, blocked) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [accNoStr, name, mobile, hashedPin, accountType, deposit, 0, 0]
        );
        
        const dateStr = new Date().toLocaleDateString('en-GB');
        await dbRun(
            'INSERT INTO transactions (accountNumber, date, type, amount, balance) VALUES (?, ?, ?, ?, ?)',
            [accNoStr, dateStr, 'Initial Deposit', deposit, deposit]
        );
        
        res.status(201).json({ success: true, accountNumber: accNoStr });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/login
app.post('/api/login', async (req, res) => {
    try {
        const { accountNumber, pin } = req.body;
        const user = await dbGet('SELECT * FROM users WHERE accountNumber = ?', [accountNumber]);
        
        if (!user) return res.status(404).json({ error: 'User not found' });
        if (user.blocked === 1) return res.status(403).json({ error: 'Account blocked' });
        
        const match = await bcrypt.compare(pin, user.pin);
        
        if (!match) {
            let failed = user.failedAttempts + 1;
            await dbRun('UPDATE users SET failedAttempts = ? WHERE accountNumber = ?', [failed, accountNumber]);
            return res.status(401).json({ error: 'Incorrect PIN', failedAttempts: failed });
        }
        
        await dbRun('UPDATE users SET failedAttempts = 0 WHERE accountNumber = ?', [accountNumber]);
        
        const transactions = await dbAll('SELECT * FROM transactions WHERE accountNumber = ? ORDER BY id ASC', [accountNumber]);
        const userData = { ...user, history: transactions, blocked: false };
        delete userData.pin;
        
        res.json({ success: true, user: userData });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/verify-account-type
app.post('/api/verify-account-type', async (req, res) => {
    try {
        const { accountNumber, accountType } = req.body;
        const user = await dbGet('SELECT accountType FROM users WHERE accountNumber = ?', [accountNumber]);
        if (!user) return res.status(404).json({ error: 'User not found' });
        
        if (user.accountType === accountType) {
            res.json({ success: true });
        } else {
            res.status(400).json({ error: 'Account type mismatch' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/withdraw
app.post('/api/withdraw', async (req, res) => {
    try {
        const { accountNumber, amount } = req.body;
        const user = await dbGet('SELECT balance FROM users WHERE accountNumber = ?', [accountNumber]);
        
        if (!user) return res.status(404).json({ error: 'User not found' });
        if (user.balance < amount) return res.status(400).json({ error: 'Insufficient funds' });
        
        const newBalance = user.balance - amount;
        await dbRun('UPDATE users SET balance = ? WHERE accountNumber = ?', [newBalance, accountNumber]);
        
        const dateStr = new Date().toLocaleDateString('en-GB');
        await dbRun(
            'INSERT INTO transactions (accountNumber, date, type, amount, balance) VALUES (?, ?, ?, ?, ?)',
            [accountNumber, dateStr, 'Withdrawal', amount, newBalance]
        );
        
        res.json({ success: true, balance: newBalance });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/deposit
app.post('/api/deposit', async (req, res) => {
    try {
        const { accountNumber, amount } = req.body;
        const user = await dbGet('SELECT balance FROM users WHERE accountNumber = ?', [accountNumber]);
        
        if (!user) return res.status(404).json({ error: 'User not found' });
        
        const newBalance = user.balance + amount;
        await dbRun('UPDATE users SET balance = ? WHERE accountNumber = ?', [newBalance, accountNumber]);
        
        const dateStr = new Date().toLocaleDateString('en-GB');
        await dbRun(
            'INSERT INTO transactions (accountNumber, date, type, amount, balance) VALUES (?, ?, ?, ?, ?)',
            [accountNumber, dateStr, 'Deposit', amount, newBalance]
        );
        
        res.json({ success: true, balance: newBalance });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/balance/:accountNo
app.get('/api/balance/:accountNo', async (req, res) => {
    try {
        const user = await dbGet('SELECT balance FROM users WHERE accountNumber = ?', [req.params.accountNo]);
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({ balance: user.balance });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/transactions/:accountNo
app.get('/api/transactions/:accountNo', async (req, res) => {
    try {
        const transactions = await dbAll('SELECT * FROM transactions WHERE accountNumber = ? ORDER BY id ASC', [req.params.accountNo]);
        res.json({ history: transactions });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/change-pin
app.post('/api/change-pin', async (req, res) => {
    try {
        const { accountNumber, newPin } = req.body;
        const hashedPin = await bcrypt.hash(newPin, 10);
        await dbRun('UPDATE users SET pin = ? WHERE accountNumber = ?', [hashedPin, accountNumber]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/reset-pin
app.post('/api/reset-pin', async (req, res) => {
    try {
        const { accountNumber, mobile, newPin } = req.body;
        const user = await dbGet('SELECT mobile FROM users WHERE accountNumber = ?', [accountNumber]);
        
        if (!user) return res.status(404).json({ error: 'User not found' });
        if (user.mobile !== mobile) return res.status(400).json({ error: 'Invalid mobile number' });
        
        const hashedPin = await bcrypt.hash(newPin, 10);
        await dbRun('UPDATE users SET pin = ?, failedAttempts = 0 WHERE accountNumber = ?', [hashedPin, accountNumber]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/delete-account
app.delete('/api/delete-account', async (req, res) => {
    try {
        const { accountNumber } = req.body;
        await dbRun('DELETE FROM transactions WHERE accountNumber = ?', [accountNumber]);
        const result = await dbRun('DELETE FROM users WHERE accountNumber = ?', [accountNumber]);
        
        if (result.changes === 0) return res.status(404).json({ error: 'Account not found' });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`Backend server running on http://localhost:${port}`);
});
