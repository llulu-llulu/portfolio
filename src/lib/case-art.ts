// Vector covers are rendered at build time. Only the highlights move in the browser.
const palettes = {
  'local-life': ['#48ffed', '#00cdbb', '#04515e', '#123253', '#acfff5'],
  'icu-optimization': ['#ff86f8', '#bc4cff', '#7126ac', '#36224e', '#ffd2fb'],
  'portfolio-studio': ['#83ffbb', '#16de7a', '#086c52', '#0b3640', '#d3ffdf']
} as const;

type Palette = (typeof palettes)[keyof typeof palettes];

const repeat = (n: number, fn: (i: number) => string) =>
  Array.from({length: n}, (_, i) => fn(i)).join('');

function gradient(id: string, colors: readonly string[], mode = 'horizontal') {
  const radial = mode === 'radial';
  const tag = radial ? 'radialGradient' : 'linearGradient';
  const axis = mode === 'down' ? ' x2="0" y2="1"' : mode === 'slant' ? ' x2="1" y2="1"' : '';
  return `<${tag} id="${id}"${axis}>` + colors.map((value, i) => {
    const [color, opacity] = value.split('/');
    const offset = Math.round(100 * i / (colors.length - 1));
    return `<stop offset="${offset}%" stop-color="${color}"${opacity ? ' stop-opacity="'+opacity+'"' : ''}/>`;
  }).join('') + `</${tag}>`;
}

function materials([light, neon, deep, shade, frost]: Palette) {
  return gradient('mist', [neon+'/.5', deep+'/.28', neon+'/.1', neon+'/0'], 'radial')
    + gradient('light', ['#fff', light+'/.8', neon+'/.34', neon+'/.08', neon+'/0'], 'radial')
    + gradient('rim', [neon, frost, deep, neon, '#fff', neon, deep, light, frost])
    + gradient('iron', [light, '#223246', shade, '#152030', deep, shade, '#0a1228', '#22384b', neon])
    + gradient('deck', [deep, '#0e2032', shade, '#0b1121', deep], 'slant')
    + gradient('mirror', [frost, neon, deep, shade, light, '#fff', neon, shade, deep, light], 'slant')
    + gradient('shine', ['#ffffff/0', frost+'/.25', '#ffffff/.7', '#ffffff/0'], 'slant')
    + gradient('glass', [light, neon, deep, shade, '#090f25'], 'down')
    + gradient('beam', [light, '#fff', light, neon])
    + `<g id="star">
      <ellipse rx="27" ry="21" fill="url(#light)"/>
      <path d="M-21 0Q-1-1 0-10Q1-1 21 0Q1 1 0 10Q-1 1-21 0" fill="white"/>
    </g>
    <g id="bolt">
      <ellipse rx="6" ry="3" fill="#080e1f" stroke="url(#rim)" stroke-width="1.1"/>
      <ellipse rx="2.5" ry="1.3" fill="${frost}"/>
    </g>`;
}

