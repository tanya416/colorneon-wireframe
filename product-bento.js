(()=>{
const section=document.querySelector('.product-bento');if(!section)return;
const cards=[...section.querySelectorAll('.pb-card')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
function staticView(){section.classList.remove('motion-ready');cards.forEach(c=>c.classList.add('is-visible','in-view'))}
if(reduced.matches){staticView();return}
section.classList.add('motion-ready');
const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{target.classList.toggle('in-view',isIntersecting);if(isIntersecting)target.classList.add('is-visible')}),{threshold:.25});
function replay(card){if(reduced.matches)return;card.classList.remove('is-visible');void card.offsetWidth;card.classList.add('is-visible','in-view')}
cards.forEach(card=>{io.observe(card);card.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')replay(card)});card.addEventListener('focusin',()=>replay(card))});
reduced.addEventListener('change',e=>{if(e.matches){io.disconnect();staticView()}});
})();