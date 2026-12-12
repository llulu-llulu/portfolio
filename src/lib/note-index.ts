import { notes, routeUrl, type Locale, type Localized, type Note } from './content.ts';

export const esc = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function topic(category: Localized) {
  const en = category.en.replace(/ notes$/i, '');
  return {
    key: en.toLowerCase().replace(/\s+/g, '-'),
    zh: category.zh.replace(/(学习)?笔记$/, ''),
    en: en === 'AI application' ? 'AI applications' : en,
  };
}

export const noteArrow = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2h2v2h2v2h2v2h2v4h-2v2h-2v2h-2v2h-2v-4h2v-2H2V8h10V6h-2Z"/></svg>';
export const serial = (number: number) => String(number).padStart(2, '0');

// Sprite pixels are grouped by colour into a handful of paths for each frame.
function sprite(rows: string[], palette: Record<string,string>): string {
  const paths = new Map<string,string>();
  rows.forEach((row,y) => {
    for (const run of row.matchAll(/(.)\1*/g)) {
      const colour = palette[run[1]];
      if (!colour) continue;
      const width = run[0].length;
      paths.set(colour, (paths.get(colour) || '') + `M${run.index} ${y}h${width}v1h-${width}Z`);
    }
  });
  return [...paths].map(([colour,d]) => `<path fill="${colour}" d="${d}"/>`).join('');
}

const book = sprite([
  '............................................................',
  '...........cccccccc......................pppppppp...........',
  '........ccchhhhhhhhcccc..............pppphhhhhhhhppp........',
  '.....ccchhhhaaaaaaahhhhccc........ppphhhhvvvvvvvhhhhppp.....',
  '...cchhhaaaaaaaeaaaaaaahhhcc....pphhhvvvvvvvvevvvvvvhhhpp...',
  '..cchaaaeeaaaaaaeeeeaaaaahhccttpphhvvvvveeeeevvvvvevvvhhpp..',
  '..chaaaaaaaaaaaaaaaaaaaaaaahcttphvvvvvvvvvvvvvvvvvvvvvvvhp..',
  '..chaaaaaaaaacccccccaaaaaaahcttphvvvvvvpppppppvvvvvvvvvvhp..',
  '..chaaaaacccceeeeeeeccccaahhcttphhvvpppeeeeeeepppppvvvvvhp..',
  '..chaaaaaaaaaaaaaaaaaaaaaahhcttphhvvvvvvvvvvvvvvvvvvvvvvhp..',
  '.chaaeeeaaaaaaeeeeeaaaaaaahhcttphhvvvvveeeeevevveeevvvvvvhp.',
  '.chaaaaaaaaaaaaaaaaaaaaaaahhcttphhvvvvvvvvvvvvvvvvvvvvvvvhp.',
  '.chaaaaaaccccccccccccaaaaahhcttphhvvvvvvvvpppppppppppvvvvhp.',
  '.chaaaaaaaaaaaaaaaaaacccaahhcttphhvvvvppppvvvvvvvvvvvvvvvhp.',
  '.chaaaaaaeeeeeeeeaaaaaaaahhhcttphhhvvvvvvvvveeeevvvvvvvvvhp.',
  '.chaaaaaaaccccccccccaaaaahhhcttphhhvvvvveeeeeeeeeeevvvvvvhp.',
  'chaaaaaaahhhhhhhhhhccccaaahhcttphhvppppphhhhhhhhhhvvvvvvvvhp',
  'chaaaahhhcccccccccchhhhccaahcttphvpphhhhpppppppppphhhvvvvvhp',
  'chhhhhhccbbbbbbbbbbcccchhhahcttphvhhhpppbbbbbbbbbbppphhhhhhp',
  'cccccccbbccccccccccbbbbccchhcttphhpppbbbppppppppppbbbppppppp',
  'tbbbbbbccbbbbbbbbbbccccbbbcchttphppbbpppbbbbbbbbbbpppbbbbbbt',
  'tccccccbbttttttttttbbbbccbbbchhpbbbppbbbttttttttttbbbppppppt',
  'tbbbbbbttttttttttttttttbbccbbhhbbppbbttttttttttttttttbbbbbt',
  '.tttttt................ttbbcchhppbbtt.................ttttt.',
  '.........................ttbbhhbbtt.........................',
  '...........................tttttt...........................',
], {
  t:'#1c1d58', b:'#4243a8', c:'#4298ee', a:'#94e3ff', h:'#f3fdff',
  v:'#c9bdff', p:'#9560f9', e:'#6e83e3',
});

