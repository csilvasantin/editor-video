(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e;(function(e){e.LOAD=`LOAD`,e.EXEC=`EXEC`,e.FFPROBE=`FFPROBE`,e.WRITE_FILE=`WRITE_FILE`,e.READ_FILE=`READ_FILE`,e.DELETE_FILE=`DELETE_FILE`,e.RENAME=`RENAME`,e.CREATE_DIR=`CREATE_DIR`,e.LIST_DIR=`LIST_DIR`,e.DELETE_DIR=`DELETE_DIR`,e.ERROR=`ERROR`,e.DOWNLOAD=`DOWNLOAD`,e.PROGRESS=`PROGRESS`,e.LOG=`LOG`,e.MOUNT=`MOUNT`,e.UNMOUNT=`UNMOUNT`})(e||={});var t=(()=>{let e=0;return()=>e++})(),n=Error("ffmpeg is not loaded, call `await ffmpeg.load()` first"),r=Error(`called FFmpeg.terminate()`),i=class{#e=null;#t={};#n={};#r=[];#i=[];loaded=!1;#a=()=>{this.#e&&(this.#e.onmessage=({data:{id:t,type:n,data:r}})=>{switch(n){case e.LOAD:this.loaded=!0,this.#t[t](r);break;case e.MOUNT:case e.UNMOUNT:case e.EXEC:case e.FFPROBE:case e.WRITE_FILE:case e.READ_FILE:case e.DELETE_FILE:case e.RENAME:case e.CREATE_DIR:case e.LIST_DIR:case e.DELETE_DIR:this.#t[t](r);break;case e.LOG:this.#r.forEach(e=>e(r));break;case e.PROGRESS:this.#i.forEach(e=>e(r));break;case e.ERROR:this.#n[t](r);break}delete this.#t[t],delete this.#n[t]})};#o=({type:e,data:r},i=[],a)=>this.#e?new Promise((n,o)=>{let s=t();this.#e&&this.#e.postMessage({id:s,type:e,data:r},i),this.#t[s]=n,this.#n[s]=o,a?.addEventListener(`abort`,()=>{o(new DOMException(`Message # ${s} was aborted`,`AbortError`))},{once:!0})}):Promise.reject(n);on(e,t){e===`log`?this.#r.push(t):e===`progress`&&this.#i.push(t)}off(e,t){e===`log`?this.#r=this.#r.filter(e=>e!==t):e===`progress`&&(this.#i=this.#i.filter(e=>e!==t))}load=({classWorkerURL:t,...n}={},{signal:r}={})=>(this.#e||(this.#e=t?new Worker(new URL(t,import.meta.url),{type:`module`}):new Worker(new URL(`/editor-video/assets/worker-BzdDEeh7.js`,``+import.meta.url),{type:`module`}),this.#a()),this.#o({type:e.LOAD,data:n},void 0,r));exec=(t,n=-1,{signal:r}={})=>this.#o({type:e.EXEC,data:{args:t,timeout:n}},void 0,r);ffprobe=(t,n=-1,{signal:r}={})=>this.#o({type:e.FFPROBE,data:{args:t,timeout:n}},void 0,r);terminate=()=>{let e=Object.keys(this.#n);for(let t of e)this.#n[t](r),delete this.#n[t],delete this.#t[t];this.#e&&(this.#e.terminate(),this.#e=null,this.loaded=!1)};writeFile=(t,n,{signal:r}={})=>{let i=[];return n instanceof Uint8Array&&i.push(n.buffer),this.#o({type:e.WRITE_FILE,data:{path:t,data:n}},i,r)};mount=(t,n,r)=>this.#o({type:e.MOUNT,data:{fsType:t,options:n,mountPoint:r}},[]);unmount=t=>this.#o({type:e.UNMOUNT,data:{mountPoint:t}},[]);readFile=(t,n=`binary`,{signal:r}={})=>this.#o({type:e.READ_FILE,data:{path:t,encoding:n}},void 0,r);deleteFile=(t,{signal:n}={})=>this.#o({type:e.DELETE_FILE,data:{path:t}},void 0,n);rename=(t,n,{signal:r}={})=>this.#o({type:e.RENAME,data:{oldPath:t,newPath:n}},void 0,r);createDir=(t,{signal:n}={})=>this.#o({type:e.CREATE_DIR,data:{path:t}},void 0,n);listDir=(t,{signal:n}={})=>this.#o({type:e.LIST_DIR,data:{path:t}},void 0,n);deleteDir=(t,{signal:n}={})=>this.#o({type:e.DELETE_DIR,data:{path:t}},void 0,n)},a;(function(e){e.MEMFS=`MEMFS`,e.NODEFS=`NODEFS`,e.NODERAWFS=`NODERAWFS`,e.IDBFS=`IDBFS`,e.WORKERFS=`WORKERFS`,e.PROXYFS=`PROXYFS`})(a||={});var o=Error(`failed to get response body reader`),s=Error(`failed to complete download`),c=e=>new Promise((t,n)=>{let r=new FileReader;r.onload=()=>{let{result:e}=r;e instanceof ArrayBuffer?t(new Uint8Array(e)):t(new Uint8Array)},r.onerror=e=>{n(Error(`File could not be read! Code=${e?.target?.error?.code||-1}`))},r.readAsArrayBuffer(e)}),l=async e=>{let t;if(typeof e==`string`)t=/data:_data\/([a-zA-Z]*);base64,([^"]*)/.test(e)?atob(e.split(`,`)[1]).split(``).map(e=>e.charCodeAt(0)):await(await fetch(e)).arrayBuffer();else if(e instanceof URL)t=await(await fetch(e)).arrayBuffer();else if(e instanceof File||e instanceof Blob)t=await c(e);else return new Uint8Array;return new Uint8Array(t)},u=async(e,t)=>{let n=await fetch(e),r;try{let i=parseInt(n.headers.get(`Content-Length`)||`-1`),a=n.body?.getReader();if(!a)throw o;let c=[],l=0;for(;;){let{done:n,value:r}=await a.read(),o=r?r.length:0;if(n){if(i!=-1&&i!==l)throw s;t&&t({url:e,total:i,received:l,delta:o,done:n});break}c.push(r),l+=o,t&&t({url:e,total:i,received:l,delta:o,done:n})}let u=new Uint8Array(l),d=0;for(let e of c)u.set(e,d),d+=e.length;r=u.buffer}catch(i){console.log(`failed to send download progress event: `,i),r=await n.arrayBuffer(),t&&t({url:e,total:r.byteLength,received:r.byteLength,delta:0,done:!0})}return r},d=async(e,t,n=!1,r)=>{let i=n?await u(e,r):await(await fetch(e)).arrayBuffer(),a=new Blob([i],{type:t});return URL.createObjectURL(a)},f=document.querySelector(`#app`),p=null,m=null,h=0,g=0,_=0,v={text:``,start:0,end:10,position:`bottom`,color:`#ffffff`,size:36},y=null,b=!1;function x(e){let t=Math.floor(e/60),n=Math.floor(e%60),r=Math.floor(e%1*100);return`${t}:${n.toString().padStart(2,`0`)}.${r.toString().padStart(2,`0`)}`}function S(e,t){e.style.top=``,e.style.bottom=``,e.style.transform=`translateX(-50%)`,t===`top`?e.style.top=`12%`:t===`center`?(e.style.top=`50%`,e.style.transform=`translate(-50%, -50%)`):e.style.bottom=`12%`}function C(){f.innerHTML=`
    <div class="min-h-screen">
      <!-- Header -->
      <header class="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-50">
        <div class="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
              <span class="text-white text-xl font-bold">▶︎</span>
            </div>
            <div>
              <h1 class="text-2xl font-semibold tracking-tight">Editor de Vídeo</h1>
              <p class="text-[10px] text-zinc-500 -mt-1">100% en el navegador • Sin subir archivos</p>
            </div>
          </div>
          <div class="text-xs px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400">
            csilvasantin
          </div>
        </div>
      </header>

      <div class="max-w-5xl mx-auto px-6 py-8">
        <!-- Upload Zone -->
        <div id="upload-section">
          <div class="dropzone mx-auto max-w-xl rounded-3xl p-12 text-center bg-zinc-900 border border-zinc-800" id="dropzone">
            <div class="mx-auto w-14 h-14 bg-zinc-800 rounded-2xl flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903 5 5 0 0110.39 0A4 4 0 0117 16M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p class="text-xl font-medium mb-1">Arrastra tu vídeo aquí</p>
            <p class="text-sm text-zinc-400 mb-6">o</p>
            <button id="upload-btn" 
                    class="inline-flex items-center gap-2 px-6 py-2.5 bg-white text-black rounded-2xl font-medium hover:bg-zinc-200 transition">
              <span>Seleccionar archivo</span>
            </button>
            <p class="mt-6 text-xs text-zinc-500">Formatos soportados: MP4, MOV, WebM, AVI</p>
            <input type="file" id="file-input" accept="video/*" class="hidden-input" />
          </div>
        </div>

        <!-- Editor Section -->
        <div id="editor-section" class="hidden max-w-4xl mx-auto">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            <!-- Video Preview -->
            <div class="lg:col-span-7">
              <div class="control-card rounded-3xl p-4">
                <div class="video-container relative" id="video-wrapper">
                  <video id="video-preview" controls playsinline></video>
                  <div id="text-overlay" class="overlay-text hidden text-center font-semibold" 
                       style="font-size: 36px; color: white; bottom: 12%;"></div>
                </div>
                
                <div class="mt-3 flex items-center gap-2 text-xs text-zinc-400 px-1">
                  <div id="current-time" class="stat font-mono bg-zinc-900 px-2 py-0.5 rounded">00:00.00</div>
                  <div class="flex-1 h-px bg-zinc-800"></div>
                  <div id="total-duration" class="stat font-mono">00:00</div>
                </div>
              </div>
            </div>

            <!-- Controls -->
            <div class="lg:col-span-5 space-y-6">
              
              <!-- Trim -->
              <div class="control-card rounded-3xl p-5">
                <div class="flex items-center justify-between mb-4">
                  <div>
                    <div class="font-semibold">Recortar</div>
                    <div class="text-xs text-zinc-500">Selecciona el fragmento que quieres conservar</div>
                  </div>
                  <div class="text-right">
                    <div id="trim-duration" class="font-mono text-sm text-emerald-400"></div>
                  </div>
                </div>

                <div class="space-y-4">
                  <!-- Start -->
                  <div>
                    <div class="flex justify-between text-xs mb-1.5">
                      <span class="text-zinc-400">Inicio</span>
                      <span id="start-time-label" class="font-mono text-emerald-400"></span>
                    </div>
                    <input type="range" id="start-slider" min="0" max="100" step="0.01" class="range w-full" />
                    <div class="flex justify-between text-[10px] text-zinc-500 mt-0.5">
                      <div>0s</div>
                      <input type="number" id="start-input" step="0.1" class="bg-zinc-900 border border-zinc-800 w-20 text-right text-xs font-mono px-2 py-0.5 rounded" />
                    </div>
                  </div>

                  <!-- End -->
                  <div>
                    <div class="flex justify-between text-xs mb-1.5">
                      <span class="text-zinc-400">Fin</span>
                      <span id="end-time-label" class="font-mono text-emerald-400"></span>
                    </div>
                    <input type="range" id="end-slider" min="0" max="100" step="0.01" class="range w-full" />
                    <div class="flex justify-between text-[10px] text-zinc-500 mt-0.5">
                      <div></div>
                      <input type="number" id="end-input" step="0.1" class="bg-zinc-900 border border-zinc-800 w-20 text-right text-xs font-mono px-2 py-0.5 rounded" />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Text Overlay -->
              <div class="control-card rounded-3xl p-5">
                <div class="font-semibold mb-3">Texto superpuesto</div>
                
                <div class="space-y-4">
                  <div>
                    <label class="text-xs text-zinc-400 block mb-1">Texto</label>
                    <input id="text-input" type="text" placeholder="Tu mensaje aquí..." 
                           class="w-full bg-zinc-900 border border-zinc-800 focus:border-blue-600 rounded-2xl px-4 py-2 text-sm placeholder:text-zinc-600" />
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="text-xs text-zinc-400 block mb-1">Aparece en</label>
                      <input id="text-start" type="number" step="0.1" value="0" 
                             class="w-full bg-zinc-900 border border-zinc-800 rounded-2xl px-3 py-1.5 text-sm font-mono" />
                    </div>
                    <div>
                      <label class="text-xs text-zinc-400 block mb-1">Desaparece en</label>
                      <input id="text-end" type="number" step="0.1" value="5" 
                             class="w-full bg-zinc-900 border border-zinc-800 rounded-2xl px-3 py-1.5 text-sm font-mono" />
                    </div>
                  </div>

                  <div class="grid grid-cols-3 gap-3">
                    <div>
                      <label class="text-xs text-zinc-400 block mb-1">Posición</label>
                      <select id="text-pos" class="w-full bg-zinc-900 border border-zinc-800 rounded-2xl px-3 py-1.5 text-sm">
                        <option value="top">Arriba</option>
                        <option value="center">Centro</option>
                        <option value="bottom" selected>Abajo</option>
                      </select>
                    </div>
                    <div>
                      <label class="text-xs text-zinc-400 block mb-1">Color</label>
                      <input id="text-color" type="color" value="#ffffff" class="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-2xl p-0.5 cursor-pointer" />
                    </div>
                    <div>
                      <label class="text-xs text-zinc-400 block mb-1">Tamaño</label>
                      <input id="text-size" type="range" min="18" max="72" step="1" value="36" class="range w-full accent-blue-600 mt-1.5" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Export Section -->
          <div class="mt-8 control-card rounded-3xl p-6">
            <div class="flex flex-col sm:flex-row items-center gap-4">
              <button id="export-btn" 
                      class="flex-1 sm:flex-none px-8 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 font-semibold text-lg transition disabled:opacity-60 disabled:cursor-not-allowed">
                Exportar con texto
              </button>

              <button id="export-trim-btn" 
                      class="flex-1 sm:flex-none px-6 py-3 rounded-2xl border border-zinc-700 hover:bg-zinc-900 font-medium transition">
                Solo recortar (FFmpeg)
              </button>

              <button id="reset-btn" 
                      class="px-6 py-3 text-sm text-zinc-400 hover:text-zinc-300 transition">
                Empezar de nuevo
              </button>
            </div>

            <div id="export-status" class="mt-4 hidden">
              <div class="flex items-center gap-3 text-sm">
                <div class="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div id="progress-bar" class="progress-bar h-2 bg-blue-500 w-0" style="width: 0%"></div>
                </div>
                <div id="progress-text" class="font-mono text-xs w-16 text-right text-zinc-400">0%</div>
              </div>
              <div id="status-text" class="text-xs text-zinc-500 mt-2"></div>
            </div>

            <div id="result-section" class="hidden mt-4 p-4 bg-zinc-900 border border-emerald-900/40 rounded-2xl">
              <div class="flex items-center justify-between gap-4">
                <div>
                  <div class="text-emerald-400 text-sm font-medium">¡Listo!</div>
                  <div id="result-info" class="text-xs text-zinc-400"></div>
                </div>
                <a id="download-link" href="#" download
                   class="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-sm font-semibold flex items-center gap-2">
                  Descargar vídeo
                </a>
              </div>
            </div>
          </div>

          <p class="text-center text-xs text-zinc-500 mt-6">
            Todo se procesa en tu navegador. Tus vídeos nunca salen de tu equipo.
          </p>
        </div>
      </div>
    </div>
  `,w()}function w(){let e=document.getElementById(`dropzone`),t=document.getElementById(`upload-btn`),n=document.getElementById(`file-input`);t.addEventListener(`click`,()=>n.click()),n.addEventListener(`change`,e=>{let t=e.target.files?.[0];t&&O(t)}),e.addEventListener(`dragover`,t=>{t.preventDefault(),e.classList.add(`dragover`)}),e.addEventListener(`dragleave`,()=>e.classList.remove(`dragover`)),e.addEventListener(`drop`,t=>{t.preventDefault(),e.classList.remove(`dragover`);let n=t.dataTransfer?.files?.[0];n&&n.type.startsWith(`video/`)&&O(n)}),T(),E(),document.getElementById(`export-btn`).addEventListener(`click`,j),document.getElementById(`export-trim-btn`).addEventListener(`click`,A),document.getElementById(`reset-btn`).addEventListener(`click`,M)}function T(){let e=document.getElementById(`start-slider`),t=document.getElementById(`end-slider`),n=document.getElementById(`start-input`),r=document.getElementById(`end-input`);function i(){if(!h)return;let i=g/h*100,a=_/h*100;e.value=i.toString(),t.value=a.toString(),n.value=g.toFixed(1),r.value=_.toFixed(1),document.getElementById(`start-time-label`).textContent=x(g),document.getElementById(`end-time-label`).textContent=x(_);let o=_-g;document.getElementById(`trim-duration`).textContent=`${o.toFixed(1)}s`}function a(e,t){let n=t/100*h;e===`start`?g=Math.max(0,Math.min(n,_-.5)):_=Math.min(h,Math.max(n,g+.5)),i(),D()}e.addEventListener(`input`,e=>a(`start`,parseFloat(e.target.value))),t.addEventListener(`input`,e=>a(`end`,parseFloat(e.target.value))),n.addEventListener(`change`,()=>{g=Math.max(0,Math.min(parseFloat(n.value)||0,_-.5)),i(),D()}),r.addEventListener(`change`,()=>{_=Math.min(h,Math.max(parseFloat(r.value)||h,g+.5)),i(),D()}),window.syncTrimUI=i}function E(){let e=document.getElementById(`text-input`),t=document.getElementById(`text-start`),n=document.getElementById(`text-end`),r=document.getElementById(`text-pos`),i=document.getElementById(`text-color`),a=document.getElementById(`text-size`),o=document.getElementById(`text-overlay`);function s(){o&&(v.text=e.value.trim(),v.start=parseFloat(t.value)||0,v.end=parseFloat(n.value)||v.start+3,v.position=r.value,v.color=i.value,v.size=parseInt(a.value)||36,o.textContent=v.text||``,o.style.color=v.color,o.style.fontSize=`${v.size}px`,S(o,v.position),v.text?o.classList.remove(`hidden`):o.classList.add(`hidden`))}let c=document.getElementById(`video-preview`);function l(){if(!o||!c||!v.text){o?.classList.add(`hidden`);return}let e=c.currentTime-g,t=e>=v.start-g&&e<=v.end-g;o.style.display=t?`block`:`none`}c.addEventListener(`timeupdate`,l),[e,t,n,r,i,a].forEach(e=>{e.addEventListener(`input`,()=>{s(),l()}),e.addEventListener(`change`,()=>{s(),l()})}),setTimeout(s,100)}function D(){let e=document.getElementById(`video-preview`);e&&(e.currentTime=g)}async function O(e){p=e,m=URL.createObjectURL(e);let t=document.getElementById(`upload-section`),n=document.getElementById(`editor-section`);t.classList.add(`hidden`),n.classList.remove(`hidden`);let r=document.getElementById(`video-preview`);r.src=m,await new Promise(e=>{r.onloadedmetadata=()=>{h=r.duration,g=0,_=h;let t=document.getElementById(`text-start`),n=document.getElementById(`text-end`);t.value=`0`,n.value=Math.min(5,h).toFixed(1);let i=document.getElementById(`start-slider`),a=document.getElementById(`end-slider`);i.max=`100`,a.max=`100`,window.syncTrimUI&&window.syncTrimUI(),document.getElementById(`total-duration`).textContent=x(h),e()}});let i=document.getElementById(`current-time`);r.ontimeupdate=()=>{i.textContent=x(r.currentTime)};let a=document.getElementById(`trim-duration`);a.textContent=`${h.toFixed(1)}s`;let o=document.getElementById(`text-input`);o.value=``}async function k(){if(b&&y)return y;let e=document.getElementById(`status-text`);e&&(e.textContent=`Cargando FFmpeg.wasm...`),y=new i;let t=`https://unpkg.com/@ffmpeg/core-mt@0.12.6/dist/esm`;return y.on(`progress`,({progress:e})=>{let t=document.getElementById(`progress-bar`),n=document.getElementById(`progress-text`);if(t&&n){let r=Math.round(e*100);t.style.width=`${r}%`,n.textContent=`${r}%`}}),await y.load({coreURL:await d(`${t}/ffmpeg-core.js`,`text/javascript`),wasmURL:await d(`${t}/ffmpeg-core.wasm`,`application/wasm`),workerURL:await d(`${t}/ffmpeg-core.worker.js`,`text/javascript`)}),b=!0,e&&(e.textContent=``),y}async function A(){if(!p)return;let e=document.getElementById(`export-status`),t=document.getElementById(`progress-bar`),n=document.getElementById(`progress-text`),r=document.getElementById(`status-text`),i=document.getElementById(`result-section`);e.classList.remove(`hidden`),i.classList.add(`hidden`),t.style.width=`0%`,n.textContent=`0%`,r.textContent=`Preparando recorte con FFmpeg...`;try{let e=await k(),t=`input.mp4`,n=`output.mp4`;await e.writeFile(t,await l(p));let a=[`-i`,t,`-ss`,g.toFixed(2),`-to`,_.toFixed(2),`-c:v`,`libx264`,`-c:a`,`aac`,`-preset`,`fast`,`-crf`,`23`,n];r.textContent=`Procesando recorte (puede tardar)...`,await e.exec(a);let o=await e.readFile(n),s=new Blob([o],{type:`video/mp4`}),c=URL.createObjectURL(s),u=document.getElementById(`download-link`);u.href=c,u.download=`recorte_${g.toFixed(1)}-${_.toFixed(1)}.mp4`,document.getElementById(`result-info`).textContent=`${(_-g).toFixed(1)}s • MP4`,i.classList.remove(`hidden`),r.textContent=`¡Recorte completado!`}catch(e){console.error(e),r.textContent=`Error: `+(e.message||`Fallo al procesar con FFmpeg`),alert(`Error procesando con FFmpeg. Prueba la opción "Exportar con texto" (usa MediaRecorder).`)}}async function j(){if(!p||!m)return;let e=document.getElementById(`export-status`),t=document.getElementById(`progress-bar`),n=document.getElementById(`progress-text`),r=document.getElementById(`status-text`),i=document.getElementById(`result-section`);e.classList.remove(`hidden`),i.classList.add(`hidden`),t.style.width=`0%`,n.textContent=`0%`,r.textContent=`Preparando exportación...`;let a=document.createElement(`canvas`),o=a.getContext(`2d`,{alpha:!1}),s=document.createElement(`video`);s.src=m,s.muted=!0,s.playsInline=!0,await new Promise(e=>{s.onloadedmetadata=()=>e()});let c=s.videoWidth||1280,l=s.videoHeight||720;a.width=c,a.height=l;let u=a.captureStream(30),d=s.captureStream?s.captureStream():null;d&&d.getAudioTracks().length>0&&u.addTrack(d.getAudioTracks()[0]);let f=new MediaRecorder(u,{mimeType:`video/webm;codecs=vp9`}),h=[];f.ondataavailable=e=>h.push(e.data);let y=!1,b=g,x=_,S=e=>{let r=Math.max(0,Math.min(100,(e-b)/(x-b)*100));t.style.width=`${r.toFixed(1)}%`,n.textContent=`${r.toFixed(0)}%`};f.onstop=()=>{let e=new Blob(h,{type:`video/webm`}),a=URL.createObjectURL(e),o=document.getElementById(`download-link`);o.href=a,o.download=`editado_${b.toFixed(1)}-${x.toFixed(1)}.webm`,document.getElementById(`result-info`).textContent=`${(x-b).toFixed(1)}s • WebM`,i.classList.remove(`hidden`),r.textContent=`Exportación finalizada.`,t.style.width=`100%`,n.textContent=`100%`},await s.play(),s.currentTime=b,await new Promise(e=>{s.onseeked=()=>e(null)}),r.textContent=`Grabando...`,f.start(),y=!0;let C=()=>{if(!y)return;o.drawImage(s,0,0,c,l);let e=s.currentTime;if(v.text){let t=e-b,n=v.start-b,r=v.end-b;if(t>=n&&t<=r){o.save(),o.fillStyle=v.color,o.font=`600 ${v.size}px system-ui, sans-serif`,o.textAlign=`center`,o.shadowColor=`rgba(0,0,0,0.75)`,o.shadowBlur=8,o.shadowOffsetY=2;let e=l*.88;v.position===`top`&&(e=l*.15),v.position===`center`&&(e=l*.5),o.fillText(v.text,c/2,e),o.restore()}}if(S(e),e>=x-.05){y=!1,f.stop(),s.pause();return}requestAnimationFrame(C)};requestAnimationFrame(C)}function M(){m&&URL.revokeObjectURL(m),p=null,m=null,h=0;let e=document.getElementById(`upload-section`),t=document.getElementById(`editor-section`),n=document.getElementById(`export-status`),r=document.getElementById(`result-section`);e.classList.remove(`hidden`),t.classList.add(`hidden`),n.classList.add(`hidden`),r.classList.add(`hidden`);let i=document.getElementById(`file-input`);i.value=``}C();