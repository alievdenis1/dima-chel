/**
 * ЧПУ-Сварка - Кастомный курсор
 * Магнитный эффект + искры при движении
 */

class CustomCursor {
  constructor() {
    this.cursor = document.getElementById('cursor');
    this.cursorDot = document.getElementById('cursor-dot');
    this.cursorRing = document.getElementById('cursor-ring');

    if (!this.cursor || !this.cursorDot || !this.cursorRing) {
      console.warn('Custom cursor elements not found');
      return;
    }

    this.pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.target = { x: this.pos.x, y: this.pos.y };
    this.velocity = { x: 0, y: 0 };

    this.isHovering = false;
    this.isClicking = false;
    this.magnetTarget = null;
    this.magnetStrength = 0.3;

    this.state = 'default'; // default, hover, click, drag
    this.scale = 1;
    this.opacity = 1;

    this.init();
  }

  init() {
    // Hide default cursor
    document.body.style.cursor = 'none';

    // Track mouse movement
    document.addEventListener('mousemove', (e) => this.onMouseMove(e));
    document.addEventListener('mouseenter', () => this.show());
    document.addEventListener('mouseleave', () => this.hide());

    // Click states
    document.addEventListener('mousedown', () => this.onMouseDown());
    document.addEventListener('mouseup', () => this.onMouseUp());

    // Setup magnetic elements
    this.setupMagneticElements();

    // Setup hover states
    this.setupHoverStates();

    // Start animation loop
    this.animate();
  }

  setupMagneticElements() {
    const magneticElements = document.querySelectorAll('.magnetic, .btn-primary, .btn-secondary, [data-magnetic]');

    magneticElements.forEach(el => {
      el.addEventListener('mouseenter', (e) => {
        this.magnetTarget = el;
        this.setState('hover');
      });

      el.addEventListener('mouseleave', () => {
        this.magnetTarget = null;
        this.setState('default');
        this.resetMagneticElement(el);
      });

      el.addEventListener('mousemove', (e) => {
        if (this.magnetTarget === el) {
          this.applyMagneticEffect(el, e);
        }
      });
    });
  }

  setupHoverStates() {
    // Links and buttons
    const hoverElements = document.querySelectorAll('a, button, [data-cursor="pointer"]');
    hoverElements.forEach(el => {
      el.style.cursor = 'none';

      el.addEventListener('mouseenter', () => {
        if (!this.magnetTarget) {
          this.setState('hover');
        }
      });

      el.addEventListener('mouseleave', () => {
        if (!this.magnetTarget) {
          this.setState('default');
        }
      });
    });

    // Text areas
    const textElements = document.querySelectorAll('input, textarea, [data-cursor="text"]');
    textElements.forEach(el => {
      el.addEventListener('mouseenter', () => this.setState('text'));
      el.addEventListener('mouseleave', () => this.setState('default'));
    });

    // Portfolio items - expand cursor
    const portfolioItems = document.querySelectorAll('#portfolio .group, [data-cursor="expand"]');
    portfolioItems.forEach(el => {
      el.style.cursor = 'none';

      el.addEventListener('mouseenter', () => this.setState('expand'));
      el.addEventListener('mouseleave', () => this.setState('default'));
    });
  }

  applyMagneticEffect(el, e) {
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = e.clientX - centerX;
    const deltaY = e.clientY - centerY;

    // Move element towards cursor
    const moveX = deltaX * this.magnetStrength;
    const moveY = deltaY * this.magnetStrength;

    gsap.to(el, {
      x: moveX,
      y: moveY,
      duration: 0.3,
      ease: 'power2.out'
    });

    // Move cursor towards element center
    this.target.x = e.clientX + (centerX - e.clientX) * 0.2;
    this.target.y = e.clientY + (centerY - e.clientY) * 0.2;
  }

