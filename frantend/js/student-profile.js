const profileElements = {
  message: document.getElementById("profileMessage"),
  subjectList: document.getElementById("subjectList"),
  status: document.getElementById("profileStatus"),
  form: document.getElementById("studentEditForm"),
  editButton: document.getElementById("editProfileButton"),
  editActions: document.getElementById("profileEditActions"),
  saveButton: document.getElementById("saveProfileButton"),
  cancelButton: document.getElementById("cancelEditButton"),
  content: document.querySelector(".profile-content"),
};

let currentStudent = null;
let isEditing = false;

const editFields = [
  { key: "firstName", id: "firstName", label: "First name", required: true, maxLength: 50 },
  { key: "middleName", id: "middleName", label: "Middle name", maxLength: 50 },
  { key: "lastName", id: "lastName", label: "Last name", required: true, maxLength: 50 },
  { key: "email", id: "email", label: "Email", type: "email", required: true, maxLength: 100 },
  { key: "phone", id: "phone", label: "Phone", type: "tel", required: true, maxLength: 10 },
  { key: "guardianPhone", id: "guardianPhone", label: "Guardian phone", type: "tel", maxLength: 10 },
  { key: "gender", id: "gender", label: "Gender", required: true, options: ["Male", "Female", "Other", "Prefer not to say"] },
  { key: "dob", id: "dob", label: "Date of birth", type: "date", required: true },
  { key: "address", id: "address", label: "Address", maxLength: 200, minLength: 5 },
  { key: "country", id: "country", label: "Country", required: true, maxLength: 50 },
  { key: "state", id: "state", label: "State", required: true, maxLength: 50 },
  { key: "zip", id: "zip", label: "ZIP code", maxLength: 6 },
  { key: "status", id: "studentStatus", label: "Status", required: true, options: ["Active", "Inactive"] },
  { key: "class_name", id: "className", label: "Class", required: true, options: Array.from({ length: 12 }, (_, index) => String(index + 1)) },
  { key: "division", id: "division", label: "Division", required: true, options: ["A", "B", "C", "D", "E", "F"] },
  { key: "batch", id: "batch", label: "Batch", required: true, options: ["morning", "afternoon", "evening"] },
];

const subjectChoices = ["Math", "Science", "English", "Marathi"];

function setProfileText(id, value) {
  const element = document.getElementById(id);
  element.textContent = value === undefined || value === null || value === ""
    ? "—"
    : String(value);
}

function formatDate(value) {
  if (!value) {
    return "";
  }

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(date);
}

function getStudentName(student) {
  return [student.firstName, student.middleName, student.lastName]
    .filter(Boolean)
    .join(" ") || "Student profile";
}

function formatClassName(value) {
  const className = String(value || "").trim();
  if (!className) {
    return "";
  }

  return /^class\s/i.test(className) ? className : `Class ${className}`;
}

function renderSubjects(subjects) {
  profileElements.subjectList.replaceChildren();

  const subjectNames = Array.isArray(subjects)
    ? subjects
    : String(subjects || "").split(",");
  const cleanedSubjects = subjectNames.map((subject) => String(subject).trim()).filter(Boolean);

  if (cleanedSubjects.length === 0) {
    const emptyState = document.createElement("span");
    emptyState.className = "empty-subjects";
    emptyState.textContent = "No subjects listed";
    profileElements.subjectList.appendChild(emptyState);
    return;
  }

  cleanedSubjects.forEach((subject) => {
    const chip = document.createElement("span");
    chip.className = "subject-chip";
    chip.textContent = subject;
    profileElements.subjectList.appendChild(chip);
  });
}

function renderStudent(student) {
  const academics = student.academics || {};
  const name = getStudentName(student);
  const className = student.class_name || student.className || academics.class_name || academics.className || academics.class || "";
  const formattedClassName = formatClassName(className);
  const division = student.division || academics.division || "";
  const batch = student.batch || academics.batch || "";
  const status = student.status || "Active";
  const statusIsInactive = String(status).trim().toLowerCase() === "inactive";
  const initials = [student.firstName, student.lastName]
    .filter(Boolean)
    .map((part) => part.trim().charAt(0))
    .join("")
    .toUpperCase();

  document.title = `${name} | Student Profile | HMarkIT`;
  setProfileText("profileName", name);
  setProfileText("profileAcademic", formattedClassName ? `${formattedClassName}${division ? ` · Division ${division}` : ""}` : "Student");
  setProfileText("profileStatus", status);
  setProfileText("studentStatus", status);
  setProfileText("studentId", student.id);
  setProfileText("firstName", student.firstName);
  setProfileText("middleName", student.middleName);
  setProfileText("lastName", student.lastName);
  setProfileText("email", student.email);
  setProfileText("phone", student.phone);
  setProfileText("guardianPhone", student.guardianPhone);
  setProfileText("gender", student.gender);
  setProfileText("dob", formatDate(student.dob));
  setProfileText("address", student.address);
  setProfileText("country", student.country);
  setProfileText("state", student.state);
  setProfileText("zip", student.zip);
  setProfileText("className", formattedClassName);
  setProfileText("division", division);
  setProfileText("batch", batch);

  document.getElementById("profileAvatar").textContent = initials || "ST";
  profileElements.status.classList.toggle("is-inactive", statusIsInactive);
  profileElements.editButton.disabled = false;
  renderSubjects(student.subjects || academics.subjects);
}

