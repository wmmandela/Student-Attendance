import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import * as db from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes

// GET /api/students - List all registered students
app.get('/api/students', async (req, res) => {
  try {
    const students = await db.getAllStudents();
    res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ success: false, error: 'Internal server error while fetching students.' });
  }
});

// GET /api/students/:id - Get student by ID
app.get('/api/students/:id', async (req, res) => {
  try {
    const student = await db.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found.' });
    }
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Internal server error.' });
  }
});

// POST /api/students - Register a new student
app.post('/api/students', async (req, res) => {
  try {
    const { fullName, studentCode, email, department, grade, gender, phone, dateOfBirth, avatar } = req.body;

    // Server-side validation
    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ success: false, error: 'Full Name is required.' });
    }
    if (!studentCode || !studentCode.trim()) {
      return res.status(400).json({ success: false, error: 'Student ID / Roll No is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, error: 'Email address is required.' });
    }
    if (!department || !department.trim()) {
      return res.status(400).json({ success: false, error: 'Department is required.' });
    }
    if (!grade || !grade.trim()) {
      return res.status(400).json({ success: false, error: 'Grade / Academic Year is required.' });
    }

    // Email format regex check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ success: false, error: 'Invalid email format.' });
    }

    const newStudent = await db.createStudent({
      fullName,
      studentCode,
      email,
      department,
      grade,
      gender,
      phone,
      dateOfBirth,
      avatar
    });

    res.status(201).json({
      success: true,
      message: 'Student registered successfully!',
      data: newStudent
    });
  } catch (error) {
    console.error('Registration error:', error.message);
    const status = error.status || 500;
    res.status(status).json({
      success: false,
      error: error.message || 'Failed to register student.'
    });
  }
});

// DELETE /api/students/:id - Remove student
app.delete('/api/students/:id', async (req, res) => {
  try {
    const deleted = await db.deleteStudent(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Student record not found.' });
    }
    res.json({
      success: true,
      message: `Student "${deleted.fullName}" deregistered successfully.`,
      data: deleted
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Internal server error while removing student.' });
  }
});

// GET /api/attendance - Fetch attendance records for a specific date
app.get('/api/attendance', async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const records = await db.getAttendanceByDate(date);
    res.json({ success: true, date: date, data: records });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ success: false, error: 'Internal server error while fetching attendance.' });
  }
});

// POST /api/attendance - Save attendance records
app.post('/api/attendance', async (req, res) => {
  try {
    const { date, records } = req.body;
    if (!date) {
      return res.status(400).json({ success: false, error: 'Attendance date is required.' });
    }
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, error: 'No attendance records provided.' });
    }

    const saved = await db.saveAttendance(date, records);
    res.json({
      success: true,
      message: `Successfully saved ${records.length} attendance records for ${date}.`,
      data: saved
    });
  } catch (error) {
    console.error('Error saving attendance:', error);
    res.status(500).json({ success: false, error: 'Internal server error while saving attendance.' });
  }
});

// GET /api/stats - Dashboard summary
app.get('/api/stats', async (req, res) => {
  try {
    const stats = await db.getStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch dashboard stats.' });
  }
});

// GET /api/reports - Attendance Report Summary
app.get('/api/reports', async (req, res) => {
  try {
    const report = await db.getAttendanceReportSummary();
    res.json({ success: true, data: report });
  } catch (error) {
    console.error('Error generating attendance report:', error);
    res.status(500).json({ success: false, error: 'Failed to generate attendance report.' });
  }
});

// Serve frontend SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, '127.0.0.1', () => {
  console.log(`=======================================================`);
  console.log(`🚀 Student Attendance System Server Running!`);
  console.log(`📡 URL: http://127.0.0.1:${PORT}`);
  console.log(`✨ Scope: Student Registration (Frontend + Backend)`);
  console.log(`=======================================================`);
});
