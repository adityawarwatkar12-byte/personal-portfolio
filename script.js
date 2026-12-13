const slides = Array.from(document.querySelectorAll('.slide'));
const links = document.querySelectorAll('.nav a');
const nav = document.getElementById('nav');
const menuBtn = document.getElementById('menuBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const counter = document.getElementById('counter');
const toast = document.getElementById('toast');
const form = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

let current = 0;
let toastTimer;

function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

function closeMenu() {
  nav.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
}

function showSlide(index) {
  current = Math.max(0, Math.min(index, slides.length - 1));
  slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
  links.forEach((link, i) => link.classList.toggle('active', i === current));
  counter.textContent = `${current + 1} / ${slides.length}`;
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === slides.length - 1;
  slides[current].scrollTop = 0;
  closeMenu();
}

function showFromHash() {
  const index = slides.findIndex((slide) => `#${slide.id}` === location.hash);
  showSlide(index === -1 ? 0 : index);
}

function goTo(index) {
  if (index >= 0 && index < slides.length) {
    location.hash = slides[index].id;
  }
}

window.addEventListener('hashchange', showFromHash);
prevBtn.addEventListener('click', () => goTo(current - 1));
nextBtn.addEventListener('click', () => goTo(current + 1));

menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
});

document.addEventListener('keydown', (event) => {
  if (lightbox.open || event.target.matches('input, textarea')) return;
  if (event.key === 'ArrowRight') goTo(current + 1);
  if (event.key === 'ArrowLeft') goTo(current - 1);
  if (event.key === 'Escape') closeMenu();
});

// Show the placeholder text when an image is missing.
document.querySelectorAll('.frame img').forEach((img) => {
  const hide = () => { img.style.display = 'none'; };
  img.addEventListener('error', hide);
  if (img.complete && img.naturalWidth === 0) hide();
});

document.querySelectorAll('[data-pending]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    showToast('This link has not been added yet.');
  });
});

// Profile photo popup. Escape is handled by the <dialog> element itself.
const photoBtn = document.getElementById('photoBtn');
const lightbox = document.getElementById('lightbox');

photoBtn.addEventListener('click', () => {
  if (photoBtn.querySelector('img').naturalWidth === 0) {
    showToast('Photo is not available yet.');
    return;
  }
  lightbox.showModal();
});

document.getElementById('lightboxClose').addEventListener('click', () => lightbox.close());

// A click on the dialog itself means the click was outside the photo.
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = ['name', 'email', 'subject', 'message'].map((id) => document.getElementById(id));
  fields.forEach((field) => {
    const value = field.value.trim();
    const valid = value !== '' && (field.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
    field.setAttribute('aria-invalid', String(!valid));
  });

  const invalid = fields.find((field) => field.getAttribute('aria-invalid') === 'true');
  formStatus.classList.toggle('success', !invalid);
  if (invalid) {
    formStatus.textContent = 'Please fill in all fields with a valid email address.';
    invalid.focus();
    return;
  }

  const [name, email, subject, message] = fields.map((field) => field.value.trim());
  const body = `${message}\n\nFrom: ${name} (${email})`;
  location.href = `mailto:adityawarwatkar12@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  formStatus.textContent = 'Email draft requested. Review it and press Send in your email app.';
  showToast('Opening your email app.');
});

showFromHash();
