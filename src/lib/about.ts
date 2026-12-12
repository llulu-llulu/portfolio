import { notes, profile, projects, routeUrl, t, type Locale } from './content.ts';

const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';

// Hand-drawn sprites. Group runs by color to produce one SVG path per ink.
const palette: Record<string,string> = {
  k:'#161436', b:'#4049ae', p:'#a26cf9', v:'#ff75d0', w:'#fcfaff',
  c:'#4eeeff', a:'#1488da', y:'#ffdd70', o:'#ff784b', r:'#c13764',
};
function sprite(rows: string[]) {
  const paths: Record<string,string> = {};
  rows.forEach((row,y)=>{
    for(const run of row.matchAll(/([a-z])\1*/g)) {
      const color = run[1], width = run[0].length;
      paths[color] = (paths[color] || '') + `M${run.index} ${y}h${width}v1h-${width}Z`;
    }
  });
  return Object.entries(paths).map(([ink,path])=>`<path fill="${palette[ink]}" d="${path}"/>`).join('');
}
const landmarks = [
  sprite([
    '..............yy..............',
    '..............oy..............',
    '.............kyyk.............',
    '............kyyyok............',
    '...........kyyyyook...........',
    '..........kyyyyooook..........',
    '.......kkkyyyyyoooookkk.......',
    '......kyyyyyyyyyyyyooook......',
    '.......kkkkkkkkkkkkkkkk.......',
    '.........rocwrockrwor.........',
    '.........rocbrobkrbor.........',
    '........kyyyyyyyyyyyok........',
    '....okkyyyyyyyooooooookkyo....',
    '.....kooyyyyyyyyyyyyyyoook....',
    '......kkkkkkkkkkkkkkkkkk......',
    '.......rorcycororcycror.......',
    '.......rorcbcororcbcror.......',
    '....kkyyyyyyyyyyyyyyyyoookk...',
    '.okkyyyyyyyooooooooooooooooko.',
    '..oyyyyyyyyyyyyyyyyyyyyyyyyo..',
    '...kkkkkkkkkkkkkkkkkkkkkkkk...',
    '.....royrrroyrrroyrrroyrr.....',
    '.....rorrwworrkkroywrorrr.....',
    '.....rorrccorkkkkoccroorr.....',
    '..wcwcwcwcwcwkkkkcwcwcwcwcwc..',
    '.waaaaaaaaaawccccwaaaaaaaaaaw.',
    'wwwwwwwwwwwwaawwaawwwwwwwwwwww',
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  ]),
  sprite([
    '..............................',
    '....................y.........',
    '......v............cy.........',
    '.....wvw...........cwc........',
    '.....wbw..........cwkwc.......',
    '....cwbwc........ccwkwcc......',
    '....cwbw.c......c.cvkvcc......',
    '...ccwbw..c....c..cwkwc.c.....',
    '...c.wbw..ccccc...cwkwc..c....',
    '..cc.wbw..c.c.c...cwkwc..cc...',
    '..c..wbw..c.c.c...cwkwc..c.c..',
    '.cc..wbw..c.c.c...cwkwc..c.cc.',
    'cywyywwwyywywywyyywwwwwyywywyc',
    'vvvvvvvvvvvvvvvvpppppppppppppp',
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    '.....aaa...........ava........',
    '.....wpw...........wpw........',
    '....cwwwc.........cwwwc.......',
    '...abbbbbbbbbbbbbbbbbbba......',
    'cccccaaaaaaccccaaaaaacccccaaaa',
    'bbbaaaaacccaaabbbbbcccaaaaaaab',
    '...baaaab.....aaaabb...bbaa...',
    '......bbba...bb..b.....b......',
  ]),
];
const ship = sprite([
  '.................kkkkkk',
  '...............kkvvyyrk',
  '..............kwwrvvrk.',
  '.............kwwwwrrak.',
  '...........kkwwwkkwwak.',
  '.........kkwwwwkcckbak.',
  '.......kkwwwwwwkwcabk..',
  '.....kkvwwwwwwwbkkabk..',
  '....kvvvwwwwwaaaaabk...',
  '...kvrrrwaaaaaaaabk....',
  '..kkkkkkbbaaaaabvk.....',
  '......kpykbbbbkvvk.....',
  '.....kywyykkkkrvk......',
  '....oywyok...krvk......',
  '..o.oyyo.....krk.......',
  '...oro.......kk........',
  '.yo..o.................',
  '..r....................',
]);

