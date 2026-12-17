/* Lightweight UI enhancements and client-side-only form validation. */
const header = document.querySelector('[data-header]');
const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.primary-nav');
const navLinks = nav.querySelectorAll('a');

const setNav = (isOpen) => {
  navToggle.setAttribute('aria-expanded', String(isOpen));
  nav.classList.toggle('is-open', isOpen);
  document.body.classList.toggle('nav-open', isOpen);
  navToggle.querySelector('.sr-only').textContent = isOpen ? 'Close navigation' : 'Open navigation';
};

navToggle.addEventListener('click', () => setNav(navToggle.getAttribute('aria-expanded') !== 'true'));
navLinks.forEach((link) => link.addEventListener('click', () => setNav(false)));
window.addEventListener('scroll', () => header.classList.toggle('is-scrolled', window.scrollY > 12), { passive: true });

const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: .12 });
  reveals.forEach((item) => observer.observe(item));
} else {
  reveals.forEach((item) => item.classList.add('is-visible'));
}

document.getElementById('current-year').textContent = new Date().getFullYear();

const form = document.getElementById('enquiry-form');
const success = document.getElementById('form-success');
const fields = {
  name: { input: document.getElementById('name'), validate: (value) => value.trim().length >= 2 ? '' : 'Please enter your name.' },
  email: { input: document.getElementById('email'), validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : 'Enter a valid email address.' },
  phone: { input: document.getElementById('phone'), validate: (value) => !value.trim() || /^[+]?[(]?[0-9][0-9\s().-]{6,18}$/.test(value.trim()) ? '' : 'Enter a valid phone number or leave this blank.' },
  message: { input: document.getElementById('message'), validate: (value) => value.trim().length >= 10 ? '' : 'Please add at least 10 characters about your enquiry.' }
};

function validateField(field) {
  const message = field.validate(field.input.value);
  const error = document.getElementById(`${field.input.name}-error`);
  error.textContent = message;
  field.input.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}

Object.values(fields).forEach((field) => {
  field.input.addEventListener('blur', () => validateField(field));
  field.input.addEventListener('input', () => {
    if (field.input.getAttribute('aria-invalid') === 'true') validateField(field);
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const valid = Object.values(fields).map(validateField).every(Boolean);
  success.hidden = true;
  if (!valid) {
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    firstInvalid.focus();
    return;
  }
  form.reset();
  Object.values(fields).forEach((field) => field.input.setAttribute('aria-invalid', 'false'));
  success.hidden = false;
  success.focus();
});
