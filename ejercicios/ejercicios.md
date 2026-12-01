# Ejercicios posibles para el examen

Cada ejercicio parte del proyecto tal como está. Intenta resolverlo **sin mirar** [`soluciones.md`](soluciones.md) y respetando el tiempo.

| # | Ejercicio | Tiempo | Nivel | Temas |
|---|---|---|---|---|
| 1 | Buscador de usuarios en tiempo real | 20 min | Fácil | evento `input`, `filter`, `includes` |
| 2 | Nuevo campo "ciudad" en los usuarios | 25 min | Medio | template, validación, objeto, tabla |
| 3 | Contraseña segura | 15 min | Fácil | expresiones regulares, validación |
| 4 | Bloquear el login después de 3 intentos | 25 min | Medio | contador, `setInterval`, métodos del componente |
| 5 | Botón "Duplicar examen" | 20 min | Medio | delegación de eventos, copia de objetos |
| 6 | Un estudiante no puede repetir un examen | 20 min | Medio | `find` en resultados, mensaje en el componente |
| 7 | Reloj amarillo a la mitad del tiempo | 15 min | Fácil | `classList.toggle`, CSS del template |
| 8 | Página de resultados | 40 min | Difícil | página nueva, `protegerPagina`, `reduce`, `select` |
| 9 | Web Component `<estadisticas-examenes>` | 30 min | Medio | Web Component nuevo, `reduce` |
| 10 | Revisión de respuestas al terminar | 30 min | Medio | `map`, `findIndex`, crear elementos |
| 11 | Categorías cargadas desde un JSON | 30 min | Difícil | `fetch`, `async/await`, `try/catch`, `select` |
| 12 | Botón "Restablecer datos de ejemplo" | 15 min | Fácil | `localStorage.removeItem`, `await` |
| 13 | Ordenar la tabla de exámenes | 20 min | Medio | `sort`, copia con spread, `localeCompare` |

---

## Ejercicio 1 · Buscador de usuarios en tiempo real (20 min)

**Planteamiento**
El personal administrativo tiene muchos usuarios registrados y necesita encontrarlos rápido, sin revisar toda la tabla.

**Requisitos**
1. Agrega un campo de búsqueda en la página de usuarios, encima de la tabla.
2. Mientras se escribe, la tabla se filtra sola, sin recargar la página.
3. La búsqueda revisa el **nombre**, el **correo** y la **identificación**.
4. No importa si se escribe en mayúsculas o minúsculas.
5. Si no hay coincidencias, se muestra el mensaje "No se encontraron usuarios con esa búsqueda.".
6. Al crear, editar o eliminar un usuario, el filtro escrito se mantiene.

**Archivos que vas a tocar:** `html/usuarios.html`, `js/usuarios.js`

**Criterios:** filtrado en tiempo real con el evento `input` · búsqueda por los tres campos · mensaje sin resultados · no se rompe el CRUD.

---

## Ejercicio 2 · Nuevo campo "ciudad" en los usuarios (25 min)

**Planteamiento**
La escuela quiere saber en qué ciudad vive cada usuario.

**Requisitos**
1. El formulario de usuarios tiene un campo nuevo **Ciudad** (obligatorio, mínimo 3 letras).
2. El error se muestra debajo del campo, igual que en los demás campos.
3. La ciudad se guarda con el usuario en localStorage.
4. Al editar un usuario, el campo ciudad se llena con su valor.
5. La tabla tiene una columna nueva **Ciudad**.
6. Los usuarios que ya existían (sin ciudad) muestran "Sin ciudad" en la tabla, no `undefined`.
7. Agrega la ciudad a los usuarios de `json/datos-iniciales.json`.

**Archivos que vas a tocar:** `html/usuarios.html` (dos templates), `js/componentes/formulario-usuario.js`, `js/componentes/tabla-usuarios.js`, `json/datos-iniciales.json`

**Criterios:** el campo se valida, se guarda, se edita y se muestra · los datos viejos no muestran `undefined`.

---

## Ejercicio 3 · Contraseña segura (15 min)

**Planteamiento**
Las contraseñas actuales solo piden 6 caracteres. La escuela quiere contraseñas más seguras.

**Requisitos**
1. La contraseña debe tener **mínimo 8 caracteres**, **al menos una mayúscula** y **al menos un número**.
2. Cada regla que falle muestra su propio mensaje (por ejemplo, "Debe tener al menos un número.").
3. La validación funciona en vivo mientras se escribe y al presionar Crear usuario.
4. Los usuarios de prueba (`Admin123` y `Docente123`) deben poder seguir editándose sin cambiar la contraseña.