function relic(subject: string) {
  const chip = [
    '....g.g.g.g....','...ggggggggg...','..ghhhhhhhhhg..','.ghaaavvvvvaag.',
    '..haattttttaav.','..hatggggggtav.','.ghatghhhagtavg',
    '..hatghaaagtav.','.ghatgaaaagtavg','..hatggggggtav.','..haattttttaav.',
    '.ghvvvvvvvvvvg.','..ggggggggggg..','....g.g.g.g....',
  ];
  const flask = [
    '....hhhhhhh....','....hggggga....','.....aaaaa.....','.....hatta.....',
    '.....hataa.....','....haattva....','...haaaagvva...','..haaaaaavvva..',
    '..hgggahggggv..','.ahchgggggcccv.','.ahccgcgcccvvv.','.ahcccccccvvvv.',
    '..avvvvvvvvvv..','...aaaaaaaaa...',
  ];
  const bot = [
    '......ggg......','......ghg......','.......a.......','...hhhhhhhhh...',
    '..haaaaaaaaav..','.haaaaaaaaaaav.','.haatttttttaav.','chatttttttttavc',
    'chatthhtthhttvc','chatthhtthhttvc','chatttttttttavc','.havvvvvvvvvav.',
    '..hhaaaaaaaav..','...vvvvvvvvv...','...aa.....aa...',
  ];
  return sprite(subject==='backend' ? chip : subject==='research' ? flask : bot, {
    t:'#171a4b', h:'#fff', g:subject==='research'?'#3ef9bd':'#ffda62',
    c:subject==='research'?'#12b7a7':'#409bdb', a:subject==='backend'?'#ff9b50':'#85e8ff', v:'#8455eb',
  });
}

export function journalArt(subject = ''): string {
  const sparks = Array.from({length: 25},(_,i) => {
    const x = (i*71+9)%94+3, y = (i*17+19)%48+5;
    if (x>36 && x<63 || (x>18 && x<82 && y>22)) return '';
    return `<use href="#book-star" x="${x}" y="${y}" fill="${i%2?'var(--aqua)':'var(--pink)'}" style="animation-delay:-${i*.19}s"/>`;
  });
  return `<div class="journal-art" aria-hidden="true">
    <svg viewBox="0 0 100 60" fill="none" shape-rendering="crispEdges" focusable="false">
      <defs>
        <path id="book-star" d="M0 -2h1v2h2v1H1v2H0V1h-2V0h2Z"/>
        <radialGradient id="book-halo"><stop stop-color="var(--blue)" stop-opacity=".62"/><stop offset="1" stop-color="var(--violet)" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="50" cy="32" rx="50" ry="28" fill="url(#book-halo)"/>
      <g class="journal-dust">${sparks.join('')}</g>
      <g class="journal-float">
        <g transform="translate(20 25)">${book}</g>
        <path fill="#ff568c" d="M61 43h6v11h-1v-1h-1v-1h-2v1h-1v1h-1Z"/>
        <path fill="#af377b" d="M61 43h6v2h-6Z"/>
        <path fill="#fff5bc" d="M63 47h2v2h-2Z"/>
        <g class="journal-symbol"><g transform="translate(42 5)">${relic(subject)}</g></g>
        <path class="journal-pixels" d="M48 25h1v2h-1Zm4-2h1v2h-1Zm-2 5h1v1h-1Zm5-8h1v1h-1Zm-10 1h1v1h-1Z" fill="var(--glint)"/>
      </g>
    </svg>
  </div>`;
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
        <span class="journal-label"><span aria-hidden="true">${serial(i + 1)}</span><i aria-hidden="true"></i>${esc(category[locale])}</span>
        <div>
          <h2>${esc(note.title[locale])}</h2>
          <p>${esc(note.summary[locale])}</p>
        </div>
        ${noteArrow}
      </a>
    </li>`;
  });

  return `<section class="journal" aria-labelledby="journal-title">
    <header class="journal-cover">
      <div class="journal-heading">
        <div class="journal-kicker">FIELD NOTES <i></i> <span role="status" aria-atomic="true">${notes.length}${zh ? ' 篇' : ' notes'}</span></div>
        <h1 id="journal-title">${zh ? '技术与研究笔记' : 'Engineering & research notes'}</h1>
        <p>${zh ? '重复投递会多扣一次库存吗？有引用的回答也会出错吗？我用代码和小算例，逐个验证项目里遇到的问题。' : 'Can a retry deduct stock twice? Can a cited answer still be wrong? I use code and small examples to test these questions.'}</p>
      </div>
      ${journalArt()}
    </header>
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
