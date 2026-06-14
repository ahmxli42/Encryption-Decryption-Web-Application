# Gemini CLI Prompt — Encryption-Decryption Web Application
# Paste this entire prompt into Gemini CLI to build the full project

---

## MASTER PROMPT

You are a senior full-stack engineer and UI/UX designer. Build me a complete, fully working **Encryption-Decryption Web Application** from scratch. This is a university Information Security project. Every file must be production-quality, fully functional, and contain zero placeholder code.

---

## AESTHETIC DIRECTION — NON-NEGOTIABLE

The UI must feel like a **dark terminal meets luxury hacking tool** — inspired by:
- https://linear.app (clean, fast, sharp)
- https://vercel.com (minimal, high contrast, precision)
- https://oxide.computer (dark industrial, monospace accents, serious)

**Color palette (use CSS variables for all colors):**
```
--bg-primary: #0A0A0F
--bg-secondary: #0F0F1A
--bg-card: #12121E
--bg-hover: #1A1A2E
--accent-green: #00FF88
--accent-cyan: #00D4FF
--accent-red: #FF3366
--text-primary: #F0F0FF
--text-secondary: #8888AA
--text-muted: #444466
--border: #1E1E3A
--border-glow: rgba(0, 255, 136, 0.3)
```

**Typography:**
- Headings: `'Space Mono'` (Google Fonts — monospace, hacker feel)
- Body text: `'DM Sans'` (Google Fonts — clean readable)
- Cipher output/code: `'JetBrains Mono'` (Google Fonts — code display)

**Animations required (all CSS + vanilla JS, no heavy libraries):**
1. On page load: each section fades + slides up with staggered delay (0ms, 100ms, 200ms…)
2. Cipher selector cards: on hover, a green glowing border traces around the card using CSS `@keyframes` border animation
3. Encrypt/Decrypt button: animated gradient shimmer sweep on hover, pulse ring on click
4. Output box: text appears character by character using a typewriter CSS animation when result is generated
5. Brute-force demo: each row flips into view with a staggered cascade animation (like cards being dealt)
6. Strength meter bar: animated fill with easing when cipher is selected
7. Background: subtle animated noise/grain texture using CSS `filter` + `@keyframes opacity` flicker
8. Tab switching: sliding underline indicator that moves smoothly between tabs
9. Copy button: morphs from clipboard icon → checkmark with scale animation on success
10. Sidebar cipher list: items slide in from left on load with staggered delay

**NO:** gradients on white, glassmorphism, purple themes, rounded pill buttons, card borders with opacity only.

---

## PROJECT STRUCTURE

Create this exact folder structure:

```
encryption-app/
├── index.html
├── styles/
│   ├── main.css
│   ├── animations.css
│   └── components.css
├── js/
│   ├── app.js               ← main controller
│   ├── ui.js                ← DOM manipulation, animations
│   ├── ciphers/
│   │   ├── caesar.js
│   │   ├── vigenere.js
│   │   ├── atbash.js
│   │   ├── railfence.js
│   │   ├── playfair.js
│   │   └── rot13.js
│   ├── modern/
│   │   ├── aes.js           ← uses Web Crypto API (built-in browser)
│   │   ├── rsa.js           ← uses Web Crypto API
│   │   └── sha256.js        ← uses Web Crypto API
│   └── analysis/
│       ├── bruteforce.js
│       ├── strength.js
│       └── frequency.js
└── README.md
```

---

## MODULE 1 — index.html

Build a full single-page application layout. Include ALL of the following:

**Layout structure:**
```
[Left Sidebar] [Main Content Area] [Right Info Panel]
```

**Left Sidebar (fixed, 240px wide):**
- App logo at top: glowing green `>_ CRYPT` text in Space Mono
- Navigation list with icons (use unicode or inline SVG, no icon library needed):
  - 🔐 Encrypt / Decrypt (default view)
  - ⚡ Brute Force Lab
  - 📊 Frequency Analysis
  - 🔑 Key Generator
  - 📖 Cipher Library
  - ⚖️ Cipher Comparison
- Each nav item: hover triggers left-border glow + bg highlight
- At bottom: small badge showing "7 Ciphers Loaded" and version "v1.0"

