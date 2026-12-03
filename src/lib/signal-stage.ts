type Locale = 'zh' | 'en';
type Flow = 'order' | 'agent';
type StageStep = [label: string, title: [string, string], detail: [string, string]];

const flows: Record<Flow, StageStep[]> = {
  order: [
    ['API', ['接收订单', 'Receive the order'], ['客户端提交订单 A17。后续的预留和建单共用这个订单号。', 'The client submits order A17. The reservation and the eventual order share this ID.']],
    ['REDIS', ['预留最后一份库存', 'Reserve the last item'], ['Redis 脚本校验库存与购买资格，为 A17 留下一份预留。', 'A Redis script checks stock and eligibility, then reserves one unit for A17.']],
    ['ROCKETMQ', ['投递建单消息', 'Dispatch the message'], ['队列把 A17 交给消费者。再次投递时依然携带同一个订单号。', 'The queue delivers A17 to a consumer. A redelivery carries the same order ID.']],
    ['ORDER DB', ['写入订单', 'Commit the order'], ['消费者按订单号幂等建单，事务提交后确认消费。这次请求到达终点。', 'The consumer creates the order idempotently and acknowledges after commit. The request is complete.']],
  ],
  agent: [
    ['QUERY', ['接收问题', 'Receive the question'], ['访客问“今天有双人餐券吗？”这条问题进入店铺问答流程。', 'A visitor asks whether a voucher for two is valid today. The shop Q&A flow starts.']],
    ['INDEX', ['检索店铺资料', 'Search the index'], ['检索店铺、优惠券和探店笔记，保留命中的文档编号。', 'Search shop, voucher and review records, retaining the IDs of the retrieved documents.']],
    ['CONTEXT', ['组装证据', 'Build the context'], ['将问题、文档编号与券的有效期一起放进上下文，供模型生成回答。', 'Combine the question, document IDs and the voucher dates into context for the model.']],
    ['ANSWER', ['返回回答与引用', 'Return answer and sources'], ['本例的券在今天有效。响应携带资料编号，访客可以回查依据。', 'The sample voucher is valid today. The response includes document IDs so the visitor can check the source.']],
  ],
};

const points = [[108, 165], [281, 91], [463, 165], [291, 242]];

function circuitModule(index: number, agent: boolean): string {
  // Each solid uses the same projection so chips, pins and traces share a board.
  const at = (x: number, y: number, z: number) => `${((x-y)*.9).toFixed(1)},${((x+y)*.43-z).toFixed(1)}`;
  const slab = (x: number, y: number, z: number, w: number, d: number, h: number, top = '#26383d') => {
    const a = at(x,y,z+h), b = at(x+w,y,z+h), c = at(x+w,y+d,z+h), f = at(x,y+d,z+h);
    return `<g stroke-linejoin="round" stroke-width=".85">
      <polygon points="${f} ${c} ${at(x+w,y+d,z)} ${at(x,y+d,z)}" fill="#1c292d" stroke="#637072"/>
      <polygon points="${c} ${b} ${at(x+w,y,z)} ${at(x+w,y+d,z)}" fill="#101b1e" stroke="#4d6265"/>
      <polygon points="${a} ${b} ${c} ${f}" fill="${top}" stroke="#809193"/>
    </g>`;
  };
  const trace = (x: number,y: number,z: number,dx: number,dy: number,color='var(--wire)',width=1.3) =>
    `<path d="M${at(x,y,z)} L${at(x+dx,y+dy,z)}" stroke="${color}" stroke-width="${width}" fill="none"/>`;
  let art = slab(-31,-31,0,62,62,4,'#1c2e31') + slab(-25,-25,4,50,50,3);
  // Gold edge contacts are still visible when the carrier is unselected.
  for (let p=-20;p<=20;p+=5) {
    art += trace(p,25,4,0,5,'#a98d69',1.6) + trace(25,p,4,5,0,'#8a785e',1.4);
  }
  if (index===0) {
    art += slab(-19,-19,7,38,38,7,'#43585a') + slab(-14,-14,14,28,28,4);
    for (let i=-8;i<=8;i+=4) art+=trace(-9,i,18,18,0);
  } else if (index===1) {
    for(let i=0;i<3;i++) {
      const z=8+i*8;
      art+=slab(-19,-19,z,38,38,5,i===2?'#475a5c':'#313e42');
      art+=trace(-14,19,z+3,26,0,'var(--wire)',2);
    }
    art+=trace(-10,-5,29,20,0)+trace(-10,0,29,20,0)+trace(-10,5,29,20,0);
  } else if (index===2) {
    for(let i=0;i<3;i++){
      art+=slab(-20,-19+i*15,7,40,9,agent?11+i*2:13,'#46595e');
      art+=trace(-15,-15+i*15,agent?18+i*2:20,27,0,'var(--wire)',2.3);
    }
  } else {
    art+=slab(-19,-19,7,38,38,19,'#4a5d60');
    for(let z=10;z<25;z+=4) art+=trace(-16,19,z,25,0,'#8b9b97')+trace(12,19,z,3,0,'var(--wire)',2);
    art+=slab(-11,-11,26,22,22,2,'#293e42');
  }
  return art;
}

