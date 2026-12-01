const profileElements = {
  message: document.getElementById("profileMessage"),
  status: document.getElementById("profileStatus"),
  form: document.getElementById("employeeEditForm"),
  editButton: document.getElementById("editProfileButton"),
  editActions: document.getElementById("profileEditActions"),
  saveButton: document.getElementById("saveProfileButton"),
  cancelButton: document.getElementById("cancelEditButton"),
  content: document.querySelector(".profile-content"),
  teacherRows: document.getElementById("employeeAcademicRows"),
};

let currentEmployee = null;
let isEditing = false;

const employeeFields = [
  { key: "firstName", id: "firstName", label: "First name", required: true, maxLength: 50 },
  { key: "middleName", id: "middleName", label: "Middle name", maxLength: 50 },
  { key: "lastName", id: "lastName", label: "Last name", required: true, maxLength: 50 },
  { key: "email", id: "email", label: "Email", type: "email", required: true, maxLength: 100 },
  { key: "phone", id: "phone", label: "Phone", type: "tel", required: true, maxLength: 10 },
  { key: "empId", id: "employeeId", label: "Employee ID", required: true, maxLength: 50 },
  { key: "gender", id: "gender", label: "Gender", required: true, options: ["Male", "Female", "Other", "Prefer not to say"] },
  { key: "dob", id: "dob", label: "Date of birth", type: "date", required: true },
  { key: "address", id: "address", label: "Address", maxLength: 200, minLength: 5 },
  { key: "country", id: "country", label: "Country", required: true, maxLength: 50 },
  { key: "state", id: "state", label: "State", required: true, maxLength: 50 },
  { key: "zip", id: "zip", label: "ZIP code", maxLength: 6 },
  { key: "status", id: "employeeStatus", label: "Status", required: true, options: ["Active", "Inactive"] },
  {
    key: "department",
    id: "department",
    label: "Department",
    required: true,
    options: ["Teaching", "Clenning", "Accounts", "Marketing", "Sales", "Operations"],
  },
  { key: "role", id: "role", label: "Role", required: true, maxLength: 50 },
  { key: "joining_date", id: "joiningDate", label: "Joining date", type: "date", required: true },
];

const teacherGroups = [
  {
    key: "class_name",
    id: "academicClassName",
    label: "Class",
    options: Array.from({ length: 12 }, (_, index) => String(index + 1)),
    separator: " ",
    message: "Please select at least one class.",
  },
  {
    key: "division",
    id: "academicDivision",
    label: "Division",
    options: ["A", "B", "C", "D", "E", "F"],
    separator: " ",
    message: "Please select at least one division.",
  },
  {
    key: "batch",
    id: "academicBatch",
    label: "Batch",
    options: ["morning", "afternoon", "evening"],
    separator: " ",
    message: "Please select at least one batch.",
  },
  {
    key: "subjects",
    id: "academicSubjects",
    label: "Subjects",
    options: ["Math", "Science", "English", "Marathi"],
    separator: ", ",
    message: "Please select at least one subject.",
  },
];

