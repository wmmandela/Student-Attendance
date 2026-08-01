import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'students.json');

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

  // Consistent color palette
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
  {
    id: 'std_101',
    studentCode: 'STU-2026-001',
    fullName: 'Wanjiku Kamau',
    email: 'wanjiku.kamau@usiu.ac.ke',
    department: 'Computer Science',
    grade: 'Year 3 (Junior)',
    gender: 'Female',
    phone: '+254 712 345 678',
    dateOfBirth: '2004-05-14',
    avatar: generateInitialsAvatar('Wanjiku Kamau'),
    registeredAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'std_102',
    studentCode: 'STU-2026-002',
    fullName: 'Kipchoge Keino',
    email: 'kipchoge.keino@usiu.ac.ke',
    department: 'Software Engineering',
    grade: 'Year 2 (Sophomore)',
    gender: 'Male',
    phone: '+254 722 987 654',
    dateOfBirth: '2005-09-21',
    avatar: generateInitialsAvatar('Kipchoge Keino'),
    registeredAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'std_103',
    studentCode: 'STU-2026-003',
    fullName: 'Achieng Odhiambo',
    email: 'achieng.odhiambo@usiu.ac.ke',
    department: 'Data Science',
    grade: 'Year 4 (Senior)',
    gender: 'Female',
    phone: '+254 733 456 789',
    dateOfBirth: '2003-11-08',
    avatar: generateInitialsAvatar('Achieng Odhiambo'),
    registeredAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: 'std_104',
    studentCode: 'STU-2026-004',
    fullName: 'Mwangi Njoroge',
    email: 'mwangi.njoroge@usiu.ac.ke',
    department: 'Information Technology',
    grade: 'Year 1 (Freshman)',
    gender: 'Male',
    phone: '+254 701 234 567',
    dateOfBirth: '2006-03-17',
    avatar: generateInitialsAvatar('Mwangi Njoroge'),
    registeredAt: new Date().toISOString()
  }
];

async function ensureDbExists() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(INITIAL_STUDENTS, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to initialize database file:', err);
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

export async function getStats() {
  const students = await readStudents();
  const departments = new Set(students.map(s => s.department)).size;
  return {
    totalStudents: students.length,
    totalDepartments: departments,
    lastRegistered: students.length > 0 ? students[0].fullName : 'None'
  };
}
