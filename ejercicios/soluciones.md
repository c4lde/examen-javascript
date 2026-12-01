# Soluciones

Cada solución dice **qué tocar**, **el código** y **por qué funciona**, para que también puedas explicarla. Hay otras formas válidas de resolver cada ejercicio; estas siguen el estilo del proyecto.

---

## 1 · Buscador de usuarios en tiempo real

**Paso 1: el input en `html/usuarios.html`**, dentro de `<main>`, entre el formulario y la tabla:

```html
<section class="panel">
  <div class="campo">
    <label for="buscador">Buscar usuario</label>
    <input type="search" id="buscador" placeholder="Nombre, correo o identificación">
  </div>
</section>
```

**Paso 2: el texto cuando la tabla queda vacía.** Hoy `renderizar` siempre dice "No hay usuarios registrados.". Con un tercer parámetro, que tiene un valor por defecto, ese texto se puede cambiar. En `js/componentes/tabla-usuarios.js`:

```js
renderizar(usuarios, identificacionEditando, textoVacio = "No hay usuarios registrados.") {
  // ...
  celda.textContent = textoVacio;   // antes: "No hay usuarios registrados."
```

**Paso 3: filtrar en `js/usuarios.js`.** Arriba, con las otras constantes:

```js
const buscador = document.getElementById("buscador");
```

Y se cambia `actualizarTabla()`:

```js
function actualizarTabla() {
  const texto = buscador.value.trim().toLowerCase();
  const filtrados = usuarios.filter((u) =>
    u.nombre.toLowerCase().includes(texto) ||
    u.email.toLowerCase().includes(texto) ||
    u.identificacion.includes(texto)
  );
  const textoVacio = usuarios.length === 0
    ? "No hay usuarios registrados."
    : "No se encontraron usuarios con esa búsqueda.";
  tablaUsuarios.renderizar(filtrados, formularioUsuario.identificacionEditando, textoVacio);
}

// El evento input se dispara con cada letra que se escribe o se borra
buscador.addEventListener("input", actualizarTabla);
```

**Por qué funciona**
- Todo el CRUD (crear, editar, eliminar) ya termina llamando `actualizarTabla()`, así que el filtro se mantiene solo.
- Con el texto vacío, `"".includes("")` es `true`, por eso al inicio se ven todos los usuarios.
- Se filtra una **copia** (`filter` devuelve un arreglo nuevo). El arreglo `usuarios` y el localStorage no cambian.
- El resumen de la tabla ("Total: ...") cuenta los usuarios filtrados, porque recibe `filtrados`.

---

## 2 · Nuevo campo "ciudad"

**Paso 1: el campo en el template `tpl-formulario-usuario`** (`html/usuarios.html`), copiando el patrón de los otros campos:

```html
<div class="campo">
  <label for="ciudad">Ciudad</label>
  <input type="text" id="ciudad" name="ciudad" placeholder="Bucaramanga">
  <p id="error-ciudad" class="error"></p>
</div>
```

**Paso 2: la regla en `REGLAS_USUARIO`** (`js/componentes/formulario-usuario.js`):

```js
ciudad: (valor) =>
  valor.length >= 3 ? "" : "Escribe la ciudad (mínimo 3 letras).",
```

Con solo esto, la ciudad ya se valida en vivo, se valida al enviar y se limpia en `limpiarErrores()`, porque todos esos métodos recorren `REGLAS_USUARIO` con `for...in`. **El id del input debe ser igual al nombre de la regla.**

**Paso 3: guardarla en `enviar`** (dentro del objeto `usuario`):

```js
ciudad: this.campo("ciudad").value.trim(),
```

**Paso 4: llenarla en `editar(usuario)`:**

```js
const { identificacion, nombre, email, telefono, cargo, contrasena, ciudad } = usuario;
// ...
this.campo("ciudad").value = ciudad || "";   // los usuarios viejos no tienen ciudad
```

