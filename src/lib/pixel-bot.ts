import type { Locale } from './content.ts';

export function pixelBot(l: Locale): string {
  const label = l === 'zh' ? '和小宇航员打招呼' : 'Say hello to the little astronaut';
  return `<button type="button" class="pixel-bot" aria-label="${label}">
    <svg viewBox="0 0 32 32" width="70" height="70" aria-hidden="true" shape-rendering="crispEdges" fill="#101335">
      <g class="pb-float"><g class="pb-flight">
        <g class="pb-jet">
          <path fill="#7075ff" d="M3 20h5v5H7v3H6v3H5v-2H4v-4H3zM11 26h4v3h-1v3h-2v-2h-1z"/>
          <path fill="#51ecff" d="M4 21h3v4H6v3H5v-3H4zM12 26h2v4h-2z"/>
          <path fill="white" d="M5 21h1v4H5z"/>
        </g>
        <path d="M3 11h7v12H2V12h1zM10 22h12v6h-6v-3h-1v3H8v-4h2z"/>
        <path fill="#6160d5" d="M3 13h5v8H3zM9 25h5v2H9zM17 25h4v2h-4z"/>
        <path fill="#9eabff" d="M3 13h2v6H3zM10 24h4v2h-4zM18 24h3v2h-3z"/>
        <path fill="#78fffa" d="M3 14h2v2H3zM3 19h2v1H3z"/>
        <path d="M8 15h15v3h1v5h-2v2H10v-2H6v-5h2z"/>
        <path fill="#8890ef" d="M10 17h12v6H10zM7 18h3v4H7z"/>
        <path fill="#f4faff" d="M12 18h10v4H12zM7 19h2v2H7z"/>
        <path fill="#363474" d="M14 19h6v3h-6z"/>
        <path fill="#4affdf" d="M15 20h2v1h-2z"/>
        <path fill="#ff936b" d="M18 20h1v1h-1z"/>
        <g class="pb-hand">
          <path d="M21 18h3v-2h1v-2h4v1h1v4h-2v2h-2v1h-4v-1h-1z"/>
          <path fill="#8997f0" d="M22 19h3v-2h4v1h-2v2h-2v1h-3z"/>
          <path fill="#fff" d="M22 18h3v2h-3zM26 15h2v1h1v2h-3z"/>
          <path fill="#5866d6" d="M25 17h1v2h-1z"/>
        </g>
        <path d="M9 1h4v3h8v1h3v2h2v8h-2v2h-3v1H10v-1H7v-2H5V8h2V6h2V5h1V4H9z"/>
        <path fill="#fd789d" d="M10 1h2v2h-2z"/>
        <path fill="#8495fa" d="M10 5h11v1h3v2h1v7h-2v1h-2v1H10v-1H8v-2H6V9h2V7h2z"/>
        <path fill="#cbd8ff" d="M10 5h11v1h3v2h1v6h-3v2H12v-1H9V8h1z"/>
        <path fill="#f8ffff" d="M11 5h10v1h2v1H12v1H9V6h2zM12 15h10v1H12z"/>
        <path fill="#3a4288" d="M12 7h11v1h2v6h-2v1H12v-1h-2V9h2zM6 9h3v6H6z"/>
        <path fill="#0a1035" d="M13 8h10v1h2v4h-2v1H12v-1h-1v-3h1V9h1z"/>
        <path fill="#334c90" d="M13 8h6v1h-5v1h-2V9h1z"/>
        <path fill="#92fcff" d="M7 10h1v3H7z"/>
        <g class="pb-eyes" fill="#60fffe">
          <path d="M14 10h2v3h-2zM21 10h2v3h-2z"/>
          <path fill="white" d="M14 10h1v2h-1zM21 10h1v2h-1z"/>
        </g>
        <path fill="#ff82a7" d="M12 12h1v1h-1zM23 12h1v1h-1z"/>
        <path class="pb-heart" fill="#ff649b" d="M26 5h2v1h1V5h2v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1V9h-1V8h-1V6h1z"/>
      </g></g>
    </svg>
  </button>`;
}