const flare = (x: number, y: number, size = 1) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><use href="#star" class="ca-glint"/></g>`;

function space([light, neon]: Palette) {
  // Seeded positions keep the same constellations on every render.
  return `<ellipse rx="299" ry="178" fill="url(#mist)"/>
    <g fill="${light}">${repeat(68, i => {
      const a = i * 2.39996, r = .6 + .38 * Math.sin(i * 221.1) ** 2;
      const x = Math.round(291 * Math.cos(a) * r), y = Math.round(178 * Math.sin(a) * r);
      return `<circle cx="${x}" cy="${y}" r="${i % 7 ? .85 : 1.6}" opacity=".${3+i%7}"/>`;
    })}</g>
    <g stroke="${neon}" opacity=".48" stroke-width=".9">
      <path d="M-263 38L0 158 263 38 M-269 53 0-67 269 53" stroke-dasharray="3 6"/>
      <path d="M-219 92l38 17h31 M-240-30v-25l45-21 M219-81v28l32 15 M203 104l44-20v-8"/>
    </g>
    <g fill="${light}">
      <circle cx="-219" cy="92" r="2.4"/><circle cx="247" cy="76" r="2.4"/>
      <circle cx="219" cy="-81" r="2.2"/><circle cx="-195" cy="-76" r="2.2"/>
    </g>`;
}

// A machined, gridded plinth. A compressed diamond gives the financial chart a wider floor.
function plinth([light, neon, deep]: Palette, wide = false) {
  const lid = 'M-223-6L-15-97Q0-103 15-97L223-6Q236 0 223 6L15 97Q0 103-15 97L-223 6Q-236 0-223-6Z';
  const lip = 'M-230 0Q-230 3-223 6L-15 97Q0 103 15 97L223 6Q230 3 230 0';
  const grid = repeat(17, i => 'M'+(i*12-96)+'-102v204M-102 '+(i*12-96)+'h204');
  return `<g transform="${wide ? 'translate(0 78) scale(1.08 .68)' : 'translate(0 39)'}">
    <ellipse cy="27" rx="230" ry="113" fill="url(#mist)"/>
    <path d="${lid}" transform="translate(0 29) scale(.94)" stroke="${neon}" stroke-width="1.6"/>
    <path d="${lip}V19Q230 22 223 25L15 116Q0 122-15 116L-223 25Q-230 22-230 19Z"
      fill="url(#iron)" stroke="url(#rim)" stroke-width="1.6"/>
    <path d="${lip}" transform="translate(0 14)" stroke="#050c16" stroke-width="6"/>
    <path d="${lip}" transform="translate(0 14)" stroke="${neon}" stroke-width="2.1"/>
    <path d="${lip}" transform="translate(0 14)" class="ca-flow" stroke="#fff" stroke-width="2.5" pathLength="100"/>
    <path d="${lip}" transform="translate(0 4)" stroke="url(#rim)" stroke-width="1"/>
    <g stroke="${light}" stroke-width="2.2" opacity=".8">${repeat(2, i =>
      `<path transform="scale(${i ? -1 : 1} 1) translate(116 58) skewY(-23.6)" d="${repeat(16, n=>'M'+n*5+' 0v5')}"/>`
    )}</g>
    <path d="${lid}" fill="url(#mirror)" stroke="url(#rim)" stroke-width="2.2"/>
    <path d="${lid}" transform="scale(.97)" fill="#081327" stroke="${deep}" stroke-width="5"/>
    <path d="${lid}" transform="scale(.92)" fill="url(#deck)" stroke="url(#rim)" stroke-width="1.7"/>
    <path d="${grid}" transform="scale(1.4 .61) rotate(45)" stroke="${light}" opacity=".26" stroke-width=".7"/>
    <g transform="scale(1 .4375)">
      ${repeat(4, i => `<g transform="rotate(${i*90})">
        <path d="M-56-148L0-204 56-148 M-36-145L0-181 36-145" stroke="${light}" stroke-width="2.5"/>
        <circle cy="-192" r="4" fill="${light}"/></g>`)}
    </g>
    ${flare(-222, 6, .78)}${flare(0, 100, .86)}${flare(223, 6, .54)}
  </g>`;
}

// Each tower is projected onto the two axes of the street grid.
function tower(x: number, y: number, width: number, height: number, aerial = false) {
  const w = width, h = height;
  const side = `M0 0H${w}V${-h}H0Z`;
  const windows = `M5 -4H${w-5}`;
  return `<g transform="translate(${x} ${y})">
    <ellipse cy="-5" rx="${w*1.5}" ry="${w*.47}" fill="url(#mist)"/>
    ${repeat(2, i => `<g transform="scale(${i ? -1 : 1} 1) skewY(-23.6)">
      <path d="${side}" fill="${i ? 'url(#glass)' : 'url(#deck)'}" stroke="#3bdaca"/>
      <path d="${side}" fill="url(#windows)" opacity="${i ? .54 : .95}"/>
      <path d="M2 0V${-h}M${w-2} 0V${-h}" stroke="#98fff3" opacity=".65"/>
      <path d="${windows}" transform="translate(0 ${9-h})" stroke="#affffe" stroke-width="2.5"/>
      <path d="${windows}" transform="translate(0 ${Math.round(-h*.6)})" stroke="#61fff0" stroke-width="2.2" class="ca-led"/>
    </g>`)}
    <g transform="translate(0 ${-h}) scale(1 .4375)">
      <path d="M0 0L${w} ${-w} 0 ${-2*w} ${-w} ${-w}Z" fill="url(#beam)" stroke="#d0fffe" stroke-width="1.7"/>
      <path d="M0-6L${w-6} ${-w} 0 ${6-2*w} ${6-w} ${-w}Z" fill="url(#deck)"/>
      <use href="#bolt" y="${-w}" transform="scale(1 1.25)"/>
    </g>
    ${aerial ? `<g transform="translate(0 ${-h-w*.45})"><path d="M0 0v-27" stroke="#91ffff" stroke-width="2"/>${flare(0,-27,.64)}</g>` : ''}
  </g>`;
}

function city(colors: Palette) {
  const pin = 'M0-148C-37-148-64-123-64-88C-64-51-22-8-4 13Q0 18 4 13C22-8 64-51 64-88C64-123 37-148 0-148ZM0-116A28 28 0 1 0 0-60A28 28 0 1 0 0-116Z';
  const route = 'M-181 45L-123 70-77 50-47 63 1 42 45 61 112 32 149 48 187 31';
  return `<defs>
    <pattern id="windows" width="7" height="8" patternUnits="userSpaceOnUse">
      <rect width="4" height="4" x="1" y="1" rx=".55" fill="#78fff6"/>
      <path d="M0 6H7" stroke="#014256" stroke-width="1.7"/>
    </pattern>
    ${gradient('jade', ['#c0fff9','#53fff4','#00dfc7','#068d91','#08caae','#79fff4'], 'slant')}
    <path id="pin" d="${pin}" fill-rule="evenodd"/>
    </defs>
    ${plinth(colors)}
    <g transform="translate(0 39) scale(1 .4375) rotate(45)" stroke-linejoin="round">
      <path d="M-135-55H130M-135 65H130M-66-132V118M66-135V131" stroke="#02121c" stroke-width="15"/>
      <path d="M-135-55H130M-135 65H130M-66-132V118M66-135V131" stroke="#18e9d0" opacity=".64" stroke-width="2" stroke-dasharray="8 5"/>
    </g>
    ${tower(-70, 1, 23, 43)}${tower(71, 3, 23, 50)}
    ${tower(-120, 30, 31, 99, true)}${tower(-163, 40, 18, 39)}
    ${tower(113, 32, 28, 80, true)}${tower(155, 49, 21, 53)}
    ${tower(-85, 44, 22, 54)}${tower(80, 48, 22, 36)}
    <ellipse cy="40" rx="99" ry="39" fill="url(#light)" opacity=".67"/>
    <path d="${route}" stroke="#00e4ce" stroke-width="7" stroke-linejoin="round"/>
    <path d="${route}" stroke="#fff" class="ca-flow" stroke-width="3" stroke-linejoin="round" pathLength="100"/>
    <g transform="translate(0 41) scale(1 .42)">
      <circle r="69" stroke="#51ffee" stroke-width="3" class="ca-ping"/>
      <circle r="53" stroke="#60fff9" stroke-width="3.4" stroke-dasharray="8 4" class="ca-spin"/>
      <circle r="39" fill="#04313d" stroke="#00d8c1" stroke-width="6"/>
      <circle r="27" fill="url(#light)" stroke="#afffff" stroke-width="2.5"/>
    </g>
    <g fill="#fff">
      <circle cx="-181" cy="45" r="4"/><circle cx="187" cy="31" r="4"/>
      <circle cx="-123" cy="70" r="4"/><circle cx="45" cy="61" r="4"/>
    </g>
    ${tower(-69, 92, 20, 24)}${tower(92, 80, 19, 17)}${tower(60, 96, 20, 34)}
    ${flare(0,41,1.25)}
    <g class="ca-drift">
      <ellipse cx="-3" cy="-75" rx="107" ry="103" fill="url(#mist)"/>
      <use href="#pin" x="-10" y="6" stroke="url(#rim)" stroke-width="2" fill="url(#glass)"/>
      <use href="#pin" x="-5" y="3" stroke="url(#rim)" fill="url(#mirror)"/>
      <use href="#pin" fill="url(#jade)" stroke="url(#beam)" stroke-width="2.6"/>
      <circle cy="-88" r="30" stroke="url(#mirror)" stroke-width="5"/>
      <circle cy="-88" r="27.5" stroke="#dcfffe" stroke-width="1.8"/>
      <path d="M-59-83C-59-121-37-144-1-144Q35-144 52-114Q33-126 20-123Q-36-139-59-83Z" fill="white" opacity=".49"/>
      <path d="M-58-76Q-50-43-1 12L11-5Q-32-35-58-76Z" fill="url(#shine)"/>
      <path d="M54-88Q56-58 6 4" stroke="#c4fff8" stroke-width="2.2"/>
      ${flare(-33,-139,1.24)}${flare(26,-77,.65)}${flare(0,15,.64)}
    </g>`;
}

function monitor([light, neon, deep]: Palette) {
  const lid = 'M-123-96 0-147 123-96 0-45Z';
  const heart = 'M0 48C-11 40-81-10-81-53C-81-102-27-111 0-77C27-111 81-102 81-53C81-10 11 40 0 48Z';
  const pulse = 'M-190-19H-117L-105-31-91-19H-48L-37-40-22-3-4-73 12 19 29-31 39-19H65L76-28 86-19H190';
  const orbit = 'M-227 0A227 65 0 0 0 227 0';
  const grid = repeat(8, i => `M${i*16} 0v138M0 ${i*17}h122`);
  return `<defs>
      ${gradient('pulse', ['#ffedff', '#ff79d1', '#ff328b', '#c5219e', '#9430f5'], 'slant')}
      ${gradient('ice', ['#ff98ff/.77','#8e25d8/.23','#ff9bf4/.04','#5c26b7/.35','#fe87ff/.69'], 'slant')}
      ${gradient('tint', ['#ffc8ff/.82','#641499/.46','#37165c/.7','#8600d3/.29','#ff71ec/.76'], 'down')}
      <path id="heart" d="${heart}"/>
      <path id="ecg" d="${pulse}" pathLength="100"/>
    </defs>
    <g transform="translate(0 98)">
      <ellipse rx="220" ry="78" fill="url(#mist)"/>
      <ellipse rx="158" ry="48" cy="12" fill="url(#deck)" stroke="url(#rim)" stroke-width="2.6"/>
      <path d="M-163 0A163 49 0 0 0 163 0V11A163 49 0 0 1-163 11Z" fill="url(#iron)" stroke="url(#rim)" stroke-width="2"/>
      <ellipse rx="163" ry="49" fill="url(#deck)" stroke="url(#rim)" stroke-width="2"/>
      <g transform="scale(1 .30)">
        <g class="ca-spin">
          <circle r="151" stroke="${light}" stroke-width="8" stroke-dasharray="1.9 8"/>
          <circle r="136" stroke="${neon}" stroke-width="3.2" stroke-dasharray="98 21"/>
          <circle r="126" stroke="url(#rim)" stroke-width="5.5" stroke-dasharray="60 14"/>
        </g>
        <circle r="110" fill="url(#light)" stroke="#f2abff" stroke-width="3"/>
      </g>
      ${flare(-121,34,.84)}${flare(109,35,1)}
    </g>
    <g transform="translate(0 -16) rotate(-18)">
      <ellipse rx="227" ry="65" stroke="${light}" stroke-width="1.75" opacity=".76"/>
      <ellipse rx="241" ry="68" stroke="${neon}" stroke-width="1.4" stroke-dasharray="3 9"/>
      ${flare(203,-29,.94)}${flare(-148,-49,.66)}
    </g>
    <g class="ca-drift">
      <path d="M-123-96 0-147 123-96V42L0 93-123 42Z" fill="url(#tint)" stroke="url(#rim)" stroke-width="2.7"/>
      <path d="${lid}" transform="translate(0 138)" fill="url(#ice)" stroke="url(#rim)" stroke-width="2"/>
      <path d="M0-147V-9" stroke="#ffafff" stroke-width="1.5"/>
      <path d="${lid}" fill="url(#ice)" stroke="#f8caff" stroke-width="2.5"/>
      <path d="${lid}" transform="translate(0 -11) scale(.88)" stroke="${light}" stroke-width="1.2"/>
      ${repeat(2, i => `<g transform="translate(0 -45) scale(${i ? -1 : 1} 1) skewY(-22.51)">
        <rect width="123" height="138" fill="url(#ice)" stroke="url(#rim)" stroke-width="2"/>
        <path d="${grid}" stroke="#ffaafc" opacity=".24"/>
        <path d="M7 38V7H36M89 7H116V38M7 103V131H36M89 131H116V103" stroke="#efc6ff" stroke-width="2.3"/>
        <path d="M113 60V82M109 60V82" stroke="${light}" stroke-width="1.5"/>
      </g>`)}
      ${flare(-122,-96,1.24)}${flare(123,42,.94)}${flare(0,93,.77)}
      <ellipse cy="-27" rx="157" ry="126" fill="url(#mist)"/>
      <g class="ca-beat">
        <use href="#heart" y="7" fill="${deep}" stroke="url(#rim)" stroke-width="2"/>
        <use href="#heart" fill="url(#pulse)" stroke="#ffb9ed" stroke-width="2.6"/>
        <path d="M-75-58C-65-99-29-95-8-76Q-33-79-60-30Z" fill="url(#shine)"/>
        <path d="M13-75Q54-110 74-65Q50-87 13-75Z" fill="#fff" opacity=".58"/>
        <path d="M0 40Q39 8 60-23" stroke="#ffaeec" stroke-width="2.7"/>
        ${flare(47,-93,.94)}
      </g>
      <g stroke-linejoin="round" stroke-linecap="round">
        <use href="#ecg" stroke="#7915bc" stroke-width="13" opacity=".52"/>
        <use href="#ecg" stroke="${light}" stroke-width="8"/>
        <use href="#ecg" stroke="#fff" stroke-width="3.7"/>
        <use href="#ecg" stroke="#fff" stroke-width="6.4" class="ca-flow"/>
      </g>
      ${flare(-190,-19,.72)}${flare(190,-19,.72)}
    </g>
    <g transform="translate(0 -16) rotate(-18)">
      <path d="${orbit}" stroke="url(#rim)" stroke-width="1.8" opacity=".95"/>
      <path d="${orbit}" stroke="#fff3ff" stroke-width="3" class="ca-flow" pathLength="100"/>
      ${flare(149,49,1.2)}${flare(-203,29,.8)}
    </g>`;
}

function markets(colors: Palette) {
  const trend = 'M-217 8L-146-37-94-79-39-50 43-128 102-93 194-149';
  const bars = [
    [-156, 41, 27, 8], [-94, -14, 56, 8], [-32, 1, 45, 14],
    [30, -65, 86, 16], [92, -34, 56, 15], [154, -91, 83, 12]
  ];
  return `<defs>
    ${gradient('up', ['#b5ffdf', '#3deba2', '#07a76d', '#02eb94'], 'down')}
    ${gradient('down', ['#ffe0bb','#ff956d','#e45763','#ff8585'], 'down')}
    ${gradient('loss', ['#ffbf99','#ef6668','#812a48','#462338'], 'down')}
    ${gradient('ray', ['#17dc79/.36','#27ef86/.11','#10cd94/0'], 'down')}
    <path id="trend" d="${trend}" pathLength="100"/>
    </defs>
    ${plinth(colors,true)}
    <g opacity=".55" stroke="#41ea98" stroke-dasharray="3 6">
      <path d="${repeat(6, i=>'M-209 '+(63-i*37)+'H209')}${repeat(11,i=>'M'+(i*41-205)+' 77V-120')}"/>
    </g>
    <path d="${trend}V66H-217Z" fill="url(#ray)"/>
    ${bars.map(([x,y,h,wick], i) => {
      const gain = i !== 2 && i !== 4;
      const edge = gain ? '#baffdb' : '#ffdac2';
      const body = gain ? 'url(#up)' : 'url(#down)';
      const side = gain ? 'url(#glass)' : 'url(#loss)';
      const delay = i * -.84;
      return `<g transform="translate(${x} 81)">
        <ellipse rx="52" ry="19" fill="url(#mist)"/>
        <ellipse rx="24" ry="8" stroke="${edge}" stroke-width="1.3"/>
        <ellipse rx="13" ry="5" fill="url(#light)"/>
        <path d="M0 0V${y+h-81}" stroke="${edge}" stroke-dasharray="3 5" opacity=".8"/>
        <g transform="translate(0 ${y-81})">
          <g class="ca-candle" style="animation-delay:${delay}s">
            <path d="M0 ${-wick-7}V${h+wick+7}" stroke="${edge}" stroke-width="3"/>
            <path d="M-18 0L2 8V${h+8}L-18 ${h}Z" fill="${body}" stroke="${edge}" stroke-width="1.6"/>
            <path d="M2 8L18 0V${h}L2 ${h+8}Z" fill="${side}" stroke="${edge}" stroke-width="1.6"/>
            <path d="M-18 0L-2-8 18 0 2 8Z" fill="${edge}" stroke="white" stroke-width="1.5"/>
            <path d="M-14 3L-7 6V${h+1}L-14 ${h-2}Z" fill="url(#shine)"/>
            <path d="M14 5V${h-3}" stroke="${edge}" opacity=".67"/>
            ${flare(2,8,.6)}
          </g>
        </g>
      </g>`;
    }).join('')}
    <g stroke-linejoin="round" stroke-linecap="round">
      <use href="#trend" stroke="#068854" stroke-width="13" opacity=".53"/>
      <use href="#trend" stroke="#3dff94" stroke-width="6.4"/>
      <use href="#trend" stroke="#d2fff0" stroke-width="2"/>
      <use href="#trend" stroke="white" stroke-width="4.5" class="ca-flow"/>
      <path d="M156-141L206-158 176-117 177-139Z" fill="url(#beam)" stroke="#c6ffd9" stroke-width="2.5"/>
    </g>
    ${flare(-94,-79,1)}${flare(43,-128,1.2)}${flare(206,-158,1.27)}
    <path d="M-186 93L-135 107-63 87-18 104 53 77 87 100 194 87" stroke="url(#rim)" stroke-width="2.5"/>
    ${flare(-63,87,.65)}${flare(87,100,.65)}`;
}

export function caseArt(slug: string): string {
  const render = slug === 'local-life' ? city : slug === 'icu-optimization' ? monitor
    : slug === 'portfolio-studio' ? markets : null;
  if (!render) return '';
  const colors = palettes[slug as keyof typeof palettes];
  const content = `<defs>${materials(colors)}</defs>${space(colors)}${render(colors)}`;
  // Scope all paint and symbol references to their project on the listing page.
  const scoped = content.replace(/(id="|href="#|url\(#)/g, '$1ca-' + slug + '-');
  return `<svg class="case-art case-art--${slug}" xmlns="http://www.w3.org/2000/svg" viewBox="-300 -180 600 360" fill="none" aria-hidden="true" focusable="false">${scoped}</svg>`;
}