**Main Content Area:**
- Top bar: breadcrumb showing current section + a dark mode badge "SECURE MODE"
- Cipher selector grid: 7 cards in a 2-column responsive grid
  - Each card shows: cipher name, type badge (CLASSICAL / MODERN / HASH), short tagline
  - Active card: glowing green border, filled bg
- Input section:
  - Large textarea for plaintext/ciphertext input (labeled "INPUT")
  - Key input field (hidden/shown dynamically based on cipher)
  - Two buttons side by side: [ENCRYPT] (green) and [DECRYPT] (cyan)
  - Swap button (⇅) between input and output
- Output section:
  - Output textarea (labeled "OUTPUT" — readonly)
  - Copy button top-right of output
  - Character count display
  - Execution time in milliseconds shown below output

**Right Info Panel (fixed, 280px wide):**
- Selected cipher info card:
  - Cipher name
  - Type badge
  - Security level bar (visual strength meter 1–10)
  - Key requirement info
  - Brief description (2–3 lines)
  - Year invented
  - "How it works" toggle (expands a short explanation)
- Statistics panel below:
  - Input length
  - Output length
  - Entropy estimate (simple calculation)
  - Operations count

**Mobile responsive:** below 768px, sidebar collapses to a bottom nav bar, right panel disappears and shows as a modal/drawer.

---

## MODULE 2 — Classical Ciphers (js/ciphers/)

### caesar.js
```javascript
// Implement FULLY:
// - encrypt(text, shift) → shifts each letter by shift value (0–25)
// - decrypt(text, shift) → reverses the shift
// - bruteForce(text) → returns array of 25 objects: [{shift: 1, result: "..."}, ...]
// - Preserve spaces, punctuation, numbers unchanged
// - Handle both uppercase and lowercase
// - Validate: shift must be integer 0–25, throw descriptive error if not
// Export: { encrypt, decrypt, bruteForce }
```

### vigenere.js
```javascript
// Implement FULLY:
// - encrypt(text, keyword) → repeating key polyalphabetic cipher
// - decrypt(text, keyword) → reverses vigenere using modular arithmetic
// - Keyword: letters only, converted to uppercase internally
// - Preserve spaces and punctuation unchanged
// - Validate: keyword must be non-empty string of letters only
// - Show step-by-step: return { result, steps: [{char, keyChar, shift, output}] }
// Export: { encrypt, decrypt }
```

### atbash.js
```javascript
// Implement FULLY:
// - encrypt(text) → A↔Z, B↔Y, C↔X ... (same function encrypts and decrypts)
// - decrypt(text) → same as encrypt (symmetric)
// - Preserve case, spaces, numbers
// - No key required
// Export: { encrypt, decrypt }
```

### railfence.js
```javascript
// Implement FULLY:
// - encrypt(text, rails) → zigzag pattern transposition
//   Example: "WEAREDISCOVEREDRUNATONCE" with 3 rails
// - decrypt(text, rails) → reconstruct original from rail pattern
// - rails: integer 2–10, validate and throw if out of range
// - Preserve all characters (spaces, punctuation) in the rail assignment
// - Visualize: return { result, rails: [["W","E",...], ["A","R",...], ...] }
// Export: { encrypt, decrypt }
```

### playfair.js
```javascript
// Implement FULLY:
// - generateKeySquare(keyword) → 5x5 Polybius square (I/J combined)
// - encrypt(text, keyword) → Playfair digraph substitution
// - decrypt(text, keyword) → reverse Playfair rules
// - Handle digraph rules: same row → shift right, same col → shift down, rectangle → swap corners
// - Auto-insert X between repeated letters in pairs
// - Pad with X if odd-length
// - Return { result, keySquare: 2D array } for visualization
// Export: { encrypt, decrypt, generateKeySquare }
```

### rot13.js
```javascript
// Implement FULLY:
// - encrypt(text) → rotates each letter by 13 (ROT13 is self-inverse)
// - decrypt(text) → same as encrypt
// - Preserve case, spaces, numbers, punctuation
// No key required
// Export: { encrypt, decrypt }
```

