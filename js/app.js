/**
 * ЧПУ-Сварка - MIND-BLOWING Landing Page
 * Main Application - GSAP ScrollTrigger Orchestration
 */

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
  // Add loaded class immediately to show content
  document.body.classList.add('loaded');

  // Initialize all systems with error handling
  try { initParticles(); } catch(e) { console.warn('Particles init failed:', e); }
  try { initCursor(); } catch(e) { console.warn('Cursor init failed:', e); }

  // Wait a bit for layout to settle before GSAP animations
  requestAnimationFrame(() => {
    initHeroAnimations();
    initServicesScroll();
    initProcessAnimations();
    initPortfolioEffects();
    initAdvantagesReveal();
    initTestimonialsCarousel();
    initCTABurst();
    initMobileMenu();
    initSmoothScroll();
    initHeaderEffects();

    // Trigger hero entrance after a short delay
    setTimeout(() => {
      triggerHeroEntrance();
    }, 100);
  });
});

// ========== HERO SECTION ==========
function initHeroAnimations() {
  const hero = document.getElementById('hero');
  if (!hero) return;

  const parallaxImg = document.querySelector('.parallax-bg img');
  if (parallaxImg) {
    gsap.to(parallaxImg, {
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: 1
      },
      y: '30%',
      scale: 1.1
    });
  }
}

function triggerHeroEntrance() {
  const tl = gsap.timeline();

  // Title reveal - simpler version without LaserTextReveal
  const heroTitle = document.querySelector('#hero h1');
  if (heroTitle) {
    // Just fade in the title
    gsap.fromTo(heroTitle,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }
    );
  }

  // Subtitle fade in
  const heroSubtitle = document.querySelector('#hero .hero-subtitle');
  if (heroSubtitle) {
    gsap.fromTo(heroSubtitle,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, delay: 0.3, ease: 'power2.out' }
    );
  }

  // CTA buttons
  const heroCTA = document.querySelectorAll('.hero-cta a');
  if (heroCTA.length) {
    gsap.fromTo(heroCTA,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, delay: 0.5, ease: 'power2.out' }
    );
  }

  // Stats
  const heroStats = document.querySelectorAll('.hero-stats > div');
  if (heroStats.length) {
    gsap.fromTo(heroStats,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, delay: 0.7, ease: 'power2.out' }
    );
  }

  // Scroll indicator pulse
  const scrollIndicator = document.querySelector('.scroll-indicator');
  if (scrollIndicator) {
    gsap.to(scrollIndicator, {
      y: 10,
      duration: 1,
      repeat: -1,
      yoyo: true,
      ease: 'power1.inOut',
      delay: 1.5
    });
  }

  // Initial particle burst
  setTimeout(() => {
    const ps = window.getParticleSystem?.();
    if (ps) {
      ps.burst(window.innerWidth / 2, window.innerHeight * 0.4, 40);
    }
  }, 800);
}

// ========== SERVICES SECTION ==========
function initServicesScroll() {
  // DISABLED horizontal scroll - was breaking layout
  // Just add hover effects to cards
  const serviceCards = document.querySelectorAll('.service-card');

  serviceCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      gsap.to(card, { scale: 1.02, duration: 0.3, ease: 'power2.out' });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { scale: 1, duration: 0.3, ease: 'power2.out' });
    });
  });
}

// ========== PROCESS SECTION ==========
function initProcessAnimations() {
  const processSection = document.getElementById('process');
  if (!processSection) return;

  const lineFill = processSection.querySelector('.process-line-fill');

  // Animate the connection line
  if (lineFill) {
    gsap.fromTo(lineFill,
      { width: '0%' },
      {
        width: '100%',
        scrollTrigger: {
          trigger: processSection,
          start: 'top 70%',
          end: 'center center',
          scrub: 1
        }
      }
    );
  }

  // Glow effects on circles - simple enhancement, no hiding
  const glows = processSection.querySelectorAll('.process-glow');
  glows.forEach(glow => {
    ScrollTrigger.create({
      trigger: glow.closest('.process-step'),
      start: 'top 70%',
      onEnter: () => {
        gsap.to(glow, { opacity: 1, duration: 0.5 });
      }
    });
  });
}

// ========== PORTFOLIO EFFECTS ==========
function initPortfolioEffects() {
  const portfolioSection = document.getElementById('portfolio');
  if (!portfolioSection) return;

  const portfolioItems = portfolioSection.querySelectorAll('.portfolio-item');

  // Hover spark effects only - no hiding animations
  portfolioItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      const ps = window.getParticleSystem?.();
      if (ps) {
        const rect = item.getBoundingClientRect();
        ps.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 15);
      }
    });

    // Click to open lightbox
    item.addEventListener('click', () => {
      openLightbox(item);
    });
  });
}

function openLightbox(item) {
  const img = item.querySelector('img');
  if (!img) return;

  const lightbox = document.createElement('div');
  lightbox.className = 'fixed inset-0 z-[100] bg-dark/95 flex items-center justify-center p-4';
  lightbox.style.opacity = '0';

  const title = item.querySelector('h4')?.textContent || '';
  const description = item.querySelector('p')?.textContent || '';

  lightbox.innerHTML = `
    <button class="absolute top-6 right-6 text-white text-4xl hover:text-spark transition-colors z-10" aria-label="Закрыть">
      <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
      </svg>
    </button>
    <div class="max-w-5xl w-full">
      <img src="${img.src}" alt="${img.alt}" class="max-w-full max-h-[80vh] mx-auto object-contain rounded-lg shadow-2xl">
      <div class="text-center mt-6">
        <h3 class="text-white text-2xl font-bold font-heading">${title}</h3>
        <p class="text-metal mt-2">${description}</p>
      </div>
    </div>
  `;

  document.body.appendChild(lightbox);
  document.body.style.overflow = 'hidden';

  // Animate in
  gsap.to(lightbox, { opacity: 1, duration: 0.3 });

  // Close handlers
  const close = () => {
    gsap.to(lightbox, {
      opacity: 0,
      duration: 0.2,
      onComplete: () => {
        lightbox.remove();
        document.body.style.overflow = '';
      }
    });
  };

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.closest('button')) {
      close();
    }
  });

  document.addEventListener('keydown', function escHandler(e) {
    if (e.key === 'Escape') {
      close();
      document.removeEventListener('keydown', escHandler);
    }
  });
}