**Paso 5: la columna en la tabla.** En el template `tpl-tabla-usuarios` se agrega `<th>Ciudad</th>` antes de `<th>Cargo</th>`. En `js/componentes/tabla-usuarios.js`, dentro de `fila.append(...)`:

```js
crearCelda(usuario.ciudad || "Sin ciudad", "Ciudad"),
```

En la fila de "No hay usuarios" se cambia `celda.colSpan = 6` por `7`, porque ahora hay 7 columnas.

**Paso 6: el JSON.** Se agrega `"ciudad": "Bogotá"` a cada usuario. Para verlo hay que borrar el localStorage, porque el JSON solo se copia la primera vez.

**Por qué `|| ""` y `|| "Sin ciudad"`:** los usuarios guardados antes no tienen la propiedad, así que `usuario.ciudad` es `undefined`. Sin el `||`, el input mostraría el texto "undefined".

---

## 3 · Contraseña segura

En `REGLAS_USUARIO` (`js/componentes/formulario-usuario.js`) se reemplaza la regla `contrasena` por una función con varias revisiones:

```js
contrasena: (valor) => {
  if (valor.length < 8) return "La contraseña debe tener mínimo 8 caracteres.";
  if (!/[A-Z]/.test(valor)) return "Debe tener al menos una letra mayúscula.";
  if (!/\d/.test(valor)) return "Debe tener al menos un número.";
  return "";
},
```

**Por qué funciona**
- Cada regla devuelve el texto del error, o `""` si todo está bien. Así ya trabajan `validarCampo`, `validarEnVivo` y `enviar`, y no hay que tocarlos.
- `/[A-Z]/` busca **al menos una** mayúscula en cualquier parte; `/\d/` busca al menos un dígito.
- Con `return` se muestra el primer problema que encuentre.
- `Admin123` y `Docente123` cumplen las tres reglas.
- El login **no** se toca: ahí solo se revisa que la contraseña exista, no que sea segura.

---

## 4 · Bloquear el login después de 3 intentos

**Paso 1: dos métodos en `js/componentes/formulario-login.js`.** `bloquear` recibe un texto con valor por defecto, y se agrega `desbloquear`:

```js
bloquear(texto = "Ingresando...") {
  this.btnIngresar.disabled = true;
  this.btnIngresar.textContent = texto;
}

desbloquear() {
  this.btnIngresar.disabled = false;
  this.btnIngresar.textContent = "Ingresar";
}
```

**Paso 2: contar los intentos en `js/login.js`.** Arriba del listener:

```js
const MAXIMO_INTENTOS = 3;
const SEGUNDOS_BLOQUEO = 30;
let intentosFallidos = 0;

function bloquearPorUnTiempo() {
  let restantes = SEGUNDOS_BLOQUEO;
  formularioLogin.bloquear("Bloqueado");
  formularioLogin.mostrarMensaje(`Demasiados intentos. Espera ${restantes} s.`, "fallo");

  const intervalo = setInterval(() => {
    restantes--;
    formularioLogin.mostrarMensaje(`Demasiados intentos. Espera ${restantes} s.`, "fallo");
    if (restantes === 0) {
      clearInterval(intervalo);
      intentosFallidos = 0;
      formularioLogin.desbloquear();
      formularioLogin.mostrarMensaje("", "");
    }
  }, 1000);
}
```

Y dentro del listener se cambia el bloque `if (usuario === undefined)`:

```js
if (usuario === undefined) {
  intentosFallidos++;
  console.log(`Intento fallido de inicio de sesión: ${email}`);
  if (intentosFallidos >= MAXIMO_INTENTOS) {
    bloquearPorUnTiempo();
    return;
  }
  formularioLogin.mostrarMensaje(
    `Correo o contraseña incorrectos. Te quedan ${MAXIMO_INTENTOS - intentosFallidos} intento(s).`,
    "fallo"
  );
  return;
}
```

