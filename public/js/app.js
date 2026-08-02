// Student Attendance System - Frontend App Logic

let allStudents = [];
let attendanceState = {}; // { studentId: 'Present' | 'Absent' | 'Late' | 'Excused' }
let deptPagination = {}; // { [groupKey]: currentPageNumber (1-indexed) }
let activeLevelFilter = 'ALL'; // 'ALL' or specific level string
const PAGE_SIZE = 5;

// DOM Elements
const tabRegister = document.getElementById('tab-register');
const tabAttendance = document.getElementById('tab-attendance');
const tabSearch = document.getElementById('tab-search');

const viewRegister = document.getElementById('view-register');
const viewAttendance = document.getElementById('view-attendance');
const viewSearch = document.getElementById('view-search');

const form = document.getElementById('registration-form');
const btnReset = document.getElementById('btn-reset-form');
const btnSubmit = document.getElementById('btn-submit');
const submitIcon = document.getElementById('submit-icon');
const submitText = document.getElementById('submit-text');
const studentsContainer = document.getElementById('students-container');
const filterInput = document.getElementById('filter-search');

const searchInput = document.getElementById('student-search-input');
const searchDepartment = document.getElementById('search-department');
const searchLevel = document.getElementById('search-level');
const searchResults = document.getElementById('search-results');

const studentCountBadge = document.getElementById('student-count-badge');
const statTotalStudents = document.getElementById('stat-total-students');
const statTotalDepts = document.getElementById('stat-total-depts');
const avatarPreviewImg = document.getElementById('avatar-preview-img');
const fullNameInput = document.getElementById('fullName');

const attendanceDateInput = document.getElementById('attendance-date');
const deptTablesContainer = document.getElementById('dept-tables-container');
const btnMarkAllPresentGlobal = document.getElementById('btn-mark-all-present-global');
const levelFilterContainer = document.getElementById('level-filter-container');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  initDatePicker();
  setupNavigationTabs();
  setupLevelFilterPills();
  updateAvatarPreview();
  fetchStudents();
  fetchStats();
  setupFormEventListeners();
  setupFilterEventListener();
  setupSearchEventListeners();
});

// Setup Navigation Tabs
function setupNavigationTabs() {
  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabAttendance.classList.remove('active');
    tabSearch.classList.remove('active');
      
    viewRegister.classList.remove('hidden');
    viewAttendance.classList.add('hidden');
    viewSearch.classList.add('hidden');
  });

    tabAttendance.addEventListener('click', () => {
    tabAttendance.classList.add('active');
    tabRegister.classList.remove('active');
    tabSearch.classList.remove('active');
        
    viewAttendance.classList.remove('hidden');
    viewRegister.classList.add('hidden');
    tabSearch.classList.remove('active');
    loadAttendanceView();
    });
    
    tabSearch.addEventListener('click', () => {
    tabSearch.classList.add('active');
    tabRegister.classList.remove('active');
    tabAttendance.classList.remove('active');
    viewSearch.classList.remove('hidden');
    viewRegister.classList.add('hidden');
    viewAttendance.classList.add('hidden');

    loadSearchView();

    });
}

// Setup Academic Level Filter Buttons
function setupLevelFilterPills() {
  if (!levelFilterContainer) return;
  const buttons = levelFilterContainer.querySelectorAll('.level-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeLevelFilter = btn.getAttribute('data-level');
      renderDepartmentTables();
      updateAttendanceStatsSummary();
    });
  });
}

// Date Picker Init
function initDatePicker() {
  const today = new Date().toISOString().split('T')[0];
  attendanceDateInput.value = today;
  attendanceDateInput.addEventListener('change', () => {
    loadAttendanceView();
  });
}