function getStudentFieldValue(student, key) {
  const academics = student.academics || {};
  const values = {
    status: student.status || "Active",
    class_name: student.class_name || student.className || academics.class_name || academics.className || academics.class || "",
    division: student.division || academics.division || "",
    batch: student.batch || academics.batch || "",
    subjects: student.subjects || academics.subjects || "",
  };
  return Object.prototype.hasOwnProperty.call(values, key)
    ? values[key]
    : student[key] ?? "";
}

function createEditControl(field, value) {
  const control = field.options ? document.createElement("select") : document.createElement("input");
  control.className = `profile-edit-control ${field.options ? "form-select" : "form-control"}`;
  control.name = field.key;
  control.setAttribute("aria-label", field.label);

  if (field.options) {
    const controlValue = field.key === "batch"
      ? String(value).toLowerCase()
      : field.key === "class_name"
        ? String(value).replace(/^class\s+/i, "")
        : String(value);
    field.options.forEach((optionValue) => {
      const option = document.createElement("option");
      option.value = optionValue;
      option.textContent = field.key === "class_name" ? `Class ${optionValue}` : optionValue;
      control.appendChild(option);
    });

    if (controlValue && !field.options.includes(controlValue)) {
      const option = document.createElement("option");
      option.value = controlValue;
      option.textContent = controlValue;
      control.appendChild(option);
    }
    control.value = controlValue;
  } else {
    control.type = field.type || "text";
    control.value = field.type === "date"
      ? String(value || "").slice(0, 10)
      : String(value || "");
    if (field.maxLength) control.maxLength = field.maxLength;
    if (field.minLength) control.minLength = field.minLength;
  }

  control.required = Boolean(field.required);
  const wrapper = document.createElement("div");
  wrapper.className = "profile-edit-field";
  const feedback = document.createElement("div");
  feedback.className = "invalid-feedback";
  feedback.setAttribute("aria-live", "polite");
  wrapper.append(control, feedback);
  return wrapper;
}

function enterEditMode() {
  if (!currentStudent || isEditing) return;

  editFields.forEach((field) => {
    const target = document.getElementById(field.id);
    target.replaceChildren(
      createEditControl(field, getStudentFieldValue(currentStudent, field.key))
    );
  });

  const subjects = getStudentFieldValue(currentStudent, "subjects");
  const selectedSubjects = (Array.isArray(subjects) ? subjects : String(subjects).split(","))
    .map((subject) => String(subject).trim())
    .filter(Boolean);
  const options = [...new Set([...subjectChoices, ...selectedSubjects])];
  const subjectOptions = document.createElement("div");
  subjectOptions.className = "profile-subject-options";
  subjectOptions.setAttribute("role", "group");
  subjectOptions.setAttribute("aria-label", "Subjects");

  options.forEach((subject, index) => {
    const label = document.createElement("label");
    label.className = "profile-subject-option";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "subjects";
    checkbox.value = subject;
    checkbox.checked = selectedSubjects.some(
      (selected) => selected.toLowerCase() === subject.toLowerCase()
    );
    const text = document.createElement("span");
    text.textContent = subject;
    label.append(checkbox, text);
    subjectOptions.appendChild(label);
  });
  const subjectFeedback = document.createElement("div");
  subjectFeedback.className = "invalid-feedback";
  subjectFeedback.setAttribute("aria-live", "polite");
  subjectOptions.appendChild(subjectFeedback);
  profileElements.subjectList.replaceChildren(subjectOptions);
  subjectOptions.addEventListener("change", () => {
    window.validators.validateCheckboxGroup(
      subjectOptions.querySelectorAll('input[name="subjects"]'),
      subjectFeedback,
      "Please select at least one subject."
    );
  });

  isEditing = true;
  profileElements.editButton.hidden = true;
  profileElements.editActions.hidden = false;
  profileElements.content.classList.add("is-editing");
}

function leaveEditMode() {
  isEditing = false;
  profileElements.form.reset();
  profileElements.editButton.hidden = false;
  profileElements.editActions.hidden = true;
  profileElements.content.classList.remove("is-editing");
  profileElements.message.classList.remove("is-visible", "is-error");
  profileElements.message.textContent = "";
  renderStudent(currentStudent);
}