// ========== ADVANTAGES / BENEFITS REVEAL ==========
function initAdvantagesReveal() {
  // No hiding animations - content always visible
  // Hover effects only
  const benefitsSection = document.getElementById('benefits');
  if (!benefitsSection) return;

  const cards = benefitsSection.querySelectorAll('.benefit-card');
  cards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      gsap.to(card, { scale: 1.02, duration: 0.3 });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { scale: 1, duration: 0.3 });
    });
  });
}

// ========== TESTIMONIALS ==========
function initTestimonialsCarousel() {
  const testimonials = document.getElementById('testimonials');
  if (!testimonials) return;

  const cards = testimonials.querySelectorAll('.testimonial-card');

  // Hover effects only - no hiding
  cards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      gsap.to(card, { y: -5, duration: 0.3, ease: 'power2.out' });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { y: 0, duration: 0.3, ease: 'power2.out' });
    });
  });
}

// ========== CTA BURST ==========
function initCTABurst() {
  const ctaSection = document.getElementById('cta');
  if (!ctaSection) return;

  // Trigger particle explosion when entering CTA - fun effect only
  ScrollTrigger.create({
    trigger: ctaSection,
    start: 'top 70%',
    onEnter: () => {
      const ps = window.getParticleSystem?.();
      if (ps) {
        const rect = ctaSection.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Epic burst
        ps.burst(centerX, centerY, 50);
        setTimeout(() => ps.burst(centerX - 100, centerY, 20), 100);
        setTimeout(() => ps.burst(centerX + 100, centerY, 20), 200);
      }
    },
    once: true
  });
}

// ========== MOBILE MENU ==========
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!menuBtn || !mobileMenu) return;

  let isOpen = false;

  menuBtn.addEventListener('click', () => {
    isOpen = !isOpen;

    if (isOpen) {
      mobileMenu.classList.remove('translate-x-full');
      mobileMenu.classList.add('translate-x-0');
      // Animate menu lines to X
      gsap.to('#menu-line-1', { rotation: 45, y: 8, duration: 0.3 });
      gsap.to('#menu-line-2', { opacity: 0, duration: 0.3 });
      gsap.to('#menu-line-3', { rotation: -45, y: -8, duration: 0.3 });
    } else {
      mobileMenu.classList.add('translate-x-full');
      mobileMenu.classList.remove('translate-x-0');
      // Animate menu lines back
      gsap.to('#menu-line-1', { rotation: 0, y: 0, duration: 0.3 });
      gsap.to('#menu-line-2', { opacity: 1, duration: 0.3 });
      gsap.to('#menu-line-3', { rotation: 0, y: 0, duration: 0.3 });
    }
  });

  // Close on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      isOpen = false;
      mobileMenu.classList.add('translate-x-full');
      mobileMenu.classList.remove('translate-x-0');
      gsap.to('#menu-line-1', { rotation: 0, y: 0, duration: 0.3 });
      gsap.to('#menu-line-2', { opacity: 1, duration: 0.3 });
      gsap.to('#menu-line-3', { rotation: 0, y: 0, duration: 0.3 });
    });
  });
}

// ========== SMOOTH SCROLL ==========
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const header = document.getElementById('header');
      const headerHeight = header ? header.offsetHeight : 0;
      const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    });
  });
}

// ========== HEADER EFFECTS ==========
function initHeaderEffects() {
  const header = document.getElementById('header');
  if (!header) return;

  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;

    // Add/remove shadow
    if (currentScroll > 50) {
      header.classList.add('bg-dark/95', 'backdrop-blur-lg', 'shadow-lg');
    } else {
      header.classList.remove('bg-dark/95', 'backdrop-blur-lg', 'shadow-lg');
    }

    lastScroll = currentScroll;
  });
}

// ========== UTILITY FUNCTIONS ==========

// Track clicks for analytics
document.querySelectorAll('a[href^="tel:"]').forEach(link => {
  link.addEventListener('click', () => {
    console.log('Phone click:', link.href);
    if (typeof gtag !== 'undefined') {
      gtag('event', 'phone_click', {
        'event_category': 'contact',
        'event_label': link.href.replace('tel:', '')
      });
    }
  });
});

document.querySelectorAll('a[href*="wa.me"]').forEach(link => {
  link.addEventListener('click', () => {
    console.log('WhatsApp click:', link.href);
    if (typeof gtag !== 'undefined') {
      gtag('event', 'whatsapp_click', {
        'event_category': 'contact',
        'event_label': 'WhatsApp'
      });
    }
  });
});

// Console branding
console.log('%c🔧 ЧПУ-Сварка', 'color: #ff6b35; font-size: 24px; font-weight: bold;');
console.log('%cПроизводство и дизайн под ключ в Челябинске', 'color: #a0a0a0; font-size: 14px;');
console.log('%c📞 +7 922 751 09 03', 'color: #00f5ff; font-size: 12px;');
