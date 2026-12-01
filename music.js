"use strict";
/* Native background audio: no iframe, video player, or remote playback SDK. */
(() => {
  window.createMusicPlayer = function createMusicPlayer(config, hooks = {}) {
    const $ = id => document.getElementById(id);
    const audio = $("music-audio");
    const island = $("dynamicIsland");
    const tracks = (config.music.tracks || []).filter(track => track && typeof track.file === "string" && track.file.trim());
    const initialVolume = Number(config.music.volume);
    const volume = Number.isFinite(initialVolume) ? Math.max(0, Math.min(1, initialVolume)) : .55;
    const state = {
      trackIndex: 0, track: tracks[0] || {}, playing: false, audible: false,
      muted: false, needsGesture: false, loading: false, error: "", message: "",
      duration: 0, currentTime: 0, kind: "audio", expanded: false
    };
    const disposers = [];
    let version = 0, playAttempt = 0, destroyed = false, switching = false;
    let wantPlay = false, userPaused = config.music.autoplay === false;
    audio.preload = "auto";
    audio.volume = volume;
    audio.loop = false;
    audio.setAttribute("playsinline", "");

    function listen(element, type, handler, options) {
      if (!element) return;
      element.addEventListener(type, handler, options);
      disposers.push(() => element.removeEventListener(type, handler, options));
    }
    function safeUrl(value) {
      if (typeof value !== "string" || !value.trim()) return "";
      try {
        const parsed = new URL(value, location.href);
        return /^(https?:|file:)$/.test(parsed.protocol) ? parsed.href : "";
      } catch { return ""; }
    }
    function formatTime(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
      return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
    }
    function progress() {
      state.currentTime = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
      state.duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      const fraction = state.duration > 0 ? Math.max(0, Math.min(1, state.currentTime / state.duration)) : 0;
      if ($("islandProgress")) $("islandProgress").style.width = fraction * 100 + "%";
      const seekInput = $("islandSeek");
      if (seekInput) {
        seekInput.value = String(Math.round(fraction * 1000));
        seekInput.style.setProperty("--progress", fraction * 100 + "%");
        seekInput.disabled = !state.duration;
        seekInput.setAttribute("aria-valuetext", formatTime(state.currentTime) + " / " + formatTime(state.duration));
      }
      if ($("islandElapsed")) $("islandElapsed").textContent = formatTime(state.currentTime);
      if ($("islandDuration")) $("islandDuration").textContent = formatTime(state.duration);
      if ("mediaSession" in navigator && navigator.mediaSession.setPositionState && state.duration > 0) {
        try { navigator.mediaSession.setPositionState({ duration: state.duration, playbackRate: audio.playbackRate || 1, position: Math.min(state.currentTime, state.duration) }); } catch {}
      }
    }
    function render(message) {
      if (destroyed) return;
      if (message !== undefined) state.message = message;
      state.muted = audio.muted;
      state.audible = state.playing && !audio.muted && audio.volume > 0;
      const track = state.track;
      const title = track.title || "Chưa có bài hát";
      island.classList.toggle("is-playing", state.playing);
      island.classList.toggle("is-loading", state.loading);
      island.classList.toggle("needs-gesture", state.needsGesture);
      $("islandEqBars")?.classList.toggle("is-paused", !state.audible);
      if ($("islandCompactTitle")) $("islandCompactTitle").textContent = title;
      if ($("islandTrackTitle")) $("islandTrackTitle").textContent = title;
      if ($("islandTrackArtist")) $("islandTrackArtist").textContent = track.artist || "";
      $("islandPlayBtn")?.setAttribute("aria-label", state.playing || (state.loading && wantPlay) ? "Tạm dừng nhạc" : "Phát nhạc");
      $("islandPlayBtn")?.setAttribute("aria-pressed", String(state.playing));
      $("muteBtn")?.classList.toggle("is-muted", audio.muted || !audio.volume);
      $("muteBtn")?.setAttribute("aria-label", audio.muted ? "Bật tiếng" : "Tắt tiếng");
      const status = state.error || state.message || (state.needsGesture ? "Chạm để phát nhạc" : state.loading ? "Đang tải nhạc…" : state.playing ? audio.muted ? "Đã tắt tiếng" : "Đang phát · Tự chuyển bài" : "Đang tạm dừng");
      if ($("islandMusicStatus")) $("islandMusicStatus").textContent = status;
      const credit = $("musicCredit");
      if (credit) {
        const source = safeUrl(track.url || track.sourceUrl);
        if (source) { credit.href = source; credit.removeAttribute("aria-disabled"); }
        else { credit.removeAttribute("href"); credit.setAttribute("aria-disabled", "true"); }
        credit.title = track.credit || track.sourceLabel || "Nguồn: " + (track.artist || title);
        credit.textContent = track.creditLabel || track.artist || "Âm nhạc";
      }
      progress();
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = state.playing ? "playing" : "paused";
      if (hooks.onChange) hooks.onChange({ ...state, status });
    }
    function fail(message) {
      state.loading = false; state.playing = false;
      state.error = message; state.needsGesture = false;
      render("");
    }
    async function play() {
      if (!tracks.length || destroyed) return;
      const currentVersion = version, attempt = ++playAttempt;
      wantPlay = true; userPaused = false;
      state.error = ""; state.message = ""; state.loading = true;
      render();
      try {
        if (audio.error) audio.load();
        await audio.play();
        if (currentVersion !== version || attempt !== playAttempt || destroyed) return;
        state.needsGesture = false; state.error = ""; state.loading = false;
        state.playing = !audio.paused && !audio.ended;
        render("");
      } catch (error) {
        if (currentVersion !== version || attempt !== playAttempt || destroyed || error.name === "AbortError") return;
        state.loading = false;
        state.needsGesture = error.name === "NotAllowedError";
        if (state.needsGesture) render("Chạm để phát nhạc");
        else fail("Không tải được bài hát. Thử lại hoặc chọn bài khác.");
      }
    }
    function pause() {
      ++playAttempt; wantPlay = false; userPaused = true;
      state.needsGesture = false; state.loading = false; state.playing = false;
      audio.pause();
      render("");
    }
    function select(index, autoplay = true) {
      if (!tracks.length || destroyed) { render("Chưa có bài hát"); return; }
      ++version; ++playAttempt;
      switching = true;
      audio.pause();
      state.trackIndex = ((Math.trunc(Number(index)) || 0) % tracks.length + tracks.length) % tracks.length;
      state.track = tracks[state.trackIndex];
      state.playing = false; state.loading = false; state.needsGesture = false;
      state.error = ""; state.message = ""; state.currentTime = 0; state.duration = 0;
      wantPlay = autoplay; userPaused = !autoplay;
      audio.src = safeUrl(state.track.file);
      audio.load();
      switching = false;
      if ("mediaSession" in navigator && "MediaMetadata" in window) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: state.track.title || "", artist: state.track.artist || "", album: config.siteTitle || "" });
      }
      render("");
      if (autoplay) play();
    }
    function toggleMute() {
      audio.muted = !audio.muted;
      render();
      if (!audio.muted && state.needsGesture && !userPaused) play();
    }
    function seek(fraction) {
      if (!state.duration) return;
      audio.currentTime = Math.max(0, Math.min(1, Number(fraction) || 0)) * state.duration;
      progress();
    }
    function setExpanded(value) { state.expanded = Boolean(value); render(); }
    function unlock(event) {
      if (!event.isTrusted || userPaused || !state.needsGesture || state.error) return;
      if (event.target instanceof Element && event.target.closest("#islandPlayBtn, #islandNextBtn, #islandPrevBtn, #muteBtn, #islandSeek, [data-track-index]")) return;
      play();
    }
    ["play", "playing", "pause", "waiting", "canplay", "volumechange", "stalled"].forEach(type => listen(audio, type, () => {
      if (switching || destroyed) return;
      state.playing = !audio.paused && !audio.ended;
      state.loading = type === "waiting" || type === "stalled" ? wantPlay : ["playing", "pause", "canplay"].includes(type) ? false : state.loading;
      if (type === "playing") { state.needsGesture = false; state.error = ""; state.message = ""; }
      render();
    }));
    ["timeupdate", "loadedmetadata", "durationchange", "seeked"].forEach(type => listen(audio, type, progress));
    listen(audio, "error", () => { if (audio.getAttribute("src")) fail("Không tải được bài hát. Thử lại hoặc chọn bài khác."); });
    listen(audio, "ended", () => select(state.trackIndex + 1, true));
    listen(document, "pointerdown", unlock, { passive: true });
    listen(document, "keydown", unlock);
    listen($("islandPlayBtn"), "click", event => { event.stopPropagation(); state.playing || (state.loading && wantPlay) ? pause() : play(); });
    listen($("islandNextBtn"), "click", event => { event.stopPropagation(); select(state.trackIndex + 1, true); });
    listen($("islandPrevBtn"), "click", event => { event.stopPropagation(); select(state.trackIndex - 1, true); });
    listen($("muteBtn"), "click", toggleMute);
    if ($("islandSeek")) {
      $("islandSeek").min = "0"; $("islandSeek").max = "1000"; $("islandSeek").step = "1";
      listen($("islandSeek"), "input", event => { event.stopPropagation(); seek(Number(event.target.value) / 1000); });
    }
    if ("mediaSession" in navigator) {
      const mediaActions = {
        play, pause,
        previoustrack: () => select(state.trackIndex - 1, true),
        nexttrack: () => select(state.trackIndex + 1, true),
        seekto: event => { if (state.duration) seek(event.seekTime / state.duration); }
      };
      Object.entries(mediaActions).forEach(([name, handler]) => {
        try { navigator.mediaSession.setActionHandler(name, handler); disposers.push(() => navigator.mediaSession.setActionHandler(name, null)); } catch {}
      });
    }
    select(0, config.music.autoplay !== false);
    return {
      get state() { return { ...state }; },
      play, pause, toggle: () => state.playing || (state.loading && wantPlay) ? pause() : play(),
      select, next: () => select(state.trackIndex + 1, true), previous: () => select(state.trackIndex - 1, true),
      toggleMute, seek, setExpanded, unlock, refresh: () => render(),
      destroy() { pause(); destroyed = true; disposers.forEach(dispose => dispose()); }
    };
  };
})();
