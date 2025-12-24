/**
 * ЧПУ-Сварка - Визуальные эффекты
 * Лазер, жидкий металл, glitch
 */

// ========== LASER BEAM EFFECT ==========
class LaserBeam {
  constructor() {
    this.svg = null;
    this.path = null;
    this.glow = null;
    this.isAnimating = false;
  }

  create(startX, startY, endX, endY, container = document.body) {
    // Create SVG element
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('class', 'laser-svg absolute inset-0 w-full h-full pointer-events-none z-30');
    this.svg.style.overflow = 'visible';

    // Create glow filter if not exists
    const filterId = 'laser-glow-' + Date.now();
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
      <filter id="${filterId}" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur1"/>
        <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur2"/>
        <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="blur3"/>
        <feMerge>
          <feMergeNode in="blur3"/>
          <feMergeNode in="blur2"/>
          <feMergeNode in="blur1"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    `;
    this.svg.appendChild(defs);

    // Create laser path
    const pathD = `M${startX},${startY} L${endX},${endY}`;

    // Outer glow
    this.glow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    this.glow.setAttribute('d', pathD);
    this.glow.setAttribute('stroke', '#00f5ff');
    this.glow.setAttribute('stroke-width', '8');
    this.glow.setAttribute('fill', 'none');
    this.glow.setAttribute('filter', `url(#${filterId})`);
    this.glow.setAttribute('opacity', '0.5');

    // Main laser line
    this.path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    this.path.setAttribute('d', pathD);
    this.path.setAttribute('stroke', '#ffffff');
    this.path.setAttribute('stroke-width', '2');
    this.path.setAttribute('fill', 'none');
    this.path.setAttribute('stroke-linecap', 'round');

    // Calculate path length for animation
    const length = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
    this.path.style.strokeDasharray = length;
    this.path.style.strokeDashoffset = length;
    this.glow.style.strokeDasharray = length;
    this.glow.style.strokeDashoffset = length;

    this.svg.appendChild(this.glow);
    this.svg.appendChild(this.path);
    container.appendChild(this.svg);

    return this;
  }

  animate(duration = 1, onComplete = null) {
    if (!this.path || this.isAnimating) return;

    this.isAnimating = true;

    const tl = gsap.timeline({
      onComplete: () => {
        this.isAnimating = false;
        if (onComplete) onComplete();
      }
    });

    tl.to([this.path, this.glow], {
      strokeDashoffset: 0,
      duration: duration,
      ease: 'power2.inOut'
    });

    // Flicker effect
    tl.to([this.path, this.glow], {
      opacity: 0.3,
      duration: 0.05,
      yoyo: true,
      repeat: 5
    }, '-=0.3');

    return tl;
  }

  fadeOut(duration = 0.3) {
    return gsap.to(this.svg, {
      opacity: 0,
      duration: duration,
      onComplete: () => this.destroy()
    });
  }

  destroy() {
    if (this.svg && this.svg.parentNode) {
      this.svg.parentNode.removeChild(this.svg);
    }
  }
}

// ========== TEXT REVEAL WITH LASER ==========
class LaserTextReveal {
  constructor(element) {
    this.element = element;
    this.originalText = element.textContent;
    this.chars = [];
    this.isRevealed = false;
  }

  prepare() {
    // Split text into characters
    this.element.innerHTML = '';
    const text = this.originalText;

    for (let i = 0; i < text.length; i++) {
      const char = document.createElement('span');
      char.textContent = text[i] === ' ' ? '\u00A0' : text[i];
      char.className = 'inline-block opacity-0';
      char.style.textShadow = 'none';
      this.element.appendChild(char);
      this.chars.push(char);
    }

    return this;
  }

  reveal(duration = 2) {
    if (this.isRevealed) return;
    this.isRevealed = true;

    const tl = gsap.timeline();

    // Reveal chars with stagger
    tl.to(this.chars, {
      opacity: 1,
      duration: 0.1,
      stagger: {
        each: duration / this.chars.length,
        ease: 'none'
      },
      onUpdate: function() {
        // Add glow to currently revealing char
        const progress = this.progress();
        const currentIndex = Math.floor(progress * this.targets().length);
        const currentChar = this.targets()[currentIndex];

        if (currentChar) {
          currentChar.style.textShadow = '0 0 20px #00f5ff, 0 0 40px #00f5ff';
          setTimeout(() => {
            currentChar.style.textShadow = 'none';
          }, 100);
        }
      }
    });

    // Final flash
    tl.to(this.element, {
      textShadow: '0 0 30px rgba(0, 245, 255, 0.5)',
      duration: 0.2,
      yoyo: true,
      repeat: 1
    });

    return tl;
  }
}

// ========== GLITCH EFFECT ==========
class GlitchEffect {
  constructor(element) {
    this.element = element;
    this.isGlitching = false;
    this.originalContent = element.innerHTML;
  }

