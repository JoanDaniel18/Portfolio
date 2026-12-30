(() => {
  // In-page image viewer: opens image links without leaving the page,
  // and closes with the ✕ button, a click outside, Escape or the phone's Back button.
  const selector = 'main a[href*=".webp"], main a[href$=".jpg"], main a[href$=".jpeg"], main a[href$=".png"]';
  const links = Array.from(document.querySelectorAll(selector));
  if (!links.length) {
    return;
  }

  const labels = {
    es: { close: "Cerrar imagen", previous: "Imagen anterior", next: "Imagen siguiente", open: "Abrir imagen original" },
    en: { close: "Close image", previous: "Previous image", next: "Next image", open: "Open original image" },
  };
  const text = (key) => (labels[document.documentElement.lang] || labels.es)[key];

  const viewer = document.createElement("div");
  viewer.className = "lightbox";
  viewer.setAttribute("role", "dialog");
  viewer.setAttribute("aria-modal", "true");
  viewer.hidden = true;
  viewer.innerHTML = `
    <button type="button" class="lightbox-close" data-action="close">✕</button>
    <button type="button" class="lightbox-nav lightbox-prev" data-action="prev">‹</button>
    <figure class="lightbox-figure">
      <img class="lightbox-image" alt="" />
      <figcaption class="lightbox-caption"></figcaption>
    </figure>
    <button type="button" class="lightbox-nav lightbox-next" data-action="next">›</button>
    <span class="lightbox-count" aria-live="polite"></span>
  `;
  document.body.appendChild(viewer);

  const image = viewer.querySelector(".lightbox-image");
  const caption = viewer.querySelector(".lightbox-caption");
  const count = viewer.querySelector(".lightbox-count");
  const closeButton = viewer.querySelector(".lightbox-close");
  const prevButton = viewer.querySelector(".lightbox-prev");
  const nextButton = viewer.querySelector(".lightbox-next");

  let group = [];
  let index = 0;
  let lastFocus = null;
  let pushedState = false;

  const describe = (link) => {
    const figure = link.closest("figure");
    const figcaption = figure?.querySelector("figcaption");
    const img = link.querySelector("img") || link.closest("article")?.querySelector("img");
    return figcaption?.textContent.trim() || img?.getAttribute("alt") || link.textContent.trim();
  };

  const show = (position) => {
    index = (position + group.length) % group.length;
    const link = group[index];
    image.src = link.getAttribute("href");
    image.alt = describe(link);
    caption.textContent = describe(link);
    const multiple = group.length > 1;
    prevButton.hidden = !multiple;
    nextButton.hidden = !multiple;
    count.textContent = multiple ? `${index + 1} / ${group.length}` : "";
  };

  const open = (link) => {
    const gallery = link.closest(".case-gallery");
    group = gallery ? Array.from(gallery.querySelectorAll("a")).filter((item) => links.includes(item)) : [link];
    lastFocus = document.activeElement;

    closeButton.setAttribute("aria-label", text("close"));
    prevButton.setAttribute("aria-label", text("previous"));
    nextButton.setAttribute("aria-label", text("next"));
    viewer.setAttribute("aria-label", describe(link));

    show(group.indexOf(link));
    viewer.hidden = false;
    document.documentElement.classList.add("lightbox-open");
    window.requestAnimationFrame(() => viewer.classList.add("is-visible"));
    closeButton.focus({ preventScroll: true });

    // Lets the phone's Back button close the viewer instead of leaving the page.
    history.pushState({ lightbox: true }, "");
    pushedState = true;
  };

  const hide = () => {
    if (viewer.hidden) {
      return;
    }
    viewer.classList.remove("is-visible");
    viewer.hidden = true;
    image.removeAttribute("src");
    document.documentElement.classList.remove("lightbox-open");
    lastFocus?.focus?.({ preventScroll: true });
  };

  const close = () => {
    if (pushedState) {
      pushedState = false;
      history.back(); // popstate below hides the viewer
    } else {
      hide();
    }
  };

  window.addEventListener("popstate", () => {
    if (!viewer.hidden) {
      pushedState = false;
      hide();
    }
  });

  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1) {
        return; // keep "open in new tab" for people who want it
      }
      event.preventDefault();
      open(link);
    });
  });

  viewer.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (action === "close") {
      close();
    } else if (action === "prev") {
      show(index - 1);
    } else if (action === "next") {
      show(index + 1);
    } else if (!event.target.closest(".lightbox-image")) {
      close(); // click on the dark background
    }
  });

  document.addEventListener("keydown", (event) => {
    if (viewer.hidden) {
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowLeft" && group.length > 1) {
      show(index - 1);
    } else if (event.key === "ArrowRight" && group.length > 1) {
      show(index + 1);
    } else if (event.key === "Tab") {
      // keep focus inside the viewer
      const focusable = [closeButton, prevButton, nextButton].filter((button) => !button.hidden);
      const position = focusable.indexOf(document.activeElement);
      const nextPosition = event.shiftKey ? position - 1 : position + 1;
      event.preventDefault();
      focusable[(nextPosition + focusable.length) % focusable.length].focus();
    }
  });

  // Swipe left/right on phones to move between screenshots.
  let touchStartX = 0;
  let touchStartY = 0;
  viewer.addEventListener("touchstart", (event) => {
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
  }, { passive: true });
  viewer.addEventListener("touchend", (event) => {
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;
    if (group.length > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      show(dx < 0 ? index + 1 : index - 1);
    }
  }, { passive: true });
})();
