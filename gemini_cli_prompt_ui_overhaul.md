# Gemini CLI Prompt — COMPLETE UI OVERHAUL + ALL FUNCTIONALITY FIXES
# This prompt REPLACES the aesthetic of the existing app entirely.
# Every single visual element must be rebuilt. Backend stays the same.
# Run this after both previous prompts are complete.

---

## CRITICAL INSTRUCTION

You are rebuilding the ENTIRE visual layer of this app from scratch.
Delete and rewrite: index.html, login.html, styles/main.css, styles/animations.css, styles/components.css, styles/auth.css
Do NOT touch: backend/ folder, js/ciphers/, js/modern/, js/analysis/, js/api.js
The JS logic stays. Only the visual layer and layout are being replaced.

MOST IMPORTANT RULE: Every single button, form, input, and feature must be 100% functional.
Zero broken features. Zero placeholder code. Zero "TODO" comments.
If you write a button, it must work. If you write a form, it must submit.
Test every feature mentally before writing it.

---

## NEW AESTHETIC DIRECTION — FUTURISTIC LIGHT THEME

Forget everything dark. This is the opposite.

Inspired by:
- https://www.apple.com (clean whites, precision spacing, premium feel)
- https://stripe.com/docs (crisp light, sharp typography, professional)
- https://www.figma.com (modern SaaS, colorful accents on white)
- https://linear.app (but the LIGHT mode — sharp, fast, no noise)
- https://vercel.com/design (their light system — off-whites, blue accents)

The vibe: a premium security tool used by professionals.
Feels like a $500/month SaaS. Not a hacker tool. Not a student project.
Think: surgical, confident, bright, fast.

---

## NEW COLOR SYSTEM — CSS VARIABLES (use these EVERYWHERE, zero hardcoded colors)

```css
:root {
  /* Backgrounds */
  --bg-base: #F8F9FF;           /* very slightly blue-tinted white — main bg */
  --bg-surface: #FFFFFF;        /* pure white — cards, panels */
  --bg-elevated: #F0F2FF;       /* slightly blue — hover states, selected */
  --bg-subtle: #EEF0FF;         /* section backgrounds */
  --bg-overlay: rgba(10,10,40,0.5); /* modal overlays */

  /* Brand — electric indigo/violet system */
  --brand-primary: #4F46E5;     /* indigo — main CTA, active states */
  --brand-secondary: #7C3AED;   /* violet — secondary actions */
  --brand-accent: #06B6D4;      /* cyan — highlights, success states */
  --brand-danger: #EF4444;      /* red — errors, warnings */
  --brand-warning: #F59E0B;     /* amber — caution states */
  --brand-success: #10B981;     /* emerald — success states */

  /* Glow versions for animation */
  --glow-primary: rgba(79, 70, 229, 0.25);
  --glow-accent: rgba(6, 182, 212, 0.25);
  --glow-success: rgba(16, 185, 129, 0.20);
  --glow-danger: rgba(239, 68, 68, 0.20);

  /* Text */
  --text-primary: #0F0E2E;      /* near-black with slight blue — headings */
  --text-secondary: #4B5563;    /* gray — body text */
  --text-muted: #9CA3AF;        /* light gray — hints, labels */
  --text-inverse: #FFFFFF;      /* on dark/colored backgrounds */
  --text-brand: #4F46E5;        /* indigo — links, active nav */

  /* Borders */
  --border-light: #E5E7EB;      /* default borders */
  --border-medium: #D1D5DB;     /* stronger borders */
  --border-brand: #4F46E5;      /* active/focused borders */
  --border-focus: rgba(79, 70, 229, 0.4); /* focus rings */

  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md: 0 4px 16px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.04);
  --shadow-lg: 0 12px 40px rgba(0,0,0,0.10), 0 4px 12px rgba(0,0,0,0.06);
  --shadow-brand: 0 8px 32px rgba(79, 70, 229, 0.28);
  --shadow-accent: 0 8px 32px rgba(6, 182, 212, 0.28);
  --shadow-float: 0 20px 60px rgba(0,0,0,0.12), 0 8px 24px rgba(0,0,0,0.08);

  /* Spacing */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 9999px;

  /* Gradients */
  --gradient-brand: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%);
  --gradient-accent: linear-gradient(135deg, #06B6D4 0%, #4F46E5 100%);
  --gradient-surface: linear-gradient(135deg, #F8F9FF 0%, #EEF0FF 100%);
  --gradient-hero: linear-gradient(135deg, #EEF2FF 0%, #F0F9FF 50%, #F5F3FF 100%);
  --gradient-mesh: radial-gradient(at 40% 20%, #EEF2FF 0%, transparent 50%),
                   radial-gradient(at 80% 0%, #E0E7FF 0%, transparent 40%),
                   radial-gradient(at 0% 50%, #F0F9FF 0%, transparent 50%);
}
```

