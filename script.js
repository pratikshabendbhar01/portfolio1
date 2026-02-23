/* ==========================================
   Pratiksha Bendbhar — Portfolio JavaScript
   script.js
   ========================================== */

// ══════════════════════════════════════════
// 1. SCROLL REVEAL (DOM Manipulation)
// ══════════════════════════════════════════

const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Staggered reveal with delay per element
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, index * 80);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);

revealElements.forEach((el) => revealObserver.observe(el));


// ══════════════════════════════════════════
// 2. ANIMATED SKILL BARS (DOM Manipulation)
// ══════════════════════════════════════════

const skillObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Animate each bar inside the visible skill category
        entry.target.querySelectorAll('.skill-fill').forEach((bar) => {
          bar.style.width = bar.dataset.w + '%';
        });
        skillObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.3 }
);

document.querySelectorAll('.skill-category').forEach((el) =>
  skillObserver.observe(el)
);


// ══════════════════════════════════════════
// 3. FORM VALIDATION
// ══════════════════════════════════════════

const contactForm = document.getElementById('contactForm');

/**
 * Validates email format using regex.
 * @param {string} email
 * @returns {boolean}
 */
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Shows or hides an error state on a form field.
 * @param {HTMLElement} inputEl  - The input element
 * @param {HTMLElement} errEl   - The error message element
 * @param {boolean}     show    - Whether to show the error
 */
function setFieldError(inputEl, errEl, show) {
  if (show) {
    inputEl.classList.add('error');
    errEl.classList.add('show');
  } else {
    inputEl.classList.remove('error');
    errEl.classList.remove('show');
  }
}

/**
 * Displays a success message after form submission,
 * then hides it automatically after 5 seconds.
 */
function showSuccessMessage() {
  const successMsg = document.getElementById('successMsg');
  successMsg.classList.add('show');           // DOM Manipulation: add class
  setTimeout(() => {
    successMsg.classList.remove('show');      // DOM Manipulation: remove class
  }, 5000);
}


// ══════════════════════════════════════════
// 4. LOCAL STORAGE — Save & Load Feedback
// ══════════════════════════════════════════

const STORAGE_KEY = 'portfolio_feedback';

/**
 * Saves a new feedback entry to localStorage.
 * @param {Object} feedbackData
 */
function saveFeedbackToStorage(feedbackData) {
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  existing.unshift(feedbackData);            // Add newest feedback first
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
}

/**
 * Retrieves all stored feedback from localStorage.
 * @returns {Array}
 */
function getFeedbackFromStorage() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

/**
 * Safely escapes HTML characters to prevent XSS.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Renders stored feedback cards into the DOM.
 * DOM Manipulation: dynamically builds and injects HTML.
 */
function renderFeedback() {
  const stored   = getFeedbackFromStorage();
  const listEl   = document.getElementById('feedback-list');
  const cardsEl  = document.getElementById('feedbackCards');

  if (!stored.length) {
    listEl.style.display = 'none';
    return;
  }

  // Show the feedback section
  listEl.style.display = 'block';

  // Build HTML for each feedback entry
  cardsEl.innerHTML = stored
    .map(
      (f) => `
      <div class="feedback-card">
        <div class="feedback-card-header">
          <span class="feedback-card-name">${escapeHtml(f.name)}</span>
          <span class="feedback-card-date">${f.date}</span>
        </div>
        <div class="feedback-card-msg">${escapeHtml(f.message)}</div>
      </div>
    `
    )
    .join('');
}


// ══════════════════════════════════════════
// 5. FORM SUBMIT HANDLER
// ══════════════════════════════════════════

contactForm.addEventListener('submit', function (e) {
  e.preventDefault(); // Prevent default page reload

  // Get field references
  const nameInput    = document.getElementById('fname');
  const emailInput   = document.getElementById('femail');
  const messageInput = document.getElementById('fmsg');

  // Get error message references
  const nameErr    = document.getElementById('nameErr');
  const emailErr   = document.getElementById('emailErr');
  const messageErr = document.getElementById('msgErr');

  let isValid = true;

  // --- Validate: Name must not be empty ---
  if (!nameInput.value.trim()) {
    setFieldError(nameInput, nameErr, true);
    isValid = false;
  } else {
    setFieldError(nameInput, nameErr, false);
  }

  // --- Validate: Email must be valid format ---
  if (!validateEmail(emailInput.value.trim())) {
    setFieldError(emailInput, emailErr, true);
    isValid = false;
  } else {
    setFieldError(emailInput, emailErr, false);
  }

  // --- Validate: Message must not be empty ---
  if (!messageInput.value.trim()) {
    setFieldError(messageInput, messageErr, true);
    isValid = false;
  } else {
    setFieldError(messageInput, messageErr, false);
  }

  // Stop here if any validation failed
  if (!isValid) return;

  // --- Build feedback object ---
  const feedbackEntry = {
    name:    nameInput.value.trim(),
    email:   emailInput.value.trim(),
    subject: document.getElementById('fsubject').value.trim(),
    message: messageInput.value.trim(),
    date:    new Date().toLocaleDateString('en-US', {
      month: 'short',
      day:   'numeric',
      year:  'numeric',
    }),
  };

  // --- Save to localStorage ---
  saveFeedbackToStorage(feedbackEntry);

  // --- Show success message (DOM Manipulation) ---
  showSuccessMessage();

  // --- Reset the form ---
  contactForm.reset();

  // --- Re-render the feedback list ---
  renderFeedback();
});


// ══════════════════════════════════════════
// 6. INIT — Load feedback on page load
// ══════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  renderFeedback();
});