---

## MODULE 3 — Modern Ciphers (js/modern/)

**IMPORTANT: Use the browser's built-in Web Crypto API (`window.crypto.subtle`) for all modern ciphers. No external libraries needed.**

### aes.js
```javascript
// Implement FULLY using Web Crypto API:
// - generateKey() → generates AES-GCM 256-bit key, returns { key, keyHex }
// - encrypt(text, keyHex) → AES-GCM encryption
//   → returns { ciphertext: base64string, iv: hexstring }
// - decrypt(ciphertext, keyHex, iv) → decrypts and returns original plaintext
// - All functions must be async/await
// - Key stored as hex string for display
// - IV generated fresh for each encryption (crypto.getRandomValues)
// - Show key, IV, and ciphertext separately in output
// Export: { generateKey, encrypt, decrypt }
```

### rsa.js
```javascript
// Implement FULLY using Web Crypto API:
// - generateKeyPair() → RSA-OAEP 2048-bit key pair
//   → returns { publicKey, privateKey, publicKeyPem, privateKeyPem }
// - encrypt(text, publicKey) → RSA-OAEP encryption → returns base64 ciphertext
// - decrypt(ciphertext, privateKey) → decrypts → returns plaintext
// - exportToPem(key, type) → exports key as PEM-formatted string
// - All functions async/await
// - Display: show first 60 chars of public key + "..." in UI
// - Note in UI: RSA has input size limit (max ~190 bytes for 2048-bit key)
// Export: { generateKeyPair, encrypt, decrypt }
```

### sha256.js
```javascript
// Implement FULLY using Web Crypto API:
// - hash(text) → SHA-256 digest → returns hex string
// - hash256(text) → alias
// - compareHash(text, hashHex) → returns true/false
// - Note: SHA-256 is one-way — no decrypt function
// - Show in UI: full 64-char hex output, formatted in 8-char groups for readability
// Export: { hash, compareHash }
```

---

## MODULE 4 — Analysis Tools (js/analysis/)

### bruteforce.js
```javascript
// Implement FULLY:
// - caesarBruteForce(ciphertext) → tries all 25 shifts
//   → returns array: [{ shift, result, score, isLikelyEnglish }]
//   → score: count common English words found in result
//   → isLikelyEnglish: score > threshold (2 common words)
//   → Common English words list (built-in): ["the","and","is","in","it","of","to","a","that","was","for","on","are","with","as","at","be","by","from"]
// - Sort results: likely English results first
// Export: { caesarBruteForce }
```

### frequency.js
```javascript
// Implement FULLY:
// - analyzeFrequency(text) → character frequency analysis
//   → returns { frequencies: {A: 0.08, B: 0.02, ...}, mostCommon: ["E","T","A",...], indexOfCoincidence: float }
// - compareToEnglish(frequencies) → compares against standard English letter frequencies
//   → returns similarity score 0–100
// - Standard English frequencies built-in: {E:0.127, T:0.091, A:0.082, O:0.075, I:0.070, N:0.067, S:0.063, H:0.061, R:0.060, ...}
// - detectCipher(text) → rough guess: "Likely Caesar", "Likely Vigenere", "Likely random/modern"
//   based on index of coincidence value
// Export: { analyzeFrequency, compareToEnglish, detectCipher }
```

### strength.js
```javascript
// Implement FULLY:
// - rateCipher(cipherName) → returns strength object:
//   {
//     name: "Caesar",
//     score: 1,          // 1–10 scale
//     keySpace: "26",    // possible keys
//     broken: true,      // historically broken?
//     yearBroken: "100 BC", 
//     attack: "Brute force (26 attempts)",
//     recommendation: "Do not use for real data",
//     color: "red"       // red / orange / yellow / green
//   }
// - Ratings for all 7 ciphers (Caesar=1, ROT13=1, Atbash=1, Rail Fence=2, Vigenere=3, Playfair=4, AES-256=10, RSA-2048=9, SHA-256=10)
// Export: { rateCipher, ALL_RATINGS }
```

---

## MODULE 5 — UI Controller (js/ui.js)

