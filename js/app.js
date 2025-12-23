/**
 * ЧПУ-Сварка Landing Page
 * JavaScript для интерактивности
 */

document.addEventListener('DOMContentLoaded', function() {
  // ========== AOS INITIALIZATION ==========
  AOS.init({
    duration: 800,
    easing: 'ease-out-cubic',
    once: true,
    offset: 100,
    disable: function() {
      return window.innerWidth < 768;
    }
  });

  // ========== MOBILE MENU ==========
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIcon = document.getElementById('menu-icon');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', function() {
      const isOpen = !mobileMenu.classList.contains('hidden');

      if (isOpen) {
        // Close menu
        mobileMenu.classList.add('hidden');
        menuIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>';
      } else {
        // Open menu
        mobileMenu.classList.remove('hidden');
        menuIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>';
      }
    });

    // Close menu when clicking on a link
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', function() {
        mobileMenu.classList.add('hidden');
        menuIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>';
      });
    });
  }

  // ========== STICKY HEADER ==========
  const header = document.getElementById('header');
  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateHeader() {
    const scrollY = window.scrollY;

    // Add shadow when scrolled
    if (scrollY > 50) {
      header.classList.add('shadow-lg');
    } else {
      header.classList.remove('shadow-lg');
    }

    // Hide/show header on scroll (optional - uncomment if needed)
    // if (scrollY > lastScrollY && scrollY > 500) {
    //   header.style.transform = 'translateY(-100%)';
    // } else {
    //   header.style.transform = 'translateY(0)';
    // }

    lastScrollY = scrollY;
    ticking = false;
  }

  window.addEventListener('scroll', function() {
    if (!ticking) {
      window.requestAnimationFrame(updateHeader);
      ticking = true;
    }
  });

  // ========== SMOOTH SCROLL ==========
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');

      // Skip if it's just "#"
      if (href === '#') return;

      const targetElement = document.querySelector(href);

      if (targetElement) {
        e.preventDefault();

        const headerHeight = header ? header.offsetHeight : 0;
        const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ========== PARALLAX EFFECT FOR HERO ==========
  const parallaxBg = document.querySelector('.parallax-bg img');

  if (parallaxBg) {
    let parallaxTicking = false;

    function updateParallax() {
      const scrollY = window.scrollY;
      const heroSection = document.getElementById('hero');

      if (heroSection && scrollY < heroSection.offsetHeight) {
        parallaxBg.style.transform = `translateY(${scrollY * 0.3}px)`;
      }

      parallaxTicking = false;
    }

    window.addEventListener('scroll', function() {
      if (!parallaxTicking) {
        window.requestAnimationFrame(updateParallax);
        parallaxTicking = true;
      }
    });
  }

  // ========== PORTFOLIO LIGHTBOX ==========
  const portfolioItems = document.querySelectorAll('#portfolio .group');

  portfolioItems.forEach(item => {
    item.addEventListener('click', function() {
      const img = this.querySelector('img');
      if (!img) return;

      // Create lightbox
      const lightbox = document.createElement('div');
      lightbox.className = 'fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 cursor-zoom-out';
      lightbox.style.animation = 'fadeIn 0.3s ease-out';

      // Get title and description
      const title = this.querySelector('h4')?.textContent || '';
      const description = this.querySelector('p')?.textContent || '';

      lightbox.innerHTML = `
        <button class="absolute top-4 right-4 text-white text-5xl hover:text-gray-300 transition-colors z-10" aria-label="Закрыть">
          &times;
        </button>
        <div class="max-w-5xl w-full">
          <img src="${img.src}" alt="${img.alt}" class="max-w-full max-h-[80vh] mx-auto object-contain rounded-lg shadow-2xl">
          <div class="text-center mt-4">
            <h3 class="text-white text-xl font-bold">${title}</h3>
            <p class="text-gray-400">${description}</p>
          </div>
        </div>
      `;

      document.body.appendChild(lightbox);
      document.body.style.overflow = 'hidden';

      // Close on click
      lightbox.addEventListener('click', function(e) {
        if (e.target === lightbox || e.target.tagName === 'BUTTON') {
          lightbox.style.animation = 'fadeOut 0.2s ease-out';
          setTimeout(() => {
            lightbox.remove();
            document.body.style.overflow = '';
          }, 200);
        }
      });

      // Close on Escape key
      const handleEscape = function(e) {
        if (e.key === 'Escape') {
          lightbox.click();
          document.removeEventListener('keydown', handleEscape);
        }
      };
      document.addEventListener('keydown', handleEscape);
    });
  });

  // ========== PHONE NUMBER CLICK TRACKING ==========
  document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', function() {
      // Track phone clicks (for analytics)
      console.log('Phone click:', this.href);

      // If Google Analytics is available
      if (typeof gtag !== 'undefined') {
        gtag('event', 'phone_click', {
          'event_category': 'contact',
          'event_label': this.href.replace('tel:', '')
        });
      }
    });
  });

  // ========== WHATSAPP CLICK TRACKING ==========
  document.querySelectorAll('a[href*="wa.me"]').forEach(link => {
    link.addEventListener('click', function() {
      console.log('WhatsApp click:', this.href);

      if (typeof gtag !== 'undefined') {
        gtag('event', 'whatsapp_click', {
          'event_category': 'contact',
          'event_label': 'WhatsApp'
        });
      }
    });
  });

  // ========== SCROLL REVEAL FOR STATS (if needed) ==========
  function animateValue(element, start, end, duration) {
    let startTimestamp = null;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      element.textContent = Math.floor(progress * (end - start) + start);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }

  // ========== FORM VALIDATION (if form is added later) ==========
  const contactForm = document.getElementById('contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();

      // Basic validation
      const name = this.querySelector('[name="name"]');
      const phone = this.querySelector('[name="phone"]');
      const message = this.querySelector('[name="message"]');

      let isValid = true;

      if (name && !name.value.trim()) {
        isValid = false;
        name.classList.add('border-red-500');
      }

      if (phone && !phone.value.trim()) {
        isValid = false;
        phone.classList.add('border-red-500');
      }

      if (isValid) {
        // Submit form
        console.log('Form submitted');
        // Add your form submission logic here
      }
    });
  }

  // ========== LAZY LOADING FOR IMAGES ==========
  if ('loading' in HTMLImageElement.prototype) {
    // Browser supports native lazy loading
    document.querySelectorAll('img[data-src]').forEach(img => {
      img.src = img.dataset.src;
    });
  } else {
    // Fallback for older browsers
    const lazyImages = document.querySelectorAll('img[data-src]');

    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          observer.unobserve(img);
        }
      });
    });

    lazyImages.forEach(img => imageObserver.observe(img));
  }

  // ========== PRELOADER (optional) ==========
  const preloader = document.getElementById('preloader');

  if (preloader) {
    window.addEventListener('load', function() {
      preloader.style.opacity = '0';
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 300);
    });
  }

  // ========== CONSOLE GREETING ==========
  console.log('%c🔧 ЧПУ-Сварка', 'color: #1e40af; font-size: 24px; font-weight: bold;');
  console.log('%cПроизводство и дизайн под ключ в Челябинске', 'color: #64748b; font-size: 14px;');
  console.log('%c📞 +7 922 751 09 03', 'color: #f97316; font-size: 12px;');
});

// ========== CSS ANIMATIONS (injected) ==========
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes fadeOut {
    from { opacity: 1; }
    to { opacity: 0; }
  }

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;
document.head.appendChild(style);
