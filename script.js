
// ========================================
// CAREERCONNECT - MAIN JAVASCRIPT
// ========================================

// STORAGE
const STORAGE_KEYS = {
  jobs: "careerconnect_jobs",
  applications: "careerconnect_applications",
  saved: "careerconnect_saved",
  users: "careerconnect_users"
};

function loadData(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch (error) {
    console.error("Could not load saved data:", error);
    return fallback;
  }
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// SAMPLE DATA
const sampleJobs = [
  {
    id: 1,
    title: "Software Engineer",
    company: "Tech Solutions Ltd",
    location: "Kampala",
    category: "Technology",
    type: "Full-time",
    salary: "UGX 2,000,000",
    description: "Develop, test and maintain software applications. Applicants should have knowledge of programming, databases and problem-solving.",
    status: "Approved",
    employerEmail: "tech@example.com"
  },
  {
    id: 2,
    title: "Marketing Specialist",
    company: "Bright Media",
    location: "Entebbe",
    category: "Marketing",
    type: "Full-time",
    salary: "UGX 1,500,000",
    description: "Plan and implement marketing campaigns, manage social media platforms and support business growth.",
    status: "Approved",
    employerEmail: "bright@example.com"
  },
  {
    id: 3,
    title: "Financial Analyst",
    company: "Finance Group",
    location: "Kampala",
    category: "Finance",
    type: "Full-time",
    salary: "Negotiable",
    description: "Prepare financial reports, analyse financial information and support organisational budgeting.",
    status: "Approved",
    employerEmail: "finance@example.com"
  },
  {
    id: 4,
    title: "Frontend Developer",
    company: "Digital Creatives",
    location: "Remote",
    category: "Technology",
    type: "Remote",
    salary: "UGX 1,800,000",
    description: "Build responsive websites using HTML, CSS and JavaScript. Knowledge of modern frontend development is an advantage.",
    status: "Approved",
    employerEmail: "digital@example.com"
  },
  {
    id: 5,
    title: "Teaching Assistant",
    company: "Learning Centre",
    location: "Mbarara",
    category: "Education",
    type: "Part-time",
    salary: "Negotiable",
    description: "Assist teachers with classroom activities, student support and learning materials.",
    status: "Approved",
    employerEmail: "learning@example.com"
  }
];

let jobs = loadData(STORAGE_KEYS.jobs, sampleJobs);
let applications = loadData(STORAGE_KEYS.applications, []);
let savedJobs = loadData(STORAGE_KEYS.saved, []);
let users = loadData(STORAGE_KEYS.users, [
  {
    id: 1,
    name: "Demo Job Seeker",
    email: "seeker@example.com",
    role: "Job Seeker"
  },
  {
    id: 2,
    name: "Demo Employer",
    email: "employer@example.com",
    role: "Employer"
  },
  {
    id: 3,
    name: "Platform Administrator",
    email: "admin@example.com",
    role: "Administrator"
  }
]);

// CURRENT DEMO USER
let currentRole = "seeker";

const currentUsers = {
  seeker: {
    name: "Demo Job Seeker",
    email: "seeker@example.com"
  },
  employer: {
    name: "Demo Employer",
    email: "employer@example.com"
  },
  admin: {
    name: "Platform Administrator",
    email: "admin@example.com"
  }
};

// ELEMENTS
const jobList = document.getElementById("jobList");
const roleSelect = document.getElementById("roleSelect");
const jobModal = document.getElementById("jobModal");
const applicationModal = document.getElementById("applicationModal");

function createId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function persistAll() {
  saveData(STORAGE_KEYS.jobs, jobs);
  saveData(STORAGE_KEYS.applications, applications);
  saveData(STORAGE_KEYS.saved, savedJobs);
  saveData(STORAGE_KEYS.users, users);
}

function formatDate(date) {
  return new Date(date).toLocaleDateString();
}

// ========================================
// JOB DISPLAY AND SEARCH
// ========================================

function renderJobs() {
  const keyword = document.getElementById("searchBox").value
    .trim().toLowerCase();

  const location = document.getElementById("locationFilter").value
    .trim().toLowerCase();

  const category = document.getElementById("categoryFilter").value;
  const type = document.getElementById("typeFilter").value;

  const filteredJobs = jobs.filter(job => {
    const matchesKeyword =
      job.title.toLowerCase().includes(keyword) ||
      job.company.toLowerCase().includes(keyword) ||
      job.description.toLowerCase().includes(keyword);

    const matchesLocation =
      job.location.toLowerCase().includes(location);

    const matchesCategory =
      !category || job.category === category;

    const matchesType =
      !type || job.type === type;

    return job.status === "Approved" &&
      matchesKeyword &&
      matchesLocation &&
      matchesCategory &&
      matchesType;
  });

  if (filteredJobs.length === 0) {
    jobList.innerHTML =
      '<p class="empty-message">No approved jobs match your search.</p>';
    return;
  }

  jobList.innerHTML = filteredJobs.map(job => {
    const isSaved = savedJobs.includes(job.id);

    return `
      <article class="job-card">
        <h3>${escapeHTML(job.title)}</h3>
        <p class="company">${escapeHTML(job.company)}</p>
        <p><strong>Location:</strong> ${escapeHTML(job.location)}</p>
        <p><strong>Category:</strong> ${escapeHTML(job.category)}</p>
        <p><strong>Job Type:</strong> ${escapeHTML(job.type)}</p>
        <p><strong>Salary:</strong> ${escapeHTML(job.salary || "Not specified")}</p>

        <div class="job-actions">
          <button class="btn primary-btn small-btn"
            data-action="details" data-id="${job.id}">
            View Details
          </button>

          <button class="btn secondary-btn small-btn"
            data-action="save" data-id="${job.id}">
            ${isSaved ? "Unsave" : "Save Job"}
          </button>
        </div>
      </article>
    `;
  }).join("");
}

document.getElementById("searchBtn").addEventListener("click", renderJobs);

["searchBox", "locationFilter", "categoryFilter", "typeFilter"]
  .forEach(id => {
    document.getElementById(id).addEventListener("input", renderJobs);
    document.getElementById(id).addEventListener("change", renderJobs);
  });

// ========================================
// JOB DETAILS
// ========================================

function showJobDetails(id) {
  const job = jobs.find(item => item.id === id);
  if (!job) return;

  document.getElementById("jobDetails").innerHTML = `
    <h2>${escapeHTML(job.title)}</h2>
    <p><strong>Company:</strong> ${escapeHTML(job.company)}</p>
    <p><strong>Location:</strong> ${escapeHTML(job.location)}</p>
    <p><strong>Category:</strong> ${escapeHTML(job.category)}</p>
    <p><strong>Job Type:</strong> ${escapeHTML(job.type)}</p>
    <p><strong>Salary:</strong> ${escapeHTML(job.salary || "Not specified")}</p>
    <p><strong>Description:</strong></p>
    <p>${escapeHTML(job.description)}</p>

    ${job.status === "Approved" && currentRole === "seeker"
      ? `<button class="btn primary-btn" data-action="apply" data-id="${job.id}">
          Apply Now
        </button>`
      : ""}
  `;

  jobModal.classList.remove("hidden");
}

document.getElementById("closeJobModal").addEventListener("click", () => {
  jobModal.classList.add("hidden");
});

// ========================================
// SAVE AND UNSAVE JOBS
// ========================================

function toggleSavedJob(id) {
  if (currentRole !== "seeker") {
    alert("Switch to Job Seeker to save jobs.");
    return;
  }

  if (savedJobs.includes(id)) {
    savedJobs = savedJobs.filter(jobId => jobId !== id);
  } else {
    savedJobs.push(id);
  }

  persistAll();
  renderJobs();
  renderSeekerDashboard();
}

// ========================================
// APPLICATION PROCESS
// ========================================

function openApplicationForm(id) {
  if (currentRole !== "seeker") {
    alert("Only job seekers can apply for jobs.");
    return;
  }

  const job = jobs.find(item => item.id === id);

  if (!job || job.status !== "Approved") {
    alert("This job is not available for applications.");
    return;
  }

  const alreadyApplied = applications.some(application =>
    application.jobId === id &&
    application.applicantEmail === currentUsers.seeker.email
  );

  if (alreadyApplied) {
    alert("You have already applied for this job.");
    return;
  }

  document.getElementById("applicationJobId").value = id;
  document.getElementById("applicationJobTitle").textContent =
    `Applying for: ${job.title}`;

  applicationModal.classList.remove("hidden");
}

document.getElementById("closeApplicationModal")
  .addEventListener("click", () => {
    applicationModal.classList.add("hidden");
  });

document.getElementById("applicationForm")
  .addEventListener("submit", function(event) {
    event.preventDefault();

    const jobId = Number(
      document.getElementById("applicationJobId").value
    );

    const job = jobs.find(item => item.id === jobId);

    if (!job || job.status !== "Approved") {
      alert("This job is no longer available.");
      return;
    }

    const applicantName =
      document.getElementById("applicantName").value.trim();

    const applicantEmail =
      document.getElementById("applicantEmail").value.trim();

    const applicantPhone =
      document.getElementById("applicantPhone").value.trim();

    const cvInput = document.getElementById("applicantCV");
    const cvFile = cvInput.files[0];

    if (!applicantName || !applicantEmail || !applicantPhone) {
      alert("Please complete all required fields.");
      return;
    }

    if (cvFile) {
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ];

      if (!allowedTypes.includes(cvFile.type)) {
        alert("Please upload a PDF, DOC or DOCX file.");
        return;
      }

      if (cvFile.size > 5 * 1024 * 1024) {
        alert("The CV must not exceed 5MB.");
        return;
      }
    }

    const alreadyApplied = applications.some(application =>
      application.jobId === jobId &&
      application.applicantEmail.toLowerCase() === applicantEmail.toLowerCase()
    );

    if (alreadyApplied) {
      alert("This email has already applied for this job.");
      return;
    }

    applications.push({
      id: createId(),
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      employerEmail: job.employerEmail,
      applicantName,
      applicantEmail,
      applicantPhone,
      cvName: cvFile ? cvFile.name : "Not provided",
      dateApplied: new Date().toISOString(),
      status: "Submitted"
    });

    // Add applicant to demo user list if not already present.
    const existingUser = users.some(user =>
      user.email.toLowerCase() === applicantEmail.toLowerCase()
    );

    if (!existingUser) {
      users.push({
        id: createId(),
        name: applicantName,
        email: applicantEmail,
        role: "Job Seeker"
      });
    }

    persistAll();
    this.reset();
    applicationModal.classList.add("hidden");

    renderAll();
    alert("Your application has been recorded successfully.");
  });

