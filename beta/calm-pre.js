/* Calm theme: cap canvas glow; apply light/dark before paint; hide zero-size chart errors. */
(() => {
  const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowBlur');
  Object.defineProperty(CanvasRenderingContext2D.prototype, 'shadowBlur', {
    configurable: true,
    get() { return d.get.call(this); },
    set(v) { d.set.call(this, Math.min(Number(v) || 0, 8)); }
  });
  const a = CanvasRenderingContext2D.prototype.arc;
  CanvasRenderingContext2D.prototype.arc = function (x, y, r, ...rest) { return a.call(this, x, y, Math.max(0, r), ...rest); };
  try { if (localStorage.getItem('moatfolio.theme') === 'light') document.documentElement.classList.add('light'); } catch (e) {}
})();
