// =========================================================
// Gestión de asignaturas (página privada)
// Une los componentes <formulario-asignatura> y <tabla-asignaturas>
// con los datos guardados en localStorage.
// =========================================================

// R1: Solo usuarios autenticados. Sin sesión, se vuelve al login.
protegerPagina();

const formularioAsignatura = document.getElementById("formularioAsignatura");
const tablaAsignaturas = document.getElementById("tablaAsignaturas");

let asignaturas = obtenerAsignaturas();
// Los exámenes solo se leen: para contar cuántos usa cada asignatura
const examenes = obtenerExamenes();

// R2: Mostrar las asignaturas registradas en la tabla.
function actualizarTabla() {
  tablaAsignaturas.renderizar(asignaturas, formularioAsignatura.codigoEditando, examenes);
}

// R3: Crear o actualizar. El formulario ya validó los campos;
//     aquí se revisa que el código no se repita y se guarda en localStorage.
formularioAsignatura.addEventListener("guardar-asignatura", (e) => {
  const { asignatura, codigoEditando } = e.detail;

  // [AQUI] que no se repita el codigo de la asignatura (solo al crear)
  if (codigoEditando === null && asignaturas.find((a) => a.codigo === asignatura.codigo) !== undefined) {
    formularioAsignatura.mostrarMensaje("Ya existe una asignatura con ese código.", "fallo");
    return;
  }

  if (codigoEditando === null) {
    asignaturas.push(asignatura);
    console.log("Asignatura creada:", asignatura.codigo);
  } else {
    const indice = asignaturas.findIndex((a) => a.codigo === codigoEditando);
    asignaturas[indice] = asignatura;
    console.log("Asignatura actualizada:", asignatura.codigo);
  }

  guardarAsignaturas(asignaturas);
  formularioAsignatura.limpiar();
  formularioAsignatura.mostrarMensaje(
    `Asignatura "${asignatura.nombre}" ${codigoEditando === null ? "creada" : "actualizada"}.`,
    "exito"
  );
  actualizarTabla();
});

// R4: Editar: la tabla avisa qué asignatura se eligió y el formulario se llena con sus datos.
tablaAsignaturas.addEventListener("editar-asignatura", (e) => {
  const asignatura = asignaturas.find((a) => a.codigo === e.detail.codigo);
  formularioAsignatura.editar(asignatura);
  actualizarTabla();
});

// R5: Eliminar (la tabla ya pidió el doble clic de confirmación).
//     No se puede borrar una asignatura que tenga exámenes asociados.
tablaAsignaturas.addEventListener("eliminar-asignatura", (e) => {
  const { codigo } = e.detail;
  const asignatura = asignaturas.find((a) => a.codigo === codigo);

  // [AQUI] no deja borrar una asignatura si algún examen la usa
  const totalExamenes = examenes.filter((ex) => ex.asignatura === codigo).length;
  if (totalExamenes > 0) {
    formularioAsignatura.mostrarMensaje(
      `No se puede eliminar "${asignatura.nombre}": tiene ${totalExamenes} examen(es) asociado(s).`,
      "fallo"
    );
    actualizarTabla(); // devuelve el botón a "Eliminar"
    return;
  }

  asignaturas = asignaturas.filter((a) => a.codigo !== codigo);
  guardarAsignaturas(asignaturas);
  if (formularioAsignatura.codigoEditando === codigo) formularioAsignatura.limpiar();
  formularioAsignatura.mostrarMensaje(`Asignatura "${asignatura.nombre}" eliminada.`, "exito");
  console.log("Asignatura eliminada:", codigo);
  actualizarTabla();
});

// Al cancelar la edición se quita el resaltado de la fila
formularioAsignatura.addEventListener("cancelar-edicion", () => {
  formularioAsignatura.mostrarMensaje("", "");
  actualizarTabla();
});

actualizarTabla();