**Archivos que vas a tocar:** `js/componentes/formulario-usuario.js`

**Criterios:** las tres reglas funcionan · mensajes claros · no se toca el login.

---

## Ejercicio 4 · Bloquear el login después de 3 intentos (25 min)

**Planteamiento**
Para evitar que alguien adivine contraseñas, el login debe bloquearse un tiempo después de varios intentos fallidos.

**Requisitos**
1. Después de cada intento fallido se muestra cuántos intentos quedan.
2. Al tercer intento fallido, el botón **Ingresar** se deshabilita durante **30 segundos**.
3. Mientras está bloqueado, el mensaje muestra la cuenta regresiva ("Demasiados intentos. Espera 29 s.").
4. Al terminar los 30 segundos, el botón vuelve a funcionar y los intentos se reinician.
5. Si el correo y la contraseña son correctos, se entra normal.

**Archivos que vas a tocar:** `js/login.js`, `js/componentes/formulario-login.js`

**Criterios:** contador de intentos · bloqueo con `setInterval` y `clearInterval` · el componente tiene un método para desbloquear.

---

## Ejercicio 5 · Botón "Duplicar examen" (20 min)

**Planteamiento**
Los docentes crean exámenes parecidos y quieren partir de uno existente en vez de escribir todas las preguntas otra vez.

**Requisitos**
1. Cada fila de la tabla de exámenes tiene un botón **Duplicar**, además de Editar y Eliminar.
2. Al presionarlo se crea una copia del examen con las mismas preguntas.
3. La copia tiene un código nuevo que no se repite (por ejemplo, `JS-001-C`, y si ya existe, `JS-001-C2`).
4. El título de la copia termina en "(copia)".
5. Se guarda en localStorage y aparece en la tabla.
6. Editar la copia **no** debe cambiar el examen original.

**Archivos que vas a tocar:** `js/componentes/tabla-examenes.js`, `js/examenes.js`

**Criterios:** el botón usa la delegación de eventos que ya existe · el código no se repite · copia independiente del original.

---

## Ejercicio 6 · Un estudiante no puede repetir un examen (20 min)

**Planteamiento**
Un estudiante podría presentar el mismo examen varias veces hasta aprobar. La escuela quiere un solo intento.

**Requisitos**
1. Al presionar **Comenzar examen**, se revisa si esa identificación ya presentó ese examen.
2. Si ya lo presentó, **no** empieza el examen y se muestra debajo del campo de identificación: "Ya presentaste este examen y obtuviste X %.".
3. La misma persona sí puede presentar **otros** exámenes.
4. Otra persona sí puede presentar ese examen.

**Archivos que vas a tocar:** `js/presentar.js`, `js/componentes/registro-estudiante.js`

**Criterios:** búsqueda correcta en `acme:resultados` por examen **y** por identificación · el mensaje se muestra en el componente.

---

## Ejercicio 7 · Reloj amarillo a la mitad del tiempo (15 min)

**Planteamiento**
Los estudiantes no se dan cuenta del tiempo hasta que el reloj se pone rojo. Se quiere un aviso intermedio.

**Requisitos**
1. Cuando quede la **mitad del tiempo o menos**, el reloj se pone **amarillo**.
2. En el **último minuto** sigue poniéndose rojo, como ahora.
3. Funciona también cuando se recupera un examen después de recargar la página.

**Archivos que vas a tocar:** `js/componentes/reloj-examen.js`, `html/presentar.html` (template del reloj)

**Criterios:** cálculo correcto de la mitad · el rojo tiene prioridad sobre el amarillo · estilos dentro del template (Shadow DOM).

---

## Ejercicio 8 · Página de resultados (40 min)

**Planteamiento**
Los resultados de los estudiantes se guardan en `acme:resultados`, pero ningún administrativo los puede ver.

**Requisitos**
1. Crea una página privada **Resultados** (`html/resultados.html`). Sin sesión, debe mandar al login.
2. Agrega el enlace **Resultados** al menú (solo aparece con sesión).
3. Muestra una tabla con: estudiante, identificación, examen, porcentaje y si aprobó.
4. Agrega un `select` para filtrar por examen ("Todos los exámenes" muestra todo).
5. Muestra un resumen: cantidad de resultados, cuántos aprobaron y el promedio de porcentaje.
6. Si no hay resultados, muestra "Todavía no hay resultados.".

**Archivos que vas a tocar:** `html/resultados.html` (nuevo), `js/resultados.js` (nuevo), `js/componentes/acme-menu.js`

