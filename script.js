/**
 * Portfolio Interactivity Rules & Logic
 * Handles theme toggling, responsive navigation, projects filtering,
 * scroll-triggered skill animations, and contact form validation.
 */
const CONTACT_EMAIL = 'mahadkhn2@gmail.com';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize all interactive modules
  initThemeToggle();
  initMobileNavigation();
  initProjectsFilter();
  initSkillsScrollAnimation();
  initContactFormValidation();
});

/**
 * 1. Theme Toggle Functionality
 * Switches theme visual state between light and dark modes.
 */
const initThemeToggle = () => {
  const themeToggleBtn = document.getElementById('theme-toggle');
  
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('theme', nextTheme);
    });
  }
};

/**
 * 2. Mobile Navigation Toggle (Hamburger Menu)
 * Manages accessibility and slide visibility of the main navigation dropdown.
 */
const initMobileNavigation = () => {
  const navToggleBtn = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggleBtn && primaryNav) {
    const toggleNav = () => {
      const isOpen = navToggleBtn.getAttribute('aria-expanded') === 'true';
      navToggleBtn.setAttribute('aria-expanded', !isOpen);
      navToggleBtn.classList.toggle('is-active');
      primaryNav.classList.toggle('is-active');
    };

    navToggleBtn.addEventListener('click', toggleNav);

    // Auto-close menu when link is clicked for seamless scrolling
    const navLinks = primaryNav.querySelectorAll('a');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (primaryNav.classList.contains('is-active')) {
          navToggleBtn.setAttribute('aria-expanded', 'false');
          navToggleBtn.classList.remove('is-active');
          primaryNav.classList.remove('is-active');
        }
      });
    });
  }
};

/**
 * 3. Projects Category Filtering
 * Displays only cards matching selected button filter.
 */
const initProjectsFilter = () => {
  const filterBtns = document.querySelectorAll('.js-filter-btn');
  const projectCards = document.querySelectorAll('.js-project-card');

  if (filterBtns.length > 0 && projectCards.length > 0) {
    const filterProjects = (category) => {
      projectCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (category === 'all' || cardCategory === category) {
          card.classList.remove('is-hidden');
        } else {
          card.classList.add('is-hidden');
        }
      });
    };

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle visual active class state
        filterBtns.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        // Apply visual category filter
        const selectedFilter = btn.getAttribute('data-filter');
        filterProjects(selectedFilter);
      });
    });
  }
};

/**
 * 4. Skills Meter Scroll Animation
 * Animates skill percentage meters from 0% using IntersectionObserver API.
 */
const initSkillsScrollAnimation = () => {
  const skillsWrapper = document.querySelector('.js-skills-wrapper');

  if (skillsWrapper) {
    const observerOptions = {
      root: null, // Browser viewport
      threshold: 0.15 // Trigger when 15% of section is visible
    };

    const observerCallback = (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          skillsWrapper.classList.add('is-visible');
          observer.unobserve(entry.target); // Unobserve to trigger animation only once
        }
      });
    };

    const skillsObserver = new IntersectionObserver(observerCallback, observerOptions);
    skillsObserver.observe(skillsWrapper);
  }
};

/**
 * 5. Contact Form Client-side Validation
 * Prevents submission of invalid entries and renders visual feedback messages.
 */
const initContactFormValidation = () => {
  const contactForm = document.querySelector('.js-contact-form');
  const nameInput = document.querySelector('.js-input-name');
  const emailInput = document.querySelector('.js-input-email');
  const messageInput = document.querySelector('.js-input-message');
  const formStatus = document.getElementById('form-status');

  // Input validator helper to insert/clear error messages and manage ARIA states securely
  const validateField = (field, validationFn, errorMessage) => {
    const fieldParent = field.parentElement;
    const errorId = `${field.id}-error`;
    
    // Clean up existing error messages
    const existingError = fieldParent.querySelector(`#${errorId}`);
    if (existingError) {
      existingError.remove();
    }
    field.classList.remove('is-invalid');
    field.removeAttribute('aria-describedby');
    field.setAttribute('aria-invalid', 'false');

    // Run validator rule
    const value = field.value.trim();
    if (!validationFn(value)) {
      field.classList.add('is-invalid');
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', errorId);
      
      const errorSpan = document.createElement('span');
      errorSpan.id = errorId;
      errorSpan.className = 'error-msg';
      errorSpan.setAttribute('role', 'alert');
      errorSpan.textContent = errorMessage; // Secure content assignment (no innerHTML)
      fieldParent.appendChild(errorSpan);
      return false;
    }
    return true;
  };

  // Helper validation triggers for blur listeners
  const checkName = () => validateField(nameInput, (val) => val.length > 0, 'Name cannot be left empty.');
  const checkEmail = () => validateField(
    emailInput,
    (val) => {
      // Standard simple email regex checking basic formatting
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+/;
      return emailRegex.test(val);
    },
    'Please provide a valid email address.'
  );
  const checkMessage = () => validateField(messageInput, (val) => val.length > 0, 'Message cannot be left empty.');

  if (contactForm && nameInput && emailInput && messageInput) {
    // Bind focus out (blur) event listeners to provide instant feedback
    nameInput.addEventListener('blur', checkName);
    emailInput.addEventListener('blur', checkEmail);
    messageInput.addEventListener('blur', checkMessage);

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault(); // Stop standard page reload and preserve local JS state

      // Validate all fields on submit
      const isNameValid = checkName();
      const isEmailValid = checkEmail();
      const isMessageValid = checkMessage();

      // This is a static site with no server, so open the visitor's email app with the message filled in.
      if (isNameValid && isEmailValid && isMessageValid) {
        const name = nameInput.value.trim();
        const subject = `Portfolio message from ${name}`;
        const body = `${messageInput.value.trim()}\n\nFrom: ${name} <${emailInput.value.trim()}>`;

        const mailLink = document.createElement('a');
        mailLink.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        mailLink.click();

        // The page cannot know whether the email was sent, so say what to do next and keep the typed text.
        if (formStatus) {
          formStatus.textContent = '';
          const statusBanner = document.createElement('div');
          statusBanner.className = 'form-success-banner';
          statusBanner.textContent = `Your email app should open now. Press Send there to finish. If it does not open, write to ${CONTACT_EMAIL}.`;
          formStatus.appendChild(statusBanner);
        }
      }
    });
  }
};
