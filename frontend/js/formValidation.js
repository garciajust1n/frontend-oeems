export function validateRequiredFields(containerEl) {
  let isValid = true;
  const processedRadioGroups = new Set();

  containerEl.querySelectorAll('[required]').forEach((field) => {
    // Handle radio buttons: check if any radio in the group is selected
    if (field.type === 'radio') {
      // Only process each radio group once
      if (processedRadioGroups.has(field.name)) {
        return;
      }
      processedRadioGroups.add(field.name);

      // Check if any radio in this group is checked
      const isGroupChecked = containerEl.querySelector(
        `input[type="radio"][name="${field.name}"]:checked`
      ) !== null;

      // Apply/remove is-invalid to all radios in this group
      const radiosInGroup = containerEl.querySelectorAll(
        `input[type="radio"][name="${field.name}"]`
      );
      radiosInGroup.forEach((radio) => {
        if (!isGroupChecked) {
          radio.classList.add('is-invalid');
        } else {
          radio.classList.remove('is-invalid');
        }
      });

      if (!isGroupChecked) {
        isValid = false;
      }
      return;
    }

    // Handle checkboxes: check if checked
    if (field.type === 'checkbox') {
      if (!field.checked) {
        field.classList.add('is-invalid');
        isValid = false;
      } else {
        field.classList.remove('is-invalid');
      }
      return;
    }

    // Handle text inputs, selects, and other input types: check for non-empty value
    const value = field.value.trim();
    if (!value) {
      field.classList.add('is-invalid');
      isValid = false;
    } else {
      field.classList.remove('is-invalid');
    }
  });
  return isValid;
}
