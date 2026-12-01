// =========================================================
// Web Component <formulario-asignatura>
// Formulario para crear y actualizar asignaturas. Valida cada campo.
// Plantilla: <template id="tpl-formulario-asignatura"> en html/asignaturas.html
// Evento que emite: "guardar-asignatura" con detail { asignatura, codigoEditando }
// Métodos para la página: editar(asignatura), limpiar(), mostrarMensaje(texto, tipo)
// =========================================================

// [AQUI] validaciones de la asignatura (codigo, nombre, creditos, descripcion)
// Reglas de validación: cada campo devuelve un mensaje de error o "" si está bien
const REGLAS_ASIGNATURA = {
  codigo: (valor) =>
    /^[A-Z0-9-]{3,12}$/.test(valor.toUpperCase()) ? "" : "Entre 3 y 12 caracteres: letras, números o guion.",
  nombre: (valor) =>
    valor.length >= 3 ? "" : "Escribe el nombre (mínimo 3 caracteres).",
  // /^\d+$/ exige un número entero; después se revisa el rango
  creditos: (valor) =>
    /^\d+$/.test(valor) && Number(valor) >= 1 && Number(valor) <= 10 ? "" : "Número entero entre 1 y 10.",
  descripcion: (valor) =>
    valor.length >= 10 ? "" : "Describe la asignatura (mínimo 10 caracteres)."
};

class FormularioAsignatura extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    // Se clona el <template> de la página dentro del Shadow DOM
    const plantilla = document.getElementById("tpl-formulario-asignatura");
    this.shadowRoot.appendChild(plantilla.content.cloneNode(true));

    this.formulario = this.shadowRoot.getElementById("formulario");
    this.titulo = this.shadowRoot.getElementById("tituloFormulario");
    this.mensaje = this.shadowRoot.getElementById("mensaje");
    this.btnGuardar = this.shadowRoot.getElementById("btnGuardar");
    this.btnCancelar = this.shadowRoot.getElementById("btnCancelar");

    // null = modo crear; con valor = código de la asignatura que se está editando
    this.codigoEditando = null;
  }

  connectedCallback() {
    this.formulario.addEventListener("input", this.validarEnVivo);
    this.formulario.addEventListener("submit", this.enviar);
    this.btnCancelar.addEventListener("click", this.cancelar);
  }

  disconnectedCallback() {
    this.formulario.removeEventListener("input", this.validarEnVivo);
    this.formulario.removeEventListener("submit", this.enviar);
    this.btnCancelar.removeEventListener("click", this.cancelar);
  }

  // Devuelve el campo del formulario (cada input tiene como id el nombre del dato)
  campo(nombreCampo) {
    return this.shadowRoot.getElementById(nombreCampo);
  }

  // Valida un campo con REGLAS_ASIGNATURA, muestra el error debajo y marca el input
  validarCampo(nombreCampo) {
    const input = this.campo(nombreCampo);
    const error = REGLAS_ASIGNATURA[nombreCampo](input.value.trim());
    this.shadowRoot.getElementById(`error-${nombreCampo}`).textContent = error;
    input.classList.toggle("incorrecto", error !== "");
    return error === "";
  }

  // UN solo listener para todo el formulario: el evento input burbujea desde cada campo
  validarEnVivo = (e) => {
    if (REGLAS_ASIGNATURA[e.target.id] !== undefined) this.validarCampo(e.target.id);
  };

  enviar = (e) => {
    e.preventDefault();

    // Se validan TODOS los campos para mostrar todos los errores
    let errores = 0;
    for (const nombreCampo in REGLAS_ASIGNATURA) {
      if (!this.validarCampo(nombreCampo)) errores++;
    }
    if (errores > 0) {
      this.mostrarMensaje(`Revisa el formulario: hay ${errores} campo(s) con error.`, "fallo");
      return;
    }

    const asignatura = {
      // En edición el código no cambia (el input está deshabilitado)
      codigo: this.codigoEditando !== null
        ? this.codigoEditando
        : this.campo("codigo").value.trim().toUpperCase(),
      nombre: this.campo("nombre").value.trim(),
      descripcion: this.campo("descripcion").value.trim(),
      creditos: Number(this.campo("creditos").value)
    };

    this.dispatchEvent(new CustomEvent("guardar-asignatura", {
      detail: { asignatura, codigoEditando: this.codigoEditando },
      bubbles: true
    }));
  };

  cancelar = () => {
    this.limpiar();
    this.dispatchEvent(new CustomEvent("cancelar-edicion", { bubbles: true }));
  };

  // Llena el formulario con una asignatura y lo pasa a modo editar
  editar(asignatura) {
    const { codigo, nombre, descripcion, creditos } = asignatura;
    this.campo("codigo").value = codigo;
    this.campo("nombre").value = nombre;
    this.campo("descripcion").value = descripcion;
    this.campo("creditos").value = creditos;

    this.codigoEditando = codigo;
    this.campo("codigo").disabled = true; // el código es la llave (los exámenes lo usan), no se cambia
    this.titulo.textContent = `Editando: ${nombre}`;
    this.btnGuardar.textContent = "Guardar cambios";
    this.btnCancelar.classList.remove("oculto");
    this.limpiarErrores();
    this.mostrarMensaje("", "");
  }

  // Deja el formulario vacío y en modo crear
  limpiar() {
    limpiarCampos(this.formulario);
    this.codigoEditando = null;
    this.campo("codigo").disabled = false;
    this.titulo.textContent = "Nueva asignatura";
    this.btnGuardar.textContent = "Crear asignatura";
    this.btnCancelar.classList.add("oculto");
    this.limpiarErrores();
  }

  limpiarErrores() {
    for (const nombreCampo in REGLAS_ASIGNATURA) {
      this.shadowRoot.getElementById(`error-${nombreCampo}`).textContent = "";
      this.campo(nombreCampo).classList.remove("incorrecto");
    }
  }

  mostrarMensaje(texto, tipo) {
    mostrarMensaje(this.mensaje, texto, tipo);
  }
}

customElements.define("formulario-asignatura", FormularioAsignatura);
