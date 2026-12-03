(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = window.matchMedia("(max-width: 900px)").matches;
  const root = document.documentElement;

  /* ---------- Scroll progress bar ---------- */
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  /* ---------- Floating code fragments ---------- */
  const canvas = document.createElement("canvas");
  canvas.className = "bg-code";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild.nextSibling);
  const context = canvas.getContext("2d");

  const tokens = [
    "const", "=>", "</>", "{ }", "async", "await", "SELECT *", "JOIN", "git push",
    "docker up", "npm run", "API", "200 OK", "0x1F", "[ ]", "//", "import", "return",
    "fn()", "λ", "&&", "SQL", "JWT", "POST", "null", "true", "class", "=>{}", "#!/bin",
    "prisma", "deploy", "commit", "query", "</div>", "useState", "@Bean",
  ];

  const count = isSmall ? 16 : 34;
  let width = 0;
  let height = 0;
  let particles = [];

  const randomParticle = (anywhere) => {
    const depth = 0.25 + Math.random() * 0.75;
    return {
      text: tokens[Math.floor(Math.random() * tokens.length)],
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : height + 30 + Math.random() * 120,
      depth,
      drift: (Math.random() - 0.5) * 0.12,
      size: Math.round(10 + depth * (isSmall ? 6 : 9)),
      alpha: 0.05 + depth * (isSmall ? 0.09 : 0.11),
    };
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2);
    width = window.innerWidth;
    // On phones cover the tallest viewport so nothing is left empty when
    // the address bar hides.
    height = isSmall ? Math.max(window.innerHeight, window.screen?.height || 0) : window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!particles.length) {
      particles = Array.from({ length: count }, () => randomParticle(true));
    }
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      context.font = `500 ${particle.size}px "JetBrains Mono", ui-monospace, monospace`;
      context.fillStyle = `rgba(57, 255, 136, ${particle.alpha.toFixed(3)})`;
      context.fillText(particle.text, particle.x, particle.y);
    }
  };

  /* ---------- Scroll tracking ---------- */
  let lastScroll = window.scrollY;
  let velocity = 0;

  const updateScrollEffects = () => {
    const scroll = window.scrollY;
    const max = Math.max(1, root.scrollHeight - window.innerHeight);
    progress.style.transform = `scaleX(${Math.min(1, scroll / max).toFixed(4)})`;
    root.style.setProperty("--grid-shift", `${(-(scroll * 0.25) % 44).toFixed(1)}px`);
    return scroll;
  };

  window.addEventListener("scroll", () => {
    if (reduceMotion) {
      updateScrollEffects();
    }
  }, { passive: true });

  if (reduceMotion) {
    resize();
    draw();
    updateScrollEffects();
    window.addEventListener("resize", () => {
      resize();
      draw();
    });
    return;
  }

  /* ---------- Animation loop ---------- */
  let frame = 0;
  let running = false;

  const tick = () => {
    const scroll = updateScrollEffects();
    const delta = scroll - lastScroll;
    lastScroll = scroll;
    // Smooth the scroll speed so fast flicks give a short, soft boost.
    velocity += (Math.max(-80, Math.min(80, delta)) - velocity) * 0.18;

    for (let index = 0; index < particles.length; index += 1) {
      const particle = particles[index];
      // Constant slow rise plus a depth-based parallax push from scrolling.
      particle.y -= 0.18 + particle.depth * 0.22 + velocity * particle.depth * 0.45;
      particle.x += particle.drift;

      if (particle.y < -40 || particle.y > height + 160 || particle.x < -120 || particle.x > width + 40) {
        const fresh = randomParticle(false);
        if (velocity < -2) {
          // Scrolling up: respawn above the viewport so fragments keep flowing.
          fresh.y = -20 - Math.random() * 100;
        }
        particles[index] = fresh;
      }
    }

    draw();
    frame = window.requestAnimationFrame(tick);
  };

  const start = () => {
    if (running || document.hidden) {
      return;
    }
    running = true;
    lastScroll = window.scrollY;
    frame = window.requestAnimationFrame(tick);
  };

  const stop = () => {
    running = false;
    window.cancelAnimationFrame(frame);
  };

  let lastWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    // Ignore mobile address-bar height changes; only react to real resizes.
    if (isSmall && Math.abs(window.innerWidth - lastWidth) < 1) {
      return;
    }
    lastWidth = window.innerWidth;
    resize();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });

  resize();
  start();
})();
