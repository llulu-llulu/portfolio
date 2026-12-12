(() => {
  const dialog = document.getElementById('quick-search');
  if (!dialog?.showModal) return;
  const input = dialog.querySelector('#quick-query');
  const list = dialog.querySelector('#quick-results');
  const status = dialog.querySelector('[aria-live]');
  const clear = dialog.querySelector('[data-quick-clear]');
  const empty = dialog.querySelector('.quick-empty');
  const groups = [...list.querySelectorAll('[role="group"]')];
  const zh = document.documentElement.lang.startsWith('zh');
  const normalize = value => value.normalize('NFKC').toLowerCase().trim();
  const entries = [...list.querySelectorAll('[data-quick-item]')].map(link => ({
    link, text: normalize(link.dataset.quickItem),
  }));
  let matches = [];
  let current = null;

  function select(link, scroll = false) {
    current?.setAttribute('aria-selected', 'false');
    current = link;
    if (!current) {
      input.removeAttribute('aria-activedescendant');
      return;
    }
    current.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', current.id);
    if (scroll) current.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  function filter() {
    const terms = normalize(input.value).split(/\s+/);
    matches = [];
    for (const { link, text } of entries) {
      link.hidden = !terms.every(term => text.includes(term));
      if (!link.hidden) matches.push(link);
    }
    groups.forEach(group => { group.hidden = !group.querySelector('a:not([hidden])'); });
    clear.hidden = !input.value;
    empty.hidden = !!matches.length;
    status.textContent = zh ? `${matches.length} 项结果` : `${matches.length} result${matches.length === 1 ? '' : 's'}`;
    list.scrollTop = 0;
    select(matches[0]);
  }

  function open() {
    if (dialog.open || document.querySelector('dialog[open]')) return;
    input.value = '';
    dialog.showModal();
    input.focus({ preventScroll: true });
    filter();
  }

  for (const trigger of document.querySelectorAll('[data-quick-open]')) {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
    trigger.setAttribute('aria-keyshortcuts', 'Control+k Meta+k /');
    trigger.addEventListener('click', open);
    trigger.hidden = false;
  }
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey || event.repeat) return;
    const shortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
    const slash = event.key === '/' && !event.ctrlKey && !event.metaKey;
    if (!shortcut && !slash) return;
    const target = event.target;
    if (slash && (target.isContentEditable || target.closest('input,textarea,select,[role="textbox"]'))) return;
    if (document.querySelector('dialog[open]:not(#quick-search)')) return;
    event.preventDefault();
    if (dialog.open && shortcut) dialog.close();
    else open();
  });

  input.addEventListener('input', filter);
  input.addEventListener('keydown', event => {
    if (event.isComposing || event.keyCode === 229 || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      current?.click();
    } else if (matches.length && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      event.preventDefault();
      const offset = event.key === 'ArrowDown' ? 1 : -1;
      select(matches[(matches.indexOf(current) + offset + matches.length) % matches.length], true);
    }
  });
  list.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const link = event.target.closest('a');
    if (link && link !== current) select(link);
  });
  list.addEventListener('click', event => {
    if (event.target.closest('a')) dialog.close();
  });
  clear.addEventListener('click', () => {
    input.value = '';
    filter();
    input.focus();
  });
  dialog.querySelector('[data-quick-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
