(function(){"use strict";const g=globalThis.browser?.runtime?.id?globalThis.browser:globalThis.chrome;function yt(n){return n}const U="data-qnook",F="data-qnook-skin",L="data-qnook-page",z="data-qnook-bar",Q="data-qnook-panel",H="data-qnook-fs",j="data-qnook-cards",N="data-qnook-watch",D="qnook-shell",he=1200,ue=20,W="qnook/1",y={presence:"none",videoId:null,title:"",author:"",status:"unstarted",time:0,duration:0,bufferedEnd:0,volume:100,muted:!1,rate:1,isAd:!1,isLive:!1,captionsAvailable:!1,captionsOn:!1,miniplayerAvailable:!1},M=[.75,1,1.25,1.5,1.75,2],pe=["unstarted","ended","playing","paused","buffering","cued"],fe=["none","ok","broken"],me=/^[A-Za-z0-9_-]{11}$/;function G(n){return typeof n=="object"&&n!==null&&!Array.isArray(n)}function v(n,e,t){return typeof n=="number"&&Number.isFinite(n)&&n>=e&&n<=t}function x(n){return typeof n=="string"&&me.test(n)}function ge(n){if(!G(n)||n.ns!==W||n.to!=="isolated"||!G(n.state))return null;const e=n.state;if(!fe.includes(e.presence)||!pe.includes(e.status)||e.videoId!==null&&!x(e.videoId)||typeof e.title!="string"||typeof e.author!="string")return null;const t=3600*24*7;if(!v(e.time,0,t)||!v(e.duration,0,t)||!v(e.bufferedEnd,0,t)||!v(e.volume,0,100)||!v(e.rate,.0625,16))return null;for(const i of["muted","isAd","isLive","captionsAvailable","captionsOn","miniplayerAvailable"])if(typeof e[i]!="boolean")return null;return{presence:e.presence,videoId:e.videoId,title:e.title.slice(0,300),author:e.author.slice(0,200),status:e.status,time:e.time,duration:e.duration,bufferedEnd:e.bufferedEnd,volume:e.volume,muted:e.muted,rate:e.rate,isAd:e.isAd,isLive:e.isLive,captionsAvailable:e.captionsAvailable,captionsOn:e.captionsOn,miniplayerAvailable:e.miniplayerAvailable}}function ve(n){return{ns:W,to:"main",command:n}}function u(n){return n.presence==="ok"&&n.videoId!==null&&n.title.trim()!==""}function be(n){return!u(n)||n.isAd||n.isLive||n.videoId===null?null:{videoId:n.videoId,title:n.title,author:n.author,time:n.time,duration:n.duration}}function we(n){return{...y,presence:"ok",videoId:n.videoId,title:n.title,author:n.author,status:"paused",time:n.time,duration:n.duration}}function ye(n,e=0){if(!x(n))return"/";const t=e>5?`&t=${Math.floor(e)}s`:"";return`/watch?v=${encodeURIComponent(n)}${t}`}function xe(n,e,t){return!e||t>e.until||!u(n)||n.videoId!==e.videoId||n.isAd||n.duration<=0||e.time>=n.duration-2?!1:n.time<e.time-3}const c={app:"ytd-app",pageManager:"ytd-page-manager",guide:"#guide",watchSecondary:"ytd-watch-flexy #secondary",upNextItem:"ytd-compact-video-renderer, yt-lockup-view-model",miniplayerExpand:".ytp-miniplayer-expand-watch-page-button",owner:"ytd-watch-metadata #owner, ytd-video-owner-renderer",ownerAvatar:"#avatar img, yt-img-shadow img, img",ownerName:"ytd-channel-name a, ytd-channel-name #text, #channel-name a",ownerLink:'a[href^="/@"], a[href^="/channel/"], a[href^="/c/"], a[href^="/user/"]',ownerSubs:"#owner-sub-count",watchInfo:"ytd-watch-metadata #info, ytd-watch-info-text #info",watchDescription:"ytd-watch-metadata #attributed-snippet-text, ytd-watch-metadata #description-inline-expander yt-attributed-string, ytd-text-inline-expander yt-attributed-string"},qe=["yt-navigate-finish","yt-page-data-updated"];function q(n){let e;try{e=new URL(n,"https://www.youtube.com")}catch{return"other"}const t=e.pathname;return t==="/"||t===""?"home":t==="/watch"?"watch":t==="/results"?"search":t==="/playlist"?"playlist":t.startsWith("/shorts/")?"shorts":/^\/(@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+)(\/.*)?$/.test(t)?"channel":"other"}function ke(n){if(!n)return null;try{const e=new URL(n,"https://www.youtube.com");if(e.pathname!=="/watch")return null;const t=e.searchParams.get("v");return x(t)?t:null}catch{return null}}function m(n){return(n??"").replace(/\s+/g," ").trim()}function Se(n,e){const t=n.querySelector("#video-title")??n.querySelector("h3")??n.querySelector('[class*="title"]');return m(t?.textContent)||m(e.title)||m(e.getAttribute("aria-label"))}function Ae(n){const e=n.querySelector("ytd-channel-name #text")??n.querySelector("ytd-channel-name")??n.querySelector('[class*="metadata"] [class*="metadata-text"]');return m(e?.textContent)}function Ee(n=document){const e=n.querySelector(c.watchSecondary);if(!e)return[];const t=[],i=new Set;for(const a of e.querySelectorAll(c.upNextItem)){if(a.parentElement?.closest(c.upNextItem))continue;const s=a.querySelector('a[href*="/watch?v="]'),o=ke(s?.getAttribute("href"));if(!s||!o||i.has(o))continue;const l=Se(a,s);if(l&&(i.add(o),t.push({videoId:o,title:l,channel:Ae(a)}),t.length>=ue))break}return t}function Te(n=document){return{app:n.querySelector(c.app)!==null,pageManager:n.querySelector(c.pageManager)!==null,guide:n.querySelector(c.guide)!==null}}function B(n,e,t=0){if(!x(n))return;const i=q(location.href)==="watch",a=new URL(location.href).searchParams.get("v");if(i&&a===n)return;const s=document.querySelector(c.miniplayerExpand);if(n===e&&s&&s.getClientRects().length>0){s.click();return}const o=document.querySelector(`ytd-app a[href^="/watch?v=${n}"]`);if(o){o.click();return}location.assign(ye(n,t))}const Ie=/^\/(@[^/?#\s]+|channel\/[\w-]+|c\/[^/?#\s]+|user\/[^/?#\s]+)$/,Ce=[".ggpht.com",".googleusercontent.com",".ytimg.com"];function K(n){if(!n)return null;try{const e=new URL(n,"https://www.youtube.com");return e.origin!=="https://www.youtube.com"?null:Ie.test(e.pathname)?e.pathname:null}catch{return null}}function Le(n,e=240){if(!n)return null;try{const t=new URL(n,"https://www.youtube.com");return t.protocol!=="https:"||!Ce.some(i=>t.hostname.endsWith(i))?null:t.href.replace(/=s\d+(-|$)/,`=s${e}$1`)}catch{return null}}function P(n,e){const t=m(n).replace(/\s*(…|\.\.\.)?\s*(more|Show less)$/i,"");return t.length>e?`${t.slice(0,e-1).trimEnd()}\u2026`:t}function Ne(n,e=document){const t=e.querySelector(c.owner);if(!t)return null;const i=m(t.querySelector(c.ownerName)?.textContent);if(!i)return null;const a=t.querySelector(c.ownerLink),s=t.querySelector(c.ownerAvatar);return{videoId:n,name:i,path:K(a?.getAttribute("href")),avatarUrl:Le(s?.getAttribute("src")),subscribers:P(t.querySelector(c.ownerSubs)?.textContent??"",60),info:P(e.querySelector(c.watchInfo)?.textContent??"",120),description:P(e.querySelector(c.watchDescription)?.textContent??"",400)}}function Me(n){const e=K(n);if(!e)return;const t=document.querySelector(`ytd-app a[href="${CSS.escape(e)}"]`);if(t){t.click();return}location.assign(e)}const Y=/^#[0-9a-f]{6}$/;function Pe(n){return typeof n=="string"&&Y.test(n)}function X(n){let e=n.trim().toLowerCase();return e.startsWith("#")||(e=`#${e}`),/^#[0-9a-f]{3}$/.test(e)&&(e=`#${e[1]}${e[1]}${e[2]}${e[2]}${e[3]}${e[3]}`),Y.test(e)?e:null}function k(n){const e=X(n)??"#000000";return[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)]}function Ve([n,e,t]){return`#${[n,e,t].map(i=>Math.round(Math.min(255,Math.max(0,i))).toString(16).padStart(2,"0")).join("")}`}function J(n){const[e,t,i]=k(n).map(a=>{const s=a/255;return s<=.03928?s/12.92:((s+.055)/1.055)**2.4});return .2126*e+.7152*t+.0722*i}function V(n,e){const[t,i]=[J(n),J(e)].sort((a,s)=>s-a);return(t+.05)/(i+.05)}function Z(n,e,t){const i=k(n),a=k(e);return Ve([i[0]+(a[0]-i[0])*t,i[1]+(a[1]-i[1])*t,i[2]+(a[2]-i[2])*t])}function $e(n){return V(n,"#000000")>=V(n,"#ffffff")?"#000000":"#ffffff"}function Oe(n,e,t,i=4.5){const a=t==="dark"?"#ffffff":"#000000";for(let s=0;s<=1.0001;s+=.05){const o=Z(n,a,s);if(e.every(l=>V(o,l)>=i))return o}return a}function Re(n){const e=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path fill='${n}' d='M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z'/></svg>`;return`url("data:image/svg+xml,${encodeURIComponent(e)}")`}function _e(n,e){const t=X(n)??e.colors.accent,i=$e(t),[a,s,o]=k(t),l={"--qn-accent":t,"--qn-accent-hover":Z(t,e.scheme==="dark"?"#ffffff":"#000000",.15),"--qn-on-accent":i,"--qn-accent-text":Oe(t,[e.colors.panel,e.colors.raised],e.scheme),"--qn-glow":`rgb(${a} ${s} ${o} / ${e.scheme==="dark"?.16:.1})`,"--qn-play-icon":Re(i)};return e.playFollowsAccent&&(l["--qn-play-bg"]=t,l["--qn-play-fg"]=i),l}const $=[{id:"grove-1",name:"Grove",version:"1.0.0",description:"Black and charcoal, green accent, white play button.",scheme:"dark",colors:{bg:"#000000",panel:"#121212",raised:"#1f1f1f",text:"#ffffff",accent:"#2edb7f"},playFollowsAccent:!1},{id:"midnight-1",name:"Midnight",version:"1.0.0",description:"Deep navy panels with a sky-blue accent.",scheme:"dark",colors:{bg:"#05070d",panel:"#0d1320",raised:"#162033",text:"#eef2fb",accent:"#5b9dff"},playFollowsAccent:!0},{id:"velvet-1",name:"Velvet",version:"1.0.0",description:"Dark plum panels with a pink accent.",scheme:"dark",colors:{bg:"#0b0608",panel:"#160d12",raised:"#21141b",text:"#fbf0f4",accent:"#ff5c8a"},playFollowsAccent:!0},{id:"dusk-1",name:"Dusk",version:"1.0.0",description:"The 0.1 look: warm near-black with an amber accent.",scheme:"dark",colors:{bg:"#0a0a0c",panel:"#141417",raised:"#1d1d22",text:"#f3efe7",accent:"#ffb454"},playFollowsAccent:!0},{id:"daylight-1",name:"Daylight",version:"1.0.0",description:"Light grey and white panels with a green accent.",scheme:"light",colors:{bg:"#e9e9ec",panel:"#ffffff",raised:"#f3f3f5",text:"#121212",accent:"#15803d"},playFollowsAccent:!1}],Ue="grove-1";function Fe(n){return typeof n=="string"&&$.some(e=>e.id===n)}function ze(n){return $.find(e=>e.id===n)??$[0]}const S="qnook.settings",A=3,h={schema:A,enabled:!0,skin:Ue,queuePanel:"auto",cardShape:"square",accent:"theme"},Qe={1:n=>({...n,schema:2,skin:n.skin==="dusk-1"?"grove-1":n.skin,cardShape:"square"}),2:n=>({...n,schema:3,accent:"theme"})};function He(n){return typeof n=="object"&&n!==null&&!Array.isArray(n)}function ee(n){if(!He(n))return{...h};let e=n,t=typeof e.schema=="number"?e.schema:0;if(t>A)return{...h};for(;t<A;){const i=Qe[t];if(!i)break;e=i(e),t+=1}return{schema:A,enabled:typeof e.enabled=="boolean"?e.enabled:h.enabled,skin:Fe(e.skin)?e.skin:h.skin,queuePanel:e.queuePanel==="auto"||e.queuePanel==="hidden"?e.queuePanel:h.queuePanel,cardShape:e.cardShape==="square"||e.cardShape==="wide"?e.cardShape:h.cardShape,accent:e.accent==="theme"||Pe(e.accent)?e.accent:h.accent}}async function je(n){try{const e=await n.get(S);return ee(e[S])}catch(e){return console.warn("[Qnook] Could not read settings; using defaults.",e),{...h}}}const De={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};const te=([n,e,t])=>{const i=document.createElementNS("http://www.w3.org/2000/svg",n);return Object.keys(e).forEach(a=>{i.setAttribute(a,String(e[a]))}),t?.length&&t.forEach(a=>{const s=te(a);i.appendChild(s)}),i},We=(n,e={})=>{const i={...De,...e};return te(["svg",i,n])};const Ge=[["rect",{width:"18",height:"14",x:"3",y:"5",rx:"2",ry:"2"}],["path",{d:"M7 15h4m4 0h2M7 11h2m4 0h4"}]];const Be=[["path",{d:"M16 5H3"}],["path",{d:"M11 12H3"}],["path",{d:"M11 19H3"}],["path",{d:"M21 16V5"}],["circle",{cx:"18",cy:"16",r:"3"}]];const Ke=[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]];const Ye=[["rect",{x:"14",y:"3",width:"5",height:"18",rx:"1"}],["rect",{x:"5",y:"3",width:"5",height:"18",rx:"1"}]];const Xe=[["path",{d:"M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4"}],["rect",{width:"10",height:"7",x:"12",y:"13",rx:"2"}]];const ne=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];const Je=[["path",{d:"M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"}],["path",{d:"M3 20V4"}]];const Ze=[["path",{d:"M21 4v16"}],["path",{d:"M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"}]];const et=[["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}],["path",{d:"M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z"}]];const ie=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]];const tt=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}]];const nt=[["path",{d:"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z"}],["path",{d:"m16.5 14.5 5-5"}],["path",{d:"m16.5 9.5 5 5"}]];const it=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];function r(n,e={},...t){const i=document.createElement(n);for(const[a,s]of Object.entries(e))s==null||s===!1||i.setAttribute(a,s===!0?"":String(s));for(const a of t)a==null||a===!1||i.append(typeof a=="string"?document.createTextNode(a):a);return i}function ae(n,e=20){return We(n,{width:e,height:e,"stroke-width":2,"aria-hidden":"true",focusable:"false"})}function se(n,e,t=20){n.querySelector("svg")?.remove(),n.prepend(ae(e,t))}function d(n,e,t={},i=20){const a=r("button",{type:"button","aria-label":n,title:n,...t});return a.append(ae(e,i)),a}function p(n){if(!Number.isFinite(n)||n<0)return"0:00";const e=Math.floor(n),t=Math.floor(e/3600),i=Math.floor(e%3600/60),a=e%60,s=String(a).padStart(2,"0");return t>0?`${t}:${String(i).padStart(2,"0")}:${s}`:`${i}:${s}`}function at(n){return`${Number.isInteger(n)?n.toFixed(0):String(n)}\xD7`}function re(n,e,t){return Math.min(t,Math.max(e,n))}function O(n){return`https://i.ytimg.com/vi/${encodeURIComponent(n)}/mqdefault.jpg`}const b=1e3;class st{constructor(e){this.actions=e,this.element=r("footer",{class:"bar",role:"region","aria-label":"Player"},r("div",{class:"now"},this.thumb,r("div",{class:"meta"},this.title,this.author)),r("div",{class:"center"},r("div",{class:"controls"},this.prev,this.play,this.next),r("div",{class:"progress"},this.elapsed,this.seek,this.total)),r("div",{class:"side"},this.rate,this.nowView,this.captions,this.queue,r("div",{class:"vol"},this.mute,this.volume),this.miniplayer,this.fullscreen)),this.play.addEventListener("click",()=>e.togglePlay()),this.miniplayer.addEventListener("click",()=>e.send({type:"miniplayer"})),this.prev.addEventListener("click",()=>e.send({type:"prev"})),this.next.addEventListener("click",()=>e.send({type:"next"})),this.captions.addEventListener("click",()=>e.send({type:"captions"})),this.fullscreen.addEventListener("click",()=>e.send({type:"fullscreen"})),this.queue.addEventListener("click",()=>e.toggleQueue()),this.nowView.addEventListener("click",()=>e.toggleNowView()),this.title.addEventListener("click",()=>{this.state.videoId&&e.openVideo(this.state.videoId)}),this.rate.addEventListener("click",()=>{const t=M.indexOf(this.state.rate),i=M[(t+1)%M.length]??1;e.send({type:"rate",value:i})}),this.mute.addEventListener("click",()=>{e.send({type:"mute",muted:!(this.state.muted||this.state.volume===0)})}),this.volume.addEventListener("input",()=>{const t=Number(this.volume.value);this.paintVolume(t,t===0),e.send({type:"volume",value:t})}),this.seek.addEventListener("input",()=>{this.seeking=!0;const t=Number(this.seek.value)/b*this.state.duration;this.elapsed.textContent=p(t),this.paintSeek(Number(this.seek.value)/b,this.state.bufferedEnd/(this.state.duration||1))}),this.seek.addEventListener("change",()=>{const t=Number(this.seek.value)/b*this.state.duration;this.seeking=!1,e.send({type:"seek",time:t})}),this.update(y)}actions;element;state=y;seeking=!1;thumb=r("img",{class:"thumb",alt:"",width:56,height:56,decoding:"async"});title=r("button",{type:"button",class:"title"});author=r("div",{class:"author"});prev=d("Previous",Je,{class:"ghost"});play=d("Play",ne,{class:"play"},18);next=d("Next",Ze,{class:"ghost"});elapsed=r("span",{class:"time","aria-hidden":"true"},"0:00");total=r("span",{class:"time total"},"0:00");seek=r("input",{type:"range",class:"seek",min:0,max:b,step:1,value:0,"aria-label":"Seek"});rate=r("button",{type:"button",class:"ghost text","aria-label":"Playback speed"},"1\xD7");captions=d("Captions",Ge,{class:"ghost","aria-pressed":"false"});nowView=d("Now playing view",et,{class:"ghost","aria-pressed":"false"});queue=d("Queue",Be,{class:"ghost","aria-pressed":"false"});mute=d("Mute",ie,{class:"ghost"});volume=r("input",{type:"range",class:"volume",min:0,max:100,step:1,value:100,"aria-label":"Volume"});miniplayer=d("Mini player: keep watching while you browse",Xe,{class:"ghost"});fullscreen=d("Full screen",Ke,{class:"ghost"});setPanelState(e,t){this.queue.setAttribute("aria-pressed",String(e&&t==="queue")),this.nowView.setAttribute("aria-pressed",String(e&&t==="now"))}update(e,t=!1){const i=this.state.videoId;this.state=e;const a=e.presence==="ok"&&e.videoId!==null,s=a&&!t;this.element.toggleAttribute("data-idle",!a),this.element.toggleAttribute("data-resume",t),this.element.toggleAttribute("data-ad",e.isAd),a&&e.videoId!==i&&(this.thumb.src=O(e.videoId)),this.thumb.hidden=!a,this.title.textContent=a?e.title:"Nothing playing",this.title.disabled=!a,this.title.setAttribute("aria-label",a?`Open ${e.title||"video"}`:"Nothing playing"),this.author.textContent=a?t?`Stopped at ${p(e.time)}. Press play to continue.`:e.isAd?"Advertisement":e.author:"Pick a video to start";const o=e.status==="playing"||e.status==="buffering";se(this.play,o?Ye:ne,18);const l=t?`Continue from ${p(e.time)}`:o?"Pause":"Play";this.play.setAttribute("aria-label",l),this.play.title=l,this.play.disabled=!a;for(const f of[this.prev,this.next])f.disabled=!s;this.prev.disabled||=e.isAd,this.next.disabled||=e.isAd;const I=s&&!e.isAd&&!e.isLive&&e.duration>0;if(this.seek.disabled=!I,!this.seeking){const f=e.duration>0?re(e.time/e.duration,0,1):0,C=e.duration>0?re(e.bufferedEnd/e.duration,0,1):0;this.seek.value=String(Math.round(f*b)),this.paintSeek(e.isLive?1:f,C),this.elapsed.textContent=p(e.time),this.seek.setAttribute("aria-valuetext",`${p(e.time)} of ${p(e.duration)}`)}this.total.textContent=e.isAd?"Ad":e.isLive?"LIVE":p(e.duration),this.total.toggleAttribute("data-badge",e.isAd||e.isLive),this.rate.textContent=at(e.rate),this.rate.disabled=!s||e.isAd,this.captions.disabled=!s||!e.captionsAvailable,this.captions.setAttribute("aria-pressed",String(e.captionsOn)),this.miniplayer.disabled=!s||!e.miniplayerAvailable,this.fullscreen.disabled=!s,s&&(this.paintVolume(e.volume,e.muted||e.volume===0),document.activeElement!==this.volume&&(this.volume.value=String(Math.round(e.volume))))}paintSeek(e,t){this.seek.style.setProperty("--played",`${(e*100).toFixed(2)}%`),this.seek.style.setProperty("--buffered",`${(Math.max(e,t)*100).toFixed(2)}%`)}paintVolume(e,t){se(this.mute,t?nt:e<50?tt:ie),this.mute.setAttribute("aria-label",t?"Unmute":"Mute"),this.mute.title=t?"Unmute":"Mute",this.volume.style.setProperty("--played",`${t?0:e}%`),this.volume.style.setProperty("--buffered",`${t?0:e}%`)}}function R(n,e,t,i=""){return r("button",{type:"button",class:`row ${i}`.trim(),"aria-label":t?`${e}, ${t}`:e},r("img",{class:"row-thumb",src:O(n),alt:"",width:48,height:48,loading:"lazy",decoding:"async"}),r("span",{class:"row-text"},r("span",{class:"row-title"},e),r("span",{class:"row-sub"},t)))}class rt{constructor(e){this.actions=e;const t=d("Close side panel",it,{class:"ghost"},18);t.addEventListener("click",()=>e.close()),this.queueView.append(this.queueNow,r("h3",{},"Next up"),this.list,this.empty),this.element=r("aside",{class:"panel","aria-label":"Side panel"},r("header",{class:"panel-head"},this.heading,t),r("div",{class:"panel-body"},this.nowView,this.queueView)),this.setMode("now")}actions;element;mode="now";state=null;channel=null;queue=[];heading=r("h2",{class:"tab"},"Now playing");nowView=r("div",{class:"view now-view"});queueView=r("div",{class:"view queue-view"});queueNow=r("section",{class:"np","aria-label":"Now playing"});list=r("ol",{class:"queue"});empty=r("p",{class:"empty"},"Open a video and its up-next list appears here, even after you browse away.");nowKey="";queueKey="";setMode(e){this.mode=e,this.heading.textContent=e==="now"?"Now playing":"Queue",this.nowView.hidden=e!=="now",this.queueView.hidden=e!=="queue"}update(e){this.state=e,this.renderQueueNow(),this.renderNow()}setChannel(e){this.channel=e,this.renderNow()}setQueue(e){this.queue=e,this.renderNow();const t=e.map(a=>a.videoId).join(",");if(t===this.queueKey)return;this.queueKey=t;const i=e.map(a=>{const s=R(a.videoId,a.title,a.channel);return s.addEventListener("click",()=>this.actions.openVideo(a.videoId)),r("li",{},s)});this.list.replaceChildren(...i),this.empty.hidden=e.length>0}renderQueueNow(){const e=this.state,t=e&&e.presence==="ok"?e.videoId:null;if(this.queueNow.hidden=!t,!e||!t){this.queueNow.replaceChildren();return}const i=R(t,e.title,e.isAd?"Advertisement":e.author,"current");i.addEventListener("click",()=>this.actions.openVideo(t)),this.queueNow.replaceChildren(r("h3",{},"Now playing"),i)}renderNow(){const e=this.state,t=e&&e.presence==="ok"?e.videoId:null,i=this.channel&&this.channel.videoId===t?this.channel:null,a=this.queue[0]??null,s=JSON.stringify([t,e?.title,e?.author,e?.isAd,i,a?.videoId]);if(s===this.nowKey)return;if(this.nowKey=s,!e||!t){this.nowView.replaceChildren(r("p",{class:"empty"},"Nothing is playing. Pick a video and its channel and details show here."));return}const o=[],l=r("button",{type:"button",class:"cover-button","aria-label":`Open ${e.title}`},r("img",{class:"cover",src:O(t),alt:"",decoding:"async"}));l.addEventListener("click",()=>this.actions.openVideo(t)),o.push(l);const I=r("button",{type:"button",class:"np-title"},e.title);I.addEventListener("click",()=>this.actions.openVideo(t));const f=e.isAd?"Advertisement":i?.name||e.author,C=i?.path?r("button",{type:"button",class:"np-author link"},f):r("div",{class:"np-author"},f);if(i?.path&&C.addEventListener("click",()=>this.actions.openChannel(i.path)),o.push(r("div",{class:"np-head"},I,C)),e.isAd||o.push(this.channelCard(i,e.author)),i&&(i.info||i.description)&&o.push(r("section",{class:"card about-video","aria-label":"About this video"},r("h3",{class:"card-label"},"About this video"),i.info?r("p",{class:"meta-line"},i.info):null,i.description?r("p",{class:"desc"},i.description):null)),a){const le=r("button",{type:"button",class:"text-link"},"Open queue");le.addEventListener("click",()=>this.actions.showQueue());const ce=R(a.videoId,a.title,a.channel);ce.addEventListener("click",()=>this.actions.openVideo(a.videoId)),o.push(r("section",{class:"card next-card","aria-label":"Next in queue"},r("div",{class:"card-top"},r("h3",{class:"card-label"},"Next in queue"),le),ce))}this.nowView.replaceChildren(...o)}channelCard(e,t){const i=e?.name||t||"This channel",a=e?.avatarUrl?r("img",{class:"avatar",src:e.avatarUrl,alt:"",width:72,height:72,decoding:"async"}):r("div",{class:"avatar placeholder","aria-hidden":"true"},i.slice(0,1).toUpperCase()),s=r("section",{class:"card channel-card","aria-label":"About the channel"},r("h3",{class:"card-label"},"About the channel"),r("div",{class:"channel-row"},a,r("div",{class:"channel-text"},r("div",{class:"channel-name"},i),e?.subscribers?r("div",{class:"channel-subs"},e.subscribers):null)));if(e?.path){const o=r("button",{type:"button",class:"pill"},"View channel");o.addEventListener("click",()=>this.actions.openChannel(e.path)),s.append(o)}else e||s.append(r("p",{class:"hint"},"Channel details appear once the video\u2019s page has loaded."));return s}}const ot=String.raw`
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
  color: var(--qn-accent-text);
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
  width: 56px;
  height: 56px;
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
  gap: 4px;
  min-width: 0;
}

.controls {
  display: flex;
  align-items: center;
  gap: 20px;
}

.play {
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--qn-radius-pill);
  background: var(--qn-play-bg);
  color: var(--qn-play-fg);
  transition: transform var(--qn-dur) var(--qn-ease), background-color var(--qn-dur) var(--qn-ease);
}

.play svg {
  fill: currentColor;
}

.play:not(:disabled):hover {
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
    var(--qn-track-buffered) var(--played) var(--buffered),
    var(--qn-track) var(--buffered) 100%
  );
}

input[type='range']:not(:disabled):is(:hover, :focus-visible)::-webkit-slider-runnable-track {
  background: linear-gradient(
    to right,
    var(--qn-accent) 0 var(--played),
    var(--qn-track-buffered) var(--played) var(--buffered),
    var(--qn-track) var(--buffered) 100%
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
  background: linear-gradient(to right, var(--qn-accent) 0 var(--played), var(--qn-track) var(--played) 100%);
}

/* ---------------- Queue panel ---------------- */

.panel {
  position: fixed;
  top: var(--qn-top, 56px);
  right: var(--qn-gap);
  bottom: calc(var(--qn-bar-h) + var(--qn-gap));
  width: var(--qn-panel-w);
  /* Above YouTube's sticky chip bar and frosted header layer, below its menus and dialogs. */
  z-index: 2100;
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
  padding: 12px 8px 0 16px;
}

h2 {
  margin: 0;
  font-size: var(--qn-text-md);
  font-weight: 700;
}

h2.tab {
  padding: 8px 0 6px;
  border-bottom: 2px solid var(--qn-accent);
}

h3 {
  margin: 20px 4px 8px;
  font-size: var(--qn-text-lg);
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
}

.row.current .row-title {
  color: var(--qn-accent-text);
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
  grid-template-columns: 48px 1fr;
  align-items: center;
  gap: 12px;
  padding: 6px;
  border-radius: var(--qn-radius);
  text-align: left;
  transition: background-color var(--qn-dur) var(--qn-ease);
}

.row:hover {
  background: var(--qn-hover);
}

.row-thumb {
  width: 48px;
  height: 48px;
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
  font-size: var(--qn-text-lg);
  font-weight: 500;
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

/* ---------------- Now playing view ---------------- */

.view {
  display: grid;
  gap: 16px;
}

.queue-view {
  gap: 0;
}

.cover-button {
  display: block;
  width: 100%;
  border-radius: var(--qn-radius);
}

.cover {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: var(--qn-radius);
  background: var(--qn-raised);
}

.np-head {
  display: grid;
  gap: 4px;
}

.np-title {
  text-align: left;
  font-size: var(--qn-text-xl);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.np-title:hover,
.link:hover {
  text-decoration: underline;
}

.np-author {
  justify-self: start;
  text-align: left;
  color: var(--qn-text-2);
  font-size: var(--qn-text-md);
}

.np-author.link:hover {
  color: var(--qn-text);
}

.card {
  display: grid;
  gap: 12px;
  padding: 16px;
  border-radius: var(--qn-radius);
  background: var(--qn-raised);
}

.card h3.card-label {
  margin: 0;
  font-size: var(--qn-text-lg);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.channel-row {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.avatar {
  width: 72px;
  height: 72px;
  flex: none;
  border-radius: 50%;
  object-fit: cover;
  background: var(--qn-hover);
}

.avatar.placeholder {
  display: grid;
  place-items: center;
  font-size: 28px;
  font-weight: 700;
  color: var(--qn-text-2);
}

.channel-text {
  min-width: 0;
  display: grid;
  gap: 4px;
}

.channel-name {
  font-size: var(--qn-text-lg);
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.channel-subs,
.meta-line,
.hint {
  color: var(--qn-text-2);
  font-size: var(--qn-text-sm);
  margin: 0;
}

.desc {
  margin: 0;
  color: var(--qn-text-2);
  font-size: var(--qn-text-md);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
  white-space: pre-line;
}

.pill {
  justify-self: start;
  padding: 6px 16px;
  border: 1px solid var(--qn-text-2);
  border-radius: var(--qn-radius-pill);
  font-size: var(--qn-text-sm);
  font-weight: 700;
  transition: border-color var(--qn-dur) var(--qn-ease), transform var(--qn-dur) var(--qn-ease);
}

.pill:hover {
  border-color: var(--qn-text);
  transform: scale(1.04);
}

.text-link {
  color: var(--qn-text-2);
  font-size: var(--qn-text-sm);
  font-weight: 700;
}

.text-link:hover {
  color: var(--qn-text);
  text-decoration: underline;
}

.next-card .row {
  padding: 4px;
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
`;class lt{host=null;bar;panel;root;constructor(e){this.bar=new st({send:e.send,togglePlay:e.togglePlay,openVideo:e.openVideo,toggleQueue:e.toggleQueue,toggleNowView:e.toggleNowView}),this.panel=new rt({openVideo:e.openVideo,openChannel:e.openChannel,showQueue:e.showQueue,close:e.closePanel}),this.root=r("div",{class:"shell"},this.panel.element,this.bar.element),this.panel.element.hidden=!0}get mounted(){return this.host?.isConnected===!0}mount(){if(this.mounted||!document.body)return;document.getElementById(D)?.remove();const e=r("div",{id:D}),t=e.attachShadow({mode:"closed"}),i=new CSSStyleSheet;i.replaceSync(ot),t.adoptedStyleSheets=[i],t.append(this.root);for(const a of["keydown","keyup","keypress"])t.addEventListener(a,s=>s.stopPropagation());document.body.append(e),this.host=e}unmount(){this.host?.remove(),this.host=null}setBarVisible(e){this.bar.element.hidden=!e}setPanel(e,t){this.panel.element.hidden=!e,this.panel.setMode(t),this.bar.setPanelState(e,t)}setChannel(e){this.panel.setChannel(e)}update(e,t=!1){this.bar.update(e,t),this.panel.update(e)}setQueue(e){this.panel.setQueue(e)}}const ct=50,dt=[400,500,600,700].map(n=>({weight:n,file:`/fonts/figtree-latin-${n}-normal.woff2`})),ht=4e3;class ut{constructor(e){this.ctx=e,this.shell=new lt({send:t=>this.send(t),togglePlay:()=>{this.resumable?this.continueResume():this.send({type:"toggle"})},openVideo:t=>{this.resumable&&t===this.resume?.videoId?this.continueResume():B(t,u(this.state)?this.state.videoId:null)},openChannel:t=>Me(t),toggleQueue:()=>{this.panelOpen()&&this.panelMode==="queue"?this.panelMode="now":this.panelMode="queue",this.panelOverride=!0,this.render()},toggleNowView:()=>{this.panelOpen()&&this.panelMode==="now"?this.panelOverride=!1:(this.panelMode="now",this.panelOverride=!0),this.render()},showQueue:()=>{this.panelMode="queue",this.panelOverride=!0,this.render()},closePanel:()=>{this.panelOverride=!1,this.render()}})}ctx;settings=h;page=q(location.href);state=y;resume=null;pendingSeek=null;queue=[];panelOverride=null;panelMode="now";channels=new Map;channelTimer=0;accentProps={};accentObserver=null;healthy=!0;fontsLoaded=!1;queueObserver=null;queueTimer=0;findTimer=0;resizeFrame=0;html=document.documentElement;shell;async start(){const e=g.storage.local;this.settings=await je(e),this.apply(),g.storage.onChanged.addListener((t,i)=>{i!=="local"||!(S in t)||(this.settings=ee(t[S]?.newValue),this.apply())}),this.ctx.addEventListener(window,"message",t=>{if(t.source!==window||t.origin!==location.origin)return;const i=ge(t.data);i&&this.onState(i)});for(const t of qe)this.ctx.addEventListener(document,t,()=>this.onNavigate());this.ctx.addEventListener(window,"wxt:locationchange",()=>this.onNavigate()),this.ctx.addEventListener(document,"fullscreenchange",()=>{this.html.toggleAttribute(H,document.fullscreenElement!==null)}),this.ctx.addEventListener(window,"resize",()=>{cancelAnimationFrame(this.resizeFrame),this.resizeFrame=requestAnimationFrame(()=>this.render())}),this.whenBodyReady(()=>{this.ctx.setTimeout(()=>this.checkHealth(),ht),this.apply(),this.onNavigate(),this.send({type:"hello"})}),this.ctx.onInvalidated(()=>this.teardown())}get active(){return this.settings.enabled&&this.healthy}apply(){if(!this.active){this.teardown();return}this.loadFonts(),this.html.setAttribute(U,"on"),this.html.setAttribute(F,this.settings.skin),this.html.setAttribute(j,this.settings.cardShape),this.applyAccent(),this.html.setAttribute(L,this.page),document.body&&!this.shell.mounted&&(this.shell.mount(),this.paintPlayer(),this.shell.setQueue(this.visibleQueue()),this.paintChannel()),document.body&&this.page==="watch"&&!this.queueObserver&&(this.startQueueWatch(),this.readChannelSoon()),this.render()}teardown(){for(const e of[U,F,j,L,N,z,Q,H])this.html.removeAttribute(e);this.shell.unmount(),this.stopQueueWatch(),window.clearTimeout(this.channelTimer),this.clearAccent()}applyAccent(){const e=this.settings.accent,t=e==="theme"?{}:_e(e,ze(this.settings.skin));this.clearAccent(),this.accentProps=t,this.writeAccent(),Object.keys(t).length>0&&(this.accentObserver=new MutationObserver(()=>{Object.entries(this.accentProps).some(([a,s])=>this.html.style.getPropertyValue(a)!==s)&&this.writeAccent()}),this.accentObserver.observe(this.html,{attributes:!0,attributeFilter:["style"]}))}writeAccent(){for(const[e,t]of Object.entries(this.accentProps))this.html.style.setProperty(e,t)}clearAccent(){this.accentObserver?.disconnect(),this.accentObserver=null;for(const e of Object.keys(this.accentProps))this.html.style.removeProperty(e);this.accentProps={},this.html.getAttribute("style")===""&&this.html.removeAttribute("style")}render(){if(!this.active)return;const e=this.state.presence!=="broken";this.html.setAttribute(z,e?"on":"off"),this.shell.setBarVisible(e);const t=this.panelOpen();this.html.setAttribute(Q,t?"open":"closed"),this.shell.setPanel(t,this.panelMode)}panelOpen(){return this.page==="shorts"?!1:this.panelOverride!==null?this.panelOverride:this.settings.queuePanel==="auto"&&window.innerWidth>=he}onNavigate(){const e=q(location.href);if(this.page=e,this.active)if(this.html.setAttribute(L,e),e==="watch"){const t=new URL(location.href).searchParams.has("list");this.html.setAttribute(N,t?"playlist":"video")}else this.html.removeAttribute(N);e==="watch"&&this.active?(this.startQueueWatch(),this.readChannelSoon()):this.stopQueueWatch(),this.render()}onState(e){const t=e.presence!==this.state.presence,i=this.shownVideoId();this.state=e;const a=be(e);a&&(this.resume=a);const s=this.pendingSeek;if(s){const o=Date.now();xe(e,s,o)?(this.send({type:"seek",time:s.time}),this.pendingSeek=null):(o>s.until||u(e)&&e.videoId===s.videoId&&e.duration>0)&&(this.pendingSeek=null)}this.active&&(this.paintPlayer(),this.shownVideoId()!==i&&(this.shell.setQueue(this.visibleQueue()),this.paintChannel(),this.page==="watch"&&this.readChannelSoon()),t&&(e.presence==="broken"&&console.warn("[Qnook] YouTube player API not found; player bar hidden."),this.render()))}get resumable(){return!u(this.state)&&this.resume!==null}shownVideoId(){return u(this.state)?this.state.videoId:this.resume?.videoId??null}paintPlayer(){this.resumable&&this.resume?this.shell.update(we(this.resume),!0):this.shell.update(u(this.state)?this.state:{...this.state,videoId:null})}continueResume(){const e=this.resume;e&&(this.pendingSeek={videoId:e.videoId,time:e.time,until:Date.now()+2e4},B(e.videoId,null,e.time))}send(e){window.postMessage(ve(e),location.origin)}visibleQueue(){const e=this.shownVideoId();return this.queue.filter(t=>t.videoId!==e)}paintChannel(){const e=this.shownVideoId();this.shell.setChannel(e?this.channels.get(e)??null:null)}readChannelSoon(){window.clearTimeout(this.channelTimer);let e=0;const t=()=>{const i=new URL(location.href).searchParams.get("v");if(!i||q(location.href)!=="watch")return;const a=Ne(i),s=u(this.state)&&this.state.videoId===i?this.state.author:"",o=a&&(s?a.name===s:e>=3);if(a&&o){if(this.channels.set(i,a),this.channels.size>ct){const l=this.channels.keys().next().value;l&&this.channels.delete(l)}this.paintChannel(),e<8&&(!a.description||!a.subscribers||!a.avatarUrl)&&(e+=1,this.channelTimer=this.ctx.setTimeout(t,1500));return}e+=1,e<15&&(this.channelTimer=this.ctx.setTimeout(t,700))};t()}startQueueWatch(){this.stopQueueWatch();let e=0;const t=()=>{const i=document.querySelector(c.watchSecondary);if(!i){e+=1,e<20&&(this.findTimer=this.ctx.setTimeout(t,500));return}this.readQueue(),this.queueObserver=new MutationObserver(()=>{window.clearTimeout(this.queueTimer),this.queueTimer=this.ctx.setTimeout(()=>this.readQueue(),400)}),this.queueObserver.observe(i,{childList:!0,subtree:!0})};t()}stopQueueWatch(){this.queueObserver?.disconnect(),this.queueObserver=null,window.clearTimeout(this.queueTimer),window.clearTimeout(this.findTimer)}readQueue(){const e=Ee();e.length!==0&&(this.queue=e,this.shell.setQueue(this.visibleQueue()))}whenBodyReady(e){document.body?e():this.ctx.addEventListener(document,"DOMContentLoaded",e,{once:!0})}checkHealth(){const e=Te();(!e.app||!e.pageManager)&&(console.warn("[Qnook] YouTube desktop layout not found; leaving this page unchanged.",e),this.healthy=!1,this.teardown())}loadFonts(){if(!this.fontsLoaded){this.fontsLoaded=!0;for(const{weight:e,file:t}of dt){const i=g.runtime.getURL(t),a=new FontFace("Figtree",`url("${i}") format("woff2")`,{weight:String(e),display:"swap"});document.fonts.add(a),a.load().catch(()=>{})}}}}const pt={matches:["https://www.youtube.com/*"],runAt:"document_start",main(n){/^\/(embed|live_chat|tv)(\/|$)/.test(location.pathname)||new ut(n).start()}};function E(n,...e){}const ft={debug:(...n)=>E(console.debug,...n),log:(...n)=>E(console.log,...n),warn:(...n)=>E(console.warn,...n),error:(...n)=>E(console.error,...n)};var oe=class de extends Event{static EVENT_NAME=_("wxt:locationchange");constructor(e,t){super(de.EVENT_NAME,{}),this.newUrl=e,this.oldUrl=t}};function _(n){return`${g?.runtime?.id}:youtube:${n}`}const mt=typeof globalThis.navigation?.addEventListener=="function";function gt(n){let e,t=!1;return{run(){t||(t=!0,e=new URL(location.href),mt?globalThis.navigation.addEventListener("navigate",i=>{const a=new URL(i.destination.url);a.href!==e.href&&(window.dispatchEvent(new oe(a,e)),e=a)},{signal:n.signal}):n.setInterval(()=>{const i=new URL(location.href);i.href!==e.href&&(window.dispatchEvent(new oe(i,e)),e=i)},1e3))}}}var vt=class w{static SCRIPT_STARTED_MESSAGE_TYPE=_("wxt:content-script-started");id;abortController;locationWatcher=gt(this);constructor(e,t){this.contentScriptName=e,this.options=t,this.id=Math.random().toString(36).slice(2),this.abortController=new AbortController,this.stopOldScripts(),this.listenForNewerScripts()}get signal(){return this.abortController.signal}abort(e){return this.abortController.abort(e)}get isInvalid(){return g.runtime?.id==null&&this.notifyInvalidated(),this.signal.aborted}get isValid(){return!this.isInvalid}onInvalidated(e){return this.signal.addEventListener("abort",e),()=>this.signal.removeEventListener("abort",e)}block(){return new Promise(()=>{})}setInterval(e,t){const i=setInterval(()=>{this.isValid&&e()},t);return this.onInvalidated(()=>clearInterval(i)),i}setTimeout(e,t){const i=setTimeout(()=>{this.isValid&&e()},t);return this.onInvalidated(()=>clearTimeout(i)),i}requestAnimationFrame(e){const t=requestAnimationFrame((...i)=>{this.isValid&&e(...i)});return this.onInvalidated(()=>cancelAnimationFrame(t)),t}requestIdleCallback(e,t){const i=requestIdleCallback((...a)=>{this.signal.aborted||e(...a)},t);return this.onInvalidated(()=>cancelIdleCallback(i)),i}addEventListener(e,t,i,a){t==="wxt:locationchange"&&this.isValid&&this.locationWatcher.run(),e.addEventListener?.(t.startsWith("wxt:")?_(t):t,i,{...a,signal:this.signal})}notifyInvalidated(){this.abort("Content script context invalidated"),ft.debug(`Content script "${this.contentScriptName}" context invalidated`)}stopOldScripts(){document.dispatchEvent(new CustomEvent(w.SCRIPT_STARTED_MESSAGE_TYPE,{detail:{contentScriptName:this.contentScriptName,messageId:this.id}})),this.options?.noScriptStartedPostMessage||window.postMessage({type:w.SCRIPT_STARTED_MESSAGE_TYPE,contentScriptName:this.contentScriptName,messageId:this.id},"*")}verifyScriptStartedEvent(e){const t=e.detail?.contentScriptName===this.contentScriptName,i=e.detail?.messageId===this.id;return t&&!i}listenForNewerScripts(){const e=t=>{!(t instanceof CustomEvent)||!this.verifyScriptStartedEvent(t)||this.notifyInvalidated()};document.addEventListener(w.SCRIPT_STARTED_MESSAGE_TYPE,e),this.onInvalidated(()=>document.removeEventListener(w.SCRIPT_STARTED_MESSAGE_TYPE,e))}};function xt(){}function T(n,...e){}const bt={debug:(...n)=>T(console.debug,...n),log:(...n)=>T(console.log,...n),warn:(...n)=>T(console.warn,...n),error:(...n)=>T(console.error,...n)};return(async()=>{try{const{main:n,...e}=pt;return await n(new vt("youtube",e))}catch(n){throw bt.error('The content script "youtube" crashed on startup!',n),n}})()})();
