---
name: reel-cutter
description: Edita videos hablando a cámara y los deja como un reel vertical (1080×1920) con FFmpeg y Remotion. Se queda con la última toma de cada frase, corta silencios y errores, hace zooms simples, pone subtítulos y alguna transición, con el estilo que elija cada persona. Usala cuando pidan editar, cortar o limpiar un reel, TikTok o video corto, "sacá los silencios", "dejá la última toma", "poné subtítulos", "editá este video", o cuando señalen una carpeta con clips .MOV o .MP4, aunque no nombren la skill. No sirve para escribir guiones.
---

# Reel cutter: edición básica

Convierte clips crudos de alguien hablando a cámara en un reel prolijo. Es una base: el estilo lo define cada persona, y la skill lo recuerda para la próxima.

`<skill>` es la carpeta de este archivo. Hay código en `scripts/` (análisis y subtítulos) y en `template/` (el proyecto de Remotion).

**Antes de empezar, leé `local.md` si existe** (está al lado de este archivo). Guarda el idioma, las carpetas y el estilo de esta persona, y manda sobre lo que dice acá.

## Cómo trabajar

- Hablale en su idioma y en palabras simples: puede no saber nada de edición ni de programación.
- Ella decide y vos proponés. No hagas el video final sin su ok sobre el corte y el estilo.
- Nunca modifiques ni borres los videos originales. Lo editado se guarda como un archivo nuevo, en la misma carpeta.
- Nunca cambies lo que dijo.

## Preparar la compu (una sola vez)

```bash
<skill>/scripts/doctor.sh
```

Revisa qué falta y muestra cómo instalarlo. Explicale qué es cada programa y pedile permiso antes de instalar:

- **FFmpeg**: corta el video y ajusta el sonido.
- **Whisper**: transcribe lo que dice, dentro de la compu. El modelo pesa 1,6 GB.
- **Node y Remotion**: arman el video con los subtítulos, los zooms y las transiciones. Remotion es gratis para personas y equipos chicos; las condiciones están en https://www.remotion.dev/docs/license.
- **Python 3**: hace andar los scripts.

Los scripts están hechos para Mac. En Windows o Linux hay que adaptar los `.sh`: avisalo antes de empezar.

Después, creá el proyecto (sugerile `~/reel-editor`, y anotá la carpeta en `local.md`):

```bash
cp -R <skill>/template <proyecto> && cd <proyecto> && npm install
<skill>/scripts/doctor.sh <proyecto>
```

Copiá `settings.example.json` como `settings.local.json` y poné el idioma en `lang` (`es`, `en`, `pt`…).

## Estilo: lo elige la persona

La primera vez, preguntale en un solo mensaje:

1. ¿Tenés algún video cuya edición te guste? Puede ser una captura.
2. **Subtítulos:** ¿qué letra, color y tamaño? ¿Con fondo, con borde o solos? ¿Cuántas palabras por vez? ¿En qué parte de la pantalla?
3. **Zooms:** ¿ninguno, pocos o varios? ¿Suaves o marcados?
4. **Transiciones:** ¿ninguna, fundido o deslizamiento?
5. **Ritmo:** ¿bien rápido, sin pausas, o más tranquilo?

Si no sabe, mostrale 2 o 3 opciones distintas sobre un cuadro de su propio video y que elija mirando. No le impongas un estilo ni copies el de otro creador: una referencia sirve para entender qué le gusta.

Guardá lo que eligió en `local.md` y usalo en los próximos videos sin volver a preguntar. Si después corrige algo y dice que es para siempre, actualizalo.

## Paso a paso

En cada video, los archivos de trabajo van en una carpeta aparte (`<trabajo>`), fuera de la skill y no junto a los originales.

### 1. Mirar los clips

Revisá cada archivo con `ffprobe`: tamaño, orientación, cuadros por segundo y duración. Si un clip no es vertical (9:16), preguntá qué parte del cuadro conservar y hacé una copia recortada:

```bash
ffmpeg -i clip.mov -vf "crop=ih*9/16:ih,scale=1080:1920" -c:a copy clip-vertical.mov
```

### 2. Encontrar las tomas

```bash
python3 -I <skill>/scripts/takes.py <trabajo> <clip1> <clip2> ...
```

Muestra cada tramo hablado, con sus tiempos y su texto, en el orden en que se grabó. Si una frase está repetida, quedate con la **última** toma, aunque esté en otro clip. Whisper puede escuchar mal: guiate por el sentido.

### 3. Proponer el corte y esperar el ok

Mostrale una tabla `# | clip | desde–hasta | qué dice`, con la duración total. Contale qué tomas quedan afuera y dónde pondrías los zooms y las transiciones.

- **Zoom:** para un cambio de idea. Acercá el cuadro entre un 10% y un 20% y mantenelo mientras dure esa idea.
- **Transición:** solo entre temas distintos. Entre frases del mismo tema, corte directo.

### 4. Escribir el corte en `spec.json`