**Por qué funciona**
- `intentosFallidos` es `let` porque cambia.
- Con el botón `submit` deshabilitado, el formulario tampoco se envía con Enter.
- `clearInterval` detiene la cuenta regresiva. Sin él, seguiría bajando a números negativos.
- **Límite:** si se recarga la página, el contador vuelve a 0. Para que sobreviva a una recarga habría que guardarlo en `sessionStorage`. Sirve como reto extra.

---

## 5 · Botón "Duplicar examen"

**Paso 1: el botón en `js/componentes/tabla-examenes.js`**, dentro de `renderizar`, junto a los otros:

```js
botones.append(
  crearBoton("Editar", "btn btn-secundario btn-pequeno", "editar"),
  crearBoton("Duplicar", "btn btn-secundario btn-pequeno", "duplicar"),
  crearBoton("Eliminar", "btn btn-peligro btn-pequeno", "eliminar")
);
```

**No hay que tocar `clicEnTabla`.** Ya lanza un evento con el nombre `` `${accion}-examen` ``, así que el botón con `data-accion="duplicar"` lanza `duplicar-examen` solo. Esa es la ventaja de la delegación de eventos.

**Paso 2: escuchar el evento en `js/examenes.js`:**

```js
tablaExamenes.addEventListener("duplicar-examen", (e) => {
  const original = examenes.find((ex) => ex.codigo === e.detail.codigo);

  // Código nuevo que no exista: JS-001-C, JS-001-C2, JS-001-C3...
  let codigoNuevo = `${original.codigo}-C`;
  let numero = 2;
  while (examenes.find((ex) => ex.codigo === codigoNuevo) !== undefined) {
    codigoNuevo = `${original.codigo}-C${numero}`;
    numero++;
  }

  // Copia profunda: las preguntas de la copia no comparten memoria con las del original
  const copia = JSON.parse(JSON.stringify(original));
  copia.codigo = codigoNuevo;
  copia.titulo = `${original.titulo} (copia)`;

  examenes.push(copia);
  guardarExamenes(examenes);
  formularioExamen.mostrarMensaje(`Examen duplicado como ${codigoNuevo}.`, "exito");
  console.log("Examen duplicado:", codigoNuevo);
  actualizarTabla();
});
```

**Por qué no basta `{ ...original }`:** el spread copia solo el primer nivel. El arreglo `preguntas` sería **el mismo** en memoria para los dos exámenes, y si se modifica uno se modifica el otro. `JSON.parse(JSON.stringify(...))` crea objetos nuevos en todos los niveles.

---

## 6 · Un estudiante no puede repetir un examen

**Paso 1: un método en `js/componentes/registro-estudiante.js`** para mostrar el error debajo de la identificación:

```js
// La página lo llama cuando la identificación no puede presentar el examen
mostrarError(texto) {
  this.shadowRoot.getElementById("error-identificacion").textContent = texto;
  this.shadowRoot.getElementById("identificacion").classList.add("incorrecto");
}
```

**Paso 2: revisar antes de empezar, en `js/presentar.js`:**

```js
registroEstudiante.addEventListener("comenzar-examen", (e) => {
  const anterior = obtenerResultados().find((r) =>
    r.codigoExamen === examenActual.codigo && r.identificacion === e.detail.identificacion
  );
  if (anterior !== undefined) {
    registroEstudiante.mostrarError(`Ya presentaste este examen y obtuviste ${anterior.porcentaje} %.`);
    return;
  }
  estudiante = e.detail;
  iniciarExamen(null);
});
```

**Por qué funciona**
- Cada resultado guarda `codigoExamen` e `identificacion` (ver `finalizarExamen`).
- La condición usa `&&`: tienen que coincidir el examen **y** la persona. Con `||` bloquearía a todos los que presentaron cualquier examen.
- La validación queda en la página y el componente solo muestra el mensaje: el componente no sabe nada del localStorage.

---

## 7 · Reloj amarillo a la mitad del tiempo

**Paso 1: el estilo en el template `tpl-reloj-examen`** (`html/presentar.html`), antes de `.reloj.alerta`:

