(() => {
  const gallery = document.querySelector(".gallery-coverflow");
  if (!gallery) return;

  const stage = gallery.querySelector(".gallery-coverflow-stage");
  const cards = [...stage.querySelectorAll(".gallery-coverflow-card")];
  const covers = cards.map((card) => card.querySelector("picture img"));
  const visuals = cards.map((card) => card.querySelector(".gallery-coverflow-visuals"));
  const selectors = cards.map((card) => card.querySelector(".gallery-coverflow-card-select"));
  const openLinks = cards.map((card) => card.querySelector(".gallery-coverflow-card-open"));
  const captions = [...gallery.querySelectorAll(".gallery-coverflow-caption")];
  const links = captions.map((caption) => caption.querySelector("a"));
  const controls = gallery.querySelector(".gallery-coverflow-controls");
  const dots = [...controls.querySelectorAll(".gallery-coverflow-dot")];
  const status = gallery.querySelector(".gallery-coverflow-status");
  const total = cards.length;
  const wrap = (index) => (index + total) % total;
  const midpoint = Math.floor(total / 2);
  let active = 0;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reelPreviews = window.createReelPreviews?.();
  const crossfadeTime = 420;
  let stageVisible = false;
  let pageRevealed = false;
  let preview = null;

  function playPreviewFrame(session) {
    const reel = session.current.querySelector(".gallery-coverflow-reel");
    if (reel) reelPreviews?.add(reel, reel.dataset.previewVideo);
    session.timer = window.setTimeout(() => advancePreview(session), reel ? 3000 : 1800);
  }

  async function advancePreview(session) {
    const frames = session.frames;
    const currentIndex = frames.indexOf(session.current);
    const next = frames[(currentIndex + 1) % frames.length];
    if (next === session.current) return;

    const image = next.querySelector("img");
    if (!image.hasAttribute("src")) image.src = image.dataset.src;
    try {
      await image.decode();
    } catch {
      if (preview === session) {
        frames.splice(frames.indexOf(next), 1);
        advancePreview(session);
      }
      return;
    }
    if (preview !== session) return;

    // Keep the outgoing frame opaque while the decoded image fades over it.
    const outgoing = session.current;
    outgoing.classList.remove("is-front");
    outgoing.setAttribute("aria-hidden", "true");
    next.classList.add("is-visible", "is-front");
    next.removeAttribute("aria-hidden");
    session.current = next;
    session.timer = window.setTimeout(() => {
      outgoing.classList.remove("is-visible");
      reelPreviews?.clear();
      playPreviewFrame(session);
    }, crossfadeTime);
  }

  function updatePreview() {
    const next = stageVisible && pageRevealed && !document.hidden && !reducedMotion.matches ? visuals[active] : null;
    if (next === (preview?.visuals ?? null)) return;

    if (preview) {
      window.clearTimeout(preview.timer);
      reelPreviews?.clear();
      preview.visuals.querySelectorAll(".gallery-coverflow-frame").forEach((frame, index) => {
        frame.classList.toggle("is-visible", index === 0);
        frame.classList.toggle("is-front", index === 0);
        if (index === 0) frame.removeAttribute("aria-hidden");
        else frame.setAttribute("aria-hidden", "true");
      });
    }

    preview = null;
    if (!next) return;
    const frames = [...next.querySelectorAll(".gallery-coverflow-frame")];
    preview = { visuals: next, frames, current: frames[0] };
    playPreviewFrame(preview);
  }

  covers.forEach((image, i) => {
    const setArtwork = () => {
      if (!image.currentSrc || !image.naturalWidth) return;
      const artwork = `url(${JSON.stringify(image.currentSrc)})`;
      cards[i].style.setProperty("--card-art", artwork);
      if (i === active) stage.style.setProperty("--gallery-art", artwork);
    };
    image.addEventListener("load", setArtwork);
    setArtwork();
  });

  function select(index, announce = true) {
    const focused = document.activeElement;
    const previous = active;
    active = wrap(index);

    cards.forEach((card, i) => {
      const offset = wrap(i - active + midpoint) - midpoint;
      const current = offset === 0;
      // Re-enter on the other side without sweeping across the center card.
      card.classList.toggle("is-crossing", Number(card.dataset.offset) * offset < 0);
      card.dataset.offset = String(offset);
      visuals[i].setAttribute("aria-hidden", String(!current));
      selectors[i].hidden = current;
      openLinks[i].hidden = !current;
      captions[i].classList.toggle("is-current", current);
      captions[i].inert = !current;
      dots[i].tabIndex = current ? 0 : -1;
      if (current) dots[i].setAttribute("aria-current", "true");
      else dots[i].removeAttribute("aria-current");
    });

    stage.style.setProperty("--gallery-art", cards[active].style.getPropertyValue("--card-art"));
    updatePreview();
    if (announce && previous !== active) {
      // Keep focus in the same set of controls when its current item changes.
      if (focused === links[previous]) links[active].focus({ preventScroll: true });
      else if (focused === openLinks[previous]) openLinks[active].focus({ preventScroll: true });
      else if (dots.includes(focused) || selectors.includes(focused)) dots[active].focus({ preventScroll: true });
      else status.textContent = dots[active].getAttribute("aria-label");
    }
  }

  select(0, false);
  gallery.classList.add("is-ready");
  controls.hidden = false;

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      stageVisible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      updatePreview();
    }, { threshold: 0.5 }).observe(stage);
  }
  const revealPreviews = () => {
    pageRevealed = true;
    updatePreview();
  };
  if (window.pageTransition) window.pageTransition.whenRevealed(revealPreviews);
  else revealPreviews();
  reducedMotion.addEventListener("change", updatePreview);
  document.addEventListener("visibilitychange", updatePreview);

  controls.querySelectorAll("[data-gallery-step]").forEach((button) => {
    button.addEventListener("click", () => select(active + Number(button.dataset.galleryStep)));
  });
  dots.forEach((dot, i) => dot.addEventListener("click", () => select(i)));
  selectors.forEach((button, i) => button.addEventListener("click", () => select(i)));

  gallery.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    if (!event.repeat) select(active + (event.key === "ArrowLeft" ? -1 : 1));
  });

  let gesture = null;
  let suppressClick = false;
  stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    if (event.pointerType === "mouse") return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  stage.addEventListener("pointercancel", (event) => {
    if (gesture?.id === event.pointerId) gesture = null;
  });
  stage.addEventListener("pointerup", (event) => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    gesture = null;
    suppressClick = Math.hypot(dx, dy) > 12;
    if (Math.abs(dx) >= 35 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      select(active + (dx < 0 ? 1 : -1));
    }
  });
  stage.addEventListener("click", (event) => {
    if (suppressClick && event.detail > 0) {
      suppressClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  document.addEventListener("i18n:change", () => {
    status.textContent = "";
  });
})();
