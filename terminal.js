(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Terminal typing effect ---------- */
  const terminal = document.querySelector("[data-terminal]");

  if (terminal) {
    const commands = Array.from(terminal.querySelectorAll(".term-typed"));
    const outputs = Array.from(terminal.querySelectorAll(".term-out"));
    const texts = commands.map((command) => command.textContent);

    if (!reduceMotion) {
      terminal.classList.add("is-typing");
      commands.forEach((command) => {
        command.textContent = "";
      });

      const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
      let skipped = false;

      // Switching language mid-animation: main.js already wrote the
      // translated commands, so just reveal everything as it is.
      const finish = () => {
        if (skipped || terminal.classList.contains("is-done")) {
          return;
        }
        skipped = true;
        commands.forEach((command) => command.classList.remove("is-active"));
        outputs.forEach((output) => output.classList.add("is-shown"));
        terminal.classList.remove("is-typing");
        terminal.classList.add("is-done");
      };

      document.querySelectorAll(".language-option").forEach((button) => {
        button.addEventListener("click", finish);
      });

      const run = async () => {
        await wait(350);
        for (let index = 0; index < commands.length; index += 1) {
          if (skipped) {
            return;
          }
          const command = commands[index];
          command.classList.add("is-active");
          for (const char of texts[index]) {
            if (skipped) {
              return;
            }
            command.textContent += char;
            await wait(32 + Math.random() * 38);
          }
          command.classList.remove("is-active");
          await wait(140);
          if (outputs[index]) {
            outputs[index].classList.add("is-shown");
          }
          await wait(260);
        }
        if (!skipped) {
          terminal.classList.remove("is-typing");
          terminal.classList.add("is-done");
        }
      };

      run();
    } else {
      terminal.classList.add("is-done");
    }
  }

  /* ---------- 3D technology sphere ---------- */
  const host = document.querySelector("[data-tech-sphere]");
  if (!host) {
    return;
  }

  const canvas = host.querySelector("canvas");
  const labelLayer = host.querySelector(".sphere-labels");
  const context = canvas.getContext("2d");
  const technologies = [
    "Next.js",
    "React",
    "TypeScript",
    "Java",
    "Spring Boot",
    "PostgreSQL",
    "Prisma",
    "Docker",
    "Nginx",
    "Python",
    "IA",
  ];

  const isSmall = window.matchMedia("(max-width: 900px)").matches;
  const pointCount = isSmall ? 190 : 380;
  const golden = Math.PI * (3 - Math.sqrt(5));

  const fibonacci = (count, index) => {
    const y = 1 - (index / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = golden * index;
    return { x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius };
  };

  const points = Array.from({ length: pointCount }, (_, index) => fibonacci(pointCount, index));

  const links = [];
  const linkDistance = isSmall ? 0.3 : 0.22;
  for (let a = 0; a < points.length; a += 1) {
    for (let b = a + 1; b < points.length; b += 1) {
      const dx = points[a].x - points[b].x;
      const dy = points[a].y - points[b].y;
      const dz = points[a].z - points[b].z;
      if (dx * dx + dy * dy + dz * dz < linkDistance * linkDistance) {
        links.push([a, b]);
      }
    }
  }

  const labels = technologies.map((name, index) => {
    const element = document.createElement("span");
    element.className = "sphere-label";
    element.textContent = name;
    labelLayer.appendChild(element);
    return { element, position: fibonacci(technologies.length + 2, index + 1) };
  });

  let width = 0;
  let height = 0;
  let radius = 0;
  let ratio = 1;

  const resize = () => {
    const bounds = host.getBoundingClientRect();
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    radius = Math.min(width, height) * (isSmall ? 0.34 : 0.33);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  let spin = 0.6;
  let tiltX = -0.25;
  let tiltY = 0;
  let targetX = -0.25;
  let targetY = 0;

  const rotate = (point, angleY, angleX) => {
    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const x1 = point.x * cosY - point.z * sinY;
    const z1 = point.x * sinY + point.z * cosY;
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);
    const y2 = point.y * cosX - z1 * sinX;
    const z2 = point.y * sinX + z1 * cosX;
    return { x: x1, y: y2, z: z2 };
  };

  const project = (point, scale) => {
    const distance = 2.6;
    const perspective = distance / (distance + point.z);
    return {
      x: width / 2 + point.x * scale * perspective,
      y: height / 2 + point.y * scale * perspective,
      depth: (1 - point.z) / 2,
      perspective,
    };
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);

    const glow = context.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, radius * 1.25);
    glow.addColorStop(0, "rgba(57, 255, 136, 0.16)");
    glow.addColorStop(0.55, "rgba(57, 255, 136, 0.04)");
    glow.addColorStop(1, "rgba(57, 255, 136, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    const angleY = spin + tiltY;
    const projected = points.map((point) => project(rotate(point, angleY, tiltX), radius));

    context.lineWidth = 0.6;
    for (const [a, b] of links) {
      const pa = projected[a];
      const pb = projected[b];
      const alpha = Math.max(0, (pa.depth + pb.depth) / 2 - 0.25) * 0.32;
      if (alpha <= 0.01) {
        continue;
      }
      context.strokeStyle = `rgba(57, 255, 136, ${alpha.toFixed(3)})`;
      context.beginPath();
      context.moveTo(pa.x, pa.y);
      context.lineTo(pb.x, pb.y);
      context.stroke();
    }

    for (const point of projected) {
      const alpha = 0.15 + point.depth * 0.85;
      const size = (0.6 + point.depth * 1.5) * point.perspective;
      context.fillStyle = `rgba(150, 255, 196, ${alpha.toFixed(3)})`;
      context.beginPath();
      context.arc(point.x, point.y, size, 0, Math.PI * 2);
      context.fill();
    }

    for (const label of labels) {
      const point = project(rotate(label.position, angleY * 0.85, tiltX), radius * 1.22);
      const scale = 0.72 + point.depth * 0.38;
      label.element.style.transform = `translate(-50%, -50%) translate(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      label.element.style.opacity = (0.22 + point.depth * 0.78).toFixed(3);
      label.element.style.zIndex = String(Math.round(point.depth * 100));
      label.element.classList.toggle("is-front", point.depth > 0.62);
    }
  };

  let running = false;
  let frame = 0;
  let visible = true;

  const tick = () => {
    spin += 0.0032;
    tiltX += (targetX - tiltX) * 0.05;
    tiltY += (targetY - tiltY) * 0.05;
    draw();
    frame = window.requestAnimationFrame(tick);
  };

  const start = () => {
    if (running || reduceMotion || !visible || document.hidden) {
      return;
    }
    running = true;
    frame = window.requestAnimationFrame(tick);
  };

  const stop = () => {
    running = false;
    window.cancelAnimationFrame(frame);
  };

  window.addEventListener("pointermove", (event) => {
    if (!running) {
      return;
    }
    const bounds = host.getBoundingClientRect();
    const relativeX = (event.clientX - (bounds.left + bounds.width / 2)) / window.innerWidth;
    const relativeY = (event.clientY - (bounds.top + bounds.height / 2)) / window.innerHeight;
    targetY = Math.max(-1, Math.min(1, relativeX)) * 0.9;
    targetX = -0.25 + Math.max(-1, Math.min(1, relativeY)) * 0.6;
  }, { passive: true });

  // Mobile browsers fire resize when the address bar shows or hides;
  // only rebuild the canvas when the sphere's own size really changes.
  let resizeFrame = 0;
  window.addEventListener("resize", () => {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(() => {
      const bounds = host.getBoundingClientRect();
      if (Math.abs(bounds.width - width) < 1 && Math.abs(bounds.height - height) < 1) {
        return;
      }
      resize();
      draw();
    });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) {
        start();
      } else {
        stop();
      }
    }).observe(host);
  }

  resize();
  draw();
  host.classList.add("is-ready");
  start();
})();