  trigger(duration = 0.5, intensity = 1) {
    if (this.isGlitching) return;
    this.isGlitching = true;

    const tl = gsap.timeline({
      onComplete: () => {
        this.isGlitching = false;
        this.element.style.transform = '';
        this.element.style.textShadow = '';
      }
    });

    const steps = Math.floor(duration * 20);

    for (let i = 0; i < steps; i++) {
      const offset = (Math.random() - 0.5) * 10 * intensity;
      const skew = (Math.random() - 0.5) * 5 * intensity;

      tl.to(this.element, {
        x: offset,
        skewX: skew,
        textShadow: `
          ${Math.random() * 4 * intensity}px 0 rgba(255, 0, 0, 0.7),
          ${-Math.random() * 4 * intensity}px 0 rgba(0, 255, 255, 0.7)
        `,
        duration: 0.02,
        ease: 'none'
      });
    }

    // Reset
    tl.to(this.element, {
      x: 0,
      skewX: 0,
      textShadow: 'none',
      duration: 0.1
    });

    return tl;
  }

  // CSS-based glitch (more performant for continuous effect)
  enableCSSGlitch() {
    this.element.classList.add('glitch-active');
  }

  disableCSSGlitch() {
    this.element.classList.remove('glitch-active');
  }
}

// ========== LIQUID METAL MORPH ==========
class LiquidMetal {
  constructor() {
    this.turbulence = null;
    this.displacement = null;
    this.animationId = null;
  }

  applyToElement(element, filterId = 'liquid-metal') {
    element.style.filter = `url(#${filterId})`;
    return this;
  }

  removeFromElement(element) {
    element.style.filter = '';
    return this;
  }

  // Animate the turbulence for liquid effect
  animateTurbulence(filterId = 'liquid-metal', intensity = 0.02) {
    const turbulence = document.querySelector(`#${filterId} feTurbulence`);
    if (!turbulence) return;

    let baseFrequency = 0;
    const speed = 0.001;

    const animate = () => {
      baseFrequency += speed;
      const freq = intensity + Math.sin(baseFrequency) * intensity * 0.5;
      turbulence.setAttribute('baseFrequency', `${freq} ${freq}`);
      this.animationId = requestAnimationFrame(animate);
    };

    animate();
  }

  stopAnimation() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  // Morph transition between two shapes
  morphTransition(element, duration = 1) {
    const tl = gsap.timeline();

    // Apply liquid distortion
    tl.to(element, {
      filter: 'url(#liquid-metal)',
      scale: 1.05,
      duration: duration * 0.3,
      ease: 'power2.in'
    });

    // Hold with distortion
    tl.to({}, { duration: duration * 0.4 });

    // Remove distortion
    tl.to(element, {
      filter: 'none',
      scale: 1,
      duration: duration * 0.3,
      ease: 'power2.out'
    });

    return tl;
  }
}

// ========== METAL SHINE EFFECT ==========
class MetalShine {
  constructor(element) {
    this.element = element;
    this.shine = null;
  }

  create() {
    this.shine = document.createElement('div');
    this.shine.className = 'absolute inset-0 pointer-events-none overflow-hidden';
    this.shine.innerHTML = `
      <div class="metal-shine absolute w-[200%] h-full -left-full bg-gradient-to-r from-transparent via-white/30 to-transparent transform -skew-x-12"></div>
    `;

    this.element.style.position = 'relative';
    this.element.style.overflow = 'hidden';
    this.element.appendChild(this.shine);

    return this;
  }

