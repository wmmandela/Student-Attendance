// Student Attendance System - Frontend App Logic

let allStudents = [];

// DOM Elements
const form = document.getElementById('registration-form');
const btnReset = document.getElementById('btn-reset-form');
const btnSubmit = document.getElementById('btn-submit');
const submitIcon = document.getElementById('submit-icon');
const submitText = document.getElementById('submit-text');
const studentsContainer = document.getElementById('students-container');
const filterInput = document.getElementById('filter-search');
const studentCountBadge = document.getElementById('student-count-badge');
const statTotalStudents = document.getElementById('stat-total-students');
const statTotalDepts = document.getElementById('stat-total-depts');
const avatarPreviewImg = document.getElementById('avatar-preview-img');
const fullNameInput = document.getElementById('fullName');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  updateAvatarPreview();
  fetchStudents();
  fetchStats();
  setupFormEventListeners();
  setupFilterEventListener();
});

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

  // Hash color calculation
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

// Render Students List Cards
function renderStudentsList(students) {
  if (!students || students.length === 0) {
    studentsContainer.innerHTML = `
      <div class="empty-state">
        <i class="ri-user-search-line"></i>
        <p>No registered students found.</p>
        <small style="color: var(--text-tertiary);">Register a new student using the form on the left.</small>
      </div>
    `;
    return;
  }

  studentsContainer.innerHTML = '';
  students.forEach(student => {
    const card = document.createElement('div');
    card.className = 'student-card-item';
    card.dataset.id = student.id;

    const formattedDate = new Date(student.registeredAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    const avatarUrl = student.avatar || generateInitialsAvatar(student.fullName);

    card.innerHTML = `
      <div class="student-info-flex">
        <img class="student-avatar-thumb" src="${avatarUrl}" alt="${escapeHtml(student.fullName)}">
        <div class="student-details">
          <h4>${escapeHtml(student.fullName)} <span class="student-code">${escapeHtml(student.studentCode)}</span></h4>
          <div class="student-meta">
            <span class="student-tag">${escapeHtml(student.department)}</span>
            <span class="student-tag">${escapeHtml(student.grade)}</span>
            <span style="color: var(--text-tertiary); font-size: 0.72rem;">• Registered ${formattedDate}</span>
          </div>
          <div style="font-size: 0.76rem; color: var(--text-secondary); margin-top: 2px;">
            <i class="ri-mail-line" style="vertical-align: middle;"></i> ${escapeHtml(student.email)}
            ${student.phone ? ` • <i class="ri-phone-line" style="vertical-align: middle;"></i> ${escapeHtml(student.phone)}` : ''}
          </div>
        </div>
      </div>
      <button type="button" class="btn-delete-student" title="Deregister Student" onclick="deleteStudentHandler('${student.id}', '${escapeJs(student.fullName)}')">
        <i class="ri-delete-bin-line"></i>
      </button>
    `;
    studentsContainer.appendChild(card);
  });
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

// Form Event Listeners & Validation
function setupFormEventListeners() {
  // Live initials avatar update when Full Name changes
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

  // Reset button
  btnReset.addEventListener('click', () => {
    form.reset();
    fields.concat(['fullName']).forEach(f => clearFieldError(f));
    updateAvatarPreview();
    showToast('Form fields cleared.', 'info');
  });

  // Submit Handler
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

// Client Validation Logic
function validateForm() {
  let isValid = true;

  const fullName = document.getElementById('fullName').value.trim();
  if (!fullName || fullName.length < 2) {
    setFieldError('fullName', 'Full Name is required (minimum 2 characters).');
    isValid = false;
  }

  const studentCode = document.getElementById('studentCode').value.trim();
  if (!studentCode) {
    setFieldError('studentCode', 'Student ID / Roll No is required.');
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
    setFieldError('grade', 'Please select an academic year.');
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
