import { FFmpeg } from '@ffmpeg/ffmpeg'
import { toBlobURL, fetchFile } from '@ffmpeg/util'

const app = document.querySelector<HTMLDivElement>('#app')!

interface TextOverlay {
  text: string
  start: number
  end: number
  position: 'top' | 'center' | 'bottom'
  color: string
  size: number
}

let videoFile: File | null = null
let videoURL: string | null = null
let duration = 0
let startTime = 0
let endTime = 0
let textOverlay: TextOverlay = {
  text: '',
  start: 0,
  end: 10,
  position: 'bottom',
  color: '#ffffff',
  size: 36,
}

let ffmpeg: FFmpeg | null = null
let isFFmpegLoaded = false

function formatTime(seconds: number): string {
  const min = Math.floor(seconds / 60)
  const sec = Math.floor(seconds % 60)
  const ms = Math.floor((seconds % 1) * 100)
  return `${min}:${sec.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
}

function updateOverlayPosition(overlay: HTMLElement, position: string) {
  overlay.style.top = ''
  overlay.style.bottom = ''
  overlay.style.transform = 'translateX(-50%)'

  if (position === 'top') {
    overlay.style.top = '12%'
  } else if (position === 'center') {
    overlay.style.top = '50%'
    overlay.style.transform = 'translate(-50%, -50%)'
  } else {
    overlay.style.bottom = '12%'
  }
}

function createUI() {
  app.innerHTML = `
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
  `

  setupEventListeners()
}

function setupEventListeners() {
  const dropzone = document.getElementById('dropzone')!
  const uploadBtn = document.getElementById('upload-btn')!
  const fileInput = document.getElementById('file-input') as HTMLInputElement

  // Upload
  uploadBtn.addEventListener('click', () => fileInput.click())
  fileInput.addEventListener('change', (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) loadVideo(file)
  })

  // Drag & drop
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault()
    dropzone.classList.add('dragover')
  })
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'))
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault()
    dropzone.classList.remove('dragover')
    const file = e.dataTransfer?.files?.[0]
    if (file && file.type.startsWith('video/')) {
      loadVideo(file)
    }
  })

  // Trim controls
  setupTrimControls()

  // Text controls
  setupTextControls()

  // Export buttons
  document.getElementById('export-btn')!.addEventListener('click', exportWithText)
  document.getElementById('export-trim-btn')!.addEventListener('click', exportTrimOnly)

  // Reset
  document.getElementById('reset-btn')!.addEventListener('click', resetApp)
}

function setupTrimControls() {
  const startSlider = document.getElementById('start-slider') as HTMLInputElement
  const endSlider = document.getElementById('end-slider') as HTMLInputElement
  const startInput = document.getElementById('start-input') as HTMLInputElement
  const endInput = document.getElementById('end-input') as HTMLInputElement

  function syncSliders() {
    if (!duration) return
    const startPercent = (startTime / duration) * 100
    const endPercent = (endTime / duration) * 100

    startSlider.value = startPercent.toString()
    endSlider.value = endPercent.toString()

    startInput.value = startTime.toFixed(1)
    endInput.value = endTime.toFixed(1)

    document.getElementById('start-time-label')!.textContent = formatTime(startTime)
    document.getElementById('end-time-label')!.textContent = formatTime(endTime)

    const trimDur = endTime - startTime
    document.getElementById('trim-duration')!.textContent = `${trimDur.toFixed(1)}s`
  }

  function updateFromSlider(which: 'start' | 'end', value: number) {
    const newTime = (value / 100) * duration

    if (which === 'start') {
      startTime = Math.max(0, Math.min(newTime, endTime - 0.5))
    } else {
      endTime = Math.min(duration, Math.max(newTime, startTime + 0.5))
    }

    syncSliders()
    updateVideoTime()
  }

  startSlider.addEventListener('input', (e) => updateFromSlider('start', parseFloat((e.target as HTMLInputElement).value)))
  endSlider.addEventListener('input', (e) => updateFromSlider('end', parseFloat((e.target as HTMLInputElement).value)))

  startInput.addEventListener('change', () => {
    startTime = Math.max(0, Math.min(parseFloat(startInput.value) || 0, endTime - 0.5))
    syncSliders()
    updateVideoTime()
  })

  endInput.addEventListener('change', () => {
    endTime = Math.min(duration, Math.max(parseFloat(endInput.value) || duration, startTime + 0.5))
    syncSliders()
    updateVideoTime()
  })

  // Expose for other functions
  ;(window as any).syncTrimUI = syncSliders
}

function setupTextControls() {
  const textInput = document.getElementById('text-input') as HTMLInputElement
  const textStart = document.getElementById('text-start') as HTMLInputElement
  const textEnd = document.getElementById('text-end') as HTMLInputElement
  const textPos = document.getElementById('text-pos') as HTMLSelectElement
  const textColor = document.getElementById('text-color') as HTMLInputElement
  const textSize = document.getElementById('text-size') as HTMLInputElement
  const overlay = document.getElementById('text-overlay') as HTMLDivElement

  function updateOverlay() {
    if (!overlay) return
    textOverlay.text = textInput.value.trim()
    textOverlay.start = parseFloat(textStart.value) || 0
    textOverlay.end = parseFloat(textEnd.value) || textOverlay.start + 3
    textOverlay.position = textPos.value as any
    textOverlay.color = textColor.value
    textOverlay.size = parseInt(textSize.value) || 36

    overlay.textContent = textOverlay.text || ''
    overlay.style.color = textOverlay.color
    overlay.style.fontSize = `${textOverlay.size}px`
    updateOverlayPosition(overlay, textOverlay.position)

    if (textOverlay.text) {
      overlay.classList.remove('hidden')
    } else {
      overlay.classList.add('hidden')
    }
  }

  // Live sync with video
  const video = document.getElementById('video-preview') as HTMLVideoElement

  function syncTextVisibility() {
    if (!overlay || !video || !textOverlay.text) {
      overlay?.classList.add('hidden')
      return
    }

    const current = video.currentTime - startTime
    const shouldShow = current >= (textOverlay.start - startTime) && current <= (textOverlay.end - startTime)
    overlay.style.display = shouldShow ? 'block' : 'none'
  }

  video.addEventListener('timeupdate', syncTextVisibility)

  // Bind inputs
  ;[textInput, textStart, textEnd, textPos, textColor, textSize].forEach(el => {
    el.addEventListener('input', () => {
      updateOverlay()
      syncTextVisibility()
    })
    el.addEventListener('change', () => {
      updateOverlay()
      syncTextVisibility()
    })
  })

  // Initial
  setTimeout(updateOverlay, 100)
}

function updateVideoTime() {
  const video = document.getElementById('video-preview') as HTMLVideoElement
  if (video) {
    video.currentTime = startTime
  }
}

async function loadVideo(file: File) {
  videoFile = file
  videoURL = URL.createObjectURL(file)

  const uploadSection = document.getElementById('upload-section')!
  const editorSection = document.getElementById('editor-section')!

  uploadSection.classList.add('hidden')
  editorSection.classList.remove('hidden')

  const video = document.getElementById('video-preview') as HTMLVideoElement

  video.src = videoURL

  await new Promise<void>((resolve) => {
    video.onloadedmetadata = () => {
      duration = video.duration
      startTime = 0
      endTime = duration

      // Set initial text times
      const textStart = document.getElementById('text-start') as HTMLInputElement
      const textEnd = document.getElementById('text-end') as HTMLInputElement
      textStart.value = '0'
      textEnd.value = Math.min(5, duration).toFixed(1)

      // Configure sliders
      const startSlider = document.getElementById('start-slider') as HTMLInputElement
      const endSlider = document.getElementById('end-slider') as HTMLInputElement
      startSlider.max = '100'
      endSlider.max = '100'

      if ((window as any).syncTrimUI) (window as any).syncTrimUI()

      document.getElementById('total-duration')!.textContent = formatTime(duration)

      resolve()
    }
  })

  // Setup time display
  const timeDisplay = document.getElementById('current-time')!
  video.ontimeupdate = () => {
    timeDisplay.textContent = formatTime(video.currentTime)
  }

  // Set initial end time display
  const trimDurEl = document.getElementById('trim-duration')!
  trimDurEl.textContent = `${duration.toFixed(1)}s`

  // Initialize text overlay UI values
  const textInput = document.getElementById('text-input') as HTMLInputElement
  textInput.value = ''
}

async function loadFFmpeg() {
  if (isFFmpegLoaded && ffmpeg) return ffmpeg

  const status = document.getElementById('status-text')
  if (status) status.textContent = 'Cargando FFmpeg.wasm...'

  ffmpeg = new FFmpeg()

  const baseURL = 'https://unpkg.com/@ffmpeg/core-mt@0.12.6/dist/esm'

  ffmpeg.on('progress', ({ progress }) => {
    const bar = document.getElementById('progress-bar')
    const pct = document.getElementById('progress-text')
    if (bar && pct) {
      const p = Math.round(progress * 100)
      bar.style.width = `${p}%`
      pct.textContent = `${p}%`
    }
  })

  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    workerURL: await toBlobURL(`${baseURL}/ffmpeg-core.worker.js`, 'text/javascript'),
  })

  isFFmpegLoaded = true
  if (status) status.textContent = ''
  return ffmpeg
}

async function exportTrimOnly() {
  if (!videoFile) return

  const statusEl = document.getElementById('export-status')!
  const bar = document.getElementById('progress-bar')!
  const pct = document.getElementById('progress-text')!
  const textStatus = document.getElementById('status-text')!
  const resultSection = document.getElementById('result-section')!

  statusEl.classList.remove('hidden')
  resultSection.classList.add('hidden')
  bar.style.width = '0%'
  pct.textContent = '0%'
  textStatus.textContent = 'Preparando recorte con FFmpeg...'

  try {
    const f = await loadFFmpeg()

    const inputName = 'input.mp4'
    const outputName = 'output.mp4'

    await f.writeFile(inputName, await fetchFile(videoFile))

    const args = [
      '-i', inputName,
      '-ss', startTime.toFixed(2),
      '-to', endTime.toFixed(2),
      '-c:v', 'libx264',
      '-c:a', 'aac',
      '-preset', 'fast',
      '-crf', '23',
      outputName,
    ]

    textStatus.textContent = 'Procesando recorte (puede tardar)...'
    await f.exec(args)

    const data = await f.readFile(outputName)
    const blob = new Blob([data as BlobPart], { type: 'video/mp4' })
    const url = URL.createObjectURL(blob)

    const downloadLink = document.getElementById('download-link') as HTMLAnchorElement
    downloadLink.href = url
    downloadLink.download = `recorte_${startTime.toFixed(1)}-${endTime.toFixed(1)}.mp4`

    document.getElementById('result-info')!.textContent = `${(endTime - startTime).toFixed(1)}s • MP4`

    resultSection.classList.remove('hidden')
    textStatus.textContent = '¡Recorte completado!'

  } catch (err: any) {
    console.error(err)
    textStatus.textContent = 'Error: ' + (err.message || 'Fallo al procesar con FFmpeg')
    alert('Error procesando con FFmpeg. Prueba la opción "Exportar con texto" (usa MediaRecorder).')
  }
}

async function exportWithText() {
  if (!videoFile || !videoURL) return

  const statusEl = document.getElementById('export-status')!
  const bar = document.getElementById('progress-bar')!
  const pct = document.getElementById('progress-text')!
  const textStatus = document.getElementById('status-text')!
  const resultSection = document.getElementById('result-section')!

  statusEl.classList.remove('hidden')
  resultSection.classList.add('hidden')
  bar.style.width = '0%'
  pct.textContent = '0%'
  textStatus.textContent = 'Preparando exportación...'

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { alpha: false })!

  const tempVideo = document.createElement('video')
  tempVideo.src = videoURL
  tempVideo.muted = true
  tempVideo.playsInline = true

  await new Promise<void>((resolve) => {
    tempVideo.onloadedmetadata = () => resolve()
  })

  const width = tempVideo.videoWidth || 1280
  const height = tempVideo.videoHeight || 720

  canvas.width = width
  canvas.height = height

  const stream = canvas.captureStream(30)
  const audioStream = (tempVideo as any).captureStream ? (tempVideo as any).captureStream() : null

  if (audioStream && audioStream.getAudioTracks().length > 0) {
    stream.addTrack(audioStream.getAudioTracks()[0])
  }

  const recorder = new MediaRecorder(stream, {
    mimeType: 'video/webm;codecs=vp9',
  })

  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => chunks.push(e.data)

  let recording = false
  const startTrim = startTime
  const endTrim = endTime

  const updateProgress = (current: number) => {
    const p = Math.max(0, Math.min(100, ((current - startTrim) / (endTrim - startTrim)) * 100))
    bar.style.width = `${p.toFixed(1)}%`
    pct.textContent = `${p.toFixed(0)}%`
  }

  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' })
    const url = URL.createObjectURL(blob)

    const link = document.getElementById('download-link') as HTMLAnchorElement
    link.href = url
    link.download = `editado_${startTrim.toFixed(1)}-${endTrim.toFixed(1)}.webm`

    document.getElementById('result-info')!.textContent = `${(endTrim - startTrim).toFixed(1)}s • WebM`

    resultSection.classList.remove('hidden')
    textStatus.textContent = 'Exportación finalizada.'
    bar.style.width = '100%'
    pct.textContent = '100%'
  }

  // Prepare video
  await tempVideo.play()
  tempVideo.currentTime = startTrim

  // Wait until seeked
  await new Promise((res) => {
    tempVideo.onseeked = () => res(null)
  })

  textStatus.textContent = 'Grabando...'

  recorder.start()
  recording = true

  const render = () => {
    if (!recording) return

    ctx.drawImage(tempVideo, 0, 0, width, height)

    const current = tempVideo.currentTime

    // Draw text overlay if active
    if (textOverlay.text) {
      const rel = current - startTrim
      const textStartRel = textOverlay.start - startTrim
      const textEndRel = textOverlay.end - startTrim

      if (rel >= textStartRel && rel <= textEndRel) {
        ctx.save()
        ctx.fillStyle = textOverlay.color
        ctx.font = `600 ${textOverlay.size}px system-ui, sans-serif`
        ctx.textAlign = 'center'
        ctx.shadowColor = 'rgba(0,0,0,0.75)'
        ctx.shadowBlur = 8
        ctx.shadowOffsetY = 2

        let y = height * 0.88
        if (textOverlay.position === 'top') y = height * 0.15
        if (textOverlay.position === 'center') y = height * 0.5

        ctx.fillText(textOverlay.text, width / 2, y)
        ctx.restore()
      }
    }

    updateProgress(current)

    if (current >= endTrim - 0.05) {
      recording = false
      recorder.stop()
      tempVideo.pause()
      return
    }

    requestAnimationFrame(render)
  }

  requestAnimationFrame(render)
}

function resetApp() {
  if (videoURL) URL.revokeObjectURL(videoURL)
  videoFile = null
  videoURL = null
  duration = 0

  const upload = document.getElementById('upload-section')!
  const editor = document.getElementById('editor-section')!
  const status = document.getElementById('export-status')!
  const result = document.getElementById('result-section')!

  upload.classList.remove('hidden')
  editor.classList.add('hidden')
  status.classList.add('hidden')
  result.classList.add('hidden')

  const fileInput = document.getElementById('file-input') as HTMLInputElement
  fileInput.value = ''
}

// Boot app
createUI()
