# 🛡️ CyberShield – Password Strength Checker & Suggester

A client-side web app that analyses password strength in real time, explains weaknesses, suggests improvements and generates strong passwords/passphrases. Built for the Cyber Security Capstone Project.

**Privacy:** everything runs in the browser. Passwords are never sent anywhere or stored (the log keeps only length, score and rating).

## Features
- Live strength meter, score (0–100), entropy and estimated crack time
- 9-point checklist (length, character types, common passwords, sequences, keyboard patterns, repeats)
- Personalised improvement suggestions
- Secure generator (Web Crypto API) and passphrase generator
- "Improve my password" – strengthens the user's own password
- Strength-only analysis log (localStorage) and password safety tips

## Tech Stack
HTML5, CSS3, JavaScript (ES6), Web Crypto API, localStorage

## Run
Open `index.html` in any modern browser. No installation needed.

## Files
`index.html` · `style.css` · `script.js` · `README.md`

## Future Scope
Breached-password check (k-anonymity API), browser extension, mobile app, multi-language, 2FA demo.