---

## NEW TYPOGRAPHY SYSTEM

```html
<!-- Load these in <head> of EVERY html file -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Cal+Sans&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

- **Display/Hero text:** `'Cal Sans'` — clean geometric, modern SaaS headings
- **All UI text:** `'Inter'` — the best UI font, used by Figma, Linear, Vercel
- **Code/cipher output:** `'JetBrains Mono'` — cipher text, keys, output
- **NO Space Mono. NO DM Sans. Complete replacement.**

Typography scale:
```css
--text-xs: 11px;
--text-sm: 13px;
--text-base: 15px;
--text-md: 17px;
--text-lg: 20px;
--text-xl: 24px;
--text-2xl: 32px;
--text-3xl: 42px;
--font-light: 300;
--font-regular: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
--font-extrabold: 800;
```

---

## NEW LAYOUT — index.html

Replace the old 3-column dark layout with this:

```
┌─────────────────────────────────────────────────────────┐
│  TOP NAVBAR (fixed, white, subtle shadow)               │
│  [Logo] [Nav items]              [User avatar] [Logout] │
├──────────────┬──────────────────────────────────────────┤
│              │                                          │
│  LEFT SIDEBAR│  MAIN CONTENT AREA                       │
│  (sticky,    │  (scrollable, padding 32px)              │
│   260px,     │                                          │
│   white,     │                                          │
│   border-r)  │                                          │
│              │                                          │
└──────────────┴──────────────────────────────────────────┘
```

No right panel. Right panel info is shown BELOW the cipher selector as an expanding detail card.

**Top Navbar (60px tall, position: sticky, top: 0, z-index: 100):**
- Background: rgba(255,255,255,0.85) + backdrop-filter: blur(20px) — frosted glass effect
- Left: Logo — a small indigo square icon + "Crypt" in Cal Sans bold, "Lab" in Inter light
- Center: breadcrumb showing current section name
- Right: user avatar circle (indigo bg, white initial letter) + username + logout icon button
- Bottom border: 1px solid var(--border-light)
- On scroll: shadow appears smoothly

**Left Sidebar (260px, white, border-right: 1px solid var(--border-light)):**
- Logo area at top (same as navbar logo)
- Nav sections with section labels:
  ```
  TOOLS
    🔐 Encrypt / Decrypt
    ⚡ Brute Force Lab
    📊 Frequency Analysis
    🔑 Key Generator

  REFERENCE
    📖 Cipher Library
    ⚖️ Cipher Comparison
    📋 History

  ACCOUNT
    👤 Profile
    🚪 Logout
  ```
- Active nav item style:
  - Background: var(--bg-elevated)
  - Left border: 3px solid var(--brand-primary)
  - Text: var(--text-brand)
  - Font-weight: 600
- Section labels: uppercase, var(--text-muted), font-size 11px, letter-spacing 1.5px
- Nav items: 40px tall, padding 0 16px, border-radius 8px, smooth transitions

---

## NEW MAIN CONTENT SECTIONS

### Encrypt / Decrypt Section

**Hero area at top of section:**
```
┌─────────────────────────────────────────────────────────┐
│  gradient-hero background, padding 32px, border-radius  │
│                                                         │
│  "Encryption Lab"  ← Cal Sans, 32px, text-primary       │
│  "Select a cipher, enter your text, encrypt or decrypt" │
│  ← Inter, text-secondary, 15px                          │
│                                                         │
│  [3 stat badges inline]:                                │
│  [🔐 9 Ciphers] [⚡ <1ms avg] [🔒 AES-256 included]    │
└─────────────────────────────────────────────────────────┘
```

**Cipher selector — COMPLETELY NEW DESIGN:**
Not a grid of boring cards. Instead: a horizontal scrollable pill selector row.

```html
<!-- Cipher type filter tabs first -->
<div class="cipher-type-tabs">
  [ALL] [CLASSICAL] [MODERN] [HASH]   ← pill tabs, active = indigo bg white text
</div>

<!-- Then cipher pills -->
<div class="cipher-pills-row">
  <!-- Each cipher is a pill/chip -->
  <!-- Default state: white bg, border-light border, text-secondary -->
  <!-- Hover: border-brand, text-brand, glow-primary shadow -->
  <!-- Active/selected: gradient-brand background, white text, shadow-brand -->
  <!-- Each pill: cipher name + small icon emoji -->
  Caesar 🔤  |  Vigenère 🔑  |  Atbash 🔄  |  Rail Fence 🚂  |  Playfair 🎯  |  ROT13 ♾️  |  AES 🛡️  |  RSA 🔐  |  SHA-256 #️⃣
