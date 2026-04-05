/* ============================================================
   LUMIÈRE & AMOUR — Wedding Planner
   script.js — Vanilla JavaScript
   ============================================================ */

'use strict';

/* ==========================================
   1. NAVIGATION — scroll + hamburger menu
   ========================================== */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

// Sticky nav: add .scrolled class after scrolling past hero
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

// Hamburger toggle
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
  // Accessibility
  const expanded = hamburger.classList.contains('active');
  hamburger.setAttribute('aria-expanded', expanded);
});

// Close mobile menu when a nav link is clicked
navLinks.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
  });
});

// Smooth scroll for all anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navHeight = navbar.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});


/* ==========================================
   2. FADE-IN ON SCROLL (Intersection Observer)
   ========================================== */
const fadeEls = document.querySelectorAll('.fade-in');

const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger delay for siblings in the same parent grid
      const siblings = Array.from(entry.target.parentElement.querySelectorAll('.fade-in'));
      const index = siblings.indexOf(entry.target);
      entry.target.style.transitionDelay = `${index * 0.1}s`;
      entry.target.classList.add('visible');
      fadeObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

fadeEls.forEach(el => fadeObserver.observe(el));


/* ==========================================
   3. GALLERY LIGHTBOX
   ========================================== */

// Gallery data (matches index.html image order)
const galleryData = [
  { src: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=85', caption: 'Château de Vaux' },
  { src: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1200&q=85', caption: 'Décoration florale' },
  { src: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1200&q=85', caption: 'Cérémonie laïque' },
  { src: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1200&q=85', caption: 'Pâtisserie sur-mesure' },
  { src: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=1200&q=85', caption: "Table d'honneur" },
  { src: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=1200&q=85', caption: 'Bouquet de mariée' },
];

const lightbox        = document.getElementById('lightbox');
const lightboxImg     = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose   = document.getElementById('lightboxClose');
const lightboxPrev    = document.getElementById('lightboxPrev');
const lightboxNext    = document.getElementById('lightboxNext');

let currentIndex = 0;

// Open lightbox
function openLightbox(index) {
  currentIndex = index;
  showLightboxItem(currentIndex);
  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

// Close lightbox
function closeLightbox() {
  lightbox.classList.remove('active');
  document.body.style.overflow = '';
}

// Show image by index
function showLightboxItem(index) {
  const item = galleryData[index];
  lightboxImg.src = item.src;
  lightboxImg.alt = item.caption;
  lightboxCaption.textContent = item.caption;
}

// Navigate
function prevImage() {
  currentIndex = (currentIndex - 1 + galleryData.length) % galleryData.length;
  showLightboxItem(currentIndex);
}
function nextImage() {
  currentIndex = (currentIndex + 1) % galleryData.length;
  showLightboxItem(currentIndex);
}

// Attach events to gallery items
document.querySelectorAll('.gallery__item').forEach(item => {
  item.addEventListener('click', () => {
    const index = parseInt(item.dataset.index, 10);
    openLightbox(index);
  });
  // Keyboard support
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'button');
  item.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      openLightbox(parseInt(item.dataset.index, 10));
    }
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', prevImage);
lightboxNext.addEventListener('click', nextImage);

// Close on backdrop click
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('active')) return;
  if (e.key === 'Escape')      closeLightbox();
  if (e.key === 'ArrowLeft')   prevImage();
  if (e.key === 'ArrowRight')  nextImage();
});


/* ==========================================
   4. BUDGET CALCULATOR
   ========================================== */
const guestsRange  = document.getElementById('guests');
const guestsVal    = document.getElementById('guestsVal');
const seasonSelect = document.getElementById('season');
const budgetAmount = document.getElementById('budgetAmount');
const checkboxes   = document.querySelectorAll('.budget__checks input[type="checkbox"]');

// Cost per guest for catering base
const COST_PER_GUEST = 95; // euros

function calculateBudget() {
  const guests       = parseInt(guestsRange.value, 10);
  const seasonFactor = parseFloat(seasonSelect.value);

  // Sum of selected services (fixed costs)
  let serviceCost = 0;
  checkboxes.forEach(cb => {
    if (cb.checked) {
      serviceCost += parseInt(cb.dataset.cost, 10);
    }
  });

  // Variable cost (catering scales with guests)
  const variableCost = guests * COST_PER_GUEST;

  // Total with seasonal factor
  const total = Math.round((serviceCost + variableCost) * seasonFactor);

  // Format as currency
  const formatted = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(total);

  // Animate the number change
  budgetAmount.style.transform = 'scale(0.95)';
  budgetAmount.style.opacity   = '0.6';
  setTimeout(() => {
    budgetAmount.textContent     = formatted;
    budgetAmount.style.transform = 'scale(1)';
    budgetAmount.style.opacity   = '1';
  }, 180);
}

// Update slider display
guestsRange.addEventListener('input', () => {
  guestsVal.textContent = guestsRange.value;
  calculateBudget();
});

// Season or checkbox change
seasonSelect.addEventListener('change', calculateBudget);
checkboxes.forEach(cb => cb.addEventListener('change', calculateBudget));

// Initialize on load
calculateBudget();


/* ==========================================
   5. CONTACT FORM VALIDATION
   ========================================== */
const contactForm   = document.getElementById('contactForm');
const nameInput     = document.getElementById('name');
const emailInput    = document.getElementById('email');
const messageInput  = document.getElementById('message');
const nameError     = document.getElementById('nameError');
const emailError    = document.getElementById('emailError');
const messageError  = document.getElementById('messageError');
const formSuccess   = document.getElementById('formSuccess');

// Helper: show or hide error
function setError(el, msg) {
  el.textContent = msg;
  if (msg) {
    el.classList.add('show');
  } else {
    el.classList.remove('show');
  }
}

// Email regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validate individual fields on blur for real-time feedback
nameInput.addEventListener('blur', () => {
  if (!nameInput.value.trim()) {
    setError(nameError, 'Veuillez entrer votre nom.');
  } else {
    setError(nameError, '');
  }
});

emailInput.addEventListener('blur', () => {
  if (!emailInput.value.trim()) {
    setError(emailError, 'Veuillez entrer votre email.');
  } else if (!emailRegex.test(emailInput.value.trim())) {
    setError(emailError, 'Format d\'email invalide.');
  } else {
    setError(emailError, '');
  }
});

messageInput.addEventListener('blur', () => {
  if (!messageInput.value.trim()) {
    setError(messageError, 'Veuillez écrire un message.');
  } else {
    setError(messageError, '');
  }
});

// Form submit
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  let valid = true;

  // Name
  if (!nameInput.value.trim()) {
    setError(nameError, 'Veuillez entrer votre nom.');
    valid = false;
  } else {
    setError(nameError, '');
  }

  // Email
  if (!emailInput.value.trim()) {
    setError(emailError, 'Veuillez entrer votre email.');
    valid = false;
  } else if (!emailRegex.test(emailInput.value.trim())) {
    setError(emailError, "Format d'email invalide.");
    valid = false;
  } else {
    setError(emailError, '');
  }

  // Message
  if (!messageInput.value.trim()) {
    setError(messageError, 'Veuillez écrire un message.');
    valid = false;
  } else {
    setError(messageError, '');
  }

  if (valid) {
    // Simulate sending (replace with real fetch/API call)
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Envoi en cours…';
    submitBtn.disabled    = true;

    setTimeout(() => {
      formSuccess.classList.add('show');
      contactForm.reset();
      submitBtn.textContent = 'Envoyer ma demande';
      submitBtn.disabled    = false;

      // Hide success after 6s
      setTimeout(() => formSuccess.classList.remove('show'), 6000);
    }, 1200);
  }
});