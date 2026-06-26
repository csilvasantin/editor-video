# Editor de Vídeo Simple

Pequeña aplicación de edición de vídeo que funciona **100% en el navegador**. 

No sube tus archivos a ningún servidor. Todo el procesamiento (recorte + texto) se hace en tu equipo.

## ✨ Características

- Recorte preciso de inicio y fin
- Añadir texto superpuesto con control de tiempo, posición, color y tamaño
- Vista previa en vivo del texto
- Exportación con texto usando Canvas + MediaRecorder
- Exportación de recorte limpio usando FFmpeg.wasm (alta calidad)
- Totalmente privado

## 🚀 Usar online (GitHub Pages)

https://csilvasantin.github.io/editor-video/

## Desarrollo local

```bash
npm install
npm run dev
```

## Build para producción

```bash
npm run build
```

Los archivos generados están en `/dist`.

## Publicación en GitHub Pages

Este proyecto está configurado para desplegarse en:

`https://csilvasantin.github.io/editor-video/`

El `vite.config.ts` tiene `base: '/editor-video/'`.

### Cómo actualizar

1. Haz cambios
2. `npm run build`
3. Sube la carpeta `dist` (o usa GitHub Actions)

## Notas técnicas

- Usa `@ffmpeg/ffmpeg` (versión 0.12) para el recorte de alta calidad
- Usa `MediaRecorder` + `Canvas` para exportar con texto superpuesto
- Compatible con navegadores modernos (Chrome, Firefox, Safari reciente)

## Licencia

MIT — Siéntete libre de usarlo y mejorarlo.
