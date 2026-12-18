(function(){"use strict";const p=globalThis.browser?.runtime?.id?globalThis.browser:globalThis.chrome;function Ge(t){return t}const M="data-qnook",C="data-qnook-skin",A="data-qnook-page",N="data-qnook-bar",O="data-qnook-panel",R="data-qnook-fs",V="qnook-shell",Y=1200,K=20,_="qnook/1",b={presence:"none",videoId:null,title:"",author:"",status:"unstarted",time:0,duration:0,bufferedEnd:0,volume:100,muted:!1,rate:1,isAd:!1,isLive:!1,captionsAvailable:!1,captionsOn:!1,miniplayerAvailable:!1},I=[.75,1,1.25,1.5,1.75,2],X=["unstarted","ended","playing","paused","buffering","cued"],Z=["none","ok","broken"],J=/^[A-Za-z0-9_-]{11}$/;function Q(t){return typeof t=="object"&&t!==null&&!Array.isArray(t)}function m(t,e,n){return typeof t=="number"&&Number.isFinite(t)&&t>=e&&t<=n}function y(t){return typeof t=="string"&&J.test(t)}function ee(t){if(!Q(t)||t.ns!==_||t.to!=="isolated"||!Q(t.state))return null;const e=t.state;if(!Z.includes(e.presence)||!X.includes(e.status)||e.videoId!==null&&!y(e.videoId)||typeof e.title!="string"||typeof e.author!="string")return null;const n=3600*24*7;if(!m(e.time,0,n)||!m(e.duration,0,n)||!m(e.bufferedEnd,0,n)||!m(e.volume,0,100)||!m(e.rate,.0625,16))return null;for(const i of["muted","isAd","isLive","captionsAvailable","captionsOn","miniplayerAvailable"])if(typeof e[i]!="boolean")return null;return{presence:e.presence,videoId:e.videoId,title:e.title.slice(0,300),author:e.author.slice(0,200),status:e.status,time:e.time,duration:e.duration,bufferedEnd:e.bufferedEnd,volume:e.volume,muted:e.muted,rate:e.rate,isAd:e.isAd,isLive:e.isLive,captionsAvailable:e.captionsAvailable,captionsOn:e.captionsOn,miniplayerAvailable:e.miniplayerAvailable}}function te(t){return{ns:_,to:"main",command:t}}function u(t){return t.presence==="ok"&&t.videoId!==null&&t.title.trim()!==""}function ne(t){return!u(t)||t.isAd||t.isLive||t.videoId===null?null:{videoId:t.videoId,title:t.title,author:t.author,time:t.time,duration:t.duration}}function ie(t){return{...b,presence:"ok",videoId:t.videoId,title:t.title,author:t.author,status:"paused",time:t.time,duration:t.duration}}function re(t,e=0){if(!y(t))return"/";const n=e>5?`&t=${Math.floor(e)}s`:"";return`/watch?v=${encodeURIComponent(t)}${n}`}function se(t,e,n){return!e||n>e.until||!u(t)||t.videoId!==e.videoId||t.isAd||t.duration<=0||e.time>=t.duration-2?!1:t.time<e.time-3}const d={app:"ytd-app",pageManager:"ytd-page-manager",guide:"#guide",watchSecondary:"ytd-watch-flexy #secondary",upNextItem:"ytd-compact-video-renderer, yt-lockup-view-model",miniplayerExpand:".ytp-miniplayer-expand-watch-page-button"},ae=["yt-navigate-finish","yt-page-data-updated"];function T(t){let e;try{e=new URL(t,"https://www.youtube.com")}catch{return"other"}const n=e.pathname;return n==="/"||n===""?"home":n==="/watch"?"watch":n==="/results"?"search":n==="/playlist"?"playlist":n.startsWith("/shorts/")?"shorts":/^\/(@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+)(\/.*)?$/.test(n)?"channel":"other"}function oe(t){if(!t)return null;try{const e=new URL(t,"https://www.youtube.com");if(e.pathname!=="/watch")return null;const n=e.searchParams.get("v");return y(n)?n:null}catch{return null}}function w(t){return(t??"").replace(/\s+/g," ").trim()}function le(t,e){const n=t.querySelector("#video-title")??t.querySelector("h3")??t.querySelector('[class*="title"]');return w(n?.textContent)||w(e.title)||w(e.getAttribute("aria-label"))}function de(t){const e=t.querySelector("ytd-channel-name #text")??t.querySelector("ytd-channel-name")??t.querySelector('[class*="metadata"] [class*="metadata-text"]');return w(e?.textContent)}function ue(t=document){const e=t.querySelector(d.watchSecondary);if(!e)return[];const n=[],i=new Set;for(const r of e.querySelectorAll(d.upNextItem)){if(r.parentElement?.closest(d.upNextItem))continue;const a=r.querySelector('a[href*="/watch?v="]'),o=oe(a?.getAttribute("href"));if(!a||!o||i.has(o))continue;const g=le(r,a);if(g&&(i.add(o),n.push({videoId:o,title:g,channel:de(r)}),n.length>=K))break}return n}function ce(t=document){return{app:t.querySelector(d.app)!==null,pageManager:t.querySelector(d.pageManager)!==null,guide:t.querySelector(d.guide)!==null}}function $(t,e,n=0){if(!y(t))return;const i=T(location.href)==="watch",r=new URL(location.href).searchParams.get("v");if(i&&r===t)return;const a=document.querySelector(d.miniplayerExpand);if(t===e&&a&&a.getClientRects().length>0){a.click();return}const o=document.querySelector(`ytd-app a[href^="/watch?v=${t}"]`);if(o){o.click();return}location.assign(re(t,n))}const he=[{id:"dusk-1",name:"Dusk",version:"1.0.0",description:"Near-black panels with a warm amber accent."}],pe="dusk-1";function me(t){return typeof t=="string"&&he.some(e=>e.id===t)}const x="qnook.settings",k=1,c={schema:k,enabled:!0,skin:pe,queuePanel:"auto"},fe={};function ge(t){return typeof t=="object"&&t!==null&&!Array.isArray(t)}function F(t){if(!ge(t))return{...c};let e=t,n=typeof e.schema=="number"?e.schema:0;if(n>k)return{...c};for(;n<k;){const i=fe[n];if(!i)break;e=i(e),n+=1}return{schema:k,enabled:typeof e.enabled=="boolean"?e.enabled:c.enabled,skin:me(e.skin)?e.skin:c.skin,queuePanel:e.queuePanel==="auto"||e.queuePanel==="hidden"?e.queuePanel:c.queuePanel}}async function ve(t){try{const e=await t.get(x);return F(e[x])}catch(e){return console.warn("[Qnook] Could not read settings; using defaults.",e),{...c}}}const be={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};const U=([t,e,n])=>{const i=document.createElementNS("http://www.w3.org/2000/svg",t);return Object.keys(e).forEach(r=>{i.setAttribute(r,String(e[r]))}),n?.length&&n.forEach(r=>{const a=U(r);i.appendChild(a)}),i},ye=(t,e={})=>{const i={...be,...e};return U(["svg",i,t])};const we=[["rect",{width:"18",height:"14",x:"3",y:"5",rx:"2",ry:"2"}],["path",{d:"M7 15h4m4 0h2M7 11h2m4 0h4"}]];const xe=[["path",{d:"M16 5H3"}],["path",{d:"M11 12H3"}],["path",{d:"M11 19H3"}],["path",{d:"M21 16V5"}],["circle",{cx:"18",cy:"16",r:"3"}]];const ke=[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]];const Se=[["rect",{x:"14",y:"3",width:"5",height:"18",rx:"1"}],["rect",{x:"5",y:"3",width:"5",height:"18",rx:"1"}]];const qe=[["path",{d:"M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4"}],["rect",{width:"10",height:"7",x:"12",y:"13",rx:"2"}]];const z=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];const Ee=[["path",{d:"M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"}],["path",{d:"M3 20V4"}]];const Ae=[["path",{d:"M21 4v16"}],["path",{d:"M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"}]];const D=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]];const Ie=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}]];const Te=[["path",{d:"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z"}],["path",{d:"m16.5 14.5 5-5"}],["path",{d:"m16.5 9.5 5 5"}]];const Le=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];function s(t,e={},...n){const i=document.createElement(t);for(const[r,a]of Object.entries(e))a==null||a===!1||i.setAttribute(r,a===!0?"":String(a));for(const r of n)r==null||r===!1||i.append(typeof r=="string"?document.createTextNode(r):r);return i}function H(t,e=20){return ye(t,{width:e,height:e,"stroke-width":2,"aria-hidden":"true",focusable:"false"})}function W(t,e,n=20){t.querySelector("svg")?.remove(),t.prepend(H(e,n))}function l(t,e,n={},i=20){const r=s("button",{type:"button","aria-label":t,title:t,...n});return r.append(H(e,i)),r}function h(t){if(!Number.isFinite(t)||t<0)return"0:00";const e=Math.floor(t),n=Math.floor(e/3600),i=Math.floor(e%3600/60),r=e%60,a=String(r).padStart(2,"0");return n>0?`${n}:${String(i).padStart(2,"0")}:${a}`:`${i}:${a}`}function Pe(t){return`${Number.isInteger(t)?t.toFixed(0):String(t)}\xD7`}function j(t,e,n){return Math.min(n,Math.max(e,t))}function L(t){return`https://i.ytimg.com/vi/${encodeURIComponent(t)}/mqdefault.jpg`}const f=1e3;class Me{constructor(e){this.actions=e,this.element=s("footer",{class:"bar",role:"region","aria-label":"Player"},s("div",{class:"now"},this.thumb,s("div",{class:"meta"},this.title,this.author)),s("div",{class:"center"},s("div",{class:"controls"},this.prev,this.play,this.next),s("div",{class:"progress"},this.elapsed,this.seek,this.total)),s("div",{class:"side"},this.rate,this.captions,this.queue,s("div",{class:"vol"},this.mute,this.volume),this.miniplayer,this.fullscreen)),this.play.addEventListener("click",()=>e.togglePlay()),this.miniplayer.addEventListener("click",()=>e.send({type:"miniplayer"})),this.prev.addEventListener("click",()=>e.send({type:"prev"})),this.next.addEventListener("click",()=>e.send({type:"next"})),this.captions.addEventListener("click",()=>e.send({type:"captions"})),this.fullscreen.addEventListener("click",()=>e.send({type:"fullscreen"})),this.queue.addEventListener("click",()=>e.toggleQueue()),this.title.addEventListener("click",()=>{this.state.videoId&&e.openVideo(this.state.videoId)}),this.rate.addEventListener("click",()=>{const n=I.indexOf(this.state.rate),i=I[(n+1)%I.length]??1;e.send({type:"rate",value:i})}),this.mute.addEventListener("click",()=>{e.send({type:"mute",muted:!(this.state.muted||this.state.volume===0)})}),this.volume.addEventListener("input",()=>{const n=Number(this.volume.value);this.paintVolume(n,n===0),e.send({type:"volume",value:n})}),this.seek.addEventListener("input",()=>{this.seeking=!0;const n=Number(this.seek.value)/f*this.state.duration;this.elapsed.textContent=h(n),this.paintSeek(Number(this.seek.value)/f,this.state.bufferedEnd/(this.state.duration||1))}),this.seek.addEventListener("change",()=>{const n=Number(this.seek.value)/f*this.state.duration;this.seeking=!1,e.send({type:"seek",time:n})}),this.update(b)}actions;element;state=b;seeking=!1;thumb=s("img",{class:"thumb",alt:"",width:96,height:54,decoding:"async"});title=s("button",{type:"button",class:"title"});author=s("div",{class:"author"});prev=l("Previous",Ee,{class:"ghost"});play=l("Play",z,{class:"play"},22);next=l("Next",Ae,{class:"ghost"});elapsed=s("span",{class:"time","aria-hidden":"true"},"0:00");total=s("span",{class:"time total"},"0:00");seek=s("input",{type:"range",class:"seek",min:0,max:f,step:1,value:0,"aria-label":"Seek"});rate=s("button",{type:"button",class:"ghost text","aria-label":"Playback speed"},"1\xD7");captions=l("Captions",we,{class:"ghost","aria-pressed":"false"});queue=l("Queue",xe,{class:"ghost","aria-pressed":"false"});mute=l("Mute",D,{class:"ghost"});volume=s("input",{type:"range",class:"volume",min:0,max:100,step:1,value:100,"aria-label":"Volume"});miniplayer=l("Mini player: keep watching while you browse",qe,{class:"ghost"});fullscreen=l("Full screen",ke,{class:"ghost"});setQueueOpen(e){this.queue.setAttribute("aria-pressed",String(e))}update(e,n=!1){const i=this.state.videoId;this.state=e;const r=e.presence==="ok"&&e.videoId!==null,a=r&&!n;this.element.toggleAttribute("data-idle",!r),this.element.toggleAttribute("data-resume",n),this.element.toggleAttribute("data-ad",e.isAd),r&&e.videoId!==i&&(this.thumb.src=L(e.videoId)),this.thumb.hidden=!r,this.title.textContent=r?e.title:"Nothing playing",this.title.disabled=!r,this.title.setAttribute("aria-label",r?`Open ${e.title||"video"}`:"Nothing playing"),this.author.textContent=r?n?`Stopped at ${h(e.time)}. Press play to continue.`:e.isAd?"Advertisement":e.author:"Pick a video to start";const o=e.status==="playing"||e.status==="buffering";W(this.play,o?Se:z,22);const g=n?`Continue from ${h(e.time)}`:o?"Pause":"Play";this.play.setAttribute("aria-label",g),this.play.title=g,this.play.disabled=!r;for(const E of[this.prev,this.next])E.disabled=!a;this.prev.disabled||=e.isAd,this.next.disabled||=e.isAd;const He=a&&!e.isAd&&!e.isLive&&e.duration>0;if(this.seek.disabled=!He,!this.seeking){const E=e.duration>0?j(e.time/e.duration,0,1):0,We=e.duration>0?j(e.bufferedEnd/e.duration,0,1):0;this.seek.value=String(Math.round(E*f)),this.paintSeek(e.isLive?1:E,We),this.elapsed.textContent=h(e.time),this.seek.setAttribute("aria-valuetext",`${h(e.time)} of ${h(e.duration)}`)}this.total.textContent=e.isAd?"Ad":e.isLive?"LIVE":h(e.duration),this.total.toggleAttribute("data-badge",e.isAd||e.isLive),this.rate.textContent=Pe(e.rate),this.rate.disabled=!a||e.isAd,this.captions.disabled=!a||!e.captionsAvailable,this.captions.setAttribute("aria-pressed",String(e.captionsOn)),this.miniplayer.disabled=!a||!e.miniplayerAvailable,this.fullscreen.disabled=!a,this.paintVolume(e.volume,e.muted||e.volume===0),document.activeElement!==this.volume&&(this.volume.value=String(Math.round(e.volume)))}paintSeek(e,n){this.seek.style.setProperty("--played",`${(e*100).toFixed(2)}%`),this.seek.style.setProperty("--buffered",`${(Math.max(e,n)*100).toFixed(2)}%`)}paintVolume(e,n){W(this.mute,n?Te:e<50?Ie:D),this.mute.setAttribute("aria-label",n?"Unmute":"Mute"),this.mute.title=n?"Unmute":"Mute",this.volume.style.setProperty("--played",`${n?0:e}%`),this.volume.style.setProperty("--buffered",`${n?0:e}%`)}}class Ce{constructor(e){this.actions=e;const n=l("Close queue",Le,{class:"ghost"},18);n.addEventListener("click",()=>e.close()),this.nowPlaying.append(this.cover,this.npTitle,this.npAuthor),this.npTitle.addEventListener("click",()=>{this.videoId&&e.openVideo(this.videoId)}),this.element=s("aside",{class:"panel","aria-label":"Queue"},s("header",{class:"panel-head"},s("h2",{},"Now playing"),n),s("div",{class:"panel-body"},this.nowPlaying,s("h3",{},"Up next"),this.list,this.empty))}actions;element;cover=s("img",{class:"cover",alt:"",decoding:"async"});npTitle=s("button",{type:"button",class:"np-title"});npAuthor=s("div",{class:"np-author"});nowPlaying=s("section",{class:"np","aria-label":"Now playing"});list=s("ol",{class:"queue"});empty=s("p",{class:"empty"},"Open a video and its up-next list appears here, even after you browse away.");videoId=null;queueKey="";update(e){const n=e.presence==="ok"?e.videoId:null;if(this.nowPlaying.hidden=!n,!n){this.videoId=null;return}n!==this.videoId&&(this.cover.src=L(n)),this.videoId=n,this.npTitle.textContent=e.title,this.npAuthor.textContent=e.isAd?"Advertisement":e.author}setQueue(e){const n=e.map(r=>r.videoId).join(",");if(n===this.queueKey)return;this.queueKey=n;const i=e.map((r,a)=>{const o=s("button",{type:"button",class:"row",title:r.title},s("span",{class:"num","aria-hidden":"true"},String(a+1)),s("img",{class:"row-thumb",src:L(r.videoId),alt:"",width:64,height:36,loading:"lazy",decoding:"async"}),s("span",{class:"row-text"},s("span",{class:"row-title"},r.title),s("span",{class:"row-sub"},r.channel)));return o.addEventListener("click",()=>this.actions.openVideo(r.videoId)),s("li",{},o)});this.list.replaceChildren(...i),this.empty.hidden=e.length>0}}const Ne=String.raw`
/* Styles for the shell inside its shadow root. Tokens come from <html>, because
   custom properties inherit through the shadow boundary. */

:host {
  all: initial;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

[hidden] {
  display: none !important;
}

.shell {
  font-family: var(--qn-font);
  color: var(--qn-text);
  font-size: var(--qn-text-md);
  -webkit-font-smoothing: antialiased;
}

button {
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
}

button:disabled {
  cursor: default;
  opacity: 0.4;
}

:focus-visible {
  outline: 2px solid var(--qn-focus);
  outline-offset: 2px;
}

.ghost {
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--qn-radius-pill);
  color: var(--qn-text-2);
  transition: color var(--qn-dur) var(--qn-ease), background-color var(--qn-dur) var(--qn-ease);
}

.ghost:not(:disabled):hover {
  color: var(--qn-text);
  background: var(--qn-hover);
}

.ghost[aria-pressed='true'] {
  color: var(--qn-accent);
}

.ghost.text {
  width: auto;
  min-width: 40px;
  padding: 0 8px;
  font-size: var(--qn-text-sm);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* ---------------- Player bar ---------------- */

.bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2100;
  height: var(--qn-bar-h);
  padding: 0 16px;
  display: grid;
  grid-template-columns: minmax(180px, 30%) minmax(320px, 1fr) minmax(180px, 30%);
  align-items: center;
  gap: 16px;
  background: var(--qn-bg);
}

.now {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.thumb {
  width: 96px;
  height: 54px;
  flex: none;
  object-fit: cover;
  border-radius: var(--qn-radius-sm);
  background: var(--qn-raised);
}

.meta {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.title {
  text-align: left;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.title:not(:disabled):hover {
  text-decoration: underline;
}

.bar[data-idle] .title:disabled {
  opacity: 1;
  color: var(--qn-text-2);
}

.author {
  color: var(--qn-text-2);
  font-size: var(--qn-text-sm);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.center {
  display: grid;
  justify-items: center;
  gap: 6px;
  min-width: 0;
}

.controls {
  display: flex;
  align-items: center;
  gap: 16px;
}

.play {
  display: inline-grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: var(--qn-radius-pill);
  background: var(--qn-accent);
  color: var(--qn-on-accent);
  transition: transform var(--qn-dur) var(--qn-ease), background-color var(--qn-dur) var(--qn-ease);
}

.play svg {
  fill: currentColor;
}

.play:not(:disabled):hover {
  background: var(--qn-accent-hover);
  transform: scale(1.06);
}

.progress {
  width: 100%;
  max-width: 640px;
  display: grid;
  grid-template-columns: 48px 1fr 48px;
  align-items: center;
  gap: 8px;
}

.time {
  font-size: var(--qn-text-xs);
  color: var(--qn-text-2);
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.time.total {
  text-align: left;
}

.time[data-badge] {
  justify-self: start;
  padding: 1px 6px;
  border-radius: var(--qn-radius-pill);
  background: var(--qn-accent);
  color: var(--qn-on-accent);
  font-weight: 700;
  letter-spacing: 0.04em;
}

.side {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.vol {
  display: flex;
  align-items: center;
  gap: 4px;
}

.volume {
  width: 96px;
}

/* Range inputs: a thin track that thickens on hover, accent fill for the played part. */
input[type='range'] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 16px;
  margin: 0;
  background: transparent;
  cursor: pointer;
  --played: 0%;
  --buffered: 0%;
}

input[type='range']:disabled {
  cursor: default;
}

input[type='range']::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: var(--qn-radius-pill);
  background: linear-gradient(
    to right,
    var(--qn-text) 0 var(--played),
    rgb(255 255 255 / 0.32) var(--played) var(--buffered),
    rgb(255 255 255 / 0.14) var(--buffered) 100%
  );
}

input[type='range']:not(:disabled):is(:hover, :focus-visible)::-webkit-slider-runnable-track {
  background: linear-gradient(
    to right,
    var(--qn-accent) 0 var(--played),
    rgb(255 255 255 / 0.32) var(--played) var(--buffered),
    rgb(255 255 255 / 0.14) var(--buffered) 100%
  );
}

input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  margin-top: -4px;
  border-radius: 50%;
  background: var(--qn-text);
  opacity: 0;
  transition: opacity var(--qn-dur) var(--qn-ease);
}

input[type='range']:not(:disabled):is(:hover, :focus-visible)::-webkit-slider-thumb {
  opacity: 1;
}

.bar[data-ad] .seek::-webkit-slider-runnable-track {
  background: linear-gradient(to right, var(--qn-accent) 0 var(--played), rgb(255 255 255 / 0.14) var(--played) 100%);
}

/* ---------------- Queue panel ---------------- */

.panel {
  position: fixed;
  top: var(--qn-top, 56px);
  right: var(--qn-gap);
  bottom: calc(var(--qn-bar-h) + var(--qn-gap));
  width: var(--qn-panel-w);
  z-index: 2000;
  display: flex;
  flex-direction: column;
  background: var(--qn-panel);
  border-radius: var(--qn-radius-lg);
  /* clip, not hidden: a hidden container can still be scrolled by focus, which pushed the header out of view */
  overflow: clip;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 8px 4px 16px;
}

h2 {
  margin: 0;
  font-size: var(--qn-text-lg);
  font-weight: 700;
}

h3 {
  margin: 20px 0 8px;
  font-size: var(--qn-text-md);
  font-weight: 700;
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 8px 16px 16px;
  scrollbar-width: thin;
  scrollbar-color: var(--qn-hover) transparent;
}

.np {
  display: grid;
  gap: 6px;
}

.cover {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: var(--qn-radius);
  background: var(--qn-raised);
}

.np-title {
  margin-top: 6px;
  text-align: left;
  font-size: var(--qn-text-lg);
  font-weight: 700;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.np-title:hover {
  text-decoration: underline;
}

.np-author {
  color: var(--qn-text-2);
  font-size: var(--qn-text-sm);
}

.queue {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 2px;
}

.row {
  width: 100%;
  display: grid;
  grid-template-columns: 20px 64px 1fr;
  align-items: center;
  gap: 10px;
  padding: 6px;
  border-radius: var(--qn-radius);
  text-align: left;
  transition: background-color var(--qn-dur) var(--qn-ease);
}

.row:hover {
  background: var(--qn-hover);
}

.num {
  color: var(--qn-text-2);
  font-size: var(--qn-text-sm);
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.row-thumb {
  width: 64px;
  height: 36px;
  object-fit: cover;
  border-radius: 4px;
  background: var(--qn-raised);
}

.row-text {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.row-title,
.row-sub {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-title {
  font-size: var(--qn-text-md);
}

.row-sub {
  font-size: var(--qn-text-sm);
  color: var(--qn-text-2);
}

.empty {
  color: var(--qn-text-2);
  font-size: var(--qn-text-sm);
  line-height: 1.5;
}

/* ---------------- Narrow windows ---------------- */

@media (max-width: 900px) {
  .bar {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .side .vol,
  .side .text,
  .progress {
    display: none;
  }
  .center {
    justify-items: end;
  }
}

@media (max-width: 1100px) {
  .volume {
    width: 64px;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
`;class Oe{host=null;bar;panel;root;constructor(e){this.bar=new Me({send:e.send,togglePlay:e.togglePlay,openVideo:e.openVideo,toggleQueue:e.toggleQueue}),this.panel=new Ce({openVideo:e.openVideo,close:e.closeQueue}),this.root=s("div",{class:"shell"},this.panel.element,this.bar.element),this.panel.element.hidden=!0}get mounted(){return this.host?.isConnected===!0}mount(){if(this.mounted||!document.body)return;document.getElementById(V)?.remove();const e=s("div",{id:V}),n=e.attachShadow({mode:"closed"}),i=new CSSStyleSheet;i.replaceSync(Ne),n.adoptedStyleSheets=[i],n.append(this.root);for(const r of["keydown","keyup","keypress"])n.addEventListener(r,a=>a.stopPropagation());document.body.append(e),this.host=e}unmount(){this.host?.remove(),this.host=null}setBarVisible(e){this.bar.element.hidden=!e}setPanelOpen(e){this.panel.element.hidden=!e,this.bar.setQueueOpen(e)}update(e,n=!1){this.bar.update(e,n),this.panel.update(e)}setQueue(e){this.panel.setQueue(e)}}const Re=[400,500,600,700].map(t=>({weight:t,file:`/fonts/figtree-latin-${t}-normal.woff2`})),Ve=4e3;class _e{constructor(e){this.ctx=e,this.shell=new Oe({send:n=>this.send(n),togglePlay:()=>{this.resumable?this.continueResume():this.send({type:"toggle"})},openVideo:n=>{this.resumable&&n===this.resume?.videoId?this.continueResume():$(n,u(this.state)?this.state.videoId:null)},toggleQueue:()=>{this.panelOverride=!this.panelOpen(),this.render()},closeQueue:()=>{this.panelOverride=!1,this.render()}})}ctx;settings=c;page=T(location.href);state=b;resume=null;pendingSeek=null;queue=[];panelOverride=null;healthy=!0;fontsLoaded=!1;queueObserver=null;queueTimer=0;findTimer=0;resizeFrame=0;html=document.documentElement;shell;async start(){const e=p.storage.local;this.settings=await ve(e),this.apply(),p.storage.onChanged.addListener((n,i)=>{i!=="local"||!(x in n)||(this.settings=F(n[x]?.newValue),this.apply())}),this.ctx.addEventListener(window,"message",n=>{if(n.source!==window||n.origin!==location.origin)return;const i=ee(n.data);i&&this.onState(i)});for(const n of ae)this.ctx.addEventListener(document,n,()=>this.onNavigate());this.ctx.addEventListener(window,"wxt:locationchange",()=>this.onNavigate()),this.ctx.addEventListener(document,"fullscreenchange",()=>{this.html.toggleAttribute(R,document.fullscreenElement!==null)}),this.ctx.addEventListener(window,"resize",()=>{cancelAnimationFrame(this.resizeFrame),this.resizeFrame=requestAnimationFrame(()=>this.render())}),this.whenBodyReady(()=>{this.ctx.setTimeout(()=>this.checkHealth(),Ve),this.apply(),this.onNavigate(),this.send({type:"hello"})}),this.ctx.onInvalidated(()=>this.teardown())}get active(){return this.settings.enabled&&this.healthy}apply(){if(!this.active){this.teardown();return}this.loadFonts(),this.html.setAttribute(M,"on"),this.html.setAttribute(C,this.settings.skin),this.html.setAttribute(A,this.page),document.body&&!this.shell.mounted&&(this.shell.mount(),this.paintPlayer(),this.shell.setQueue(this.visibleQueue())),document.body&&this.page==="watch"&&!this.queueObserver&&this.startQueueWatch(),this.render()}teardown(){for(const e of[M,C,A,N,O,R])this.html.removeAttribute(e);this.shell.unmount(),this.stopQueueWatch()}render(){if(!this.active)return;const e=this.state.presence!=="broken";this.html.setAttribute(N,e?"on":"off"),this.shell.setBarVisible(e);const n=this.panelOpen();this.html.setAttribute(O,n?"open":"closed"),this.shell.setPanelOpen(n)}panelOpen(){return this.page==="shorts"?!1:this.panelOverride!==null?this.panelOverride:this.settings.queuePanel==="auto"&&this.page!=="watch"&&window.innerWidth>=Y}onNavigate(){const e=T(location.href);e!==this.page&&(this.panelOverride=null),this.page=e,this.active&&this.html.setAttribute(A,e),e==="watch"&&this.active?this.startQueueWatch():this.stopQueueWatch(),this.render()}onState(e){const n=e.presence!==this.state.presence,i=this.shownVideoId();this.state=e;const r=ne(e);r&&(this.resume=r);const a=this.pendingSeek;if(a){const o=Date.now();se(e,a,o)?(this.send({type:"seek",time:a.time}),this.pendingSeek=null):(o>a.until||u(e)&&e.videoId===a.videoId&&e.duration>0)&&(this.pendingSeek=null)}this.active&&(this.paintPlayer(),this.shownVideoId()!==i&&this.shell.setQueue(this.visibleQueue()),n&&(e.presence==="broken"&&console.warn("[Qnook] YouTube player API not found; player bar hidden."),this.render()))}get resumable(){return!u(this.state)&&this.resume!==null}shownVideoId(){return u(this.state)?this.state.videoId:this.resume?.videoId??null}paintPlayer(){this.resumable&&this.resume?this.shell.update(ie(this.resume),!0):this.shell.update(u(this.state)?this.state:{...this.state,videoId:null})}continueResume(){const e=this.resume;e&&(this.pendingSeek={videoId:e.videoId,time:e.time,until:Date.now()+2e4},$(e.videoId,null,e.time))}send(e){window.postMessage(te(e),location.origin)}visibleQueue(){const e=this.shownVideoId();return this.queue.filter(n=>n.videoId!==e)}startQueueWatch(){this.stopQueueWatch();let e=0;const n=()=>{const i=document.querySelector(d.watchSecondary);if(!i){e+=1,e<20&&(this.findTimer=this.ctx.setTimeout(n,500));return}this.readQueue(),this.queueObserver=new MutationObserver(()=>{window.clearTimeout(this.queueTimer),this.queueTimer=this.ctx.setTimeout(()=>this.readQueue(),400)}),this.queueObserver.observe(i,{childList:!0,subtree:!0})};n()}stopQueueWatch(){this.queueObserver?.disconnect(),this.queueObserver=null,window.clearTimeout(this.queueTimer),window.clearTimeout(this.findTimer)}readQueue(){const e=ue();e.length!==0&&(this.queue=e,this.shell.setQueue(this.visibleQueue()))}whenBodyReady(e){document.body?e():this.ctx.addEventListener(document,"DOMContentLoaded",e,{once:!0})}checkHealth(){const e=ce();(!e.app||!e.pageManager)&&(console.warn("[Qnook] YouTube desktop layout not found; leaving this page unchanged.",e),this.healthy=!1,this.teardown())}loadFonts(){if(!this.fontsLoaded){this.fontsLoaded=!0;for(const{weight:e,file:n}of Re){const i=p.runtime.getURL(n),r=new FontFace("Figtree",`url("${i}") format("woff2")`,{weight:String(e),display:"swap"});document.fonts.add(r),r.load().catch(()=>{})}}}}const Qe={matches:["https://www.youtube.com/*"],runAt:"document_start",main(t){/^\/(embed|live_chat|tv)(\/|$)/.test(location.pathname)||new _e(t).start()}};function S(t,...e){}const $e={debug:(...t)=>S(console.debug,...t),log:(...t)=>S(console.log,...t),warn:(...t)=>S(console.warn,...t),error:(...t)=>S(console.error,...t)};var G=class B extends Event{static EVENT_NAME=P("wxt:locationchange");constructor(e,n){super(B.EVENT_NAME,{}),this.newUrl=e,this.oldUrl=n}};function P(t){return`${p?.runtime?.id}:youtube:${t}`}const Fe=typeof globalThis.navigation?.addEventListener=="function";function Ue(t){let e,n=!1;return{run(){n||(n=!0,e=new URL(location.href),Fe?globalThis.navigation.addEventListener("navigate",i=>{const r=new URL(i.destination.url);r.href!==e.href&&(window.dispatchEvent(new G(r,e)),e=r)},{signal:t.signal}):t.setInterval(()=>{const i=new URL(location.href);i.href!==e.href&&(window.dispatchEvent(new G(i,e)),e=i)},1e3))}}}var ze=class v{static SCRIPT_STARTED_MESSAGE_TYPE=P("wxt:content-script-started");id;abortController;locationWatcher=Ue(this);constructor(e,n){this.contentScriptName=e,this.options=n,this.id=Math.random().toString(36).slice(2),this.abortController=new AbortController,this.stopOldScripts(),this.listenForNewerScripts()}get signal(){return this.abortController.signal}abort(e){return this.abortController.abort(e)}get isInvalid(){return p.runtime?.id==null&&this.notifyInvalidated(),this.signal.aborted}get isValid(){return!this.isInvalid}onInvalidated(e){return this.signal.addEventListener("abort",e),()=>this.signal.removeEventListener("abort",e)}block(){return new Promise(()=>{})}setInterval(e,n){const i=setInterval(()=>{this.isValid&&e()},n);return this.onInvalidated(()=>clearInterval(i)),i}setTimeout(e,n){const i=setTimeout(()=>{this.isValid&&e()},n);return this.onInvalidated(()=>clearTimeout(i)),i}requestAnimationFrame(e){const n=requestAnimationFrame((...i)=>{this.isValid&&e(...i)});return this.onInvalidated(()=>cancelAnimationFrame(n)),n}requestIdleCallback(e,n){const i=requestIdleCallback((...r)=>{this.signal.aborted||e(...r)},n);return this.onInvalidated(()=>cancelIdleCallback(i)),i}addEventListener(e,n,i,r){n==="wxt:locationchange"&&this.isValid&&this.locationWatcher.run(),e.addEventListener?.(n.startsWith("wxt:")?P(n):n,i,{...r,signal:this.signal})}notifyInvalidated(){this.abort("Content script context invalidated"),$e.debug(`Content script "${this.contentScriptName}" context invalidated`)}stopOldScripts(){document.dispatchEvent(new CustomEvent(v.SCRIPT_STARTED_MESSAGE_TYPE,{detail:{contentScriptName:this.contentScriptName,messageId:this.id}})),this.options?.noScriptStartedPostMessage||window.postMessage({type:v.SCRIPT_STARTED_MESSAGE_TYPE,contentScriptName:this.contentScriptName,messageId:this.id},"*")}verifyScriptStartedEvent(e){const n=e.detail?.contentScriptName===this.contentScriptName,i=e.detail?.messageId===this.id;return n&&!i}listenForNewerScripts(){const e=n=>{!(n instanceof CustomEvent)||!this.verifyScriptStartedEvent(n)||this.notifyInvalidated()};document.addEventListener(v.SCRIPT_STARTED_MESSAGE_TYPE,e),this.onInvalidated(()=>document.removeEventListener(v.SCRIPT_STARTED_MESSAGE_TYPE,e))}};function Be(){}function q(t,...e){}const De={debug:(...t)=>q(console.debug,...t),log:(...t)=>q(console.log,...t),warn:(...t)=>q(console.warn,...t),error:(...t)=>q(console.error,...t)};return(async()=>{try{const{main:t,...e}=Qe;return await t(new ze("youtube",e))}catch(t){throw De.error('The content script "youtube" crashed on startup!',t),t}})()})();