// ========================================
// JOB SEEKER DASHBOARD
// ========================================


function renderSeekerDashboard() {
  // Show all approved jobs in the Job Seeker Dashboard
  const availableJobsContainer =
    document.getElementById("seekerAvailableJobs");

  const availableJobs = jobs.filter(job =>
    job.status === "Approved"
  );

  if (availableJobs.length === 0) {
    availableJobsContainer.innerHTML =
      '<p class="empty-message">No jobs are currently available.</p>';
  } else {
    availableJobsContainer.innerHTML = availableJobs.map(job => `
      <article class="job-card">
        <h3>${escapeHTML(job.title)}</h3>
        <p class="company">${escapeHTML(job.company)}</p>
        <p><strong>Location:</strong> ${escapeHTML(job.location)}</p>
        <p><strong>Category:</strong> ${escapeHTML(job.category)}</p>
        <p><strong>Type:</strong> ${escapeHTML(job.type)}</p>
        <p><strong>Salary:</strong> ${escapeHTML(job.salary || "Not specified")}</p>

        <div class="job-actions">
          <button class="btn primary-btn small-btn"
            data-action="details" data-id="${job.id}">
            View Details
          </button>
          <button class="btn secondary-btn small-btn"
            data-action="save" data-id="${job.id}">
            ${savedJobs.includes(job.id) ? "Unsave" : "Save Job"}
          </button>
        </div>
      </article>
    `).join("");
  }

  // Saved jobs
  document.getElementById("savedCount").textContent =
    savedJobs.length;

  const mySavedJobs = jobs.filter(job =>
    savedJobs.includes(job.id)
  );

  const savedContainer =
    document.getElementById("savedJobsList");

  if (mySavedJobs.length === 0) {
    savedContainer.innerHTML =
      '<p class="empty-message">You have not saved any jobs yet.</p>';
  } else {
    savedContainer.innerHTML = mySavedJobs.map(job => `
      <article class="job-card">
        <h3>${escapeHTML(job.title)}</h3>
        <p>${escapeHTML(job.company)} - ${escapeHTML(job.location)}</p>
        <button class="btn primary-btn small-btn"
          data-action="details" data-id="${job.id}">
          View Job
        </button>
        <button class="btn danger-btn small-btn"
          data-action="save" data-id="${job.id}">
          Remove
        </button>
      </article>
    `).join("");
  }

  // Applications
  const myApplications = applications.filter(application =>
    application.applicantEmail.toLowerCase() ===
    currentUsers.seeker.email.toLowerCase()
  );

  document.getElementById("seekerApplicationCount").textContent =
    myApplications.length;

  const applicationTable =
    document.getElementById("seekerApplications");

  if (myApplications.length === 0) {
    applicationTable.innerHTML =
      '<tr><td colspan="4">You have not submitted any applications.</td></tr>';
  } else {
    applicationTable.innerHTML = myApplications.map(application => `
      <tr>
        <td>${escapeHTML(application.jobTitle)}</td>
        <td>${escapeHTML(application.company)}</td>
        <td>${formatDate(application.dateApplied)}</td>
        <td>${statusBadge(application.status)}</td>
      </tr>
    `).join("");
  }
}