```css
/* Mitad del tiempo: aviso amarillo */
.reloj.mitad {
  border-color: #f5c542;
}
.reloj.mitad #tiempo {
  color: #f5c542;
}
```

Tiene que ir **dentro del template**, porque el reloj tiene Shadow DOM: un estilo en `css/style.css` no lo alcanza.

**Paso 2: `pintar()` en `js/componentes/reloj-examen.js`:**

```js
pintar() {
  const total = Number(this.getAttribute("minutos")) * 60;
  const enAlerta = this.segundosRestantes <= 60 && this.segundosRestantes > 0;
  const enMitad = !enAlerta && this.segundosRestantes <= total / 2 && this.segundosRestantes > 0;

  this.textoTiempo.textContent = formatoTiempo(this.segundosRestantes);
  this.caja.classList.toggle("alerta", enAlerta);
  this.caja.classList.toggle("mitad", enMitad);
}
```

**Por qué funciona**
- `pintar()` se llama en cada `tic`, al iniciar y al recuperar el examen, así que funciona en todos los casos.
- `!enAlerta` hace que el rojo tenga prioridad.
- En el examen de 1 minuto nunca se ve amarillo: la mitad (30 s) ya está dentro del último minuto.

---

## 8 · Página de resultados

**Paso 1: `html/resultados.html`** (nuevo). Se copia la cabecera de `usuarios.html` y se cambian los scripts:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Resultados · Acme School</title>
  <link rel="icon" href="../imagenes/logo.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/style.css">
  <script src="../js/script.js" defer></script>
  <script src="../js/componentes/acme-menu.js" defer></script>
  <script src="../js/resultados.js" defer></script>
</head>
<body>
  <acme-menu activo="resultados"></acme-menu>
  <main>
    <section class="panel">
      <div class="encabezado-pagina">
        <h1>Resultados</h1>
        <p id="resumenResultados" class="subtitulo"></p>
      </div>
      <div class="campo">
        <label for="filtroExamen">Examen</label>
        <select id="filtroExamen">
          <option value="">Todos los exámenes</option>
        </select>
      </div>
      <div class="contenedor-tabla">
        <table>
          <thead>
            <tr>
              <th>Estudiante</th>
              <th>Identificación</th>
              <th>Examen</th>
              <th>Porcentaje</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody id="cuerpoResultados"></tbody>
        </table>
      </div>
    </section>
  </main>
</body>
</html>
```

**Paso 2: `js/resultados.js`** (nuevo):

```js
// R1: Solo usuarios autenticados.
protegerPagina();

const filtroExamen = document.getElementById("filtroExamen");
const cuerpoResultados = document.getElementById("cuerpoResultados");
const resumenResultados = document.getElementById("resumenResultados");

const resultados = obtenerResultados();

// R2: Una opción por examen, sin repetir (Set elimina los repetidos)
const codigos = [...new Set(resultados.map((r) => r.codigoExamen))];
codigos.forEach((codigo) => {
  const opcion = document.createElement("option");
  opcion.value = codigo;
  opcion.textContent = codigo;
  filtroExamen.append(opcion);
});

// R3: Pinta la tabla y el resumen según el examen elegido
function mostrarResultados() {
  const filtrados = filtroExamen.value === ""
    ? resultados
    : resultados.filter((r) => r.codigoExamen === filtroExamen.value);

  const filas = filtrados.map((r) => {
    const fila = document.createElement("tr");
    fila.append(
      crearCelda(r.nombre, "Estudiante"),
      crearCelda(r.identificacion, "Identificación"),
      crearCelda(r.tituloExamen, "Examen"),
      crearCelda(`${r.porcentaje} %`, "Porcentaje"),
      crearCelda(r.aprobado ? "Aprobó" : "No aprobó", "Estado")
    );
    return fila;
  });

  if (filas.length === 0) {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 5;
    celda.className = "vacio";
    celda.textContent = "Todavía no hay resultados.";
    fila.append(celda);
    filas.push(fila);
  }
  cuerpoResultados.replaceChildren(...filas);

  const aprobados = filtrados.filter((r) => r.aprobado).length;
  const promedio = filtrados.length === 0
    ? 0
    : Math.round(filtrados.reduce((suma, r) => suma + r.porcentaje, 0) / filtrados.length);
  resumenResultados.textContent = `Resultados: ${filtrados.length} | Aprobados: ${aprobados} | Promedio: ${promedio} %`;
}

