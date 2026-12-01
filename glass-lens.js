"use strict";
/* Clear optical lenses. Only the real backdrop is displaced; never the content. */
(() => {
  const defs = document.getElementById("glassFilters");
  if (!defs) return;
  const NS = "http://www.w3.org/2000/svg";
  const supported = Boolean(window.CSS && (
    CSS.supports("backdrop-filter", 'url("#liquid-probe")') ||
    CSS.supports("-webkit-backdrop-filter", 'url("#liquid-probe")')
  ));
  const settings = window.CONFIG?.glass || {};
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const zoom = clamp(Number(settings.magnification) || 1.095, 1.02, 1.18);
  const strength = clamp(Number(settings.refraction) || 1, .25, 1.8);
  const panes = new Map(), pending = new Set();
  let frame = 0, serial = 0;
  function svg(name, attributes) {
    const node = document.createElementNS(NS, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)));
    return node;
  }
  function entryFor(element) {
    if (panes.has(element)) return panes.get(element);
    const id = "liquid-optics-" + (++serial);
    const filter = svg("filter", { id, x: "0", y: "0", filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" });
    const image = svg("feImage", { x: "0", y: "0", preserveAspectRatio: "none", result: "lens-map" });
    const displacement = svg("feDisplacementMap", { in: "SourceGraphic", in2: "lens-map", scale: "0", xChannelSelector: "R", yChannelSelector: "G" });
    filter.append(image, displacement); defs.append(filter);
    const canvas = document.createElement("canvas"), context = canvas.getContext("2d");
    const entry = { filter, image, displacement, canvas, context, last: "", focusX: .5, focusY: .5 };
    panes.set(element, entry);
    return entry;
  }
  function fraction(value) {
    const number = Number.parseFloat(value);
    return Number.isFinite(number) ? clamp(number / 100, .2, .8) : .5;
  }
  function draw(element) {
    const entry = entryFor(element);
    if (!entry.context || !element.isConnected) return;
    const style = getComputedStyle(element);
    if (style.visibility === "hidden" || style.display === "none") return;
    // Layout dimensions exclude the tether scale/rotation and the drawer transform.
    const width = Number.parseFloat(style.width) - Number.parseFloat(style.borderLeftWidth || 0) - Number.parseFloat(style.borderRightWidth || 0);
    const height = Number.parseFloat(style.height) - Number.parseFloat(style.borderTopWidth || 0) - Number.parseFloat(style.borderBottomWidth || 0);
    if (!(width > 1 && height > 1)) return;
    const rawRadius = Number.parseFloat(style.borderTopLeftRadius) || 0;
    const radius = clamp(style.borderTopLeftRadius.includes("%") ? Math.min(width, height) * rawRadius / 100 : rawRadius, 0, Math.min(width, height) / 2);
    const targetX = fraction(style.getPropertyValue("--focus-x")), targetY = fraction(style.getPropertyValue("--focus-y"));
    entry.focusX += (targetX - entry.focusX) * .24;
    entry.focusY += (targetY - entry.focusY) * .24;
    const moving = Math.abs(targetX - entry.focusX) + Math.abs(targetY - entry.focusY) > .003;
    const focusX = width * entry.focusX, focusY = height * entry.focusY;
    const key = [width.toFixed(1), height.toFixed(1), radius.toFixed(1), focusX.toFixed(1), focusY.toFixed(1)].join(":");
    if (entry.last === key) return;
    entry.last = key;
    entry.filter.setAttribute("width", String(width)); entry.filter.setAttribute("height", String(height));
    entry.image.setAttribute("width", String(width)); entry.image.setAttribute("height", String(height));
    const ratio = Math.min(1, 384 / Math.max(width, height));
    const rw = Math.max(2, Math.round(width * ratio)), rh = Math.max(2, Math.round(height * ratio));
    if (entry.canvas.width !== rw || entry.canvas.height !== rh) { entry.canvas.width = rw; entry.canvas.height = rh; }
    const pixels = entry.context.createImageData(rw, rh);
    const halfX = width / 2, halfY = height / 2;
    const cornerX = halfX - radius, cornerY = halfY - radius;
    const rimWidth = clamp(radius * .62, 5, 18);
    const rimPower = clamp(Math.min(width, height) * .027, 1.1, 5.8) * strength;
    const lensZoom = element.classList.contains("dynamic-island") ? Math.min(1.13, zoom + .015) : zoom;
    const zoomFactor = 1 - 1 / lensZoom;
    // feDisplacementMap: offset = scale * (channel - .5). Reserve the full signed range.
    // A subpixel scale would saturate the map and remove almost all magnification.
    const maxOffset = Math.max(width, height) * .8 * zoomFactor + rimPower + 1;
    const scale = maxOffset * 2;
    for (let y = 0; y < rh; y++) {
      const py = (y + .5) * height / rh;
      for (let x = 0; x < rw; x++) {
        const px = (x + .5) * width / rw;
        const lx = px - halfX, ly = py - halfY;
        const qx = Math.abs(lx) - cornerX, qy = Math.abs(ly) - cornerY;
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0), length = Math.hypot(ox, oy);
        const distance = length + Math.min(Math.max(qx, qy), 0) - radius;
        let nx = 0, ny = 0;
        if (length > .001) { nx = Math.sign(lx) * ox / length; ny = Math.sign(ly) * oy / length; }
        else if (qx > qy) nx = Math.sign(lx);
        else ny = Math.sign(ly);
        const depth = Math.max(0, -distance), t = clamp(depth / rimWidth, 0, 1);
        const edgeFade = clamp(depth / 2.4, 0, 1), fade = edgeFade * edgeFade * (3 - 2 * edgeFade);
        // Convex meniscus: strong bend just inside the rim, calm magnified center.
        const wave = 1 + .13 * Math.sin(px / 46 + py / 71);
        const meniscus = Math.sin(Math.PI * t) * (1 - t * .28) * rimPower * wave;
        const waterX = Math.sin(py / 67 + px / 103) * .24 * strength;
        const waterY = Math.sin(px / 79 - py / 111) * .24 * strength;
        const dx = distance < 0 ? ((focusX - px) * zoomFactor - nx * meniscus + waterX) * fade : 0;
        const dy = distance < 0 ? ((focusY - py) * zoomFactor - ny * meniscus + waterY) * fade : 0;
        const i = (y * rw + x) * 4;
        pixels.data[i] = Math.round(255 * clamp(.5 + dx / scale, 0, 1));
        pixels.data[i + 1] = Math.round(255 * clamp(.5 + dy / scale, 0, 1));
        pixels.data[i + 2] = 128; pixels.data[i + 3] = 255;
      }
    }
    entry.context.putImageData(pixels, 0, 0);
    entry.displacement.setAttribute("scale", scale.toFixed(3));
    entry.image.setAttribute("href", entry.canvas.toDataURL("image/png"));
    // Attach after the map exists, avoiding an empty/black first frame.
    if (!element.dataset.liquidLens) {
      element.style.setProperty("--liquid-lens", `url("#${entry.filter.id}")`);
      element.dataset.liquidLens = "ready";
    }
    if (moving) queue(element);
  }
  function flush() { frame = 0; const batch = [...pending]; pending.clear(); batch.forEach(draw); }
  function queue(element) {
    if (!supported || document.hidden) return;
    pending.add(element);
    if (!frame) frame = requestAnimationFrame(flush);
  }
  if (!supported) { document.documentElement.dataset.liquidGlass = "clear-fallback"; return; }
  const elements = [...document.querySelectorAll(".glass")];
  const resize = new ResizeObserver(records => records.forEach(record => queue(record.target)));
  const changes = new MutationObserver(records => records.forEach(record => queue(record.target)));
  elements.forEach(element => { resize.observe(element); changes.observe(element, { attributes: true, attributeFilter: ["class"] }); queue(element); });
  document.addEventListener("liquidglass:focus", event => { if (event.detail?.element) queue(event.detail.element); });
  window.addEventListener("resize", () => elements.forEach(queue), { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) elements.forEach(queue); });
  document.documentElement.dataset.liquidGlass = "refractive";
})();