// Generate dynamic Initials SVG Data URI
function generateInitialsAvatar(name) {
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

function updateAvatarPreview() {
  const currentName = fullNameInput ? fullNameInput.value : '';
  avatarPreviewImg.src = generateInitialsAvatar(currentName);
}

// Fetch Students from REST API
async function fetchStudents() {
  try {
    const response = await fetch('/api/students');
    const result = await response.json();
    if (result.success) {
      allStudents = result.data;
      renderStudentsList(allStudents);
      updateStudentCount(allStudents.length);
    } else {
      showToast(result.error || 'Failed to fetch students.', 'error');
    }
  } catch (error) {
    console.error('Fetch error:', error);
    studentsContainer.innerHTML = `
      <div class="empty-state">
        <i class="ri-error-warning-line"></i>
        <p>Could not connect to backend server.</p>
      </div>
    `;
  }
}

// Fetch Stats from REST API
async function fetchStats() {
  try {
    const response = await fetch('/api/stats');
    const result = await response.json();
    if (result.success) {
      statTotalStudents.textContent = result.data.totalStudents;
      statTotalDepts.textContent = result.data.totalDepartments;
    }
  } catch (error) {
    console.error('Stats fetch error:', error);
  }
}

function renderStudentCards(container, students) {
    if (!students || students.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="ri-user-search-line"></i>
                <p>No students found.</p>
            </div>
        `;

        return;
    }
    container.innerHTML = "";
    students.forEach(student => {
        const formattedDate = new Date(student.registeredAt).toLocaleDateString(
            "en-US",
            {
                month: "short",
                day: "numeric",
                year: "numeric"
            }
        );

        const avatar =
            student.avatar ||
            generateInitialsAvatar(student.fullName);
        const card = document.createElement("div");
        card.className = "student-card-item";
        card.dataset.id = student.id;
        card.innerHTML = `
            <div class="student-info-flex">
                <img
                    class="student-avatar-thumb"
                    src="${avatar}"
                    alt="${escapeHtml(student.fullName)}">
                <div class="student-details">

                    <h4>
                        ${escapeHtml(student.fullName)}
                        <span class="student-code">
                            ${escapeHtml(student.studentCode)}
                        </span>
                    </h4>
                    <div class="student-meta">
                        <span class="student-tag">
                            ${escapeHtml(student.department)}
                        </span>
                        <span class="student-tag">
                            ${escapeHtml(student.grade)}
                        </span>
                        <span
                            style="color:var(--text-tertiary);font-size:.72rem;">
                            • Registered ${formattedDate}
                        </span>
                    </div>
                    <div
                        style="font-size:.76rem;color:var(--text-secondary);">
                        <i class="ri-mail-line"></i>
                        ${escapeHtml(student.email)}
                    </div>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}
// Render Registered Students List Cards
function renderStudentsList(students) {
    renderStudentCards(studentsContainer, students);

}

// Client-side Search / Filter
function setupFilterEventListener() {
  filterInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    const filtered = allStudents.filter(student => 
      student.fullName.toLowerCase().includes(query) ||
      student.studentCode.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query) ||
      student.department.toLowerCase().includes(query)
    );
    renderStudentsList(filtered);
    updateStudentCount(filtered.length);
  });
}

function setupSearchEventListeners() {

    if (!searchInput) return;
    searchInput.addEventListener("input", performSearch);
    searchDepartment.addEventListener("change", performSearch);
    searchLevel.addEventListener("change", performSearch);

}

function performSearch() {
    // Read values from the search controls
    const keyword = searchInput.value.toLowerCase().trim();
    const department = searchDepartment.value;
    const level = searchLevel.value;
    // Filter students
    const filtered = allStudents.filter(student => {
        const matchesKeyword =
            student.fullName.toLowerCase().includes(keyword) ||
            student.studentCode.toLowerCase().includes(keyword) ||
            student.email.toLowerCase().includes(keyword) ||
            student.department.toLowerCase().includes(keyword);
        const matchesDepartment =
            department === "" ||
            student.department === department;
        const matchesLevel =
            level === "" ||
            student.grade === level;
        return (
            matchesKeyword &&
            matchesDepartment &&
            matchesLevel
        );
    });
    // Update result count
    document.getElementById("search-count").textContent =
        `${filtered.length} student${filtered.length !== 1 ? "s" : ""} found`;
    // Display matching students
    renderSearchResults(filtered);
}

