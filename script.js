"use strict";
(() => {
  const C = window.CONFIG;
  const $ = id => document.getElementById(id);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const safeUrl = (value, local = false) => {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value, window.location.href);
      return /^(https?:|file:)$/.test(url.protocol) && (local || /^https?:$/.test(url.protocol)) ? value : "";
    } catch { return ""; }
  };
  document.title = C.siteTitle;
  $("siteTitle").textContent = C.siteTitle;
  $("footerBrand").textContent = C.siteTitle;
  document.querySelector('meta[name="description"]').content = C.siteTitle + " — " + C.name + " / " + C.subtitle;
  document.querySelectorAll("[data-profile-name]").forEach(el => { el.textContent = C.name; });
  document.querySelectorAll("[data-profile-subtitle]").forEach(el => { el.textContent = C.subtitle; });
  document.querySelectorAll("[data-avatar]").forEach(el => { el.src = safeUrl(C.avatar, true); el.alt = "Avatar " + C.name; });
  ["social", "info", "hobbies"].forEach(key => { $(key + "Title").textContent = C.headings[key]; });
  $("locationLabel").textContent = C.info.labels.location;
  $("occupationLabel").textContent = C.info.labels.occupation;
  $("locationValue").textContent = C.info.location;
  $("occupationValue").textContent = C.info.occupation;
  $("year").textContent = new Date().getFullYear();
  const bg = $("bg-video");
  if (bg.getAttribute("src") !== C.backgroundVideo) bg.src = safeUrl(C.backgroundVideo, true);
  bg.muted = true;
  if (reducedMotion) bg.pause();
  else bg.play().catch(() => {});
  const iconPaths = {
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    github: '<path d="M9 19c-4.3 1.3-4.3-2.2-6-2.7M15 21v-3.5c0-1 .1-1.5-.5-2 3-.4 6.2-1.5 6.2-6.5A5 5 0 0 0 19.3 5c.1-1.3 0-2.5-.5-3-1.8 0-3.4 1.1-4 1.5a14 14 0 0 0-6 0C7.8 2.8 6.5 2 5 2c-.5.6-.6 1.8-.4 3a5 5 0 0 0-1.4 4c0 5 3.1 6.1 6.1 6.5-.5.5-.6 1.2-.5 2V21"/>',
    facebook: '<path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h2V2.2a25 25 0 0 0-3-.2c-3 0-5 1.8-5 5v2H7v4h3v8"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    tiktok: '<path d="M14 3v12a4.5 4.5 0 1 1-4-4.5M14 3c.5 3 2.5 5 6 5v4c-2.5 0-4-1-6-2"/>',
    youtube: '<path d="M22 12s0-3.1-.4-4.6a2.7 2.7 0 0 0-1.9-1.9C18 5 12 5 12 5s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.6a2.7 2.7 0 0 0 1.9 1.9C6 19 12 19 12 19s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9C22 15.1 22 12 22 12Z"/><path d="m10 9 5 3-5 3z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>'
  };
  C.socials.forEach(item => {
    const url = item.self ? window.location.href : item.url && safeUrl(item.url);
    const row = document.createElement(url ? "a" : "div"); row.className = "social-row";
    if (url) { row.href = url; row.target = item.self ? "_self" : "_blank"; if (!item.self) row.rel = "noopener noreferrer"; }
    else row.setAttribute("aria-disabled", "true");
    const icon = document.createElement("span"); icon.className = "social-icon"; icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = '<svg viewBox="0 0 24 24">' + (iconPaths[item.icon] || iconPaths.heart) + '</svg>';
    const copy = document.createElement("span"); copy.className = "social-copy";
    const title = document.createElement("strong"); title.textContent = item.name;
    const sub = document.createElement("small"); sub.textContent = item.text;
    const arrow = document.createElement("span"); arrow.className = "social-arrow"; arrow.textContent = "↗"; arrow.setAttribute("aria-hidden", "true");
    copy.append(title, sub); row.append(icon, copy, arrow); $("socialList").append(row);
  });
  C.hobbies.forEach(item => {
    const row = document.createElement("div"); row.className = "hobby-row";
    const label = document.createElement("span"); label.className = "hobby-name";
    const icon = document.createElement("span"); icon.className = "hobby-icon"; icon.textContent = item.icon; icon.setAttribute("aria-hidden", "true");
    const name = document.createElement("span"); name.textContent = item.name;
    const text = document.createElement("span"); text.className = "hobby-text"; text.textContent = item.text;
    label.append(icon, name); row.append(label, text); $("hobbyList").append(row);
  });
  function updateClock() {
    const now = new Date();
    $("clock").textContent = now.toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour12: false });
    $("clock").dateTime = now.toISOString();
  }
  updateClock(); setInterval(updateClock, 1000);
  let showBirthday = false;
  const birth = C.info.birthday ? new Date(C.info.birthday + "T12:00:00") : null;
  function updateBirthday() {
    if (!birth || Number.isNaN(birth.getTime())) { $("ageRow").hidden = true; return; }
    const now = new Date(), month = birth.getMonth(), day = birth.getDate();
    const isBirthday = now.getMonth() === month && now.getDate() === day;
    const age = now.getFullYear() - birth.getFullYear() - (now.getMonth() < month || (now.getMonth() === month && now.getDate() < day) ? 1 : 0);
    let next = new Date(now.getFullYear(), month, day);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (next < today) next = new Date(now.getFullYear() + 1, month, day);
    const days = Math.ceil((next - today) / 86400000);
    $("ageLabel").textContent = showBirthday || isBirthday ? C.info.labels.birthday : C.info.labels.age;
    const displayAge = Number.isFinite(Number(C.info.displayAge)) ? Number(C.info.displayAge) : age;
    $("ageValue").textContent = isBirthday ? "Hôm nay! (" + displayAge + "t)" : showBirthday ? "Còn " + days + " ngày" : displayAge + " tuổi";
  }
  updateBirthday();
  $("ageRow").addEventListener("click", () => { showBirthday = !showBirthday; updateBirthday(); });
  setInterval(updateBirthday, 60000);
  const roles = C.roles.filter(Boolean);
  const roleText = $("roleText");
  const typeConfig = C.typewriter || {};
  roleText.parentElement.setAttribute("aria-label", roles.join(", "));
  roleText.setAttribute("aria-hidden", "true");
  const roleLetters = roles.map(word => Array.from(word));
  let roleIndex = 0, letterIndex = 0, deletingRole = false;
  if (!roles.length) roleText.parentElement.hidden = true;
  else if (reducedMotion || typeConfig.enabled === false) roleText.textContent = roles.join(" · ");
  else {
    roleText.textContent = "";
    function typeRole() {
      const word = roleLetters[roleIndex];
      letterIndex += deletingRole ? -1 : 1;
      roleText.textContent = word.slice(0, Math.max(0, letterIndex)).join("");
      let delay = deletingRole ? (typeConfig.deleteMs || 45) : (typeConfig.typeMs || 85);
      if (!deletingRole && letterIndex >= word.length) {
        deletingRole = true; delay = typeConfig.holdMs || 1800;
      } else if (deletingRole && letterIndex <= 0) {
        deletingRole = false; letterIndex = 0; roleIndex = (roleIndex + 1) % roles.length;
        delay = typeConfig.pauseMs || 350;
      }
      setTimeout(typeRole, delay);
    }
    typeRole();
  }

  const dock = $("islandDock"), island = $("dynamicIsland"), toggle = $("islandToggle"), content = $("islandContent");
  const libraryToggle = $("islandPlaylistToggle"), library = $("islandPlaylist");
  let expanded = false, playlistOpen = false, morphTimer = 0, player;
  const morphMs = reducedMotion ? 0 : Math.max(240, Math.min(800, Number(C.island.morphMs) || 520));
  dock.style.setProperty("--island-morph-ms", morphMs + "ms");
  const tracks = C.music.tracks || [];
  const trackButtons = tracks.map((track, index) => {
    const button = document.createElement("button");
    button.type = "button"; button.className = "playlist-track"; button.dataset.trackIndex = String(index);
    button.style.setProperty("--i", index);
    button.setAttribute("aria-label", "Phát " + track.title);
    const number = document.createElement("span"); number.className = "playlist-number"; number.textContent = String(index + 1).padStart(2, "0"); number.setAttribute("aria-hidden", "true");
    const copy = document.createElement("span"); copy.className = "playlist-copy";
    const title = document.createElement("strong"); title.textContent = track.title;
    const artist = document.createElement("small"); artist.textContent = track.artist || "";
    const check = document.createElement("span"); check.className = "playlist-check"; check.textContent = "✓"; check.setAttribute("aria-hidden", "true");
    copy.append(title, artist); button.append(number, copy, check);
    button.addEventListener("click", () => { player.select(index, true); setPlaylist(false, true); });
    $("islandPlaylistTracks").append(button); return button;
  });
  $("islandTrackCount").textContent = String(tracks.length).padStart(2, "0") + " BÀI";
  player = window.createMusicPlayer(C, { onChange(state) {
    island.setAttribute("aria-label", "Dynamic Island: " + (state.track?.title || "Nhạc") + ". " + state.status);
    trackButtons.forEach((button, index) => button.setAttribute("aria-current", String(index === state.trackIndex)));
  } });
  function setPlaylist(value, restoreFocus = false) {
    playlistOpen = Boolean(value && expanded);
    if (!playlistOpen && library.contains(document.activeElement)) libraryToggle.focus({ preventScroll: true });
    island.classList.toggle("is-playlist-open", playlistOpen);
    dock.classList.toggle("is-playlist-open", playlistOpen);
    library.classList.toggle("is-open", playlistOpen);
    libraryToggle.setAttribute("aria-expanded", String(playlistOpen));
    libraryToggle.setAttribute("aria-label", playlistOpen ? "Đóng danh sách nhạc" : "Mở danh sách nhạc");
    library.setAttribute("aria-hidden", String(!playlistOpen)); library.inert = !playlistOpen;
    if (!playlistOpen) dock.scrollTop = 0;
    if (restoreFocus) libraryToggle.focus({ preventScroll: true });
  }
  function setExpanded(value) {
    if (expanded === value) return;
    expanded = value; clearTimeout(morphTimer);
    if (!value) setPlaylist(false);
    if (!value && content.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    $("islandLabel").setAttribute("aria-hidden", String(value));
    $("islandDetails").setAttribute("aria-hidden", String(!value));
    toggle.setAttribute("aria-expanded", String(value));
    toggle.setAttribute("aria-label", value ? "Thu gọn Dynamic Island" : "Mở Dynamic Island");
    content.inert = !value; content.setAttribute("aria-hidden", String(!value));
    island.classList.toggle("is-expanded", value);
    island.dataset.state = value ? "opening" : "closing";
    player.setExpanded(value);
    const settle = () => { island.dataset.state = expanded ? "expanded" : "compact"; };
    if (reducedMotion) settle(); else morphTimer = setTimeout(settle, morphMs);
  }
  toggle.addEventListener("click", () => setExpanded(!expanded));
  libraryToggle.addEventListener("click", () => setPlaylist(!playlistOpen));
  $("islandPlaylistClose").addEventListener("click", () => setPlaylist(false, true));
  toggle.addEventListener("keydown", event => {
    if (event.key === "ArrowDown") { event.preventDefault(); setExpanded(true); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setExpanded(false); }
    else if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); event.key === "ArrowRight" ? player.next() : player.previous(); }
  });
  function revealTrack(button) {
    const scroller = $("islandPlaylistTracks");
    const bounds = button.getBoundingClientRect(), viewport = scroller.getBoundingClientRect();
    if (bounds.bottom > viewport.bottom) scroller.scrollTop += bounds.bottom - viewport.bottom + 4;
    else if (bounds.top < viewport.top) scroller.scrollTop -= viewport.top - bounds.top + 4;
    if (dock.scrollHeight > dock.clientHeight) {
      const visible = dock.getBoundingClientRect(), item = button.getBoundingClientRect();
      if (item.bottom > visible.bottom) dock.scrollTop += item.bottom - visible.bottom + 8;
      else if (item.top < visible.top) dock.scrollTop -= visible.top - item.top + 8;
    }
  }
  function focusTrack(index) {
    const button = trackButtons[index]; if (!button) return;
    button.focus({ preventScroll: true });
    revealTrack(button);
  }
  library.addEventListener("transitionend", event => {
    // The detached lens changes bounds while emerging; reveal focus at its final size too.
    if (event.target === library && event.propertyName === "transform" && playlistOpen && trackButtons.includes(document.activeElement)) revealTrack(document.activeElement);
  });
  libraryToggle.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault(); setPlaylist(true);
      const selected = Math.max(0, player.state.trackIndex || 0);
      requestAnimationFrame(() => { if (playlistOpen) focusTrack(selected); });
    }
  });
  library.addEventListener("keydown", event => {
    const current = trackButtons.indexOf(document.activeElement);
    if (current < 0) return;
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? trackButtons.length - 1 : (current + (event.key === "ArrowDown" ? 1 : -1) + trackButtons.length) % trackButtons.length;
      focusTrack(next);
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !expanded || event.defaultPrevented) return;
    if (playlistOpen) setPlaylist(false, true);
    else { setExpanded(false); toggle.focus({ preventScroll: true }); }
  });
  document.addEventListener("pointerdown", event => { if (expanded && !dock.contains(event.target)) setExpanded(false); }, { passive: true });
  const preferences = {
    get(key, fallback) { try { return localStorage.getItem("noname.island." + key) || fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem("noname.island." + key, value); } catch {} }
  };
  function setTheme(value) {
    const original = value === "original" || value === "fusion";
    island.classList.toggle("island-theme-original", original);
    library.classList.toggle("island-theme-original", original);
    $("glassThemeBtn").setAttribute("aria-pressed", String(!original));
    $("originalThemeBtn").setAttribute("aria-pressed", String(original));
    preferences.set("theme", original ? "original" : "glass");
  }
  setTheme(preferences.get("theme", C.island.theme));
  $("glassThemeBtn").addEventListener("click", () => setTheme("glass"));
  $("originalThemeBtn").addEventListener("click", () => setTheme("original"));
  /* A held surface follows a bounded pull; a tap never triggers a jiggle. */
  if (!reducedMotion) {
    let drag = null, frame = 0, suppressed = null;
    const rubber = (delta, limit) => limit * delta / (Math.abs(delta) + 70);
    function resetSurface(surface) {
      surface.classList.remove("is-pressure");
      surface.style.setProperty("--drag-x", "0px"); surface.style.setProperty("--drag-y", "0px");
      surface.style.setProperty("--stretch-x", "1"); surface.style.setProperty("--stretch-y", "1"); surface.style.setProperty("--tilt", "0deg");
      surface.style.setProperty("--focus-x", "50%"); surface.style.setProperty("--focus-y", "50%");
      document.dispatchEvent(new CustomEvent("liquidglass:focus", { detail: { element: surface } }));
    }
    document.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;
      const surface = event.target.closest(".glass");
      if (!surface || (event.target.closest("button,input,a,select") && !event.target.closest("#islandToggle"))) return;
      if (drag) resetSurface(drag.surface);
      const rect = surface.getBoundingClientRect();
      drag = { surface, id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0, rect, moved: false };
    }, { passive: true });
    document.addEventListener("pointermove", event => {
      if (!drag || event.pointerId !== drag.id) return;
      drag.dx = event.clientX - drag.x; drag.dy = event.clientY - drag.y;
      if (Math.hypot(drag.dx, drag.dy) > 5) {
        if (!drag.moved) drag.surface.classList.add("is-pressure");
        drag.moved = true;
        if (!drag.surface.hasPointerCapture(event.pointerId)) drag.surface.setPointerCapture(event.pointerId);
      }
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0; if (!drag) return;
        const { surface, dx, dy, rect, moved } = drag;
        if (!moved) return;
        const floating = surface === island || surface === library;
        const limit = floating ? 38 : 22;
        // Keep the lens tethered to its anchor and inside the viewport.
        const pullX = Math.max(Math.min(0,8 - rect.left), Math.min(Math.max(0,innerWidth - rect.right - 8), rubber(dx, limit)));
        const pullY = floating ? Math.max(8 - rect.top, Math.min(Math.max(0,innerHeight - rect.bottom - 8), rubber(dy, limit))) : rubber(dy, limit);
        surface.style.setProperty("--drag-x", pullX + "px");
        surface.style.setProperty("--drag-y", pullY + "px");
        const amount = Math.min(.024, Math.hypot(dx,dy) * .00015);
        const horizontal = Math.abs(dx) >= Math.abs(dy);
        surface.style.setProperty("--stretch-x", String(1 + (horizontal ? amount : -amount * .38)));
        surface.style.setProperty("--stretch-y", String(1 + (horizontal ? -amount * .38 : amount)));
        surface.style.setProperty("--tilt", rubber(dx, .35) + "deg");
        surface.style.setProperty("--focus-x", (50 + rubber(dx, 12)) + "%");
        surface.style.setProperty("--focus-y", (50 + rubber(dy, 12)) + "%");
        document.dispatchEvent(new CustomEvent("liquidglass:focus", { detail: { element: surface } }));
      });
    }, { passive: true });
    function endDrag(event) {
      if (!drag || (event.pointerId !== undefined && event.pointerId !== drag.id)) return;
      const { surface, id, moved } = drag;
      drag = null; cancelAnimationFrame(frame); frame = 0;
      if (moved) suppressed = { surface, until: performance.now() + 350 };
      resetSurface(surface);
      if (surface.hasPointerCapture(id)) surface.releasePointerCapture(id);
    }
    document.addEventListener("pointerup", endDrag, { passive: true });
    document.addEventListener("pointercancel", endDrag, { passive: true });
    document.addEventListener("lostpointercapture", event => {
      // Touch first captures the child hit target; moving capture to the glass is not a release.
      if (drag && event.target === drag.surface && !drag.surface.hasPointerCapture(event.pointerId)) endDrag(event);
    }, { passive: true });
    window.addEventListener("blur", endDrag);
    document.addEventListener("visibilitychange", () => { if (document.hidden) endDrag({}); });
    document.addEventListener("click", event => {
      if (!suppressed || event.detail === 0 || performance.now() > suppressed.until) return;
      if (suppressed.surface.contains(event.target)) { event.preventDefault(); event.stopImmediatePropagation(); suppressed = null; }
    }, true);
    document.addEventListener("dragstart", event => { if (drag) event.preventDefault(); });
  }
  requestAnimationFrame(() => island.classList.add("is-ready"));
})();