```javascript
// Implement ALL of these UI functions:

// showTypewriterText(element, text, speed=20)
//   → clears element, then writes text char by char using setInterval
//   → speed in ms per character

// animateStrengthBar(score)
//   → animates the right panel strength bar from 0 to score/10 width
//   → color changes: red (1-3), orange (4-5), yellow (6-7), green (8-10)

// showBruteForceResults(results)
//   → renders brute force table
//   → each row animates in with 50ms staggered delay
//   → rows with isLikelyEnglish=true get green highlight glow

// showFrequencyChart(frequencies)
//   → renders a custom CSS bar chart (no canvas, no chart.js)
//   → bars drawn using div height with CSS transitions
//   → color: cyan bars for input text, gray bars for English standard overlay

// switchSection(sectionName)
//   → hides all sections, shows target section
//   → slide-in animation: translateX(-20px) opacity 0 → translateX(0) opacity 1

// showNotification(message, type)
//   → type: "success" | "error" | "info"
//   → toast notification slides in from top-right
//   → auto-disappears after 3 seconds

// copyToClipboard(text)
//   → copies text to clipboard
//   → calls showNotification("Copied!", "success")
//   → morphs copy button to checkmark for 1.5s

// showKeySquare(square2DArray)
//   → renders Playfair 5x5 key square as a visual grid
//   → each cell highlights on hover

// updateStats(inputText, outputText, timeMs)
//   → updates right panel statistics
//   → animates number count-up for character counts

// initSidebarAnimations()
//   → on page load, stagger-animate sidebar items into view
//   → delay: index * 80ms, translateX(-30px) → 0, opacity 0 → 1
```

---

## MODULE 6 — Main App Controller (js/app.js)

```javascript
// This is the main controller. Wire everything together.

// State object:
const state = {
  selectedCipher: 'caesar',
  mode: 'encrypt',        // 'encrypt' | 'decrypt'
  inputText: '',
  outputText: '',
  currentKey: '',
  aesKey: null,           // stored CryptoKey object
  rsaKeyPair: null,       // { publicKey, privateKey }
  lastOperationTime: 0
};

// On DOMContentLoaded:
// 1. Call ui.initSidebarAnimations()
// 2. Stagger-animate all main content sections
// 3. Set default cipher to 'caesar', highlight its card
// 4. Call strength.rateCipher('caesar') and update right panel
// 5. Set up all event listeners (see below)

// Event Listeners to implement:
// - Cipher card click → update state.selectedCipher, update info panel, update key field visibility
// - [ENCRYPT] button click → validate input → call correct cipher module → show output with typewriter
// - [DECRYPT] button click → same but reverse
// - Swap (⇅) button → swap input ↔ output text
// - Key input field → live validation (show green checkmark or red X based on cipher rules)
// - Sidebar nav items → call switchSection()
// - Copy output button → copyToClipboard()
// - "Generate Key" button for AES → call aes.generateKey(), display in key field
// - "Generate Key Pair" button for RSA → call rsa.generateKeyPair(), show modal with both keys
// - Brute Force "Run" button → call bruteforce.caesarBruteForce(), show results table
// - Frequency Analysis "Analyze" button → call frequency.analyzeFrequency(), show chart
// - SHA-256 tab: only show HASH button (no decrypt option), hide key field

// Error handling:
// - Wrap all cipher calls in try/catch
// - On error: call ui.showNotification(error.message, "error")
// - Never crash the page

// Performance:
// - Measure time with performance.now() before and after cipher call
// - Display as "0.12ms" in stats panel
```

---

## MODULE 7 — Cipher Library Page (section inside index.html)

When user clicks "Cipher Library" in sidebar, show this section:

Build a **full reference page** with one card per cipher (7 cards total). Each card contains:
- Cipher name + type badge
- Historical background (2–3 sentences)
- How it works (step-by-step explanation, 3–5 points)
- Key requirements
- Security score visual bar
- Famous uses (e.g., "Used by Julius Caesar for military communications")
- Weakness / attack method

Cards are arranged in a masonry-style layout (CSS columns: 2). Cards have a hover state that lifts with `transform: translateY(-4px)` + glow border.

