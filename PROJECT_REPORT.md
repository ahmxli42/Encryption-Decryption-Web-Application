# Project Report: Encryption-Decryption Web Application

## Project Overview
This project is a comprehensive Encryption-Decryption Web Application designed for educational and practical information security purposes. It provides a robust suite of tools for classical and modern cryptographic operations, user authentication, and operation history management.

## Features

### 1. Cryptographic Suite
- **Classical Ciphers:**
    - **Caesar Cipher:** Shift-based substitution.
    - **Vigenere Cipher:** Polyalphabetic substitution using keywords.
    - **Atbash Cipher:** Fixed substitution mapping A-Z to Z-A.
    - **Rail Fence Cipher:** Transposition-based "zigzag" encryption.
    - **Playfair Cipher:** Digraph-based substitution using a 5x5 key square.
    - **ROT13:** A specialized Caesar shift of 13 positions.
- **Modern Cryptography:**
    - **AES-256 (GCM Mode):** High-security symmetric encryption with authenticated data verification.
    - **RSA-2048:** Asymmetric encryption for secure key exchange and data protection.
- **Hashing:**
    - **SHA-256 & SHA-512:** Secure, one-way cryptographic hashes.
    - **MD5:** Included for legacy and integrity check demonstrations (with security warnings).

### 2. Analysis Tools
- **Brute Force Lab:** Automated cracking tool for Caesar ciphers using English word frequency scoring.
- **Frequency Analysis:** Visual and statistical breakdown of character distribution in text, including Index of Coincidence (IC) and English similarity scoring.
- **Cipher Library & Comparison:** Detailed documentation and security scoring for each supported cipher.

### 3. User System & History
- **JWT Authentication:** Secure user registration, login, and session management using JSON Web Tokens.
- **Encryption History:** Automatic logging of every encryption/decryption operation performed by the user.
- **User Dashboard:** View detailed stats (total operations, most used cipher, etc.) and manage saved operations (favorite, delete, view details).

### 4. Advanced Backend Features
- **FastAPI Framework:** High-performance Python backend.
- **SQLite Database:** Persistent storage for users, sessions, and history.
- **Rate Limiting:** Protection against automated abuse and brute force attacks on the auth system.
- **CORS & GZip:** Optimized for web access and data transfer.

## Technical Implementation

### Backend (Python/FastAPI)
The backend was built using **FastAPI** for its speed and native support for asynchronous operations. 
- **Cryptography:** Implemented using **PyCryptodome** for modern standards (AES, RSA, SHA) and custom-built modules for classical ciphers.
- **Database:** Used **aiosqlite** for asynchronous interaction with a SQLite database. The schema includes tables for `users`, `encryption_history`, and `user_sessions`.
- **Security:** Passwords are hashed using **bcrypt** (via `passlib`). JWT tokens handle stateless authentication, with a session table for token revocation (logout).
- **Architecture:** Follows a modular structure with clear separation between routes, models, database logic, and cryptographic functions.

### Frontend (HTML/CSS/JS)
The frontend is a modern, dark-themed Single Page Application (SPA).
- **UI Design:** Utilizes CSS variables, animations, and a responsive grid layout. A sidebar facilitates navigation between different modules.
- **Integration:** The `api.js` module acts as a central communication layer between the frontend and the FastAPI backend using the `fetch` API.
- **Offline Fallback:** The application is designed to gracefully fall back to in-browser JavaScript implementations of ciphers if the backend is unreachable, ensuring continuous availability.
- **Dynamic Content:** History and stats are rendered dynamically using JavaScript modules (`history.js`, `auth.js`).

## Conclusion
The Encryption-Decryption Web Application successfully integrates advanced security features with a user-friendly interface. By combining historical cipher methods with modern industry standards, it serves as an effective platform for learning and performing secure communication tasks.