function board(flow: Flow, l: Locale): string {
  const id = 'sig-'+flow, steps=flows[flow], lang=l==='zh'?0:1;
  const routes = ['M110 169 L175 138 L202 151 L281 112 L281 95','M284 96 L353 128 L379 115 L463 157','M462 171 L405 199 L376 185 L292 228 L292 242'];
  const nodes=steps.map(([label,title,detail],i)=>{
    const [x,y]=points[i];
    return `<g class="signal-node" transform="translate(${x} ${y})" data-node="${i}" data-title="${title[lang]}" data-detail="${detail[lang]}" role="button" tabindex="0" aria-label="${title[lang]}" aria-pressed="${i===0}">
      <rect x="-60" y="-52" width="120" height="100" rx="10" fill="transparent"/>
      <path class="signal-ring" d="M-63 0 l63 -31 63 31 -63 31z" fill="none" stroke="var(--wire)" stroke-width="1.3"/>
      ${circuitModule(i,flow==='agent')}
      <g transform="translate(0 36)"><rect x="-41" y="-9" width="82" height="18" rx="3" fill="#101a1c" stroke="#4e6160"/>
      <text y="4" text-anchor="middle" fill="#e4eeeb" font-size="11" font-weight="650" letter-spacing="1">${label}</text></g></g>`;
  }).join('');
  return `<svg class="signal-diagram" viewBox="0 0 580 319" width="580" height="319" role="group" aria-label="${l==='zh'?'点击节点查看流程':'Select a node to inspect the flow'}" style="--wire:${flow==='order'?'#ff9348':'#64edff'};font-family:Consolas,monospace">
    <defs>
      <pattern id="${id}-grid" width="30" height="14" patternUnits="userSpaceOnUse"><path d="M0 7l15 -7 15 7-15 7z" fill="none" stroke="#8fb0b4" stroke-opacity=".12" stroke-width=".7"/></pattern>
      <radialGradient id="${id}-wash"><stop stop-color="var(--wire)" stop-opacity=".12"/><stop offset="1" stop-color="var(--wire)" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="290" cy="183" rx="279" ry="130" fill="url(#${id}-wash)"/>
    <path d="M30 166l249 -119 270 125v8L301 302 30 175z" fill="#101b1e" stroke="#46565a"/>
    <path d="M30 166L279 47l270 125-248 122z" fill="#1a2628" stroke="#607171"/>
    <path d="M30 166L279 47l270 125-248 122z" fill="url(#${id}-grid)"/>
    <g stroke="#6a8584" stroke-width="1.1" fill="none" opacity=".58">
      <path d="M56 165l77-37 30 14 39-18m-120 55 62 29 43-21 20 10 23-12m-49 35 55 26 M319 86l37 17 16-8 56 26m-12 44 37 17 41-19m-177 106 42-20 15 7 67-34m-103-85 30 14 20-10 27 13"/>
      <path d="M68 167l66-32 28 14 38-18m-110 47 54 25 43-21 23 10m113-111 33 16 16-8 60 28m-110 155 37-18 16 8 70-36"/>
    </g>
    <g fill="#97a7a2">${[[59,166],[145,198],[201,124],[371,89],[433,119],[442,223],[320,267],[386,151]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.7"/>`).join('')}</g>
    ${routes.map((d,i)=>`<path d="${d}" fill="none" stroke="#080f11" stroke-width="8"/><path d="${d}" fill="none" stroke="var(--wire)" stroke-width="1.7" opacity=".63"/><path class="signal-route" data-route="${i+1}" d="${d}" fill="none" stroke="var(--wire)" stroke-linecap="round" stroke-width="3" opacity="0"/>`).join('')}
    ${nodes}
  </svg>`;
}

export function signalStage(l: Locale): string {
  const zh=l==='zh', pick=(a:string,b:string)=>zh?a:b;
  return `<section class="signal-stage" data-flow="order" data-play="${pick('运行流程','Run flow')}" data-pause="${pick('暂停','Pause')}" data-replay="${pick('重新运行','Replay')}" aria-label="${pick('交互式系统流程演示','Interactive system flow demo')}">
    <style>
      .signal-diagram{display:block;width:100%;height:100%;overflow:visible}.signal-node{cursor:pointer;outline:none}.signal-ring{opacity:.18}.signal-node[aria-pressed=true] .signal-ring,.signal-node:hover .signal-ring,.signal-node:focus-visible .signal-ring{opacity:1;stroke-width:2.7;filter:drop-shadow(0 0 4px var(--wire))}.signal-node:focus-visible rect:first-child{stroke:#fff;stroke-width:1.6;stroke-dasharray:4 3}.signal-route.is-visited{opacity:1}.signal-route.is-current{stroke-dasharray:6 15;filter:drop-shadow(0 0 3px var(--wire))}
      @media(prefers-reduced-motion:no-preference){.signal-stage[data-running=true] .signal-route.is-current{animation:signal-travel .65s linear infinite}@keyframes signal-travel{to{stroke-dashoffset:-21}}}
      @media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){.signal-diagram{transform:perspective(850px) rotateX(var(--board-pitch,0deg)) rotateY(var(--board-yaw,0deg));transition:transform .22s ease-out}}
      .signal-stage [hidden]{display:none!important}
    </style>
    <div class="signal-header"><strong class="signal-title">${pick('系统演示','System demo')}</strong><div class="signal-tabs" hidden role="group" aria-label="${pick('选择流程','Select a flow')}">${(['order','agent'] as Flow[]).map(f=>`<button class="signal-tab" type="button" data-select="${f}" aria-controls="signal-view-${f}" aria-pressed="${f==='order'}">${f==='order'?pick('订单','Order'):'Agent'}</button>`).join('')}</div></div>
    ${(['order','agent'] as Flow[]).map(f=>{
      const [,title,detail]=flows[f][0], lang=zh?0:1;
      return `<div class="signal-view" id="signal-view-${f}" data-view="${f}"${f==='order'?'':' hidden'}><div class="signal-map">${board(f,l)}</div>
      <div class="signal-readout" aria-live="polite" aria-atomic="true"><span class="signal-counter">01 / 04</span><strong class="signal-current">${title[lang]}</strong><p class="signal-description">${detail[lang]}</p></div></div>`;
    }).join('')}
    <div class="signal-controls" hidden><button class="signal-play" type="button"><span aria-hidden="true" class="signal-play-icon">▶</span> <span class="signal-action-label">${pick('运行流程','Run flow')}</span></button><button class="signal-next" type="button">${pick('下一步','Next step')} <span aria-hidden="true">→</span></button></div>
  </section>`;
}
