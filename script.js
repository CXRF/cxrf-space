(() => {
'use strict';
const button=document.querySelector('#lang'), motion=document.querySelector('#motion');
const translated=[...document.querySelectorAll('[data-es]')];
translated.forEach(el=>el.dataset.en=el.textContent);
let lang='en';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
const scenes=[...document.querySelectorAll('[data-scene]')];
const hero=document.querySelector('.hero-scene');
const progress=document.querySelector('.progress');
let raf=0;
function labels(){
 motion.disabled=reduced.matches;
 motion.setAttribute('aria-label',reduced.matches?(lang==='es'?'Movimiento reducido por el dispositivo':'Motion reduced by device'):(lang==='es'?(paused?'Reanudar animaciones':'Pausar animaciones'):(paused?'Resume animations':'Pause animations')));
 motion.title=motion.getAttribute('aria-label');
 motion.querySelector('span').textContent=paused?'▶':'Ⅱ';
 motion.setAttribute('aria-pressed',String(paused));
}
function pause(value){
 paused=value;
 document.documentElement.classList.toggle('motion-paused',paused);
 labels();schedule();
}
button.addEventListener('click',()=>{
 lang=lang==='en'?'es':'en';document.documentElement.lang=lang;
 translated.forEach(el=>el.textContent=el.dataset[lang]);
 button.textContent=lang==='en'?'ES':'EN';
 button.setAttribute('aria-label',lang==='en'?'Cambiar idioma':'Switch language');
 labels();schedule();
});
motion.addEventListener('click',()=>{if(!reduced.matches)pause(!paused);});labels();
if(reduced.addEventListener)reduced.addEventListener('change',e=>pause(e.matches));
if('IntersectionObserver' in window&&!reduced.matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target);}
 }),{threshold:.05,rootMargin:'0px 0px 24px 0px'});
 scenes.forEach(s=>observer.observe(s));
 document.documentElement.classList.add('js-motion');
}
function render(){
 raf=0;const max=document.documentElement.scrollHeight-innerHeight;
 progress.style.width=(max>0?Math.min(100,Math.max(0,scrollY/max*100)):0)+'%';
 if(paused||reduced.matches){hero.style.setProperty('--scene-offset','0px');scenes.forEach(s=>s.querySelector('.visual-object').style.setProperty('--drift','0px'));return;}
 hero.style.setProperty('--scene-offset',Math.min(90,Math.max(0,scrollY)*.12)+'px');
 scenes.forEach(s=>{
 const r=s.getBoundingClientRect();
 if(r.bottom<0||r.top>innerHeight)return;
 const displacement=Math.max(-24,Math.min(24,(innerHeight/2-(r.top+r.height/2))*.045));
 s.querySelector('.visual-object').style.setProperty('--drift',displacement.toFixed(2)+'px');
 });
}
function schedule(){if(!raf)raf=requestAnimationFrame(render);}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
 pause(paused);
})();
