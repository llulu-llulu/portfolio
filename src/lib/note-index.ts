import { notes, routeUrl, type Locale, type Localized, type Note } from './content.ts';

const esc = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function topic(category: Localized) {
  const en = category.en.replace(/ notes$/i, '');
  return {
    key: en.toLowerCase().replace(/\s+/g, '-'),
    zh: category.zh.replace(/(学习)?笔记$/, ''),
    en: en === 'AI application' ? 'AI applications' : en,
  };
}

// Include both translations so the same query still works after a language switch.
function searchText(note: Note) {
  const fields = [note.title, note.category, note.summary,
    ...note.sections.flatMap(section => [section.title, section.body])];
  return [note.slug, ...fields.flatMap(field => [field.zh, field.en])].join(' ');
}

export function noteIndex(locale: Locale, base: string): string {
  const zh = locale === 'zh';
  const categories = new Map(notes.map(note => {
    const category = topic(note.category);
    return [category.key, category] as const;
  }));
  const filters = [{ key: '', zh: '全部', en: 'All' }, ...categories.values()];
  const searchLabel = zh ? '搜索标题或正文' : 'Search titles and text';
  const entries = notes.map((note, i) => {
    const category = topic(note.category);
    const href = routeUrl({ locale, type: 'note', slug: note.slug }, base);
    return `<li data-topic="${esc(category.key)}" data-search="${esc(searchText(note))}">
      <a class="journal-entry" href="${esc(href)}">
        <span class="journal-label"><span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${esc(category[locale])}</span>
        <div>
          <h2>${esc(note.title[locale])}</h2>
          <p>${esc(note.summary[locale])}</p>
        </div>
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
      </a>
    </li>`;
  });

  return `<section class="journal" aria-labelledby="journal-title">
    <div class="journal-heading">
      <h1 id="journal-title">${zh ? '技术与研究笔记' : 'Engineering & research notes'}</h1>
      <span role="status" aria-atomic="true">${notes.length}${zh ? ' 篇' : ' notes'}</span>
    </div>
    <div class="journal-controls" hidden>
      <div class="journal-filters" role="group" aria-label="${zh ? '按主题筛选' : 'Filter by topic'}">
        ${filters.map(filter => `<button type="button" data-topic="${esc(filter.key)}" aria-pressed="${!filter.key}">${esc(filter[locale])}</button>`).join('')}
      </div>
      <label class="journal-search">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" autocomplete="off" aria-label="${searchLabel}" placeholder="${searchLabel}">
      </label>
    </div>
    <ul role="list">${entries.join('')}</ul>
    <div class="journal-empty" hidden>
      <p>${zh ? '没有找到匹配的笔记。' : 'No notes match your search.'}</p>
      <button type="button">${zh ? '清除筛选条件' : 'Clear all filters'}</button>
    </div>
  </section>`;
}