// ========================================
// EMPLOYER: POST JOBS
// ========================================

document.getElementById("jobForm")
  .addEventListener("submit", function(event) {
    event.preventDefault();

    if (currentRole !== "employer") {
      alert("Switch to Employer to post a job.");
      return;
    }

    const newJob = {
      id: createId(),
      title: document.getElementById("jobTitle").value.trim(),
      company: document.getElementById("companyName").value.trim(),
      location: document.getElementById("jobLocation").value.trim(),
      category: document.getElementById("jobCategory").value,
      type: document.getElementById("jobType").value,
      salary: document.getElementById("jobSalary").value.trim() || "Negotiable",
      description: document.getElementById("jobDescription").value.trim(),
      status: "Pending",
      employerEmail: currentUsers.employer.email
    };

    jobs.push(newJob);
    persistAll();

    this.reset();
    renderAll();

    alert("Your job has been submitted for administrator approval.");
  });

// ========================================
// EMPLOYER DASHBOARD
// ========================================

function renderEmployerDashboard() {
  const employerJobs = jobs.filter(job =>
    job.employerEmail === currentUsers.employer.email
  );

  const employerJobIds = employerJobs.map(job => job.id);

  const employerApplications = applications.filter(application =>
    employerJobIds.includes(application.jobId)
  );

  document.getElementById("employerJobCount").textContent =
    employerJobs.length;

  document.getElementById("employerApplicationCount").textContent =
    employerApplications.length;

  const jobsContainer =
    document.getElementById("employerJobsList");

  if (employerJobs.length === 0) {
    jobsContainer.innerHTML =
      '<p class="empty-message">You have not posted any jobs yet.</p>';
  } else {
    jobsContainer.innerHTML = employerJobs.map(job => `
      <div class="management-item">
        <div>
          <strong>${escapeHTML(job.title)}</strong>
          <p>${escapeHTML(job.company)} | ${escapeHTML(job.location)}</p>
          ${statusBadge(job.status)}
        </div>
        <div>
          <button class="btn danger-btn small-btn"
            data-action="delete-employer-job" data-id="${job.id}">
            Delete
          </button>
        </div>
      </div>
    `).join("");
  }

  const applicationTable =
    document.getElementById("employerApplications");

  if (employerApplications.length === 0) {
    applicationTable.innerHTML =
      '<tr><td colspan="5">No applications received yet.</td></tr>';
  } else {
    applicationTable.innerHTML = employerApplications.map(application => `
      <tr>
        <td>${escapeHTML(application.applicantName)}</td>
        <td>${escapeHTML(application.jobTitle)}</td>
        <td>${escapeHTML(application.applicantEmail)}</td>
        <td>${statusBadge(application.status)}</td>
        <td>
          <select data-action="application-status"
            data-id="${application.id}">
            ${["Submitted", "Shortlisted", "Interview", "Rejected"]
              .map(status => `
                <option value="${status}"
                  ${application.status === status ? "selected" : ""}>
                  ${status}
                </option>
              `).join("")}
          </select>
        </td>
      </tr>
    `).join("");
  }
}

