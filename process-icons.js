(()=>{
const frame=document.querySelector('#block-7 .process-pattern'),panel=frame?.querySelector('.process-four');if(!frame||!panel)return;
const layer=document.createElement('div');layer.className='process-icon-layer';layer.setAttribute('aria-hidden','true');frame.prepend(layer);
const names=['heart','moon','bolt','smile','crown','glass','star'];
function paint(){const f=frame.getBoundingClientRect(),p=panel.getBoundingClientRect(),w=f.width,h=f.height;const box={l:p.left-f.left,r:p.right-f.left,t:p.top-f.top,b:p.bottom-f.top};let seed=93;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const points=[];const area=w*h-(box.r-box.l)*(box.b-box.t);const count=Math.max(28,Math.min(90,Math.round(area/3300)));
for(let tries=0;tries<12000&&points.length<count;tries++){const size=22+rand()*17,x=8+rand()*(w-16),y=8+rand()*(h-16),radius=size*.5;
if(x-radius<4||x+radius>w-4||y-radius<4||y+radius>h-4)continue;
if(x+radius>box.l-7&&x-radius<box.r+7&&y+radius>box.t-7&&y-radius<box.b+7)continue;
if(points.some(q=>Math.hypot(q.x-x,q.y-y)<(q.size+size)/2+12))continue;
points.push({x,y,size,angle:rand()*54-27});}
layer.replaceChildren(...points.map((q,i)=>{const img=document.createElement('img');img.src='process-icon-'+names[i%names.length]+'.svg';img.alt='';img.style.cssText=`left:${q.x}px;top:${q.y}px;width:${q.size}px;height:${q.size}px;transform:translate(-50%,-50%) rotate(${q.angle}deg)`;return img}));}
new ResizeObserver(paint).observe(frame);paint();})();