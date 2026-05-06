from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import bcrypt
import datetime
import os

app = Flask(__name__)
CORS(app)

DB_FILE = 'bank.db'

def get_db_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users (
        accountNumber TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        mobile TEXT NOT NULL,
        pin TEXT NOT NULL,
        accountType TEXT NOT NULL,
        balance INTEGER DEFAULT 0,
        failedAttempts INTEGER DEFAULT 0,
        blocked INTEGER DEFAULT 0
    )''')

    c.execute('''CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        accountNumber TEXT NOT NULL,
        date TEXT NOT NULL,
        type TEXT NOT NULL,
        amount INTEGER NOT NULL,
        balance INTEGER NOT NULL,
        FOREIGN KEY(accountNumber) REFERENCES users(accountNumber)
    )''')
    
    # Create default user if not exists
    c.execute('SELECT * FROM users WHERE accountNumber = ?', ('1001',))
    if not c.fetchone():
        hashed_pin = bcrypt.hashpw('1234'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        c.execute('''INSERT INTO users 
                     (accountNumber, name, mobile, pin, accountType, balance, failedAttempts, blocked)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)''', 
                  ('1001', 'Jagan', '9876543210', hashed_pin, 'Savings', 50000, 0, 0))
        
        date_str = datetime.datetime.now().strftime('%d/%m/%Y')
        c.execute('''INSERT INTO transactions (accountNumber, date, type, amount, balance)
                     VALUES (?, ?, ?, ?, ?)''',
                  ('1001', date_str, 'Initial Deposit', 50000, 50000))
    
    conn.commit()
    conn.close()

# Initialize DB on startup
if not os.path.exists(DB_FILE):
    init_db()
else:
    init_db()

@app.route('/api/user/<accountNo>', methods=['GET'])
def get_user(accountNo):
    conn = get_db_connection()
    user = conn.execute('SELECT accountNumber, name, mobile, accountType, balance, failedAttempts, blocked FROM users WHERE accountNumber = ?', (accountNo,)).fetchone()
    if not user:
        conn.close()
        return jsonify({'error': 'User not found'}), 404
    
    transactions = conn.execute('SELECT * FROM transactions WHERE accountNumber = ? ORDER BY id ASC', (accountNo,)).fetchall()
    conn.close()
    
    user_dict = dict(user)
    user_dict['blocked'] = bool(user_dict['blocked'])
    user_dict['history'] = [dict(tx) for tx in transactions]
    
    return jsonify(user_dict)

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    conn = get_db_connection()
    c = conn.cursor()
    
    c.execute('SELECT MAX(CAST(accountNumber AS INTEGER)) as maxAcc FROM users')
    row = c.fetchone()
    new_acc_no = 1001
    if row and row['maxAcc'] and row['maxAcc'] >= 1000:
        new_acc_no = row['maxAcc'] + 1
    acc_no_str = str(new_acc_no)
    
    hashed_pin = bcrypt.hashpw(data['pin'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    c.execute('''INSERT INTO users (accountNumber, name, mobile, pin, accountType, balance, failedAttempts, blocked)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
              (acc_no_str, data['name'], data['mobile'], hashed_pin, data['accountType'], data['deposit'], 0, 0))
    
    date_str = datetime.datetime.now().strftime('%d/%m/%Y')
    c.execute('''INSERT INTO transactions (accountNumber, date, type, amount, balance)
                 VALUES (?, ?, ?, ?, ?)''',
              (acc_no_str, date_str, 'Initial Deposit', data['deposit'], data['deposit']))
    
    conn.commit()
    conn.close()
    
    return jsonify({'success': True, 'accountNumber': acc_no_str}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    acc_no = data.get('accountNumber')
    pin = data.get('pin')
    
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE accountNumber = ?', (acc_no,)).fetchone()
    
    if not user:
        conn.close()
        return jsonify({'error': 'User not found'}), 404
    
    if user['blocked'] == 1:
        conn.close()
        return jsonify({'error': 'Account blocked'}), 403
    
    if bcrypt.checkpw(pin.encode('utf-8'), user['pin'].encode('utf-8')):
        conn.execute('UPDATE users SET failedAttempts = 0 WHERE accountNumber = ?', (acc_no,))
        transactions = conn.execute('SELECT * FROM transactions WHERE accountNumber = ? ORDER BY id ASC', (acc_no,)).fetchall()
        conn.commit()
        conn.close()
        
        user_dict = dict(user)
        user_dict['blocked'] = False
        user_dict['history'] = [dict(tx) for tx in transactions]
        user_dict.pop('pin', None)
        return jsonify({'success': True, 'user': user_dict})
    else:
        failed = user['failedAttempts'] + 1
        conn.execute('UPDATE users SET failedAttempts = ? WHERE accountNumber = ?', (failed, acc_no))
        conn.commit()
        conn.close()
        return jsonify({'error': 'Incorrect PIN', 'failedAttempts': failed}), 401

@app.route('/api/withdraw', methods=['POST'])
def withdraw():
    data = request.json
    acc_no = data['accountNumber']
    amount = data['amount']
    
    conn = get_db_connection()
    user = conn.execute('SELECT balance FROM users WHERE accountNumber = ?', (acc_no,)).fetchone()
    
    if not user:
        conn.close()
        return jsonify({'error': 'User not found'}), 404
        
    if user['balance'] < amount:
        conn.close()
        return jsonify({'error': 'Insufficient funds'}), 400
        
    new_balance = user['balance'] - amount
    conn.execute('UPDATE users SET balance = ? WHERE accountNumber = ?', (new_balance, acc_no))
    
    date_str = datetime.datetime.now().strftime('%d/%m/%Y')
    conn.execute('''INSERT INTO transactions (accountNumber, date, type, amount, balance)
                 VALUES (?, ?, ?, ?, ?)''',
              (acc_no, date_str, 'Withdrawal', amount, new_balance))
              
    conn.commit()
    conn.close()
    return jsonify({'success': True, 'balance': new_balance})

@app.route('/api/deposit', methods=['POST'])
def deposit():
    data = request.json
    acc_no = data['accountNumber']
    amount = data['amount']
    
    conn = get_db_connection()
    user = conn.execute('SELECT balance FROM users WHERE accountNumber = ?', (acc_no,)).fetchone()
    
    if not user:
        conn.close()
        return jsonify({'error': 'User not found'}), 404
        
    new_balance = user['balance'] + amount
    conn.execute('UPDATE users SET balance = ? WHERE accountNumber = ?', (new_balance, acc_no))
    
    date_str = datetime.datetime.now().strftime('%d/%m/%Y')
    conn.execute('''INSERT INTO transactions (accountNumber, date, type, amount, balance)
                 VALUES (?, ?, ?, ?, ?)''',
              (acc_no, date_str, 'Deposit', amount, new_balance))
              
    conn.commit()
    conn.close()
    return jsonify({'success': True, 'balance': new_balance})

@app.route('/api/change-pin', methods=['POST'])
def change_pin():
    data = request.json
    acc_no = data['accountNumber']
    new_pin = data['newPin']
    hashed_pin = bcrypt.hashpw(new_pin.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    conn = get_db_connection()
    conn.execute('UPDATE users SET pin = ? WHERE accountNumber = ?', (hashed_pin, acc_no))
    conn.commit()
    conn.close()
    return jsonify({'success': True})

@app.route('/api/reset-pin', methods=['POST'])
def reset_pin():
    data = request.json
    acc_no = data['accountNumber']
    mobile = data['mobile']
    new_pin = data['newPin']
    
    conn = get_db_connection()
    user = conn.execute('SELECT mobile FROM users WHERE accountNumber = ?', (acc_no,)).fetchone()
    
    if not user:
        conn.close()
        return jsonify({'error': 'User not found'}), 404
        
    if user['mobile'] != mobile:
        conn.close()
        return jsonify({'error': 'Invalid mobile number'}), 400
        
    hashed_pin = bcrypt.hashpw(new_pin.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    conn.execute('UPDATE users SET pin = ?, failedAttempts = 0 WHERE accountNumber = ?', (hashed_pin, acc_no))
    conn.commit()
    conn.close()
    return jsonify({'success': True})

@app.route('/api/delete-account', methods=['DELETE'])
def delete_account():
    acc_no = request.json['accountNumber']
    conn = get_db_connection()
    conn.execute('DELETE FROM transactions WHERE accountNumber = ?', (acc_no,))
    cursor = conn.execute('DELETE FROM users WHERE accountNumber = ?', (acc_no,))
    conn.commit()
    changes = cursor.rowcount
    conn.close()
    
    if changes == 0:
        return jsonify({'error': 'Account not found'}), 404
    return jsonify({'success': True})

if __name__ == '__main__':
    app.run(port=5000, debug=True)
