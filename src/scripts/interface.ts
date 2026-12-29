const menu = document.querySelector<HTMLElement>('.site-nav');
const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
toggle?.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  menu?.classList.toggle('is-open', open);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { toggle?.setAttribute('aria-expanded','false'); menu?.classList.remove('is-open'); }
});
document.querySelectorAll<HTMLButtonElement>('[data-open-dialog]').forEach(button => {
  const dialog = document.getElementById(button.dataset.openDialog || '') as HTMLDialogElement | null;
  button.addEventListener('click', () => dialog?.showModal());
  dialog?.querySelector('.dialog-close')?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
});
document.querySelectorAll<HTMLElement>('.head-target').forEach(head => {
  head.addEventListener('pointermove', event => {
    const rect = head.getBoundingClientRect();
    head.style.setProperty('--preview-y', Math.max(-45, Math.min(rect.height * .5, event.clientY - rect.top - 50)) + 'px');
  });
});