</div>
```

**Cipher info card (appears below pills when cipher selected):**
```
┌─────────────────────────────────────────────────────────┐
│  [Icon] Caesar Cipher         [CLASSICAL badge]  ←right │
│  ─────────────────────────────────────────────          │
│  Shift-based substitution. A→D, B→E with shift=3        │
│                                                         │
│  Security: ██░░░░░░░░  1/10   Key: Shift (0-25)         │
│  Year: ~100 BC    Broken: Yes (brute force in 26 tries) │
└─────────────────────────────────────────────────────────┘
```
- Background: white, border: 1px solid var(--border-light)
- Border-left: 4px solid var(--brand-primary) for classical, var(--brand-accent) for modern
- Animates in: scale(0.97) opacity(0) → scale(1) opacity(1) in 200ms

**Input / Output area — NEW DESIGN:**
```
┌─────────────────────┐    ┌─────────────────────┐
│  INPUT              │    │  OUTPUT              │
│  ─────────────────  │    │  ─────────────────   │
│                     │ ⇄  │                      │
│  [textarea]         │    │  [textarea readonly] │
│                     │    │                      │
│  123 chars          │    │  [Copy] [Download]   │
└─────────────────────┘    └─────────────────────┘
```
- Two columns side by side (CSS grid, 1fr gap 24px 1fr)
- Each box: white bg, border, border-radius var(--radius-lg), shadow-sm
- Box header: label + char count in top row
- Textarea: no border of its own, full width, min-height 180px, JetBrains Mono
- Swap button (⇄): centered between the two boxes, circular, indigo, float effect

**Key input field:**
- Appears below cipher info card (hidden if no key needed)
- Full width, white bg, labeled "Encryption Key"
- Left icon: 🔑 emoji or lock SVG
- Right: live validation indicator (green check / red X)
- On focus: border turns indigo with glow shadow

**Action buttons row:**
```
[  ENCRYPT  ]   [  DECRYPT  ]   [ Clear ]
```
- ENCRYPT: gradient-brand background, white text, Inter semibold, padding 14px 40px, border-radius var(--radius-full), shadow-brand, hover: lift + stronger shadow
- DECRYPT: white bg, brand-primary border 2px, brand-primary text, same sizing, hover: bg-elevated
- Clear: ghost button, text-muted, no border
- BELOW buttons: execution time "⚡ 0.08ms" in small badge

---

## NEW ANIMATIONS — styles/animations.css (COMPLETE REWRITE)

These are NEW animations for the light theme. All must be implemented:

```css
/* 1. SHIMMER LOADING — used on output while waiting for API response */
@keyframes shimmerLoad {
  0%   { background-position: -200% center; }
  100% { background-position: 200% center; }
}
.shimmer-loading {
  background: linear-gradient(90deg, #f0f0ff 25%, #e0e4ff 50%, #f0f0ff 75%);
  background-size: 200% auto;
  animation: shimmerLoad 1.5s linear infinite;
  border-radius: var(--radius-sm);
}

/* 2. FLOAT — cards hover effect */
@keyframes floatUp {
  0%, 100% { transform: translateY(0px); }
  50%       { transform: translateY(-4px); }
}

/* 3. PULSE GLOW — active cipher pill */
@keyframes pulseGlow {
  0%, 100% { box-shadow: var(--shadow-brand); }
  50%       { box-shadow: 0 8px 40px rgba(79, 70, 229, 0.45); }
}

/* 4. SLIDE IN UP — section entry */
@keyframes slideInUp {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* 5. TYPEWRITER — output text reveal */
/* controlled by JS, this class sets the font */
.typewriter-text { font-family: 'JetBrains Mono', monospace; }

/* 6. SCALE IN — cipher info card appears */
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.96) translateY(8px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}

/* 7. RIPPLE — button click effect */
@keyframes ripple {
  from { transform: scale(0); opacity: 0.5; }
  to   { transform: scale(4); opacity: 0; }
}
.btn-ripple-container { position: relative; overflow: hidden; }
.btn-ripple-container .ripple {
  position: absolute;
  border-radius: 50%;
  background: rgba(255,255,255,0.4);
  width: 40px; height: 40px;
  margin-top: -20px; margin-left: -20px;
  animation: ripple 0.6s linear;
  pointer-events: none;
}

/* 8. TOAST SLIDE — notifications */
@keyframes toastSlideIn {
  from { opacity: 0; transform: translateX(120%) scale(0.9); }
  to   { opacity: 1; transform: translateX(0) scale(1); }
}
@keyframes toastSlideOut {
  from { opacity: 1; transform: translateX(0) scale(1); }
  to   { opacity: 0; transform: translateX(120%) scale(0.9); }
}

/* 9. STAGGER FADE — lists, history items, brute force rows */
@keyframes staggerFade {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
.stagger-1  { animation: staggerFade 0.4s ease both; animation-delay: 0ms; }
.stagger-2  { animation: staggerFade 0.4s ease both; animation-delay: 60ms; }
.stagger-3  { animation: staggerFade 0.4s ease both; animation-delay: 120ms; }
.stagger-4  { animation: staggerFade 0.4s ease both; animation-delay: 180ms; }
.stagger-5  { animation: staggerFade 0.4s ease both; animation-delay: 240ms; }
.stagger-6  { animation: staggerFade 0.4s ease both; animation-delay: 300ms; }
.stagger-7  { animation: staggerFade 0.4s ease both; animation-delay: 360ms; }
.stagger-8  { animation: staggerFade 0.4s ease both; animation-delay: 420ms; }
.stagger-9  { animation: staggerFade 0.4s ease both; animation-delay: 480ms; }

/* 10. GRADIENT SHIFT — background mesh animation */
@keyframes meshShift {
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

/* 11. STRENGTH BAR FILL */
@keyframes barFill {
  from { width: 0%; }
  to   { width: var(--target-width); }
}

/* 12. SPIN — loading indicator */
@keyframes spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
.spinner {
  width: 20px; height: 20px;
  border: 2px solid var(--border-light);
  border-top-color: var(--brand-primary);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

/* 13. MORPH CHECK — copy button success */
@keyframes morphCheck {
  0%   { transform: scale(1); }
  50%  { transform: scale(0.8); }
  100% { transform: scale(1); }
}

/* 14. NAVBAR SHADOW ON SCROLL */
.navbar-scrolled {
  box-shadow: var(--shadow-md);
  transition: box-shadow 0.3s ease;
}

/* 15. MESH BG on body */
body::before {
  content: '';
  position: fixed;
  inset: 0;
  background: var(--gradient-mesh);
  background-size: 400% 400%;
  animation: meshShift 15s ease infinite;
  pointer-events: none;
  z-index: -1;
  opacity: 0.6;
}

/* Reduce motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

---

## NEW COMPONENTS — styles/components.css (COMPLETE REWRITE)

```css
/* ── CIPHER PILLS ─────────────────────────────── */
.cipher-pills-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 4px 0;
}
.cipher-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  border-radius: var(--radius-full);
  border: 1.5px solid var(--border-light);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-family: 'Inter', sans-serif;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  white-space: nowrap;
}
.cipher-pill:hover {
  border-color: var(--brand-primary);
  color: var(--brand-primary);
  box-shadow: var(--glow-primary) 0 0 0 3px;
  transform: translateY(-1px);
}
.cipher-pill.active {
  background: var(--gradient-brand);
  border-color: transparent;
  color: var(--text-inverse);
  box-shadow: var(--shadow-brand);
  animation: pulseGlow 2s ease infinite;
}

/* ── TYPE TABS ────────────────────────────────── */
.cipher-type-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--bg-subtle);
  border-radius: var(--radius-full);
  width: fit-content;
  margin-bottom: 16px;
}
.type-tab {
  padding: 6px 16px;
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  background: transparent;
}
.type-tab.active {
  background: var(--bg-surface);
  color: var(--brand-primary);
  font-weight: var(--font-semibold);
  box-shadow: var(--shadow-sm);
}

