(() => {
  const lab = document.querySelector('.case-lab');
  if (!lab) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const q = (cn,en) => zh ? cn : en;
  const inputs = [...lab.querySelectorAll('input')];
  const result = lab.querySelector('.lab-result');
  function report(title, detail, warn = false) {
    result.dataset.warn = warn;
    result.querySelector('strong').textContent = title;
    result.querySelector('p').textContent = detail;
  }

  function budget() {
    const limit = inputs[0].valueAsNumber;
    const rows = [...lab.querySelectorAll('.lab-pair')];
    let count = 0;
    for (const row of rows) {
      const fits = Number(row.dataset.cost) <= limit;
      row.dataset.fit = fits;
      row.querySelector('.lab-verdict').textContent = fits ? q('可行','Fits') : q('超出','Over');
      if (fits) count++;
    }
    lab.style.setProperty('--limit', (100 * limit / Number(inputs[0].max)) + '%');
    const next = rows[count]; // Pairs are ordered by total cost.
    const extra = next && Number(next.dataset.cost) - limit;
    const label = next?.firstElementChild.textContent;
    report(count + ' / ' + rows.length + q(' 组可行',' pairs fit'),
      next ? q(`再增加 ${extra} 个床日，还能选 ${label}。`, `${label} needs ${extra} more bed-day${extra === 1 ? '' : 's'}.`)
        : q('所有组合都在预算内。','All pairs fit within the budget.'));
  }

  function cash() {
    // Keep amounts in cents, and stop before an unaffordable trade changes the balance.
    const yen = cents => '¥' + (cents / 100).toLocaleString('en-US');
    const deals = [
      [q('卖出 A01','Sell A01'), 100 * 10000],
      [q('买入 A02','Buy A02'), -inputs[0].valueAsNumber * 5000],
    ];
    if (inputs[1].checked) deals.reverse();
    let balance = 2000000;
    let blocked = 0, shortfall = 0;
    const bars = lab.querySelectorAll('[data-deal]');
    deals.forEach(([name, delta],i) => {
      const bar = bars[i+1];
      let value;
      if (blocked) {
        value = q('未执行','Skipped');
      } else if (balance + delta < 0) {
        blocked = i + 1;
        shortfall = -balance - delta;
        value = q('不足','Blocked');
      } else {
        balance += delta;
        value = yen(balance);
      }
      bar.dataset.blocked = blocked === i + 1;
      bar.querySelector('b').textContent = value;
      bar.querySelector('span').textContent = name;
      bar.querySelector('i').style.height = (blocked ? 0 : 100 * balance / 3000000) + '%';
    });
    report(blocked ? q(`第 ${blocked} 笔缺少 ${yen(shortfall)}`, `Trade ${blocked} is ${yen(shortfall)} short`) :
      q('两笔均可执行','Both trades clear'), q(`剩余现金 ${yen(balance)}。`,`Cash remaining is ${yen(balance)}.`), !!blocked);
  }

  function evidence() {
    const [a,b,c] = inputs.map(input => input.checked);
    const selected = [a, !a && b, c];
    const citations = [];
    const wires = lab.querySelectorAll('.lab-merge g');
    lab.querySelectorAll('.lab-end').forEach((row,i) => {
      row.dataset.on = wires[i].dataset.on = selected[i];
      row.querySelector('span').textContent = selected[i] ? q('引用','Cited') :
        inputs[i].checked ? q('待命','Idle') : q('断开','Off');
      if (selected[i]) citations.push(row.querySelector('b').textContent);
    });
    const detail = !citations.length ? q('无法核实行情或事件，暂停生成报告。','Quotes and events are unavailable. Report generation stops.')
      : !(a || b) ? q('仅保留资讯，不推断价格变化。','Keep news only. Price changes cannot be verified.')
      : !c ? q('仅保留行情，无法核实相关事件。','Keep quotes only. Related events cannot be verified.')
      : !a ? q('主行情源断开，改用备用行情源并保留资讯。','The backup replaces the primary quote feed. News is retained.')
      : b ? q('行情与资讯均可引用，备用行情源待命。','Quotes and news are available. The backup feed is idle.')
      : q('行情与资讯均可引用，暂无备用行情源。','Quotes and news are available without a backup.');
    report(citations.length ? q('引用 ','Citing ') + citations.join(' + ') : q('没有可用证据','No evidence available'), detail, !citations.length);
  }

  const draw = {'icu-optimization':budget, 'portfolio-studio':cash, 'research-compass':evidence}[lab.dataset.lab];
  if (!draw) return;
  function sync() {
    const value = lab.querySelector('[data-value]');
    if (value) value.textContent = inputs[0].value;
    draw();
  }
  sync();
  inputs.forEach(input => { input.disabled = false; });
  lab.addEventListener('input',sync);
  window.addEventListener('pageshow',sync);
})();
