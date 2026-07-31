# 🎓 Sarasavi Connect – Sri Lanka Student Registration Portal

A modern, responsive, and fully interactive **Student Registration & Dashboard Portal** built using **React 19, Vite, and Vanilla CSS**. 

Designed for Sri Lankan higher education institutes, this system streamlines student onboarding, academic course cataloging, tuition fee payment logging, and document report generation through an intuitive sidebar layout based on clean glassmorphism aesthetics.

---

## ✨ Features

### 📊 Dashboard
- Real-time registration statistics (Total registered, Active, Pending, Inactive).
- Program enrollment fill rates with interactive visual bars.
- Dynamic lists showcasing recent registrations.
- Location breakdown logs mapping regional student provinces.

### 📝 Student Registration
- Multi-step registration wizard separating Personal and Academic credentials.
- G.C.E. Advanced Level (A/L) stream, index number, and Z-Score record validation.
- Profile photo upload with local base64 preview rendering.
- Real-time field validation with visual border indicators.
- Automatic custom Student ID generation starting with `SAR-` (e.g. `SAR-2026-0001`).

### 📚 Program Courses
- Comprehensive academic course catalog listing course durations, seats, and department categories.
- Real-time calculations syncing program capacity metrics with registered students.
- Form controls to add new degree courses.

### 👨🎓 Student Directory
- Multi-criteria fuzzy search by Student Name, Email, NIC, or Student ID.
- Dynamic filtering by registered course programs and enrollment statuses.
- Dual layout view toggler: Responsive Grid Cards or structured Tabular Lists.
- Core CRUD operations (Add, View detail profiles, Edit details, and Delete records).
- Detailed student profile card overlay detailing all credentials.

### 💳 Payments Ledger
- Fees collection metrics tracking total revenue collected.
- Payment ledger spreadsheet recording transaction IDs, paid date, reference numbers, and payment methods.
- Cash office, card, or bank transfer payment logging utility.
- Custom vector-based PDF receipt generator to compile and download transaction slips.

### 📑 Reports Manager
- Dedicated report generation dashboard to compile directory logs.
- Download full Student Intake directories as structured PDF tables.
- Download Financial Revenue reports compiling transaction spreadsheets as PDF sheets.

### ⚙️ System Settings
- Renaming utility to dynamically brand the student portal name globally.
- Integrated theme switcher supporting Dark Mode and Light Mode configurations.
- Warning-secured database reset triggers restoring default demo data.

---

## 🛠️ Tech Stack

- ⚛️ React 19 (JavaScript)
- ⚡ Vite
- 🎨 Vanilla CSS (Custom properties / Grid / Flexbox / Animations)
- 🎯 Lucide React Icons
- 💾 Local Storage (State persistence)
- 📄 jsPDF (Vector PDF printing)

---

## 📁 Project Structure

```text
Sarasavi-Connect/
│
├── public/
├── src/
│   ├── components/
│   │   ├── DashboardOverview.jsx   # Metrics overview cards
│   │   ├── RegistrationForm.jsx    # Wizard form uploader
│   │   ├── Sidebar.jsx             # Navigation menu & theme switch
│   │   ├── StudentDirectory.jsx    # Card grid / list manager
│   │   ├── StudentModal.jsx        # Profile popup details & editor
│   │   ├── CoursesPanel.jsx        # Course intake catalog
│   │   ├── PaymentsPanel.jsx       # Tuition ledger & receipt prints
│   │   ├── ReportsPanel.jsx        # Directory & financial PDF reports
│   │   └── SettingsPanel.jsx       # Renaming & DB reset settings
│   │
│   ├── App.jsx                     # Core CRUD coordinator & state syncing
│   ├── main.jsx                    # Root mount file
│   └── index.css                   # Theme properties & design styles
│
├── package.json
├── vite.config.js
└── index.html
```

---

## 🚀 Installation

Clone the repository

```bash
git clone https://github.com/reezmahanan/Sarasavi-Connect.git
```

Navigate to the project directory

```bash
cd Sarasavi-Connect
```

Install dependencies

```bash
npm install
```

Run the development server

```bash
npm run dev
```

Open your browser

```
http://localhost:5173
```

---

## 📸 Screenshots

### 📊 Dashboard Overview
![Dashboard Overview](https://github.com/reezmahanan/Sarasavi-Connect/blob/main/Screenshots/dashboard.png)

### 📝 Student Registration Form
![Student Registration Form](https://github.com/reezmahanan/Sarasavi-Connect/blob/main/Screenshots/registration_form.png)

### 🌓 Premium Dark Mode
![Premium Dark Mode](https://github.com/reezmahanan/Sarasavi-Connect/blob/main/Screenshots/dark_mode.png)

---

## 🎯 Future Improvements

- Backend Integration (Spring Boot / Node.js)
- MySQL or PostgreSQL Database
- JWT Authentication
- Email Notifications
- PDF Student Registration Reports
- Admin & Staff Roles
- REST API Integration
- Cloud Deployment (AWS / Vercel)

---

## 👨💻 Author

**Reezma Hanan**

---

## 📄 License

This project is open-source and available educational purpose

---

⭐ If you found this project useful, don't forget to star the repository.