// Stylized coastline silhouettes in longitude/latitude. No network map, tiles or geolocation.
const coasts = [
  '21,55 40,67 55,69 68,70 79,73 93,72 103,78 115,74 126,73 131,70 145,72 161,69 170,70 180,66 180,63 165,60 156,51 157,57 163,62 152,60 141,59 137,54 141,53 139,47 133,43 130,42 128,40 130,36 127,34 125,37 125,40 122,39 120,41 118,39 119,37 122,37 120,35 122,31 121,28 118,24 113,22 108,21 106,19 109,13 106,9 104,10 101,14 100,7 104,2 103,1 98,8 98,16 95,16 91,22 87,21 81,16 78,8 74,13 72,19 67,24 60,25 56,27 51,28 56,25 59,22 55,17 45,13 41,18 35,28 33,32 28,36 38,42 27,44',
  '34,30 41,14 51,12 43,0 40,-13 35,-25 26,-34 12,-29 14,2 20,30',
  '113,-22 115,-34 123,-33 132,-31 137,-35 147,-39 152,-33 154,-26 149,-20 143,-11 141,-18 136,-15 134,-12 130,-12 125,-14 120,-18',
  '95,5 103,1 106,-6 102,-4', '106,-6 114,-7 115,-9 108,-8',
  '109,1 117,7 118,5 117,-3 112,-4', '119,-4 120,1 125,1 121,0 122,-6',
  '131,-1 142,-2 151,-8 144,-7 140,-8 136,-3',
  '120,19 122,18 123,13 120,14', '122,9 126,10 126,6 124,7',
  '140,42 142,45 146,43 144,41', '140,41 142,40 141,36 137,34 133,34 130,33 130,31 129,33 135,36 139,37',
  '121,25 122,24 121,22 120,23', '109,20 111,20 110,18 109,18',
  '142,54 144,50 142,46 141,51', '47,-12 50,-16 46,-25 44,-22',
];