filtroExamen.addEventListener("change", mostrarResultados);
mostrarResultados();
```

**Paso 3: el enlace en `js/componentes/acme-menu.js`**, dentro del `else` (con sesión), después de Exámenes:

```js
this.crearEnlace("Resultados", "html/resultados.html", "resultados"),
```

**Por qué funciona**
- `protegerPagina()` y `crearCelda()` ya existen en `script.js` y se reutilizan.
- El promedio revisa `filtrados.length === 0`, para no dividir entre 0, que daría `NaN`.
- El atributo `activo="resultados"` hace que el menú subraye el enlace.

---

## 9 · Web Component `<estadisticas-examenes>`

**Paso 1: `js/componentes/estadisticas-examenes.js`** (nuevo):

```js
// =========================================================
// Web Component <estadisticas-examenes>
// Resumen del banco de exámenes.
// Plantilla: <template id="tpl-estadisticas-examenes"> en html/examenes.html
// Método para la página: renderizar(examenes)
// =========================================================

class EstadisticasExamenes extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    const plantilla = document.getElementById("tpl-estadisticas-examenes");
    this.shadowRoot.appendChild(plantilla.content.cloneNode(true));
  }

  escribir(id, texto) {
    this.shadowRoot.getElementById(id).textContent = texto;
  }

  renderizar(examenes) {
    const totalPreguntas = examenes.reduce((suma, ex) => suma + ex.preguntas.length, 0);
    const promedioTiempo = examenes.length === 0
      ? 0
      : Math.round(examenes.reduce((suma, ex) => suma + ex.tiempo, 0) / examenes.length);
    // El examen con más preguntas: se compara cada uno con el mayor encontrado hasta ahora
    const masLargo = examenes.reduce(
      (mayor, ex) => (mayor === null || ex.preguntas.length > mayor.preguntas.length ? ex : mayor),
      null
    );

    this.escribir("total", examenes.length);
    this.escribir("preguntas", totalPreguntas);
    this.escribir("promedio", `${promedioTiempo} min`);
    this.escribir("masLargo", masLargo === null ? "—" : masLargo.titulo);
  }
}

customElements.define("estadisticas-examenes", EstadisticasExamenes);
```

**Paso 2: en `html/examenes.html`**
- El script, antes de `examenes.js`: `<script src="../js/componentes/estadisticas-examenes.js" defer></script>`
- La etiqueta, en `<main>`: `<estadisticas-examenes id="estadisticas"></estadisticas-examenes>`
- El template:

```html
<template id="tpl-estadisticas-examenes">
  <link rel="stylesheet" href="../css/style.css">
  <style>
    /* .detalle no está en style.css: se define aquí, dentro del Shadow DOM */
    .detalle {
      list-style: none;
      display: grid;
      gap: 6px;
      padding: 0;
    }
  </style>
  <section class="panel">
    <h2>Resumen</h2>
    <ul class="detalle">
      <li>Exámenes: <strong id="total"></strong></li>
      <li>Preguntas en total: <strong id="preguntas"></strong></li>
      <li>Tiempo promedio: <strong id="promedio"></strong></li>
      <li>Examen con más preguntas: <strong id="masLargo"></strong></li>
    </ul>
  </section>
</template>
```

**Paso 3: en `js/examenes.js`**

```js
const estadisticas = document.getElementById("estadisticas");

