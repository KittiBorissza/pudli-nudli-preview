const toggle=document.querySelector('.nav-toggle'),menu=document.getElementById('navlinks');
toggle.addEventListener('click',()=>{const open=menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open))});menu.addEventListener('click',e=>{if(e.target.closest('a')){menu.classList.remove('open');toggle.setAttribute('aria-expanded','false')}});
function closeMenu(restore=false){if(!menu.classList.contains('open'))return;menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');if(restore)toggle.focus();}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu(true)});
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu()});
const buttons=[...document.querySelectorAll('.photo-open')],box=document.querySelector('#lightbox'),photo=box.querySelector('img'),caption=box.querySelector('.caption');let current=0,opener=null;
function show(i){current=(i+buttons.length)%buttons.length;const img=buttons[current].querySelector('img');photo.src=img.src;photo.alt=img.alt;caption.textContent=img.alt;}
buttons.forEach((b,i)=>b.addEventListener('click',()=>{opener=b;show(i);box.showModal()}));
box.querySelector('.close').addEventListener('click',()=>box.close());box.querySelector('.prev').addEventListener('click',()=>show(current-1));box.querySelector('.next').addEventListener('click',()=>show(current+1));box.addEventListener('click',e=>{if(e.target===box)box.close()});box.addEventListener('close',()=>opener?.focus());box.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)});


// Progressive, one-time photo arrivals; images are fully visible without JS.
(function editorialMotion() {
  if (!window.matchMedia) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visuals = [...document.querySelectorAll('.cafi-photos img,.litter-wide img,.timeline-photo img,.puppy-shot img')];
  let observer = null;
  const pendingArrivals = new Map();
  const seen = new WeakSet();
  function configure() {
    observer?.disconnect();
    pendingArrivals.forEach((handler,img) => img.removeEventListener('load',handler));
    pendingArrivals.clear();
    visuals.forEach(img => {
      img.classList.remove('motion-enter');
      const r = img.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) seen.add(img);
    });
    if (reduced.matches || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        observer.unobserve(img);
        if (seen.has(img) || reduced.matches) return;
        seen.add(img);
        // Never delay loading or opacity of the actual image.
        if (img.complete && img.naturalWidth) img.classList.add('motion-enter');
        else if (!img.complete) {
          const onLoad = () => {
            pendingArrivals.delete(img);
            const rect = img.getBoundingClientRect();
            if (!reduced.matches && img.naturalWidth && rect.bottom > 0 && rect.top < innerHeight)
              img.classList.add('motion-enter');
          };
          pendingArrivals.set(img,onLoad);
          img.addEventListener('load',onLoad,{once:true});
        }
      });
    }, {threshold: .12});
    visuals.filter(img => !seen.has(img)).forEach(img => observer.observe(img));
  }
  reduced.addEventListener?.('change', configure);
  configure();

  // For photo navigation, animate only the latest successfully loaded image.
  // Opening/closing, focus, captions and controls never wait for the effect.
  let fade = null, pending = false;
  function cancelFade() { fade?.cancel(); fade = null; }
  function animateLoaded() {
    if (!pending || !box.open || !photo.complete || !photo.naturalWidth) return;
    pending = false;
    if (reduced.matches || !photo.animate) return;
    cancelFade();
    fade = photo.animate([{opacity:.68},{opacity:1}], {duration:180,easing:'ease-out'});
  }
  const originalShow = show;
  show = function(i) {
    cancelFade();
    pending = box.open && !reduced.matches;
    originalShow(i);
    if (pending) animateLoaded();
  };
  photo.addEventListener('load', animateLoaded);
  box.addEventListener('close', () => {pending = false; cancelFade();});
  reduced.addEventListener?.('change', () => {pending = false; cancelFade();});
})();