function globe(zh: boolean): string {
  const rad = Math.PI / 180;
  const tilt = 17 * rad;
  function project(lng: number, lat: number) {
    const a = (lng - 120) * rad, b = lat * rad;
    const x = Math.cos(b) * Math.sin(a);
    const y = Math.sin(b) * Math.cos(tilt) - Math.cos(b) * Math.cos(a) * Math.sin(tilt);
    return [Math.round(310 + x * 192), Math.round(220 - y * 192)].join(' ');
  }
  const land = coasts.map(poly => 'M' + poly.split(' ').map(pair => {
    const [lng, lat] = pair.split(',').map(Number);
    return project(lng, lat);
  }).join(' ') + 'Z').join('');
  // Project each parallel as half an ellipse.
  const parallels = Array.from({ length: 13 }, (_, i) => {
    const a = (i - 6) * 14 * rad;
    const r = +(192 * Math.cos(a)).toFixed(1);
    const y = +(220 - 192 * Math.sin(a) * Math.cos(tilt)).toFixed(1);
    return `M${(310-r).toFixed(1)} ${y}a${r} ${(r*Math.sin(tilt)).toFixed(1)} 0 0 0 ${(2*r).toFixed(1)} 0`;
  });
  const meridians = Array.from({ length: 11 }, (_, i) => 'M' + Array.from({ length: 27 }, (_, j) => project(45 + i * 15, -66 + j * 6)).join(' ')).join('');
  const beijing = project(116.4, 39.9), dalian = project(121.6, 38.9);
  return `<div class="journey-map">
    <svg viewBox="0 0 620 440" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="sea" cx=".35" cy=".3" r=".75"><stop stop-color="#193f83"/><stop offset=".55" stop-color="#0e2051"/><stop offset=".9" stop-color="#090d27"/><stop offset="1" stop-color="#3f4184"/></radialGradient>
        <radialGradient id="air"><stop offset=".75" stop-color="#539fff" stop-opacity="0"/><stop offset=".97" stop-color="#38baff" stop-opacity=".22"/><stop offset="1" stop-color="#b8faff" stop-opacity=".76"/></radialGradient>
        <linearGradient id="light" x2=".75" y2="1"><stop stop-color="#ecefff"/><stop offset=".29" stop-color="#63dcff"/><stop offset=".59" stop-color="#608dff"/><stop offset="1" stop-color="#d497ff"/></linearGradient>
        <pattern id="map-cells" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0h5v5H0Z" fill="white"/></pattern>
        <mask id="map-mask"><path d="${land}" fill="url(#map-cells)"/></mask>
        <path id="journey-orbit" d="M24 220a286 84 0 1 0 572 0a286 84 0 1 0-572 0" pathLength="100"/>
      </defs>
      <g transform="rotate(-17 310 220)" stroke="url(#light)">
        <use href="#journey-orbit" opacity=".48"/>
        <ellipse cx="310" cy="220" rx="304" ry="92" stroke-dasharray="1 6" opacity=".5"/>
      </g>
      <circle cx="310" cy="220" r="201" stroke="url(#light)" stroke-width="4" stroke-dasharray=".6 8" opacity=".5"/>
      <circle cx="310" cy="220" r="192" fill="url(#sea)"/>
      <path d="${meridians}${parallels.join('')}" stroke="#90ceff" opacity=".24" stroke-width=".8"/>
      <circle cx="310" cy="220" r="192" fill="url(#light)" mask="url(#map-mask)"/>
      <circle cx="310" cy="220" r="192" fill="url(#air)" stroke="url(#light)" stroke-width="1.3"/>
      <g transform="rotate(-17 310 220)" stroke="url(#light)">
        <path d="M24 220a286 84 0 0 0 572 0" stroke-width="1.4"/>
        <path class="orbit-trail" pathLength="100" d="M24 220a286 84 0 0 0 572 0" stroke="#bcefff" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 96"/>
        <path d="M13 220a297 88 0 0 0 594 0" opacity=".6" stroke-dasharray="1 5"/>
      </g>
      <g stroke-linejoin="round">
        <path d="M${beijing}l-22 -12H94" stroke="#86e9ff" stroke-width="1.4"/>
        <path d="M${dalian}l36 29H527" stroke="#e9caff" stroke-width="1.4"/>
        <path d="M${beijing}C295 101 324 102 ${dalian}" stroke="white" stroke-width="1.8" class="study-arc"/>
      </g>
      ${[beijing,dalian].map((p,i)=>`<g transform="translate(${p})" color="${i?'#e9b0ff':'#64e9ff'}">
        <circle class="city-pulse" r="11" stroke="currentColor"/>
        <circle r="7" fill="#0b1642" stroke="currentColor" stroke-width="2"/><circle r="3" fill="#fff"/>
      </g>`).join('')}
      <g transform="translate(397 255) scale(5)" shape-rendering="crispEdges">
        <g class="study-ship">${ship}</g>
      </g>
      <g shape-rendering="crispEdges" fill="#ffe182">
        <defs><path id="pixel-star" d="M0 -12h5v8h4v4h7v5H9v4H5v8H0V9h-4V5h-7V0h7v-4h4Z"/></defs>
        <use href="#pixel-star" transform="translate(85 243) scale(.75)"/>
        <use href="#pixel-star" transform="translate(495 47) scale(.8)"/>
        <use href="#pixel-star" transform="translate(540 362) scale(.56)"/>
        <use href="#pixel-star" transform="translate(182 362) scale(.52)"/>
      </g>
    </svg>
    ${['beijing','dalian'].map((name,i)=>`<a href="#${name}" class="city-pin ${name}">
      <svg viewBox="0 0 30 ${i?23:28}" shape-rendering="crispEdges" aria-hidden="true">${landmarks[i]}</svg>
      ${(zh?['北京','大连']:['Beijing','Dalian'])[i]}
    </a>`).join('')}
  </div>`;
}