// ========================================
// ADMIN DASHBOARD
// ========================================

function renderAdminDashboard() {
  const pending = jobs.filter(job => job.status === "Pending");

  document.getElementById("adminJobs").textContent = jobs.length;
  document.getElementById("pendingJobs").textContent = pending.length;
  document.getElementById("adminApplications").textContent =
    applications.length;
  document.getElementById("adminUsers").textContent = users.length;

  // JOB MANAGEMENT
  const jobsTable = document.getElementById("adminJobsList");

  if (jobs.length === 0) {
    jobsTable.innerHTML =
      '<tr><td colspan="5">There are no jobs to manage.</td></tr>';
  } else {
    jobsTable.innerHTML = jobs.map(job => `
      <tr>
        <td>${escapeHTML(job.title)}</td>
        <td>${escapeHTML(job.company)}</td>
        <td>${escapeHTML(job.location)}</td>
        <td>${statusBadge(job.status)}</td>
        <td>
          ${job.status === "Pending" ? `
            <button class="btn success-btn small-btn"
              data-action="approve-job" data-id="${job.id}">
              Approve
            </button>
            <button class="btn danger-btn small-btn"
              data-action="reject-job" data-id="${job.id}">
              Reject
            </button>
          ` : ""}

          <button class="btn danger-btn small-btn"
            data-action="delete-admin-job" data-id="${job.id}">
            Delete
          </button>
        </td>
      </tr>
    `).join("");
  }

  // USER MANAGEMENT
  const usersTable = document.getElementById("adminUsersList");

  if (users.length === 0) {
    usersTable.innerHTML =
      '<tr><td colspan="4">No users registered.</td></tr>';
  } else {
    usersTable.innerHTML = users.map(user => `
      <tr>
        <td>${escapeHTML(user.name)}</td>
        <td>${escapeHTML(user.email)}</td>
        <td>${escapeHTML(user.role)}</td>
        <td>
          ${user.role !== "Administrator" ? `
            <button class="btn danger-btn small-btn"
              data-action="delete-user" data-id="${user.id}">
              Remove
            </button>
          ` : "Protected"}
        </td>
      </tr>
    `).join("");
  }

  // ALL APPLICATIONS
  const applicationTable =
    document.getElementById("adminApplicationsList");

  if (applications.length === 0) {
    applicationTable.innerHTML =
      '<tr><td colspan="4">No applications have been submitted.</td></tr>';
  } else {
    applicationTable.innerHTML = applications.map(application => `
      <tr>
        <td>${escapeHTML(application.applicantName)}</td>
        <td>${escapeHTML(application.jobTitle)}</td>
        <td>${escapeHTML(application.company)}</td>
        <td>${statusBadge(application.status)}</td>
      </tr>
    `).join("");
  }
}