---

## MODULE 8 — Cipher Comparison Page

When user clicks "Cipher Comparison" in sidebar, show this section:

Build a **comparison table** with these columns:
| Cipher | Type | Key Space | Broken? | Security Score | Best Attack | Year Created |
(7 rows, one per cipher)

Below the table: a **visual bar chart comparison** using pure CSS divs showing security scores side by side. Each bar is a different color. Bars animate in on section load.

---

## MODULE 9 — Key Generator Page

When user clicks "Key Generator" in sidebar:
- AES section: "Generate 256-bit AES Key" button → shows hex key + copy button
- RSA section: "Generate 2048-bit RSA Key Pair" button → shows public key and private key in two separate code blocks with copy buttons each
- Password-to-key section: user types a passphrase → shows its SHA-256 hash as a derived key
- All generated keys have a "USE THIS KEY" button that auto-fills the main encrypt/decrypt key field

---

## MODULE 10 — styles/animations.css

Write all animations in this file:

```css
/* Required keyframes — implement all: */

@keyframes fadeSlideUp { /* opacity 0, translateY(20px) → opacity 1, translateY(0) */ }
@keyframes borderGlow  { /* border-color cycles through transparent → accent-green → transparent */ }
@keyframes shimmer     { /* background-position 0% → 200% for gradient sweep on buttons */ }
@keyframes typewriter  { /* used by JS setInterval, this just sets font styles */ }
@keyframes pulseRing   { /* scale(1) opacity(0.8) → scale(1.6) opacity(0) for button click */ }
@keyframes barFill     { /* width: 0% → target% with cubic-bezier easing */ }
@keyframes rowFlipIn   { /* rotateX(-90deg) opacity(0) → rotateX(0) opacity(1) */ }
@keyframes grainMove   { /* subtle background-position shift for noise texture */ }
@keyframes slideUnderline { /* left: 0 → target for tab indicator */ }
@keyframes countUp     { /* used with JS, just defines transition */ }
@keyframes morphCheck  { /* transforms clipboard path to checkmark */ }
@keyframes glowPulse   { /* box-shadow cycles for active cipher card */ }
@keyframes toastSlideIn { /* translateX(120%) → translateX(0) for notification */ }
@keyframes sidebarItem  { /* translateX(-30px) opacity(0) → translateX(0) opacity(1) */ }

/* Stagger utilities */
.stagger-1 { animation-delay: 0ms; }
.stagger-2 { animation-delay: 80ms; }
.stagger-3 { animation-delay: 160ms; }
.stagger-4 { animation-delay: 240ms; }
.stagger-5 { animation-delay: 320ms; }
.stagger-6 { animation-delay: 400ms; }
.stagger-7 { animation-delay: 480ms; }

/* All animations: animation-fill-mode: both; */
/* Respect: @media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; } } */
```

---

## MODULE 11 — styles/main.css

```css
/* Implement ALL of: */

/* 1. CSS custom properties (all color, spacing, radius, shadow variables) */
/* 2. CSS reset (box-sizing, margin 0, padding 0) */
/* 3. Body: bg-primary, DM Sans font, text-primary */
/* 4. Full 3-column layout using CSS Grid:
      grid-template-columns: 240px 1fr 280px
      height: 100vh, overflow hidden */
/* 5. Left sidebar: fixed height, overflow-y scroll, dark bg-secondary */
/* 6. Main content: overflow-y scroll, padding 32px */
/* 7. Right panel: fixed height, overflow-y scroll, border-left */
/* 8. Mobile: @media (max-width: 768px) → single column, sidebar becomes bottom bar */
/* 9. Scrollbar styling: thin, dark track, green thumb */
/* 10. Selection styling: bg accent-green, text black */
/* 11. Focus styles: outline none, box-shadow with accent-green glow */
/* 12. Noise texture overlay on body using CSS background-image with data URI SVG noise */
```

---

## MODULE 12 — styles/components.css