/* ── TYPE BADGES ──────────────────────────────── */
.badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: 0.8px;
  text-transform: uppercase;
  font-family: 'Inter', sans-serif;
}
.badge-classical { background: #FEF3C7; color: #92400E; }
.badge-modern    { background: #DBEAFE; color: #1E40AF; }
.badge-hash      { background: #D1FAE5; color: #065F46; }
.badge-broken    { background: #FEE2E2; color: #991B1B; }
.badge-secure    { background: #EDE9FE; color: #5B21B6; }

/* ── CIPHER INFO CARD ─────────────────────────── */
.cipher-info-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-light);
  border-left: 4px solid var(--brand-primary);
  border-radius: var(--radius-md);
  padding: 20px 24px;
  margin: 16px 0;
  animation: scaleIn 0.25s ease both;
  box-shadow: var(--shadow-sm);
}
.cipher-info-card.modern { border-left-color: var(--brand-accent); }
.cipher-info-card.hash   { border-left-color: var(--brand-success); }

/* ── INPUT/OUTPUT BOXES ───────────────────────── */
.io-grid {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 0;
  align-items: start;
}
.io-box {
  background: var(--bg-surface);
  border: 1.5px solid var(--border-light);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.io-box:focus-within {
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 3px var(--glow-primary), var(--shadow-sm);
}
.io-box-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-light);
  background: var(--bg-subtle);
}
.io-box-label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: var(--text-muted);
}
.io-textarea {
  width: 100%;
  min-height: 200px;
  padding: 16px;
  border: none;
  outline: none;
  resize: vertical;
  font-family: 'JetBrains Mono', monospace;
  font-size: var(--text-sm);
  color: var(--text-primary);
  background: transparent;
  line-height: 1.7;
}
.io-swap-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--gradient-brand);
  color: white;
  font-size: 18px;
  cursor: pointer;
  border: none;
  box-shadow: var(--shadow-brand);
  margin: 0 12px;
  margin-top: 100px;
  transition: transform 0.2s, box-shadow 0.2s;
}
.io-swap-btn:hover {
  transform: rotate(180deg) scale(1.1);
  box-shadow: 0 8px 24px rgba(79,70,229,0.4);
}

