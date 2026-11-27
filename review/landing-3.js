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
 // Decorate the original playback controls, so pointer and keyboard users operate the real player.
 function transport(root,featured){
   const bar=root.querySelector('.demo-controls'),[play,replay]=bar.querySelectorAll('button');
   const fs=featured?document.createElement('button'):bar.querySelectorAll('button')[2];
   if(featured){
     const speeds=root.querySelector('.demo-durations');if(speeds)bar.append(speeds);
     fs.type='button';bar.append(fs);fs.onclick=()=>{const op=document.fullscreenElement===root?document.exitFullscreen():root.requestFullscreen?.();op?.catch(()=>{})};
   }
   function icon(b,name,label){b.dataset.icon=name;b.setAttribute('aria-label',label);b.title=label}
   function state(){
     const t=play.textContent.trim(),isPause=/^pause/i.test(t);
     icon(play,isPause?'pause':'play',isPause?'Pause clip':/again/i.test(t)?'Play clip again':'Play clip');
     root.dataset.playing=String(isPause);
   }
   state();const observer=new MutationObserver(state);observer.observe(play,{childList:true,characterData:true,subtree:true});
   icon(replay,'replay','Replay clip');const fsLabel=()=>icon(fs,document.fullscreenElement===root?'exit':'full',document.fullscreenElement===root?'Exit full screen':'Full screen');
   fsLabel();fs.hidden=!root.requestFullscreen;document.addEventListener('fullscreenchange',fsLabel);
   return ()=>{observer.disconnect();document.removeEventListener('fullscreenchange',fsLabel)};
 }
 document.querySelectorAll('.chapter').forEach(ch=>{
   const original=ch.querySelector('.original'),host=ch.querySelector('.machine'),buttons=[...ch.querySelectorAll('.demo-picks button')],note=ch.querySelector('.clip-note');
   let dispose,release;transport(original,true);
   buttons.forEach(b=>b.addEventListener('click',()=>{
     if(b.getAttribute('aria-pressed')==='true')return;
     release?.();dispose?.();release=dispose=null;host.replaceChildren();
     const id=b.dataset.clip;original.hidden=id!=='original';host.hidden=!original.hidden;
     buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));note.textContent=b.dataset.description;
     if(original.hidden){const c=STUDIO.clips[id];dispose=studioPlayer(host,c,c.variant,false,false);release=transport(host.querySelector('.clip-shell'),false);if(!motion.matches)host.querySelector('.demo-controls button')?.click()}
     else if(!motion.matches)original.querySelector('.demo-replay')?.click();
   }));
 });
 const proof=$('.result-proof');proof.addEventListener('toggle',()=>{const frame=proof.querySelector('iframe');if(proof.open&&!frame.hasAttribute('src'))frame.src=frame.dataset.src});
 const comp=$('.compare');document.addEventListener('click',e=>{if(!comp.contains(e.target))comp.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&comp.open){comp.open=false;comp.querySelector('summary').focus()}});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const el=document.getElementById(a.hash.slice(1));if(el){e.preventDefault();el.scrollIntoView();if(!el.hasAttribute('tabindex'))el.tabIndex=-1;el.focus({preventScroll:true})}});
})();