// ========================================
// ADMIN ACTIONS
// ========================================

function approveJob(id) {
  if (currentRole !== "admin") return;

  const job = jobs.find(item => item.id === id);
  if (!job) return;

  job.status = "Approved";
  persistAll();
  renderAll();

  alert("Job approved successfully.");
}

function rejectJob(id) {
  if (currentRole !== "admin") return;

  const job = jobs.find(item => item.id === id);
  if (!job) return;

  job.status = "Rejected";
  persistAll();
  renderAll();

  alert("Job rejected.");
}

function deleteAdminJob(id) {
  if (currentRole !== "admin") return;

  if (!confirm("Are you sure you want to delete this job?")) return;

  jobs = jobs.filter(job => job.id !== id);
  savedJobs = savedJobs.filter(jobId => jobId !== id);

  persistAll();
  renderAll();
}

function deleteUser(id) {
  if (currentRole !== "admin") return;

  const user = users.find(item => item.id === id);
  if (!user || user.role === "Administrator") return;

  if (!confirm(`Remove ${user.name} from this demo platform?`)) return;

  users = users.filter(item => item.id !== id);
  persistAll();
  renderAll();
}

// ========================================
// STATUS DISPLAY
// ========================================

function statusBadge(status) {
  let className = "status";

  if (status === "Approved" || status === "Shortlisted") {
    className += " approved";
  } else if (status === "Pending" || status === "Submitted" ||
             status === "Interview") {
    className += " pending";
  } else if (status === "Rejected") {
    className += " rejected";
  }

  return `<span class="${className}">${escapeHTML(status)}</span>`;
}

