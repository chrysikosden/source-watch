(() => {
 'use strict';
 const video=document.querySelector('#film video'),cc=[...document.querySelectorAll('[data-cc]')];let enabled=true;
 try{enabled=localStorage.getItem('tubeunpack.film.captions')!=='off'}catch{}
 function labels(){cc.forEach(b=>{b.textContent=enabled?'CC on':'CC off';b.setAttribute('aria-label',enabled?'Turn captions off':'Turn captions on');b.setAttribute('aria-pressed',String(enabled))})}
 window.applyWalkthroughCC=()=>{if(video.textTracks[0])video.textTracks[0].mode=enabled?'showing':'disabled';labels()};
 cc.forEach(b=>b.addEventListener('click',()=>{enabled=!enabled;window.applyWalkthroughCC();try{localStorage.setItem('tubeunpack.film.captions',enabled?'on':'off')}catch{}}));window.applyWalkthroughCC();
 video.textTracks.addEventListener('change',()=>{const track=video.textTracks[0];if(!track)return;enabled=track.mode==='showing';labels();try{localStorage.setItem('tubeunpack.film.captions',enabled?'on':'off')}catch{}});
 const $=s=>document.querySelector(s);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 // Adapt both capture players, while leaving their actual playback controls intact.
 function transport(root,featured,stage,changed,userAction){
   const bar=root.querySelector('.demo-controls'),[play,replay]=bar.querySelectorAll('button');
   const fs=featured?document.createElement('button'):bar.querySelectorAll('button')[2];
   if(featured){
     const speeds=root.querySelector('.demo-durations');if(speeds)bar.append(speeds);
     fs.type='button';bar.append(fs);
   }
   const full=e=>{e.stopImmediatePropagation();const op=document.fullscreenElement===stage?document.exitFullscreen():stage.requestFullscreen?.();op?.catch(()=>{})};
   fs.addEventListener('click',full,true);
   play.addEventListener('click',userAction,true);replay.addEventListener('click',userAction,true);
   function icon(b,name,label){b.dataset.icon=name;b.setAttribute('aria-label',label);b.title=label}
   const playing=()=>/^pause/i.test(play.textContent.trim());
   let completed=false;
   function state(){
     const isPause=playing(),atEnd=!featured&&play.textContent.trim()==='Play again',ended=atEnd&&!completed;
     completed=atEnd;
     icon(play,isPause?'pause':'play',isPause?'Pause clip':atEnd?'Play clip again':'Play clip');
     root.dataset.playing=String(isPause);
     changed(root,ended);
   }
   const observer=new MutationObserver(state);
   observer.observe(play,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['disabled']});
   observer.observe(bar,{attributes:true,attributeFilter:['hidden']});
   icon(replay,'replay','Replay clip');const fsLabel=()=>icon(fs,document.fullscreenElement===stage?'exit':'full',document.fullscreenElement===stage?'Exit full screen':'Full screen');
   fsLabel();fs.hidden=!stage.requestFullscreen;document.addEventListener('fullscreenchange',fsLabel);
   queueMicrotask(state);
   return {root,play,replay,playing,ready:()=>!bar.hidden&&!play.disabled,dispose:()=>{observer.disconnect();document.removeEventListener('fullscreenchange',fsLabel)}};
 }
 const decks=[...document.querySelectorAll('.chapter')].map(ch=>{
   const stage=ch.querySelector('.media-stack'),original=ch.querySelector('.original'),host=ch.querySelector('.machine');
   const buttons=[...ch.querySelectorAll('.demo-picks button')],note=ch.querySelector('.clip-note');
   let current=0,remaining=0,visible=false,userPaused=false,explicit=false,needsRestart=true,internal=false;
   let active,disposeStudio;
   function click(control){internal=true;try{control.click()}finally{internal=false}}
   function sync(){
     if(!active?.ready())return;
     if(!visible||userPaused||(motion.matches&&!explicit)){
       if(active.playing())click(active.play);
     }else if(needsRestart){
       needsRestart=false;click(active.replay);
     }else if(!active.playing())click(active.play);
   }
   function select(index,repeats=0,requested=false){
     const focused=stage.contains(document.activeElement)?document.activeElement.dataset.icon:null;
     if(active?.playing())click(active.play);
     current=index;remaining=repeats;userPaused=false;explicit=requested;needsRestart=true;
     const selected=buttons[index],id=selected.dataset.clip;
     if(id==='original'){
       if(active!==featured){active.dispose();disposeStudio?.();disposeStudio=null;host.replaceChildren()}
       original.hidden=false;host.hidden=true;active=featured;
     }else if(active?.root.dataset.clipId!==id){
       if(active!==featured)active?.dispose();
       disposeStudio?.();host.replaceChildren();host.hidden=false;original.hidden=true;
       const clip=STUDIO.clips[id];disposeStudio=studioPlayer(host,clip,clip.variant,false,false);
       const shell=host.querySelector('.clip-shell');shell.dataset.clipId=id;
       active=transport(shell,false,stage,changed,userAction);
     }
     buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===selected)));note.textContent=selected.dataset.description;
     if(focused&&document.activeElement===document.body){
       const control=focused==='full'||focused==='exit'?active.root.querySelector('[data-icon="exit"],[data-icon="full"]'):focused==='replay'?active.replay:active.play;
       control?.focus({preventScroll:true});
     }
     sync();
   }
   function ended(){
     needsRestart=true;
     if(motion.matches){userPaused=true;return}
     if(remaining>1){remaining--;sync();return}
     select((current+1)%buttons.length);
   }
   function changed(root,finished){
     if(root!==active?.root)return;
     if(finished)ended();
     else if(needsRestart)sync(); // A featured clip may still be preloading when selected.
   }
   function userAction(e){
     if(internal)return;
     explicit=true;
     if(e.currentTarget===active.replay){userPaused=false;needsRestart=false;return}
     userPaused=active.playing();
     if(!userPaused&&needsRestart){e.stopImmediatePropagation();needsRestart=false;click(active.replay)}
   }
   stage.addEventListener('v3-clip-ended',e=>{if(active===featured&&!original.hidden&&original.contains(e.target))ended()});
   const featured=transport(original,true,stage,changed,userAction);active=featured;
   buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i,3,true)));
   ch.querySelector('.restart-sequence').addEventListener('click',()=>select(0,0,true));
   return {stage,show:value=>{visible=value;sync()},preference:()=>{explicit=false;sync()}};
 });
 const entry=$('#intro');
 // Only one deck runs at once; fullscreen keeps that same stage even when the clip changes.
 function updateView(){
   const center=innerHeight/2;
   const eligible=decks.map(({stage})=>{
     const r=stage.getBoundingClientRect(),seen=Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top));
     return {stage,seen,distance:Math.abs((r.top+r.bottom)/2-center),height:r.height};
   }).filter(r=>r.seen>Math.min(r.height,innerHeight)*.23).sort((a,b)=>a.distance-b.distance);
   const focus=!document.hidden&&!entry.open?(document.fullscreenElement||eligible[0]?.stage):null;
   decks.forEach(d=>d.show(d.stage===focus));
 }
 let viewFrame=0;
 function refreshView(){if(!viewFrame)viewFrame=requestAnimationFrame(()=>{viewFrame=0;updateView()})}
 window.addEventListener('scroll',refreshView,{passive:true});window.addEventListener('resize',refreshView);
 document.addEventListener('visibilitychange',updateView);document.addEventListener('fullscreenchange',updateView);
 new MutationObserver(updateView).observe(entry,{attributes:true,attributeFilter:['open']});
 new ResizeObserver(refreshView).observe($('.research'));
 motion.addEventListener('change',()=>{decks.forEach(d=>d.preference());updateView()});
 refreshView();
 const proof=$('.result-proof');proof.addEventListener('toggle',()=>{const frame=proof.querySelector('iframe');if(proof.open&&!frame.hasAttribute('src'))frame.src=frame.dataset.src});
 const comp=$('.compare');document.addEventListener('click',e=>{if(!comp.contains(e.target))comp.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&comp.open){comp.open=false;comp.querySelector('summary').focus()}});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const el=document.getElementById(a.hash.slice(1));if(el){e.preventDefault();el.scrollIntoView();if(!el.hasAttribute('tabindex'))el.tabIndex=-1;el.focus({preventScroll:true})}});
})();
