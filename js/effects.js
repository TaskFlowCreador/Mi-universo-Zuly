/* Corazones flotantes (canvas), explosiones, lluvia de corazones y parallax del fondo. */
(function (Z) {
  const canvas = Z.$('heartCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  const preCanvas = document.createElement('canvas');
  preCanvas.width = 100; preCanvas.height = 100;
  const pctx = preCanvas.getContext('2d');
  (function createPreHeart() {
    const x = 50, y = 18, size = 64, top = size * 0.3;
    pctx.beginPath();
    pctx.moveTo(x, y + top);
    pctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + top);
    pctx.bezierCurveTo(x - size / 2, y + (size + top) / 2, x, y + (size + top) / 2, x, y + size);
    pctx.bezierCurveTo(x, y + (size + top) / 2, x + size / 2, y + (size + top) / 2, x + size / 2, y + top);
    pctx.bezierCurveTo(x + size / 2, y, x, y, x, y + top);
    pctx.closePath();
    pctx.fillStyle = '#fff';
    pctx.fill();
  })();

  function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor(x, y, isExplosion = false) {
      this.x = x; this.y = y;
      this.size = Math.random() * (isExplosion ? 22 : 34) + 13;
      this.speedX = isExplosion ? (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 1.4;
      this.speedY = isExplosion ? (Math.random() - 0.5) * 6 : -Math.random() * 1.4 - 0.5;
      this.rotation = (Math.random() - 0.5) * 0.6;
      this.rotSpeed = (Math.random() - 0.5) * 0.03;
      const hue = 320 + Math.random() * 45;
      const light = 62 + Math.random() * 20;
      this.color = `hsla(${hue}, 88%, ${light}%, `;
      this.isExplosion = isExplosion;
      this.life = 1;
      this.decay = Math.random() * 0.02 + 0.01;
    }
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.globalAlpha = this.isExplosion ? this.life : 0.85;
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(preCanvas, -this.size / 2, -this.size / 2, this.size, this.size);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = this.color + (this.isExplosion ? this.life : 0.85) + ')';
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
      ctx.restore();
    }
    update() {
      this.x += this.speedX; this.y += this.speedY;
      this.rotation += this.rotSpeed;
      if (this.isExplosion) this.life -= this.decay;
      else this.speedX += Math.sin(Date.now() / 1000 + this.size) * 0.01;
    }
  }

  function handleParticles() {
    if (!Z.reduceMotion && particles.length < 26 && Math.random() < 0.035) {
      particles.push(new Particle(Math.random() * canvas.width, canvas.height + 20, false));
    }
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      if (particles[i].x > -50 && particles[i].x < canvas.width + 50 && particles[i].y > -50) particles[i].draw();
      if (particles[i].y < -40 || (particles[i].isExplosion && particles[i].life <= 0)) {
        particles.splice(i, 1); i--;
      }
    }
  }

  function animate() { ctx.clearRect(0, 0, canvas.width, canvas.height); handleParticles(); requestAnimationFrame(animate); }

  const ignoreTargets = 'button, input, a, #wax-seal, .letter-card, textarea, select';
  window.addEventListener('click', (e) => {
    if (e.target.closest(ignoreTargets)) return;
    for (let i = 0; i < 6; i++) particles.push(new Particle(e.clientX, e.clientY, true));
  });
  window.addEventListener('touchstart', (e) => {
    if (e.target.closest(ignoreTargets)) return;
    const t = e.touches[0];
    for (let i = 0; i < 6; i++) particles.push(new Particle(t.clientX, t.clientY, true));
  }, { passive: true });

  const fx = {
    burstAt(element) {
      const r = element.getBoundingClientRect();
      for (let i = 0; i < 6; i++) particles.push(new Particle(r.left + r.width / 2, r.top + r.height / 2, true));
    },
    fromVinyl() {
      const disc = Z.$('vinyl-disc');
      if (!disc) return;
      const r = disc.getBoundingClientRect();
      if (!r.width) return; // oculto (otra pestaña)
      for (let i = 0; i < 3; i++) {
        const p = new Particle(r.left + r.width / 2, r.top + r.height / 2, true);
        p.speedY = -Math.random() * 3 - 2;
        particles.push(p);
      }
    },
    rain(duration = 4500, intervalMs = 90) {
      if (Z.reduceMotion) return;
      const end = Date.now() + duration;
      const timer = setInterval(() => {
        if (Date.now() > end) { clearInterval(timer); return; }
        const p = new Particle(Math.random() * canvas.width, -30, true);
        p.speedX = (Math.random() - 0.5) * 1.5;
        p.speedY = Math.random() * 2 + 1.8;
        p.decay = 0.0035 + Math.random() * 0.003;
        particles.push(p);
      }, intervalMs);
    }
  };
  Z.fx = fx;
  window.addEventListener('load', animate);

  // ---- Parallax sutil con el giroscopio del celular ----
  (function initParallax() {
    const layer = Z.$('parallax-layer');
    if (!layer || Z.reduceMotion) return;
    const onTilt = (e) => {
      const x = Math.max(-1, Math.min(1, (e.gamma || 0) / 30));
      const y = Math.max(-1, Math.min(1, (e.beta || 0) / 30));
      layer.style.transform = `translate(${x * 14}px, ${y * 10}px)`;
    };
    const start = () => window.addEventListener('deviceorientation', onTilt);
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const once = () => {
        DeviceOrientationEvent.requestPermission().then((s) => { if (s === 'granted') start(); }).catch(() => {});
        document.removeEventListener('click', once);
      };
      document.addEventListener('click', once, { once: true });
    } else if (typeof DeviceOrientationEvent !== 'undefined') {
      start();
    }
  })();
})(window.Z);
