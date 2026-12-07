
document.addEventListener("DOMContentLoaded",()=>{
 const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".main-nav");
 if(toggle&&nav) toggle.addEventListener("click",()=>nav.classList.toggle("open"));

 // Ambient particle background
 for(let i=0;i<34;i++){
   const p=document.createElement("i");p.className="particle";
   p.style.left=Math.random()*100+"%";p.style.top=Math.random()*100+"%";
   p.style.animationDelay=(-Math.random()*12)+"s";
   p.style.animationDuration=(8+Math.random()*10)+"s";
   document.body.appendChild(p);
 }

 // Cursor-follow spotlight and subtle sparkle trail
 let lastSpark=0;
 document.addEventListener("pointermove",e=>{
   document.body.style.setProperty("--pointer-x",e.clientX+"px");
   document.body.style.setProperty("--pointer-y",e.clientY+"px");
   const now=Date.now();
   if(now-lastSpark>75 && e.pointerType!=="touch"){
     lastSpark=now;
     const spark=document.createElement("span");
     spark.className="cursor-spark";
     spark.style.left=e.clientX+"px";spark.style.top=e.clientY+"px";
     document.body.appendChild(spark);
     setTimeout(()=>spark.remove(),600);
   }
 });

 // Audible UI sounds. Audio is created only after a real user gesture,
 // which is required by modern browser autoplay policies.
 let audioContext=null, soundEnabled=true;
 function getAudio(){
   const AudioCtx=window.AudioContext||window.webkitAudioContext;
   if(!AudioCtx)return null;
   audioContext=audioContext||new AudioCtx();
   if(audioContext.state==="suspended") audioContext.resume();
   return audioContext;
 }
 function tone(freq,start,duration,volume,type="sine"){
   const ctx=getAudio();if(!ctx||!soundEnabled)return;
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type=type;
   osc.frequency.setValueAtTime(freq,ctx.currentTime+start);
   gain.gain.setValueAtTime(0.0001,ctx.currentTime+start);
   gain.gain.exponentialRampToValueAtTime(volume,ctx.currentTime+start+0.012);
   gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+start+duration);
   osc.connect(gain);gain.connect(ctx.destination);
   osc.start(ctx.currentTime+start);osc.stop(ctx.currentTime+start+duration+0.02);
 }
 function playClick(){
   if(!soundEnabled)return;
   tone(740,0,0.075,0.10,"triangle");
   tone(520,0.045,0.09,0.075,"sine");
 }
 function playPage(){
   if(!soundEnabled)return;
   tone(520,0,0.10,0.09,"sine");
   tone(780,0.075,0.13,0.09,"triangle");
 }

 // Sound toggle control
 const soundButton=document.createElement("button");
 soundButton.type="button";soundButton.className="sound-toggle";
 soundButton.textContent="♫ SOUND ON";soundButton.setAttribute("aria-pressed","true");
 soundButton.title="Turn interface sounds on or off";
 document.body.appendChild(soundButton);
 soundButton.addEventListener("click",()=>{
   soundEnabled=!soundEnabled;
   soundButton.textContent=soundEnabled?"♫ SOUND ON":"♪ SOUND OFF";
   soundButton.setAttribute("aria-pressed",String(soundEnabled));
   if(soundEnabled)playClick();
 });

 // Play on buttons/cards. For internal page links, briefly allow the sound to
 // finish before navigation. Hash links keep their normal immediate behaviour.
 document.addEventListener("click",e=>{
   const target=e.target.closest("a,button,.card,.quiz-option");
   if(!target||target===soundButton)return;
   if(target.matches("a[href]")){
     const href=target.getAttribute("href");
     const isInternal=href && !href.startsWith("http") && !href.startsWith("mailto:") && !href.startsWith("#");
     if(isInternal && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && e.button===0){
       e.preventDefault();playPage();
       setTimeout(()=>{window.location.href=href},170);
       return;
     }
     if(href && href.startsWith("#")){playClick();return}
   }
   playClick();
 });

 // Local Team Login preview modal; no redirect and no fake authentication.
 const modal=document.createElement("div");
 modal.className="login-modal";
 modal.innerHTML=`<section class="login-dialog" role="dialog" aria-modal="true" aria-labelledby="login-title">
   <button class="login-close" type="button" aria-label="Close">×</button>
   <span class="eyebrow">INTERACTUP MEMBER ACCESS</span>
   <h2 id="login-title">Team Login</h2>
   <p>Sign in with your InteractUp email and password to access your Member Portal or Admin Console.</p>
   <div class="field"><label for="login-email">INTERACTUP EMAIL</label><input id="login-email" type="email" placeholder="Your InteractUp email" autocomplete="username"></div>
   <div class="field"><label for="login-password">PASSWORD</label><input id="login-password" type="password" placeholder="Your password" autocomplete="current-password"></div>
   <button class="btn btn-primary" type="button" id="login-submit">Continue</button>
   <p class="login-note">The original secure login service is not connected to this visual redesign. No credentials are collected or sent.</p>
 </section>`;
 document.body.appendChild(modal);
 const close=()=>modal.classList.remove("open");
 document.querySelectorAll("[data-login]").forEach(btn=>btn.addEventListener("click",()=>{playClick();modal.classList.add("open")}));
 modal.querySelector(".login-close").addEventListener("click",close);
 modal.addEventListener("click",e=>{if(e.target===modal)close()});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
 modal.querySelector("#login-submit").addEventListener("click",()=>{
   modal.querySelector(".login-note").textContent="Login is currently a visual preview only. Connect the authorised InteractUp authentication backend to enable secure member access.";
   playClick();
 });

 document.querySelectorAll("[data-year]").forEach(x=>x.textContent=new Date().getFullYear());
});
