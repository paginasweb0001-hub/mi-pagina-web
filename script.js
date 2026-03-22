/* ═══════════════════════════════════════════════════
   TESLA PAGE — script.js
   Contiene:
   1. Rayo animado en el canvas de fondo
   2. Scroll reveal (secciones aparecen al hacer scroll)
   3. Navbar activa según sección visible
═══════════════════════════════════════════════════ */


/* ─────────────────────────────────────
   1. RAYO ANIMADO EN CANVAS
   Dibuja rayos eléctricos que aparecen
   y desaparecen de forma aleatoria
───────────────────────────────────── */

const canvas = document.getElementById('lightning-canvas');
const ctx    = canvas.getContext('2d');

let W, H;

// Ajusta el canvas al tamaño de la ventana
function resizeCanvas() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);


/**
 * Dibuja una rama de rayo de forma recursiva.
 * @param {number} x1     - X de inicio
 * @param {number} y1     - Y de inicio
 * @param {number} x2     - X de fin
 * @param {number} y2     - Y de fin
 * @param {number} depth  - Nivel de recursión (6 = más ramas)
 */
function drawBranch(x1, y1, x2, y2, depth) {
  if (depth <= 0) return;

  // Punto medio con desplazamiento aleatorio
  const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * 80;
  const my = (y1 + y2) / 2 + (Math.random() - 0.5) * 80;

  // Dibuja el segmento
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(mx, my);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = `rgba(100, 220, 255, ${0.05 * depth})`;
  ctx.lineWidth   = depth * 0.5;
  ctx.stroke();

  // Ramificación lateral aleatoria
  if (Math.random() > 0.5) {
    const bx = mx + (Math.random() - 0.5) * 100;
    const by = my + Math.random() * 100;
    drawBranch(mx, my, bx, by, depth - 1);
  }

  // Continúa las dos mitades principales
  drawBranch(x1, y1, mx, my, depth - 1);
  drawBranch(mx, my, x2, y2, depth - 1);
}


/**
 * Lanza un flash de rayo en una posición aleatoria,
 * lo borra tras 150ms y programa el siguiente.
 */
function triggerFlash() {
  ctx.clearRect(0, 0, W, H);

  const startX = Math.random() * W;
  drawBranch(startX, 0, startX + (Math.random() - 0.5) * 200, H * 0.6, 6);

  // Borra el rayo después de 150ms (efecto de flash)
  setTimeout(() => ctx.clearRect(0, 0, W, H), 150);

  // Programa el siguiente flash entre 2 y 6 segundos después
  const nextDelay = 2000 + Math.random() * 4000;
  setTimeout(triggerFlash, nextDelay);
}

// Primer flash aparece 1.5 segundos después de cargar la página
setTimeout(triggerFlash, 1500);


/* ─────────────────────────────────────
   2. SCROLL REVEAL
   Cada .section aparece con animación
   cuando entra al viewport (pantalla)
───────────────────────────────────── */

const sections = document.querySelectorAll('.section');

// IntersectionObserver: observa cuándo cada sección
// entra al 10% de la pantalla
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Añade la clase .visible (definida en CSS)
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.1 }
);

sections.forEach((section) => revealObserver.observe(section));


/* ─────────────────────────────────────
   3. NAVBAR: resalta el enlace activo
   según la sección actualmente visible
───────────────────────────────────── */

const navLinks = document.querySelectorAll('.nav-links a');

// Observa las secciones con ID para detectar cuál está en pantalla
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Quita la clase activa de todos los enlaces
        navLinks.forEach((link) => link.classList.remove('active'));

        // Activa el enlace que apunta a la sección visible
        const id = entry.target.getAttribute('id');
        const activeLink = document.querySelector(`.nav-links a[href="#${id}"]`);
        if (activeLink) activeLink.classList.add('active');
      }
    });
  },
  {
    threshold: 0.3,
    rootMargin: `-${64}px 0px 0px 0px` // descuenta la altura de la navbar
  }
);

// Observa secciones con id (hero + secciones de contenido)
document.querySelectorAll('section[id]').forEach((sec) => navObserver.observe(sec));