function actualizarTabla() {
  tablaExamenes.renderizar(examenes, formularioExamen.codigoEditando);
  estadisticas.renderizar(examenes);
}
```

Como el CRUD ya llama `actualizarTabla()`, las estadísticas se actualizan solas.

**Por qué funciona:** el orden de los `<script defer>` importa. El componente se define antes de que corra `examenes.js`, así que cuando la página llama `estadisticas.renderizar(...)`, el método ya existe.

---

## 10 · Revisión de respuestas al terminar

**Paso 1: en el template `tpl-resultado-examen`** (`html/presentar.html`), antes del botón Volver:

```html
<ol id="revision" class="revision"></ol>
```

Y en su `<style>`:

```css
.revision {
  width: 100%;
  text-align: left;
  display: grid;
  gap: 10px;
}
.revision li {
  padding: 8px 12px;
  border-left: 4px solid var(--color-peligro);
}
.revision li.bien {
  border-left-color: var(--color-primario);
}
```

**Paso 2: al final de `mostrar(resultado, examen)`** (`js/componentes/resultado-examen.js`):

```js
const items = examen.preguntas.map((pregunta, indice) => {
  const elegida = resultado.respuestas[indice];   // posición elegida o null
  const correcta = pregunta.respuestas.findIndex((r) => r.correcta);
  const textoCorrecta = pregunta.respuestas[correcta].descripcion;

  let detalle = "";
  if (elegida === null) {
    detalle = `Sin responder. La correcta era: ${textoCorrecta}`;
  } else if (elegida === correcta) {
    detalle = `Bien: ${textoCorrecta}`;
  } else {
    detalle = `Elegiste: ${pregunta.respuestas[elegida].descripcion}. La correcta era: ${textoCorrecta}`;
  }

  const item = document.createElement("li");
  item.classList.toggle("bien", elegida === correcta);
  const enunciado = document.createElement("strong");
  enunciado.textContent = pregunta.enunciado;
  const texto = document.createElement("p");
  texto.textContent = detalle;
  item.append(enunciado, texto);
  return item;
});
this.shadowRoot.getElementById("revision").replaceChildren(...items);
```

**Por qué aquí sí se muestra la correcta:** `<pregunta-examen>` la oculta para que no la vean con F12 **mientras** presentan. Cuando se muestra el resultado, el examen ya terminó: las respuestas están bloqueadas y guardadas.

**Ojo:** `resultado.respuestas[indice]` y `examen.preguntas[indice]` se emparejan por **posición**. Por eso es importante que el orden de las preguntas no cambie.

---

## 11 · Categorías cargadas desde un JSON

**Paso 1: `json/categorias.json`** (nuevo):

```json
["JavaScript", "DOM", "Asincronía", "Web Components"]
```

**Paso 2: el `select` en el template `tpl-formulario-examen`** (`html/examenes.html`), después de Porcentaje:

```html
<div class="campo">
  <label for="categoria">Categoría</label>
  <select id="categoria" name="categoria">
    <option value="">Selecciona una categoría</option>
  </select>
  <p id="error-categoria" class="error"></p>
</div>
```

**Paso 3: en `js/componentes/formulario-examen.js`**

La regla, en `REGLAS_EXAMEN`:

```js
categoria: (valor) => valor !== "" ? "" : "Elige una categoría.",
```

En `enviar`, dentro del objeto `examen`:

```js
categoria: this.campo("categoria").value,
```

En `editar(examen)`:

```js
this.campo("categoria").value = examen.categoria || "";
```

Y un método nuevo para que la página le pase las categorías:

```js
// Crea una <option> por categoría (la primera opción vacía se conserva)
ponerCategorias(categorias) {
  const select = this.campo("categoria");
  categorias.forEach((categoria) => {
    const opcion = document.createElement("option");
    opcion.value = categoria;
    opcion.textContent = categoria;
    select.append(opcion);
  });
}
```

**Paso 4: cargarlas en `js/examenes.js`:**

```js
// R6: Las categorías vienen de un JSON externo
async function cargarCategorias() {
  try {
    const categorias = await cargarJSON("categorias.json");
    formularioExamen.ponerCategorias(categorias);
  } catch (error) {
    formularioExamen.mostrarMensaje("No se pudieron cargar las categorías. Abre el proyecto con Live Server.", "fallo");
    console.error(error.message);
  }
}