export function about(l: Locale, base: string): string {
  const zh = l === 'zh';
  const link = (type: 'note' | 'project' | 'projects', slug?: string) => esc(routeUrl({type,slug,locale:l}, base));
  const heading = (cn: string, en: string) => `<h2>${zh?cn:en}${zh?`<small>${en}</small>`:''}</h2>`;
  const topics = [
    ['order-redelivery', '交易与并发', 'Order processing', 'Java · Spring Boot · Redis · RocketMQ · MySQL'],
    ['sse-reconnect', '多智能体应用', 'Multi-agent systems', 'Python · FastAPI · LiteLLM · SSE'],
    ['rag-evidence', '检索与问答', 'Retrieval and Q&A', 'Spring MVC · MyBatis-Plus · RAG'],
    ['capacity-budget', '资源配置研究', 'Resource allocation', 'Python · MIMIC-IV · eICU-CRD'],
  ];
  const rows = topics.map(([slug,cn,en,tools])=>{
    const note = notes.find(n => n.slug === slug);
    const project = projects.find(p => p.slug === note?.project);
    if (!note || !project) return '';
    return `<li><div><h3>${zh?cn:en}</h3><p>${tools}</p></div>
      <a href="${link('project',project.slug)}">${esc(t(project.title,l))} ${arrow}</a>
      <a href="${link('note',slug)}">${esc(t(note.title,l))} ${arrow}</a></li>`;
  }).join('');
  return `<div class="about-page">
    <section class="journey" aria-labelledby="about-name">
      <div>
        <p class="about-status">${zh?'正在寻找实习机会':'Open to internships'}</p>
        <h1 id="about-name">${esc(t(profile.name,l))} <span lang="${zh?'en':'zh-CN'}">${esc(t(profile.name,zh?'en':'zh'))}</span></h1>
        <p class="about-role">${zh?'Java 后端与 AI Agent 开发':'Java backend & AI agents'}</p>
        <p class="about-lead">${zh?'在北京读本科时，我学的是信息管理与信息系统。现在我在大连理工大学读研，研究 ICU 资源分配。':'I studied information systems in Beijing. Now I’m a master’s student at Dalian University of Technology researching ICU resource allocation.'}</p>
        <p class="about-lead">${zh?'做订单系统时，我会检查同一条消息收到两次，库存会不会也扣两次。做 AI 应用时，我会逐条核对回答里的结论，看看引用的材料能否支持它们。':'When I build order systems, I check whether a retried message could deduct stock twice. For AI agents, I trace each claim back to its source.'}</p>
        <div class="about-links"><a href="${link('projects')}">${zh?'浏览项目':'See projects'} ${arrow}</a><a href="${esc(profile.github)}" target="_blank" rel="noopener noreferrer">GitHub ${arrow}</a></div>
      </div>
      ${globe(zh)}
    </section>
    <section class="study">
      ${heading('教育经历','Education')}
      <ol>${[...profile.education].reverse().map((edu,i)=>`<li id="${i?'dalian':'beijing'}" tabindex="-1">
        <p>${esc(edu.period)}${i?(zh?'（预计毕业）':' (expected)'):''}</p>
        <h3>${esc(t(edu.school,l))}</h3>
        <p>${esc(t(edu.degree,l))}</p>
        <p>${esc(t(edu.note,l))}</p>
      </li>`).join('')}</ol>
    </section>
    <section class="fieldwork">
      ${heading('技术与实践','Tools in practice')}
      <div aria-hidden="true"><span>${zh?'方向与技术栈':'Focus and tools'}</span><span>${zh?'相关项目':'Project'}</span><span>${zh?'相关笔记':'Notes'}</span></div>
      <ul>${rows}</ul>
    </section>
  </div>`;
}
