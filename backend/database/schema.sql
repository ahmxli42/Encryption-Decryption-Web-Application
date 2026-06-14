-- Create ALL tables:

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    hashed_password TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS encryption_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    cipher_name TEXT NOT NULL,
    operation TEXT NOT NULL,           -- 'encrypt' or 'decrypt' or 'hash' or 'bruteforce'
    input_text TEXT NOT NULL,
    output_text TEXT NOT NULL,
    key_used TEXT,                     -- NULL for ciphers with no key, store as-is
    input_length INTEGER NOT NULL,
    output_length INTEGER NOT NULL,
    execution_time_ms REAL NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_favorite INTEGER DEFAULT 0,
    label TEXT,                        -- user can name a saved operation
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token_jti TEXT UNIQUE NOT NULL,    -- JWT ID for blacklisting
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_revoked INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_history_user_id ON encryption_history(user_id);
CREATE INDEX IF NOT EXISTS idx_history_created_at ON encryption_history(created_at);
CREATE INDEX IF NOT EXISTS idx_sessions_jti ON user_sessions(token_jti);
