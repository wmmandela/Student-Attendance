# Student Attendance & Registration Management System

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Framework-Express%20v4-lightgrey.svg)](https://expressjs.com/)
[![CI Status](https://img.shields.io/badge/Build-Passing-brightgreen.svg)](.github/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A lightweight, modern web-based **Student Attendance and Registration Management System** built with **Node.js, Express, and Vanilla JavaScript/CSS**. It provides school administrators and educators with an intuitive dashboard to register students, manage enrolled cohorts, track daily attendance, and export records without complex database overhead.

---

## Table of Contents
- [Features](#features)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Running Tests](#running-tests)
- [Data Storage & Persistence](#data-storage--persistence)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **Student Registration**:
  - Validated input fields: Full Name, Student Code / ID, Email, Department, Grade/Class, Gender, Phone Number, and Date of Birth.
  - Avatar selection and image preview support.
  - Duplicate detection for Student ID and Email.
- **Interactive Directory & Directory Management**:
  - Live search by student name or roll number.
  - Department and grade filtering.
  - View detailed student profile cards.
  - Inline editing and deletion with confirmation modals.
- **Attendance Tracking**:
  - Record attendance status (Present, Absent, Late, Excused).
  - Summary metrics and cohort participation breakdown.
- **Zero-Config File Database**:
  - Automated atomic JSON file storage with backup rotation in `data/students.json`.
  - No external database installation (PostgreSQL/MySQL) required for quick local or educational deployment.
- **Automated CI/CD**:
  - Pre-configured GitHub Actions CI workflow for syntax checks and unit tests.

---

## System Architecture

```mermaid
flowchart LR
    Browser["Client Browser (Dashboard UI)"]
    API["Express.js REST API Server (server.js)"]
    DB["Atomic JSON Database Manager (db.js)"]
    Storage[("File Storage (data/students.json)")]

    Browser <-->|HTTP / REST (JSON)| API
    API <-->|CRUD Operations| DB
    DB <-->|Read / Write Backups| Storage
```

---

## Project Structure

```
Student-Attendance/
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions automated test workflow
├── data/
│   └── students.json            # Seed and persistent student records
├── public/                      # Static client frontend
│   ├── css/
│   │   └── style.css            # Responsive dashboard styles
│   ├── js/
│   │   └── app.js               # Client controller & DOM manipulation
│   └── index.html               # Main administration dashboard
├── db.js                        # File-based database service layer
├── server.js                    # Express.js REST API server
├── test.js                      # Unit & integration test suite
├── package.json                 # Project dependencies & npm scripts
├── package-lock.json
└── .gitignore
```

---

## Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v8.0.0 or higher

### Installation

```bash
# Clone the repository
git clone https://github.com/wmmandela/Student-Attendance.git

# Navigate into the project directory
cd Student-Attendance

# Install dependencies
npm install
```

### Running the Application

#### Production Mode
```bash
npm start
```

#### Development Mode (with hot-reload using Node --watch)
```bash
npm run dev
```

Once running, navigate to **[http://localhost:3000](http://localhost:3000)** in your web browser.

---

## API Documentation

The backend exposes a JSON REST API under `/api`:

### Student Endpoints

| Method | Endpoint | Description | Sample Payload |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/students` | Get all registered students with pagination | — |
| `GET` | `/api/students/:id` | Get student details by unique ID | — |
| `POST` | `/api/students` | Register a new student | `{ "fullName": "Jane Doe", "studentCode": "STU1001", "email": "jane@school.edu", "department": "Computer Science", "grade": "Year 2" }` |
| `PUT` | `/api/students/:id` | Update existing student information | `{ "phone": "+1234567890", "grade": "Year 3" }` |
| `DELETE` | `/api/students/:id` | Delete a student record | — |

---

## Running Tests

The project includes automated syntax and API integration tests:

```bash
npm test
```

This validates syntax across `server.js`, `db.js`, and `public/js/app.js`, then runs the unit tests in `test.js`.

---

## Data Storage & Persistence

Student records are saved inside `data/students.json`. The `db.js` module handles:
- **Atomic Writes**: Writes to a temporary buffer before atomic renaming to prevent corruption on unexpected termination.
- **Automated Seeding**: Automatically populates sample mock data if the database file is missing or empty.
- **Backups**: Creates rolling backups in the `data/` directory.

---

## Contributing

1. Fork the project repository.
2. Create your feature branch (`git checkout -b feature/attendance-export`).
3. Commit your changes (`git commit -m 'feat: add CSV export for attendance logs'`).
4. Push to your branch (`git push origin feature/attendance-export`).
5. Open a Pull Request.

---

## License

This project is open-source and licensed under the [MIT License](LICENSE).