  animate(duration = 1.5) {
    const shineElement = this.shine.querySelector('.metal-shine');

    return gsap.fromTo(shineElement, {
      x: '-100%'
    }, {
      x: '100%',
      duration: duration,
      ease: 'power2.inOut'
    });
  }
}

// ========== SPARK BURST ON ELEMENT ==========
function sparkBurstOnElement(element, particleSystem) {
  if (!particleSystem) {
    particleSystem = window.getParticleSystem?.();
  }

  if (!particleSystem) return;

  const rect = element.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  particleSystem.burst(centerX, centerY, 30);
}

// ========== WELD LINE ANIMATION ==========
class WeldLine {
  constructor(container) {
    this.container = container;
    this.svg = null;
    this.path = null;
    this.sparkPoint = { x: 0, y: 0 };
  }

  create(points) {
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('class', 'absolute inset-0 w-full h-full pointer-events-none');
    this.svg.style.overflow = 'visible';

    // Build path from points
    let pathD = `M${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      pathD += ` L${points[i].x},${points[i].y}`;
    }

    // Glow layer
    const glow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    glow.setAttribute('d', pathD);
    glow.setAttribute('stroke', '#ff6b35');
    glow.setAttribute('stroke-width', '6');
    glow.setAttribute('fill', 'none');
    glow.setAttribute('filter', 'url(#glow)');
    glow.setAttribute('opacity', '0.6');

    // Main line
    this.path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    this.path.setAttribute('d', pathD);
    this.path.setAttribute('stroke', '#ffffff');
    this.path.setAttribute('stroke-width', '2');
    this.path.setAttribute('fill', 'none');

    // Set dash for animation
    const length = this.path.getTotalLength ? this.path.getTotalLength() : 1000;
    this.path.style.strokeDasharray = length;
    this.path.style.strokeDashoffset = length;
    glow.style.strokeDasharray = length;
    glow.style.strokeDashoffset = length;

    this.svg.appendChild(glow);
    this.svg.appendChild(this.path);
    this.container.appendChild(this.svg);

    this.glow = glow;
    this.pathLength = length;
    this.points = points;

    return this;
  }

  animate(duration = 2, emitSparks = true) {
    const tl = gsap.timeline();

    // Animate both paths
    tl.to([this.path, this.glow], {
      strokeDashoffset: 0,
      duration: duration,
      ease: 'none',
      onUpdate: () => {
        if (emitSparks) {
          this.emitSparksAtProgress(tl.progress());
        }
      }
    });

    return tl;
  }

  emitSparksAtProgress(progress) {
    const particleSystem = window.getParticleSystem?.();
    if (!particleSystem || Math.random() > 0.3) return;

    // Calculate point at current progress
    const totalPoints = this.points.length - 1;
    const segment = Math.floor(progress * totalPoints);
    const segmentProgress = (progress * totalPoints) - segment;

    if (segment < this.points.length - 1) {
      const p1 = this.points[segment];
      const p2 = this.points[segment + 1];

      const x = p1.x + (p2.x - p1.x) * segmentProgress;
      const y = p1.y + (p2.y - p1.y) * segmentProgress;

      // Emit sparks at weld point
      particleSystem.emit(x, y, {
        angle: -Math.PI / 2 + (Math.random() - 0.5) * Math.PI,
        speed: Math.random() * 5 + 2,
        type: Math.random() > 0.7 ? 'ember' : 'spark'
      });
    }
  }
}

// ========== SCROLL-TRIGGERED REVEAL ==========
function setupScrollReveal() {
  // Fade up
  gsap.utils.toArray('[data-reveal="fade-up"]').forEach(el => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      },
      y: 60,
      opacity: 0,
      duration: 1,
      ease: 'power3.out'
    });
  });

  // Scale in
  gsap.utils.toArray('[data-reveal="scale"]').forEach(el => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      },
      scale: 0.8,
      opacity: 0,
      duration: 0.8,
      ease: 'back.out(1.7)'
    });
  });

  // Stagger children
  gsap.utils.toArray('[data-reveal="stagger"]').forEach(container => {
    gsap.from(container.children, {
      scrollTrigger: {
        trigger: container,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      },
      y: 40,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: 'power2.out'
    });
  });
}

// Export
window.LaserBeam = LaserBeam;
window.LaserTextReveal = LaserTextReveal;
window.GlitchEffect = GlitchEffect;
window.LiquidMetal = LiquidMetal;
window.MetalShine = MetalShine;
window.WeldLine = WeldLine;
window.sparkBurstOnElement = sparkBurstOnElement;
window.setupScrollReveal = setupScrollReveal;