/* ── BUTTONS ──────────────────────────────────── */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: 'Inter', sans-serif;
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  padding: 12px 32px;
  border-radius: var(--radius-full);
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
  white-space: nowrap;
}
.btn-primary {
  background: var(--gradient-brand);
  color: white;
  box-shadow: var(--shadow-brand);
}
.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(79,70,229,0.4);
}
.btn-primary:active { transform: translateY(0); }

.btn-secondary {
  background: var(--bg-surface);
  color: var(--brand-primary);
  border: 2px solid var(--brand-primary);
  box-shadow: var(--shadow-sm);
}
.btn-secondary:hover {
  background: var(--bg-elevated);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.btn-ghost {
  background: transparent;
  color: var(--text-muted);
  border: none;
}
.btn-ghost:hover { color: var(--text-secondary); background: var(--bg-subtle); }

.btn-danger {
  background: var(--brand-danger);
  color: white;
  box-shadow: var(--glow-danger) 0 4px 16px;
}
.btn-danger:hover { transform: translateY(-2px); }

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}
.btn-loading { pointer-events: none; }
.btn-loading::after {
  content: '';
  width: 14px; height: 14px;
  border: 2px solid rgba(255,255,255,0.4);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  margin-left: 8px;
}

/* ── KEY INPUT ────────────────────────────────── */
.key-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}
.key-input {
  width: 100%;
  padding: 12px 44px 12px 44px;
  border: 1.5px solid var(--border-light);
  border-radius: var(--radius-md);
  font-family: 'JetBrains Mono', monospace;
  font-size: var(--text-sm);
  color: var(--text-primary);
  background: var(--bg-surface);
  transition: border-color 0.2s, box-shadow 0.2s;
  outline: none;
}
.key-input:focus {
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 3px var(--glow-primary);
}
.key-input.valid   { border-color: var(--brand-success); }
.key-input.invalid { border-color: var(--brand-danger); }
.key-input-icon    { position: absolute; left: 14px; color: var(--text-muted); }
.key-input-status  { position: absolute; right: 14px; font-size: 16px; }

