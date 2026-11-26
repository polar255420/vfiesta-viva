/* Fiesta Viva · interacción de la página */
const botonMenu = document.querySelector(".menu-boton");
const menu = document.getElementById("menu-principal");
botonMenu.addEventListener("click", () => {
  const abierto = menu.classList.toggle("abierto");
  botonMenu.setAttribute("aria-expanded", String(abierto));
  botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
});
menu.addEventListener("click", (evento) => {
  if (evento.target.closest("a")) {
    menu.classList.remove("abierto");
    botonMenu.setAttribute("aria-expanded", "false");
    botonMenu.setAttribute("aria-label", "Abrir menú");
  }
});
const formulario = document.getElementById("form-cotizacion");
const resultado = document.getElementById("resultado");
const CAMPOS = ["nombre", "correo", "tipo", "fecha", "invitados"];
let ultimaCotizacion = null;
let ultimoDatos = null;
let intentoEnvio = false;
function leerFormulario() {
  const datos = new FormData(formulario);
  return { nombre: datos.get("nombre"), correo: datos.get("correo"), tipo: datos.get("tipo"), fecha: datos.get("fecha"), invitados: datos.get("invitados"), paquete: datos.get("paquete"), extras: datos.getAll("extras") };
}
function mostrarErrores(errores, enfocar = false) {
  for (const campo of CAMPOS) {
    const entrada = document.getElementById(campo);
    const mensaje = document.getElementById("error-" + campo);
    const texto = intentoEnvio ? (errores[campo] || "") : "";
    mensaje.textContent = texto;
    if (texto) entrada.setAttribute("aria-invalid", "true");
    else entrada.removeAttribute("aria-invalid");
  }
  const primero = CAMPOS.find((campo) => errores[campo]);
  if (primero && enfocar) document.getElementById(primero).focus();
}
function crear(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}
function mostrarResumen(datos, cotizacion) {
  const saludo = crear("p", "resumen__saludo", `Hola, ${datos.nombre.trim()}. Esta es tu cotización para: ${cotizacion.tipo}.`);
  const tabla = crear("table", "resumen__tabla");
  const cuerpo = document.createElement("tbody");
  const filas = [...cotizacion.detalle.map((d) => [d.concepto, d.monto]), ["Subtotal", cotizacion.subtotal], ["IGV (18 %)", cotizacion.igv]];
  for (const [concepto, monto] of filas) {
    const fila = document.createElement("tr");
    fila.append(crear("td", "", concepto), crear("td", "", formatearSoles(monto)));
    cuerpo.append(fila);
  }
  tabla.append(cuerpo);
  const total = crear("p", "resumen__total", "Total: " + formatearSoles(cotizacion.total));
  const nota = crear("p", "resumen__nota", "Precio referencial. Te enviaremos la propuesta final a " + datos.correo.trim() + ".");
  const whatsapp = crear("a", "boton boton--whatsapp", "Enviar resumen por WhatsApp");
  whatsapp.href = crearEnlaceWhatsApp(datos, cotizacion);
  whatsapp.target = "_blank";
  whatsapp.rel = "noopener noreferrer";
  whatsapp.setAttribute("aria-label", "Enviar el resumen de la cotización por WhatsApp en una pestaña nueva");
  resultado.replaceChildren(saludo, tabla, total, nota, whatsapp);
}
function crearEnlaceWhatsApp(datos, cotizacion) {
  const paquete = TARIFAS.paquetes[datos.paquete]?.nombre || "";
  const extras = (datos.extras || []).map((clave) => TARIFAS.extras[clave]?.nombre).filter(Boolean);
  const lineas = ["*Fiesta Viva - Resumen de cotización*", `Nombre: ${datos.nombre.trim()}`, `Correo: ${datos.correo.trim()}`, `Evento: ${cotizacion.tipo}`, `Fecha: ${datos.fecha}`, `Invitados: ${datos.invitados}`, `Paquete: ${paquete}`, `Adicionales: ${extras.length ? extras.join(", ") : "Ninguno"}`, `Subtotal: ${formatearSoles(cotizacion.subtotal)}`, `IGV (18 %): ${formatearSoles(cotizacion.igv)}`, `Total: ${formatearSoles(cotizacion.total)}`];
  return `https://wa.me/?text=${encodeURIComponent(lineas.join("\n"))}`;
}
function actualizarCotizacion(enfocarErrores = false) {
  const datos = leerFormulario();
  const errores = validarDatos(datos);
  mostrarErrores(errores, enfocarErrores);
  if (Object.keys(errores).length) {
    ultimaCotizacion = null;
    ultimoDatos = null;
    return false;
  }
  ultimaCotizacion = calcularCotizacion(datos);
  ultimoDatos = datos;
  mostrarResumen(datos, ultimaCotizacion);
  return true;
}
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  intentoEnvio = true;
  actualizarCotizacion(true);
});
// Reto 3: recalcular al cambiar cualquier campo, sin exigir pulsar el botón.
formulario.addEventListener("input", () => actualizarCotizacion(false));
formulario.addEventListener("change", () => actualizarCotizacion(false));
const minima = new Date();
minima.setHours(12, 0, 0, 0);
minima.setDate(minima.getDate() + TARIFAS.diasAnticipacion);
const dosDigitos = (n) => String(n).padStart(2, "0");
document.getElementById("fecha").min = `${minima.getFullYear()}-${dosDigitos(minima.getMonth() + 1)}-${dosDigitos(minima.getDate())}`;
document.getElementById("anio").textContent = new Date().getFullYear();
