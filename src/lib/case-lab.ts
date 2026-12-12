import type { Locale } from './content.ts';

type Translate = (zh: string, en: string) => string;

function budget(q: Translate) {
  const costs = [2, 3, 5, 7];
  const ids = 'ABCD';
  const pairs = costs.flatMap((a, i) => costs.slice(i + 1).map((b, j) =>
    ({ label: ids[i] + ' + ' + ids[i + 1 + j], cost: a + b }))).sort((a,b) => a.cost - b.cost);
  const initial = 8;
  return {
    title: q('两个名额，能有几种组合？', 'Two slots. How many pairs fit?'),
    caption: q('固定选两项，只看床日约束。以下为虚构教学数据，不用于临床决策。',
      'Choose exactly two items under a bed-day limit. Fictional data for teaching only.'),
    controls: `<div class="lab-costs">${costs.map((n,i) => `<span>${ids[i]} <b>${n}</b></span>`).join('')}</div>
      <label for="lab-limit">${q('床日预算','Bed-day budget')}<b data-value>${initial}</b></label>
      <input disabled type="range" id="lab-limit" value="${initial}" min="4" max="${pairs.at(-1)!.cost}">
      <p>${q('A 到 D 的数字是各自需要的床日。竖线右侧超出预算。','A–D show individual bed-day costs. Bars past the line exceed the budget.')}</p>`,
    graphic: `<div class="lab-pairs">${pairs.map(({ label, cost }) => `<div class="lab-pair" data-cost="${cost}" data-fit="${cost<=initial}">
      <span>${label}</span><div><i style="width:${100*cost/pairs.at(-1)!.cost}%"></i></div><b>${cost}</b>
      <span class="lab-verdict">${cost<=initial?q('可行','Fits'):q('超出','Over')}</span>
    </div>`).join('')}</div>`,
    result: q('3 / 6 组可行','3 / 6 pairs fit'),
    detail: q('再增加 1 个床日，还能选 A + D。','One more bed-day would also fit A + D.'),
  };
}

function cash(q: Translate) {
  const steps = [q('初始现金','Start'),q('卖出 A01','Sell A01'),q('买入 A02','Buy A02')];
  return {
    title: q('先卖还是先买？','Sell first or buy first?'),
    caption: q('模拟调仓，初始现金 ¥20,000。按固定单价逐笔校验，忽略手续费。','Sample trades start with ¥20,000 in cash. Prices are fixed and fees are excluded.'),
    controls: `<label for="lab-size">${q('买入 A02 的股数','A02 shares to buy')}<b data-value>500</b></label>
      <input disabled type="range" id="lab-size" min="100" max="700" value="500" step="100">
      <p>${q('卖出 A01 共 100 股，每股 ¥100。买入 A02 每股 ¥50。','Sell 100 shares of A01 at ¥100 each. Buy A02 at ¥50 per share.')}</p>
      <label class="lab-switch"><input disabled type="checkbox" id="lab-first">${q('先买入 A02','Buy A02 first')}</label>`,
    graphic: `<div class="lab-cash">${steps.map((s,i) => `<div data-deal="${i}">
      <b>${['¥20,000','¥30,000','¥5,000'][i]}</b>
      <div><i style="height:${[66.67,100,16.67][i]}%"></i></div><span>${s}</span>
      </div>`).join('')}</div>`,
    result: q('两笔均可执行','Both trades clear'),
    detail: q('剩余现金 ¥5,000。','Cash remaining is ¥5,000.'),
  };
}

function evidence(q: Translate) {
  const sources = [q('主行情源','Primary feed'),q('备用行情源','Backup feed'),q('资讯源','News feed')];
  const lanes = ['M 0 10 C 98 10 60 66 160 66','M 0 72 C 80 72 70 72 160 72','M 0 134 C 98 134 60 78 160 78'];
  return {
    title: q('主数据源断开后，报告还能写什么？','What survives a feed outage?'),
    caption: q('切换模拟数据源，查看本地规则如何筛选可引用的证据。','Switch simulated feeds on and off to inspect citations. A local rule set assembles the report.'),
    controls: `<div class="lab-sources">${sources.map((s,i) => `<label class="lab-switch">
        <input disabled type="checkbox" checked><span>${s}</span><b>${['A','B','C'][i]}</b></label>`).join('')}</div>`,
    graphic: `<div class="lab-merge">
      <div>${sources.map((_,i) => `<div class="lab-end" data-on="${i!==1}"><b>${'ABC'[i]}</b><span>${i===1?q('待命','Idle'):q('引用','Cited')}</span></div>`).join('')}</div>
      <svg aria-hidden="true" viewBox="0 0 160 144" preserveAspectRatio="none" fill="none">${lanes.map((d,i) => `<g data-on="${i!==1}"><path d="${d}"/><path d="${d}" pathLength="100"/></g>`).join('')}</svg>
      <div class="lab-report"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M5 2h9l5 5v15H5zM14 2v5h5M8 12h8m-8 4h5"/></svg>
      ${q('报告','Report')}</div></div>`,
    result: q('引用 A + C','Citing A + C'),
    detail: q('行情与资讯均可引用，备用行情源待命。','Quotes and news are available. The backup feed is idle.'),
  };
}

export function caseLab(slug: string, l: Locale): string {
  const q: Translate = (zh,en) => l === 'zh' ? zh : en;
  const model = slug === 'icu-optimization' ? budget(q) : slug === 'portfolio-studio' ? cash(q)
    : slug === 'research-compass' ? evidence(q) : null;
  if (!model) return '';
  return `<section class="case-lab" id="case-lab" data-lab="${slug}" aria-labelledby="lab-title">
    <div class="lab-intro">
      <div class="lab-kicker"><svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 6h12m5 0h3M2 18h4m5 0h11"/><circle cx="16.5" cy="6" r="2.5"/><circle cx="8.5" cy="18" r="2.5"/></svg>
      ${q('互动演示','Interactive demo')}</div>
      <h2 id="lab-title">${model.title}</h2><p>${model.caption}</p>
      <div class="lab-inputs">${model.controls}</div>
    </div>
    <div class="lab-screen">${model.graphic}
      <div class="lab-result" role="status" aria-atomic="true"><strong>${model.result}</strong><p>${model.detail}</p></div>
    </div>
  </section>`;
}