// ========================================
// ROLE SWITCHING
// ========================================


function switchRole(role) {
  const dashboards = {
    seeker: "seekerDashboard",
    employer: "employerDashboard",
    admin: "adminDashboard"
  };

  if (!dashboards[role]) {
    console.error("Invalid dashboard role:", role);
    return;
  }

  currentRole = role;

  // Hide all dashboards
  Object.values(dashboards).forEach(id => {
    document.getElementById(id).classList.add("hidden");
  });

  // Display selected dashboard
  document.getElementById(dashboards[role]).classList.remove("hidden");

  // Update dashboard heading
  const titles = {
    seeker: "Job Seeker Dashboard",
    employer: "Employer Dashboard",
    admin: "Administrator Dashboard"
  };

  const descriptions = {
    seeker: "Search, save and apply for available jobs.",
    employer: "Post and manage job opportunities.",
    admin: "Manage jobs, users and applications."
  };

  document.getElementById("dashboardTitle").textContent =
    titles[role];

  document.getElementById("dashboardDescription").textContent =
    descriptions[role];

  roleSelect.value = role;

  renderAll();
}

// Listen for dashboard selection
roleSelect.addEventListener("change", function() {
  switchRole(this.value);
});


// ========================================
// EVENT HANDLING
// ========================================

// Handle buttons inside job cards and dashboard sections.
document.addEventListener("click", function(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = Number(button.dataset.id);

  switch (action) {
    case "details":
      showJobDetails(id);
      break;

    case "save":
      toggleSavedJob(id);
      break;

    case "apply":
      jobModal.classList.add("hidden");
      openApplicationForm(id);
      break;

    case "approve-job":
      approveJob(id);
      break;

    case "reject-job":
      rejectJob(id);
      break;

    case "delete-admin-job":
      deleteAdminJob(id);
      break;

    case "delete-user":
      deleteUser(id);
      break;

    case "delete-employer-job":
      if (currentRole !== "employer") break;

      if (confirm("Delete this job post?")) {
        jobs = jobs.filter(job =>
          !(job.id === id &&
            job.employerEmail === currentUsers.employer.email)
        );

        persistAll();
        renderAll();
      }
      break;
  }
});

// Update application status from employer dashboard.
document.addEventListener("change", function(event) {
  const select = event.target.closest(
    '[data-action="application-status"]'
  );

  if (!select || currentRole !== "employer") return;

  const applicationId = Number(select.dataset.id);

  const application = applications.find(item =>
    item.id === applicationId
  );

  if (!application) return;

  const relatedJob = jobs.find(job =>
    job.id === application.jobId
  );

  if (!relatedJob ||
      relatedJob.employerEmail !== currentUsers.employer.email) {
    return;
  }

  application.status = select.value;

  persistAll();
  renderAll();
});

// ========================================
// STATISTICS
// ========================================

function renderStatistics() {
  document.getElementById("totalJobs").textContent =
    jobs.filter(job => job.status === "Approved").length;

  document.getElementById("totalApplications").textContent =
    applications.length;

  const employers = users.filter(user =>
    user.role === "Employer"
  );

  document.getElementById("totalEmployers").textContent =
    employers.length;

  document.getElementById("totalUsers").textContent =
    users.length;
}

// ========================================
// RENDER EVERYTHING
// ========================================

function renderAll() {
  renderJobs();
  renderStatistics();

  if (currentRole === "seeker") {
    renderSeekerDashboard();
  }

  if (currentRole === "employer") {
    renderEmployerDashboard();
  }

  if (currentRole === "admin") {
    renderAdminDashboard();
  }
}

// ========================================
// MOBILE NAVIGATION
// ========================================

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("mainNav").classList.toggle("open");
});

document.querySelectorAll("#mainNav a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("mainNav").classList.remove("open");
  });
});

// Close modals when clicking outside their content.
[jobModal, applicationModal].forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) {
      modal.classList.add("hidden");
    }
  });
});

// Close modals with Escape key.
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    jobModal.classList.add("hidden");
    applicationModal.classList.add("hidden");
  }
});

// ========================================
// START APPLICATION
// ========================================

persistAll();
switchRole("seeker");
