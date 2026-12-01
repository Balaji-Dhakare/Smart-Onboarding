(function () {
  const NAME_PATTERN = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
  const EMAIL_PATTERN = /^[A-Za-z][^\s@]*@[^\s@]+\.[^\s@]+$/;
  const PHONE_PATTERN = /^[6-9][0-9]{9}$/;
  const ZIP_PATTERN = /^[0-9]{6}$/;
  const EMPLOYEE_ID_PATTERN = /^[A-Za-z0-9 .'-]{1,50}$/;
  const EMPLOYEE_ROLE_PATTERN = /^[A-Za-z][A-Za-z0-9 .'-]{0,49}$/;

  function getTodayDateString() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${today.getFullYear()}-${month}-${day}`;
  }

  function calculateAge(dateOfBirth, today = new Date()) {
    const [year, month, day] = dateOfBirth.split("-").map(Number);

    if (![year, month, day].every(Number.isFinite)) {
      return NaN;
    }

    let age = today.getFullYear() - year;
    if (
      today.getMonth() + 1 < month ||
      (today.getMonth() + 1 === month && today.getDate() < day)
    ) {
      age--;
    }

    return age;
  }

  function validateStudentDOB(input) {
    const value = input.value;

    if (!value) {
      showError(input, "Date of birth is required.");
      return false;
    }

    if (value > getTodayDateString()) {
      showError(input, "Date of birth cannot be in the future.");
      return false;
    }

    const age = calculateAge(value);
    if (!Number.isFinite(age)) {
      showError(input, "Please enter a valid date of birth.");
      return false;
    }
    if (age <= 5) {
      showError(input, "Student must be older than 5 years.");
      return false;
    }
    if (age >= 20) {
      showError(input, "Student must be younger than 20 years.");
      return false;
    }

    showSuccess(input);
    return true;
  }

  function validateEmployeeDOB(input) {
    if (!validateRequired(input, "Date of birth")) {
      return false;
    }

    if (input.value > getTodayDateString()) {
      showError(input, "Date of birth cannot be in the future.");
      return false;
    }

    const age = calculateAge(input.value);
    if (!Number.isFinite(age)) {
      showError(input, "Please enter a valid date of birth.");
      return false;
    }
    if (age <= 18) {
      showError(input, "Employee must be older than 18 years.");
      return false;
    }

    showSuccess(input);
    return true;
  }

  function showError(input, message) {
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");

    const parent = input.parentElement;
    const feedback =
      parent.querySelector(".invalid-feedback") ||
      parent.parentElement?.querySelector(".invalid-feedback");

    if (feedback) {
      feedback.textContent = message;
    }
  }

  function showSuccess(input) {
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");
  }

  function clearError(input) {
    input.classList.remove("is-invalid", "is-valid");
  }

  function validateRequired(input, fieldName) {
    if (!input.value.trim()) {
      showError(input, `${fieldName} is required.`);
      return false;
    }

    showSuccess(input);
    return true;
  }

  function validateMinLength(input, min, fieldName) {
    if (input.value.trim().length < min) {
      showError(
        input,
        `${fieldName} must contain at least ${min} characters.`
      );
      return false;
    }

    showSuccess(input);
    return true;
  }

  function validateName(input, fieldName) {
    if (!validateRequired(input, fieldName)) {
      return false;
    }

    if (!validateMinLength(input, 2, fieldName)) {
      return false;
    }

    if (!NAME_PATTERN.test(input.value.trim())) {
      showError(input, `${fieldName} should contain letters only.`);
      return false;
    }

    showSuccess(input);
    return true;
  }

  function validateEmail(input) {
    if (!validateRequired(input, "Email")) {
      return false;
    }

    if (!EMAIL_PATTERN.test(input.value.trim())) {
      showError(input, "Please enter a valid email address.");
      return false;
    }

    showSuccess(input);
    return true;
  }

  function validatePhone(input, required = false) {
    const value = input.value.trim();

    if (!value && !required) {
      clearError(input);
      return true;
    }

    if (!validateRequired(input, "Mobile number")) {
      return false;
    }

    if (!PHONE_PATTERN.test(value)) {
      showError(input, "Enter a valid 10-digit mobile number.");
      return false;
    }

    showSuccess(input);
    return true;
  }

  function validatePattern(input, pattern, fieldName, message) {
    if (!validateRequired(input, fieldName)) {
      return false;
    }

    if (!pattern.test(input.value.trim())) {
      showError(input, message);
      return false;
    }

    showSuccess(input);
    return true;
  }

  function validateSelect(input, fieldName) {
    return validateRequired(input, fieldName);
  }

  function validateZip(input) {
    const value = input.value.trim();

    if (!value) {
      clearError(input);
      return true;
    }

    if (!ZIP_PATTERN.test(value)) {
      showError(input, "PIN code must contain exactly 6 digits.");
      return false;
    }

    showSuccess(input);
    return true;
  }

  function validateCheckboxGroup(checkboxes, errorElement, message) {
    const checkboxList = Array.from(checkboxes);
    const isValid = checkboxList.some((checkbox) => checkbox.checked);

    if (errorElement) {
      errorElement.textContent = message;
      errorElement.style.display = isValid ? "none" : "block";
    }
    if (checkboxList[0]) {
      checkboxList[0].classList.toggle("is-invalid", !isValid);
    }

    return isValid;
  }

  function validateEmployeeId(input) {
    return validatePattern(
      input,
      EMPLOYEE_ID_PATTERN,
      "Employee ID",
      "Please enter a valid Employee ID."
    );
  }

  function validateEmployeeRole(input) {
    return validatePattern(
      input,
      EMPLOYEE_ROLE_PATTERN,
      "Role",
      "Please enter a valid employee role."
    );
  }

  function validateOptionalAddress(input) {
    const value = input.value.trim();
    if (!value) {
      clearError(input);
      return true;
    }
    if (!validateMinLength(input, 5, "Address")) {
      return false;
    }
    if (value.length > 200) {
      showError(input, "Address must be 200 characters or fewer.");
      return false;
    }

    showSuccess(input);
    return true;
  }

  window.validators = {
    calculateAge,
    clearError,
    getTodayDateString,
    showError,
    showSuccess,
    validateCheckboxGroup,
    validateEmail,
    validateEmployeeDOB,
    validateEmployeeId,
    validateEmployeeRole,
    validateMinLength,
    validateOptionalAddress,
    validateName,
    validatePattern,
    validatePhone,
    validateRequired,
    validateSelect,
    validateStudentDOB,
    validateZip,
  };
})();
