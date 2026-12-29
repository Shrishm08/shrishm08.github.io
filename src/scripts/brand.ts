const brand = document.querySelector<HTMLAnchorElement>('.brand');
if (brand) {
  const key = 'sm-mark-position';
  let pointer: number | null = null;
  let startX = 0, startY = 0, left = 0, top = 0, moved = false;
  function place(x: number, y: number) {
    if (!brand) return;
    const box = brand.getBoundingClientRect();
    const px = Math.max(0, Math.min(window.innerWidth - box.width, x));
    const py = Math.max(0, Math.min(window.innerHeight - box.height, y));
    brand.style.left = px + 'px';
    brand.style.top = py + 'px';
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) place(saved.x, saved.y);
  } catch { /* Storage may be unavailable. */ }
  brand.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const box = brand.getBoundingClientRect();
    pointer = event.pointerId; startX = event.clientX; startY = event.clientY;
    left = box.left; top = box.top; moved = false;
    brand.setPointerCapture(event.pointerId);
  });
  brand.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    const dx = event.clientX - startX, dy = event.clientY - startY;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    brand.classList.add('is-dragging');
    place(left + dx, top + dy);
  });
  const release = () => {
    if (pointer === null) return;
    pointer = null;
    brand.classList.remove('is-dragging');
    if (moved) {
      const box = brand.getBoundingClientRect();
      try { sessionStorage.setItem(key, JSON.stringify({ x: box.left, y: box.top })); } catch { /* Optional persistence. */ }
    }
  };
  brand.addEventListener('pointerup', release);
  brand.addEventListener('pointercancel', release);
  brand.addEventListener('lostpointercapture', release);
  brand.addEventListener('click', event => {
    if (moved && event.detail !== 0) { event.preventDefault(); moved = false; }
  });
  window.addEventListener('resize', () => {
    if (!brand.style.left) return;
    const box = brand.getBoundingClientRect(); place(box.left, box.top);
  });
}