/* ── STRENGTH BAR ─────────────────────────────── */
.strength-bar-track {
  width: 100%;
  height: 6px;
  background: var(--bg-subtle);
  border-radius: var(--radius-full);
  overflow: hidden;
}
.strength-bar-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.strength-1  { width: 10%;  background: var(--brand-danger); }
.strength-2  { width: 20%;  background: var(--brand-danger); }
.strength-3  { width: 30%;  background: var(--brand-warning); }
.strength-4  { width: 40%;  background: var(--brand-warning); }
.strength-5  { width: 50%;  background: var(--brand-warning); }
.strength-6  { width: 60%;  background: #84CC16; }
.strength-7  { width: 70%;  background: #84CC16; }
.strength-8  { width: 80%;  background: var(--brand-success); }
.strength-9  { width: 90%;  background: var(--brand-success); }
.strength-10 { width: 100%; background: var(--brand-primary); }

/* ── TOAST NOTIFICATIONS ──────────────────────── */
.toast-container {
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.toast {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  background: var(--bg-surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  font-family: 'Inter', sans-serif;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  min-width: 280px;
  max-width: 380px;
  border-left: 4px solid var(--brand-primary);
  animation: toastSlideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
.toast.success { border-left-color: var(--brand-success); }
.toast.error   { border-left-color: var(--brand-danger); }
.toast.info    { border-left-color: var(--brand-accent); }
.toast-icon    { font-size: 18px; flex-shrink: 0; }
.toast-close   { margin-left: auto; cursor: pointer; color: var(--text-muted); font-size: 16px; }

/* ── HISTORY ITEMS ────────────────────────────── */
.history-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: var(--bg-surface);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s;
  animation: staggerFade 0.4s ease both;
}
.history-item:hover {
  border-color: var(--border-brand);
  box-shadow: var(--shadow-md);
  transform: translateX(4px);
}
.history-item.favorited { border-color: #FCD34D; background: #FFFBEB; }

/* ── NAV SIDEBAR ──────────────────────────────── */
.sidebar {
  width: 260px;
  height: calc(100vh - 60px);
  position: sticky;
  top: 60px;
  background: var(--bg-surface);
  border-right: 1px solid var(--border-light);
  overflow-y: auto;
  padding: 20px 12px;
  flex-shrink: 0;
}
.nav-section-label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: var(--text-muted);
  padding: 8px 12px 4px;
  margin-top: 8px;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.15s;
  border-left: 3px solid transparent;
  text-decoration: none;
}
.nav-item:hover {
  background: var(--bg-subtle);
  color: var(--text-primary);
}
.nav-item.active {
  background: var(--bg-elevated);
  color: var(--brand-primary);
  font-weight: var(--font-semibold);
  border-left-color: var(--brand-primary);
}

/* ── BRUTE FORCE TABLE ────────────────────────── */
.brute-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0 6px;
}
.brute-row td {
  padding: 12px 16px;
  background: var(--bg-surface);
  border-top: 1px solid var(--border-light);
  border-bottom: 1px solid var(--border-light);
  font-family: 'JetBrains Mono', monospace;
  font-size: var(--text-sm);
}
.brute-row td:first-child {
  border-left: 1px solid var(--border-light);
  border-radius: var(--radius-sm) 0 0 var(--radius-sm);
}
.brute-row td:last-child {
  border-right: 1px solid var(--border-light);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
}
.brute-row.likely td {
  background: #F0FDF4;
  border-color: var(--brand-success);
}
.brute-row.likely td:first-child { border-left: 3px solid var(--brand-success); }

/* ── FREQUENCY CHART ──────────────────────────── */
.freq-chart {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 140px;
  padding: 16px;
  background: var(--bg-surface);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
}
.freq-bar {
  flex: 1;
  min-width: 16px;
  border-radius: 3px 3px 0 0;
  background: var(--brand-primary);
  transition: height 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  cursor: pointer;
  position: relative;
}
.freq-bar:hover { background: var(--brand-secondary); }
.freq-bar .freq-label {
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  color: var(--text-muted);
  font-family: 'Inter', sans-serif;
}

/* ── MODAL ────────────────────────────────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: var(--bg-overlay);
  backdrop-filter: blur(8px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: staggerFade 0.2s ease both;
}
.modal-box {
  background: var(--bg-surface);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-float);
  padding: 32px;
  width: 90%;
  max-width: 560px;
  max-height: 85vh;
  overflow-y: auto;
  animation: scaleIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  border: 1px solid var(--border-light);
}

/* ── PLAYFAIR KEY SQUARE ──────────────────────── */
.key-square-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
  max-width: 200px;
}
.key-square-cell {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-subtle);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  font-family: 'JetBrains Mono', monospace;
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  color: var(--text-primary);
  transition: all 0.15s;
  cursor: default;
}
.key-square-cell:hover {
  background: var(--brand-primary);
  color: white;
  border-color: var(--brand-primary);
}

/* ── STATS CARDS ──────────────────────────────── */
.stat-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  padding: 20px 24px;
  box-shadow: var(--shadow-sm);
}
.stat-number {
  font-family: 'Cal Sans', sans-serif;
  font-size: var(--text-2xl);
  color: var(--brand-primary);
  line-height: 1;
}
.stat-label {
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin-top: 4px;
}

/* ── SCROLLBAR ────────────────────────────────── */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: var(--bg-subtle); }
::-webkit-scrollbar-thumb { background: var(--border-medium); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--brand-primary); }

/* ── SELECTION ────────────────────────────────── */
::selection { background: #C7D2FE; color: var(--text-primary); }

/* ── MOBILE ───────────────────────────────────── */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: 64px;
    top: auto;
    border-right: none;
    border-top: 1px solid var(--border-light);
    display: flex;
    flex-direction: row;
    padding: 0;
    overflow-x: auto;
    z-index: 100;
  }
  .nav-section-label { display: none; }
  .nav-item { flex-direction: column; font-size: 10px; gap: 2px; padding: 8px; min-width: 64px; border-left: none; border-top: 3px solid transparent; }
  .nav-item.active { border-left-color: transparent; border-top-color: var(--brand-primary); }
  .io-grid { grid-template-columns: 1fr; }
  .io-swap-btn { margin: 8px auto; rotate: 90deg; }
}
```

---

## NEW LOGIN PAGE — login.html (COMPLETE REWRITE)

```
DESIGN: Centered split layout
LEFT HALF: decorative panel — gradient-brand background, animated mesh, feature list
RIGHT HALF: white card with login/register form
Mobile: left panel hidden, only right panel shown

