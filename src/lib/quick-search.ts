import { notes, projects, routeUrl, type Locale, type Localized } from './content.ts';

const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const paths = {
  search: 'M17 17l4.5 4.5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',
  project: 'm12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10 9-5m-9 5-9-5m9 5v10',
  note: 'M6 3h8l5 5v13H5V4a1 1 0 0 1 1-1Zm8 0v6h5m-10 4h6m-6 4h4',
  page: 'M4 7h13M4 12h16M4 17h9',
  clear: 'm6 6 12 12M18 6 6 18',
  enter: 'M20 5v8a2 2 0 0 1-2 2H4m5-5-5 5 5 5',
};
const icon = (key: keyof typeof paths) =>
  `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;

interface Destination {
  title: Localized;
  href: string;
  terms?: string[];
}

export function quickSearch(locale: Locale, base: string): string {
  const zh = locale === 'zh';
  const home = routeUrl({ locale, type: 'home' }, base);
  const pages: Destination[] = [
    { title: { zh: '首页', en: 'Home' }, href: home },
    { title: { zh: '全部项目', en: 'All projects' }, href: routeUrl({ locale, type: 'projects' }, base) },
    { title: { zh: '科研方向', en: 'Research' }, href: routeUrl({locale, type:'project', slug:'icu-optimization'},base) },
    { title: { zh: '技术与研究笔记', en: 'Engineering & research notes' }, href: routeUrl({ locale, type: 'notes' }, base) },
    { title: { zh: '关于我', en: 'About me' }, href: routeUrl({locale, type:'about'},base), terms: ['教育 技术栈 education skills'] },
  ];
  let index = 0;
  function group(kind: 'project' | 'note' | 'page', label: string, links: Destination[]) {
    return `<div role="group" aria-label="${label}">
      <div class="quick-label" aria-hidden="true">${label}</div>
      ${links.map(({ title, href, terms = [] }) => {
        const search = [title.zh, title.en, ...terms].join(' ');
        return `<a id="quick-item-${index++}" data-quick-item="${escape(search)}" role="option" aria-selected="false"
          tabindex="-1" href="${escape(href)}">${icon(kind)}<span>${escape(title[locale])}</span>${icon('enter')}</a>`;
      }).join('')}
    </div>`;
  }
  const projectLinks = projects.map(p => ({
    href: routeUrl({ locale, type: 'project', slug: p.slug }, base),
    title: p.title, terms: [p.slug, p.subtitle.zh, p.subtitle.en, ...p.tags],
  }));
  const noteLinks = notes.map(n => ({
    href: routeUrl({ locale, type: 'note', slug: n.slug }, base),
    title: n.title, terms: [n.slug, n.category.zh, n.category.en],
  }));
  const label = zh ? '搜索项目、笔记或页面' : 'Search projects, notes or pages';
  return `<dialog id="quick-search" aria-label="${zh ? '站内搜索' : 'Site search'}">
    <div class="quick-bar">
      ${icon('search')}
      <input id="quick-query" role="combobox" type="text" enterkeyhint="go" autocomplete="off" autocapitalize="none"
        spellcheck="false" aria-label="${label}" placeholder="${label}" autofocus
        aria-expanded="true" aria-autocomplete="list" aria-controls="quick-results">
      <button type="button" data-quick-clear aria-label="${zh ? '清空搜索' : 'Clear search'}" hidden>${icon('clear')}</button>
      <button type="button" data-quick-close aria-label="${zh ? '关闭搜索' : 'Close search'}"><kbd>Esc</kbd>${icon('clear')}</button>
    </div>
    <div id="quick-results" role="listbox" aria-label="${zh ? '搜索结果' : 'Search results'}">
      ${group('project', zh ? '项目' : 'Projects', projectLinks)}
      ${group('page', zh ? '页面' : 'Pages', pages)}
      ${group('note', zh ? '笔记' : 'Notes', noteLinks)}
    </div>
    <div class="quick-empty" hidden>
      ${icon('search')}
      <strong>${zh ? '没有找到匹配的内容' : 'No matches found'}</strong>
      <span>${zh ? '试试项目名称或技术栈，例如 Redis' : 'Try a project or technology, like Redis'}</span>
    </div>
    <div class="quick-footer">
      <span aria-live="polite" aria-atomic="true"></span>
      <span><kbd>↑</kbd><kbd>↓</kbd> ${zh ? '选择' : 'Navigate'}</span>
      <span><kbd>↵</kbd> ${zh ? '打开' : 'Open'}</span>
    </div>
  </dialog>`;
}
