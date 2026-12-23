# reel-cutter

Una skill para [Claude Code](https://claude.com/claude-code) que edita videos hablando a cámara y los deja listos como reel vertical.

**Qué hace**

- Se queda con la última toma de cada frase.
- Corta silencios, pausas y errores.
- Hace zooms simples cuando cambiás de idea.
- Pone subtítulos y te da el archivo `.srt`.
- Suma alguna transición: fundido o deslizamiento.
- Empareja el volumen.

El estilo lo elegís vos: la primera vez te pregunta qué letra, colores, zooms y ritmo querés, y lo recuerda para los próximos videos.

## Instalarla

Abrí Claude Code y pegale esto:

> Instalá esta skill y explicame en palabras simples qué necesita mi compu para usarla: https://github.com/dominique-mainhard/reel-cutter

O desde la terminal:

```bash
git clone https://github.com/dominique-mainhard/reel-cutter ~/.claude/skills/reel-cutter
~/.claude/skills/reel-cutter/scripts/doctor.sh
```

Después abrí un chat nuevo, dale acceso a la carpeta de tu video y pedile: "editá este video".

## Antes de usarla

- Está hecha para Mac. En Windows o Linux, pedile a Claude que la adapte.
- Todo corre en tu compu. La transcripción usa un modelo de 1,6 GB que se descarga una sola vez.
- [Remotion](https://www.remotion.dev/docs/license) tiene su propia licencia: es gratis para personas y equipos chicos.

## Hacela tuya

Tus preferencias se guardan en `local.md` y `settings.local.json`, que quedan solo en tu compu. Cuanto más la corrijas, más se va a parecer a tu forma de editar.
