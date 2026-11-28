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
  let elapsed=0,ready=false,loading=null,userPaused=true,poster=true,completed=false,visible=false,active=true,raf=0,last=null,current='',failed=false;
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
    if(elapsed>=duration){completed=true;stop();update();root.dispatchEvent(new Event('v3-clip-ended',{bubbles:true}));return;}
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
 let duration=15000,elapsed=0,previous=null,raf=0,current='',visible=false,ready=false,loading=false,paused=true;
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
  if(previous!==null){elapsed=Math.min(21000,elapsed+(now-previous)*21000/duration);if(elapsed>=21000){render(21000-.01);progress.style.width='100%';paused=true;stop();label();root.dispatchEvent(new Event('v3-clip-ended',{bubbles:true}));return;}}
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
(()=>{
'use strict';
// Actual 2560x1440 app captures; source video 9S7wwmJtuac, Money & Macro.
// The embedded video was muted and timestamp seeking verified in the real UI.
const watchScenes = [[0,'00-feed'],[800,'02-player'],[1800,'02-playback'],[2900,'03-transcript'],[5400,'04-transcript-scroll'],[6600,'05-seek-chart']];
const watchActions = [[730,0.2442285299301147,0.5474739498562283],[1720,0.335,0.535],[2820,0.7422265633940697,0.317569457160102],[6500,0.6793627932667732,0.6160416920979818]];
const watchCamera = [[0,1,.5,.5],[5200,1,.5,.5],[5800,1.35,.63,.50],
 [7000,1.35,.63,.50],[7700,1,.5,.5],[10000,1,.5,.5]];
function watchState(time){
 time=Math.max(0,Math.min(9999,time));
 const scene=watchScenes.findLast(s=>s[0]<=time);
 const i=watchCamera.findLastIndex(k=>k[0]<=time),a=watchCamera[i],b=watchCamera[i+1]||a;
 const p=a===b?0:(time-a[0])/(b[0]-a[0]),e=p*p*(3-2*p);
 const camera=a.slice(1).map((v,i)=>v+(b[i+1]-v)*e);
 let prior=[0,.14,.64],cursor;
 for(const next of watchActions){
  if(time<next[0]){
   // Travel directly to Play and Transcript; settle on the timestamp before seeking.
   const end=next[0]===6500?6100:next[0];
   const start=Math.max(prior[0],next[0]===6500?5000:end-350),p=Math.max(0,Math.min(1,(time-start)/(end-start))),e=p*p*(3-2*p);
   cursor={x:prior[1]+(next[1]-prior[1])*e,y:prior[2]+(next[2]-prior[2])*e,click:prior[0]};break;
  }prior=next;
 }
 cursor ||= {x:prior[1],y:prior[2],click:prior[0]};
 cursor.opacity=Math.max(0,Math.min(1,time/150,(6800-time)/200));
 return {scene,camera,cursor,time};
}
if(typeof module!=='undefined')module.exports={watchScenes,watchActions,watchCamera,watchState};
if(typeof document!=='undefined')(()=>{
 const root=document.querySelector('.watch-demo');if(!root)return;
 const picture=root.querySelector('.demo-image'),wrap=root.querySelector('.demo-image-wrap');
 const pointer=root.querySelector('.demo-pointer'),pulse=root.querySelector('.demo-click');
 const toggle=root.querySelector('.demo-toggle'),replay=root.querySelector('.demo-replay');
 const progress=root.querySelector('.demo-progress span'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let elapsed=0,previous=null,raf=0,current='',visible=false,ready=false,loading=false,paused=true;
 function render(time){
  const {scene,camera:[scale,cx,cy],cursor}=watchState(time);
  if(current!==scene[1]){current=scene[1];picture.src='watch1440/'+current+'.jpg';}
  const tx=Math.max(1-scale,Math.min(0,.5-scale*cx)),ty=Math.max(1-scale,Math.min(0,.5-scale*cy));
  wrap.style.transform=`translate(${tx*100}%,${ty*100}%) scale(${scale})`;
  pointer.hidden=cursor.opacity<=0;pointer.style.opacity=String(cursor.opacity);
  pointer.style.left=(tx+scale*cursor.x)*100+'%';pointer.style.top=(ty+scale*cursor.y)*100+'%';
  const action=watchActions.find(a=>a[0]===cursor.click),age=time-cursor.click;
  pulse.hidden=!action||age>180;
  if(action){pulse.style.left=(tx+scale*action[1])*100+'%';pulse.style.top=(ty+scale*action[2])*100+'%';}
  pulse.style.opacity=String(Math.max(0,.7*(1-age/180)));
  pulse.style.transform=`translate(-50%,-50%) scale(${.65+Math.min(age/180,1)*.65})`;
  progress.style.width=time/100+'%';
 }
 function label(){toggle.textContent=paused?'Play':'Pause';toggle.setAttribute('aria-label',(paused?'Play':'Pause')+' player and transcript animation');}
 function stop(){cancelAnimationFrame(raf);raf=0;previous=null;}
 function start(){if(ready&&!paused&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);}
 function tick(now){
  if(!ready||paused||!visible||document.hidden){stop();return;}
  if(previous!==null){elapsed=Math.min(10000,elapsed+now-previous);if(elapsed>=10000){render(10000-.01);progress.style.width='100%';paused=true;stop();label();root.dispatchEvent(new Event('v3-clip-ended',{bubbles:true}));return;}}
  previous=now;render(elapsed);raf=requestAnimationFrame(tick);
 }
 toggle.addEventListener('click',()=>{paused=!paused;label();paused?stop():start();});
 replay.addEventListener('click',()=>{elapsed=0;previous=null;paused=false;render(0);label();start();});
 motion.addEventListener('change',()=>{paused=motion.matches;label();if(paused){stop();elapsed=9999;render(elapsed);}else start();});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 async function load(){
  if(loading)return;loading=true;
  try{
   await Promise.all(watchScenes.map(s=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src='watch1440/'+s[1]+'.jpg';})));
   ready=true;root.querySelector('.demo-controls').hidden=false;label();render(paused?9999:0);start();
  }catch{root.dataset.error='capture-load';}
 }
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){load();start();}else stop();},{threshold:.2}).observe(root);
})();

})();
(()=>{
'use strict';
// Genuine app/ChatGPT captured states. Generation waiting time is shortened.
const analysisScenes=[[0,'10-feed'],[600,'11-selected'],[1600,'13-desk'],
 [3300,'14-copied'],[4300,'18-chatgpt'],[5100,'15-pasted'],
 [7200,'17-response']];
const analysisActions=[[520,0.15792969465255738,0.47881944444444446],[1450,0.4127148389816284,0.39750001695421006],[3180,0.5213720887899399,0.42236111958821615],[4150,0.5954321295022964,0.42236111958821615],[4950,0.51,0.51],[5800,0.649,0.587]];
function analysisState(time){
 time=Math.max(0,Math.min(9999,time));
 const scene=analysisScenes.findLast(s=>s[0]<=time);
 let scale=1,cx=.5,cy=.5;
 const smooth=p=>{p=Math.max(0,Math.min(1,p));return p*p*(3-2*p)};
 if(time<4300){const z=smooth((time-2150)/600);scale=1+.8*z;cx=.5;cy=.5-.12*z;}
 else{scale=2.6;cx=.51;cy=time<7200?.51:.43;}
 let prior=[0,.10,.55],cursor;
 for(const next of analysisActions){
  if(time<next[0]){const p=smooth((time-(next[0]-400))/400);cursor={x:prior[1]+(next[1]-prior[1])*p,y:prior[2]+(next[2]-prior[2])*p,click:prior[0]};break;}prior=next;
 }
 cursor||={x:prior[1],y:prior[2],click:prior[0]};
 if(time>=4300&&time<4950){const p=smooth((time-4500)/450);cursor.x=.40+(.505-.40)*p;cursor.y=.42+(.51-.42)*p;}
 cursor.opacity=Math.max(0,Math.min(1,time/150,(6200-time)/200));
 return{scene,camera:[scale,cx,cy],cursor,time};
}
// Alternate route starts at the expanded, muted player from section 02.
// Transcript-only material is pasted, not submitted; the first route's answer
// is never presented as the result of this different input.
const playerScenes=[[0,'20-player'],[900,'21-player'],[2200,'22-player-copied'],[3600,'23-player-chatgpt'],[4500,'24-player-pasted']];
const playerActions=[[2100,0.4477343946695328,0.91187498304579],[3450,0.8371509164571762,0.91187498304579],[4350,0.51,0.51]];
const analysisDuration=18500,playerOffset=10500;
function playerAnalysisState(time){
 time=Math.max(0,Math.min(7999,time));
 const smooth=p=>{p=Math.max(0,Math.min(1,p));return p*p*(3-2*p)};
 const z=smooth((time-600)/650);
 const camera=time<3600?[1+.4*z,.5+.1*z,.5+.30*z]:[2.6,.51,.51];
 let prior=[0,.30,.62],cursor;
 for(const next of playerActions){
  if(time<next[0]){const p=smooth((time-(next[0]-450))/450);cursor={x:prior[1]+(next[1]-prior[1])*p,y:prior[2]+(next[2]-prior[2])*p,click:prior[0]};break;}prior=next;
 }
 cursor||={x:prior[1],y:prior[2],click:prior[0]};
 if(time>=3600&&time<4350){const p=smooth((time-3750)/600);cursor.x=.40+.105*p;cursor.y=.42+.09*p;}
 cursor.opacity=Math.max(0,Math.min(1,time/180,(5000-time)/250));
 return{scene:playerScenes.findLast(s=>s[0]<=time),camera,cursor,time};
}
function analysisPlaylistState(time){
 time=Math.max(0,Math.min(analysisDuration-1,time));
 if(time<10000)return{...analysisState(time),route:'desk',actions:analysisActions,blend:1};
 const state=playerAnalysisState(Math.max(0,time-playerOffset));
 return{...state,route:'player',actions:playerActions,blend:Math.min(1,(time-10000)/500)};
}
if(typeof module!=='undefined')module.exports={analysisScenes,analysisActions,analysisState,playerScenes,playerActions,playerAnalysisState,analysisPlaylistState,analysisDuration};
if(typeof document!=='undefined')(()=>{
 const root=document.querySelector('.analysis-demo');if(!root)return;
 const picture=root.querySelector('.demo-image'),wrap=root.querySelector('.demo-image-wrap'),pointer=root.querySelector('.demo-pointer'),pulse=root.querySelector('.demo-click');
 const ghost=wrap.cloneNode(true);ghost.classList.add('demo-transition');ghost.setAttribute('aria-hidden','true');ghost.hidden=true;wrap.before(ghost);
 const ghostPicture=ghost.querySelector('img'),badge=root.querySelector('.demo-badge');
 const toggle=root.querySelector('.demo-toggle'),replay=root.querySelector('.demo-replay'),progress=root.querySelector('.demo-progress span'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let elapsed=0,previous=null,raf=0,current='',visible=false,ready=false,loading=false,paused=true;
 function render(time){
  const{scene,camera:[scale,cx,cy],cursor,route,actions,blend,time:localTime}=analysisPlaylistState(time);
  badge.textContent=route==='desk'?'ANALYSIS DESK → CHATGPT':'VIDEO PLAYER → CHATGPT';
  ghost.hidden=blend>=1;wrap.style.opacity=String(blend);
  if(blend<1){ghostPicture.src='analysis1440/17-response.jpg';ghost.style.transform='translate(-82.6%, -61.8%) scale(2.6)';ghost.style.opacity=String(1-blend);}
  if(current!==scene[1]){current=scene[1];picture.src='analysis1440/'+current+'.jpg';}
  const tx=Math.max(1-scale,Math.min(0,.5-scale*cx)),ty=Math.max(1-scale,Math.min(0,.5-scale*cy));
  wrap.style.transform=`translate(${tx*100}%,${ty*100}%) scale(${scale})`;
  pointer.hidden=cursor.opacity<=0;pointer.style.opacity=String(cursor.opacity);pointer.style.left=(tx+scale*cursor.x)*100+'%';pointer.style.top=(ty+scale*cursor.y)*100+'%';
  const action=actions.find(a=>a[0]===cursor.click),age=localTime-cursor.click;
  pulse.hidden=!action||age>180;
  if(action){pulse.style.left=(tx+scale*action[1])*100+'%';pulse.style.top=(ty+scale*action[2])*100+'%';}
  pulse.style.opacity=String(Math.max(0,.7*(1-age/180)));pulse.style.transform=`translate(-50%,-50%) scale(${.65+Math.min(age/180,1)*.65})`;progress.style.width=time/analysisDuration*100+'%';
 }
 function label(){toggle.textContent=paused?'Play':'Pause';toggle.setAttribute('aria-label',(paused?'Play':'Pause')+' Analysis Desk animation');}
 function stop(){cancelAnimationFrame(raf);raf=0;previous=null;}
 function start(){if(ready&&!paused&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);}
 function tick(now){if(!ready||paused||!visible||document.hidden){stop();return;}if(previous!==null){elapsed=Math.min(analysisDuration,elapsed+now-previous);if(elapsed>=analysisDuration){render(analysisDuration-.01);progress.style.width='100%';paused=true;stop();label();root.dispatchEvent(new Event('v3-clip-ended',{bubbles:true}));return;}}previous=now;render(elapsed);raf=requestAnimationFrame(tick);}
 toggle.addEventListener('click',()=>{paused=!paused;label();paused?stop():start();});
 replay.addEventListener('click',()=>{elapsed=0;previous=null;paused=false;render(0);label();start();});
 motion.addEventListener('change',()=>{paused=motion.matches;label();if(paused){stop();elapsed=9999;render(elapsed);}else start();});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 async function load(){if(loading)return;loading=true;try{await Promise.all([...analysisScenes,...playerScenes].map(s=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src='analysis1440/'+s[1]+'.jpg';})));ready=true;root.querySelector('.demo-controls').hidden=false;label();render(paused?9999:0);start();}catch{root.dataset.error='capture-load';}}
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){load();start();}else stop();},{threshold:.2}).observe(root);
})();

})();
(()=>{
'use strict';
// Genuine 2560x1440 application states from an isolated local filming profile.
// Text entry and navigation pauses are shortened; no generated app screens.
const keepDuration=44000;
const keepScenes=[[0,"01-one-video"],[3200,"02-search-query"],[6400,"03-search-results"],[8800,"04-bloomberg-selected"],[10000,"04b-euronews-choice"],[12300,"05-two-selected"],[13500,"05b-return-to-research"],[15100,"06-open-research"],[16800,"07-add-selected"],[19000,"08-three-videos-added"],[20200,"09-three-sources"],[23300,"10-ai-finding"],[26700,"11-own-note"],[29200,"12-saved"],[31000,"13-leave"],[33300,"14-return-library"],[35300,"15-restored-notes"],[39300,"16-restored-videos"]];
const keepActions=[[2900,0.06363107033146238,0.24308621110587283],[3550,0.28299029600273057,0.29310344827586204],[6100,0.18328641428530795,0.5000689907731681],[8500,0.4363033894659246,0.6565172497979526],[12000,0.4363033894659246,0.5001034651131465],[14800,0.06712621596253034,0.46901724979795256],[16500,0.561747572815534,0.30586206896551726],[18700,0.4114514574958283,0.2577241463496767],[23500,0.561747572815534,0.5464569249646417],[28900,0.17397815593238017,0.7742413961476293],[30700,0.06363107033146238,0.16446552145070042],[33000,0.06712621596253034,0.46901724979795256],[35000,0.561747572815534,0.30586206896551726]];
const keepCamera=[[0,1,0.5,0.5],[3300,1,0.5,0.5],[4050,1.25,0.4,0.4],[6000,1.25,0.4,0.4],[6700,1,0.5,0.5],[23300,1,0.5,0.5],[24100,1.3,0.53,0.56],[28500,1.3,0.53,0.56],[29100,1,0.5,0.5],[44000,1,0.5,0.5]];
function keepState(time){
 time=Math.max(0,Math.min(keepDuration-1,time));
 const scene=keepScenes.findLast(s=>s[0]<=time);
 const i=keepCamera.findLastIndex(k=>k[0]<=time),a=keepCamera[i],b=keepCamera[i+1]||a;
 const p=a===b?0:(time-a[0])/(b[0]-a[0]),e=p*p*(3-2*p);
 const camera=a.slice(1).map((v,i)=>v+(b[i+1]-v)*e);
 let prior=[0,.58,.26],cursor;
 for(const next of keepActions){
  if(time<next[0]){
   const start=Math.max(prior[0],next[0]-420),p=Math.max(0,Math.min(1,(time-start)/(next[0]-start))),e=p*p*(3-2*p);
   cursor={x:prior[1]+(next[1]-prior[1])*e,y:prior[2]+(next[2]-prior[2])*e,click:prior[0]};break;
  }prior=next;
 }
 cursor ||= {x:prior[1],y:prior[2],click:prior[0]};
 cursor.opacity=keepActions.some(a=>time>=a[0]-650&&time<=a[0]+450)?1:0;
 return {scene,camera,cursor,time};
}
if(typeof module!=='undefined')module.exports={keepDuration,keepScenes,keepActions,keepCamera,keepState};
if(typeof document!=='undefined')(()=>{
 const root=document.querySelector('.keep-demo');if(!root)return;
 const picture=root.querySelector('.demo-image'),wrap=root.querySelector('.demo-image-wrap');
 const pointer=root.querySelector('.demo-pointer'),pulse=root.querySelector('.demo-click');
 const toggle=root.querySelector('.demo-toggle'),replay=root.querySelector('.demo-replay');
 const progress=root.querySelector('.demo-progress span'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let elapsed=0,previous=null,raf=0,current='',visible=false,ready=false,loading=false,paused=true;
 function render(time){
  const {scene,camera:[scale,cx,cy],cursor}=keepState(time);
  const phase=time<3200?'ONE QUESTION · ONE STARTING VIDEO':time<15100?'FIND MORE · WIDER YOUTUBE':time<23300?'THREE VIDEOS · ONE RESEARCH WORKSPACE':time<31000?'KEEP AI FINDINGS · ADD YOUR NOTES':'LEAVE · RETURN · CONTINUE YOUR RESEARCH';
  root.querySelector('.demo-badge').textContent=phase;
  if(current!==scene[1]){current=scene[1];picture.src='keepresearch1440/'+current+'.jpg';}
  const tx=Math.max(1-scale,Math.min(0,.5-scale*cx)),ty=Math.max(1-scale,Math.min(0,.5-scale*cy));
  wrap.style.transform=`translate(${tx*100}%,${ty*100}%) scale(${scale})`;
  pointer.hidden=cursor.opacity<=0;pointer.style.opacity=String(cursor.opacity);
  pointer.style.left=(tx+scale*cursor.x)*100+'%';pointer.style.top=(ty+scale*cursor.y)*100+'%';
  const action=keepActions.find(a=>a[0]===cursor.click),age=time-cursor.click;
  pulse.hidden=!action||age>180;
  if(action){pulse.style.left=(tx+scale*action[1])*100+'%';pulse.style.top=(ty+scale*action[2])*100+'%';}
  pulse.style.opacity=String(Math.max(0,.7*(1-age/180)));
  pulse.style.transform=`translate(-50%,-50%) scale(${.65+Math.min(age/180,1)*.65})`;
  progress.style.width=time/keepDuration*100+'%';
 }
 function label(){toggle.textContent=paused?'Play':'Pause';toggle.setAttribute('aria-label',(paused?'Play':'Pause')+' saved research animation');}
 function stop(){cancelAnimationFrame(raf);raf=0;previous=null;}
 function start(){if(ready&&!paused&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);}
 function tick(now){
  if(!ready||paused||!visible||document.hidden){stop();return;}
  if(previous!==null){elapsed=Math.min(keepDuration,elapsed+now-previous);if(elapsed>=keepDuration){render(keepDuration-.01);progress.style.width='100%';paused=true;stop();label();root.dispatchEvent(new Event('v3-clip-ended',{bubbles:true}));return;}}
  previous=now;render(elapsed);raf=requestAnimationFrame(tick);
 }
 toggle.addEventListener('click',()=>{paused=!paused;label();paused?stop():start();});
 replay.addEventListener('click',()=>{elapsed=0;previous=null;paused=false;render(0);label();start();});
 motion.addEventListener('change',()=>{paused=motion.matches;label();if(paused){stop();elapsed=keepDuration-1;render(elapsed);}else start();});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 async function load(){
  if(loading)return;loading=true;
  try{
   await Promise.all(keepScenes.map(s=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src='keepresearch1440/'+s[1]+'.jpg';})));
   ready=true;root.querySelector('.demo-controls').hidden=false;label();render(paused?keepDuration-1:0);start();
  }catch{root.dataset.error='capture-load';}
 }
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){load();start();}else stop();},{threshold:.2}).observe(root);
})();

})();