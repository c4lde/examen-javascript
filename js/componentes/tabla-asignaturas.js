// =========================================================
// Web Component <tabla-asignaturas>
// Muestra las asignaturas registradas con botones Editar y Eliminar.
// Plantilla: <template id="tpl-tabla-asignaturas"> en html/asignaturas.html
// Eventos que emite: "editar-asignatura" y "eliminar-asignatura" con detail { codigo }
// Método para la página: renderizar(asignaturas, codigoEditando, examenes)
// =========================================================

class TablaAsignaturas extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    // Se clona el <template> de la página dentro del Shadow DOM
    const plantilla = document.getElementById("tpl-tabla-asignaturas");
    this.shadowRoot.appendChild(plantilla.content.cloneNode(true));
    this.cuerpo = this.shadowRoot.getElementById("cuerpo");
    this.resumen = this.shadowRoot.getElementById("resumen");
  }

  connectedCallback() {
    this.cuerpo.addEventListener("click", this.clicEnTabla);
  }

  disconnectedCallback() {
    this.cuerpo.removeEventListener("click", this.clicEnTabla);
  }

  // UN solo listener para todos los botones (delegación de eventos)
  clicEnTabla = (e) => {
    const boton = e.target;
    const accion = boton.getAttribute("data-accion");
    if (accion === null) return;

    // Eliminar pide un segundo clic para confirmar
    if (accion === "eliminar" && !confirmarConDobleClic(boton)) return;

    // botón → div.celda-acciones → td → tr
    const fila = boton.parentElement.parentElement.parentElement;
    this.dispatchEvent(new CustomEvent(`${accion}-asignatura`, {
      detail: { codigo: fila.getAttribute("data-id") },
      bubbles: true
    }));
  };

  // Pinta una fila por asignatura. La fila en edición se resalta.
  // "examenes" se usa para mostrar cuántos exámenes tiene cada asignatura.
  renderizar(asignaturas, codigoEditando, examenes) {
    const filas = asignaturas.map((asignatura) => {
      const fila = document.createElement("tr");
      fila.setAttribute("data-id", asignatura.codigo);
      fila.classList.toggle("editando", asignatura.codigo === codigoEditando);

      const celdaCodigo = crearCelda("", "Código");
      const etiqueta = document.createElement("span");
      etiqueta.className = "etiqueta";
      etiqueta.textContent = asignatura.codigo;
      celdaCodigo.append(etiqueta);

      const celdaAcciones = crearCelda("", "Acciones");
      const botones = document.createElement("div");
      botones.className = "celda-acciones";
      botones.append(
        crearBoton("Editar", "btn btn-secundario btn-pequeno", "editar"),
        crearBoton("Eliminar", "btn btn-peligro btn-pequeno", "eliminar")
      );
      celdaAcciones.append(botones);

      const totalExamenes = examenes.filter((ex) => ex.asignatura === asignatura.codigo).length;

      fila.append(
        celdaCodigo,
        crearCelda(asignatura.nombre, "Nombre"),
        crearCelda(asignatura.descripcion, "Descripción"),
        crearCelda(asignatura.creditos, "Créditos"),
        crearCelda(totalExamenes, "Exámenes"),
        celdaAcciones
      );
      return fila;
    });

    if (filas.length === 0) {
      const fila = document.createElement("tr");
      const celda = document.createElement("td");
      celda.colSpan = 6;
      celda.className = "vacio";
      celda.textContent = "No hay asignaturas registradas.";
      fila.append(celda);
      filas.push(fila);
    }

    this.cuerpo.replaceChildren(...filas);

    const totalCreditos = asignaturas.reduce((suma, a) => suma + a.creditos, 0);
    this.resumen.textContent = `Asignaturas: ${asignaturas.length} | Créditos en total: ${totalCreditos}`;
  }
}

customElements.define("tabla-asignaturas", TablaAsignaturas);