```css
/* Style ALL of these components: */

/* .cipher-card: dark bg-card, border border, rounded-8px, padding 20px, cursor pointer
   hover: border-color accent-green, box-shadow 0 0 20px border-glow
   active/selected: border-color accent-green, background bg-hover, glowPulse animation */

/* .btn-encrypt: background accent-green, color black, font Space Mono, 
   font-weight bold, padding 12px 32px, no border-radius, clip-path polygon for sharp corner
   hover: shimmer animation, box-shadow green glow */

/* .btn-decrypt: same but accent-cyan */

/* .textarea-input, .textarea-output: bg bg-card, border border, 
   font JetBrains Mono, color text-primary, full width, min-height 140px
   focus: border-color accent-green */

/* .strength-bar-container: dark bg, full width, height 6px
   .strength-bar: height 100%, transition width 0.6s cubic-bezier, barFill animation */

/* .type-badge: small pill, uppercase Space Mono size 10px, letter-spacing 2px
   CLASSICAL: border accent-red/30, color accent-red
   MODERN: border accent-cyan/30, color accent-cyan
   HASH: border yellow/30, color yellow */

/* .nav-item: display flex, gap 12px, padding 10px 16px, border-radius 6px
   hover: background bg-hover, border-left 2px solid accent-green
   active: same as hover + text-primary color */

/* .brute-row: padding 8px 12px, border-bottom border, font JetBrains Mono
   .brute-row.likely: background rgba(0,255,136,0.05), border-left 3px solid accent-green
   animation: rowFlipIn with stagger */

/* .frequency-bar: inline-block, bottom-aligned, width 24px, background accent-cyan, 
   border-radius 2px 2px 0 0, transition height 0.4s ease */

/* .toast: fixed top-right, padding 12px 20px, background bg-card,
   border-left 3px solid (green/red/cyan based on type), Space Mono font
   animation: toastSlideIn 0.3s ease */

/* .key-input: same as textarea but single line, monospace, shows green border + glow on valid key */

/* .stat-number: Space Mono, accent-green color, font-size 24px */

/* .section-title: Space Mono, text-secondary, uppercase, letter-spacing 3px, font-size 11px */

/* .playfair-grid: display grid, grid-template-columns repeat(5, 1fr), gap 4px
   .playfair-cell: aspect-ratio 1, bg bg-hover, center text, JetBrains Mono, 
   hover: bg accent-green, color black */

/* .copy-btn: absolute top-right of output, small icon button, bg transparent, 
   border border, padding 6px, hover: border-color accent-green */
```

---

## MODULE 13 — README.md

Write a proper README with:
1. Project title and description
2. How to run (just open index.html in browser — no build step needed)
3. All 7 ciphers listed with brief description
4. Screenshots section placeholder
5. Tech stack (Vanilla JS, Web Crypto API, CSS animations)
6. Security note (for educational purposes only)
7. Group members table placeholder

---

## FINAL CHECKLIST — verify before finishing:

- [ ] All 7 ciphers work: Caesar, Vigenere, Atbash, Rail Fence, Playfair, ROT13, + AES/RSA/SHA-256
- [ ] Brute force page works with animated table
- [ ] Frequency analysis page works with CSS bar chart
- [ ] Key generator page works with Web Crypto API
- [ ] Cipher library page has all 7 cards with full info
- [ ] Cipher comparison table is complete
- [ ] All 14 CSS animations are defined and applied
- [ ] Right panel updates dynamically per cipher
- [ ] Mobile responsive layout works
- [ ] No external dependencies (no React, no jQuery, no Bootstrap, no Chart.js)
- [ ] All errors handled gracefully with toast notifications
- [ ] Performance timing shown per operation
- [ ] Copy to clipboard works on all output areas
- [ ] Web Crypto API async functions use async/await correctly
- [ ] Color theme uses CSS variables throughout (no hard-coded hex values in CSS)
- [ ] All fonts loaded from Google Fonts in <head>
- [ ] index.html links all CSS and JS files correctly
- [ ] App works fully offline (no API calls, no external requests)

---

## START COMMAND

Begin by creating the folder structure, then build each module in order (index.html → main.css → animations.css → components.css → all cipher modules → analysis modules → ui.js → app.js). After each file, confirm it is complete and move to the next. Do NOT stop until all modules are finished and the app is fully functional.
