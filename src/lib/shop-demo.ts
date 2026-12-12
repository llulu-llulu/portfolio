import { projects, type Locale } from './content.ts';
import { escape as e, tr, link, route } from './ui.ts';

export function shopDemo(l:Locale,base:string):string {
  const q=(zh:string,en:string)=>tr(l,zh,en);
  const project=projects.find(p=>p.slug==='local-life');
  const rag=project?.code.find(c=>c.title==='ShopRagService.java');
  const source=rag?.url?.split('#')[0];
  const evidence=[
    [q('店铺','Shop'),q('青禾小馆 · 步行约 6 分钟','Qinghe Kitchen · 6 min walk')],
    [q('优惠券','Voucher'),q('双人餐 ¥88 · 今日可用','Meal for two · ¥88 · valid today')],
    [q('探店笔记','Review'),q('“两个人点这份刚好。”','“Just the right amount for two.”')]
  ];
  const scenarios=[
    [q('券有效','Valid voucher'),evidence[1][1],q('推荐青禾小馆。步行约 6 分钟，今天可用 ¥88 双人餐券。','Try Qinghe Kitchen, a six-minute walk away. The ¥88 voucher covers two today.')],
    [q('券已过期','Expired voucher'),q('双人餐 ¥88 · 昨日到期','Meal for two · ¥88 · expired yesterday'),q('青禾小馆适合两人就餐，但这张券昨天已过期。','Qinghe Kitchen suits two diners, but this voucher expired yesterday.')],
    [q('缺少券信息','Missing voucher record'),q('未检索到优惠券记录','No voucher record retrieved'),q('青禾小馆距离约 6 分钟。现有资料不足以确认今天有券。','Qinghe Kitchen is six minutes away. The available records do not establish whether a voucher is valid today.')]
  ];
  return `<section class="qa-studio" aria-label="${q('黑马点评问答示例','Heima Dianping Q&A example')}">
    <div class="studio-cap"><span>${q('黑马点评 / 店铺问答','HEIMA DIANPING / SHOP Q&A')}</span><span>${q('示例回放','Sample replay')}</span></div>
    <label hidden class="scenario-picker">${q('选择示例','Sample scenario')}<select>${scenarios.map(([name,voucher,answer],i)=>`<option data-cites="${i===2?q('〔店铺〕','[Shop]'):q('〔店铺、优惠券〕','[Shop, voucher]')}" data-voucher="${e(voucher)}" data-answer="${e(answer)}">${e(name)}</option>`).join('')}</select></label><div class="paper-mount"><div class="paper"><div class="paper-head"><span>${q('访客提问','Visitor question')}</span><i aria-hidden="true">“</i></div>
      <h2>${q('附近哪家适合两个人吃，今天还有券？','Where can two people eat nearby with a voucher today?')}</h2>
      <ol class="receipts">${evidence.map(([label,value])=>`<li><span>${e(label)}</span><strong>${e(value)}</strong></li>`).join('')}</ol>
      <div class="qa-outcome" aria-live="polite"><span class="qa-wait" hidden>${q('播放后查看引用与回答','Play to reveal the answer and its sources')}</span><span class="qa-answer">${q('推荐青禾小馆。步行约 6 分钟，今天可用 ¥88 双人餐券。','Try Qinghe Kitchen, a six-minute walk away. The ¥88 voucher covers two today.')}<small class="qa-cites">${q('〔店铺、优惠券〕','[Shop, voucher]')}</small></span></div>
    </div></div>
    <div class="studio-actions"><button hidden type="button" class="qa-play" data-play="${q('播放示例','Play example')}" data-skip="${q('显示完整回答','Show full answer')}" data-replay="${q('重新播放','Replay')}"><span aria-hidden="true">▶</span><b>${q('播放示例','Play example')}</b></button>${source?link(source+'#L38-L70',q('看 Java 实现','Java source'),'studio-source','arrow'):link(route(l,'project',base,'local-life'),q('查看项目','View project'),'studio-source','arrow')}</div>
  </section>`;
}
