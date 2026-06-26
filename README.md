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

La app está desplegada en:

**https://csilvasantin.github.io/editor-video/**

### Cómo desplegar / actualizar (método fácil)

1. Clona el repositorio (o trabaja en él)
2. Instala dependencias:
   ```bash
   npm install
   ```
3. Para desplegar:
   ```bash
   npm run deploy
   ```
   Esto construye y publica automáticamente la rama `gh-pages`.

### Configurar GitHub Pages por primera vez

Ve al repositorio en GitHub:

1. **Settings** → **Pages**
2. En "Build and deployment":
   - **Source**: Deploy from a branch
   - **Branch**: `gh-pages`
   - **Folder**: `/ (root)`
3. Guarda los cambios.

La URL será: `https://csilvasantin.github.io/editor-video/`

> Nota: El `vite.config.ts` ya tiene configurado `base: '/editor-video/'` para que los assets carguen correctamente.

### Método alternativo con GitHub Actions

Si prefieres, puedes crear un workflow que haga el build y deploy automáticamente en cada push. El archivo de ejemplo está en `.github/workflows/deploy.yml` (puede requerir permisos adicionales).

## Notas técnicas

- Usa `@ffmpeg/ffmpeg` (versión 0.12) para el recorte de alta calidad
- Usa `MediaRecorder` + `Canvas` para exportar con texto superpuesto
- Compatible con navegadores modernos (Chrome, Firefox, Safari reciente)

## Licencia

MIT — Siéntete libre de usarlo y mejorarlo.
