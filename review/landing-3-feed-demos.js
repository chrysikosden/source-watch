(()=>{
'use strict';
(() => {
  // Actual 1440p app frames. Points are measured DOM click coordinates, not guessed controls.
  const duration=33600;
  const scenes=[
    {at:0,file:'01-long-form',label:'Browse Latest Videos'},
    {at:1200,file:'02-feed-scroll',label:'Browse Latest Videos'},
    {at:1800,file:'03-feed-more',label:'Browse Latest Videos'},
    {at:2400,file:'04-search-start',label:'Search from the top bar',point:[.5436442057291667,.03888888888888889]},
    {at:3000,file:'05-query-partial',label:'Search for Vienna housing'},
    {at:3400,file:'06-query-complete',label:'Search for Vienna housing',point:[.7704752604166667,.03888888888888889]},
    {at:4300,file:'07-wider-results',label:'Discovery · Results from wider YouTube',point:[.48367513020833336,.2875]},
    {at:6500,file:'08-monitored-only',label:'Narrow to your monitored channels',point:[.48367513020833336,.2875]},
    {at:8000,file:'08b-all-channels',label:'Choose the monitored history',point:[.25536702473958334,.38425925925925924]},
    {at:8600,file:'09-monitored-history',label:'Search the history of monitored channels',point:[.17644856770833334,.41203703703703703]},
    {at:10200,file:'10-wider-again',label:'Bring back the wider results',point:[.27170003255208336,.2875]},
    {at:11700,file:'11-length-filter',label:'Filter the length · Choose Grid',point:[.803466796875,.28703703703703703]},
    {at:13100,file:'12-grid',label:'Compare the sources side by side',point:[.140625,.46944444444444444]},
    {at:14900,file:'13-bloomberg-selected',label:'Bloomberg Originals selected',point:[.48854166666666665,.46944444444444444]},
    {at:16000,file:'14-two-selected',label:'Two perspectives selected',point:[.6625,.46944444444444444]},
    {at:17100,file:'15-three-selected',label:'Three sources selected',point:[.05677083333333333,.3527633101851852]},
    {at:18500,file:'16-selected-videos',label:'Your selected sources, together',point:[.9078125,.6231481481481481]},
    {at:20600,file:'17-name-research',label:'Give the research a name',point:[.5,.60703125]},
    {at:21700,file:'18-create-project',label:'Create one research project',point:[.5796183268229167,.6477719907407408]},
    {at:23700,file:'19-added-confirmation',label:'Three videos added to research',point:[.059895833333333336,.4222077546296296]},
    {at:25300,file:'20-research-library',label:'Open the saved research',point:[.5168619791666667,.4177662037037037]},
    {at:26500,file:'21-project-question',label:'One question · One research project'},
    {at:28500,file:'22-project-sources',label:'Three perspectives · Ready to examine'}
  ];
  const posterTime=scenes.find(scene=>scene.file==='12-grid').at;
  const ease=p=>{p=Math.max(0,Math.min(1,p));return p*p*(3-2*p)};
  function stateAt(time){
    const safe=Math.max(0,Math.min(duration,Number(time)||0));let index=0;
    for(let i=1;i<scenes.length;i++){if(scenes[i].at<=safe)index=i;else break;}
    const scene=scenes[index];
    // One restrained focus on the top-bar search, then a steady full-page view.
    const scale=safe<2400?1:safe<2900?1+.18*ease((safe-2400)/500):safe<4300?1.18:safe<4800?1.18-.18*ease((safe-4300)/500):1;
    const shift=-(scale-1)*.52;
    let pointer=null,pulse=0;
    if(scene.point){
      const clickAt=scenes[index+1].at-180,moveAt=clickAt-520,p=ease((safe-moveAt)/520);
      const prior=[...scenes.slice(0,index)].reverse().find(s=>s.point)?.point||[scene.point[0]-.04,scene.point[1]+.035];
      pointer={x:(prior[0]+(scene.point[0]-prior[0])*p)*scale+shift,y:(prior[1]+(scene.point[1]-prior[1])*p)*scale,opacity:safe<moveAt?0:Math.min(1,(safe-moveAt)/90)};
      pulse=safe>=clickAt?Math.max(0,1-(safe-clickAt)/180):0;
    }
    return {index,scene,time:safe,scale,shift,pointer,pulse};
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={duration,scenes,stateAt};
  if(typeof document==='undefined')return;
  const root=document.getElementById('discovery-demo');if(!root)return;
  const image=root.querySelector('.demo-image'),wrap=root.querySelector('.demo-image-wrap'),pointer=root.querySelector('.demo-pointer'),ring=root.querySelector('.demo-click');
  const label=root.querySelector('[data-discovery-label]'),progress=root.querySelector('.demo-progress span'),toggle=root.querySelector('.demo-toggle'),replay=root.querySelector('.demo-replay');
  const status=root.querySelector('.discovery-live'),error=root.querySelector('.discovery-load-error'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed=0,ready=false,loading=null,userPaused=motion.matches,poster=motion.matches,completed=false,visible=false,active=true,raf=0,last=null,current='',failed=false;
  const images=[],asset=file=>'discovery1440/'+file+'.jpg';
  root.querySelector('.demo-controls').hidden=false;
  function render(time){
    const state=stateAt(time);
    if(current!==state.scene.file){current=state.scene.file;image.src=asset(current);label.textContent=state.scene.label;root.dataset.scene=current;}
    wrap.style.transform=`translateX(${state.shift*100}%) scale(${state.scale})`;
    progress.style.width=(time/duration*100)+'%';
    pointer.hidden=!state.pointer||state.pointer.opacity<=0;
    if(state.pointer){pointer.style.left=(state.pointer.x*100)+'%';pointer.style.top=(state.pointer.y*100)+'%';pointer.style.opacity=String(state.pointer.opacity);}
    ring.hidden=state.pulse<=0;
    if(state.pulse){ring.style.left=(state.scene.point[0]*state.scale+state.shift)*100+'%';ring.style.top=state.scene.point[1]*state.scale*100+'%';ring.style.opacity=String(state.pulse*.75);ring.style.transform='translate(-50%,-50%) scale('+(1+(1-state.pulse)*.3)+')';}
  }
  function update(){
    const playing=ready&&!userPaused&&!completed&&!poster;
    toggle.textContent=failed?'Play / retry':!ready?'Preparing…':completed?'Play again':playing?'Pause':'Play';
    toggle.disabled=!ready&&!failed;replay.disabled=!ready;
    toggle.setAttribute('aria-label',playing?'Pause discovery demonstration':'Play discovery demonstration');
    root.dataset.playback=completed?'complete':playing?(raf?'playing':'waiting-visible'):'paused';
  }
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=null;}
  const canRun=()=>ready&&!userPaused&&!completed&&!poster&&visible&&active&&!document.hidden;
  function start(){if(canRun()&&!raf){last=null;raf=requestAnimationFrame(tick);}update();}
  function tick(now){
    if(!canRun()){stop();update();return;}
    if(last!==null)elapsed=Math.min(duration,elapsed+Math.max(0,now-last));last=now;render(elapsed);
    if(elapsed>=duration){completed=true;stop();update();status.textContent='Three sources are saved in one research project. Choose Replay to watch the route again.';return;}
    raf=requestAnimationFrame(tick);
  }
  async function preload(){
    if(ready)return true;if(loading)return loading;failed=false;error.hidden=true;update();
    loading=Promise.all(scenes.map(scene=>new Promise((resolve,reject)=>{const frame=new Image();images.push(frame);frame.onload=resolve;frame.onerror=()=>reject(Error('Capture unavailable'));frame.src=asset(scene.file);})))
      .then(()=>{ready=true;if(!poster)render(elapsed);start();return true;})
      .catch(()=>{failed=true;userPaused=true;stop();error.hidden=false;update();return false;}).finally(()=>{loading=null;});return loading;
  }
  async function restart(){stop();elapsed=0;completed=false;poster=false;userPaused=false;if(await preload()){render(0);start();}}
  toggle.addEventListener('click',async()=>{if(!ready||completed||poster){await restart();return;}userPaused=!userPaused;if(userPaused){stop();status.textContent='Discovery demonstration paused.';}else start();update();});
  replay.addEventListener('click',()=>void restart());
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();update();}else start();});
  window.addEventListener('pagehide',()=>{active=false;stop();update();});window.addEventListener('pageshow',()=>{active=true;start();});
  motion.addEventListener('change',e=>{if(e.matches){userPaused=true;poster=true;stop();render(posterTime);progress.style.width='0%';update();}});
  if('IntersectionObserver' in window){
    const near=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){void preload();near.disconnect();}},{rootMargin:'600px 0px'});near.observe(root);
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){void preload();start();}else{stop();update();}},{threshold:.15}).observe(root);
  }else{visible=true;void preload();}
  render(poster?posterTime:0);if(poster)progress.style.width='0%';update();
})();

})();
(()=>{
'use strict';
// Real 2560px-wide captures. Camera coordinates are normalized to each source image.
const organizeScenes=[
 [0,'01-my-channels','My Channels','Organize your subscriptions','Start with the channels you already know.'],
 [850,'02-raoul-typing','My Channels','Find a channel','Search your monitored subscriptions.'],
 [1200,'03-raoul-search','My Channels','Raoul Pal The Journey Man','Find the match. Choose Finance.'],
 [2450,'04-raoul-finance','My Channels','Raoul Pal The Journey Man','Finance added.',.16465,.38963],
 [3250,'05-patrick-search','My Channels','Patrick Boyle','The same simple choice for your next channel.'],
 [4200,'06-patrick-finance','My Channels','Patrick Boyle','Finance added.',.16465,.38963],
 [4950,'07-money-matches','My Channels','Search “money”','Three matches. Find Money & Macro.'],
 [6650,'08-money-finance','My Channels','Money & Macro','Finance added.',.16465,.38963],
 [8100,'18-longform-mixed','Latest Videos','Open Latest Videos','Now bring their latest videos together.'],
 [10350,'19-category-mixed','Latest Videos','Choose a category','All your categories, including Finance.'],
 [11820,'14-finance-selected','Latest Videos · Finance','Choose Finance','All Finance channels. One feed.'],
 [12800,'16-finance-loaded','Latest Videos · Finance','Finance videos loaded','Videos from your Finance channels, together.'],
 [14800,'17-finance-scroll','Latest Videos · Finance','Browse the Finance feed','Scroll through more videos from your Finance channels.']
];
// Exactly two restrained zooms: first channel assignment, then the Finance filter.
// All intervening searches and navigation stay in a locked 16:9 full-page view.
const organizeCamera=[
 [0,1,.5,.5],[600,1,.5,.5],[1350,1.45,.41,.32],
 [2700,1.45,.41,.32],[3250,1,.5,.5],
 [9600,1,.5,.5],[10400,1.45,.35,.25],[12000,1.45,.35,.25],
 [12800,1,.5,.5],[21000,1,.5,.5]
];
// Cursor visits actual capture coordinates; it travels before each click, then settles.
const organizeActions=[[300,0.0899218738079071,0.9358940972222224],[750,0.482421875,0.05805555714501275],[2450,0.24698243141174317,0.6404166751437717],[3250,0.482421875,0.05805555714501275],[4200,0.24698243141174317,0.6404166751437717],[4950,0.482421875,0.05805555714501275],[6650,0.24698243141174317,0.6404166751437717],[8040,0.0852343738079071,0.22256077660454643],[10350,0.27730712890625,0.2980555640326606],[11700,0.2917944371700287,0.4154861026340061]];
function organizePointer(time){
 let previous=[0,.115,.65];
 for(const next of organizeActions){
  if(time<next[0]){
   const start=Math.max(previous[0],next[0]-450);
   const p=Math.max(0,Math.min(1,(time-start)/(next[0]-start))),e=p*p*(3-2*p);
   return {x:previous[1]+(next[1]-previous[1])*e,y:previous[2]+(next[2]-previous[2])*e,click:previous[0],opacity:Math.min(1,time/200)};
  }
  previous=next;
 }
 return {x:previous[1],y:previous[2],click:previous[0],opacity:Math.max(0,1-(time-12200)/200)};
}
function organizeState(time){
 time=Math.max(0,Math.min(time,20999));
 const scene=organizeScenes.findLast(s=>s[0]<=time);
 const k=organizeCamera.findLastIndex(k=>k[0]<=time),a=organizeCamera[k],b=organizeCamera[k+1]||a;
 const p=a===b?0:Math.min(1,(time-a[0])/(b[0]-a[0])),e=p*p*(3-2*p);
 const pScroll=Math.max(0,Math.min(1,(time-14800)/3600));
 const scrollY=3000*pScroll*pScroll*(3-2*pScroll);
 return {scene,scrollY,camera:a.slice(1).map((v,i)=>v+(b[i+1]-v)*e),time};
}
if(typeof module!=='undefined')module.exports={organizeScenes,organizeCamera,organizeState,organizeActions,organizePointer};
if(typeof document!=='undefined'){
 const menu=document.querySelector('.version-switcher');
 document.addEventListener('click',e=>{if(menu&&!menu.contains(e.target))menu.open=false;});
 if(menu)menu.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus();}});
 (()=>{
 const root=document.querySelector('.organize-demo');if(!root)return;
 const picture=root.querySelector('.demo-image'),wrap=root.querySelector('.demo-image-wrap');
 const pointer=root.querySelector('.demo-pointer'),pulse=root.querySelector('.demo-click');
 const step=root.querySelector('.demo-step'),progress=root.querySelector('.demo-progress span');
 const toggle=root.querySelector('.demo-toggle'),replay=root.querySelector('.demo-replay');
 const durations=root.querySelectorAll('[data-duration]'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let duration=15000,elapsed=0,previous=null,raf=0,current='',visible=false,ready=false,loading=false,paused=motion.matches;
 function render(time){
  const {scene:s,scrollY,camera:[scale,cx,cy]}=organizeState(time);
  const yFactor=1; // All displayed captures and the viewport share 16:9 geometry.
  const tx=scale>1?Math.max(1-scale,Math.min(0,.5-scale*cx)):(1-scale)/2;
  const ty=scale*yFactor>1?Math.max(1-scale*yFactor,Math.min(0,.5-scale*cy*yFactor)):(1-scale*yFactor)/2;
  if(current!==s[1]){
   current=s[1];picture.src='organize1440/'+s[1]+'.jpg';picture.height=s[1]==='17-finance-scroll'?4600:1440;
   step.textContent=s[2];
  }
  wrap.style.transform=`translate(${tx*100}%,${(ty-scrollY/1440)*100}%) scale(${scale})`;
  const cursor=organizePointer(time),age=time-cursor.click;
  pointer.hidden=cursor.opacity<=0;pointer.style.opacity=String(cursor.opacity);
  pointer.style.left=(tx+scale*cursor.x)*100+'%';pointer.style.top=(ty+scale*cursor.y)*100+'%';
  const action=organizeActions.find(a=>a[0]===cursor.click);
  pulse.hidden=!action||age>240;
  if(action){pulse.style.left=(tx+scale*action[1])*100+'%';pulse.style.top=(ty+scale*action[2])*100+'%';}
  pulse.style.opacity=String(Math.max(0,.7*(1-age/240)));
  pulse.style.transform=`translate(-50%,-50%) scale(${.65+Math.min(age/240,1)*.65})`;
  progress.style.width=(time/210)+'%';
 }
 function label(){toggle.textContent=paused?'Play':'Pause';toggle.setAttribute('aria-label',(paused?'Play':'Pause')+' organization animation');}
 function stop(){cancelAnimationFrame(raf);raf=0;previous=null;}
 function tick(now){
  if(!ready||paused||!visible||document.hidden){stop();return;}
  if(previous!==null)elapsed=(elapsed+(now-previous)*21000/duration)%21000;
  previous=now;render(elapsed);raf=requestAnimationFrame(tick);
 }
 function start(){if(ready&&!paused&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);}
 toggle.addEventListener('click',()=>{paused=!paused;label();paused?stop():start();});
 replay.addEventListener('click',()=>{elapsed=0;previous=null;paused=false;render(0);label();start();});
 durations.forEach(button=>button.addEventListener('click',()=>{
  duration=Number(button.dataset.duration);elapsed=0;previous=null;render(0);
  durations.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));start();
 }));
 motion.addEventListener('change',()=>{paused=motion.matches;label();if(paused){stop();elapsed=20999;render(elapsed);}else start();});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 async function load(){
  if(loading)return;loading=true;
  try{
   await Promise.all(organizeScenes.map(s=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src='organize1440/'+s[1]+'.jpg';})));
   ready=true;root.querySelector('.demo-controls').hidden=false;label();render(paused?20999:0);start();
  }catch{step.textContent='Latest Videos · Finance';root.dataset.error='capture-load';}
 }
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){load();start();}else stop();},{threshold:.2}).observe(root);
 })();
}

})();