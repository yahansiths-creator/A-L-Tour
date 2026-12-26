# AL2027 Pulse — Sri Lankan 2027 G.C.E. A/L Study Tracker & Analytics

A fast, mobile-first, distraction-free web application built specifically for Sri Lankan **2027 G.C.E. Advanced Level (A/L)** students. Zero external libraries or heavy CDNs — renders crisp inline SVG charts and works offline as an installable PWA to minimize mobile data usage.

## Features

1. **Authentication & A/L Onboarding**
   - Email/Password Sign Up & Log In (salted SHA-256 hashing via Web Crypto API) + Google Auth account picker preview.
   - One-click **Try Demo** button to explore immediately with realistic sample data.
   - Choose your A/L stream (**Physical Science**, **Biological Science**, **Commerce**, **Arts**, or **Technology**) and auto-populate your 3 main subjects (with customizable optional subjects) and NIE-aligned syllabus checklists.
   - Live **2027 A/L Exam Countdown** (target date: August 2, 2027; editable in Settings).

2. **Study Timer & Manual Time Logger**
   - Built-in **Pomodoro Mode** (25m / 5m default, plus 45/10 and 50/10 presets) with subtle Web Audio chime and **Stopwatch Mode**.
   - Mandatory **Subject & Lesson/Unit** selection before starting focus sessions.
   - Persists active timer across view switches and page reloads.
   - **Manual Log** modal to record past study hours (Subject, Unit, Hours/Minutes, Date, Notes).
   - Adjustable **Daily Study Goal** with live progress bar.

3. **Visual Analytics Dashboard**
   - **Subject Distribution Donut Chart** showing hours and percentage across your 3 subjects with balance score.
   - **7-Day / 30-Day Consistency Bar Chart** with daily goal reference line and interactive tooltips.
   - **Gamified Daily Streak Badge** tracking consecutive days meeting your target goal + Best Streak.
   - **Smart Insights**: most studied subject, least studied subject (with rebalancing tip), daily average, and projected study hours before August 2027.
   - Searchable/filterable study logs table with Edit, Delete, and **CSV Export**.

4. **Syllabus & Past Paper Progress Tracker**
   - Interactive **Syllabus Checklist** across all 3 subjects with overall completion bar, Done/Pending/Revision filters, search, and custom unit creation.
   - **Past Paper Marks Tracker (2015–2026)** supporting MCQ/Part I & Essay/Part II raw marks auto-converted to percentages, automatic A/L Grade pills (`A`, `B`, `C`, `S`, `W`), and a **Score Progression Line Chart** with grade reference lines.

5. **Design & Low-Data Architecture**
   - Calm deep blue, teal, and soft slate palette with instant **Dark Mode / Light Mode** toggle.
   - Responsive sidebar on desktop + thumb-friendly bottom nav on mobile.
   - Full **JSON Backup Export/Import** in Settings.

## Running Locally

Open `index.html` directly in your browser, **or** serve locally with Python (recommended for Service Worker / PWA testing):

```powershell
py -m http.server 8080
```

Then visit `http://localhost:8080`.

## Enabling Real Firebase / Google OAuth (Optional)

Currently, authentication and storage run 100% locally in `localStorage` inside [`js/storage.js`](js/storage.js) so the app works immediately with zero setup or backend costs. To connect live Google Sign-In and cloud sync across devices, replace `registerEmail`, `loginEmail`, and `loginGoogleMock` in `js/storage.js` with Firebase Authentication (`signInWithPopup` / `createUserWithEmailAndPassword`) and Firestore document reads/writes.
