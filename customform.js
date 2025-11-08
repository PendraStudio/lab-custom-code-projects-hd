console.log('🎨 Custom Form Script loaded from localhost!');

// ============================================
// CUSTOM FORM HANDLER
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  console.log('✅ Custom Form ready!');

  // CONFIG - Pas dit aan naar jouw needs
  const CONFIG = {
    // Endpoint waar de form data naartoe wordt gestuurd
    endpoint: 'https://example.com/api/form',

    // Dynamische e-mailadressen op basis van onderwerp
    emailMapping: {
      'Design': 'design@mysite.com',
      'Development': 'dev@mysite.com',
      'Other': 'info@mysite.com'
    },

    // Toegestane bestandsformaten
    allowedFileTypes: ['image/jpeg', 'image/jpg', 'image/png'],
    maxFileSize: 5 * 1024 * 1024 // 5MB in bytes
  };

  // Get form element
  const form = document.getElementById('customForm');
  if (!form) {
    console.error('Form not found!');
    return;
  }

  // Get form fields
  const nameInput = document.getElementById('formName');
  const emailInput = document.getElementById('formEmail');
  const subjectSelect = document.getElementById('formSubject');
  const messageTextarea = document.getElementById('formMessage');
  const fileInput = document.getElementById('formFile');
  const submitBtn = document.getElementById('formSubmit');

  // ============================================
  // VALIDATION FUNCTIONS
  // ============================================

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  function validateFile(file) {
    if (!file) return { valid: true }; // File is optional

    // Check file type
    if (!CONFIG.allowedFileTypes.includes(file.type)) {
      return {
        valid: false,
        message: 'Alleen .jpg en .png bestanden zijn toegestaan'
      };
    }

    // Check file size
    if (file.size > CONFIG.maxFileSize) {
      return {
        valid: false,
        message: 'Bestand is te groot (max 5MB)'
      };
    }

    return { valid: true };
  }

  function showFieldError(field, message) {
    const fieldWrapper = field.closest('.form-field');
    const errorElement = fieldWrapper.querySelector('.field-error');

    fieldWrapper.classList.add('error');
    if (errorElement) {
      errorElement.textContent = message;
    }
  }

  function clearFieldError(field) {
    const fieldWrapper = field.closest('.form-field');
    fieldWrapper.classList.remove('error');
  }

  function clearAllErrors() {
    document.querySelectorAll('.form-field.error').forEach(field => {
      field.classList.remove('error');
    });
  }

  // ============================================
  // REAL-TIME VALIDATION
  // ============================================

  // Clear error on input
  [nameInput, emailInput, subjectSelect, messageTextarea, fileInput].forEach(input => {
    if (input) {
      input.addEventListener('input', () => clearFieldError(input));
      input.addEventListener('change', () => clearFieldError(input));
    }
  });

  // Email validation on blur
  if (emailInput) {
    emailInput.addEventListener('blur', () => {
      if (emailInput.value && !validateEmail(emailInput.value)) {
        showFieldError(emailInput, 'Vul een geldig e-mailadres in');
      }
    });
  }

  // File validation on change
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      const validation = validateFile(file);

      if (!validation.valid) {
        showFieldError(fileInput, validation.message);
        fileInput.value = ''; // Clear invalid file
      }
    });
  }

  // ============================================
  // FORM SUBMISSION
  // ============================================

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Clear previous errors and messages
    clearAllErrors();
    removeMessage();

    // Validate all fields
    let hasErrors = false;

    if (!nameInput.value.trim()) {
      showFieldError(nameInput, 'Naam is verplicht');
      hasErrors = true;
    }

    if (!emailInput.value.trim()) {
      showFieldError(emailInput, 'E-mailadres is verplicht');
      hasErrors = true;
    } else if (!validateEmail(emailInput.value)) {
      showFieldError(emailInput, 'Vul een geldig e-mailadres in');
      hasErrors = true;
    }

    if (!subjectSelect.value) {
      showFieldError(subjectSelect, 'Selecteer een onderwerp');
      hasErrors = true;
    }

    if (!messageTextarea.value.trim()) {
      showFieldError(messageTextarea, 'Bericht is verplicht');
      hasErrors = true;
    }

    // Validate file if present
    const file = fileInput.files[0];
    const fileValidation = validateFile(file);
    if (!fileValidation.valid) {
      showFieldError(fileInput, fileValidation.message);
      hasErrors = true;
    }

    // Stop if validation failed
    if (hasErrors) {
      showMessage('Controleer de fouten in het formulier', 'error');
      return;
    }

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    submitBtn.textContent = 'Versturen...';

    try {
      // Create FormData object
      const formData = new FormData();
      formData.append('name', nameInput.value.trim());
      formData.append('email', emailInput.value.trim());
      formData.append('subject', subjectSelect.value);
      formData.append('message', messageTextarea.value.trim());

      // Add dynamic recipient email based on subject
      const recipientEmail = CONFIG.emailMapping[subjectSelect.value] || CONFIG.emailMapping['Other'];
      formData.append('recipient', recipientEmail);

      // Add file if present
      if (file) {
        formData.append('file', file);
      }

      // Send form data
      const response = await fetch(CONFIG.endpoint, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Form submitted successfully:', data);

      // Show success message
      showMessage('Bedankt voor je inzending! We nemen zo snel mogelijk contact met je op.', 'success');

      // Reset form
      form.reset();

    } catch (error) {
      console.error('Form submission error:', error);
      showMessage('Er is iets misgegaan. Probeer het later opnieuw.', 'error');
    } finally {
      // Reset button state
      submitBtn.disabled = false;
      submitBtn.classList.remove('loading');
      submitBtn.textContent = 'Verstuur';
    }
  });

  // ============================================
  // MESSAGE DISPLAY
  // ============================================

  function showMessage(message, type = 'success') {
    removeMessage(); // Remove existing message first

    const messageDiv = document.createElement('div');
    messageDiv.className = `form-message ${type}`;
    messageDiv.textContent = message;

    form.appendChild(messageDiv);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      removeMessage();
    }, 5000);
  }

  function removeMessage() {
    const existingMessage = form.querySelector('.form-message');
    if (existingMessage) {
      existingMessage.remove();
    }
  }

  console.log('📧 Custom Form initialized with endpoint:', CONFIG.endpoint);
});
