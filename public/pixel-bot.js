(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => reduced.matches || document.documentElement.dataset.motion === 'paused';
  const flights = [
    ['none', 'translate(-3px,-10px) rotate(-14deg)', 'translate(3px,-7px) rotate(15deg)', 'none'],
    ['rotate(0deg)', 'translateY(-9px) rotate(24deg)', 'translateY(-13px) rotate(240deg)', 'rotate(360deg)'],
    ['none', 'translate(-10px,-5px) rotate(-22deg)', 'translate(8px,-12px) rotate(23deg)', 'translate(5px,1px) rotate(12deg)', 'none']
  ];
  document.querySelectorAll('.pixel-bot').forEach(bot => {
    const ship = bot.querySelector('.pb-flight');
    const svg = bot.querySelector('svg');
    const effects = new Set();
    function stop() {
      for (const animation of effects) animation.cancel();
      effects.clear();
      svg.querySelectorAll('.pb-particle').forEach(node => node.remove());
    }
    function animate(target, frames, duration, cleanup) {
      const animation = target.animate(frames, { duration, easing: 'ease-in-out' });
      effects.add(animation);
      animation.onfinish = () => {
        effects.delete(animation);
        cleanup?.();
      };
    }
    bot.addEventListener('click', () => {
      stop();
      const index = Number(bot.dataset.face || 0) % flights.length;
      bot.dataset.face = String(index+1);
      if (paused() || !ship.animate) return;
      animate(ship, {transform: flights[index]}, 950);
      animate(ship.querySelector('.pb-hand'), {transform: ['none','rotate(-50deg)','none','rotate(-50deg)','none']}, 800);
      animate(ship.querySelector('.pb-heart'), {opacity: [0,1,1,0],transform: ['none','translateY(-6px)']}, 980);
      for (let i = 0; i < 12; i++) {
        const star = document.createElementNS(svg.namespaceURI, 'path');
        star.classList.add('pb-particle');
        star.setAttribute('d', i%3 ? 'M15 15h2v2h-2z' : 'M15 13h2v2h2v2h-2v2h-2v-2h-2v-2h2z');
        star.setAttribute('fill', ['#40ddff','#ff679c','#ffbe42','#857dff'][(index+i)%4]);
        svg.prepend(star);
        const angle = i*Math.PI/6 + index;
        const r = i%2 ? 20 : 27;
        animate(star, {
          opacity: [1,1,0],
          transform: ['none', `translate(${Math.cos(angle)*r}px,${Math.sin(angle)*r}px)`]
        }, 650 + i*29, () => star.remove());
      }
    });
    function sync() { if (paused()) stop(); }
    new MutationObserver(sync).observe(document.documentElement, {attributeFilter: ['data-motion']});
    reduced.addEventListener('change', sync);
  });
})();
