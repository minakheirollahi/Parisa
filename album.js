(() => {
  "use strict";
  const data = window.albumContent;
  const book = document.querySelector("#book");
  const audio = document.querySelector("#audio");
  const previous = document.querySelector("#previous");
  const next = document.querySelector("#next");
  const coverNote = document.querySelector("#cover-note");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const icon = '<svg aria-hidden="true" viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="2" width="60" height="44" rx="3"/><circle cx="43" cy="14" r="5"/><path d="M3 40 22 22l11 10 8-7 20 18"/></svg>';
  const photo = (item, className = "", tape = true) => `
    <figure class="polaroid ${className}">
      ${tape ? '<span class="tape" aria-hidden="true"></span>' : ''}
      <div class="photo-area">
        ${item.src ? `<img src="${escape(item.src)}" alt="${escape(item.alt || item.label)}">` : `${icon}<span class="photo-label">${escape(item.label)}</span>`}
      </div>
      <figcaption>${escape(item.caption)}</figcaption>
    </figure>`;
  const decoration = (symbol, kind) => `<span class="deco ${kind}" aria-hidden="true">${symbol}</span>`;
  const pages = [];
  function page(className, label, html, hard = false) {
    const index = pages.length;
    const section = document.createElement("section");
    section.className = "page " + className;
    section.dataset.index = index;
    section.dataset.density = hard ? "hard" : "soft";
    section.setAttribute("aria-label", label);
    section.innerHTML = `<div class="page-inner">${html}${hard ? "" : `<span class="folio" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>`}</div>`;
    pages.push(section);
    book.append(section);
  }
  page("cover", "Cover", `
    <span class="kicker">${escape(data.cover.dedication)}</span>
    <h1>${escape(data.cover.titleLine)} <em>${escape(data.cover.titleAccent)}</em></h1>
    <p class="subtitle">${escape(data.cover.subtitle)}</p>
    ${photo(data.cover.photo)}
    ${decoration("✿", "flower")}${decoration("✧", "sparkle")}${decoration("♡", "heart")}
    <button type="button" class="open-button" data-open>Open your album <span aria-hidden="true">→</span></button>
  `, true);

  page("intro left", "Introduction", `
    <span class="kicker">A letter for you</span>
    <h2>${escape(data.introduction.heading)}</h2>
    <div class="letter"><span class="tape" aria-hidden="true"></span>
      ${data.introduction.paragraphs.map(paragraph => `<p>${escape(paragraph)}</p>`).join("")}
      <p class="signoff hand">${escape(data.introduction.signoff)}</p>
    </div>
    ${decoration("✿", "flower")}
  `);
  page("intro-photo right", "Introduction photo", `
    <span class="kicker">The beginning</span>
    ${photo(data.introduction.photo)}
    ${decoration("✧", "sparkle")}
    <p class="hand">Little pieces of a<br>life well loved. ♡</p>
  `);
  data.chapters.forEach((chapter, index) => {
    const number = String(index + 1).padStart(2, "0");
    const memoryLabel = `Memory ${number}`;
    page("memory-left left", memoryLabel + " photos", `
      
        <span class="kicker">Memory ${number}</span>
        <h2>Little moments</h2>
        ${decoration("✧", "sparkle")}
        <div class="collage ${escape(chapter.layout)}">${chapter.photos.map((item, i) => photo(item, "photo-" + (i + 1), i !== 2)).join("")}</div>
        ${decoration("✿", "flower")}
    `);
    pages.at(-1).querySelector(".page-inner").classList.add(chapter.theme);
    page("memory-right right", memoryLabel + " message", `
      <span class="kicker">A note from</span>
      <h2>${escape(chapter.name)}</h2>
      <span class="relationship">${escape(chapter.relationship)}</span>
      <p class="message">${escape(chapter.message)}</p>
      <div class="audio-card" data-audio-index="${index}">
        <div class="audio-title"><span>Listen to a little love</span><span class="cassette" aria-hidden="true"><span class="cassette-window"><i></i><i></i></span><span class="cassette-line"></span></span></div>
        <div class="audio-row">
          <button class="play-button" type="button" data-play aria-label="Play audio message" ${chapter.audio ? "" : "disabled"}>▶</button>
          <div class="audio-timeline">
            <input type="range" min="0" max="1000" value="0" step="1" data-seek aria-label="Playback position" disabled>
            <div class="audio-time"><span data-elapsed>0:00</span><span data-duration>—:—</span></div>
          </div>
        </div>
        <p class="audio-caption" data-audio-status role="status" aria-live="polite">${chapter.audio?.endsWith("sample-message.wav") ? "Sample audio · replace with a personal recording" : chapter.audio ? "Audio message" : "Recording to be added"}</p>
      </div>
      <span class="signoff hand">All my love, ${escape(chapter.name)} ♡</span>
    `);
    pages.at(-1).querySelector(".page-inner").classList.add(chapter.theme);
  });
  page("final", "Birthday letter", `
    <span class="kicker">The last little page</span>
    <h2>${escape(data.final.heading)}</h2>
    <p>${escape(data.final.letter)}</p>
    ${photo(data.final.photo)}
    <p class="closing hand">${escape(data.final.closing)}</p>
    ${decoration("✿", "flower")}${decoration("✧", "sparkle")}
  `, true);

  document.title = data.title;
  const total = pages.length;
  let flip = null;
  let current = 0;
  let portrait = true;
  let moving = false;
  let active = null;
  let lastTouch = null;
  const knownDurations = new Map();
  const labels = ["Cover", "Introduction", "Introduction photo"];
  data.chapters.forEach((chapter, i) => labels.push(`Memory ${i + 1} · photos`, `Memory ${i + 1} · letter`));
  labels.push("Birthday letter");

  function time(seconds) {
    if (!Number.isFinite(seconds)) return "—:—";
    return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
  }

  function updateAudio() {
    document.querySelectorAll("[data-audio-index]").forEach(card => {
      const index = Number(card.dataset.audioIndex);
      const selected = index === active;
      const duration = selected && Number.isFinite(audio.duration) ? audio.duration : knownDurations.get(index);
      const elapsed = selected ? audio.currentTime : 0;
      const playing = selected && !audio.paused;
      const button = card.querySelector("[data-play]");
      const seek = card.querySelector("[data-seek]");
      button.textContent = playing ? "Ⅱ" : "▶";
      button.setAttribute("aria-label", playing ? "Pause audio message" : "Play audio message");
      seek.disabled = !duration || !data.chapters[index].audio;
      seek.value = duration ? Math.round(elapsed / duration * 1000) : 0;
      seek.setAttribute("aria-valuetext", time(elapsed) + " of " + time(duration));
      card.querySelector("[data-elapsed]").textContent = time(elapsed);
      card.querySelector("[data-duration]").textContent = time(duration);
    });
  }
  function stopAudio() {
    audio.pause();
    if (audio.readyState) audio.currentTime = 0;
    active = null;
    updateAudio();
  }
  function visibleIndices() {
    return !portrait && current > 0 && current < total - 1 ? [current, current + 1] : [current];
  }
  function sync() {
    if (flip) {
      current = flip.getCurrentPageIndex();
      portrait = flip.getOrientation() === "portrait";
    }
    const visible = visibleIndices();
    if (active !== null && !visible.includes(4 + active * 2)) stopAudio();
    const range = visible.length === 2 ? `${current + 1}–${current + 2}` : String(current + 1);
    document.querySelector("#page-count").textContent = `${range} / ${total}`;
    document.querySelector("#page-label").textContent =
      visible.length === 2 && current >= 3 ? `Memory ${(current - 3) / 2 + 1}` : labels[current];
    document.querySelector("#reading-progress").style.width = `${(visible.at(-1) + 1) / total * 100}%`;
    previous.disabled = current === 0 || moving;
    next.disabled = current === total - 1 || moving;
    coverNote.hidden = current !== 0 || portrait;
    // The flip library may temporarily clone pages during portrait animations.
    // Delegated controls and a single audio element keep those clones synchronized.
    book.querySelectorAll(".page").forEach(element => {
      const shown = visible.includes(Number(element.dataset.index));
      element.setAttribute("aria-hidden", String(!shown));
      element.inert = !shown;
      if (!flip) element.hidden = !shown;
    });
    if (!flip) book.classList.toggle("single", visible.length === 1);
    updateAudio();
  }
  function navigate(direction) {
    if (moving || direction < 0 && current === 0 || direction > 0 && current === total - 1) return;
    stopAudio();
    if (flip) {
      if (reducedMotion.matches) direction > 0 ? flip.turnToNextPage() : flip.turnToPrevPage();
      else direction > 0 ? flip.flipNext("top") : flip.flipPrev("top");
    } else {
      if (portrait) current += direction;
      else current = direction > 0 ? (current === 0 ? 1 : Math.min(current + 2, total - 1)) : (current === 1 ? 0 : current - 2);
      sync();
    }
  }
  previous.addEventListener("click", () => navigate(-1));
  next.addEventListener("click", () => navigate(1));

  function prepareAudio(index) {
    if (active === index) return;
    stopAudio();
    active = index;
    audio.src = data.chapters[index].audio;
    audio.load();
  }
  book.addEventListener("click", event => {
    if (event.target.closest("[data-open]")) { navigate(1); return; }
    const button = event.target.closest("[data-play]");
    if (!button) return;
    const index = Number(button.closest("[data-audio-index]").dataset.audioIndex);
    prepareAudio(index);
    if (audio.paused) {
      audio.play().catch(error => {
        if (active !== index || error.name === "AbortError") return;
        book.querySelectorAll(`[data-audio-index="${index}"] [data-audio-status]`).forEach(element => {
          element.textContent = "Audio could not be played. Check the recording file.";
        });
        updateAudio();
      });
    } else audio.pause();
  });
  book.addEventListener("input", event => {
    if (!event.target.matches("[data-seek]")) return;
    const value = Number(event.target.value);
    const index = Number(event.target.closest("[data-audio-index]").dataset.audioIndex);
    prepareAudio(index);
    const seek = () => {
      if (active === index && Number.isFinite(audio.duration)) audio.currentTime = value / 1000 * audio.duration;
    };
    if (audio.readyState) seek();
    else audio.addEventListener("loadedmetadata", seek, { once: true });
  });
  // Keep slider gestures from being interpreted as a page drag.
  ["touchstart", "mousedown", "pointerdown"].forEach(type => {
    book.addEventListener(type, event => {
      if (event.target.closest("button, input, .message")) event.stopPropagation();
    }, true);
  });
  ["timeupdate", "play", "pause", "ended", "loadedmetadata", "durationchange"].forEach(type => {
    audio.addEventListener(type, () => {
      if (active !== null && Number.isFinite(audio.duration)) knownDurations.set(active, audio.duration);
      updateAudio();
    });
  });
  // Read each distinct recording's duration without downloading unnecessary audio data.
  const metadata = new Map();
  data.chapters.forEach((chapter, index) => {
    if (!chapter.audio) return;
    if (!metadata.has(chapter.audio)) {
      const probe = new Audio();
      probe.preload = "metadata";
      metadata.set(chapter.audio, probe);
      probe.addEventListener("loadedmetadata", () => {
        data.chapters.forEach((entry, i) => {
          if (entry.audio === chapter.audio && Number.isFinite(probe.duration)) knownDurations.set(i, probe.duration);
        });
        updateAudio();
      });
      probe.src = chapter.audio;
    }
  });

  document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest("input, button, a, textarea")) return;
    if (event.key === "ArrowRight") { event.preventDefault(); navigate(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); navigate(-1); }
  });

  function fallback() {
    flip = null;
    document.body.classList.add("fallback");
    const resize = () => {
      portrait = window.innerWidth <= 740;
      if (!portrait && current > 0 && current < total - 1 && current % 2 === 0) current -= 1;
      sync();
    };
    resize();
    window.addEventListener("resize", resize);
    book.addEventListener("touchstart", event => {
      if (event.target.closest("button, input")) return;
      lastTouch = event.changedTouches[0];
    }, { passive: true });
    book.addEventListener("touchend", event => {
      if (!lastTouch) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - lastTouch.clientX;
      const dy = touch.clientY - lastTouch.clientY;
      lastTouch = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) navigate(dx < 0 ? 1 : -1);
    }, { passive: true });
    document.querySelector(".tip").textContent = "Swipe or use the arrows to browse the album.";
  }

  if (window.St?.PageFlip) {
    flip = new window.St.PageFlip(book, {
      width: 520, height: 690, size: "stretch",
      minWidth: 290, maxWidth: 560, minHeight: 385, maxHeight: 743,
      showCover: true, usePortrait: true, autoSize: true,
      maxShadowOpacity: 0.23, flippingTime: 760,
      mobileScrollSupport: false, clickEventForward: true,
      showPageCorners: true, disableFlipByClick: false
    });
    flip.on("init", sync);
    flip.on("flip", sync);
    flip.on("changeOrientation", sync);
    flip.on("changeState", event => {
      moving = event.data === "flipping" || event.data === "user_fold";
      if (moving) stopAudio();
      sync();
    });
    flip.loadFromHTML(pages);
  } else {
    fallback();
  }
})();
