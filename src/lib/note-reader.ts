import { notes, projects, routeUrl, type Locale, type Note } from './content.ts';
import { esc, journalArt, noteArrow, serial, topic } from './note-index.ts';

export function noteReader(n: Note, l: Locale, base: string): string {
  const zh = l === 'zh';
  const index = notes.findIndex(item => item.slug === n.slug);
  const category = topic(n.category);
  const project = projects.find(item => item.slug === n.project);
  const route = (type: 'note' | 'notes' | 'project', slug?: string) => esc(routeUrl({ locale: l, type, slug }, base));
  const contents = n.sections.map((s,i) => `<a href="#part-${i+1}">
      <span>${serial(i+1)}</span>${esc(s.title[l])}
    </a>`).join('');
  const sections = n.sections.map((s,i) => `<section id="part-${i+1}" tabindex="-1">
      <h2><span>${serial(i+1)}</span>${esc(s.title[l])}</h2>
      <p>${esc(s.body[l])}</p>
    </section>`).join('');
  const adjacent = (delta: number) => {
    const item = notes[index + delta];
    if (!item) return '';
    const next = delta > 0;
    const label = next ? (zh ? '下一篇' : 'Next note') : (zh ? '上一篇' : 'Previous note');
    return `<a class="reader-${next ? 'next' : 'prev'}" href="${route('note', item.slug)}">
      <span>${noteArrow}${label}</span>${esc(item.title[l])}
    </a>`;
  };
  return `<article class="journal-reader" data-topic="${esc(category.key)}">
    <a class="reader-back" href="${route('notes')}">${noteArrow}${zh ? '所有笔记' : 'All notes'}</a>
    <header class="journal-cover">
      <div class="journal-heading">
        <div class="journal-kicker">N° ${serial(index+1)} <i></i> ${esc(category[l])}
          ${n.date ? `<time datetime="${esc(n.date)}">${esc(n.date)}</time>` : ''}
        </div>
        <h1>${esc(n.title[l])}</h1>
        <p>${esc(n.summary[l])}</p>
      </div>
      ${journalArt(category.key)}
    </header>
    <div class="reader-layout">
      <nav class="reader-toc" aria-label="${zh ? '本文目录' : 'On this page'}">
        <strong>${zh ? '本文目录' : 'On this page'}</strong>
        ${contents}
      </nav>
      <div class="reader-body">
        ${sections}
        <div class="reader-links">
          ${project ? `<div class="note-disclaimer">${zh ? '相关项目' : 'Project'} <a href="${route('project',project.slug)}">${esc(project.title[l])} ${noteArrow}</a></div>` : ''}
          ${n.source ? `<a href="${esc(n.source)}">${zh ? '查看源码或参考文档' : 'Read the source or documentation'} ${noteArrow}</a>` : ''}
        </div>
      </div>
    </div>
    <nav class="reader-neighbors" aria-label="${zh ? '相邻笔记' : 'More notes'}">${adjacent(-1)}${adjacent(1)}</nav>
  </article>`;
}
