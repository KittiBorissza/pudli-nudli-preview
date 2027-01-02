const toggle=document.querySelector('.nav-toggle'),menu=document.getElementById('navlinks');
toggle.addEventListener('click',()=>{const open=menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open))});menu.addEventListener('click',e=>{if(e.target.closest('a')){menu.classList.remove('open');toggle.setAttribute('aria-expanded','false')}});
function closeMenu(restore=false){if(!menu.classList.contains('open'))return;menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');if(restore)toggle.focus();}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu(true)});
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu()});
const buttons=[...document.querySelectorAll('.photo-open')],box=document.querySelector('#lightbox'),photo=box.querySelector('img'),caption=box.querySelector('.caption');let current=0,opener=null;
function show(i){current=(i+buttons.length)%buttons.length;const img=buttons[current].querySelector('img');photo.src=img.src;photo.alt=img.alt;caption.textContent=img.alt;}
buttons.forEach((b,i)=>b.addEventListener('click',()=>{opener=b;show(i);box.showModal()}));
box.querySelector('.close').addEventListener('click',()=>box.close());box.querySelector('.prev').addEventListener('click',()=>show(current-1));box.querySelector('.next').addEventListener('click',()=>show(current+1));box.addEventListener('click',e=>{if(e.target===box)box.close()});box.addEventListener('close',()=>opener?.focus());box.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)});
