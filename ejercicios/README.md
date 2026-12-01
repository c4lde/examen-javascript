# Práctica para el examen · Acme School

Esta carpeta tiene ejercicios del tipo que puede pedir el profesor en el examen: **modificar el proyecto que ya está hecho**, en poco tiempo, explicando lo que haces.

La rúbrica del proyecto le da **40 % a "Dominio y conocimiento del código"**, así que lo más probable es que pida:

1. **Cambios pequeños en vivo** (agregar un campo, un filtro, un botón, una validación).
2. **Preguntas de sustentación** ("¿dónde está...?", "¿qué hace esta línea?", "¿qué pasa si...?").
3. **Encontrar un error** que él mismo mete en el código.

## Archivos

| Archivo | Qué tiene |
|---|---|
| [`ejercicios.md`](ejercicios.md) | 13 ejercicios con planteamiento, requisitos y tiempo, al estilo de los del profe |
| [`soluciones.md`](soluciones.md) | La solución paso a paso de cada ejercicio, con el código y por qué funciona |
| [`preguntas-profesor.md`](preguntas-profesor.md) | Posibles preguntas de sustentación, "¿qué pasa si...?" y errores para encontrar, con respuesta |

## Cómo practicar sin dañar el proyecto

Haz cada ejercicio en una rama aparte y bórrala al terminar:

```bash
git switch -c practica-01      # crea una rama para practicar
# ... resuelves el ejercicio y lo pruebas con Live Server ...
git restore .                  # deshace los cambios (o haz commit si quieres guardarlos en la rama)
git switch main                # vuelve al proyecto limpio
git branch -D practica-01      # borra la rama de práctica
```

## Consejos para el día del examen

- **Primero busca dónde va el cambio.** Casi todo sigue el mismo camino: *template en el HTML → componente en `js/componentes/` → JS de la página → `script.js` (localStorage)*.
- **Busca `[AQUI]`** con Ctrl+Shift+F: marca los puntos clave del código.
- **Si cambias los datos de ejemplo** (`json/datos-iniciales.json`), borra el localStorage para verlos: en la consola, `localStorage.clear()` y recarga.
- **Usa la consola (F12)**: los errores dicen el archivo y la línea.
- **Mantén el estilo del proyecto:** `const`/`let` (nunca `var`), `===`, `textContent` (nunca `innerHTML` con datos del usuario), un listener en el padre, `CustomEvent` con `bubbles: true` y `preventDefault()` en los `submit`.
