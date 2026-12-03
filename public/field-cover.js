const cover = document.querySelector('.field-cover');
if (cover) {
  const canvas = cover.querySelector('[data-field-art]');
  const button = cover.querySelector('.field-next');
  const object = cover.querySelector('.field-object');
  function refresh() {
    const form = object.dataset.form;
    for (const project of cover.querySelectorAll('[data-project]')) {
      project.hidden = project.dataset.project !== form;
    }
    button.hidden = !object.classList.contains('is-ready');
  }
  button.addEventListener('click', () => canvas.dispatchEvent(new Event('field:morph')));
  canvas.addEventListener('field:change', refresh);
  new MutationObserver(refresh).observe(object, { attributes: true, attributeFilter: ['class','data-form'] });
  refresh();
}