function setProfileText(id, value) {
  const element = document.getElementById(id);
  element.textContent =
    value === undefined || value === null || value === "" ? "—" : String(value);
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

function getEmployeeName(employee) {
  return [employee.firstName, employee.middleName, employee.lastName]
    .filter(Boolean)
    .join(" ") || "Employee profile";
}

function isTeachingDepartment(department) {
  return String(department).trim().toLowerCase() === "teaching";
}

function getTeacherValue(employee, key) {
  const academics = employee.academics || {};
  return academics[key] ?? "";
}

function renderEmployee(employee) {
  const academics = employee.academics || {};
  const name = getEmployeeName(employee);
  const department = employee.department || "";
  const role = employee.role || "";
  const status = employee.status || "Active";
  const className = academics.class_name || academics.className || academics.class || "";
  const division = academics.division || "";
  const batch = academics.batch || "";
  const subjects = Array.isArray(academics.subjects)
    ? academics.subjects.join(", ")
    : academics.subjects || "";
  const hasTeachingDetails = [className, division, batch, subjects]
    .some((value) => String(value).trim());
  const initials = [employee.firstName, employee.lastName]
    .filter(Boolean)
    .map((part) => part.trim().charAt(0))
    .join("")
    .toUpperCase();

  document.title = `${name} | Employee Profile | HMarkIT`;
  setProfileText("profileName", name);
  setProfileText("profileAcademic", [role, department].filter(Boolean).join(" · ") || "Employee");
  setProfileText("profileStatus", status);
  setProfileText("recordId", employee.id);
  setProfileText("firstName", employee.firstName);
  setProfileText("middleName", employee.middleName);
  setProfileText("lastName", employee.lastName);
  setProfileText("email", employee.email);
  setProfileText("phone", employee.phone);
  setProfileText("gender", employee.gender);
  setProfileText("dob", formatDate(employee.dob));
  setProfileText("address", employee.address);
  setProfileText("country", employee.country);
  setProfileText("state", employee.state);
  setProfileText("zip", employee.zip);
  setProfileText("employeeId", employee.empId || employee.employeeId || employee.id);
  setProfileText("employeeStatus", status);
  setProfileText("department", department);
  setProfileText("role", role);
  setProfileText("joiningDate", formatDate(employee.joining_date || employee.joiningDate));
  setProfileText(
    "academicClassName",
    className && !/^class\s/i.test(String(className))
      ? `Class ${className}`
      : className
  );
  setProfileText("academicDivision", division);
  setProfileText("academicBatch", batch);
  setProfileText("academicSubjects", subjects);

  document.getElementById("profileAvatar").textContent = initials || "EM";
  profileElements.teacherRows.hidden =
    !employee.isTeacher && !hasTeachingDetails;
  profileElements.status.classList.toggle(
    "is-inactive",
    String(status).trim().toLowerCase() === "inactive"
  );
  profileElements.editButton.disabled = false;
}

function getEmployeeFieldValue(employee, key) {
  if (key === "empId") {
    return employee.empId || employee.employeeId || "";
  }
  if (key === "joining_date") {
    return employee.joining_date || employee.joiningDate || "";
  }
  if (key === "status") {
    return employee.status || "Active";
  }
  return employee[key] ?? "";
}

function createEditControl(field, value) {
  const control = field.options
    ? document.createElement("select")
    : document.createElement("input");
  control.className = `profile-edit-control ${field.options ? "form-select" : "form-control"}`;
  control.name = field.key;
  control.setAttribute("aria-label", field.label);

  if (field.options) {
    field.options.forEach((optionValue) => {
      const option = document.createElement("option");
      option.value = optionValue;
      option.textContent = optionValue;
      control.appendChild(option);
    });

    if (value && !field.options.includes(String(value))) {
      const option = document.createElement("option");
      option.value = String(value);
      option.textContent = String(value);
      control.appendChild(option);
    }
    control.value = String(value);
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

function getSelectedTeacherValues(employee, key) {
  const value = getTeacherValue(employee, key);
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  return String(value || "")
    .split(key === "subjects" ? "," : /\s+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatClassOption(value) {
  const classNumber = Number(value);
  if (!Number.isInteger(classNumber) || classNumber < 1) {
    return String(value);
  }

  const lastTwoDigits = classNumber % 100;
  const suffix = lastTwoDigits >= 11 && lastTwoDigits <= 13
    ? "th"
    : classNumber % 10 === 1
      ? "st"
      : classNumber % 10 === 2
        ? "nd"
        : classNumber % 10 === 3
          ? "rd"
          : "th";
  return `${classNumber}${suffix}`;
}

function createTeacherGroup(group, employee) {
  const selectedValues = getSelectedTeacherValues(employee, group.key);
  const options = [...group.options];
  selectedValues.forEach((selected) => {
    if (!options.some((option) => option.toLowerCase() === selected.toLowerCase())) {
      options.push(selected);
    }
  });

  const container = document.createElement("div");
  container.className = "profile-subject-options";
  container.setAttribute("role", "group");
  container.setAttribute("aria-label", group.label);

  options.forEach((option) => {
    const label = document.createElement("label");
    label.className = "profile-subject-option";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = group.key;
    checkbox.value = option;
    checkbox.checked = selectedValues.some(
      (selected) => selected.toLowerCase() === option.toLowerCase()
    );
    const text = document.createElement("span");
    text.textContent = group.key === "class_name"
      ? formatClassOption(option)
      : option;
    label.append(checkbox, text);
    container.appendChild(label);
  });

  const feedback = document.createElement("div");
  feedback.className = "invalid-feedback";
  feedback.setAttribute("aria-live", "polite");
  container.appendChild(feedback);
  return container;
}

function enterEditMode() {
  if (!currentEmployee || isEditing) return;

  employeeFields.forEach((field) => {
    document.getElementById(field.id).replaceChildren(
      createEditControl(field, getEmployeeFieldValue(currentEmployee, field.key))
    );
  });
  teacherGroups.forEach((group) => {
    document.getElementById(group.id).replaceChildren(
      createTeacherGroup(group, currentEmployee)
    );
  });

  const department = profileElements.form.elements.namedItem("department");
  profileElements.teacherRows.hidden = !isTeachingDepartment(department.value);
  department.addEventListener("change", () => {
    profileElements.teacherRows.hidden = !isTeachingDepartment(department.value);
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
  renderEmployee(currentEmployee);
}

function showProfileMessage(message, isError, profileUnavailable = false) {
  profileElements.message.textContent = message;
  profileElements.message.classList.add("is-visible");
  profileElements.message.classList.toggle("is-error", isError);

  if (isError && profileUnavailable) {
    setProfileText("profileName", "Employee unavailable");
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
  validate(validators.validateEmployeeDOB(getInput("dob")));
  validate(validators.validateSelect(getInput("gender"), "Gender"));
  validate(validators.validateEmail(getInput("email")));
  validate(validators.validateEmployeeId(getInput("empId")));
  validate(validators.validatePhone(getInput("phone"), true));
  validate(validators.validateRequired(getInput("joining_date"), "Joining date"));
  validate(validators.validateEmployeeRole(getInput("role")));
  validate(validators.validateSelect(getInput("department"), "Department"));
  validate(validators.validateSelect(getInput("country"), "Country"));
  validate(validators.validateSelect(getInput("state"), "State"));
  validate(validators.validateZip(getInput("zip")));
  validate(validators.validateOptionalAddress(getInput("address")));
  validate(validators.validateSelect(getInput("status"), "Status"));

  if (isTeachingDepartment(getInput("department").value)) {
    teacherGroups.forEach((group) => {
      const container = document.getElementById(group.id).querySelector(
        ".profile-subject-options"
      );
      validate(
        validators.validateCheckboxGroup(
          container.querySelectorAll(`input[name="${group.key}"]`),
          container.querySelector(".invalid-feedback"),
          group.message
        )
      );
    });
  }

  if (!isValid) {
    profileElements.form.querySelector(".is-invalid")?.focus();
  }
  return isValid;
}

async function loadEmployeeProfile() {
  const employeeId = new URLSearchParams(window.location.search).get("id");

  if (!employeeId) {
    showProfileMessage("No employee ID was provided. Open a profile from the employee directory.", true, true);
    return;
  }

  try {
    currentEmployee = await window.employeeApi.getEmployee(employeeId);
    renderEmployee(currentEmployee);
    profileElements.message.classList.remove("is-visible", "is-error");
    profileElements.message.textContent = "";
  } catch (error) {
    showProfileMessage(error.message || "Unable to load this employee profile. Please try again.", true, true);
  }
}

profileElements.editButton.addEventListener("click", enterEditMode);
profileElements.cancelButton.addEventListener("click", leaveEditMode);

profileElements.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentEmployee || !isEditing || !validateEditForm()) return;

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
    empId: getInputValue("empId"),
    joining_date: getInputValue("joining_date"),
    role: getInputValue("role"),
    department: getInputValue("department"),
    country: getInputValue("country"),
    state: getInputValue("state"),
    zip: nullableValue("zip"),
    address: nullableValue("address"),
    status: getInputValue("status"),
  };
  const teacherPayload = {};

  const isTeaching = isTeachingDepartment(payload.department);
  if (isTeaching) {
    teacherGroups.forEach((group) => {
      teacherPayload[group.key] = Array.from(
        profileElements.form.querySelectorAll(`input[name="${group.key}"]:checked`)
      )
        .map((checkbox) => checkbox.value)
        .join(group.separator);
    });
    Object.assign(payload, teacherPayload);
  }

  profileElements.saveButton.disabled = true;
  profileElements.saveButton.textContent = "Saving...";
  try {
    await window.employeeApi.updateEmployee(currentEmployee.id, payload);
    const academics = isTeaching
      ? {
          class_name: teacherPayload.class_name,
          division: teacherPayload.division,
          batch: teacherPayload.batch,
          subjects: teacherPayload.subjects,
        }
      : null;
    currentEmployee = {
      ...currentEmployee,
      ...payload,
      isTeacher,
      academics,
    };
    leaveEditMode();
    showProfileMessage("Employee profile saved successfully.", false);
  } catch (error) {
    showProfileMessage(error.message || "Unable to save this employee profile.", true);
  } finally {
    profileElements.saveButton.disabled = false;
    profileElements.saveButton.textContent = "Save";
  }
});

loadEmployeeProfile();
