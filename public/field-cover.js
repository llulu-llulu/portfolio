const cover = document.querySelector('.field-cover');
if (cover) {
  const canvas = cover.querySelector('[data-field-art]');
  const button = cover.querySelector('.field-next');
  const object = cover.querySelector('.field-object');
  const panels = cover.querySelectorAll('.field-project[data-project], [data-casebook-panel][data-project]');

  function refresh() {
    for (const panel of panels) panel.hidden = panel.dataset.project !== object.dataset.form;
  }

  button.addEventListener('click', () => {
    const previous = object.dataset.form;
    canvas.dispatchEvent(new Event('field:morph'));
    if (object.dataset.form === previous) object.dataset.form = previous === 'orb' ? 'knot' : 'orb';
    refresh();
  });
  canvas.addEventListener('field:change', refresh);
  // The selector remains usable when the browser only supports the poster.
  button.hidden = false;
  refresh();
}
