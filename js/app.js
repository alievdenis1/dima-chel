/**
 * ЧПУ-Сварка - Landing Page
 * Simplified - No scroll animations that hide content
 */

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('loaded');

  // Initialize interactions only
  initMobileMenu();
  initSmoothScroll();
  initHeaderEffects();
  initHoverEffects();
  initLightbox();
});

// ========== HOVER EFFECTS ONLY ==========
function initHoverEffects() {
  // Service cards hover
  document.querySelectorAll('.service-card, [style*="border-radius: 16px"]').forEach(card => {
    card.addEventListener('mouseenter', () => {
      gsap.to(card, { scale: 1.02, duration: 0.3, ease: 'power2.out' });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { scale: 1, duration: 0.3, ease: 'power2.out' });
    });
  });

  // Portfolio items hover
  document.querySelectorAll('.portfolio-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      const img = item.querySelector('img');
      if (img) {
        gsap.to(img, { scale: 1.1, duration: 0.5, ease: 'power2.out' });
      }
    });
    item.addEventListener('mouseleave', () => {
      const img = item.querySelector('img');
      if (img) {
        gsap.to(img, { scale: 1, duration: 0.5, ease: 'power2.out' });
      }
    });
  });

  // Testimonial cards hover
  document.querySelectorAll('.testimonial-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      gsap.to(card, { y: -5, duration: 0.3, ease: 'power2.out' });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { y: 0, duration: 0.3, ease: 'power2.out' });
    });
  });

  // Benefit cards hover
  document.querySelectorAll('.benefit-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      gsap.to(card, { scale: 1.02, duration: 0.3 });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { scale: 1, duration: 0.3 });
    });
  });
}

// ========== LIGHTBOX ==========
function initLightbox() {
  document.querySelectorAll('.portfolio-item').forEach(item => {
    item.addEventListener('click', () => openLightbox(item));
  });
}

function openLightbox(item) {
  const img = item.querySelector('img');
  if (!img) return;

  const lightbox = document.createElement('div');
  lightbox.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(10,10,15,0.95);display:flex;align-items:center;justify-content:center;padding:20px;opacity:0;transition:opacity 0.3s;';

  const title = item.querySelector('h4')?.textContent || '';
  const description = item.querySelector('p')?.textContent || '';

  lightbox.innerHTML = `
    <button style="position:absolute;top:20px;right:20px;background:none;border:none;color:white;font-size:40px;cursor:pointer;z-index:10;" aria-label="Закрыть">&times;</button>
    <div style="max-width:900px;width:100%;text-align:center;">
      <img src="${img.src}" alt="${img.alt}" style="max-width:100%;max-height:80vh;object-fit:contain;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,0.5);">
      <h3 style="color:white;font-size:24px;font-weight:bold;margin-top:20px;font-family:'Unbounded',sans-serif;">${title}</h3>
      <p style="color:#c0c0c0;margin-top:8px;">${description}</p>
    </div>
  `;

  document.body.appendChild(lightbox);
  document.body.style.overflow = 'hidden';

  // Fade in
  requestAnimationFrame(() => {
    lightbox.style.opacity = '1';
  });

  // Close handlers
  const close = () => {
    lightbox.style.opacity = '0';
    setTimeout(() => {
      lightbox.remove();
      document.body.style.overflow = '';
    }, 300);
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
      gsap.to('#menu-line-1', { rotation: 45, y: 8, duration: 0.3 });
      gsap.to('#menu-line-2', { opacity: 0, duration: 0.3 });
      gsap.to('#menu-line-3', { rotation: -45, y: -8, duration: 0.3 });
    } else {
      mobileMenu.classList.add('translate-x-full');
      mobileMenu.classList.remove('translate-x-0');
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

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;

    if (currentScroll > 50) {
      header.style.background = 'rgba(10, 10, 15, 0.95)';
      header.style.backdropFilter = 'blur(20px)';
      header.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.3)';
    } else {
      header.style.background = 'transparent';
      header.style.backdropFilter = 'none';
      header.style.boxShadow = 'none';
    }
  });
}

// ========== ANALYTICS ==========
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