// Form Event Listeners & Validation
function setupFormEventListeners() {
  fullNameInput.addEventListener('input', () => {
    updateAvatarPreview();
    clearFieldError('fullName');
  });
  const fields = ['studentCode', 'email', 'department', 'grade'];
  fields.forEach(fieldId => {
    const input = document.getElementById(fieldId);
    input.addEventListener('input', () => clearFieldError(fieldId));
    input.addEventListener('change', () => clearFieldError(fieldId));
  });

  btnReset.addEventListener('click', () => {
    form.reset();
    fields.concat(['fullName']).forEach(f => clearFieldError(f));
    updateAvatarPreview();
    showToast('Form fields cleared.', 'info');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showToast('Please fix the highlighted errors before submitting.', 'error');
      return;
    }

    const formData = {
      fullName: document.getElementById('fullName').value.trim(),
      studentCode: document.getElementById('studentCode').value.trim(),
      email: document.getElementById('email').value.trim(),
      department: document.getElementById('department').value,
      grade: document.getElementById('grade').value,
      gender: document.getElementById('gender').value,
      phone: document.getElementById('phone').value.trim(),
      dateOfBirth: document.getElementById('dateOfBirth').value
    };

    setSubmitLoading(true);

    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        showToast(`🎉 Student ${result.data.fullName} registered successfully!`, 'success');
        form.reset();
        updateAvatarPreview();
        fetchStudents();
        fetchStats();
      } else {
        showToast(result.error || 'Registration failed.', 'error');
        if (result.error && result.error.includes('Student ID')) {
          setFieldError('studentCode', result.error);
        } else if (result.error && result.error.includes('Email')) {
          setFieldError('email', result.error);
        }
      }
    } catch (error) {
      console.error('Submit error:', error);
      showToast('Network error while registering student.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  });
}

function validateForm() {
  let isValid = true;

  const fullName = document.getElementById('fullName').value.trim();
  if (!fullName || fullName.length < 2) {
    setFieldError('fullName', 'Full Name is required (minimum 2 characters).');
    isValid = false;
  }

  const studentCode = document.getElementById('studentCode').value.trim();
  if (!studentCode) {
    setFieldError('studentCode', 'Student ID is required.');
    isValid = false;
  }

  const email = document.getElementById('email').value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    setFieldError('email', 'Valid email address is required.');
    isValid = false;
  } else if (!email.toLowerCase().endsWith('@usiu.ac.ke')) {
    setFieldError('email', 'Email address must end with @usiu.ac.ke');
    isValid = false;
  }

  const department = document.getElementById('department').value;
  if (!department) {
    setFieldError('department', 'Please select a department.');
    isValid = false;
  }

  const grade = document.getElementById('grade').value;
  if (!grade) {
    setFieldError('grade', 'Please select an academic level.');
    isValid = false;
  }

  return isValid;
}

function setFieldError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const errorEl = document.getElementById(`error-${fieldId}`);
  if (input) input.classList.add('is-invalid');
  if (errorEl) errorEl.textContent = message;
}

function clearFieldError(fieldId) {
  const input = document.getElementById(fieldId);
  const errorEl = document.getElementById(`error-${fieldId}`);
  if (input) input.classList.remove('is-invalid');
  if (errorEl) errorEl.textContent = '';
}
// Delete Student Handler
window.deleteStudentHandler = async function(id, name) {
  if (!confirm(`Are you sure you want to deregister student "${name}"?`)) {
    return;
  }

  try {
    const response = await fetch(`/api/students/${id}`, { method: 'DELETE' });
    const result = await response.json();
    if (result.success) {
      showToast(`Student "${name}" has been deregistered.`, 'info');
      fetchStudents();
      fetchStats();
    } else {
      showToast(result.error || 'Failed to delete student record.', 'error');
    }
  } catch (error) {
    console.error('Delete error:', error);
    showToast('Network error while deleting student record.', 'error');
  }
};

// ==========================================================================
// MARK ATTENDANCE LOGIC (SEPARATED BY ACADEMIC YEAR LEVEL & DEPT)
// ==========================================================================

async function loadAttendanceView() {
  const date = attendanceDateInput.value;
  deptTablesContainer.innerHTML = `
    <div class="loading-state">
      <div class="spinner"></div>
      <p>Loading attendance data for ${date}...</p>
    </div>
  `;

  try {
    const stdRes = await fetch('/api/students');
    const stdData = await stdRes.json();
    allStudents = stdData.success ? stdData.data : [];

    const attRes = await fetch(`/api/attendance?date=${date}`);
    const attData = await attRes.json();
    const existingRecords = attData.success ? attData.data : [];

    attendanceState = {};
    existingRecords.forEach(r => {
      attendanceState[r.studentId] = r.status;
    });

    allStudents.forEach(s => {
      if (!attendanceState[s.id]) {
        attendanceState[s.id] = 'Present';
      }
    });

    renderDepartmentTables();
    updateAttendanceStatsSummary();

  } catch (error) {
    console.error('Error loading attendance view:', error);
    deptTablesContainer.innerHTML = `
      <div class="empty-state">
        <i class="ri-error-warning-line"></i>
        <p>Failed to load attendance records.</p>
      </div>
    `;
  }
}

