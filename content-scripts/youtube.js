(function(){"use strict";const g=globalThis.browser?.runtime?.id?globalThis.browser:globalThis.chrome;function ot(n){return n}const O="data-qnook",$="data-qnook-skin",C="data-qnook-page",_="data-qnook-bar",U="data-qnook-panel",Q="data-qnook-fs",z="data-qnook-cards",L="data-qnook-watch",F="qnook-shell",ae=1200,se=20,H="qnook/1",y={presence:"none",videoId:null,title:"",author:"",status:"unstarted",time:0,duration:0,bufferedEnd:0,volume:100,muted:!1,rate:1,isAd:!1,isLive:!1,captionsAvailable:!1,captionsOn:!1,miniplayerAvailable:!1},N=[.75,1,1.25,1.5,1.75,2],re=["unstarted","ended","playing","paused","buffering","cued"],oe=["none","ok","broken"],le=/^[A-Za-z0-9_-]{11}$/;function D(n){return typeof n=="object"&&n!==null&&!Array.isArray(n)}function v(n,e,t){return typeof n=="number"&&Number.isFinite(n)&&n>=e&&n<=t}function x(n){return typeof n=="string"&&le.test(n)}function de(n){if(!D(n)||n.ns!==H||n.to!=="isolated"||!D(n.state))return null;const e=n.state;if(!oe.includes(e.presence)||!re.includes(e.status)||e.videoId!==null&&!x(e.videoId)||typeof e.title!="string"||typeof e.author!="string")return null;const t=3600*24*7;if(!v(e.time,0,t)||!v(e.duration,0,t)||!v(e.bufferedEnd,0,t)||!v(e.volume,0,100)||!v(e.rate,.0625,16))return null;for(const i of["muted","isAd","isLive","captionsAvailable","captionsOn","miniplayerAvailable"])if(typeof e[i]!="boolean")return null;return{presence:e.presence,videoId:e.videoId,title:e.title.slice(0,300),author:e.author.slice(0,200),status:e.status,time:e.time,duration:e.duration,bufferedEnd:e.bufferedEnd,volume:e.volume,muted:e.muted,rate:e.rate,isAd:e.isAd,isLive:e.isLive,captionsAvailable:e.captionsAvailable,captionsOn:e.captionsOn,miniplayerAvailable:e.miniplayerAvailable}}function ce(n){return{ns:H,to:"main",command:n}}function u(n){return n.presence==="ok"&&n.videoId!==null&&n.title.trim()!==""}function ue(n){return!u(n)||n.isAd||n.isLive||n.videoId===null?null:{videoId:n.videoId,title:n.title,author:n.author,time:n.time,duration:n.duration}}function he(n){return{...y,presence:"ok",videoId:n.videoId,title:n.title,author:n.author,status:"paused",time:n.time,duration:n.duration}}function pe(n,e=0){if(!x(n))return"/";const t=e>5?`&t=${Math.floor(e)}s`:"";return`/watch?v=${encodeURIComponent(n)}${t}`}function me(n,e,t){return!e||t>e.until||!u(n)||n.videoId!==e.videoId||n.isAd||n.duration<=0||e.time>=n.duration-2?!1:n.time<e.time-3}const l={app:"ytd-app",pageManager:"ytd-page-manager",guide:"#guide",watchSecondary:"ytd-watch-flexy #secondary",upNextItem:"ytd-compact-video-renderer, yt-lockup-view-model",miniplayerExpand:".ytp-miniplayer-expand-watch-page-button",owner:"ytd-watch-metadata #owner, ytd-video-owner-renderer",ownerAvatar:"#avatar img, yt-img-shadow img, img",ownerName:"ytd-channel-name a, ytd-channel-name #text, #channel-name a",ownerLink:'a[href^="/@"], a[href^="/channel/"], a[href^="/c/"], a[href^="/user/"]',ownerSubs:"#owner-sub-count",watchInfo:"ytd-watch-metadata #info, ytd-watch-info-text #info",watchDescription:"ytd-watch-metadata #attributed-snippet-text, ytd-watch-metadata #description-inline-expander yt-attributed-string, ytd-text-inline-expander yt-attributed-string"},fe=["yt-navigate-finish","yt-page-data-updated"];function q(n){let e;try{e=new URL(n,"https://www.youtube.com")}catch{return"other"}const t=e.pathname;return t==="/"||t===""?"home":t==="/watch"?"watch":t==="/results"?"search":t==="/playlist"?"playlist":t.startsWith("/shorts/")?"shorts":/^\/(@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+)(\/.*)?$/.test(t)?"channel":"other"}function ge(n){if(!n)return null;try{const e=new URL(n,"https://www.youtube.com");if(e.pathname!=="/watch")return null;const t=e.searchParams.get("v");return x(t)?t:null}catch{return null}}function f(n){return(n??"").replace(/\s+/g," ").trim()}function ve(n,e){const t=n.querySelector("#video-title")??n.querySelector("h3")??n.querySelector('[class*="title"]');return f(t?.textContent)||f(e.title)||f(e.getAttribute("aria-label"))}function we(n){const e=n.querySelector("ytd-channel-name #text")??n.querySelector("ytd-channel-name")??n.querySelector('[class*="metadata"] [class*="metadata-text"]');return f(e?.textContent)}function be(n=document){const e=n.querySelector(l.watchSecondary);if(!e)return[];const t=[],i=new Set;for(const a of e.querySelectorAll(l.upNextItem)){if(a.parentElement?.closest(l.upNextItem))continue;const r=a.querySelector('a[href*="/watch?v="]'),o=ge(r?.getAttribute("href"));if(!r||!o||i.has(o))continue;const d=ve(a,r);if(d&&(i.add(o),t.push({videoId:o,title:d,channel:we(a)}),t.length>=se))break}return t}function ye(n=document){return{app:n.querySelector(l.app)!==null,pageManager:n.querySelector(l.pageManager)!==null,guide:n.querySelector(l.guide)!==null}}function j(n,e,t=0){if(!x(n))return;const i=q(location.href)==="watch",a=new URL(location.href).searchParams.get("v");if(i&&a===n)return;const r=document.querySelector(l.miniplayerExpand);if(n===e&&r&&r.getClientRects().length>0){r.click();return}const o=document.querySelector(`ytd-app a[href^="/watch?v=${n}"]`);if(o){o.click();return}location.assign(pe(n,t))}const xe=/^\/(@[^/?#\s]+|channel\/[\w-]+|c\/[^/?#\s]+|user\/[^/?#\s]+)$/,qe=[".ggpht.com",".googleusercontent.com",".ytimg.com"];function W(n){if(!n)return null;try{const e=new URL(n,"https://www.youtube.com");return e.origin!=="https://www.youtube.com"?null:xe.test(e.pathname)?e.pathname:null}catch{return null}}function ke(n,e=240){if(!n)return null;try{const t=new URL(n,"https://www.youtube.com");return t.protocol!=="https:"||!qe.some(i=>t.hostname.endsWith(i))?null:t.href.replace(/=s\d+(-|$)/,`=s${e}$1`)}catch{return null}}function M(n,e){const t=f(n).replace(/\s*(…|\.\.\.)?\s*(more|Show less)$/i,"");return t.length>e?`${t.slice(0,e-1).trimEnd()}\u2026`:t}function Se(n,e=document){const t=e.querySelector(l.owner);if(!t)return null;const i=f(t.querySelector(l.ownerName)?.textContent);if(!i)return null;const a=t.querySelector(l.ownerLink),r=t.querySelector(l.ownerAvatar);return{videoId:n,name:i,path:W(a?.getAttribute("href")),avatarUrl:ke(r?.getAttribute("src")),subscribers:M(t.querySelector(l.ownerSubs)?.textContent??"",60),info:M(e.querySelector(l.watchInfo)?.textContent??"",120),description:M(e.querySelector(l.watchDescription)?.textContent??"",400)}}function Ae(n){const e=W(n);if(!e)return;const t=document.querySelector(`ytd-app a[href="${CSS.escape(e)}"]`);if(t){t.click();return}location.assign(e)}const Ee=[{id:"grove-1",name:"Grove",version:"1.0.0",description:"Black and charcoal with a green accent and square cards."},{id:"dusk-1",name:"Dusk",version:"1.0.0",description:"The 0.1 look: near-black with a warm amber accent."}],Te="grove-1";function Ie(n){return typeof n=="string"&&Ee.some(e=>e.id===n)}const k="qnook.settings",S=2,h={schema:S,enabled:!0,skin:Te,queuePanel:"auto",cardShape:"square"},Ce={1:n=>({...n,schema:2,skin:n.skin==="dusk-1"?"grove-1":n.skin,cardShape:"square"})};function Le(n){return typeof n=="object"&&n!==null&&!Array.isArray(n)}function G(n){if(!Le(n))return{...h};let e=n,t=typeof e.schema=="number"?e.schema:0;if(t>S)return{...h};for(;t<S;){const i=Ce[t];if(!i)break;e=i(e),t+=1}return{schema:S,enabled:typeof e.enabled=="boolean"?e.enabled:h.enabled,skin:Ie(e.skin)?e.skin:h.skin,queuePanel:e.queuePanel==="auto"||e.queuePanel==="hidden"?e.queuePanel:h.queuePanel,cardShape:e.cardShape==="square"||e.cardShape==="wide"?e.cardShape:h.cardShape}}async function Ne(n){try{const e=await n.get(k);return G(e[k])}catch(e){return console.warn("[Qnook] Could not read settings; using defaults.",e),{...h}}}const Me={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};const B=([n,e,t])=>{const i=document.createElementNS("http://www.w3.org/2000/svg",n);return Object.keys(e).forEach(a=>{i.setAttribute(a,String(e[a]))}),t?.length&&t.forEach(a=>{const r=B(a);i.appendChild(r)}),i},Pe=(n,e={})=>{const i={...Me,...e};return B(["svg",i,n])};const Ve=[["rect",{width:"18",height:"14",x:"3",y:"5",rx:"2",ry:"2"}],["path",{d:"M7 15h4m4 0h2M7 11h2m4 0h4"}]];const Re=[["path",{d:"M16 5H3"}],["path",{d:"M11 12H3"}],["path",{d:"M11 19H3"}],["path",{d:"M21 16V5"}],["circle",{cx:"18",cy:"16",r:"3"}]];const Oe=[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]];const $e=[["rect",{x:"14",y:"3",width:"5",height:"18",rx:"1"}],["rect",{x:"5",y:"3",width:"5",height:"18",rx:"1"}]];const _e=[["path",{d:"M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4"}],["rect",{width:"10",height:"7",x:"12",y:"13",rx:"2"}]];const K=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];const Ue=[["path",{d:"M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"}],["path",{d:"M3 20V4"}]];const Qe=[["path",{d:"M21 4v16"}],["path",{d:"M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"}]];const ze=[["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}],["path",{d:"M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z"}]];const Y=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]];const Fe=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}]];const He=[["path",{d:"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z"}],["path",{d:"m16.5 14.5 5-5"}],["path",{d:"m16.5 9.5 5 5"}]];const De=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];function s(n,e={},...t){const i=document.createElement(n);for(const[a,r]of Object.entries(e))r==null||r===!1||i.setAttribute(a,r===!0?"":String(r));for(const a of t)a==null||a===!1||i.append(typeof a=="string"?document.createTextNode(a):a);return i}function X(n,e=20){return Pe(n,{width:e,height:e,"stroke-width":2,"aria-hidden":"true",focusable:"false"})}function J(n,e,t=20){n.querySelector("svg")?.remove(),n.prepend(X(e,t))}function c(n,e,t={},i=20){const a=s("button",{type:"button","aria-label":n,title:n,...t});return a.append(X(e,i)),a}function p(n){if(!Number.isFinite(n)||n<0)return"0:00";const e=Math.floor(n),t=Math.floor(e/3600),i=Math.floor(e%3600/60),a=e%60,r=String(a).padStart(2,"0");return t>0?`${t}:${String(i).padStart(2,"0")}:${r}`:`${i}:${r}`}function je(n){return`${Number.isInteger(n)?n.toFixed(0):String(n)}\xD7`}function Z(n,e,t){return Math.min(t,Math.max(e,n))}function P(n){return`https://i.ytimg.com/vi/${encodeURIComponent(n)}/mqdefault.jpg`}const w=1e3;class We{constructor(e){this.actions=e,this.element=s("footer",{class:"bar",role:"region","aria-label":"Player"},s("div",{class:"now"},this.thumb,s("div",{class:"meta"},this.title,this.author)),s("div",{class:"center"},s("div",{class:"controls"},this.prev,this.play,this.next),s("div",{class:"progress"},this.elapsed,this.seek,this.total)),s("div",{class:"side"},this.rate,this.nowView,this.captions,this.queue,s("div",{class:"vol"},this.mute,this.volume),this.miniplayer,this.fullscreen)),this.play.addEventListener("click",()=>e.togglePlay()),this.miniplayer.addEventListener("click",()=>e.send({type:"miniplayer"})),this.prev.addEventListener("click",()=>e.send({type:"prev"})),this.next.addEventListener("click",()=>e.send({type:"next"})),this.captions.addEventListener("click",()=>e.send({type:"captions"})),this.fullscreen.addEventListener("click",()=>e.send({type:"fullscreen"})),this.queue.addEventListener("click",()=>e.toggleQueue()),this.nowView.addEventListener("click",()=>e.toggleNowView()),this.title.addEventListener("click",()=>{this.state.videoId&&e.openVideo(this.state.videoId)}),this.rate.addEventListener("click",()=>{const t=N.indexOf(this.state.rate),i=N[(t+1)%N.length]??1;e.send({type:"rate",value:i})}),this.mute.addEventListener("click",()=>{e.send({type:"mute",muted:!(this.state.muted||this.state.volume===0)})}),this.volume.addEventListener("input",()=>{const t=Number(this.volume.value);this.paintVolume(t,t===0),e.send({type:"volume",value:t})}),this.seek.addEventListener("input",()=>{this.seeking=!0;const t=Number(this.seek.value)/w*this.state.duration;this.elapsed.textContent=p(t),this.paintSeek(Number(this.seek.value)/w,this.state.bufferedEnd/(this.state.duration||1))}),this.seek.addEventListener("change",()=>{const t=Number(this.seek.value)/w*this.state.duration;this.seeking=!1,e.send({type:"seek",time:t})}),this.update(y)}actions;element;state=y;seeking=!1;thumb=s("img",{class:"thumb",alt:"",width:56,height:56,decoding:"async"});title=s("button",{type:"button",class:"title"});author=s("div",{class:"author"});prev=c("Previous",Ue,{class:"ghost"});play=c("Play",K,{class:"play"},18);next=c("Next",Qe,{class:"ghost"});elapsed=s("span",{class:"time","aria-hidden":"true"},"0:00");total=s("span",{class:"time total"},"0:00");seek=s("input",{type:"range",class:"seek",min:0,max:w,step:1,value:0,"aria-label":"Seek"});rate=s("button",{type:"button",class:"ghost text","aria-label":"Playback speed"},"1\xD7");captions=c("Captions",Ve,{class:"ghost","aria-pressed":"false"});nowView=c("Now playing view",ze,{class:"ghost","aria-pressed":"false"});queue=c("Queue",Re,{class:"ghost","aria-pressed":"false"});mute=c("Mute",Y,{class:"ghost"});volume=s("input",{type:"range",class:"volume",min:0,max:100,step:1,value:100,"aria-label":"Volume"});miniplayer=c("Mini player: keep watching while you browse",_e,{class:"ghost"});fullscreen=c("Full screen",Oe,{class:"ghost"});setPanelState(e,t){this.queue.setAttribute("aria-pressed",String(e&&t==="queue")),this.nowView.setAttribute("aria-pressed",String(e&&t==="now"))}update(e,t=!1){const i=this.state.videoId;this.state=e;const a=e.presence==="ok"&&e.videoId!==null,r=a&&!t;this.element.toggleAttribute("data-idle",!a),this.element.toggleAttribute("data-resume",t),this.element.toggleAttribute("data-ad",e.isAd),a&&e.videoId!==i&&(this.thumb.src=P(e.videoId)),this.thumb.hidden=!a,this.title.textContent=a?e.title:"Nothing playing",this.title.disabled=!a,this.title.setAttribute("aria-label",a?`Open ${e.title||"video"}`:"Nothing playing"),this.author.textContent=a?t?`Stopped at ${p(e.time)}. Press play to continue.`:e.isAd?"Advertisement":e.author:"Pick a video to start";const o=e.status==="playing"||e.status==="buffering";J(this.play,o?$e:K,18);const d=t?`Continue from ${p(e.time)}`:o?"Pause":"Play";this.play.setAttribute("aria-label",d),this.play.title=d,this.play.disabled=!a;for(const m of[this.prev,this.next])m.disabled=!r;this.prev.disabled||=e.isAd,this.next.disabled||=e.isAd;const T=r&&!e.isAd&&!e.isLive&&e.duration>0;if(this.seek.disabled=!T,!this.seeking){const m=e.duration>0?Z(e.time/e.duration,0,1):0,I=e.duration>0?Z(e.bufferedEnd/e.duration,0,1):0;this.seek.value=String(Math.round(m*w)),this.paintSeek(e.isLive?1:m,I),this.elapsed.textContent=p(e.time),this.seek.setAttribute("aria-valuetext",`${p(e.time)} of ${p(e.duration)}`)}this.total.textContent=e.isAd?"Ad":e.isLive?"LIVE":p(e.duration),this.total.toggleAttribute("data-badge",e.isAd||e.isLive),this.rate.textContent=je(e.rate),this.rate.disabled=!r||e.isAd,this.captions.disabled=!r||!e.captionsAvailable,this.captions.setAttribute("aria-pressed",String(e.captionsOn)),this.miniplayer.disabled=!r||!e.miniplayerAvailable,this.fullscreen.disabled=!r,r&&(this.paintVolume(e.volume,e.muted||e.volume===0),document.activeElement!==this.volume&&(this.volume.value=String(Math.round(e.volume))))}paintSeek(e,t){this.seek.style.setProperty("--played",`${(e*100).toFixed(2)}%`),this.seek.style.setProperty("--buffered",`${(Math.max(e,t)*100).toFixed(2)}%`)}paintVolume(e,t){J(this.mute,t?He:e<50?Fe:Y),this.mute.setAttribute("aria-label",t?"Unmute":"Mute"),this.mute.title=t?"Unmute":"Mute",this.volume.style.setProperty("--played",`${t?0:e}%`),this.volume.style.setProperty("--buffered",`${t?0:e}%`)}}function V(n,e,t,i=""){return s("button",{type:"button",class:`row ${i}`.trim(),"aria-label":t?`${e}, ${t}`:e},s("img",{class:"row-thumb",src:P(n),alt:"",width:48,height:48,loading:"lazy",decoding:"async"}),s("span",{class:"row-text"},s("span",{class:"row-title"},e),s("span",{class:"row-sub"},t)))}class Ge{constructor(e){this.actions=e;const t=c("Close side panel",De,{class:"ghost"},18);t.addEventListener("click",()=>e.close()),this.queueView.append(this.queueNow,s("h3",{},"Next up"),this.list,this.empty),this.element=s("aside",{class:"panel","aria-label":"Side panel"},s("header",{class:"panel-head"},this.heading,t),s("div",{class:"panel-body"},this.nowView,this.queueView)),this.setMode("now")}actions;element;mode="now";state=null;channel=null;queue=[];heading=s("h2",{class:"tab"},"Now playing");nowView=s("div",{class:"view now-view"});queueView=s("div",{class:"view queue-view"});queueNow=s("section",{class:"np","aria-label":"Now playing"});list=s("ol",{class:"queue"});empty=s("p",{class:"empty"},"Open a video and its up-next list appears here, even after you browse away.");nowKey="";queueKey="";setMode(e){this.mode=e,this.heading.textContent=e==="now"?"Now playing":"Queue",this.nowView.hidden=e!=="now",this.queueView.hidden=e!=="queue"}update(e){this.state=e,this.renderQueueNow(),this.renderNow()}setChannel(e){this.channel=e,this.renderNow()}setQueue(e){this.queue=e,this.renderNow();const t=e.map(a=>a.videoId).join(",");if(t===this.queueKey)return;this.queueKey=t;const i=e.map(a=>{const r=V(a.videoId,a.title,a.channel);return r.addEventListener("click",()=>this.actions.openVideo(a.videoId)),s("li",{},r)});this.list.replaceChildren(...i),this.empty.hidden=e.length>0}renderQueueNow(){const e=this.state,t=e&&e.presence==="ok"?e.videoId:null;if(this.queueNow.hidden=!t,!e||!t){this.queueNow.replaceChildren();return}const i=V(t,e.title,e.isAd?"Advertisement":e.author,"current");i.addEventListener("click",()=>this.actions.openVideo(t)),this.queueNow.replaceChildren(s("h3",{},"Now playing"),i)}renderNow(){const e=this.state,t=e&&e.presence==="ok"?e.videoId:null,i=this.channel&&this.channel.videoId===t?this.channel:null,a=this.queue[0]??null,r=JSON.stringify([t,e?.title,e?.author,e?.isAd,i,a?.videoId]);if(r===this.nowKey)return;if(this.nowKey=r,!e||!t){this.nowView.replaceChildren(s("p",{class:"empty"},"Nothing is playing. Pick a video and its channel and details show here."));return}const o=[],d=s("button",{type:"button",class:"cover-button","aria-label":`Open ${e.title}`},s("img",{class:"cover",src:P(t),alt:"",decoding:"async"}));d.addEventListener("click",()=>this.actions.openVideo(t)),o.push(d);const T=s("button",{type:"button",class:"np-title"},e.title);T.addEventListener("click",()=>this.actions.openVideo(t));const m=e.isAd?"Advertisement":i?.name||e.author,I=i?.path?s("button",{type:"button",class:"np-author link"},m):s("div",{class:"np-author"},m);if(i?.path&&I.addEventListener("click",()=>this.actions.openChannel(i.path)),o.push(s("div",{class:"np-head"},T,I)),e.isAd||o.push(this.channelCard(i,e.author)),i&&(i.info||i.description)&&o.push(s("section",{class:"card about-video","aria-label":"About this video"},s("h3",{class:"card-label"},"About this video"),i.info?s("p",{class:"meta-line"},i.info):null,i.description?s("p",{class:"desc"},i.description):null)),a){const te=s("button",{type:"button",class:"text-link"},"Open queue");te.addEventListener("click",()=>this.actions.showQueue());const ne=V(a.videoId,a.title,a.channel);ne.addEventListener("click",()=>this.actions.openVideo(a.videoId)),o.push(s("section",{class:"card next-card","aria-label":"Next in queue"},s("div",{class:"card-top"},s("h3",{class:"card-label"},"Next in queue"),te),ne))}this.nowView.replaceChildren(...o)}channelCard(e,t){const i=e?.name||t||"This channel",a=e?.avatarUrl?s("img",{class:"avatar",src:e.avatarUrl,alt:"",width:72,height:72,decoding:"async"}):s("div",{class:"avatar placeholder","aria-hidden":"true"},i.slice(0,1).toUpperCase()),r=s("section",{class:"card channel-card","aria-label":"About the channel"},s("h3",{class:"card-label"},"About the channel"),s("div",{class:"channel-row"},a,s("div",{class:"channel-text"},s("div",{class:"channel-name"},i),e?.subscribers?s("div",{class:"channel-subs"},e.subscribers):null)));if(e?.path){const o=s("button",{type:"button",class:"pill"},"View channel");o.addEventListener("click",()=>this.actions.openChannel(e.path)),r.append(o)}else e||r.append(s("p",{class:"hint"},"Channel details appear once the video\u2019s page has loaded."));return r}}const Be=String.raw`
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
  color: var(--qn-accent);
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
`;class Ke{host=null;bar;panel;root;constructor(e){this.bar=new We({send:e.send,togglePlay:e.togglePlay,openVideo:e.openVideo,toggleQueue:e.toggleQueue,toggleNowView:e.toggleNowView}),this.panel=new Ge({openVideo:e.openVideo,openChannel:e.openChannel,showQueue:e.showQueue,close:e.closePanel}),this.root=s("div",{class:"shell"},this.panel.element,this.bar.element),this.panel.element.hidden=!0}get mounted(){return this.host?.isConnected===!0}mount(){if(this.mounted||!document.body)return;document.getElementById(F)?.remove();const e=s("div",{id:F}),t=e.attachShadow({mode:"closed"}),i=new CSSStyleSheet;i.replaceSync(Be),t.adoptedStyleSheets=[i],t.append(this.root);for(const a of["keydown","keyup","keypress"])t.addEventListener(a,r=>r.stopPropagation());document.body.append(e),this.host=e}unmount(){this.host?.remove(),this.host=null}setBarVisible(e){this.bar.element.hidden=!e}setPanel(e,t){this.panel.element.hidden=!e,this.panel.setMode(t),this.bar.setPanelState(e,t)}setChannel(e){this.panel.setChannel(e)}update(e,t=!1){this.bar.update(e,t),this.panel.update(e)}setQueue(e){this.panel.setQueue(e)}}const Ye=50,Xe=[400,500,600,700].map(n=>({weight:n,file:`/fonts/figtree-latin-${n}-normal.woff2`})),Je=4e3;class Ze{constructor(e){this.ctx=e,this.shell=new Ke({send:t=>this.send(t),togglePlay:()=>{this.resumable?this.continueResume():this.send({type:"toggle"})},openVideo:t=>{this.resumable&&t===this.resume?.videoId?this.continueResume():j(t,u(this.state)?this.state.videoId:null)},openChannel:t=>Ae(t),toggleQueue:()=>{this.panelOpen()&&this.panelMode==="queue"?this.panelMode="now":this.panelMode="queue",this.panelOverride=!0,this.render()},toggleNowView:()=>{this.panelOpen()&&this.panelMode==="now"?this.panelOverride=!1:(this.panelMode="now",this.panelOverride=!0),this.render()},showQueue:()=>{this.panelMode="queue",this.panelOverride=!0,this.render()},closePanel:()=>{this.panelOverride=!1,this.render()}})}ctx;settings=h;page=q(location.href);state=y;resume=null;pendingSeek=null;queue=[];panelOverride=null;panelMode="now";channels=new Map;channelTimer=0;healthy=!0;fontsLoaded=!1;queueObserver=null;queueTimer=0;findTimer=0;resizeFrame=0;html=document.documentElement;shell;async start(){const e=g.storage.local;this.settings=await Ne(e),this.apply(),g.storage.onChanged.addListener((t,i)=>{i!=="local"||!(k in t)||(this.settings=G(t[k]?.newValue),this.apply())}),this.ctx.addEventListener(window,"message",t=>{if(t.source!==window||t.origin!==location.origin)return;const i=de(t.data);i&&this.onState(i)});for(const t of fe)this.ctx.addEventListener(document,t,()=>this.onNavigate());this.ctx.addEventListener(window,"wxt:locationchange",()=>this.onNavigate()),this.ctx.addEventListener(document,"fullscreenchange",()=>{this.html.toggleAttribute(Q,document.fullscreenElement!==null)}),this.ctx.addEventListener(window,"resize",()=>{cancelAnimationFrame(this.resizeFrame),this.resizeFrame=requestAnimationFrame(()=>this.render())}),this.whenBodyReady(()=>{this.ctx.setTimeout(()=>this.checkHealth(),Je),this.apply(),this.onNavigate(),this.send({type:"hello"})}),this.ctx.onInvalidated(()=>this.teardown())}get active(){return this.settings.enabled&&this.healthy}apply(){if(!this.active){this.teardown();return}this.loadFonts(),this.html.setAttribute(O,"on"),this.html.setAttribute($,this.settings.skin),this.html.setAttribute(z,this.settings.cardShape),this.html.setAttribute(C,this.page),document.body&&!this.shell.mounted&&(this.shell.mount(),this.paintPlayer(),this.shell.setQueue(this.visibleQueue()),this.paintChannel()),document.body&&this.page==="watch"&&!this.queueObserver&&(this.startQueueWatch(),this.readChannelSoon()),this.render()}teardown(){for(const e of[O,$,z,C,L,_,U,Q])this.html.removeAttribute(e);this.shell.unmount(),this.stopQueueWatch(),window.clearTimeout(this.channelTimer)}render(){if(!this.active)return;const e=this.state.presence!=="broken";this.html.setAttribute(_,e?"on":"off"),this.shell.setBarVisible(e);const t=this.panelOpen();this.html.setAttribute(U,t?"open":"closed"),this.shell.setPanel(t,this.panelMode)}panelOpen(){return this.page==="shorts"?!1:this.panelOverride!==null?this.panelOverride:this.settings.queuePanel==="auto"&&window.innerWidth>=ae}onNavigate(){const e=q(location.href);if(this.page=e,this.active)if(this.html.setAttribute(C,e),e==="watch"){const t=new URL(location.href).searchParams.has("list");this.html.setAttribute(L,t?"playlist":"video")}else this.html.removeAttribute(L);e==="watch"&&this.active?(this.startQueueWatch(),this.readChannelSoon()):this.stopQueueWatch(),this.render()}onState(e){const t=e.presence!==this.state.presence,i=this.shownVideoId();this.state=e;const a=ue(e);a&&(this.resume=a);const r=this.pendingSeek;if(r){const o=Date.now();me(e,r,o)?(this.send({type:"seek",time:r.time}),this.pendingSeek=null):(o>r.until||u(e)&&e.videoId===r.videoId&&e.duration>0)&&(this.pendingSeek=null)}this.active&&(this.paintPlayer(),this.shownVideoId()!==i&&(this.shell.setQueue(this.visibleQueue()),this.paintChannel(),this.page==="watch"&&this.readChannelSoon()),t&&(e.presence==="broken"&&console.warn("[Qnook] YouTube player API not found; player bar hidden."),this.render()))}get resumable(){return!u(this.state)&&this.resume!==null}shownVideoId(){return u(this.state)?this.state.videoId:this.resume?.videoId??null}paintPlayer(){this.resumable&&this.resume?this.shell.update(he(this.resume),!0):this.shell.update(u(this.state)?this.state:{...this.state,videoId:null})}continueResume(){const e=this.resume;e&&(this.pendingSeek={videoId:e.videoId,time:e.time,until:Date.now()+2e4},j(e.videoId,null,e.time))}send(e){window.postMessage(ce(e),location.origin)}visibleQueue(){const e=this.shownVideoId();return this.queue.filter(t=>t.videoId!==e)}paintChannel(){const e=this.shownVideoId();this.shell.setChannel(e?this.channels.get(e)??null:null)}readChannelSoon(){window.clearTimeout(this.channelTimer);let e=0;const t=()=>{const i=new URL(location.href).searchParams.get("v");if(!i||q(location.href)!=="watch")return;const a=Se(i),r=u(this.state)&&this.state.videoId===i?this.state.author:"",o=a&&(r?a.name===r:e>=3);if(a&&o){if(this.channels.set(i,a),this.channels.size>Ye){const d=this.channels.keys().next().value;d&&this.channels.delete(d)}this.paintChannel(),e<8&&(!a.description||!a.subscribers||!a.avatarUrl)&&(e+=1,this.channelTimer=this.ctx.setTimeout(t,1500));return}e+=1,e<15&&(this.channelTimer=this.ctx.setTimeout(t,700))};t()}startQueueWatch(){this.stopQueueWatch();let e=0;const t=()=>{const i=document.querySelector(l.watchSecondary);if(!i){e+=1,e<20&&(this.findTimer=this.ctx.setTimeout(t,500));return}this.readQueue(),this.queueObserver=new MutationObserver(()=>{window.clearTimeout(this.queueTimer),this.queueTimer=this.ctx.setTimeout(()=>this.readQueue(),400)}),this.queueObserver.observe(i,{childList:!0,subtree:!0})};t()}stopQueueWatch(){this.queueObserver?.disconnect(),this.queueObserver=null,window.clearTimeout(this.queueTimer),window.clearTimeout(this.findTimer)}readQueue(){const e=be();e.length!==0&&(this.queue=e,this.shell.setQueue(this.visibleQueue()))}whenBodyReady(e){document.body?e():this.ctx.addEventListener(document,"DOMContentLoaded",e,{once:!0})}checkHealth(){const e=ye();(!e.app||!e.pageManager)&&(console.warn("[Qnook] YouTube desktop layout not found; leaving this page unchanged.",e),this.healthy=!1,this.teardown())}loadFonts(){if(!this.fontsLoaded){this.fontsLoaded=!0;for(const{weight:e,file:t}of Xe){const i=g.runtime.getURL(t),a=new FontFace("Figtree",`url("${i}") format("woff2")`,{weight:String(e),display:"swap"});document.fonts.add(a),a.load().catch(()=>{})}}}}const et={matches:["https://www.youtube.com/*"],runAt:"document_start",main(n){/^\/(embed|live_chat|tv)(\/|$)/.test(location.pathname)||new Ze(n).start()}};function A(n,...e){}const tt={debug:(...n)=>A(console.debug,...n),log:(...n)=>A(console.log,...n),warn:(...n)=>A(console.warn,...n),error:(...n)=>A(console.error,...n)};var ee=class ie extends Event{static EVENT_NAME=R("wxt:locationchange");constructor(e,t){super(ie.EVENT_NAME,{}),this.newUrl=e,this.oldUrl=t}};function R(n){return`${g?.runtime?.id}:youtube:${n}`}const nt=typeof globalThis.navigation?.addEventListener=="function";function it(n){let e,t=!1;return{run(){t||(t=!0,e=new URL(location.href),nt?globalThis.navigation.addEventListener("navigate",i=>{const a=new URL(i.destination.url);a.href!==e.href&&(window.dispatchEvent(new ee(a,e)),e=a)},{signal:n.signal}):n.setInterval(()=>{const i=new URL(location.href);i.href!==e.href&&(window.dispatchEvent(new ee(i,e)),e=i)},1e3))}}}var at=class b{static SCRIPT_STARTED_MESSAGE_TYPE=R("wxt:content-script-started");id;abortController;locationWatcher=it(this);constructor(e,t){this.contentScriptName=e,this.options=t,this.id=Math.random().toString(36).slice(2),this.abortController=new AbortController,this.stopOldScripts(),this.listenForNewerScripts()}get signal(){return this.abortController.signal}abort(e){return this.abortController.abort(e)}get isInvalid(){return g.runtime?.id==null&&this.notifyInvalidated(),this.signal.aborted}get isValid(){return!this.isInvalid}onInvalidated(e){return this.signal.addEventListener("abort",e),()=>this.signal.removeEventListener("abort",e)}block(){return new Promise(()=>{})}setInterval(e,t){const i=setInterval(()=>{this.isValid&&e()},t);return this.onInvalidated(()=>clearInterval(i)),i}setTimeout(e,t){const i=setTimeout(()=>{this.isValid&&e()},t);return this.onInvalidated(()=>clearTimeout(i)),i}requestAnimationFrame(e){const t=requestAnimationFrame((...i)=>{this.isValid&&e(...i)});return this.onInvalidated(()=>cancelAnimationFrame(t)),t}requestIdleCallback(e,t){const i=requestIdleCallback((...a)=>{this.signal.aborted||e(...a)},t);return this.onInvalidated(()=>cancelIdleCallback(i)),i}addEventListener(e,t,i,a){t==="wxt:locationchange"&&this.isValid&&this.locationWatcher.run(),e.addEventListener?.(t.startsWith("wxt:")?R(t):t,i,{...a,signal:this.signal})}notifyInvalidated(){this.abort("Content script context invalidated"),tt.debug(`Content script "${this.contentScriptName}" context invalidated`)}stopOldScripts(){document.dispatchEvent(new CustomEvent(b.SCRIPT_STARTED_MESSAGE_TYPE,{detail:{contentScriptName:this.contentScriptName,messageId:this.id}})),this.options?.noScriptStartedPostMessage||window.postMessage({type:b.SCRIPT_STARTED_MESSAGE_TYPE,contentScriptName:this.contentScriptName,messageId:this.id},"*")}verifyScriptStartedEvent(e){const t=e.detail?.contentScriptName===this.contentScriptName,i=e.detail?.messageId===this.id;return t&&!i}listenForNewerScripts(){const e=t=>{!(t instanceof CustomEvent)||!this.verifyScriptStartedEvent(t)||this.notifyInvalidated()};document.addEventListener(b.SCRIPT_STARTED_MESSAGE_TYPE,e),this.onInvalidated(()=>document.removeEventListener(b.SCRIPT_STARTED_MESSAGE_TYPE,e))}};function lt(){}function E(n,...e){}const st={debug:(...n)=>E(console.debug,...n),log:(...n)=>E(console.log,...n),warn:(...n)=>E(console.warn,...n),error:(...n)=>E(console.error,...n)};return(async()=>{try{const{main:n,...e}=et;return await n(new at("youtube",e))}catch(n){throw st.error('The content script "youtube" crashed on startup!',n),n}})()})();