LEFT PANEL (background: gradient-brand):
- Large "CryptLab" in white Cal Sans
- Tagline: "Professional Encryption & Decryption Toolkit"
- Feature list with white checkmarks:
  ✓ 9 cipher algorithms
  ✓ AES-256 & RSA-2048 encryption
  ✓ Brute force analysis
  ✓ Full encryption history
- Bottom: "University Information Security Project" in white/60 opacity

RIGHT PANEL (white bg, centered, max-width 440px):
- Logo mark at top (small indigo square + CryptLab text)
- Page title: "Welcome back" (login) or "Create account" (register)
- Subtitle: "Sign in to access your encryption tools"
- TAB SWITCHER: [Sign In] [Create Account]
  - Style: two buttons, active = brand-primary bg, white text, border-radius full
  - Inactive = transparent, text-muted
  - smooth width-fill transition between tabs

LOGIN FORM (fully functional):
  - Email field (type="email", autocomplete="email")
  - Password field (type="password", show/hide toggle)
  - [Sign In] button — full width, btn-primary
  - Loading state: spinner inside button, text changes to "Signing in..."
  - Error display: red box below button with error message + shake animation
  - On success: button turns green, text "Success! Redirecting..." then redirect

REGISTER FORM (fully functional — THIS WAS BROKEN, FIX IT):
  - Username field: type="text", minlength=3, maxlength=20, pattern="[a-zA-Z0-9_]+"
    - Live validation: check as user types, show green check or red X on right
    - Error message below: "3-20 characters, letters, numbers and _ only"
  - Email field: type="email"
    - Live validation on blur
  - Password field:
    - Password strength bar below (updates in real time)
    - Strength labels: Weak / Fair / Good / Strong / Very Strong
  - Confirm password field:
    - Live match check — shows green check when both match
  - [Create Account] button — full width, btn-primary
  - Loading state: spinner, text "Creating account..."
  - Validation BEFORE submit:
    - Username valid (regex check)
    - Email valid (HTML5 + basic regex)
    - Password length >= 8
    - Passwords match
    - If any fail: show error, highlight invalid field, DO NOT call API
  - On API success: show success toast, redirect to index.html after 1.5s
  - On API error (e.g. email taken): show specific error message below form
  - NEVER show a generic "error" — always show exact message from API response

JS for login.html:
  import { authAPI, setToken, getToken } from './js/api.js'

  On load:
    if (getToken()) → redirect to index.html (already logged in)

  switchTab(tab):
    → hides current form, shows target form
    → updates tab button active state
    → clears all error messages
    → animate: form slides in from right

  handleLogin(event):
    event.preventDefault()
    const email = emailInput.value.trim()
    const password = passwordInput.value
    if (!email || !password) → showFormError("Please fill in all fields")
    setButtonLoading(loginBtn, true)
    try:
      const data = await authAPI.login(email, password)
      setToken(data.access_token)
      setButtonSuccess(loginBtn, "Success! Redirecting...")
      setTimeout(() => window.location.href = 'index.html', 1500)
    catch(err):
      setButtonLoading(loginBtn, false)
      showFormError(err.message)
      shakeForm()

  handleRegister(event):
    event.preventDefault()
    // validate all fields first
    if (!validateRegisterForm()) return
    setButtonLoading(registerBtn, true)
    try:
      const data = await authAPI.register(username, email, password)
      setToken(data.access_token)
      showToast("Account created! Welcome to CryptLab", "success")
      setTimeout(() => window.location.href = 'index.html', 1500)
    catch(err):
      setButtonLoading(registerBtn, false)
      showFormError(err.message)  // show exact API error
      shakeForm()

  validateRegisterForm():
    → check username regex → if fail: highlight field, show error, return false
    → check email format → if fail: highlight field, show error, return false
    → check password length >= 8 → if fail: highlight field, show error, return false
    → check passwords match → if fail: highlight confirmPassword, show error, return false
    → all pass: return true

  passwordStrength(password):
    score = 0
    if length >= 8: score++
    if length >= 12: score++
    if /[A-Z]/.test(password): score++
    if /[0-9]/.test(password): score++
    if /[^a-zA-Z0-9]/.test(password): score++
    return score  // 0-5

  setButtonLoading(btn, isLoading):
    if isLoading:
      btn.disabled = true
      btn.dataset.originalText = btn.textContent
      btn.innerHTML = '<span class="spinner"></span> Loading...'
    else:
      btn.disabled = false
      btn.textContent = btn.dataset.originalText

  setButtonSuccess(btn, text):
    btn.style.background = 'var(--brand-success)'
    btn.textContent = text