function loadSearchView() {
    document.getElementById("search-results").innerHTML = `
        <div class="loading-state">
            <div class="spinner"></div>
            <p>Loading students...</p>
        </div>
    `;
    renderSearchResults(allStudents);
}
// Render class roster tables strictly separated by [Department] + [Academic Level]
function renderDepartmentTables() {
  if (!allStudents || allStudents.length === 0) {
    deptTablesContainer.innerHTML = `
      <div class="empty-state">
        <i class="ri-team-line"></i>
        <p>No registered students available to mark attendance.</p>
      </div>
    `;
    return;
  }

  // 1. Filter by active Academic Level selection
  let filtered = allStudents;
  if (activeLevelFilter !== 'ALL') {
    filtered = allStudents.filter(s => s.grade === activeLevelFilter);
  }

  if (filtered.length === 0) {
    deptTablesContainer.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <i class="ri-filter-off-line"></i>
        <p>No students found for level: <strong>${escapeHtml(activeLevelFilter)}</strong>.</p>
      </div>
    `;
    return;
  }

  // 2. Group strictly by Department AND Academic Level so students in different years are NEVER mixed
  const groups = {};
  filtered.forEach(student => {
    const dept = student.department || 'General';
    const level = student.grade || 'Year 1';
    const key = `${dept} || ${level}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(student);
  });

  deptTablesContainer.innerHTML = '';

  // Render a compact class roster card for each Department + Level combo
  Object.keys(groups).forEach(key => {
    const [deptName, levelName] = key.split(' || ');
    const groupStudents = groups[key];

    if (!deptPagination[key]) {
      deptPagination[key] = 1;
    }

    const totalPages = Math.ceil(groupStudents.length / PAGE_SIZE);
    let currentPage = deptPagination[key];
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;
    deptPagination[key] = currentPage;

    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const paginatedStudents = groupStudents.slice(startIndex, startIndex + PAGE_SIZE);

    const card = document.createElement('div');
    card.className = 'dept-card';
    card.id = `class-card-${encodeURIComponent(key)}`;

    card.innerHTML = `
      <div class="dept-card-header">
        <div class="dept-title-box">
          <i class="ri-building-4-line icon-gradient"></i>
          <div>
            <h4>${escapeHtml(deptName)}</h4>
            <span class="student-tag" style="background: var(--primary-light); color: var(--primary); font-weight:700;">${escapeHtml(levelName)}</span>
          </div>
        </div>
        <div class="dept-card-actions">
          <button type="button" class="btn btn-secondary btn-sm" onclick="markAllPresentForGroup('${escapeJs(key)}')">
            <i class="ri-check-double-line"></i> Mark Class Present
          </button>
          <button type="button" class="btn btn-primary btn-sm" onclick="saveGroupAttendance('${escapeJs(key)}')">
            <i class="ri-save-line"></i> Save Roster
          </button>
        </div>
      </div>

      <!-- Compact Table (Max 5 per page) -->
      <div class="compact-table-wrapper">
        <table class="compact-table">
          <thead>
            <tr>
              <th>Student Roster</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${paginatedStudents.map(student => {
              const currentStatus = attendanceState[student.id] || 'Present';
              const avatarUrl = student.avatar || generateInitialsAvatar(student.fullName);

              return `
                <tr id="row-std-${student.id}">
                  <td>
                    <div class="table-student-flex">
                      <img class="table-student-avatar" src="${avatarUrl}" alt="${escapeHtml(student.fullName)}">
                      <div>
                        <div class="table-student-name">${escapeHtml(student.fullName)}</div>
                        <div class="table-student-code">${escapeHtml(student.studentCode)}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div class="status-pill-group">
                      <label class="status-option">
                        <input type="radio" name="status-${student.id}" value="Present" ${currentStatus === 'Present' ? 'checked' : ''} onchange="updateStudentStatus('${student.id}', 'Present')">
                        <span class="status-btn opt-present">Present</span>
                      </label>
                      <label class="status-option">
                        <input type="radio" name="status-${student.id}" value="Absent" ${currentStatus === 'Absent' ? 'checked' : ''} onchange="updateStudentStatus('${student.id}', 'Absent')">
                        <span class="status-btn opt-absent">Absent</span>
                      </label>
                      <label class="status-option">
                        <input type="radio" name="status-${student.id}" value="Late" ${currentStatus === 'Late' ? 'checked' : ''} onchange="updateStudentStatus('${student.id}', 'Late')">
                        <span class="status-btn opt-late">Late</span>
                      </label>
                      <label class="status-option">
                        <input type="radio" name="status-${student.id}" value="Excused" ${currentStatus === 'Excused' ? 'checked' : ''} onchange="updateStudentStatus('${student.id}', 'Excused')">
                        <span class="status-btn opt-excused">Excused</span>
                      </label>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      <!-- Card Footer & Pagination (Max 5 per page) -->
      <div class="dept-card-footer">
        <div class="table-pagination-bar">
          <button type="button" class="btn-page" ${currentPage <= 1 ? 'disabled' : ''} onclick="changeGroupPage('${escapeJs(key)}', ${currentPage - 1})">
            <i class="ri-arrow-left-s-line"></i> Prev
          </button>
          <span class="page-indicator">Page ${currentPage} of ${totalPages}</span>
          <button type="button" class="btn-page" ${currentPage >= totalPages ? 'disabled' : ''} onclick="changeGroupPage('${escapeJs(key)}', ${currentPage + 1})">
            Next <i class="ri-arrow-right-s-line"></i>
          </button>
        </div>
        <span style="font-size: 0.75rem; color: var(--text-tertiary);">Showing ${paginatedStudents.length} of ${groupStudents.length}</span>
      </div>
    `;

    deptTablesContainer.appendChild(card);
  });
}

// Change Group Page
window.changeGroupPage = function(key, newPage) {
  deptPagination[key] = newPage;
  renderDepartmentTables();
};

// Update individual student status
window.updateStudentStatus = function(studentId, status) {
  attendanceState[studentId] = status;
  updateAttendanceStatsSummary();
};

// Mark all students in a class group as Present
window.markAllPresentForGroup = function(key) {
  const [deptName, levelName] = key.split(' || ');
  const groupStudents = allStudents.filter(s => (s.department || 'General') === deptName && (s.grade || 'Year 1') === levelName);
  groupStudents.forEach(s => {
    attendanceState[s.id] = 'Present';
  });
  renderDepartmentTables();
  updateAttendanceStatsSummary();
  showToast(`Marked ${deptName} (${levelName}) as Present.`, 'info');
};

// Global Mark All Present
btnMarkAllPresentGlobal.addEventListener('click', () => {
  let targetStudents = allStudents;
  if (activeLevelFilter !== 'ALL') {
    targetStudents = allStudents.filter(s => s.grade === activeLevelFilter);
  }
  targetStudents.forEach(s => {
    attendanceState[s.id] = 'Present';
  });
  renderDepartmentTables();
  updateAttendanceStatsSummary();
  showToast('Marked selected class rosters as Present.', 'success');
});

// Update live attendance summary pill counts
function updateAttendanceStatsSummary() {
  let targetStudents = allStudents;
  if (activeLevelFilter !== 'ALL') {
    targetStudents = allStudents.filter(s => s.grade === activeLevelFilter);
  }

  let present = 0, absent = 0, late = 0, excused = 0;
  targetStudents.forEach(s => {
    const st = attendanceState[s.id] || 'Present';
    if (st === 'Present') present++;
    else if (st === 'Absent') absent++;
    else if (st === 'Late') late++;
    else if (st === 'Excused') excused++;
  });

  document.getElementById('count-present').textContent = present;
  document.getElementById('count-absent').textContent = absent;
  document.getElementById('count-late').textContent = late;
  document.getElementById('count-excused').textContent = excused;
}

// Save Attendance Records for a specific Class Roster
window.saveGroupAttendance = async function(key) {
  const date = attendanceDateInput.value;
  const [deptName, levelName] = key.split(' || ');
  const groupStudents = allStudents.filter(s => (s.department || 'General') === deptName && (s.grade || 'Year 1') === levelName);

  const records = groupStudents.map(s => ({
    studentId: s.id,
    department: deptName,
    status: attendanceState[s.id] || 'Present'
  }));

  try {
    const response = await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, records })
    });

    const result = await response.json();
    if (result.success) {
      showToast(`💾 Attendance saved for ${deptName} (${levelName})!`, 'success');
    } else {
      showToast(result.error || 'Failed to save attendance.', 'error');
    }
  } catch (error) {
    console.error('Save error:', error);
    showToast('Network error while saving attendance.', 'error');
  }
};

// UI Helpers
function setSubmitLoading(isLoading) {
  if (isLoading) {
    btnSubmit.disabled = true;
    submitIcon.className = 'ri-loader-4-line spin';
    submitText.textContent = 'Registering...';
  } else {
    btnSubmit.disabled = false;
    submitIcon.className = 'ri-user-add-line';
    submitText.textContent = 'Register Student';
  }
}

function updateStudentCount(count) {
  studentCountBadge.textContent = `${count} ${count === 1 ? 'Student' : 'Students'}`;
}

function performSearch() {

    let results = [...allStudents];
    const keyword = searchInput.value.toLowerCase().trim();
    const department = searchDepartment.value;
    const level = searchLevel.value;

    if (keyword) {
        results = results.filter(student =>
            student.fullName.toLowerCase().includes(keyword) ||
            student.studentCode.toLowerCase().includes(keyword) ||
            student.email.toLowerCase().includes(keyword)
        );
    }
    if (department) {

        results = results.filter(student =>
            student.department === department
        );
    }
    if (level) {
        results = results.filter(student =>
            student.grade === level
        );
    }
    renderSearchResults(results);
}

function renderSearchResults(students) {
    // No students found
    if (students.length === 0) {
        searchResults.innerHTML = `
            <div class="empty-state">
                <i class="ri-user-search-line"></i>
                <h3>No students found</h3>
                <p>Try a different name, student ID, department or academic level.</p>
            </div>
        `;
        return;
    }
    // Build student cards
    searchResults.innerHTML = students.map(student => {

        const avatar = student.avatar || generateInitialsAvatar(student.fullName);

        const registeredDate = new Date(student.registeredAt).toLocaleDateString(
            "en-US",
            {
                month: "short",
                day: "numeric",
                year: "numeric"
            }
        );
        return `
            <div class="student-card-item">
                <div class="student-info-flex">
                    <img
                        class="student-avatar-thumb"
                        src="${avatar}"
                        alt="${escapeHtml(student.fullName)}">

                    <div class="student-details">

                        <h4>
                            ${escapeHtml(student.fullName)}
                            <span class="student-code">
                                ${escapeHtml(student.studentCode)}
                            </span>
                        </h4>
                        <div class="student-meta">
                            <span class="student-tag">
                                ${escapeHtml(student.department)}
                            </span>
                            <span class="student-tag">
                                ${escapeHtml(student.grade)}
                            </span>
                            <span style="color: var(--text-tertiary); font-size:0.75rem;">
                                Registered ${registeredDate}
                            </span>
                        </div>
                        <div style="margin-top:6px; color:var(--text-secondary);">
                            <i class="ri-mail-line"></i>
                            ${escapeHtml(student.email)}
                        </div>
                        ${
                            student.phone
                            ? `
                            <div style="margin-top:4px; color:var(--text-secondary);">
                                <i class="ri-phone-line"></i>
                                ${escapeHtml(student.phone)}
                            </div>
                            `
                            : ""
                        }
                    </div>
                </div>
            </div>
        `;
    }).join("");
}
/*
function renderSearchResults(students) {

    const container = document.getElementById("search-results");

    // No students found
    if (!students || students.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <i class="ri-user-search-line"></i>
                <p>No students found.</p>
            </div>
        `;
        return;
    }
    container.innerHTML = "";
    students.forEach(student => {
        const avatar =
            student.avatar ||
            generateInitialsAvatar(student.fullName);
        const card = document.createElement("div");
        card.className = "student-card-item";
        card.innerHTML = `
            <div class="student-info-flex">
                <img
                    class="student-avatar-thumb"
                    src="${avatar}"
                    alt="${escapeHtml(student.fullName)}">
                <div class="student-details">
                    <h4>
                        ${escapeHtml(student.fullName)}
                    </h4>
                    <div class="student-meta">
                        <span class="student-tag">
                            ${escapeHtml(student.department)}
                        </span>
                        <span class="student-tag">
                            ${escapeHtml(student.grade)}
                        </span>
                    </div>
                    <div style="font-size:.8rem;">
                        ${escapeHtml(student.studentCode)}
                        •
                        ${escapeHtml(student.email)}
                    </div>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}*/
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const iconClass = type === 'success' ? 'ri-checkbox-circle-fill' : type === 'error' ? 'ri-error-warning-fill' : 'ri-information-fill';

  toast.innerHTML = `
    <i class="${iconClass}"></i>
    <span>${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease-out';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}
function renderSearchResults(students) {
    const container = document.getElementById("search-results");
    container.innerHTML = `
        <div class="empty-state">
            <i class="ri-search-line"></i>
            <h3>${students.length} students found</h3>
            <p>The Search Students module is ready.</p>
        </div>
    `;

}
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, match => {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return map[match];
  });
}

function escapeJs(str) {
  if (!str) return '';
  return str.replace(/'/g, "\\'");
}