cargarCategorias();
```

**Por qué funciona**
- `cargarJSON` ya existe en `script.js`: hace el `fetch`, revisa `respuesta.ok` y lanza un error si falla. Por eso el `try/catch` lo atrapa.
- `limpiarCampos` deja el select en `""`, que es la primera opción. Por eso no hay que tocar `limpiar()`.
- Los exámenes viejos no tienen categoría (`undefined`), así que al editarlos se pide elegir una. Eso está bien, porque ahora es obligatoria.

---

## 12 · Botón "Restablecer datos de ejemplo"

**Paso 1: el botón en `html/usuarios.html`**, en el primer panel:

```html
<button type="button" id="btnRestablecer" class="btn btn-peligro">Restablecer datos de ejemplo</button>
```

**Paso 2: en `js/usuarios.js`:**

```js
const btnRestablecer = document.getElementById("btnRestablecer");

btnRestablecer.addEventListener("click", async () => {
  // Primer clic: "¿Seguro?". Segundo clic: continúa.
  if (!confirmarConDobleClic(btnRestablecer)) return;

  [CLAVE_USUARIOS, CLAVE_EXAMENES, CLAVE_RESULTADOS, CLAVE_EN_CURSO].forEach((clave) => {
    localStorage.removeItem(clave);
  });
  await inicializarDatos();   // vuelve a copiar el JSON porque las claves ya no existen
  console.log("Datos restablecidos");
  cerrarSesion();             // borra la sesión y manda al login
});
```

**Por qué funciona**
- `inicializarDatos()` solo copia el JSON si las claves **no existen**. Por eso primero se borran.
- Es `async` y se usa `await`, para no salir de la página antes de que termine de copiar.
- Se cierra la sesión porque el usuario conectado podría no existir en los datos de ejemplo.
- Se usan las constantes `CLAVE_...` y no los textos escritos a mano. Así, si cambia el nombre de una clave, se cambia en un solo lugar.

---

## 13 · Ordenar la tabla de exámenes

**Paso 1: el select en `html/examenes.html`**, antes de `<tabla-examenes>`:

```html
<section class="panel">
  <div class="campo">
    <label for="ordenExamenes">Ordenar por</label>
    <select id="ordenExamenes">
      <option value="">Como se crearon</option>
      <option value="titulo">Título (A-Z)</option>
      <option value="tiempo">Tiempo (menor a mayor)</option>
      <option value="preguntas">Más preguntas primero</option>
    </select>
  </div>
</section>
```

**Paso 2: en `js/examenes.js`:**

```js
const ordenExamenes = document.getElementById("ordenExamenes");

function actualizarTabla() {
  // sort cambia el arreglo original: por eso se ordena una COPIA
  const copia = [...examenes];
  if (ordenExamenes.value === "titulo") copia.sort((a, b) => a.titulo.localeCompare(b.titulo));
  if (ordenExamenes.value === "tiempo") copia.sort((a, b) => a.tiempo - b.tiempo);
  if (ordenExamenes.value === "preguntas") copia.sort((a, b) => b.preguntas.length - a.preguntas.length);
  tablaExamenes.renderizar(copia, formularioExamen.codigoEditando);
}

ordenExamenes.addEventListener("change", actualizarTabla);
```

**Por qué funciona**
- `sort` **modifica** el arreglo sobre el que se llama. Si se ordenara `examenes`, el siguiente `guardarExamenes(examenes)` guardaría el nuevo orden en localStorage. Con `[...examenes]` se ordena una copia.
- `localeCompare` compara texto respetando tildes y la ñ.
- Para números, `a - b` da un negativo si `a` va primero. `b - a` invierte el orden.
- Editar y eliminar siguen funcionando, porque buscan por **código**, no por posición en la tabla.
