

// ---------- Constants ----------
const FIELD_NAMES = [
  "studentId",
  "fullName",
  "course",
  "yearLevel",
  "subjectName",
  "enrollmentStatus"
];

const REQUIRED_MESSAGES = {
  studentId: "Enter the student ID.",
  fullName: "Enter the student's full name.",
  course: "Select a course.",
  yearLevel: "Select a year level.",
  subjectName: "Enter the subject name.",
  enrollmentStatus: "Select an enrollment status."
};

const STUDENT_ID_PATTERN = /^\d{4}-\d{3,}$/;

const SAMPLE_DATA = {
  studentId: "2026-001",
  fullName: "Juan Dela Cruz",
  course: "BS Information Technology",
  yearLevel: "First Year",
  subjectName: "Introduction to Computing",
  enrollmentStatus: "Enrolled"
};

// ---------- Page elements ----------
const enrollmentForm = document.getElementById("enrollment-form");
const formMessage = document.getElementById("form-message");
const sampleButton = document.getElementById("sample-button");
const recordsList = document.getElementById("records-list");
const emptyMessage = document.getElementById("empty-message");

// ---------- Shared data ----------
// Each student: { studentId, fullName, course, yearLevel, enrollments: [{ subjectName, enrollmentStatus }] }
const studentRecords = [];

// ---------- Form helpers ----------
function readFormValues() {
  const values = {};
  FIELD_NAMES.forEach(function (name) {
    values[name] = enrollmentForm.elements[name].value.trim();
  });
  return values;
}

function validateValues(values) {
  const errors = {};

  FIELD_NAMES.forEach(function (name) {
    if (!values[name]) {
      errors[name] = REQUIRED_MESSAGES[name];
    }
  });

  if (!errors.studentId && !STUDENT_ID_PATTERN.test(values.studentId)) {
    errors.studentId = "Use the format 2026-001.";
  }

  return errors;
}

function showErrors(errors) {
  FIELD_NAMES.forEach(function (name) {
    const message = errors[name] || "";
    document.getElementById(name + "-error").textContent = message;
    enrollmentForm.elements[name].setAttribute("aria-invalid", message ? "true" : "false");
  });
}

function showFormMessage(text, isError) {
  formMessage.textContent = text;
  formMessage.classList.toggle("is-error", Boolean(isError));
}

function fillForm(values) {
  FIELD_NAMES.forEach(function (name) {
    enrollmentForm.elements[name].value = values[name];
  });
}


function findStudent(studentId) {
  return studentRecords.find(function (student) {
    return student.studentId === studentId;
  });
}

function hasSubject(student, subjectName) {
  return student.enrollments.some(function (enrollment) {
    return enrollment.subjectName.toLowerCase() === subjectName.toLowerCase();
  });
}


function saveRecord(values) {
  let student = findStudent(values.studentId);

  if (student && hasSubject(student, values.subjectName)) {
    return values.fullName + " is already enrolled in " + values.subjectName + ".";
  }

  if (!student) {
    student = { studentId: values.studentId, enrollments: [] };
    studentRecords.push(student);
  }


  student.fullName = values.fullName;
  student.course = values.course;
  student.yearLevel = values.yearLevel;
  student.enrollments.push({
    subjectName: values.subjectName,
    enrollmentStatus: values.enrollmentStatus
  });

  return "";
}

// ---------- Display ----------
function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text; // textContent keeps user input safe
  }
  return element;
}

function createDetailList(student) {
  const list = createElement("dl", "detail-list");
  const details = [
    ["Student ID", student.studentId],
    ["Full Name", student.fullName],
    ["Course", student.course],
    ["Year Level", student.yearLevel]
  ];

  details.forEach(function (detail) {
    list.appendChild(createElement("dt", "", detail[0]));
    list.appendChild(createElement("dd", "", detail[1]));
  });

  return list;
}

function createEnrollmentTable(enrollments) {
  const table = createElement("table", "enrollment-table");

  const headRow = table.createTHead().insertRow();
  ["Subject Name", "Enrollment Status"].forEach(function (title) {
    headRow.appendChild(createElement("th", "", title));
  });

  const body = table.createTBody();
  enrollments.forEach(function (enrollment) {
    const row = body.insertRow();
    row.insertCell().textContent = enrollment.subjectName;

    const badgeClass = "status-badge status-" + enrollment.enrollmentStatus.toLowerCase();
    row.insertCell().appendChild(createElement("span", badgeClass, enrollment.enrollmentStatus));
  });

  return table;
}

function createStudentCard(student) {
  const card = createElement("article", "record-card");
  card.appendChild(createElement("h3", "", "Student information"));
  card.appendChild(createDetailList(student));
  card.appendChild(createElement("h4", "", "Enrollment information"));
  card.appendChild(createEnrollmentTable(student.enrollments));
  return card;
}

function renderRecords() {
  recordsList.replaceChildren();
  studentRecords.forEach(function (student) {
    recordsList.appendChild(createStudentCard(student));
  });
  emptyMessage.classList.toggle("is-hidden", studentRecords.length > 0);
}

// ---------- Events ----------
enrollmentForm.addEventListener("submit", function (event) {
  event.preventDefault(); // stay on the page

  const values = readFormValues();
  const errors = validateValues(values);
  showErrors(errors);

  if (Object.keys(errors).length > 0) {
    showFormMessage("Fix the highlighted fields and try again.", true);
    return;
  }

  const saveError = saveRecord(values);
  if (saveError) {
    showErrors({ subjectName: saveError });
    showFormMessage("This subject is already on the record.", true);
    return;
  }

  renderRecords();
  showFormMessage("Saved: " + values.subjectName + " for " + values.fullName + ".", false);
  enrollmentForm.elements.subjectName.value = "";
  enrollmentForm.elements.enrollmentStatus.value = "";
  enrollmentForm.elements.subjectName.focus(); // ready to add another subject
});

enrollmentForm.addEventListener("reset", function () {
  showErrors({});
  showFormMessage("", false);
});

sampleButton.addEventListener("click", function () {
  fillForm(SAMPLE_DATA);
  showErrors({});
  showFormMessage("", false);
});

renderRecords();