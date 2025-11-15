console.log('🎨 Custom Form Script loaded from localhost!');

// ============================================
// CUSTOM FORM HANDLER
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  console.log('✅ Custom Form ready!');

  // CONFIG - Pas dit aan naar jouw needs
  const CONFIG = {
    // OPTIE 1: FormSubmit (gratis, direct naar email)
    // endpoint: 'https://formsubmit.co/jouw-email@example.com',

    // OPTIE 2: Eigen backend endpoint
    endpoint: 'https://example.com/api/events',

    // OPTIE 3: Zapier/Make webhook
    // endpoint: 'https://hooks.zapier.com/hooks/catch/xxxxx/yyyyy/',

    // E-mail voor notifications
    notificationEmail: 'events@heerlendoen.com',

    // Toegestane bestandsformaten voor afbeeldingen
    allowedFileTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    maxFileSize: 5 * 1024 * 1024, // 5MB in bytes

    // Categorieen voor evenementen
    categories: ['Muziek', 'Festival', 'Sport', 'Theater', 'Cultuur', 'Food & Drinks', 'Familie', 'Anders']
  };

  // Get form element
  const form = document.getElementById('customForm');
  if (!form) {
    console.error('Form not found!');
    return;
  }

  // Get form fields - Event Form
  const eventNameInput = document.getElementById('eventName');
  const eventDateInput = document.getElementById('eventDate');
  const eventTimeInput = document.getElementById('eventTime');
  const eventLocationInput = document.getElementById('eventLocation');
  const mainImageInput = document.getElementById('mainImage');
  const shortDescInput = document.getElementById('shortDesc');
  const longDescInput = document.getElementById('longDesc');
  const ticketInfoInput = document.getElementById('ticketInfo');
  const categorySelect = document.getElementById('category');
  const extraImageInput = document.getElementById('extraImage');
  const instagramInput = document.getElementById('instagram');
  const websiteInput = document.getElementById('website');
  const facebookInput = document.getElementById('facebook');
  const submitBtn = document.getElementById('formSubmit');

  // ============================================
  // VALIDATION FUNCTIONS
  // ============================================

  function validateURL(url) {
    if (!url) return true; // Optional field
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  function validateDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  }

  function validateFile(file, required = false) {
    if (!file) {
      if (required) {
        return { valid: false, message: 'Dit bestand is verplicht' };
      }
      return { valid: true }; // Optional file
    }

    // Check file type
    if (!CONFIG.allowedFileTypes.includes(file.type)) {
      return {
        valid: false,
        message: 'Alleen afbeeldingen (.jpg, .png, .webp) zijn toegestaan'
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

  function validateShortDesc(text) {
    return text.trim().length <= 200;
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

  // Clear error on input for all fields
  const allInputs = [
    eventNameInput, eventDateInput, eventTimeInput, eventLocationInput,
    mainImageInput, shortDescInput, longDescInput, ticketInfoInput,
    categorySelect, extraImageInput, instagramInput, websiteInput, facebookInput
  ];

  allInputs.forEach(input => {
    if (input) {
      input.addEventListener('input', () => clearFieldError(input));
      input.addEventListener('change', () => clearFieldError(input));
    }
  });

  // Short description character counter
  if (shortDescInput) {
    const charCounter = document.createElement('div');
    charCounter.className = 'char-counter';
    charCounter.style.fontSize = '13px';
    charCounter.style.color = '#666';
    charCounter.style.marginTop = '4px';
    shortDescInput.parentElement.appendChild(charCounter);

    shortDescInput.addEventListener('input', () => {
      const length = shortDescInput.value.length;
      charCounter.textContent = `${length}/200 tekens`;
      charCounter.style.color = length > 200 ? '#ff4757' : '#666';
    });
  }

  // Date validation
  if (eventDateInput) {
    eventDateInput.addEventListener('blur', () => {
      if (eventDateInput.value && !validateDate(eventDateInput.value)) {
        showFieldError(eventDateInput, 'Datum moet in de toekomst liggen');
      }
    });
  }

  // URL validation
  [instagramInput, websiteInput, facebookInput].forEach(input => {
    if (input) {
      input.addEventListener('blur', () => {
        if (input.value && !validateURL(input.value)) {
          showFieldError(input, 'Vul een geldige URL in (bijv. https://...)');
        }
      });
    }
  });

  // File validation on change
  if (mainImageInput) {
    mainImageInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      const validation = validateFile(file, true);

      if (!validation.valid) {
        showFieldError(mainImageInput, validation.message);
        mainImageInput.value = '';
      }
    });
  }

  if (extraImageInput) {
    extraImageInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      const validation = validateFile(file, false);

      if (!validation.valid) {
        showFieldError(extraImageInput, validation.message);
        extraImageInput.value = '';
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

    // Validate all required fields
    let hasErrors = false;

    if (!eventNameInput.value.trim()) {
      showFieldError(eventNameInput, 'Naam evenement is verplicht');
      hasErrors = true;
    }

    if (!eventDateInput.value) {
      showFieldError(eventDateInput, 'Datum is verplicht');
      hasErrors = true;
    } else if (!validateDate(eventDateInput.value)) {
      showFieldError(eventDateInput, 'Datum moet in de toekomst liggen');
      hasErrors = true;
    }

    if (!eventTimeInput.value.trim()) {
      showFieldError(eventTimeInput, 'Tijd is verplicht');
      hasErrors = true;
    }

    if (!eventLocationInput.value.trim()) {
      showFieldError(eventLocationInput, 'Locatie is verplicht');
      hasErrors = true;
    }

    // Validate main image (required)
    const mainImage = mainImageInput.files[0];
    const mainImageValidation = validateFile(mainImage, true);
    if (!mainImageValidation.valid) {
      showFieldError(mainImageInput, mainImageValidation.message);
      hasErrors = true;
    }

    if (!shortDescInput.value.trim()) {
      showFieldError(shortDescInput, 'Korte beschrijving is verplicht');
      hasErrors = true;
    } else if (!validateShortDesc(shortDescInput.value)) {
      showFieldError(shortDescInput, 'Maximaal 200 tekens toegestaan');
      hasErrors = true;
    }

    if (!ticketInfoInput.value.trim()) {
      showFieldError(ticketInfoInput, 'Ticket informatie is verplicht');
      hasErrors = true;
    }

    if (!categorySelect.value) {
      showFieldError(categorySelect, 'Selecteer een categorie');
      hasErrors = true;
    }

    // Validate extra image (optional)
    const extraImage = extraImageInput.files[0];
    const extraImageValidation = validateFile(extraImage, false);
    if (!extraImageValidation.valid) {
      showFieldError(extraImageInput, extraImageValidation.message);
      hasErrors = true;
    }

    // Validate URLs (optional)
    if (instagramInput.value && !validateURL(instagramInput.value)) {
      showFieldError(instagramInput, 'Vul een geldige URL in');
      hasErrors = true;
    }

    if (websiteInput.value && !validateURL(websiteInput.value)) {
      showFieldError(websiteInput, 'Vul een geldige URL in');
      hasErrors = true;
    }

    if (facebookInput.value && !validateURL(facebookInput.value)) {
      showFieldError(facebookInput, 'Vul een geldige URL in');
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

      // Add all event data
      formData.append('eventName', eventNameInput.value.trim());
      formData.append('eventDate', eventDateInput.value);
      formData.append('eventTime', eventTimeInput.value.trim());
      formData.append('location', eventLocationInput.value.trim());
      formData.append('shortDescription', shortDescInput.value.trim());
      formData.append('longDescription', longDescInput.value.trim());
      formData.append('ticketInfo', ticketInfoInput.value.trim());
      formData.append('category', categorySelect.value);

      // Add notification email
      formData.append('_replyto', CONFIG.notificationEmail);
      formData.append('_subject', `Nieuw evenement: ${eventNameInput.value.trim()}`);

      // Add main image (required)
      if (mainImage) {
        formData.append('mainImage', mainImage);
      }

      // Add extra image (optional)
      if (extraImage) {
        formData.append('extraImage', extraImage);
      }

      // Add social media links (optional)
      if (instagramInput.value) formData.append('instagram', instagramInput.value.trim());
      if (websiteInput.value) formData.append('website', websiteInput.value.trim());
      if (facebookInput.value) formData.append('facebook', facebookInput.value.trim());

      // Send form data
      const response = await fetch(CONFIG.endpoint, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Try to parse JSON response, fallback to text
      let data;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      console.log('Form submitted successfully:', data);

      // Show success message
      showMessage('Bedankt! Je evenement is succesvol ingediend. We beoordelen deze en nemen contact op.', 'success');

      // Reset form
      form.reset();

      // Reset character counter
      if (shortDescInput.parentElement.querySelector('.char-counter')) {
        shortDescInput.parentElement.querySelector('.char-counter').textContent = '0/200 tekens';
      }

    } catch (error) {
      console.error('Form submission error:', error);
      showMessage('Er is iets misgegaan. Controleer je internetverbinding en probeer het opnieuw.', 'error');
    } finally {
      // Reset button state
      submitBtn.disabled = false;
      submitBtn.classList.remove('loading');
      submitBtn.textContent = 'Evenement indienen';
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
