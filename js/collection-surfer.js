/* A native scroller drives one camera position. The stack mounts only a
   small window of cards and the index shows one page of thumbnails at a time. */
window.createCollectionSurfer = ({ section, rail, entries, featuredIndex, makeTile, openAsset, viewer }) => {
  const order = Array.from({ length: entries.length }, (_, i) => (i + featuredIndex) % entries.length);
  const pageSize = 48;
  const pageCount = Math.ceil(order.length / pageSize);
  const intro = section.querySelector(".pbc-intro");
  const introHome = intro.parentElement;
  const toolbar = section.querySelector(".collection-surfer-toolbar");
  const toolbarHome = toolbar.parentElement;
  const pageMenu = toolbar.querySelector("[data-surfer-page]");
  const hint = toolbar.querySelector(".collection-surfer-hint");
  const runway = document.createElement("div");
  const scene = document.createElement("div");
  const artwork = document.createElement("div");
  const grid = document.createElement("div");
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const passiveOptions = { ...options, passive: true };
  runway.className = "collection-surfer-spacer";
  scene.className = "collection-surfer-scene";
  artwork.className = "collection-surfer-artwork";
  grid.className = "collection-surfer-grid";
  scene.append(intro, artwork, toolbar);
  rail.tabIndex = 0;

  for (let i = 0; i < pageCount; i++) {
    const option = document.createElement("option");
    option.value = String(i);
    option.textContent = `${i * pageSize + 1}–${Math.min((i + 1) * pageSize, order.length)}`;
    pageMenu.append(option);
  }

  const last = order.length - 1;
  const finish = last + 1.6;
  const cards = new Map();
  const clamp = (value, max) => Math.max(0, Math.min(max, value));
  const smoothstep = (value) => {
    const fraction = clamp(value, 1);
    return fraction * fraction * (3 - 2 * fraction);
  };
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let pinned;
  let flat;
  let gridOpen;
  let page = 0;
  let position = 0;
  let target = 0;
  let stackPosition = 0;
  let gridOffset = 0;
  let raw = 0;
  let offset = 0;
  let raf = 0;
  let previousTime = 0;
  let viewed = false;
  let frozen = false;
  let savedScroll = 0;
  let width = 0;
  let height = 0;
  let stickyTop = 0;
  let step = 135;
  let pointer = null;
  let magnificationFrame = 0;

  const scrollPosition = () => pinned ? rail.scrollTop : window.scrollY;
  const setScroll = (value) => {
    if (pinned) rail.scrollTop = value;
    else window.scrollTo({ top: value, behavior: "instant" });
  };
  const origin = () => pinned ? 0 : runway.getBoundingClientRect().top + window.scrollY - stickyTop;
  const read = () => scrollPosition() - origin();
  const gridOrigin = () => pinned ? 0 : rail.getBoundingClientRect().top + window.scrollY - stickyTop;

  function makeCard(index, inGrid = false) {
    const entry = entries[order[index]];
    const tile = makeTile(order[index], inGrid);
    tile.dataset.surferIndex = String(index);
    tile.removeAttribute("aria-pressed");
    if (entry.alt) tile.setAttribute("aria-description", entry.alt);
    if (!inGrid) {
      const print = document.createElement("div");
      print.className = "collection-surfer-print";
      print.append(...tile.childNodes);
      tile.append(print);
    }
    return tile;
  }

  function paintMagnification() {
    magnificationFrame = 0;
    const viewport = artwork.getBoundingClientRect();
    const anchors = [];
    for (const [index, card] of cards) {
      const bounds = card.firstElementChild.getBoundingClientRect();
      if (bounds.right <= viewport.left || bounds.left >= viewport.right ||
          bounds.bottom <= viewport.top || bounds.top >= viewport.bottom) continue;
      anchors.push({
        index,
        x: bounds.left + bounds.width / 2,
        y: bounds.top + bounds.height / 2,
        reach: Math.max(52, Math.min(bounds.width, bounds.height) * 0.6),
      });
    }
    anchors.sort((a, b) => a.index - b.index);

    // Project the pointer onto the line through the stationary hit areas.
    // A fractional index lets emphasis pass continuously between cards.
    let closest = null;
    let previousAnchor = anchors[0];
    for (const anchor of anchors) {
      const dx = anchor.x - previousAnchor.x;
      const dy = anchor.y - previousAnchor.y;
      const length = dx * dx + dy * dy;
      const fraction = length ? clamp(((pointer.x - previousAnchor.x) * dx + (pointer.y - previousAnchor.y) * dy) / length, 1) : 0;
      const distance = Math.hypot(pointer.x - previousAnchor.x - fraction * dx, pointer.y - previousAnchor.y - fraction * dy);
      if (!closest || distance < closest.distance) {
        closest = {
          index: previousAnchor.index + fraction * (anchor.index - previousAnchor.index),
          reach: previousAnchor.reach + fraction * (anchor.reach - previousAnchor.reach),
          distance,
        };
      }
      previousAnchor = anchor;
    }

    const strength = closest ? 1 - smoothstep((closest.distance / closest.reach - 0.4) / 0.6) : 0;
    artwork.toggleAttribute("data-magnifying", strength > 0);
    for (const [index, card] of cards) {
      if (!strength) {
        card.style.removeProperty("--surfer-scale");
        continue;
      }
      const separation = Math.abs(index - closest.index);
      const center = 0.09 * (1 - smoothstep(separation / 0.5));
      const neighbors = 0.06 * (1 - smoothstep((separation - 1) / 0.5));
      card.style.setProperty("--surfer-scale", (1 + (center + neighbors) * strength).toFixed(4));
    }
  }

  function requestMagnification() {
    if (pointer && !magnificationFrame) magnificationFrame = requestAnimationFrame(paintMagnification);
  }

  function clearMagnification() {
    pointer = null;
    if (magnificationFrame) cancelAnimationFrame(magnificationFrame);
    magnificationFrame = 0;
    artwork.removeAttribute("data-magnifying");
    for (const card of cards.values()) card.style.removeProperty("--surfer-scale");
  }

  function trackPointer(event) {
    if (event.pointerType !== "mouse" || !finePointer.matches || frozen) return;
    pointer = { x: event.clientX, y: event.clientY };
    requestMagnification();
  }

  function render() {
    const first = Math.max(0, Math.floor(position - 2));
    const end = Math.min(last, Math.ceil(position + (pinned ? 8 : 4)));
    for (const [index, card] of cards) {
      if (index < first || index > end) {
        if (card.contains(document.activeElement)) rail.focus({ preventScroll: true });
        card.remove();
        cards.delete(index);
      }
    }
    const focusedIndex = Math.round(clamp(position, last));
    for (let index = first; index <= end; index++) {
      let card = cards.get(index);
      if (!card) {
        card = document.createElement("div");
        card.className = "collection-surfer-card";
        card.append(makeCard(index));
        const following = [...artwork.children].find((child) => Number(child.firstElementChild.dataset.surferIndex) > index);
        artwork.insertBefore(card, following || null);
        cards.set(index, card);
      }
      const entry = entries[order[index]];
      const ratio = entry.width > 0 && entry.height > 0 ? entry.width / entry.height : entry.ratio || 1;
      const distance = index - position;
      const behind = Math.max(0, distance);
      const exit = Math.max(0, -distance);
      const x = distance * width * (pinned ? 0.10 : 0.18);
      const vertical = pinned
        ? -distance * 0.105 + exit * exit * 0.17
        : distance * 0.11 - exit * exit * 0.20;
      const y = vertical * height;
      const z = -distance * (pinned ? 125 : 95);
      const tilt = Math.min(32, behind * 9);
      card.style.width = `${Math.min(width * (pinned ? 0.24 : 0.60), height * (pinned ? 0.48 : 0.45) * ratio)}px`;
      card.style.aspectRatio = String(ratio);
      card.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${tilt}deg)`;
      card.style.zIndex = String(end - index + 1);
      card.style.filter = `brightness(${1 - Math.min(0.29, behind * 0.055)})`;
      const tile = card.firstElementChild;
      tile.tabIndex = index === focusedIndex ? 0 : -1;
    }
    requestMagnification();
  }

  function stopAnimation() {
    if (raf) cancelAnimationFrame(raf);
    raf = previousTime = 0;
  }

  function tick(time) {
    const elapsed = previousTime ? Math.min(time - previousTime, 48) : 16;
    previousTime = time;
    position += (target - position) * (1 - Math.exp(-elapsed / 65));
    if (Math.abs(target - position) < 0.002) position = target;
    render();
    raf = position === target ? 0 : requestAnimationFrame(tick);
    if (!raf) previousTime = 0;
  }

  function markViewed() {
    viewed = true;
    hint.classList.add("has-explored");
  }

  function scroll() {
    if (gridOpen || frozen) return;
    const current = read();
    if (Math.abs(current - raw) < 1) return;
    if (current < 0 && raw < 0) {
      raw = current;
      return;
    }
    if (Math.abs(current - raw) > 3 && !viewed) markViewed();
    raw = current;
    if (raw <= 0 || raw >= finish * step) offset = 0;
    target = clamp((raw - offset) / step, finish);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function measure() {
    if (gridOpen) return;
    const header = document.querySelector(".site-header");
    stickyTop = pinned ? 0 : (header?.offsetHeight || 0);
    section.style.setProperty("--surfer-sticky-top", `${stickyTop}px`);
    width = rail.clientWidth;
    height = pinned ? rail.clientHeight : Math.round(window.innerHeight * 0.78);
    step = pinned ? 135 : 90;
    scene.style.height = `${height}px`;
    runway.style.height = `${height + finish * step}px`;
    render();
  }

  function jump(index, focus = false) {
    stopAnimation();
    offset = 0;
    target = position = clamp(index, last);
    setScroll(origin() + position * step);
    raw = read();
    render();
    if (focus) cards.get(Math.round(position))?.firstElementChild.focus({ preventScroll: true });
  }

  function renderGrid() {
    const start = page * pageSize;
    grid.replaceChildren(...order.slice(start, start + pageSize).map((_, i) => {
      const tile = makeCard(start + i, true);
      tile.tabIndex = 0;
      return tile;
    }));
    pageMenu.value = String(page);
  }

  function rememberView() {
    if (gridOpen === false) stackPosition = position;
    if (gridOpen === true) gridOffset = scrollPosition() - gridOrigin();
  }

  function showView(showGrid, restore = true) {
    stopAnimation();
    clearMagnification();
    gridOpen = showGrid;
    section.dataset.surferView = showGrid ? "grid" : "stack";
    pageMenu.hidden = !showGrid || pageCount < 2;
    artwork.hidden = showGrid;

    if (showGrid) {
      scene.style.removeProperty("height");
      artwork.replaceChildren();
      cards.clear();
      rail.replaceChildren(scene, grid);
      renderGrid();
      if (restore) setScroll(gridOrigin() + gridOffset);
    } else {
      runway.append(scene);
      rail.replaceChildren(runway);
      measure();
      if (restore) {
        position = target = stackPosition;
        offset = 0;
        setScroll(origin() + position * step);
        raw = read();
        render();
      } else {
        raw = read();
      }
    }
  }

  function changePage(index) {
    page = clamp(index, pageCount - 1);
    renderGrid();
    setScroll(gridOrigin());
  }

  function move(direction) {
    markViewed();
    const index = direction > 0 ? Math.floor(position + 0.01) + 1 : Math.ceil(position - 0.01) - 1;
    jump(index, true);
  }

  function open(index, trigger) {
    stopAnimation();
    clearMagnification();
    frozen = true;
    savedScroll = scrollPosition();
    openAsset(order[index], trigger);
  }

  const viewerObserver = viewer ? new MutationObserver(() => {
    if (!frozen || viewer.classList.contains("is-open")) return;
    setScroll(savedScroll);
    if (!gridOpen) {
      raw = read();
      offset = raw - position * step;
      target = position;
      render();
    }
    frozen = false;
  }) : null;
  viewerObserver?.observe(viewer, { attributes: true, attributeFilter: ["class"] });

  rail.addEventListener("scroll", scroll, passiveOptions);
  window.addEventListener("scroll", scroll, passiveOptions);
  artwork.addEventListener("pointermove", trackPointer, passiveOptions);
  artwork.addEventListener("pointerleave", clearMagnification, passiveOptions);
  finePointer.addEventListener("change", clearMagnification, options);
  rail.addEventListener("focusin", (event) => {
    if (event.target.matches(":focus-visible")) clearMagnification();
  }, options);
  rail.addEventListener("click", (event) => {
    if (frozen) return;
    const tile = event.target.closest("[data-surfer-index]");
    if (tile) open(Number(tile.dataset.surferIndex), tile);
  }, options);
  rail.addEventListener("keydown", (event) => {
    if (frozen || gridOpen || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") move(1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") move(-1);
    else if (event.key === "Home") jump(0, true);
    else if (event.key === "End") jump(last, true);
    else if (event.key === "Enter" && event.target === rail) {
      const index = Math.round(clamp(position, last));
      open(index, cards.get(index)?.firstElementChild);
    } else return;
    event.preventDefault();
  }, options);
  pageMenu.addEventListener("change", () => changePage(Number(pageMenu.value)), options);

  return {
    configure({ desktop, reduced }) {
      if (pinned === desktop && flat === reduced) return;
      const initial = pinned === undefined;
      rememberView();
      if (reduced && !gridOpen) page = Math.floor(clamp(position, last) / pageSize);
      pinned = desktop;
      flat = reduced;
      const header = document.querySelector(".site-header");
      stickyTop = pinned ? 0 : (header?.offsetHeight || 0);
      section.style.setProperty("--surfer-sticky-top", `${stickyTop}px`);
      section.toggleAttribute("data-surfer-pinned", pinned);
      rail.tabIndex = 0;
      showView(flat, !initial);
    },
    measure,
    openEntry(entryIndex, browseOnly = false) {
      const index = order.indexOf(entryIndex);
      if (index < 0) return;
      if (gridOpen) changePage(Math.floor(index / pageSize));
      else jump(index);
      const trigger = rail.querySelector(`[data-surfer-index="${index}"]`);
      if (browseOnly) trigger?.focus({ preventScroll: true });
      else open(index, trigger);
    },
    relabel(label) {
      rail.querySelectorAll("[data-surfer-index]").forEach((tile) => {
        tile.setAttribute("aria-label", label(order[Number(tile.dataset.surferIndex)]));
      });
    },
    destroy() {
      stopAnimation();
      clearMagnification();
      viewerObserver?.disconnect();
      listeners.abort();
      rail.removeAttribute("tabindex");
      introHome.prepend(intro);
      toolbarHome.append(toolbar);
      rail.replaceChildren();
    },
  };
};
