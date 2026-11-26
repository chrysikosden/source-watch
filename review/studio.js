'use strict';
const destination=new URLSearchParams(location.search).get('section');
if(['workflow','guides','download'].includes(destination)){window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{document.getElementById(destination)?.scrollIntoView({behavior:'instant'});history.replaceState(null,'',location.pathname);}));}
for(const f of document.querySelectorAll('.film-card')){
 const v=f.querySelector('video'),cover=f.querySelector('.film-cover'),track=document.createElement('track');track.kind='captions';track.label='English';track.srclang='en';const url=URL.createObjectURL(new Blob([STUDIO.captions],{type:'text/vtt'}));track.src=url;v.append(track);
 const play=()=>{cover.hidden=true;v.play().catch(()=>{if(!v.currentTime)cover.hidden=false;});};
 cover.onclick=play;v.addEventListener('play',()=>{cover.hidden=true});v.addEventListener('ended',()=>{cover.hidden=false;});
 for(const b of f.querySelectorAll('[data-time],[data-cue]'))b.onclick=()=>{v.currentTime=Number(b.dataset.time??b.dataset.cue);f.querySelector('details').open=false;play();};
 window.addEventListener('pagehide',e=>{if(!e.persisted)URL.revokeObjectURL(url);});
}
for(const deck of document.querySelectorAll('.studio-deck')){
 const select=deck.querySelector('select'),host=deck.querySelector('.machine');let dispose;
 function open(id,auto){dispose?.();host.replaceChildren();const c=STUDIO.clips[id];dispose=studioPlayer(host,c,c.variant,auto,false);}
 // Load only when a reader approaches the chapter. No simultaneous offscreen loops.
 const observer=new IntersectionObserver(e=>{if(e.some(i=>i.isIntersecting)){observer.disconnect();if(!dispose)open(select.value,true);}},{rootMargin:'160px'});observer.observe(deck);
 select.onchange=()=>open(select.value,true);
}
