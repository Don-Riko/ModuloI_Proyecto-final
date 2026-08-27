/**
 * ============================================
 *   💬 CAJA DE COMENTARIOS — PROYECTO FINAL
 *   DEV.F - Módulo I: DOM
 * ============================================
 *
 * Conceptos del DOM practicados:
 *   - Selección de elementos y manejo de eventos (submit, click, input, change)
 *   - Creación / clonación (<template>) / edición / eliminación de nodos
 *   - Modificación dinámica del contenido y clases de la página
 *
 * Funcionalidad base (requisitos):
 *   - Formulario con campo de texto + botón para agregar
 *   - El comentario aparece debajo del formulario
 *   - Cada comentario muestra fecha y hora de publicación
 *   - Botón para eliminar comentarios
 *
 * Extras (proyecto final):
 *   - Editar comentarios en línea (con marca "editado")
 *   - Likes / me gusta
 *   - Calificación con estrellas (rating)
 *   - Búsqueda, filtro (por estrellas) y ordenamiento
 *   - Tema claro / oscuro persistente
 *   - Validación + contador de caracteres
 *   - Persistencia con localStorage + datos dummy iniciales
 */

// ─────────────────────────────────────────────
// 📌 SELECCIÓN DE ELEMENTOS DEL DOM
// ─────────────────────────────────────────────
const form = document.getElementById("comentarioForm");
const inputAutor = document.getElementById("inputAutor");
const inputComentario = document.getElementById("inputComentario");
const errorMsg = document.getElementById("errorMsg");
const charCounter = document.getElementById("charCounter");
const lista = document.getElementById("comentariosLista");
const contador = document.getElementById("contador");
const btnLimpiar = document.getElementById("btnLimpiar");
const template = document.getElementById("comentarioTemplate");

const ratingInput = document.getElementById("ratingInput");
const ratingHint = document.getElementById("ratingHint");
const estrellas = Array.from(ratingInput.querySelectorAll(".star"));

const inputObra = document.getElementById("inputObra");
const inputBuscar = document.getElementById("inputBuscar");
const selectObra = document.getElementById("selectObra");
const selectFiltro = document.getElementById("selectFiltro");
const selectOrden = document.getElementById("selectOrden");
const btnTema = document.getElementById("btnTema");

const MAX_CHARS = 280;
const STORAGE_KEY = "proyectoFinalComentarios.v2";
const TEMA_KEY = "proyectoFinalTema.v1";

// ─────────────────────────────────────────────
// 🗂️ ESTADO
// ─────────────────────────────────────────────
let comentarios = cargarComentarios();
let ratingSeleccionado = 0; // rating del formulario (0 = sin calificar)

// ─────────────────────────────────────────────
// 💾 PERSISTENCIA (localStorage)
// ─────────────────────────────────────────────
function cargarComentarios() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado) return JSON.parse(guardado);
  } catch (e) {
    console.warn("No se pudo leer localStorage:", e);
  }
  // Datos dummy iniciales (solo la primera vez)
  return [
    {
      id: generarId(),
      autor: "Ada Lovelace",
      obra: "Cien años de soledad",
      texto: "¡Una obra maestra! Excelente para practicar el DOM. 🎉",
      rating: 5,
      likes: 3,
      liked: false,
      editado: false,
      fecha: Date.now() - 1000 * 60 * 60 * 5,
    },
    {
      id: generarId(),
      autor: "Grace Hopper",
      obra: "Interestelar",
      texto: "Me gustó poder editar y dar like a los comentarios.",
      rating: 4,
      likes: 1,
      liked: false,
      editado: false,
      fecha: Date.now() - 1000 * 60 * 90,
    },
    {
      id: generarId(),
      autor: "",
      obra: "",
      texto: "Selecciona una obra, escribe un comentario, califícalo con estrellas y aparecerá aquí abajo.",
      rating: 0,
      likes: 0,
      liked: false,
      editado: false,
      fecha: Date.now() - 1000 * 60 * 10,
    },
  ];
}

function guardarComentarios() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comentarios));
  } catch (e) {
    console.warn("No se pudo escribir en localStorage:", e);
  }
}

