(()=>{
 const q=s=>document.querySelector(s),dialog=q('#intro'),screen=q('#film .film-screen'),video=screen.querySelector('video'),cover=screen.querySelector('.film-cover'),replay=q('#open-intro'),slot=q('.cin-slot'),frame=q('.cin-screen'),fold=q('.film-fold'),pack=q('.pack'),brand=q('.brand img'),sound=q('[data-sound]'),dismiss=q('[data-dismiss]');
 if(!dialog.showModal||!brand)return;
 const spacer=document.createElement('div');spacer.className='intro-space';const reduced=matchMedia('(prefers-reduced-motion: reduce)'),edition=document.body.dataset.version,key='tubeunpack.landing.'+document.body.dataset.series+'.once',cx=r=>r.left+r.width/2,cy=r=>r.top+r.height/2;
 let state='idle',epoch=0,fx=[],wasMuted=false,focusBack;
 const rect=e=>e.getBoundingClientRect(),xy=(x,y,k)=>'translate('+x+'px,'+y+'px) scale('+k+')';
 function move(e,frames,duration,delay=0,easing='cubic-bezier(.22,.65,.26,1)'){const a=e.animate(frames,{duration,delay,easing,fill:'both'});fx.push(a);return a.finished.catch(()=>{});}
 function clear(){window.filmFolio?.stop();fx.splice(0).forEach(a=>a.cancel());pack.style.display=fold.style.display='none';}
 async function unfold(origin){
  if(window.filmFolio){await window.filmFolio.run({origin,slot,frame,stage:frame.parentElement,video});return;}
  pack.style.display='block';fold.style.display='block';const r=rect(pack),v=rect(frame),x=origin.left+origin.height*.55-cx(r),y=cy(origin)-cy(r),k=origin.height*1.12/r.width;
  if(window.v23Studies)return window.v23Studies({edition:+edition,move,pack,fold,slot,x,y,k,r,v,q});
  if(edition==='24'||edition==='25'){
   move(pack,[{transform:xy(x,y,k)},{transform:'none'}],570);
   const face=q('.piece.face'),edge=q('.piece.edge'),triangle=q('.piece.play');
   if(edition==='24'){
    // The mint tab slides out of the navy sleeve; the same film frame follows it.
    move(edge,[{transform:'none',opacity:1},{offset:.6,transform:'translateX(115%) rotate(5deg)',opacity:1},{transform:'translateX(190%)',opacity:0}],720,630);
    for(const piece of [face,triangle])move(piece,[{transform:'none',opacity:1},{transform:'translateX(-110%) rotate(-9deg)',opacity:0}],640,890);
    move(fold,[{opacity:0,transform:'translateX(-4%) scale(.1)',clipPath:'inset(0 96% 0 0 round 8px)'},{offset:.5,opacity:1,transform:'scale(.52)',clipPath:'inset(0 24% 0 0 round 6px)'},{opacity:1,transform:'none',clipPath:'inset(0 round 0px)'}],950,800);
    return move(slot,[{opacity:0},{opacity:1}],210,1670);
   }
   // The play glyph acts as a projection aperture: the picture grows through its silhouette.
   move(edge,[{opacity:1,transform:'none'},{opacity:0,transform:'translateZ(160px) rotateY(70deg) translateX(38%)'}],580,610);
   move(face,[{opacity:1},{opacity:0,transform:'rotateY(-80deg) translateX(-22%)'}],760,710);
   move(triangle,[{transform:'none',opacity:1},{offset:.63,transform:'scale(1.8)',opacity:1},{transform:'scale(2.4)',opacity:0}],670,630);
   move(fold,[{clipPath:'polygon(49% 49%,49% 51%,51% 50%)',opacity:0},{offset:.28,clipPath:'polygon(40% 34%,40% 66%,66% 50%)',opacity:1},{clipPath:'polygon(-110% -185%,-110% 285%,225% 50%)',opacity:1}],1180,995);
   return move(slot,[{opacity:0},{opacity:1}],190,2090);
  }
  // One registered emblem travels intact. Only after its arrival do its three plates separate.
  move(pack,[{transform:xy(x,y,k)},{offset:.52,transform:xy(x*.42,y*.65,Math.max(k,.72))+' rotate(-7deg)'},{transform:xy(0,0,1)}],680);
  move(q('.piece.face'),[{transform:'none',opacity:1},{offset:.5,transform:'translateX(-34%) rotateY(-60deg) rotateZ(-5deg)',opacity:1},{transform:'translateX(-128%) rotateY(-106deg) rotateZ(-11deg)',opacity:0}],710,850);
  move(q('.piece.edge'),[{transform:'none',opacity:1},{offset:.45,transform:'translateX(28%) rotateY(35deg)',opacity:1},{transform:'translateX(136%) rotateY(83deg) rotateZ(7deg)',opacity:0}],690,770);
  move(q('.piece.play'),[{transform:'none',opacity:1},{offset:.58,transform:'translateZ(90px) scale(1.3)',opacity:1},{transform:'translateZ(180px) scale(1.9)',opacity:0}],700,930);
  const seed=Math.min(.36,r.width*.55/v.width);
  move(fold,[{transform:'scale('+seed+')',opacity:0},{offset:.19,transform:'scale('+seed*1.8+')',opacity:1},{transform:'scale(1)',opacity:1}],1100,1040);
  fold.querySelectorAll('i').forEach((leaf,i)=>{const side=i%2?1:-1;move(leaf,[{transform:'translateX('+((1.5-i)*76)+'%) rotateY('+side*79+'deg)',filter:'brightness(.4)'},{offset:.62,filter:'brightness(.85)'},{transform:'none',filter:'brightness(1)'}],740,1080+[135,0,45,180][i]);});
  // Identical frame at both ends of the dissolve: no cut from a decorative card to the film.
  return move(slot,[{opacity:0},{opacity:1}],260,2020);
 }
 sound.onclick=()=>{video.muted=!video.muted;if(state==='open'&&video.paused&&!video.muted)video.play().catch(()=>{});};video.onvolumechange=()=>sound.textContent=video.muted?'Turn sound on':'Mute sound';
// Store an anonymous, local playhead per film. Do not treat simply loading the
// page as a dismissal; returning readers and direct chapter links stay undisturbed.
const resumeId=key+'.'+video.getAttribute('src'), get=(k)=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,String(v))}catch{}};
const hero=q('.studio-film-link');let mark=Math.max(0,Number(get(resumeId))||0),last=-1;
function updateLabel(){const txt=mark>=2?'Continue walkthrough':'Watch the walkthrough';hero.lastChild.nodeValue=' '+txt;cover.setAttribute('aria-label',txt)}
function saveMark(){if(video.readyState<1)return;const n=video.ended?0:Math.floor(video.currentTime);if(n===last)return;mark=n;last=n;put(resumeId,n);updateLabel()}
function resetMark(){mark=last=0;put(resumeId,0);video.currentTime=0;updateLabel()}
function restoreMark(){if(mark>=2&&!video.currentTime){video.currentTime=Number.isFinite(video.duration)?Math.min(mark,Math.max(0,video.duration-1)):mark}}
video.addEventListener('loadedmetadata',restoreMark,{once:true});video.addEventListener('timeupdate',saveMark);video.addEventListener('pause',saveMark);video.addEventListener('ended',saveMark);window.addEventListener('pagehide',saveMark);
hero.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();open(false)},true);
updateLabel();

 async function open(manual,full=false){
  const again=full&&dialog.open&&state!=='exit';if(state!=='idle'&&!again)return;state='enter';const t=++epoch;if(!again){focusBack=document.activeElement;wasMuted=video.muted;}else clear();
  put(key,'yes');
  const origin=rect(brand);if(!again){screen.replaceWith(spacer);slot.append(screen);}video.pause();if(!full)video.muted=true;if(manual)resetMark();else restoreMark();window.applyWalkthroughCC?.();
  cover.hidden=true;video.poster="v4-media/film-poster.jpg";if(!again)dialog.showModal();dismiss.focus({preventScroll:true});
  if(!reduced.matches){const done=unfold(origin);/* slot above the faceted image only during the final dissolve */slot.style.zIndex='1';await done;}
  if(t!==epoch)return;clear();slot.style.zIndex='';state='open';try{await video.play();}catch{if(t===epoch)cover.hidden=false;}
 }
 // V37: reveal the real inline player as the same paused frame travels down to it.
 // The placeholder has the same aspect ratio as the video but stays in document flow.
 async function dock(){
  const a=rect(frame),b=rect(spacer),y0=scrollY,x0=scrollX,H=innerHeight;
  const desiredTop=Math.max(H*.11,Math.min(H-b.height-18,H*.62-b.height/2));
  const visible=b.top>=0&&b.bottom<=H;
  const y1=visible?y0:Math.max(0,Math.min(document.scrollingElement.scrollHeight-H,y0+b.top-desiredTop));
  const ease=t=>t*t*(3-2*t);
  function place(t){
   const progress=ease(t);
   window.scrollTo({left:x0,top:y0+(y1-y0)*ease(Math.max(0,(t-.08)/.92)),behavior:'instant'});
   const target=rect(spacer);
   // Translate between viewport coordinates, accounting for the remaining page scroll.
   frame.style.transform=xy((cx(target)-cx(a))*progress,(cy(target)+scrollY-y1-cy(a))*progress,1+(target.width/a.width-1)*progress);
  }
  if(reduced.matches){place(1);return;}
  await new Promise(resolve=>{const start=performance.now();function tick(now){const t=Math.min(1,(now-start)/640);place(t);if(t<1)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);});
 }
 async function close(){
  if(state==='idle'||state==='exit')return;const interrupted=state==='enter',drop=true,docking=!drop&&edition==='37';state='exit';++epoch;video.pause();if(interrupted&&!docking&&!drop)slot.style.visibility='hidden';clear();slot.style.zIndex='';dialog.classList.add('depart');
  const a=rect(frame),b=rect(spacer),visible=cy(b)>0&&cy(b)<innerHeight;
  if(docking){
   await dock();
   const landing=rect(spacer).top;dialog.close();frame.style.transform='';clear();spacer.replaceWith(screen);dialog.classList.remove('depart');
   window.scrollBy({top:rect(screen).top-landing,behavior:'instant'});
   video.pause();video.muted=wasMuted;cover.hidden=false;video.poster="v4-media/film-poster.jpg";state='idle';
   (cover.hidden?video:cover).focus({preventScroll:true});return;
  }
  if(drop&&!reduced.matches){const below=b.top>=innerHeight;const endY=below?innerHeight+Math.max(64,a.height*.13):cy(b);const scale=below?.16:b.width/a.width;await move(frame,[{transform:"none",opacity:1},{offset:.82,opacity:1},{transform:xy(cx(b)-cx(a),endY-cy(a),scale),opacity:below?0:1}],510,0,"cubic-bezier(.42,.03,.72,.56)");}else if(!reduced.matches&&!interrupted)await move(frame,[{transform:'none',opacity:1},{transform:xy(cx(b)-cx(a),(visible?cy(b):b.top>=innerHeight?innerHeight+60:-60)-cy(a),visible?b.width/a.width:.1),opacity:visible?1:0}],370,0,'cubic-bezier(.45,.04,.76,.45)');
  dialog.close();clear();slot.style.visibility='';dialog.classList.remove('depart');spacer.replaceWith(screen);video.pause();video.muted=wasMuted;cover.hidden=false;video.poster="v4-media/film-poster.jpg";state='idle';(focusBack&&focusBack!==document.body?focusBack:replay).focus({preventScroll:true});
 }
 dismiss.onclick=close;dialog.oncancel=e=>{e.preventDefault();close();};video.addEventListener('ended',close);replay.hidden=false;replay.onclick=()=>open(true);
 document.addEventListener('tu:cinema',()=>open(false,true));
 if(!location.hash&&!get(key))requestAnimationFrame(()=>requestAnimationFrame(()=>open(false)));
})();
