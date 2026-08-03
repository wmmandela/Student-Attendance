import assert from 'assert';
import * as db from './db.js';

async function runTests() {
  console.log('🧪 Running Automated Test Suite...');

  // Test 1: Fetch initial students
  const students = await db.getAllStudents();
  assert(Array.isArray(students), 'getAllStudents should return an array');
  assert(students.length > 0, 'Initial student roster should not be empty');
  console.log(`✅ Test 1 Passed: Retrieved ${students.length} students.`);

  // Test 2: Create a test student
  const testCode = `TEST-${Date.now()}`;
  const newStudent = await db.createStudent({
    fullName: 'Test Student',
    studentCode: testCode,
    email: `test.${Date.now()}@usiu.ac.ke`,
    department: 'Computer Science',
    grade: 'Year 1 (Freshman)',
    gender: 'Male',
    phone: '+254 700 000 000'
  });

  assert(newStudent.id, 'Created student should have a valid ID');
  assert.strictEqual(newStudent.studentCode, testCode.toUpperCase(), 'Student code should match input');
  console.log('✅ Test 2 Passed: Created new student record successfully.');

  // Test 3: Save Attendance Record
  const today = new Date().toISOString().split('T')[0];
  const attendanceRecords = [
    { studentId: newStudent.id, department: 'Computer Science', status: 'Present' }
  ];
  const savedAttendance = await db.saveAttendance(today, attendanceRecords);
  assert(Array.isArray(savedAttendance), 'saveAttendance should return array of records');
  console.log('✅ Test 3 Passed: Saved attendance record successfully.');

  // Test 4: Fetch Attendance Record
  const fetchedAttendance = await db.getAttendanceByDate(today);
  const foundRecord = fetchedAttendance.find(r => r.studentId === newStudent.id);
  assert(foundRecord, 'Fetched attendance should contain created record');
  assert.strictEqual(foundRecord.status, 'Present', 'Attendance status should be Present');
  console.log('✅ Test 4 Passed: Fetched attendance record successfully.');

  // Test 5: Generate Attendance Report Summary
  const report = await db.getAttendanceReportSummary();
  assert(report.overallRate >= 0, 'Report overallRate should be a valid percentage');
  assert(Array.isArray(report.studentReports), 'Report studentReports should be an array');
  assert(Array.isArray(report.departmentReports), 'Report departmentReports should be an array');
  console.log(`✅ Test 5 Passed: Generated attendance report summary (${report.overallRate}% overall rate).`);

  // Clean up test student
  await db.deleteStudent(newStudent.id);
  console.log('✅ Cleanup Passed: Removed test student record.');

  console.log('🎉 All 5 Automated Tests Passed Successfully!');
}

runTests().catch(err => {
  console.error('❌ Test Execution Failed:', err);
  process.exit(1);
});