// ─────────────────────────────────────────────
// 🛠️ UTILIDADES
// ─────────────────────────────────────────────
function generarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/** Formatea una fecha a un texto legible en español (fecha y hora). */
function formatearFecha(timestamp) {
  const fecha = new Date(timestamp);
  return fecha.toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Obtiene la inicial para el avatar. */
function obtenerInicial(autor) {
  const nombre = (autor || "").trim();
  return nombre ? nombre.charAt(0).toUpperCase() : "👤";
}

/** Devuelve estrellas visuales (llenas/vacías) para una calificación. */
function estrellasTexto(rating) {
  if (!rating) return "";
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

/** Escapa texto para búsquueda insensible a mayúsculas/acentos. */
function normalizar(texto) {
  return (texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// ─────────────────────────────────────────────
// ⭐ RATING DEL FORMULARIO
// ─────────────────────────────────────────────
function pintarEstrellasForm(valor) {
  estrellas.forEach((star) => {
    const v = Number(star.dataset.value);
    star.classList.toggle("active", v <= valor);
  });
  const textos = ["Sin calificar", "Muy malo", "Malo", "Regular", "Bueno", "Excelente"];
  ratingHint.textContent = textos[valor] || "Sin calificar";
}

// Hover: previsualiza; Click: fija el valor
estrellas.forEach((star) => {
  const v = Number(star.dataset.value);
  star.addEventListener("mouseenter", () => pintarEstrellasForm(v));
  star.addEventListener("click", () => {
    // clic en la misma estrella activa -> resetea a 0
    ratingSeleccionado = ratingSeleccionado === v ? 0 : v;
    pintarEstrellasForm(ratingSeleccionado);
  });
});
ratingInput.addEventListener("mouseleave", () => pintarEstrellasForm(ratingSeleccionado));

// ─────────────────────────────────────────────
// 🎨 RENDERIZADO (manipulación del DOM)
// ─────────────────────────────────────────────

/** Aplica búsqueda + filtro + orden y devuelve la lista a mostrar. */
function comentariosVisibles() {
  const q = normalizar(inputBuscar.value.trim());
  const filtro = selectFiltro.value;
  const orden = selectOrden.value;
  const obra = selectObra.value;

  let resultado = comentarios.filter((c) => {
    // Búsqueda por texto, autor u obra
    if (q) {
      const enTexto = normalizar(c.texto).includes(q);
      const enAutor = normalizar(c.autor).includes(q);
      const enObra = normalizar(c.obra).includes(q);
      if (!enTexto && !enAutor && !enObra) return false;
    }
    // Filtro por obra
    if (obra !== "all" && (c.obra || "") !== obra) return false;
    // Filtro por calificación
    if (filtro === "unrated") return !c.rating;
    if (filtro !== "all") return c.rating >= Number(filtro);
    return true;
  });

  // Ordenamiento
  resultado.sort((a, b) => {
    switch (orden) {
      case "old": return a.fecha - b.fecha;
      case "likes": return b.likes - a.likes;
      case "rating": return (b.rating || 0) - (a.rating || 0);
      case "recent":
      default: return b.fecha - a.fecha;
    }
  });

  return resultado;
}

/** Crea el nodo de un comentario clonando el <template>. */
function crearNodoComentario(c) {
  const nodo = template.content.firstElementChild.cloneNode(true);
  nodo.dataset.id = c.id;

  nodo.querySelector("[data-avatar]").textContent = obtenerInicial(c.autor);
  nodo.querySelector("[data-autor]").textContent =
    c.autor && c.autor.trim() !== "" ? c.autor.trim() : "Anónimo";
  nodo.querySelector("[data-estrellas]").textContent = estrellasTexto(c.rating);
  nodo.querySelector("[data-fecha]").textContent = "🕒 " + formatearFecha(c.fecha);
  nodo.querySelector("[data-texto]").textContent = c.texto;

  // Chip de la obra (si tiene)
  const obraEl = nodo.querySelector("[data-obra]");
  if (c.obra && c.obra.trim() !== "") {
    obraEl.textContent = "🎬 " + c.obra;
    obraEl.hidden = false;
  } else {
    obraEl.hidden = true;
  }

  // Marca "editado"
  const editado = nodo.querySelector("[data-editado]");
  editado.hidden = !c.editado;

  // Like
  const btnLike = nodo.querySelector("[data-like]");
  const likeCount = nodo.querySelector("[data-like-count]");
  likeCount.textContent = c.likes;
  btnLike.classList.toggle("liked", c.liked);
  btnLike.firstChild.textContent = c.liked ? "❤️ " : "🤍 ";
  btnLike.addEventListener("click", () => toggleLike(c.id));

  // Editar
  nodo.querySelector("[data-editar]").addEventListener("click", () => abrirEditor(nodo, c));

  // Eliminar
  nodo.querySelector("[data-eliminar]").addEventListener("click", () => eliminarComentario(c.id, nodo));

  return nodo;
}

/** Rellena el selector de filtro por obra con las obras existentes. */
function poblarFiltroObras() {
  const seleccionActual = selectObra.value;
  // Obras únicas presentes en los comentarios
  const obras = [...new Set(comentarios.map((c) => c.obra).filter((o) => o && o.trim() !== ""))].sort();

  selectObra.innerHTML = '<option value="all">Todas las obras</option>';
  obras.forEach((obra) => {
    const opt = document.createElement("option");
    opt.value = obra;
    opt.textContent = obra;
    selectObra.appendChild(opt);
  });

  // Restaura selección si sigue disponible
  if (seleccionActual && [...selectObra.options].some((o) => o.value === seleccionActual)) {
    selectObra.value = seleccionActual;
  }
}

/** Dibuja toda la lista de comentarios en el DOM. */
function renderComentarios() {
  poblarFiltroObras();
  lista.innerHTML = "";

  const visibles = comentariosVisibles();

  if (visibles.length === 0) {
    const vacio = document.createElement("li");
    vacio.className = "empty-state";
    const hayComentarios = comentarios.length > 0;
    vacio.innerHTML = hayComentarios
      ? `<span class="emoji">🔍</span> Ningún comentario coincide con tu búsqueda o filtro.`
      : `<span class="emoji">💭</span> Aún no hay comentarios. ¡Sé el primero en escribir!`;
    lista.appendChild(vacio);
  } else {
    visibles.forEach((c) => lista.appendChild(crearNodoComentario(c)));
  }

  actualizarContador();
}

/** Actualiza el badge con el número de comentarios (totales / visibles). */
function actualizarContador() {
  const total = comentarios.length;
  const visibles = comentariosVisibles().length;
  if (total === visibles) {
    contador.textContent = `${total} ${total === 1 ? "comentario" : "comentarios"}`;
  } else {
    contador.textContent = `${visibles} de ${total}`;
  }
  btnLimpiar.style.display = total > 0 ? "" : "none";
}

// ─────────────────────────────────────────────
// ➕ AGREGAR COMENTARIO
// ─────────────────────────────────────────────
function agregarComentario(autor, texto, rating, obra) {
  comentarios.push({
    id: generarId(),
    autor: autor.trim(),
    obra: (obra || "").trim(),
    texto: texto.trim(),
    rating: rating,
    likes: 0,
    liked: false,
    editado: false,
    fecha: Date.now(),
  });
  guardarComentarios();
  renderComentarios();
}

// ─────────────────────────────────────────────
// ✏️ EDITAR COMENTARIO (editor en línea)
// ─────────────────────────────────────────────
function abrirEditor(nodo, c) {
  const texto = nodo.querySelector("[data-texto]");
  const editor = nodo.querySelector("[data-editor]");
  const textarea = nodo.querySelector("[data-editor-textarea]");
  const acciones = nodo.querySelector(".comentario-acciones");

  textarea.value = c.texto;
  texto.hidden = true;
  editor.hidden = false;
  acciones.style.display = "none";
  textarea.focus();

  const guardar = () => {
    const nuevo = textarea.value.trim();
    if (nuevo === "") {
      textarea.style.borderColor = "var(--danger)";
      return;
    }
    const idx = comentarios.findIndex((x) => x.id === c.id);
    if (idx !== -1) {
      comentarios[idx].texto = nuevo;
      comentarios[idx].editado = true;
      guardarComentarios();
    }
    renderComentarios();
  };

  const cancelar = () => {
    texto.hidden = false;
    editor.hidden = true;
    acciones.style.display = "";
  };

  nodo.querySelector("[data-guardar]").addEventListener("click", guardar, { once: true });
  nodo.querySelector("[data-cancelar]").addEventListener("click", cancelar, { once: true });
  textarea.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") guardar();
    if (e.key === "Escape") cancelar();
  });
}

// ─────────────────────────────────────────────
// ❤️ LIKE
// ─────────────────────────────────────────────
function toggleLike(id) {
  const c = comentarios.find((x) => x.id === id);
  if (!c) return;
  c.liked = !c.liked;
  c.likes += c.liked ? 1 : -1;
  if (c.likes < 0) c.likes = 0;
  guardarComentarios();
  renderComentarios();
}

// ─────────────────────────────────────────────
// 🗑️ ELIMINAR COMENTARIO (con animación)
// ─────────────────────────────────────────────
function eliminarComentario(id, nodo) {
  nodo.classList.add("saliendo");
  nodo.addEventListener(
    "animationend",
    () => {
      comentarios = comentarios.filter((c) => c.id !== id);
      guardarComentarios();
      renderComentarios();
    },
    { once: true }
  );
}

/** Elimina todos los comentarios. */
function limpiarTodo() {
  if (comentarios.length === 0) return;
  const ok = confirm("¿Seguro que quieres eliminar todos los comentarios?");
  if (!ok) return;
  comentarios = [];
  guardarComentarios();
  renderComentarios();
}

// ─────────────────────────────────────────────
// ✅ VALIDACIÓN
// ─────────────────────────────────────────────
function validarComentario(texto) {
  if (!texto || texto.trim() === "") {
    return "⚠️ El comentario no puede estar vacío.";
  }
  if (texto.trim().length > MAX_CHARS) {
    return `⚠️ El comentario supera los ${MAX_CHARS} caracteres.`;
  }
  return null;
}

function mostrarError(mensaje) {
  errorMsg.textContent = mensaje || "";
  inputComentario.classList.toggle("error", Boolean(mensaje));
}

function actualizarCharCounter() {
  const len = inputComentario.value.length;
  charCounter.textContent = `${len} / ${MAX_CHARS}`;
  charCounter.classList.toggle("limit", len >= MAX_CHARS);
}

// ─────────────────────────────────────────────
// 🌗 TEMA CLARO / OSCURO
// ─────────────────────────────────────────────
function aplicarTema(tema) {
  document.documentElement.setAttribute("data-theme", tema);
  btnTema.textContent = tema === "dark" ? "🌙" : "☀️";
  try {
    localStorage.setItem(TEMA_KEY, tema);
  } catch (e) {
    /* ignore */
  }
}

function alternarTema() {
  const actual = document.documentElement.getAttribute("data-theme");
  aplicarTema(actual === "dark" ? "light" : "dark");
}

function cargarTema() {
  let tema = "dark";
  try {
    tema = localStorage.getItem(TEMA_KEY) || "dark";
  } catch (e) {
    /* ignore */
  }
  aplicarTema(tema);
}

// ─────────────────────────────────────────────
// 🎯 EVENTOS
// ─────────────────────────────────────────────

// Enviar el formulario (agregar comentario)
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const error = validarComentario(inputComentario.value);
  if (error) {
    mostrarError(error);
    inputComentario.focus();
    return;
  }

  agregarComentario(inputAutor.value, inputComentario.value, ratingSeleccionado, inputObra.value);

  // Limpiar el formulario
  inputComentario.value = "";
  inputObra.value = "";
  ratingSeleccionado = 0;
  pintarEstrellasForm(0);
  mostrarError(null);
  actualizarCharCounter();
  inputComentario.focus();
});

// Contador de caracteres en vivo + limpiar error
inputComentario.addEventListener("input", () => {
  actualizarCharCounter();
  if (inputComentario.value.trim() !== "") mostrarError(null);
});

// Enviar con Ctrl/Cmd + Enter
inputComentario.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") form.requestSubmit();
});

// Toolbar: búsqueda, obra, filtro y orden
inputBuscar.addEventListener("input", renderComentarios);
selectObra.addEventListener("change", renderComentarios);
selectFiltro.addEventListener("change", renderComentarios);
selectOrden.addEventListener("change", renderComentarios);

// Limpiar todo + tema
btnLimpiar.addEventListener("click", limpiarTodo);
btnTema.addEventListener("click", alternarTema);

// ─────────────────────────────────────────────
// 🚀 INICIALIZACIÓN
// ─────────────────────────────────────────────
cargarTema();
pintarEstrellasForm(0);
actualizarCharCounter();
renderComentarios();
