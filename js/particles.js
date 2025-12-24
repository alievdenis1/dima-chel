/**
 * ЧПУ-Сварка - Система частиц (Сварочные искры)
 * Canvas 2D оптимизированная система с object pooling
 */

class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.life = 0;
    this.maxLife = 0;
    this.size = 0;
    this.color = { r: 255, g: 107, b: 53 }; // spark color
    this.gravity = 0;
    this.drag = 0.98;
    this.active = false;
    this.trail = [];
    this.maxTrail = 0;
    this.type = 'spark'; // spark, ember, smoke
  }

  init(x, y, config = {}) {
    this.x = x;
    this.y = y;

    const angle = config.angle ?? (Math.random() * Math.PI * 2);
    const speed = config.speed ?? (Math.random() * 8 + 4);

    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.life = 1;
    this.maxLife = config.maxLife ?? (Math.random() * 60 + 40);
    this.size = config.size ?? (Math.random() * 3 + 1);
    this.gravity = config.gravity ?? 0.15;
    this.drag = config.drag ?? 0.98;
    this.active = true;
    this.type = config.type ?? 'spark';
    this.maxTrail = config.trail ?? (this.type === 'spark' ? 5 : 0);
    this.trail = [];

    // Color based on type
    if (this.type === 'spark') {
      const hue = Math.random() * 40; // 0-40 = red to yellow-orange
      this.color = this.hslToRgb(hue / 360, 1, 0.6 + Math.random() * 0.3);
    } else if (this.type === 'ember') {
      this.color = { r: 255, g: 80 + Math.random() * 80, b: 20 };
      this.gravity = 0.05;
      this.maxLife *= 2;
    } else if (this.type === 'smoke') {
      const gray = 100 + Math.random() * 50;
      this.color = { r: gray, g: gray, b: gray };
      this.gravity = -0.02;
      this.size *= 3;
      this.drag = 0.95;
    }
  }

  hslToRgb(h, s, l) {
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
  }

  update() {
    if (!this.active) return;

    // Store trail position
    if (this.maxTrail > 0) {
      this.trail.unshift({ x: this.x, y: this.y, life: this.life });
      if (this.trail.length > this.maxTrail) {
        this.trail.pop();
      }
    }

    // Physics
    this.vy += this.gravity;
    this.vx *= this.drag;
    this.vy *= this.drag;

    this.x += this.vx;
    this.y += this.vy;

    // Life decay
    this.life -= 1 / this.maxLife;

    if (this.life <= 0) {
      this.active = false;
    }
  }

  draw(ctx) {
    if (!this.active) return;

    const alpha = this.life;
    const { r, g, b } = this.color;

    // Draw trail
    if (this.trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(this.trail[0].x, this.trail[0].y);

      for (let i = 1; i < this.trail.length; i++) {
        ctx.lineTo(this.trail[i].x, this.trail[i].y);
      }

      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.3})`;
      ctx.lineWidth = this.size * 0.5;
      ctx.stroke();
    }

    // Draw particle
    ctx.beginPath();

    if (this.type === 'spark') {
      // Bright core
      const gradient = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.size * 2
      );
      gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      gradient.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, ${alpha})`);
      gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.fillStyle = gradient;
      ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'ember') {
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.8})`;
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();

      // Glow
      ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${alpha})`;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    } else if (this.type === 'smoke') {
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.2})`;
      ctx.arc(this.x, this.y, this.size * (2 - this.life), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.pool = [];
    this.emitters = [];
    this.mouse = { x: 0, y: 0, active: false };
    this.lastMouse = { x: 0, y: 0 };
    this.isRunning = false;
    this.frameId = null;

    // Performance adaptation
    this.quality = this.detectQuality();
    this.maxParticles = this.quality.maxParticles;
    this.poolSize = this.maxParticles * 2;

    // Initialize pool
    for (let i = 0; i < this.poolSize; i++) {
      this.pool.push(new Particle());
    }

    this.resize();
    this.bindEvents();
  }

  detectQuality() {
    const cores = navigator.hardwareConcurrency || 4;
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isLowPower = navigator.connection?.saveData || false;

    if (isLowPower || cores <= 2) {
      return { maxParticles: 100, effects: 'low' };
    } else if (isMobile || cores <= 4) {
      return { maxParticles: 200, effects: 'medium' };
    } else {
      return { maxParticles: 400, effects: 'high' };
    }
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Set canvas internal size (for sharp rendering)
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;

    // Set CSS size (for correct mouse coordinates)
    this.canvas.style.width = window.innerWidth + 'px';
    this.canvas.style.height = window.innerHeight + 'px';

    // Scale context to match DPR
    this.ctx.scale(dpr, dpr);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    // Mouse tracking for interactive sparks
    document.addEventListener('mousemove', (e) => {
      this.lastMouse.x = this.mouse.x;
      this.lastMouse.y = this.mouse.y;
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.mouse.active = true;
    });

    document.addEventListener('mouseleave', () => {
      this.mouse.active = false;
    });

    // Click burst
    document.addEventListener('click', (e) => {
      if (e.target.closest('a, button, input, [data-no-sparks]')) return;
      this.burst(e.clientX, e.clientY, 20);
    });

    // Hover sparks on specific elements
    document.querySelectorAll('.spark-hover').forEach(el => {
      el.addEventListener('mouseenter', (e) => {
        const rect = el.getBoundingClientRect();
        this.addEmitter('hover', {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          rate: 3,
          element: el
        });
      });

      el.addEventListener('mouseleave', () => {
        this.removeEmitter('hover');
      });
    });
  }

  getParticle() {
    // Try to get from pool
    for (let i = 0; i < this.pool.length; i++) {
      if (!this.pool[i].active) {
        return this.pool[i];
      }
    }

    // If pool exhausted and under limit, create new
    if (this.particles.length < this.maxParticles) {
      const p = new Particle();
      this.pool.push(p);
      return p;
    }

    return null;
  }

  emit(x, y, config = {}) {
    const particle = this.getParticle();
    if (particle) {
      particle.init(x, y, config);
      if (!this.particles.includes(particle)) {
        this.particles.push(particle);
      }
    }
  }

  burst(x, y, count = 30, config = {}) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
      const speed = Math.random() * 10 + 5;
      this.emit(x, y, { ...config, angle, speed });

      // Add some embers
      if (i % 3 === 0) {
        this.emit(x, y, {
          ...config,
          type: 'ember',
          angle: angle + Math.random() * 0.3,
          speed: speed * 0.5
        });
      }
    }

    // Add smoke
    for (let i = 0; i < 5; i++) {
      this.emit(x, y, { type: 'smoke', speed: 1 });
    }
  }

  addEmitter(id, config) {
    this.removeEmitter(id);
    this.emitters.push({ id, ...config, timer: 0 });
  }

  removeEmitter(id) {
    this.emitters = this.emitters.filter(e => e.id !== id);
  }

  updateEmitters() {
    this.emitters.forEach(emitter => {
      emitter.timer++;

      if (emitter.timer % Math.max(1, Math.floor(10 / emitter.rate)) === 0) {
        const offsetX = (Math.random() - 0.5) * 50;
        const offsetY = (Math.random() - 0.5) * 50;

        this.emit(emitter.x + offsetX, emitter.y + offsetY, {
          angle: -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.5,
          speed: Math.random() * 4 + 2,
          type: Math.random() > 0.7 ? 'ember' : 'spark'
        });
      }
    });
  }

  // Ambient falling sparks (like welding slag)
  ambientSparks() {
    if (Math.random() > 0.975 && this.particles.length < this.maxParticles * 0.5) {
      const x = Math.random() * window.innerWidth;
      this.emit(x, -10, {
        angle: Math.PI / 2 + (Math.random() - 0.5) * 0.5,
        speed: Math.random() * 2 + 1,
        gravity: 0.1,
        maxLife: 100 + Math.random() * 50,
        type: Math.random() > 0.8 ? 'ember' : 'spark'
      });
    }
  }

  // Sparks following mouse in hero section
  mouseTrail() {
    if (!this.mouse.active) return;

    const heroSection = document.getElementById('hero');
    if (!heroSection) return;

    const heroRect = heroSection.getBoundingClientRect();
    const isInHero = this.mouse.y >= heroRect.top && this.mouse.y <= heroRect.bottom;

    if (isInHero) {
      const dx = this.mouse.x - this.lastMouse.x;
      const dy = this.mouse.y - this.lastMouse.y;
      const speed = Math.sqrt(dx * dx + dy * dy);

      if (speed > 5 && Math.random() > 0.5) {
        this.emit(this.mouse.x, this.mouse.y, {
          angle: Math.atan2(dy, dx) + Math.PI + (Math.random() - 0.5) * 0.5,
          speed: speed * 0.3 + Math.random() * 2,
          size: Math.random() * 2 + 0.5
        });
      }
    }
  }

  update() {
    // Clear canvas with fade for trail effect (transparent background)
    this.ctx.globalCompositeOperation = 'destination-out';
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    this.ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    this.ctx.globalCompositeOperation = 'source-over';

    // Update emitters
    this.updateEmitters();

    // Ambient effects
    this.ambientSparks();
    this.mouseTrail();

    // Update and draw particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update();
      p.draw(this.ctx);

      // Remove inactive particles from active list
      if (!p.active) {
        this.particles.splice(i, 1);
      }
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.loop();
  }

  stop() {
    this.isRunning = false;
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
    }
  }

  loop() {
    if (!this.isRunning) return;
    this.update();
    this.frameId = requestAnimationFrame(() => this.loop());
  }

  // Public API for external triggers
  triggerBurst(x, y, count = 30) {
    this.burst(x, y, count);
  }

  triggerWeld(x, y, duration = 1000) {
    const emitterId = 'weld-' + Date.now();
    this.addEmitter(emitterId, { x, y, rate: 10 });

    setTimeout(() => {
      this.removeEmitter(emitterId);
    }, duration);
  }
}

// Initialize when DOM ready
let particleSystem = null;

function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) {
    console.warn('Particles canvas not found');
    return null;
  }

  console.log('Canvas found:', canvas.width, 'x', canvas.height);

  particleSystem = new ParticleSystem(canvas);
  particleSystem.start();

  console.log('Particle system started, max particles:', particleSystem.maxParticles);

  // Initial burst
  setTimeout(() => {
    particleSystem.burst(window.innerWidth / 2, window.innerHeight / 3, 50);
    console.log('Initial burst triggered');
  }, 500);

  return particleSystem;
}

// Export for use in other modules
window.ParticleSystem = ParticleSystem;
window.initParticles = initParticles;
window.getParticleSystem = () => particleSystem;
