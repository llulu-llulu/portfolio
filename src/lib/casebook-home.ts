import { profile, routeUrl, t, url, type Locale } from './content.ts';
import { flowView } from './flow-view.ts';
import { workSpreads } from './work-spreads.ts';

const escape = (value: string): string => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const examples = [
  { form: 'knot', slug: 'research-compass', name: { zh: '研策罗盘', en: 'Research Compass' } },
  { form: 'orb', slug: 'food-engine', name: { zh: '食刻引擎', en: 'Food Engine' } },
];

export function casebookHero(locale: Locale, base: string): string {
  const zh = locale === 'zh';
  const names = examples.map(({ form, slug, name }, index) => `
    <a class="field-project" data-project="${form}" href="${escape(routeUrl({ locale, type: 'project', slug }, base))}"${index ? ' hidden' : ''}>${name[locale]}</a>`).join('');
  const panels = examples.map(({ form, slug }, index) => `
    <div data-casebook-panel data-project="${form}"${index ? ' hidden' : ''}>${flowView(slug, locale)}</div>`).join('');
  const contact = [
    `<a href="${escape(routeUrl({ locale, type: 'notes' }, base))}">${zh ? '工程笔记' : 'Engineering notes'}</a>`,
    `<a href="${escape(profile.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>`,
  ];
  if (profile.resume) contact.push(`<a href="${escape(url(profile.resume, base))}" download>${zh ? '简历' : 'Résumé'}</a>`);
  if (profile.email) contact.push(`<a href="mailto:${escape(profile.email)}">${zh ? '联系' : 'Email'}</a>`);

  return `<section class="field-cover casebook-cover" aria-labelledby="field-name">
    <div class="casebook-mast">
      <div class="casebook-intro">
        <h1 id="field-name">${escape(t(profile.name, locale))}</h1>
        <p class="casebook-role">${zh ? 'Java 后端与多智能体开发' : 'Java backend & multi-agent systems'}</p>
        <p class="casebook-bio">${zh ? '我在大连理工读研，研究 ICU 资源分配。这里收录了我做的工程项目和研究笔记。' : 'I’m a master’s student at Dalian University of Technology studying ICU resource allocation.'}</p>
        <a class="casebook-primary" href="#projects">${zh ? '浏览作品' : 'Explore my work'}</a>
        <div class="casebook-links">${contact.join('')}</div>
      </div>
      <div class="casebook-demo">
        <div class="casebook-demo-head">
          <div class="casebook-demo-name" aria-live="polite">${names}</div>
          <div class="casebook-switch">
            <div class="field-object" data-form="knot" aria-hidden="true">
              <img class="field-poster" src="${escape(url('assets/field-knot.webp', base))}" width="760" height="660" alt="">
              <canvas data-field-art></canvas>
            </div>
            <button type="button" class="field-next" hidden>${zh ? '切换案例' : 'Switch case'}</button>
          </div>
        </div>
        ${panels}
      </div>
    </div>
  </section>`;
}

export function casebookWork(locale: Locale, base: string): string {
  return workSpreads(locale, base, 'index');
}
