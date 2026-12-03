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
// Native 1440p MP4 transport. It shares the chapter's existing rotation, fullscreen,
// pause and keyboard behavior instead of starting a second, competing deck.
function mountRecordedClip(host,asset,label){
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
 const shell=el('div'),v=el('video'),bar=el('div'),play=el('button','Play'),replay=el('button','Replay'),full=el('button','Full screen');
 shell.className='clip-shell recorded-clip';bar.className='demo-controls';v.playsInline=true;v.muted=true;v.preload='metadata';v.src=asset.src;if(asset.poster)v.poster=asset.poster;v.setAttribute('aria-label',label);
 const slider=el('input'),time=el('span','0:00 / –:––');
 slider.type='range';slider.className='clip-seek';slider.min='0';slider.max='1';slider.step='any';slider.value='0';slider.disabled=true;slider.setAttribute('aria-label','Seek in '+label);time.className='clip-time';time.setAttribute('aria-hidden','true');
 for(const b of [play,replay,full])b.type='button';bar.append(play,replay,slider,time,full);shell.append(v,bar);host.append(shell);
 let revision=0,dead=false,drag=false,parked=false;
 const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
 function paint(t=v.currentTime){
  const d=v.duration;if(dead||!Number.isFinite(d)||d<=0)return;
  slider.disabled=false;slider.max=String(d);slider.value=String(t);slider.style.setProperty('--played',(100*t/d)+'%');
  time.textContent=clock(t)+' / '+clock(d);slider.setAttribute('aria-valuetext',clock(t)+' of '+clock(d));
 }
 for(const event of ['loadedmetadata','durationchange','timeupdate','seeked'])v.addEventListener(event,()=>{if(!drag)paint()});
 function seek(t){
  if(slider.disabled)return;const d=v.duration;t=Math.min(d,Math.max(0,t));parked=t>=d-.015;
  if(parked){v.pause();play.textContent='Play'}else if(play.textContent==='Play again')play.textContent='Play';
  shell.dispatchEvent(new CustomEvent('v4-clip-seek',{bubbles:true,detail:{paused:play.textContent!=='Pause'}}));
  v.currentTime=t;paint(t);
 }
 slider.onpointerdown=e=>{drag=true;slider.setPointerCapture(e.pointerId);if(!v.paused)v.pause()};
 slider.onlostpointercapture=()=>{if(!drag)return;drag=false;if(!dead&&!parked&&play.textContent==='Pause')start();paint()};
 slider.oninput=()=>seek(Number(slider.value));
 slider.onkeydown=e=>{
  const step=e.shiftKey?5:1,keys={ArrowLeft:-step,ArrowDown:-step,ArrowRight:step,ArrowUp:step,PageUp:5,PageDown:-5,Home:-Infinity,End:Infinity};
  if(Object.hasOwn(keys,e.key)){e.preventDefault();seek(Number(slider.value)+keys[e.key])}
 };
 function start(){
  const run=++revision;if(parked){parked=false;v.currentTime=0}play.textContent='Pause';
  v.play().catch(()=>{if(!dead&&run===revision)play.textContent='Play'});
 }
 play.onclick=()=>{if(play.textContent==='Pause'){revision++;v.pause();play.textContent='Play'}else start()};
 replay.onclick=()=>{v.currentTime=0;start()};
 v.onended=()=>{if(!parked&&!drag)play.textContent='Play again'};
 v.onerror=()=>{play.disabled=replay.disabled=true;const p=el('p','This recording could not be loaded. Choose another clip or reload the page.');p.className='recording-error';shell.prepend(p)};
 return ()=>{dead=true;drag=false;revision++;v.onerror=v.onended=null;v.pause();v.removeAttribute('src');v.load()};
}

 const fresh={"01.1":{"src":"v4-media/01.1-src.mp4","poster":"v4-media/01.1-poster.jpg","build":"4.0.0-beta.74"},"01.2":{"src":"v4-media/01.2-src.mp4","poster":"v4-media/01.2-poster.jpg","build":"4.0.0-beta.74"},"01.3":{"src":"v4-media/01.3-src.mp4","poster":"v4-media/01.3-poster.jpg","build":"4.0.0-beta.74"},"01.4":{"src":"v4-media/01.4-src.mp4","poster":"v4-media/01.4-poster.jpg","build":"4.0.0-beta.74"},"02.1":{"src":"v4-media/02.1-src.mp4","poster":"v4-media/02.1-poster.jpg","build":"4.0.0-beta.74","note":"Wider YouTube results were retrieved on 17 November 2026, not during this recording."},"02.2":{"src":"v4-media/02.2-src.mp4","poster":"v4-media/02.2-poster.jpg","build":"4.0.0-beta.74","note":"Wider YouTube results were retrieved on 17 November 2026, not during this recording."},"02.3":{"src":"v4-media/02.3-src.mp4","poster":"v4-media/02.3-poster.jpg","build":"4.0.0-beta.74","note":"Austria/Economy results were retrieved on 17 November 2026, not during this recording."},"02.4":{"src":"v4-media/02.4-src.mp4","poster":"v4-media/02.4-poster.jpg","build":"4.0.0-beta.74"},"02.5":{"src":"v4-media/02.5-src.mp4","poster":"v4-media/02.5-poster.jpg","build":"4.0.0-beta.74"},"02.6":{"src":"v4-media/02.6-src.mp4","poster":"v4-media/02.6-poster.jpg","build":"4.0.0-beta.74"},"03.1":{"src":"v4-media/03.1-src.mp4","poster":"v4-media/03.1-poster.jpg","build":"4.0.0-beta.74","note":"Click a timestamp to see the chart the speaker is describing."},"03.2":{"src":"v4-media/03.2-src.mp4","poster":"v4-media/03.2-poster.jpg","build":"4.0.0-beta.74","note":"Read the transcript as playback advances."},"03.3":{"src":"v4-media/03.3-src.mp4","poster":"v4-media/03.3-poster.jpg","build":"4.0.0-beta.74","title":"Use the Transcript Reader","description":"Read or edit in Continuous text or Timestamps. Find a passage, adjust the text size, and save your notes in a study copy.","note":"The original transcript stays intact when you save a study copy."},"03.4":{"src":"v4-media/03.4-src.mp4","poster":"v4-media/03.4-poster.jpg","build":"4.0.0-beta.74","note":"Current player; previously retrieved public YouTube comments and replies, not a new query."},"03.5":{"src":"v4-media/03.5-src.mp4","poster":"v4-media/03.5-poster.jpg","build":"4.0.0-beta.74","note":"Screen one video with a transcript-based Quick Brief."},"04.1":{"src":"v4-media/04.1-src.mp4","poster":"v4-media/04.1-poster.jpg","build":"4.0.0-beta.74","description":"See what you give your AI assistant: the same video transcript, with one prompt for a summary and another for a critical reading.","note":"Both ChatGPT drafts are shown before sending."},"04.2":{"src":"v4-media/04.2-src.mp4","poster":"v4-media/04.2-poster.jpg","build":"4.0.0-beta.74","description":"Which Bluetooth earbuds would you buy for $50? Send five reviews straight from Search to the Analysis Desk, then see what ChatGPT recommends and why.","note":"Five public review transcripts. Recommendations and price checks shown are ChatGPT’s answer at the time of recording."},"04.3":{"src":"v4-media/04.3-src.mp4","poster":"v4-media/04.3-poster.jpg","build":"4.0.0-beta.74","title":"Compare several sources 2","description":"How does Vienna keep housing affordable? Follow three reports into the Analysis Desk and see where their explanations agree and differ.","note":"Vienna search results from November 17. The ChatGPT answer was captured earlier using the identical three-source packet."},"05.1":{"src":"v4-media/05.1-src.mp4","poster":"v4-media/05.1-poster.jpg","build":"4.0.0-beta.74","note":"Start in the Analysis Desk, save three Vienna sources as a project, and keep your own takeaway alongside a conclusion copied from ChatGPT."},"05.2":{"src":"v4-media/05.2-src.mp4","poster":"v4-media/05.2-poster.jpg","build":"4.0.0-beta.74","title":"Transcript Library","description":"Open a transcript to read it, or search across transcripts and saved research when you remember the words but not where you found them.","note":"The same search finds the speaker’s words in a transcript and the conclusion saved in the Vienna project."},"05.3":{"src":"v4-media/05.3-src.mp4","poster":"v4-media/05.3-poster.jpg","build":"4.0.0-beta.74","note":"Name a finding and save it with the video it came from. No project is required."},"05.4":{"src":"v4-media/05.4-src.mp4","poster":"v4-media/05.4-poster.jpg","build":"4.0.0-beta.74","description":"Back up your projects and transcripts to an encrypted file on your computer. Connecting Google Drive is optional.","note":"Export an encrypted workspace backup with cached transcripts. Google Drive stays disconnected."}};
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
     const a=fresh[selected.dataset.slot];
     if(!a&&id==='original'){
       if(active!==featured){active.dispose();disposeStudio?.();disposeStudio=null;host.replaceChildren()}
       original.hidden=false;host.hidden=true;active=featured;
     }else if(active?.root.dataset.clipId!==id){
       if(active!==featured)active?.dispose();
       disposeStudio?.();host.replaceChildren();host.hidden=false;original.hidden=true;
       if(a){disposeStudio=mountRecordedClip(host,a,selected.textContent)}else{const clip=STUDIO.clips[id];disposeStudio=studioPlayer(host,clip,clip.variant,false,false)}
       const shell=host.querySelector('.clip-shell');shell.dataset.clipId=id;
       active=transport(shell,false,stage,changed,userAction);
     }
     buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===selected)));note.textContent=selected.dataset.description;ch.querySelector('.edition-note').textContent=a?'Recorded in TubeUnpack '+a.build+(a.note?' · '+a.note:''):'Earlier recording · Some controls have changed.';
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
   stage.addEventListener('v4-clip-seek',e=>{if(e.target===active?.root){explicit=true;needsRestart=false;userPaused=e.detail.paused}});
   function userAction(e){
     if(internal)return;
     explicit=true;
     if(e.currentTarget===active.replay){userPaused=false;needsRestart=false;return}
     userPaused=active.playing();
     if(!userPaused&&needsRestart){e.stopImmediatePropagation();needsRestart=false;click(active.replay)}
   }
   stage.addEventListener('v3-clip-ended',e=>{if(active===featured&&!original.hidden&&original.contains(e.target))ended()});
   const featured=original.querySelector(".demo-controls")?transport(original,true,stage,changed,userAction):null;active=featured;
   if(fresh[buttons[0].dataset.slot])select(0);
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
 const proof=$('.result-proof');proof.addEventListener('toggle',()=>{const frame=proof.querySelector('iframe');if(frame&&proof.open&&!frame.hasAttribute('src'))frame.src=frame.dataset.src});
 const comp=$('.compare');document.addEventListener('click',e=>{if(!comp.contains(e.target))comp.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&comp.open){comp.open=false;comp.querySelector('summary').focus()}});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const el=document.getElementById(a.hash.slice(1));if(el){e.preventDefault();el.scrollIntoView();if(!el.hasAttribute('tabindex'))el.tabIndex=-1;el.focus({preventScroll:true})}});
})();