```

---

## FUNCTIONAL FIXES — app.js modifications

Fix ALL of these in the existing app.js — nothing can be broken:

```javascript
// FIX 1: All cipher operations must show loading state
// When user clicks ENCRYPT or DECRYPT:
//   1. Disable both buttons
//   2. Show shimmer-loading class on output textarea
//   3. Call API
//   4. On success: remove shimmer, show result with typewriter
//   5. Re-enable buttons
//   6. Always re-enable buttons in finally{} block

// FIX 2: Key field visibility
// Each cipher must correctly show/hide the key field:
// No key needed: atbash, rot13, sha256, md5, sha512
// Shift key (number input 0-25): caesar
// Rails key (number input 2-10): railfence
// Keyword (text): vigenere, playfair
// AES key (hex, 32 or 64 chars): aes — show "Generate Key" button
// RSA key (PEM): rsa — show "Generate Key Pair" button, separate public/private inputs

// FIX 3: RSA mode
// RSA encrypt uses PUBLIC key input
// RSA decrypt uses PRIVATE key input
// When RSA selected: show TWO key inputs (public key + private key)
// Encrypt button only uses public key
// Decrypt button only uses private key

// FIX 4: SHA-256 mode
// When SHA/MD5 is selected:
//   Hide DECRYPT button entirely (hashing is one-way)
//   Change ENCRYPT button text to "HASH"
//   Show "Compare Hash" button instead of decrypt

// FIX 5: Brute force page
// Input: ciphertext textarea
// Button: "Run Brute Force"
// Loading state: show spinner, disable button
// Results: render table with staggered animation
// Each row shows: Shift number | Decrypted text | Score | Likely English badge

// FIX 6: Frequency analysis page
// Input: text textarea
// Button: "Analyze"
// Show: frequency bar chart (26 bars for A-Z)
// Show: index of coincidence value
// Show: cipher detection result
// Show: comparison to standard English frequencies

// FIX 7: History section
// Show loading spinner while fetching
// Show empty state if no history: illustration + "No encryption history yet"
// Pagination must work (previous/next buttons)
// Favorite toggle must work and update UI immediately
// Delete must remove item from DOM immediately (optimistic UI)

// FIX 8: Offline fallback
// If fetch() fails (backend not running):
//   Use browser-side cipher functions
//   Show banner: "⚠️ Running in offline mode — backend unavailable"
//   Banner: amber background, full width, dismissible

// FIX 9: Copy buttons
// Every copy button must work
// On success: icon changes to ✓, button text changes to "Copied!"
// Reverts after 2 seconds

// FIX 10: Form inputs — prevent empty submissions
// If input textarea is empty and user clicks Encrypt/Decrypt:
//   Show error toast: "Please enter text to encrypt"
//   Highlight input box with red border
//   Do NOT call API
```

---

## FINAL CHECKLIST

- [ ] Complete light theme applied — no dark backgrounds anywhere
- [ ] All CSS variables used — zero hardcoded colors
- [ ] Cal Sans + Inter + JetBrains Mono fonts loaded and applied correctly
- [ ] Animated gradient mesh background on body
- [ ] Frosted glass navbar with scroll shadow
- [ ] Cipher pills row with filter tabs — fully working
- [ ] Cipher info card animates in on selection
- [ ] IO grid with side-by-side input/output boxes
- [ ] Swap button rotates on hover
- [ ] All 15 CSS animations defined and applied
- [ ] Ripple effect on all buttons
- [ ] login.html register form WORKS — validates, calls API, redirects
- [ ] login.html login form WORKS — calls API, stores token, redirects
- [ ] Password strength bar updates in real time
- [ ] Tab switcher on login page works smoothly
- [ ] Loading states on all buttons
- [ ] All 10 functional fixes applied in app.js
- [ ] Toast notifications working (success/error/info)
- [ ] Mobile layout working — sidebar becomes bottom nav
- [ ] History page works with pagination
- [ ] Brute force page works with animated table
- [ ] Frequency chart renders with CSS bars
- [ ] Copy buttons work everywhere
- [ ] Offline fallback banner shows when backend unavailable
- [ ] Zero broken buttons, zero placeholder code, zero TODO comments

---

## START COMMAND

Rebuild the entire visual layer. Start with styles/main.css (CSS variables + reset + layout), then styles/animations.css, then styles/components.css, then login.html (complete with working JS), then update index.html layout and sections, then apply all functional fixes to app.js. Build each file completely before moving to the next. Every interactive element must work. Do not stop until done.
