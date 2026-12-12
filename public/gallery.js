(() => {
  const gallery = document.querySelector('.exhibits');
  if (gallery) {
    const bar = document.querySelector('.gallery-bar');
    const groups = [...bar.querySelectorAll('[data-group]')];
    const layouts = [...bar.querySelectorAll('[data-layout]')];
    const entries = [...gallery.querySelectorAll('.exhibit')];
    const alt = document.querySelector('a.language');
    function show(group, view, update=false) {
      for (const el of groups) el.setAttribute('aria-pressed', String(el.dataset.group===group));
      for (const el of layouts) el.setAttribute('aria-pressed', String(el.dataset.layout===view));
      gallery.dataset.view = view;
      for (const entry of entries) {
        entry.hidden = group!=='all' && !entry.dataset.topics.split(' ').includes(group);
      }
      gallery.dataset.count = String(entries.filter(entry=>!entry.hidden).length);
      const here = new URL(location.href);
      if (group==='all') here.searchParams.delete('group');
      else here.searchParams.set('group',group);
      if (view==='grid') here.searchParams.delete('view');
      else here.searchParams.set('view',view);
      if (update) history.replaceState(history.state,'',here);
      if (alt) alt.search = here.search;
    }
    function restore() {
      const params = new URLSearchParams(location.search);
      const group = groups.find(el=>el.dataset.group===params.get('group'))?.dataset.group;
      show(group || 'all', params.get('view')==='list'?'list':'grid');
    }
    groups.forEach(button=>button.addEventListener('click',()=> show(button.dataset.group,gallery.dataset.view,true)));
    layouts.forEach(button=>button.addEventListener('click',()=> show(groups.find(b=>b.getAttribute('aria-pressed')==='true').dataset.group,button.dataset.layout,true)));
    window.addEventListener('pageshow',restore);
    restore();
    bar.hidden = false;
  }

  for (const item of document.querySelectorAll('.artifact')) {
    const surface = item.closest('a') || item;
    surface.addEventListener('pointermove',event=>{
      if (event.pointerType!=='mouse'||document.documentElement.dataset.motion==='paused') return;
      const r = surface.getBoundingClientRect();
      item.style.setProperty('--yaw', ((event.clientX-r.left)/r.width-.5)*29+'deg');
      item.style.setProperty('--pitch', (.5-(event.clientY-r.top)/r.height)*27+'deg');
    });
    surface.addEventListener('pointerleave',()=>{
      item.style.removeProperty('--yaw');
      item.style.removeProperty('--pitch');
    });
  }
  const sections = [...document.querySelectorAll('.case-chapters .detail-section')];
  if (!sections.length) return;
  const links = [...document.querySelectorAll('.case-chapters nav a')];
  let queued=false;
  function mark(){
    queued=false;
    const index = sections.findLastIndex(section => section.getBoundingClientRect().top<=Math.min(230,innerHeight*.37));
    links.forEach((a,i)=>i===Math.max(index,0) ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
  }
  function schedule() {
    if (!queued) { queued=true; requestAnimationFrame(mark); }
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize',schedule);
  mark();
})();