function showProfileMessage(message, isError, profileUnavailable = false) {
  profileElements.message.textContent = message;
  profileElements.message.classList.add("is-visible");
  profileElements.message.classList.toggle("is-error", isError);

  if (isError && profileUnavailable) {
    setProfileText("profileName", "Student unavailable");
    setProfileText("profileAcademic", "Profile could not be loaded");
    setProfileText("profileStatus", "Unavailable");
    profileElements.status.classList.remove("is-inactive");
  }
}

function validateEditForm() {
  const validators = window.validators;
  const getInput = (name) => profileElements.form.elements.namedItem(name);
  let isValid = true;
  const validate = (result) => {
    if (!result) isValid = false;
  };

  validate(validators.validateName(getInput("firstName"), "First name"));
  const middleName = getInput("middleName");
  if (middleName.value.trim()) {
    validate(validators.validateName(middleName, "Middle name"));
  } else {
    validators.clearError(middleName);
  }
  validate(validators.validateName(getInput("lastName"), "Last name"));
  validate(validators.validateStudentDOB(getInput("dob")));
  validate(validators.validateSelect(getInput("gender"), "Gender"));
  validate(validators.validateEmail(getInput("email")));
  validate(validators.validatePhone(getInput("phone"), true));
  validate(validators.validatePhone(getInput("guardianPhone")));
  validate(validators.validateSelect(getInput("class_name"), "Class"));
  validate(validators.validateSelect(getInput("division"), "Division"));
  validate(validators.validateSelect(getInput("batch"), "Preferred Batch"));
  validate(validators.validateSelect(getInput("country"), "Country"));
  validate(validators.validateSelect(getInput("state"), "State"));

  const address = getInput("address");
  if (address.value.trim()) {
    validate(validators.validateMinLength(address, 5, "Address"));
  } else {
    validators.clearError(address);
  }
  validate(validators.validateZip(getInput("zip")));
  validate(
    validators.validateSelect(getInput("status"), "Status")
  );
  validate(
    validators.validateCheckboxGroup(
      profileElements.form.querySelectorAll('input[name="subjects"]'),
      profileElements.form.querySelector(".profile-subject-options .invalid-feedback"),
      "Please select at least one subject."
    )
  );

  if (!isValid) {
    profileElements.form.querySelector(".is-invalid")?.focus();
  }
  return isValid;
}

async function loadStudentProfile() {
  const studentId = new URLSearchParams(window.location.search).get("id");

  if (!studentId) {
    showProfileMessage("No student ID was provided. Open a profile from the student directory.", true, true);
    return;
  }

  try {
    const student = await window.studentApi.getStudent(studentId);
    currentStudent = student;
    renderStudent(student);
    profileElements.message.classList.remove("is-visible", "is-error");
    profileElements.message.textContent = "";
  } catch (error) {
    showProfileMessage(error.message || "Unable to load this student profile. Please try again.", true, true);
  }
}

profileElements.editButton.addEventListener("click", enterEditMode);
profileElements.cancelButton.addEventListener("click", leaveEditMode);

profileElements.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentStudent || !isEditing) return;

  const subjectCheckboxes = Array.from(
    profileElements.form.querySelectorAll('input[name="subjects"]')
  );
  const selectedSubjects = subjectCheckboxes
    .filter((checkbox) => checkbox.checked)
    .map((checkbox) => checkbox.value);
  if (!validateEditForm()) return;

  const getInputValue = (name) =>
    profileElements.form.elements.namedItem(name).value.trim();
  const nullableValue = (name) => getInputValue(name) || null;
  const payload = {
    firstName: getInputValue("firstName"),
    middleName: nullableValue("middleName"),
    lastName: getInputValue("lastName"),
    email: getInputValue("email"),
    dob: getInputValue("dob"),
    gender: getInputValue("gender"),
    phone: getInputValue("phone"),
    guardianPhone: nullableValue("guardianPhone"),
    address: nullableValue("address"),
    country: getInputValue("country"),
    state: getInputValue("state"),
    zip: nullableValue("zip"),
    status: getInputValue("status"),
    class_name: getInputValue("class_name"),
    division: getInputValue("division"),
    batch: getInputValue("batch"),
    subjects: selectedSubjects.join(", "),
  };

  profileElements.saveButton.disabled = true;
  profileElements.saveButton.textContent = "Saving...";
  try {
    await window.studentApi.updateStudent(currentStudent.id, payload);
    currentStudent = {
      ...currentStudent,
      ...payload,
      academics: {
        ...(currentStudent.academics || {}),
        class_name: payload.class_name,
        division: payload.division,
        batch: payload.batch,
        subjects: payload.subjects,
      },
    };
    leaveEditMode();
    showProfileMessage("Student profile saved successfully.", false);
  } catch (error) {
    showProfileMessage(error.message || "Unable to save this student profile.", true);
  } finally {
    profileElements.saveButton.disabled = false;
    profileElements.saveButton.textContent = "Save";
  }
});

loadStudentProfile();