**Criterios:** página protegida · tabla creada con el DOM · filtro con el evento `change` · promedio con `reduce`.

---

## Ejercicio 9 · Web Component `<estadisticas-examenes>` (30 min)

**Planteamiento**
En la página de exámenes se quiere ver un resumen rápido de todo el banco de exámenes.

**Requisitos**
1. Crea el Web Component `<estadisticas-examenes>` con Shadow DOM y su `<template>` en `html/examenes.html`.
2. Muestra: total de exámenes, total de preguntas, tiempo promedio (en minutos) y el título del examen con más preguntas.
3. Tiene un método `renderizar(examenes)` que la página llama cada vez que cambia la lista.
4. Se actualiza al crear, editar o eliminar un examen.
5. Si no hay exámenes, no debe mostrar `NaN` ni romperse.

**Archivos que vas a tocar:** `js/componentes/estadisticas-examenes.js` (nuevo), `html/examenes.html`, `js/examenes.js`

**Criterios:** estructura correcta del componente · `reduce` · el caso de lista vacía.

---

## Ejercicio 10 · Revisión de respuestas al terminar (30 min)

**Planteamiento**
Al terminar el examen, el estudiante solo ve su porcentaje. Quiere saber en qué se equivocó.

**Requisitos**
1. Debajo del resultado, muestra la lista de preguntas del examen.
2. En cada pregunta muestra si la respondió bien, mal o no la respondió.
3. Si la respondió mal o no la respondió, muestra también cuál era la respuesta correcta.
4. Las preguntas bien respondidas se ven en verde y las otras en rojo.

**Archivos que vas a tocar:** `js/componentes/resultado-examen.js`, `html/presentar.html` (template del resultado)

**Criterios:** se usa `resultado.respuestas` y las preguntas del examen · elementos creados con `createElement` y `textContent`.

> Pregunta probable: *¿por qué aquí sí se puede mostrar la respuesta correcta, si en `<pregunta-examen>` se oculta?*

---

## Ejercicio 11 · Categorías cargadas desde un JSON (30 min)

**Planteamiento**
Cada examen debe tener una categoría. La lista de categorías la entrega el docente en un archivo JSON.

**Requisitos**
1. Crea `json/categorias.json` con un arreglo de categorías (por ejemplo `["JavaScript", "DOM", "Asincronía", "Web Components"]`).
2. Al abrir la página de exámenes, carga las categorías con `fetch` usando `async/await`.
3. Muestra las categorías en un `select` del formulario de exámenes.
4. La categoría es obligatoria y se guarda con el examen.
5. Si el JSON no se puede cargar, muestra un mensaje de error en pantalla (no solo en la consola).

**Archivos que vas a tocar:** `json/categorias.json` (nuevo), `html/examenes.html`, `js/componentes/formulario-examen.js`, `js/examenes.js`

**Criterios:** uso de `fetch` con `try/catch` · opciones creadas con el DOM · validación de la categoría.

---

## Ejercicio 12 · Botón "Restablecer datos de ejemplo" (15 min)

**Planteamiento**
Al probar la aplicación, los datos se llenan de pruebas. Se quiere un botón para volver a los datos iniciales sin abrir la consola.

**Requisitos**
1. En la página de usuarios hay un botón **Restablecer datos de ejemplo**.
2. Pide confirmación con doble clic, igual que Eliminar.
3. Borra usuarios, exámenes, resultados y el examen en curso del localStorage.
4. Vuelve a cargar los datos de `json/datos-iniciales.json`.
5. Cierra la sesión y vuelve al login.

**Archivos que vas a tocar:** `html/usuarios.html`, `js/usuarios.js`

**Criterios:** reutiliza `confirmarConDobleClic`, `inicializarDatos` y `cerrarSesion` · usa las constantes de las claves.

---

## Ejercicio 13 · Ordenar la tabla de exámenes (20 min)

**Planteamiento**
Con muchos exámenes, la tabla es difícil de revisar. Se quiere poder ordenarla.

**Requisitos**
1. Agrega un `select` encima de la tabla con las opciones: "Como se crearon", "Título (A-Z)", "Tiempo (menor a mayor)" y "Más preguntas primero".
2. Al cambiar la opción, la tabla se reordena.
3. El orden **no** cambia cómo están guardados los exámenes en localStorage.
4. Al crear, editar o eliminar, la tabla mantiene el orden elegido.

**Archivos que vas a tocar:** `html/examenes.html`, `js/examenes.js`

**Criterios:** `sort` sobre una **copia** del arreglo · `localeCompare` para texto · resta para números.
