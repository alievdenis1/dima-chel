/**
 * ЧПУ-Сварка - Landing Page
 * Visual effects without scroll-hiding animations
 */

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('loaded');
  console.log('App initialized');

  // Initialize visual effects
  try {
    const ps = initParticles();
    console.log('Particles initialized:', ps ? 'OK' : 'FAILED');
  } catch(e) { console.warn('Particles init failed:', e); }

  try {
    const cursor = initCursor();
    console.log('Cursor initialized:', cursor ? 'OK' : 'Skipped (mobile/touch)');
  } catch(e) { console.warn('Cursor init failed:', e); }

  // Initialize interactions
  initMobileMenu();
  initSmoothScroll();
  initHeaderEffects();
  initHoverEffects();
  initLightbox();

  // Initialize animations (non-hiding)
  initHeroAnimations();
  initLaserLine();
  initStatsCounter();
  initProcessLineAnimation();
  initPortfolioSparks();
});

// ========== HERO ANIMATIONS ==========
function initHeroAnimations() {
  // Initial particle burst
  setTimeout(() => {
    const ps = window.getParticleSystem?.();
    if (ps) {
      ps.burst(window.innerWidth / 2, window.innerHeight * 0.35, 50);
    }
  }, 800);

  // Scroll indicator pulse
  const scrollIndicator = document.querySelector('.scroll-indicator');
  if (scrollIndicator) {
    gsap.to(scrollIndicator, {
      y: 10,
      duration: 1,
      repeat: -1,
      yoyo: true,
      ease: 'power1.inOut'
    });
  }
}

// ========== LASER LINE ANIMATION ==========
function initLaserLine() {
  const laserLine = document.getElementById('laser-line');
  const laserSpark = document.getElementById('laser-spark');

  if (!laserLine) return;

  // Animate laser line width
  gsap.fromTo(laserLine,
    { width: 0 },
    {
      width: '100%',
      maxWidth: '400px',
      duration: 1.5,
      delay: 0.5,
      ease: 'power2.inOut',
      onUpdate: function() {
        // Emit sparks during animation
        if (Math.random() > 0.7) {
          const ps = window.getParticleSystem?.();
          if (ps && laserSpark) {
            const rect = laserSpark.getBoundingClientRect();
            ps.emit(rect.left + rect.width / 2, rect.top + rect.height / 2, {
              angle: -Math.PI / 2 + (Math.random() - 0.5) * Math.PI,
              speed: Math.random() * 5 + 2,
              type: 'spark'
            });
          }
        }
      }
    }
  );

  // Spark glow pulse
  if (laserSpark) {
    gsap.to(laserSpark, {
      scale: 1.3,
      opacity: 0.8,
      duration: 0.5,
      repeat: -1,
      yoyo: true,
      ease: 'power1.inOut',
      delay: 2
    });
  }
}

// ========== STATS COUNTER ANIMATION ==========
function initStatsCounter() {
  const statNumbers = document.querySelectorAll('.stat-number');

  statNumbers.forEach(stat => {
    const targetValue = parseFloat(stat.dataset.value) || 0;
    const isDecimal = targetValue % 1 !== 0;

    // Create ScrollTrigger for counting animation
    ScrollTrigger.create({
      trigger: stat,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.fromTo(stat,
          { innerText: 0 },
          {
            innerText: targetValue,
            duration: 2,
            ease: 'power2.out',
            snap: isDecimal ? 0.1 : 1,
            onUpdate: function() {
              const current = parseFloat(stat.innerText);
              stat.innerText = isDecimal ? current.toFixed(1) : Math.round(current);
            },
            onComplete: () => {
              stat.innerText = isDecimal ? targetValue.toFixed(1) : targetValue;
              // Burst on complete
              const ps = window.getParticleSystem?.();
              if (ps) {
                const rect = stat.getBoundingClientRect();
                ps.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 15);
              }
            }
          }
        );
      }
    });
  });
}

