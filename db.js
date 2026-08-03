import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'students.json');
const ATTENDANCE_FILE = path.join(DATA_DIR, 'attendance.json');

// Generate SVG data URI for initials avatar
export function generateInitialsAvatar(name) {
  const cleanName = (name || 'Student').trim();
  const parts = cleanName.split(/\s+/);
  let initials = '';
  if (parts.length >= 2) {
    initials = (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  } else if (parts.length === 1 && parts[0].length > 0) {
    initials = parts[0].substring(0, 2).toUpperCase();
  } else {
    initials = 'ST';
  }

  let hash = 0;
  for (let i = 0; i < cleanName.length; i++) {
    hash = cleanName.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const colors = [
    { bg: '#4F46E5', text: '#FFFFFF' }, // Indigo
    { bg: '#059669', text: '#FFFFFF' }, // Emerald
    { bg: '#D97706', text: '#FFFFFF' }, // Amber
    { bg: '#7C3AED', text: '#FFFFFF' }, // Violet
    { bg: '#DB2777', text: '#FFFFFF' }, // Pink
    { bg: '#2563EB', text: '#FFFFFF' }, // Blue
    { bg: '#0891B2', text: '#FFFFFF' }  // Cyan
  ];
  
  const selectedColor = colors[Math.abs(hash) % colors.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="60" fill="${selectedColor.bg}" />
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="${selectedColor.text}" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="44" font-weight="700" letter-spacing="1">${initials}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const INITIAL_STUDENTS = [
  // Computer Science - Year 3 (Junior) (8 Students)
  { id: 'std_101', studentCode: 'STU-2026-001', fullName: 'Wanjiku Kamau', email: 'wanjiku.kamau@usiu.ac.ke', department: 'Computer Science', grade: 'Year 3 (Junior)', gender: 'Female', phone: '+254 712 345 678', dateOfBirth: '2004-05-14', avatar: generateInitialsAvatar('Wanjiku Kamau'), registeredAt: new Date(Date.now() - 86400000 * 10).toISOString() },
  { id: 'std_106', studentCode: 'STU-2026-006', fullName: 'Ochieng Otieno', email: 'ochieng.otieno@usiu.ac.ke', department: 'Computer Science', grade: 'Year 3 (Junior)', gender: 'Male', phone: '+254 722 334 455', dateOfBirth: '2004-08-22', avatar: generateInitialsAvatar('Ochieng Otieno'), registeredAt: new Date(Date.now() - 86400000 * 9).toISOString() },
  { id: 'std_110', studentCode: 'STU-2026-010', fullName: 'Barasa Wafula', email: 'barasa.wafula@usiu.ac.ke', department: 'Computer Science', grade: 'Year 3 (Junior)', gender: 'Male', phone: '+254 766 778 899', dateOfBirth: '2004-10-05', avatar: generateInitialsAvatar('Barasa Wafula'), registeredAt: new Date(Date.now() - 86400000 * 8).toISOString() },
  { id: 'std_111', studentCode: 'STU-2026-011', fullName: 'Akinyi Nyong\'o', email: 'akinyi.nyongo@usiu.ac.ke', department: 'Computer Science', grade: 'Year 3 (Junior)', gender: 'Female', phone: '+254 711 998 877', dateOfBirth: '2004-03-12', avatar: generateInitialsAvatar('Akinyi Nyong\'o'), registeredAt: new Date(Date.now() - 86400000 * 7).toISOString() },
  { id: 'std_112', studentCode: 'STU-2026-012', fullName: 'Maina Kageni', email: 'maina.kageni@usiu.ac.ke', department: 'Computer Science', grade: 'Year 3 (Junior)', gender: 'Male', phone: '+254 722 887 766', dateOfBirth: '2004-07-29', avatar: generateInitialsAvatar('Maina Kageni'), registeredAt: new Date(Date.now() - 86400000 * 6).toISOString() },
  { id: 'std_113', studentCode: 'STU-2026-013', fullName: 'Chebet Rono', email: 'chebet.rono@usiu.ac.ke', department: 'Computer Science', grade: 'Year 3 (Junior)', gender: 'Female', phone: '+254 733 776 655', dateOfBirth: '2004-11-04', avatar: generateInitialsAvatar('Chebet Rono'), registeredAt: new Date(Date.now() - 86400000 * 5).toISOString() },
  { id: 'std_114', studentCode: 'STU-2026-014', fullName: 'Juma Kapten', email: 'juma.kapten@usiu.ac.ke', department: 'Computer Science', grade: 'Year 3 (Junior)', gender: 'Male', phone: '+254 744 665 544', dateOfBirth: '2004-02-19', avatar: generateInitialsAvatar('Juma Kapten'), registeredAt: new Date(Date.now() - 86400000 * 4).toISOString() },
  { id: 'std_115', studentCode: 'STU-2026-015', fullName: 'Kendi Makena', email: 'kendi.makena@usiu.ac.ke', department: 'Computer Science', grade: 'Year 3 (Junior)', gender: 'Female', phone: '+254 755 554 433', dateOfBirth: '2004-09-30', avatar: generateInitialsAvatar('Kendi Makena'), registeredAt: new Date(Date.now() - 86400000 * 3).toISOString() },

  // Software Engineering - Year 2 (Sophomore) (7 Students)
  { id: 'std_102', studentCode: 'STU-2026-002', fullName: 'Kipchoge Keino', email: 'kipchoge.keino@usiu.ac.ke', department: 'Software Engineering', grade: 'Year 2 (Sophomore)', gender: 'Male', phone: '+254 722 987 654', dateOfBirth: '2005-09-21', avatar: generateInitialsAvatar('Kipchoge Keino'), registeredAt: new Date(Date.now() - 86400000 * 10).toISOString() },
  { id: 'std_105', studentCode: 'STU-2026-005', fullName: 'Nekesa Simiyu', email: 'nekesa.simiyu@usiu.ac.ke', department: 'Software Engineering', grade: 'Year 2 (Sophomore)', gender: 'Female', phone: '+254 711 223 344', dateOfBirth: '2005-01-10', avatar: generateInitialsAvatar('Nekesa Simiyu'), registeredAt: new Date(Date.now() - 86400000 * 9).toISOString() },
  { id: 'std_109', studentCode: 'STU-2026-009', fullName: 'Wambui Karanja', email: 'wambui.karanja@usiu.ac.ke', department: 'Software Engineering', grade: 'Year 2 (Sophomore)', gender: 'Female', phone: '+254 755 667 788', dateOfBirth: '2005-04-18', avatar: generateInitialsAvatar('Wambui Karanja'), registeredAt: new Date(Date.now() - 86400000 * 8).toISOString() },
  { id: 'std_116', studentCode: 'STU-2026-016', fullName: 'Omondi Oluoch', email: 'omondi.oluoch@usiu.ac.ke', department: 'Software Engineering', grade: 'Year 2 (Sophomore)', gender: 'Male', phone: '+254 766 443 322', dateOfBirth: '2005-06-25', avatar: generateInitialsAvatar('Omondi Oluoch'), registeredAt: new Date(Date.now() - 86400000 * 7).toISOString() },
  { id: 'std_117', studentCode: 'STU-2026-017', fullName: 'Cherono Kiprop', email: 'cherono.kiprop@usiu.ac.ke', department: 'Software Engineering', grade: 'Year 2 (Sophomore)', gender: 'Female', phone: '+254 777 332 211', dateOfBirth: '2005-12-14', avatar: generateInitialsAvatar('Cherono Kiprop'), registeredAt: new Date(Date.now() - 86400000 * 6).toISOString() },
  { id: 'std_118', studentCode: 'STU-2026-018', fullName: 'Mutua Musyoka', email: 'mutua.musyoka@usiu.ac.ke', department: 'Software Engineering', grade: 'Year 2 (Sophomore)', gender: 'Male', phone: '+254 788 221 100', dateOfBirth: '2005-08-08', avatar: generateInitialsAvatar('Mutua Musyoka'), registeredAt: new Date(Date.now() - 86400000 * 5).toISOString() },
  { id: 'std_119', studentCode: 'STU-2026-019', fullName: 'Njeri Mwangi', email: 'njeri.mwangi@usiu.ac.ke', department: 'Software Engineering', grade: 'Year 2 (Sophomore)', gender: 'Female', phone: '+254 799 110 099', dateOfBirth: '2005-02-03', avatar: generateInitialsAvatar('Njeri Mwangi'), registeredAt: new Date(Date.now() - 86400000 * 4).toISOString() },

  // Data Science - Year 4 (Senior) (6 Students)
  { id: 'std_103', studentCode: 'STU-2026-003', fullName: 'Achieng Odhiambo', email: 'achieng.odhiambo@usiu.ac.ke', department: 'Data Science', grade: 'Year 4 (Senior)', gender: 'Female', phone: '+254 733 456 789', dateOfBirth: '2003-11-08', avatar: generateInitialsAvatar('Achieng Odhiambo'), registeredAt: new Date(Date.now() - 86400000 * 10).toISOString() },
  { id: 'std_108', studentCode: 'STU-2026-008', fullName: 'Muthoni Njeri', email: 'muthoni.njeri@usiu.ac.ke', department: 'Data Science', grade: 'Year 4 (Senior)', gender: 'Female', phone: '+254 744 556 677', dateOfBirth: '2003-12-01', avatar: generateInitialsAvatar('Muthoni Njeri'), registeredAt: new Date(Date.now() - 86400000 * 9).toISOString() },
  { id: 'std_120', studentCode: 'STU-2026-020', fullName: 'Kimani Ichung\'wah', email: 'kimani.ichungwah@usiu.ac.ke', department: 'Data Science', grade: 'Year 4 (Senior)', gender: 'Male', phone: '+254 712 900 800', dateOfBirth: '2003-05-17', avatar: generateInitialsAvatar('Kimani Ichung\'wah'), registeredAt: new Date(Date.now() - 86400000 * 8).toISOString() },
  { id: 'std_121', studentCode: 'STU-2026-021', fullName: 'Kwamboka Nyaboke', email: 'kwamboka.nyaboke@usiu.ac.ke', department: 'Data Science', grade: 'Year 4 (Senior)', gender: 'Female', phone: '+254 723 800 700', dateOfBirth: '2003-09-23', avatar: generateInitialsAvatar('Kwamboka Nyaboke'), registeredAt: new Date(Date.now() - 86400000 * 7).toISOString() },
  { id: 'std_122', studentCode: 'STU-2026-022', fullName: 'Kiprotich Bett', email: 'kiprotich.bett@usiu.ac.ke', department: 'Data Science', grade: 'Year 4 (Senior)', gender: 'Male', phone: '+254 734 700 600', dateOfBirth: '2003-01-19', avatar: generateInitialsAvatar('Kiprotich Bett'), registeredAt: new Date(Date.now() - 86400000 * 6).toISOString() },
  { id: 'std_123', studentCode: 'STU-2026-023', fullName: 'Atieno Owino', email: 'atieno.owino@usiu.ac.ke', department: 'Data Science', grade: 'Year 4 (Senior)', gender: 'Female', phone: '+254 745 600 500', dateOfBirth: '2003-07-11', avatar: generateInitialsAvatar('Atieno Owino'), registeredAt: new Date(Date.now() - 86400000 * 5).toISOString() },

  // Information Technology - Year 1 (Freshman) (6 Students)
  { id: 'std_104', studentCode: 'STU-2026-004', fullName: 'Mwangi Njoroge', email: 'mwangi.njoroge@usiu.ac.ke', department: 'Information Technology', grade: 'Year 1 (Freshman)', gender: 'Male', phone: '+254 701 234 567', dateOfBirth: '2006-03-17', avatar: generateInitialsAvatar('Mwangi Njoroge'), registeredAt: new Date(Date.now() - 86400000 * 10).toISOString() },
  { id: 'std_107', studentCode: 'STU-2026-007', fullName: 'Kibet Cheruiyot', email: 'kibet.cheruiyot@usiu.ac.ke', department: 'Information Technology', grade: 'Year 1 (Freshman)', gender: 'Male', phone: '+254 733 445 566', dateOfBirth: '2006-06-15', avatar: generateInitialsAvatar('Kibet Cheruiyot'), registeredAt: new Date(Date.now() - 86400000 * 9).toISOString() },
  { id: 'std_124', studentCode: 'STU-2026-024', fullName: 'Nafula Webala', email: 'nafula.webala@usiu.ac.ke', department: 'Information Technology', grade: 'Year 1 (Freshman)', gender: 'Female', phone: '+254 756 500 400', dateOfBirth: '2006-10-09', avatar: generateInitialsAvatar('Nafula Webala'), registeredAt: new Date(Date.now() - 86400000 * 8).toISOString() },
  { id: 'std_125', studentCode: 'STU-2026-025', fullName: 'Gicheru Waweru', email: 'gicheru.waweru@usiu.ac.ke', department: 'Information Technology', grade: 'Year 1 (Freshman)', gender: 'Male', phone: '+254 767 400 300', dateOfBirth: '2006-04-02', avatar: generateInitialsAvatar('Gicheru Waweru'), registeredAt: new Date(Date.now() - 86400000 * 7).toISOString() },
  { id: 'std_126', studentCode: 'STU-2026-026', fullName: 'Leshan Ole Ntimama', email: 'leshan.ntimama@usiu.ac.ke', department: 'Information Technology', grade: 'Year 1 (Freshman)', gender: 'Male', phone: '+254 778 300 200', dateOfBirth: '2006-08-28', avatar: generateInitialsAvatar('Leshan Ole Ntimama'), registeredAt: new Date(Date.now() - 86400000 * 6).toISOString() },
  { id: 'std_127', studentCode: 'STU-2026-027', fullName: 'Chepkirui Langat', email: 'chepkirui.langat@usiu.ac.ke', department: 'Information Technology', grade: 'Year 1 (Freshman)', gender: 'Female', phone: '+254 789 200 100', dateOfBirth: '2006-11-15', avatar: generateInitialsAvatar('Chepkirui Langat'), registeredAt: new Date(Date.now() - 86400000 * 5).toISOString() }
];

async function ensureDbExists() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    // Force write clean expanded student dataset to JSON file
    await fs.writeFile(DB_FILE, JSON.stringify(INITIAL_STUDENTS, null, 2), 'utf-8');
    try {
      await fs.access(ATTENDANCE_FILE);
    } catch {
      await fs.writeFile(ATTENDANCE_FILE, JSON.stringify({}, null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('Failed to initialize database files:', err);
  }
}

async function readStudents() {
  await ensureDbExists();
  try {
    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading students file:', err);
    return [];
  }
}

async function writeStudents(students) {
  await ensureDbExists();
  await fs.writeFile(DB_FILE, JSON.stringify(students, null, 2), 'utf-8');
}

export async function getAllStudents() {
  const students = await readStudents();
  return students.sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));
}

export async function getStudentById(id) {
  const students = await readStudents();
  return students.find(s => s.id === id) || null;
}

export async function getStudentByCode(studentCode) {
  const students = await readStudents();
  return students.find(s => s.studentCode.toLowerCase() === studentCode.toLowerCase()) || null;
}

export async function createStudent(studentData) {
  const students = await readStudents();

  // Validate duplicate Student Code
  const existingCode = students.find(s => s.studentCode.toLowerCase() === studentData.studentCode.trim().toLowerCase());
  if (existingCode) {
    const error = new Error(`Student ID "${studentData.studentCode}" is already registered.`);
    error.status = 400;
    throw error;
  }

  // Validate duplicate Email
  const existingEmail = students.find(s => s.email.toLowerCase() === studentData.email.trim().toLowerCase());
  if (existingEmail) {
    const error = new Error(`Email address "${studentData.email}" is already registered.`);
    error.status = 400;
    throw error;
  }

  const fullName = studentData.fullName.trim();
  const avatar = generateInitialsAvatar(fullName);

  const newStudent = {
    id: `std_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    studentCode: studentData.studentCode.trim().toUpperCase(),
    fullName: fullName,
    email: studentData.email.trim().toLowerCase(),
    department: studentData.department.trim(),
    grade: studentData.grade.trim(),
    gender: studentData.gender || 'Not Specified',
    phone: studentData.phone ? studentData.phone.trim() : '',
    dateOfBirth: studentData.dateOfBirth || '',
    avatar: avatar,
    registeredAt: new Date().toISOString()
  };

  students.push(newStudent);
  await writeStudents(students);
  return newStudent;
}

export async function deleteStudent(id) {
  let students = await readStudents();
  const index = students.findIndex(s => s.id === id);
  if (index === -1) {
    return false;
  }
  const deleted = students.splice(index, 1)[0];
  await writeStudents(students);
  return deleted;
}

// Attendance Functions
async function readAttendance() {
  await ensureDbExists();
  try {
    const data = await fs.readFile(ATTENDANCE_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading attendance file:', err);
    return {};
  }
}

async function writeAttendance(attendanceData) {
  await ensureDbExists();
  await fs.writeFile(ATTENDANCE_FILE, JSON.stringify(attendanceData, null, 2), 'utf-8');
}

export async function getAttendanceByDate(date) {
  const store = await readAttendance();
  return store[date] || [];
}

export async function saveAttendance(date, records) {
  const store = await readAttendance();
  
  const existingForDate = store[date] || [];
  const updatedMap = new Map(existingForDate.map(r => [r.studentId, r]));

  records.forEach(rec => {
    updatedMap.set(rec.studentId, {
      studentId: rec.studentId,
      department: rec.department,
      status: rec.status,
      updatedAt: new Date().toISOString()
    });
  });

  store[date] = Array.from(updatedMap.values());
  await writeAttendance(store);
  return store[date];
}

export async function getStats() {
  const students = await readStudents();
  const departments = new Set(students.map(s => s.department)).size;
  return {
    totalStudents: students.length,
    totalDepartments: departments,
    lastRegistered: students.length > 0 ? students[0].fullName : 'None'
  };
}

export async function getAttendanceReportSummary() {
  const students = await readStudents();
  const store = await readAttendance();
  
  const dates = Object.keys(store);
  let totalPresent = 0;
  let totalAbsent = 0;
  let totalLate = 0;
  let totalExcused = 0;

  // Student stats map
  const studentMap = {};
  students.forEach(s => {
    studentMap[s.id] = {
      ...s,
      totalClasses: 0,
      presentCount: 0,
      absentCount: 0,
      lateCount: 0,
      excusedCount: 0,
      attendanceRate: 100
    };
  });

  // Department stats map
  const deptMap = {};

  dates.forEach(date => {
    const dayRecords = store[date] || [];
    dayRecords.forEach(r => {
      if (r.status === 'Present') totalPresent++;
      else if (r.status === 'Absent') totalAbsent++;
      else if (r.status === 'Late') totalLate++;
      else if (r.status === 'Excused') totalExcused++;

      if (studentMap[r.studentId]) {
        const st = studentMap[r.studentId];
        st.totalClasses++;
        if (r.status === 'Present') st.presentCount++;
        else if (r.status === 'Absent') st.absentCount++;
        else if (r.status === 'Late') st.lateCount++;
        else if (r.status === 'Excused') st.excusedCount++;
      }

      const dept = r.department || (studentMap[r.studentId] ? studentMap[r.studentId].department : 'General');
      if (!deptMap[dept]) {
        deptMap[dept] = { department: dept, totalClasses: 0, presentCount: 0, absentCount: 0, lateCount: 0, excusedCount: 0 };
      }
      deptMap[dept].totalClasses++;
      if (r.status === 'Present') deptMap[dept].presentCount++;
      else if (r.status === 'Absent') deptMap[dept].absentCount++;
      else if (r.status === 'Late') deptMap[dept].lateCount++;
      else if (r.status === 'Excused') deptMap[dept].excusedCount++;
    });
  });

  // Calculate per-student rates
  const studentReports = Object.values(studentMap).map(st => {
    const total = st.totalClasses || 1;
    const rate = Math.round(((st.presentCount + st.lateCount * 0.5 + st.excusedCount * 0.8) / total) * 100);
    let statusLabel = 'Excellent';
    if (rate < 75) statusLabel = 'Critical';
    else if (rate < 85) statusLabel = 'At Risk';
    else if (rate < 95) statusLabel = 'Good';

    return {
      ...st,
      attendanceRate: rate,
      statusLabel
    };
  });

  // Calculate departmental rates
  const departmentReports = Object.values(deptMap).map(d => {
    const total = d.totalClasses || 1;
    const rate = Math.round(((d.presentCount + d.lateCount * 0.5 + d.excusedCount * 0.8) / total) * 100);
    return {
      ...d,
      attendanceRate: rate
    };
  });

  const grandTotal = totalPresent + totalAbsent + totalLate + totalExcused;
  const overallRate = grandTotal > 0 ? Math.round(((totalPresent + totalLate * 0.5 + totalExcused * 0.8) / grandTotal) * 100) : 100;

  return {
    overallRate,
    totalSessions: dates.length,
    totalRecords: grandTotal,
    statusCounts: {
      present: totalPresent,
      absent: totalAbsent,
      late: totalLate,
      excused: totalExcused
    },
    departmentReports,
    studentReports
  };
}