Los tiempos son segundos del video original, y las rutas de `sources` son completas.

```json
{
  "fps": 30, "width": 1080, "height": 1920,
  "sources": {"A": "/ruta/al/video/IMG_0001.MOV"},
  "style": {
    "font": "Arial, sans-serif", "size": 54, "weight": 700, "color": "#FFFFFF",
    "background": "rgba(0,0,0,.65)", "outline": "none", "uppercase": false, "top": 1400
  },
  "cuts": [
    {"src": "A", "in": 1.92, "out": 4.40, "zoom": 1.0, "center": [0.5, 0.45], "label": "apertura"},
    {"src": "A", "in": 6.10, "out": 9.85, "zoom": 1.15, "center": [0.5, 0.45], "label": "idea nueva"},
    {"src": "A", "in": 12.04, "out": 15.30, "zoom": 1.0, "center": [0.5, 0.45], "label": "otro tema",
     "transition": {"type": "fade", "frames": 10}}
  ],
  "captions": {"maxWords": 6, "punctuation": "keep", "fixes": [["open ai", "OpenAI"]], "properNouns": ["Buenos Aires"]}
}
```

- **`style`**: lo que eligió la persona. Los valores del ejemplo son solo un punto de partida. `background` y `outline` aceptan un color o `"none"`; `top` es la altura en píxeles, de 0 (arriba) a 1920 (abajo).
- **`zoom`**: 1.0 es el cuadro completo. `center` es el punto que queda en el medio: normalmente, la cara. Dentro de una misma toma, usá siempre el mismo.
- **`transition`**: va en el corte que entra. Puede ser `fade` (fundido) o `slide` (deslizamiento).
- **`in` y `out`**: dejá unos 0,08 segundos antes de la primera palabra y esperá a que termine la última letra. Las palabras que terminan en "s" se apagan despacio. Para ver dónde hay silencio: `python3 -I <skill>/scripts/envelope.py <audio.wav> <desde> <hasta>`.

### 5. Sacar las pausas de adentro de cada toma

```bash
python3 -I <skill>/scripts/tighten.py <spec.json> <trabajo> --gap 0.4
```

`--gap` es la pausa mínima que se corta, en segundos: 0.3 queda muy rápido y 0.6, más tranquilo. Usá el ritmo que eligió.

### 6. Escuchar los cortes

```bash
python3 -I <skill>/scripts/check_joins.py <spec.json> <trabajo>
```

Transcribe el video ya cortado. Leelo entero: si falta una palabra o aparece repetida, corregí ese corte y volvé a correrlo.

### 7. Subtítulos

```bash
python3 -I <skill>/scripts/make_captions.py <spec.json> "<carpeta del video>/<nombre>.srt" <trabajo>
```

Leé todas las líneas: tienen que decir exactamente lo que dijo la persona, con su forma de hablar. Las correcciones van en `captions` y se vuelve a correr:

- `fixes`: palabras que Whisper escuchó mal.
- `breaks`: dónde partir una línea, con el formato `"izquierda|derecha"`.
- `properNouns`: nombres que llevan mayúscula y no se separan.

Lo que se repita en todos los videos va en `settings.local.json`.

### 8. Armar el video

```bash
cd <proyecto>
mkdir -p public && ln -sfn "<carpeta del video>" public/media
python3 -I scripts/from_spec.py <spec.json> <nombre> "<carpeta del video>/<nombre>.srt"
python3 -I scripts/normalize_cuts.py src/data/<nombre>.json
python3 -I scripts/qa_check.py src/data/<nombre>.json
```

`<nombre>` lleva solo letras, números y guiones. `normalize_cuts.py` empareja el volumen de las tomas y se corre siempre después de `from_spec.py`. No sigas hasta que `qa_check.py` diga `qa OK`.

### 9. Mostrar un borrador

```bash
npx remotion render <nombre> <trabajo>/borrador-crudo.mp4 --scale=0.5
./scripts/master.sh <trabajo>/borrador-crudo.mp4 "<carpeta del video>/<nombre>-borrador.mp4"
```

Antes de mandárselo, mirá varios cuadros vos: los subtítulos no tapan la cara, los zooms no la cortan y nada queda debajo de los botones de la app. Juntá todas las correcciones antes de hacer otro borrador.

### 10. Hacer el final

```bash
npx remotion render <nombre> <trabajo>/final-crudo.mp4 --crf=16
./scripts/master.sh <trabajo>/final-crudo.mp4 "<carpeta del video>/<nombre>-final.mp4"
```

Revisá la duración y algunos cuadros. Entregá el video y el `.srt`, y decile si algo no quedó bien. Conservá los originales y el `spec.json`, por si quiere cambiar algo.

## Hacela tuya

Esta skill trae lo mínimo a propósito. Después de cada video, preguntale qué le gustaría que salga distinto la próxima vez y guardalo en `local.md`. Si pide algo que la skill no hace, como sumar imágenes, música o títulos animados, agregalo al proyecto y anotá en `local.md` cómo se usa.
