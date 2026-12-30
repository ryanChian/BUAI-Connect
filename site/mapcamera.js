// Moves the family map: drag with a glide, scroll and pinch to zoom, trackpad swipes, and smooth flights.
// The way it handles a mouse and a trackpad comes from Ryan's tech atlas.
const MapCamera = (() => {
  const FLIGHT_MS = 750, GLIDE_TAU = 260, MIN_GLIDE = .08, FRESH_MS = 60, SAMPLE_MS = 90, REST_MS = 150, PAGE_SCROLL_MS = 300, DRAG_SLOP = 6;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // A mouse wheel zooms, a two-finger swipe pans, and a pinch arrives as a wheel event with ctrlKey.
  function wheelKind(e, last, now) {
    if (e.ctrlKey || e.metaKey) return 'pinch';
    if (last && last.kind !== 'pinch' && now - last.t <= REST_MS) return last.kind;
    if (e.deltaMode) return 'wheel';
    if (e.deltaX) return 'pan';
    const w = e.wheelDeltaY, d = Math.abs(e.deltaY);
    if (w && w % 120 === 0) return 'wheel';
    if (w && Math.abs(w + 3 * e.deltaY) < 1e-6 && d < 50) return 'pan';
    return d >= 50 && Number.isInteger(d) ? 'wheel' : 'pan';
  }

  // onMove runs on every frame. onSettle runs when the person stops moving the map themselves.
  function create(svg, { onMove, onSettle }) {
    const target = d3.select(svg);
    let samples = [], glide = 0, rest = 0, last = null, pageScroll = -Infinity;
    const at = () => d3.zoomTransform(svg);
    const stop = () => { cancelAnimationFrame(glide); clearTimeout(rest); target.interrupt(); };
    const settleSoon = () => { clearTimeout(rest); rest = setTimeout(onSettle, REST_MS); };

    const zoom = d3.zoom().clickDistance(DRAG_SLOP).filter(e => !e.button && e.type !== 'dblclick')
      .on('start', e => { if (e.sourceEvent) { stop(); samples = []; svg.classList.add('moving'); } })
      .on('zoom', e => {
        const t = e.transform, now = performance.now();
        if (e.sourceEvent) samples = [...samples.filter(s => now - s.t < SAMPLE_MS && s.k === t.k), { t: now, x: t.x, y: t.y, k: t.k }];
        onMove(t);
      })
      .on('end', e => {
        svg.classList.remove('moving');
        if (!e.sourceEvent) return;
        const a = samples[0], b = samples.at(-1), now = performance.now();
        const v = a && b.t > a.t && now - b.t < FRESH_MS ? { x: (b.x - a.x) / (b.t - a.t), y: (b.y - a.y) / (b.t - a.t) } : null;
        if (v && !calm() && Math.hypot(v.x, v.y) > MIN_GLIDE) slide(v, now); else onSettle();
      });
    function slide(v, from) {
      glide = requestAnimationFrame(now => {
        const dt = Math.min(40, Math.max(1, now - from)), k = at().k, keep = Math.exp(-dt / GLIDE_TAU);
        zoom.translateBy(target, v.x * dt / k, v.y * dt / k);
        const next = { x: v.x * keep, y: v.y * keep };
        if (Math.hypot(next.x, next.y) > MIN_GLIDE / 2) slide(next, now); else onSettle();
      });
    }
    const watchPage = e => { if (!svg.contains(e.target)) pageScroll = performance.now(); };
    addEventListener('wheel', watchPage, { passive: true, capture: true });

    target.call(zoom).on('dblclick.zoom', null).on('wheel.zoom', e => {
      const now = performance.now();
      // A scroll that began on the page keeps scrolling the page when it reaches the map.
      if (now - pageScroll < PAGE_SCROLL_MS) { pageScroll = now; return; }
      e.preventDefault();
      const kind = wheelKind(e, last, now), unit = e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? 400 : 1;
      last = { kind, t: now };
      stop();
      if (kind === 'pan') { const k = at().k; zoom.translateBy(target, -e.deltaX * unit / k, -e.deltaY * unit / k); }
      else zoom.scaleBy(target, 2 ** (Math.max(-160, Math.min(160, -e.deltaY * unit)) * (kind === 'pinch' ? .012 : .003)), d3.pointer(e, svg));
      settleSoon();
    }, { passive: false });

    // Flights zoom out and back in along the way, like the atlas. They are instant when the device asks for less motion.
    const go = (move, smooth, ms = FLIGHT_MS) => {
      stop();
      svg.classList.remove('moving');
      move(smooth && !calm() ? target.transition().duration(ms).ease(d3.easeCubicInOut) : target);
    };
    return {
      at,
      limits(range, size, extent) { zoom.scaleExtent(range).extent([[0, 0], [size.w, size.h]]).translateExtent(extent); },
      fly: (t, smooth) => go(s => s.call(zoom.transform, d3.zoomIdentity.translate(t.x, t.y).scale(t.k)), smooth),
      zoomBy(f, point) { go(s => s.call(zoom.scaleBy, f, point), true, 220); clearTimeout(rest); rest = setTimeout(onSettle, 260); },
      panBy(dx, dy) { const k = at().k; go(s => s.call(zoom.translateBy, dx / k, dy / k), true, 160); clearTimeout(rest); rest = setTimeout(onSettle, 200); },
      close() { stop(); removeEventListener('wheel', watchPage, { capture: true }); }
    };
  }
  return { create, wheelKind };
})();
