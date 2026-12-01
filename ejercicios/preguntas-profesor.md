# Posibles preguntas del profesor

Panoramas de sustentación basados en el código del proyecto. Lee la pregunta, respóndela en voz alta y después compara con la respuesta.

1. [Muéstrame dónde...](#1--muéstrame-dónde)
2. [Explícame esta línea](#2--explícame-esta-línea)
3. [¿Qué pasa si...?](#3--qué-pasa-si)
4. [El profe rompe algo: encuentra el error](#4--el-profe-rompe-algo-encuentra-el-error)
5. [Teoría que se ve en el código](#5--teoría-que-se-ve-en-el-código)
6. [¿Por qué lo hiciste así?](#6--por-qué-lo-hiciste-así)
7. [Recorridos completos](#7--recorridos-completos)

---

## 1 · Muéstrame dónde...

| Pregunta | Respuesta |
|---|---|
| ...se guardan los usuarios | `localStorage`, clave `acme:usuarios`. Funciones `obtenerUsuarios()` y `guardarUsuarios()` en `js/script.js` |
| ...se cargan los datos iniciales | `inicializarDatos()` en `js/script.js`, que lee `json/datos-iniciales.json` con `cargarJSON()` |
| ...se valida el login | El formato, en `js/componentes/formulario-login.js` (`enviar`). Si el usuario existe, en `js/login.js` (listener `login-enviar`) |
| ...se guarda la sesión | `iniciarSesion()` en `js/script.js`, en `sessionStorage` (`acme:sesion`) |
| ...se protegen las páginas privadas | `protegerPagina()` en `js/script.js`. Se llama al inicio de `usuarios.js` y `examenes.js` |
| ...está el cronómetro | `js/componentes/reloj-examen.js`. Su template está en `html/presentar.html` |
| ...termina el examen cuando se acaba el tiempo | `presentar.js`, listener `"tiempo-agotado"`, que llama `finalizarExamen("tiempo")` |
| ...se califica | `finalizarExamen()` en `js/presentar.js` |
| ...se guarda el resultado | `finalizarExamen()`, con `guardarResultados([...obtenerResultados(), resultado])` (`acme:resultados`) |
| ...se recupera el examen al recargar | `iniciarPagina()` en `js/presentar.js`, que lee `acme:examenEnCurso` |
| ...se valida que no se repita un usuario | `js/usuarios.js`, listener `guardar-usuario` (identificación y correo) |
| ...se valida que no se repita un examen | `js/examenes.js`, listener `guardar-examen` (código) |
| ...se garantiza una sola respuesta correcta | `editor-pregunta.js`: los radios con el mismo `name="correcta"` y `validar()` que revisa `correctas !== 1` |
| ...se usa la delegación de eventos | `clicEnTabla` en `tabla-usuarios.js` y `tabla-examenes.js`, y `clicEnRespuestas` en `editor-pregunta.js` |
| ...se usa `fetch` | `cargarJSON()` en `js/script.js` |
| ...se usa un `setInterval` | `iniciar()` en `reloj-examen.js` |
| ...se usa un `setTimeout` | `js/login.js`: espera 800 ms antes de ir a usuarios |
| ...se cambian los colores | `css/style.css`, variables en `:root` |
| ...está el HTML de un componente | En su `<template id="tpl-...">` dentro de la página que lo usa (menos `<acme-menu>`, que lo escribe en el `.js`) |

---

## 2 · Explícame esta línea

**`const RUTA_BASE = location.pathname.includes("/html/") ? "../" : "";`** (`script.js`)
Operador ternario. Si la página está dentro de la carpeta `html/`, hay que subir un nivel (`../`) para llegar a `json/` o a `index.html`. Si es `index.html`, no.

**`const { identificacion, nombre, email, cargo } = usuario;`** (`script.js`, `iniciarSesion`)
Desestructuración: saca esas 4 propiedades del objeto en variables. La contraseña no se saca, así no llega a la sesión.

**`guardarResultados([...obtenerResultados(), resultado]);`** (`presentar.js`)
Spread: crea un arreglo nuevo con todos los resultados anteriores más el nuevo al final, y lo guarda.

**`const filas = [...this.respuestas.children];`** (`editor-pregunta.js`)
`children` es un `HTMLCollection`, no un arreglo, así que no tiene `map` ni `filter`. Con spread se convierte en arreglo.

**`const fila = boton.parentElement.parentElement.parentElement;`** (tablas)
Sube del botón al `div.celda-acciones`, después al `td` y después al `tr`, para leer el `data-id` de la fila.

**`this.dispatchEvent(new CustomEvent("guardar-usuario", { detail: {...}, bubbles: true }));`**
El componente avisa que pasó algo. `detail` lleva los datos y `bubbles: true` deja que el evento suba a los elementos padres.

**`salir = () => { cerrarSesion(); };`** (`acme-menu.js`, y así en todos los componentes)
Es una función flecha guardada como propiedad. Las funciones flecha no tienen su propio `this`, así que dentro sigue siendo el componente aunque la llame un `addEventListener` o un `setInterval`. Además es la **misma** función siempre, por eso `removeEventListener` la puede quitar.

**`static get observedAttributes() { return ["minutos"]; }`** (`reloj-examen.js`)
Lista de atributos que el navegador vigila. Cuando cambia uno, se ejecuta `attributeChangedCallback`.

**`this.shadowRoot.appendChild(plantilla.content.cloneNode(true));`**
Copia el contenido del `<template>` (con `true` copia todo lo de adentro) y lo mete en el Shadow DOM del componente.

**`if (!respuesta.ok) throw new Error(...)`** (`cargarJSON`)
`fetch` **no** falla con un 404: la promesa se resuelve igual. Por eso hay que revisar `respuesta.ok` y lanzar el error a mano.

**`const datosListos = inicializarDatos();` y luego `await datosListos;`** (`login.js`)
Se guarda la promesa al abrir la página y se espera antes de buscar el usuario. Así, un clic muy rápido en Ingresar no encuentra la lista vacía.

**`Math.round((aciertos / total) * 100)`** (`presentar.js`)
Porcentaje redondeado. Se aprueba comparando **este** número, el mismo que ve el estudiante.

**`String(minutos).padStart(2, "0")`** (`formatoTiempo`)
Rellena con ceros a la izquierda hasta 2 caracteres: `5` se vuelve `"05"`.

**`listaExamenes.replaceChildren(...tarjetas);`** (`presentar.js`)
Borra lo que había dentro y pone las tarjetas nuevas, todo en un paso.

**`elemento.classList.toggle("oculto", elemento !== vista);`** (`mostrarVista`)
Con el segundo parámetro, `toggle` pone la clase si es `true` y la quita si es `false`. Oculta todas las vistas menos la que se quiere mostrar.

---

## 3 · ¿Qué pasa si...?

**...quito `bubbles: true` de los eventos?**
Depende de **dónde** está el listener:
- Si la página escucha en el **mismo** componente (`formularioUsuario.addEventListener("guardar-usuario", ...)`), sigue funcionando.
- Si escucha en un **padre**, deja de funcionar:
  - `respondida` se escucha en `contenedorPreguntas`;
  - `elegir-examen` se escucha en `listaExamenes`;
  - `eliminar-pregunta` se escucha en `this.preguntas` del formulario.

**...quito `e.preventDefault()` del submit?**
El formulario se envía de verdad y la página se recarga. Se pierden los mensajes y lo que estaba escrito.

**...cambio `let usuarios` por `const usuarios` en `usuarios.js`?**
Eliminar se rompe: `usuarios = usuarios.filter(...)` reasigna la variable y sale `TypeError: Assignment to constant variable`. Crear y editar sí funcionan, porque `push` y `usuarios[indice] = ...` modifican el arreglo sin reasignar la variable.

**...uso `innerHTML` en vez de `textContent` para el nombre de un usuario?**
Si alguien registra un nombre como `<img src=x onerror="alert(1)">`, el navegador lo interpreta y ejecuta el código (XSS). Con `textContent` solo se ve como texto.

**...quito `this.detener()` del principio de `iniciar()` en el reloj?**
Si `iniciar()` se llama dos veces, quedan dos `setInterval` corriendo y el reloj baja 2 segundos por segundo.

**...el reloj no tuviera `disconnectedCallback`?**
En esta app el reloj nunca sale de la página, así que no se nota. Pero si se quitara del DOM, el intervalo seguiría corriendo y lanzando eventos. Es una buena práctica limpiar.

**...guardo la sesión en `localStorage` en vez de `sessionStorage`?**
La sesión no se cerraría al cerrar el navegador: al volver a abrir, seguiría adentro.

**...abro el proyecto con doble clic (sin Live Server)?**
`fetch` no puede leer archivos con `file://`, así que falla. `inicializarDatos()` atrapa el error y crea solo el `ADMIN_POR_DEFECTO`, sin exámenes.

**...cambio los datos de `datos-iniciales.json`?**
No se ven, porque el JSON solo se copia si las claves no existen en localStorage. Hay que borrarlas (`localStorage.clear()`) y recargar.

**...el estudiante recarga en mitad del examen?**
Continúa con el mismo tiempo y las mismas respuestas, porque `guardarEnCurso()` guardó todo en `acme:examenEnCurso`.

**...se borra el examen mientras alguien lo está presentando?**
- El estudiante puede terminar, porque `examenActual` está en memoria.
- Si recarga, `iniciarPagina()` no encuentra el examen, borra `acme:examenEnCurso` y muestra la lista.

**...presento el examen en dos pestañas a la vez?**
Las dos comparten la misma clave `acme:examenEnCurso` y se sobrescriben entre sí. Es un límite de usar una sola clave.

**...elimino mi propio usuario?**
No deja: `usuarios.js` compara con `obtenerSesion().identificacion` y muestra un mensaje.

**...me edito a mí mismo y me cambio el nombre?**
`usuarios.js` llama `iniciarSesion(usuario)` y `document.querySelector("acme-menu").render()`, así que el nombre del menú se actualiza enseguida.

**...el estudiante deja preguntas sin responder y presiona Terminar?**
El botón pide confirmar ("Sí, terminar de todas formas"). Las preguntas sin responder quedan como `null` y cuentan como incorrectas.

**...saca 59,6 % y el examen pide 60 %?**
Aprueba: `Math.round` lo deja en 60 y se compara `60 >= 60`.

---

## 4 · El profe rompe algo: encuentra el error

Para cada caso: el **síntoma** que verías y **dónde está** el error.

**1. Una etiqueta aparece vacía en la página y no sale error en la consola.**
Falta o está mal escrito `customElements.define("nombre", Clase)`, o el `<script>` del componente no está en el `<head>` de esa página. El navegador trata la etiqueta como un elemento desconocido.

**2. Consola: `Cannot read properties of null (reading 'content')`.**
El `id` del `<template>` no coincide con el que busca el constructor (`document.getElementById("tpl-...")`), o el template no está en esa página.

**3. Consola: `obtenerSesion is not defined` al cargar la página.**
El orden de los scripts está mal: `acme-menu.js` se carga **antes** que `script.js`. El menú llama `obtenerSesion()` en `connectedCallback`, que se ejecuta apenas se define el componente. `script.js` debe ir primero.

**4. Consola: `Cannot read properties of null (reading 'addEventListener')`.**
Falta `defer` en el `<script>` de la página. El script corre antes de que exista el HTML, así que `getElementById` devuelve `null`. Otra posibilidad es que el `id` esté mal escrito.

**5. El reloj no baja y sale `this.pintar is not a function`.**
`tic` se cambió de función flecha (`tic = () => {...}`) a método normal (`tic() {...}`). `setInterval` lo llama sin el componente como `this`, así que `this` ya no es el reloj.

**6. Después de recargar, desaparecieron todos los usuarios (o exámenes).**
En `guardarLocal` se quitó `JSON.stringify`. Se guarda el texto `"[object Object]"`, `JSON.parse` falla y `leerLocal` devuelve el valor por defecto `[]`.

**7. Los cambios se ven en la tabla pero se pierden al recargar.**
Falta la llamada a `guardarUsuarios(usuarios)` o `guardarExamenes(examenes)` después de modificar el arreglo. El arreglo cambia en memoria, pero no en localStorage.

**8. Un campo del formulario no muestra su error y al enviar sale `Cannot read properties of null (reading 'value')`.**
El `id` del input no coincide con el nombre de la regla en `REGLAS_USUARIO` o `REGLAS_EXAMEN`. El código usa el mismo nombre para la regla, el input (`id`) y el error (`error-nombre`).

**9. Al presionar Eliminar se borra enseguida, sin pedir "¿Seguro?".**
En `clicEnTabla` se quitó `if (accion === "eliminar" && !confirmarConDobleClic(boton)) return;`.

**10. Al dar clic en un botón de la tabla no pasa nada.**
Al botón le falta `data-accion` (revisar `crearBoton`), o el nombre del evento no coincide. La tabla lanza `` `${accion}-examen` `` y la página escucha, por ejemplo, `"editar-examen"`.

**11. La suma de tiempos da `"0510"` en vez de `15`.**
Se quitó `Number(...)` al leer el tiempo del formulario y se guardó como texto. Con `+`, los textos se concatenan.

**12. Se puede entrar a `usuarios.html` sin iniciar sesión.**
Se quitó `protegerPagina()` del principio de `usuarios.js`.

---

## 5 · Teoría que se ve en el código

**¿Qué es un Web Component y qué partes usaste?**
Una etiqueta HTML propia con su lógica y su estilo encapsulados. Se usan tres partes:
- **Custom Elements:** una clase que hereda de `HTMLElement` y se registra con `customElements.define`.
- **Shadow DOM:** `attachShadow({ mode: "open" })`, que aísla los estilos.
- **Templates:** `<template>`, el HTML que se clona dentro del componente.

**¿Cuáles son los métodos del ciclo de vida?**
- `constructor`: se crea el componente.
- `connectedCallback`: entra al DOM. Ahí se ponen los listeners.
- `disconnectedCallback`: sale del DOM. Ahí se limpian los listeners y los intervalos.
- `attributeChangedCallback`: cambió un atributo observado.

**¿Por qué los eventos no necesitan `composed: true`?**
Porque se lanzan desde `this`, que es el elemento anfitrión y vive en el DOM normal de la página. `composed` solo hace falta cuando el evento sale de un elemento **dentro** del Shadow DOM.

**¿Diferencia entre localStorage y sessionStorage?**
Los dos guardan texto por clave. `localStorage` dura hasta que se borre. `sessionStorage` se borra al cerrar la pestaña o el navegador.

**¿Por qué `JSON.stringify` y `JSON.parse`?**
Porque el Storage solo guarda texto. Se convierte el objeto a texto al guardar y de texto a objeto al leer.

**¿Qué es la delegación de eventos?**
Poner un solo listener en el padre en vez de uno en cada hijo. Con `e.target` se sabe en qué hijo fue el clic. Sirve también para elementos que se crean después.

**¿Qué es una promesa y dónde usas `async/await`?**
Una promesa es un valor que llega después. `async/await` permite esperarla como si fuera código normal. Se usa en:
- `cargarJSON` (`await fetch`);
- `inicializarDatos`;
- el listener del login (`await datosListos`);
- `iniciarPagina` en `presentar.js`.

**¿Para qué es el `try/catch`?**
Para atrapar errores sin romper la página:
- en `leerLocal`, por si el JSON guardado está dañado;
- en `inicializarDatos`, por si el `fetch` falla.

**¿Qué métodos de arreglos usaste?**
- `map`: crear filas, tarjetas y preguntas.
- `filter`: eliminar y contar.
- `find`: buscar un usuario o un examen.
- `findIndex`: reemplazar al editar.
- `forEach`: recorrer.
- `reduce`: el total de preguntas en `tabla-examenes`.
- `push`: crear.

**¿Diferencia entre `==` y `===`?**
`===` compara el valor **y** el tipo, sin convertir: `"5" === 5` es `false`. En el proyecto siempre se usa `===`.

**¿`const` o `let`?**
`const` por defecto. `let` solo cuando la variable se reasigna, por ejemplo `let usuarios` (en eliminar se hace `usuarios = usuarios.filter(...)`) o `let examenTerminado`. Nunca `var`.

---

## 6 · ¿Por qué lo hiciste así?

**¿Por qué no usaste `confirm()` para eliminar?**
Porque bloquea la página mientras está abierto. Además, en el examen detendría el reloj. Se usa un segundo clic ("¿Seguro?").

**¿Por qué la identificación y el código no se pueden editar?**
Son la **llave** para encontrar el registro (`findIndex` por identificación o por código). Si cambiaran durante la edición, no se encontraría el original.

**¿Por qué no se le envía la respuesta correcta a `<pregunta-examen>`?**
Para que no se pueda ver con F12 mientras se presenta el examen. Solo se usa al calificar.

**¿Por qué se guarda el arreglo completo y no solo el elemento que cambió?**
Porque localStorage guarda un texto por clave, no registros sueltos. Se lee la lista, se cambia en memoria y se guarda completa.

**¿Por qué los componentes no guardan en localStorage?**
Para separar responsabilidades: el componente muestra y avisa con eventos, y la página decide y guarda. Así el componente se puede reutilizar.

**¿Por qué hay un `script.js` común?**
Para no repetir código. Las funciones que usan varias páginas (Storage, sesión, `crearCelda`, `formatoTiempo`...) están en un solo lugar.

**¿Por qué el examen en curso se guarda cada segundo?**
Para que, si se recarga la página, el tiempo siga donde iba y no vuelva a empezar. Si no, el estudiante podría recargar para tener más tiempo.

**¿Por qué los datos de ejemplo vienen de un JSON y no están escritos en el JS?**
Para separar los datos de la lógica y practicar `fetch`. Además, el JSON se puede cambiar sin tocar el código.

---

## 7 · Recorridos completos

El profe puede pedir: *"Cuéntame qué pasa desde que hago X hasta que se ve Y"*.

**Iniciar sesión**
1. `formulario-login` valida el formato y lanza `login-enviar`.
2. `login.js` espera `datosListos` y busca el usuario con `find`.
3. Si lo encuentra, `iniciarSesion()` guarda la sesión en sessionStorage.
4. `setTimeout` lleva a `usuarios.html`.
5. `protegerPagina()` deja pasar y `acme-menu` muestra los enlaces privados.

**Crear un usuario**
1. `formulario-usuario` valida con `REGLAS_USUARIO` y lanza `guardar-usuario`.
2. `usuarios.js` revisa que la identificación y el correo no se repitan.
3. Hace `push`, `guardarUsuarios()` y `actualizarTabla()`.
4. `tabla-usuarios.renderizar()` crea las filas.

**Presentar un examen**
1. `presentar.js` crea un `<tarjeta-examen>` por examen.
2. El clic en Presentar lanza `elegir-examen`.
3. `registro-estudiante` valida y lanza `comenzar-examen`.
4. `iniciarExamen()` crea los `<pregunta-examen>` y arranca el reloj.
5. Cada `tic` guarda en `acme:examenEnCurso`.
6. Al presionar Terminar o con `tiempo-agotado` se llama `finalizarExamen()`, que califica, guarda en `acme:resultados` y muestra `<resultado-examen>`.

**Editar una pregunta de un examen**
1. `tabla-examenes` lanza `editar-examen`.
2. `examenes.js` busca el examen y llama `formularioExamen.editar()`.
3. Se crea un `<editor-pregunta>` por pregunta y se llena con `cargar()`.
4. Al guardar, `editores.map((editor) => editor.obtenerDatos())` arma todas las preguntas.
5. `examenes.js` reemplaza el examen por código y llama `guardarExamenes()`.