// ========== PROCESS LINE ANIMATION ==========
function initProcessLineAnimation() {
  const processSection = document.getElementById('process');
  if (!processSection) return;

  const lineFill = processSection.querySelector('.process-line-fill');
  const processGlows = processSection.querySelectorAll('.process-glow');

  if (lineFill) {
    ScrollTrigger.create({
      trigger: processSection,
      start: 'top 70%',
      end: 'bottom 50%',
      onEnter: () => {
        // Animate line fill
        gsap.to(lineFill, {
          width: '100%',
          duration: 2,
          ease: 'power2.inOut'
        });

        // Animate glows sequentially
        processGlows.forEach((glow, index) => {
          gsap.to(glow, {
            opacity: 1,
            duration: 0.5,
            delay: 0.6 * (index + 1)
          });
        });
      }
    });
  }
}

// ========== PORTFOLIO SPARKS ==========
function initPortfolioSparks() {
  document.querySelectorAll('.portfolio-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      const ps = window.getParticleSystem?.();
      if (ps) {
        const rect = item.getBoundingClientRect();
        // Emit welding sparks from corners
        for (let i = 0; i < 8; i++) {
          ps.emit(
            rect.left + Math.random() * rect.width,
            rect.top + Math.random() * 20,
            {
              angle: Math.PI / 2 + (Math.random() - 0.5) * 0.5,
              speed: Math.random() * 3 + 1,
              type: Math.random() > 0.5 ? 'spark' : 'ember'
            }
          );
        }
      }
    });
  });
}

// ========== HOVER EFFECTS ==========
function initHoverEffects() {
  // Service cards hover
  document.querySelectorAll('.service-card, [style*="border-radius: 16px"][style*="background"]').forEach(card => {
    if (card.closest('#services') || card.closest('#benefits')) {
      card.addEventListener('mouseenter', () => {
        gsap.to(card, { scale: 1.02, duration: 0.3, ease: 'power2.out' });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, { scale: 1, duration: 0.3, ease: 'power2.out' });
      });
    }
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

  // CTA buttons glow effect
  document.querySelectorAll('.btn-primary').forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      gsap.to(btn, {
        boxShadow: '0 10px 40px rgba(255, 107, 53, 0.5)',
        duration: 0.3
      });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, {
        boxShadow: '0 4px 15px rgba(255, 107, 53, 0.3)',
        duration: 0.3
      });
    });
  });

  // Process steps hover
  document.querySelectorAll('.process-step').forEach(step => {
    const circle = step.querySelector('div[style*="border-radius: 50%"]');
    if (circle) {
      step.addEventListener('mouseenter', () => {
        gsap.to(circle, { scale: 1.1, duration: 0.3, ease: 'back.out(1.7)' });
      });
      step.addEventListener('mouseleave', () => {
        gsap.to(circle, { scale: 1, duration: 0.3 });
      });
    }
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

  // Spark burst on open
  const ps = window.getParticleSystem?.();
  if (ps) {
    ps.burst(window.innerWidth / 2, window.innerHeight / 2, 30);
  }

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
  const closeBtn = document.getElementById('mobile-menu-close');

  if (!menuBtn || !mobileMenu) return;

  let isOpen = false;

  const openMenu = () => {
    isOpen = true;
    mobileMenu.classList.remove('translate-x-full');
    mobileMenu.classList.add('translate-x-0');
    document.body.style.overflow = 'hidden';
    gsap.to('#menu-line-1', { rotation: 45, y: 8, duration: 0.3 });
    gsap.to('#menu-line-2', { opacity: 0, duration: 0.3 });
    gsap.to('#menu-line-3', { rotation: -45, y: -8, duration: 0.3 });
  };

  const closeMenu = () => {
    isOpen = false;
    mobileMenu.classList.add('translate-x-full');
    mobileMenu.classList.remove('translate-x-0');
    document.body.style.overflow = '';
    gsap.to('#menu-line-1', { rotation: 0, y: 0, duration: 0.3 });
    gsap.to('#menu-line-2', { opacity: 1, duration: 0.3 });
    gsap.to('#menu-line-3', { rotation: 0, y: 0, duration: 0.3 });
  };

  // Toggle on hamburger click
  menuBtn.addEventListener('click', () => {
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Close on X button click
  if (closeBtn) {
    closeBtn.addEventListener('click', closeMenu);
  }

  // Close on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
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
