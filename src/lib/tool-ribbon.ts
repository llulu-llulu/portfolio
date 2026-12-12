import type { Locale } from './content.ts';

// Small marks share a 32-unit grid. Keep the second pass lightweight by
// referencing the first pass's vector shapes within the same document.
const tools = [
  ['Java', `<path fill="#ee682b" d="M17.8.3c3.6 6.6-9.5 7.3-4.3 13.7-8.1-6.7 5-8.7 4.3-13.7Zm5.1 5.4c-8.5 4.7.3 6.7-6.8 10.5 3.3-3.7-6.5-6.4 6.8-10.5Z"/>
    <path fill="#3781ac" d="M12 14.3c-11 3.3 5.6 2.9 11 1.4-5.3 4.2-27.6 2.4-11-1.4Zm-1.7 4.5c-3.6 2.3 7.6 2 10.4.7l2 1c-6.5 2.9-20.6 1.2-12.4-1.7Zm1.6 4.1c-3.7 1.8 5.1 1.9 7.5.6l2.3 1.2c-5 2.8-16.3.4-9.8-1.8Zm11.6-7c8-3.5 7.5 6-1 6.8 5.7-2.5 6.1-7.4 1-6.8ZM7.9 24.7c-14.5 4.2 15.9 4.3 18.5.3C27 30.8-10 29.9 7.9 24.7Zm20.3.8c1.5 4.2-12.2 5-20.8 4.1 7.9 2.3 23.1 1.4 20.8-4.1Z"/>`],
  ['Spring Boot', `<path fill="#6aad38" d="M8.4 3h15.2l7.5 13-7.5 13H8.4L.9 16Z"/>
    <path d="M16 7.6v8.2m-4.5-5.5a7.2 7.2 0 1 0 9 0" fill="none" stroke="white" stroke-width="2.6" stroke-linecap="round"/>`],
  ['Redis', `<path d="m2 21 14-5 14 5v3.8l-14 5.8-14-5.8Zm0-6 14-5 14 5v3.8l-14 5.8-14-5.8Zm0-6 14-5 14 5v3.8l-14 5.8-14-5.8Z" fill="#ae241c"/>
    <path d="m2 21 14-5 14 5-14 5.5Zm0-6 14-5 14 5-14 5.5ZM2 9l14-5 14 5-14 5.5Z" fill="#e8382d"/>
    <path fill="#fff" d="m14 10 6 .3-4.7 2.1Zm-1-3 2-.4-.3-1 1.8.6 2.7-.6-1.1 1 2.2.6-2.8.1-.9 1-1-1.1Z"/><ellipse cx="10" cy="9.1" rx="2.7" ry="1.15" fill="white"/><path fill="#802021" d="m21 9 2.8-1.3 3 1.3-3 1.2Z"/>`],
  ['MySQL', `<g stroke="var(--mysql-mark)" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M30 28c-2.3-4.1-5.7-4.5-7.1-6.5 1.5-.5 3.4-.6 5.1-.7C21.7 18 23.3 6.6 10.5 5.5 6.1 2.6 3.9 2 2.9 3.8c-1 2.3 3.7 4.4 4.1 7.6.7 3.4 2.1 6 4.8 7.4l1.7-4C16 21.3 21 23.6 23 24.8"/>
    <path d="m7.4 6 .7.8"/></g>`],
  ['Python', `<path fill="#3976a5" d="M15.6 1.6c-7.3 0-7.2 3.2-7.2 7.2h7.8v1H5.9c-6.5 0-6.9 14 0 14h1.6v-4a4.3 4.3 0 0 1 4.3-4.3h8a3.7 3.7 0 0 0 3.7-3.7V5.5c0-2.8-3.6-3.9-7.9-3.9Z"/>
    <path fill="#ffcf3c" d="M16.4 30.4c7.3 0 7.2-3.2 7.2-7.2h-7.8v-1h10.3c6.5 0 6.9-14 0-14h-1.6v4a4.3 4.3 0 0 1-4.3 4.3h-8a3.7 3.7 0 0 0-3.7 3.7v6.3c0 2.8 3.6 3.9 7.9 3.9Z"/>
    <g fill="white"><circle cx="12.1" cy="5.6" r="1.35"/><circle cx="19.9" cy="26.4" r="1.35"/></g>`],
  ['FastAPI', `<circle cx="16" cy="16" r="14.5" fill="#00988b"/><path fill="white" d="M17 5 8 17.7h6.6L13.5 27 24 13.6h-7.6Z"/>`],
  ['Docker', `<path fill="#2287e8" d="M1 16h19.4c1.6 0 2.6-.1 3.7-.6-1.5-1.9-1.4-4.3-.5-6.4 2.1 1.1 3.3 2.6 3.4 4.4 1.5-.5 3.1-.3 4.5.4-.9 2.4-3.3 3.1-5.7 3C23 24 18 27 10.6 27 4.3 27 1 22.4 1 16ZM2 12h3.2v3.2H2Zm4 0h3.2v3.2H6Zm4 0h3.2v3.2H10Zm4 0h3.2v3.2H14Zm4 0h3.2v3.2H18ZM6 8h3.2v3.2H6Zm4 0h3.2v3.2H10Zm4 0h3.2v3.2H14Zm0-4h3.2v3.2H14Z"/><circle cx="6.8" cy="19.4" r="1" fill="white"/>`],
  ['React', `<g stroke="var(--react-mark)" stroke-width="1.55" fill="none">
    <ellipse cx="16" cy="16" rx="15" ry="5.7"/><ellipse cx="16" cy="16" rx="15" ry="5.7" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="15" ry="5.7" transform="rotate(120 16 16)"/>
    </g><circle cx="16" cy="16" r="2.8" fill="var(--react-mark)"/>`],
  ['Git', `<rect x="5" y="5" width="22" height="22" rx="2.2" transform="rotate(45 16 16)" fill="#ed5138"/>
    <g fill="white"><path stroke="white" stroke-width="2.2" d="m10.4 6.3 11.5 11.5M15 11v11.8"/><circle cx="15" cy="11" r="2.5"/><circle cx="22" cy="18" r="2.5"/><circle cx="15" cy="23" r="2.5"/></g>`],
  ['TypeScript', `<rect x="2" y="2" width="28" height="28" rx="3.2" fill="#3276b9"/>
    <path fill="white" d="M7 14h10.6v2.5h-3.8V27h-3V16.5H7Zm19.7.6v2.8c-2-1.4-5.1-1.6-5.1.2 0 2 5.9 1.7 5.9 6 0 3.8-4.9 4.5-8.8 3v-3c2.1 1.5 5.8 2 5.8.1 0-2.2-6-1.9-6-6.1 0-3.9 4.8-4.5 8.2-3Z"/>`],
  ['Nginx', `<path fill="#159447" d="M16 1 29 8.5v15L16 31 3 23.5v-15Z"/>
    <path fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5" d="M10.6 22V10l10.8 12V10"/>`],
];

export function toolRibbon(locale: Locale): string {
  const list = (duplicate: boolean) => tools.map(([name, mark], index) => {
    const id = 'ribbon-mark-' + index;
    return `<li><svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${duplicate
      ? `<use href="#${id}"/>` : `<g id="${id}">${mark}</g>`}</svg>${name}</li>`;
  }).join('');

  return `<section class="tool-ribbon" aria-label="${locale === 'zh' ? '开发技术与工具' : 'Languages and tools'}">
    <div class="tool-ribbon-track">
      <ul role="list">${list(false)}</ul>
      <ul aria-hidden="true">${list(true)}</ul>
    </div>
  </section>`;
}