  resetMagneticElement(el) {
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.5,
      ease: 'elastic.out(1, 0.3)'
    });
  }

  onMouseMove(e) {
    this.target.x = e.clientX;
    this.target.y = e.clientY;
  }

  onMouseDown() {
    this.isClicking = true;
    this.setState('click');

    gsap.to(this.cursorDot, {
      scale: 0.5,
      duration: 0.1
    });

    gsap.to(this.cursorRing, {
      scale: 0.8,
      duration: 0.1
    });
  }

  onMouseUp() {
    this.isClicking = false;
    this.setState(this.isHovering ? 'hover' : 'default');

    gsap.to(this.cursorDot, {
      scale: 1,
      duration: 0.2,
      ease: 'elastic.out(1, 0.3)'
    });

    gsap.to(this.cursorRing, {
      scale: 1,
      duration: 0.2,
      ease: 'elastic.out(1, 0.3)'
    });
  }

  setState(state) {
    this.state = state;

    // Remove all state classes
    this.cursor.classList.remove('cursor-hover', 'cursor-click', 'cursor-expand', 'cursor-text');

    switch(state) {
      case 'hover':
        this.isHovering = true;
        this.cursor.classList.add('cursor-hover');
        gsap.to(this.cursorRing, {
          scale: 1.5,
          borderColor: 'rgba(255, 107, 53, 0.8)',
          duration: 0.3,
          ease: 'power2.out'
        });
        gsap.to(this.cursorDot, {
          scale: 0.5,
          backgroundColor: '#ff6b35',
          duration: 0.3
        });
        break;

      case 'expand':
        this.cursor.classList.add('cursor-expand');
        gsap.to(this.cursorRing, {
          scale: 3,
          borderColor: 'rgba(255, 255, 255, 0.3)',
          duration: 0.4,
          ease: 'power2.out'
        });
        gsap.to(this.cursorDot, {
          scale: 2,
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
          duration: 0.3
        });
        break;

      case 'text':
        this.cursor.classList.add('cursor-text');
        gsap.to(this.cursorRing, {
          scaleX: 0.1,
          scaleY: 1.5,
          borderRadius: '2px',
          duration: 0.3
        });
        break;

      case 'click':
        this.cursor.classList.add('cursor-click');
        break;

      default:
        this.isHovering = false;
        gsap.to(this.cursorRing, {
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          borderRadius: '50%',
          borderColor: 'rgba(255, 255, 255, 0.5)',
          duration: 0.3,
          ease: 'power2.out'
        });
        gsap.to(this.cursorDot, {
          scale: 1,
          backgroundColor: '#ff6b35',
          duration: 0.3
        });
    }
  }

  show() {
    gsap.to(this.cursor, {
      opacity: 1,
      duration: 0.3
    });
  }

  hide() {
    gsap.to(this.cursor, {
      opacity: 0,
      duration: 0.3
    });
  }

  animate() {
    // Smooth follow with easing
    const ease = 0.15;
    const ringEase = 0.08;

    // Calculate velocity for particle effects
    this.velocity.x = this.target.x - this.pos.x;
    this.velocity.y = this.target.y - this.pos.y;

    // Update dot position (faster)
    this.pos.x += this.velocity.x * ease;
    this.pos.y += this.velocity.y * ease;

    // Apply positions
    gsap.set(this.cursorDot, {
      x: this.pos.x,
      y: this.pos.y
    });

    // Ring follows with more lag
    gsap.set(this.cursorRing, {
      x: this.pos.x + this.velocity.x * (1 - ringEase),
      y: this.pos.y + this.velocity.y * (1 - ringEase)
    });

    // Continue loop
    requestAnimationFrame(() => this.animate());
  }

  // Get cursor velocity for external use (particles)
  getVelocity() {
    return this.velocity;
  }

  getPosition() {
    return this.pos;
  }
}

// Cursor spark trail - integrates with particle system
class CursorSparkTrail {
  constructor(cursor) {
    this.cursor = cursor;
    this.lastPos = { x: 0, y: 0 };
    this.particleSystem = null;
    this.isActive = false;
    this.heroSection = document.getElementById('hero');
  }

  setParticleSystem(ps) {
    this.particleSystem = ps;
  }

  start() {
    this.isActive = true;
    this.update();
  }

  stop() {
    this.isActive = false;
  }

  update() {
    if (!this.isActive || !this.particleSystem || !this.cursor) {
      if (this.isActive) requestAnimationFrame(() => this.update());
      return;
    }

    const pos = this.cursor.getPosition();
    const velocity = this.cursor.getVelocity();
    const speed = Math.sqrt(velocity.x ** 2 + velocity.y ** 2);

    // Only emit in hero section and when moving fast enough
    if (this.heroSection) {
      const heroRect = this.heroSection.getBoundingClientRect();
      const isInHero = pos.y >= heroRect.top && pos.y <= heroRect.bottom;

      if (isInHero && speed > 8) {
        // Emit sparks based on speed
        const emitCount = Math.min(Math.floor(speed / 10), 3);

        for (let i = 0; i < emitCount; i++) {
          const angle = Math.atan2(velocity.y, velocity.x) + Math.PI;
          const spread = (Math.random() - 0.5) * 0.8;

          this.particleSystem.emit(pos.x, pos.y, {
            angle: angle + spread,
            speed: speed * 0.2 + Math.random() * 3,
            size: Math.random() * 1.5 + 0.5,
            maxLife: 30 + Math.random() * 20,
            type: Math.random() > 0.8 ? 'ember' : 'spark'
          });
        }
      }
    }

    this.lastPos.x = pos.x;
    this.lastPos.y = pos.y;

    requestAnimationFrame(() => this.update());
  }
}

// Initialize
let customCursor = null;
let cursorTrail = null;

function initCursor() {
  // Only on desktop
  if (window.innerWidth < 1024 || 'ontouchstart' in window) {
    return null;
  }

  customCursor = new CustomCursor();

  // Setup spark trail if particle system exists
  cursorTrail = new CursorSparkTrail(customCursor);

  // Connect to particle system when available
  const checkParticles = setInterval(() => {
    const ps = window.getParticleSystem?.();
    if (ps) {
      cursorTrail.setParticleSystem(ps);
      cursorTrail.start();
      clearInterval(checkParticles);
    }
  }, 100);

  // Clear interval after 5 seconds if not found
  setTimeout(() => clearInterval(checkParticles), 5000);

  return customCursor;
}

// Export
window.CustomCursor = CustomCursor;
window.initCursor = initCursor;
window.getCursor = () => customCursor;
