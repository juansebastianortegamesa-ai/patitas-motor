// demo.js - Demostración de Patitas v1.0 (MiniReto 12)
// Ejecutar desde la raíz del proyecto:  node demo.js
//
// Muestra, con un solo comando, las cinco secciones del motor:
//   1. Catálogo de servicios con su jerarquía
//   2. Simulación de la mañana con urgencias primero
//   3. Corrección de un error con deshacer y rehacer
//   4. Historiales finales de las mascotas
//   5. Búsqueda de un servicio con su ruta y el precio de paquete

const RegistroClinico = require("./src/dominio/RegistroClinico");
const Editor = require("./src/dominio/Editor");
const { simular, MANANA_SABADO, minutosAHora } = require("./src/dominio/simulacion");
const {
  catalogo,
  contarServicios,
  listarCatalogo,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  precioPaquete,
  serviciosEnRango,
} = require("./src/dominio/catalogo");

const LINEA = "=".repeat(66);
const pesos = (valor) => `$${valor.toLocaleString("es-CO")}`;

function titulo(numero, texto) {
  console.log(`\n${LINEA}`);
  console.log(` ${numero}. ${texto}`);
  console.log(LINEA);
}

console.log("PATITAS v1.0 - DEMOSTRACIÓN DEL MOTOR");

// ---------------------------------------------------------------------------
// 1. Catálogo de servicios (recursión sobre una jerarquía anidada)
// ---------------------------------------------------------------------------
titulo(1, "CATÁLOGO DE SERVICIOS");
listarCatalogo(catalogo); // imprime la jerarquía con sangría
console.log(`\nServicios en total: ${contarServicios(catalogo)}`);
console.log(`Niveles de profundidad: ${profundidad(catalogo)}`);

// ---------------------------------------------------------------------------
// 2. Simulación de la mañana (dos colas: urgencias primero)
// ---------------------------------------------------------------------------
titulo(2, "SIMULACIÓN DE LA MAÑANA DEL SÁBADO (URGENCIAS PRIMERO)");
const resultado = simular(MANANA_SABADO);
resultado.atendidos.forEach((a, i) => {
  console.log(
    `${i + 1}. ${a.mascota.padEnd(6)} ${a.tipo.padEnd(9)} ` +
      `llegó ${minutosAHora(a.llegada).padStart(5)} | atendida ${minutosAHora(a.inicio).padStart(5)} | ` +
      `espera ${String(a.espera).padStart(2)} min`
  );
});
const fmt = (n) => n.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
console.log(`\nEspera promedio de urgencias: ${fmt(resultado.promedios.urgencias)} min`);
console.log(`Espera promedio de generales: ${fmt(resultado.promedios.generales)} min`);
console.log(`El consultorio terminó a las ${minutosAHora(resultado.horaFin)}`);

// ---------------------------------------------------------------------------
// 3. Corrección con deshacer y rehacer (dos pilas)
// ---------------------------------------------------------------------------
titulo(3, "CORRECCIÓN CON DESHACER Y REHACER");
const editor = new Editor();
const atencion = (id, fecha, motivo, costo) => ({ id, fecha, motivo, veterinario: "Dra. Ríos", costo });
const A = atencion("A", "02/02", "Vacunación anual", 85000);
const B = atencion("B", "15/03", "Control de peso", 40000);

// Muestra el historial de Lola y el tamaño de cada pila.
function estado(accion) {
  const historial = editor.registro.obtenerHistorial("Lola");
  const ids = historial ? historial.aArreglo().map((x) => x.id).join(", ") : "sin historial";
  console.log(
    `${accion.padEnd(40)} historial de Lola: [${ids}]  ` +
      `(deshacer=${editor.pilaDeshacer.tamano()}, rehacer=${editor.pilaRehacer.tamano()})`
  );
}

editor.agregar("Lola", A);
estado("agregar A");
editor.agregar("Lola", B);
estado("agregar B");
editor.eliminar("Lola", (x) => x.id === "A");
estado("eliminar A (error de la recepcionista)");
editor.deshacer();
estado("deshacer  -> A vuelve a su lugar");
editor.rehacer();
estado("rehacer   -> A se elimina otra vez");
editor.deshacer();
estado("deshacer  -> A vuelve de nuevo");

// ---------------------------------------------------------------------------
// 4. Historiales finales (lista enlazada por mascota dentro de un Map)
// ---------------------------------------------------------------------------
titulo(4, "HISTORIALES FINALES");
const registro = new RegistroClinico();
const datosClinica = [
  { mascota: "Lola (gata)", fecha: "02/02", motivo: "Vacunación anual", veterinario: "Dra. Ríos", costo: 85000 },
  { mascota: "Lola (gata)", fecha: "15/03", motivo: "Control de peso", veterinario: "Dr. Gómez", costo: 40000 },
  { mascota: "Lola (gata)", fecha: "20/05", motivo: "Limpieza dental", veterinario: "Dra. Ríos", costo: 150000 },
  { mascota: "Toby (perro)", fecha: "10/01", motivo: "Consulta por cojera", veterinario: "Dr. Gómez", costo: 60000 },
  { mascota: "Toby (perro)", fecha: "12/01", motivo: "Radiografía de pata", veterinario: "Dr. Gómez", costo: 120000 },
  { mascota: "Toby (perro)", fecha: "05/04", motivo: "Vacunación anual", veterinario: "Dra. Ríos", costo: 85000 },
  { mascota: "Mía (gata)", fecha: "18/02", motivo: "Esterilización", veterinario: "Dra. Ríos", costo: 280000 },
  { mascota: "Mía (gata)", fecha: "25/02", motivo: "Control posquirúrgico", veterinario: "Dra. Ríos", costo: 0 },
];
for (const { mascota, ...datos } of datosClinica) {
  registro.registrarAtencion(mascota, datos);
}

for (const mascota of registro.historiales.keys()) {
  const historial = registro.obtenerHistorial(mascota);
  console.log(`\n${mascota} - ${historial.obtenerTamano()} atenciones`);
  historial.recorrer((a) => {
    console.log(`  • ${a.fecha} - ${a.motivo} (${a.veterinario}) - ${pesos(a.costo)}`);
  });
  const vacuna = historial.buscar((a) => a.motivo.includes("Vacunación"));
  console.log(`  Vacunación registrada: ${vacuna ? `${vacuna.fecha} - ${vacuna.motivo}` : "sin registro"}`);
  console.log(`  Costo total: ${pesos(historial.costoTotalRecursivo())}`);
}

console.log("\nÚltima atención de Lola primero (recursión, sin arreglos):");
registro.obtenerHistorial("Lola (gata)").imprimirAlReves((a) => console.log(`  ${a.fecha} - ${a.motivo}`));

// ---------------------------------------------------------------------------
// 5. Búsqueda de un servicio con su ruta y precio de paquete
// ---------------------------------------------------------------------------
titulo(5, "BÚSQUEDA DE UN SERVICIO, RUTA Y PRECIO DE PAQUETE");
const nombreServicio = "Gata";
const servicio = buscarServicio(catalogo, nombreServicio);
console.log(`Servicio buscado: ${nombreServicio}`);
console.log(`  Precio:  ${servicio ? pesos(servicio.precio) : "no existe"}`);
console.log(`  Ruta:    ${rutaDeServicio(catalogo, nombreServicio)}`);

const cirugias = catalogo.subcategorias.find((s) => s.nombre === "Cirugías");
console.log(`Paquete de "Cirugías" con 10 % de descuento: ${pesos(precioPaquete(cirugias))}`);

const enRango = serviciosEnRango(catalogo, 80000, 150000);
console.log(`\nServicios entre ${pesos(80000)} y ${pesos(150000)} (${enRango.length}):`);
enRango.forEach((s) => console.log(`  - ${s.nombre}: ${pesos(s.precio)}`));

console.log(`\nServicio inexistente ("Peluquería"): ${buscarServicio(catalogo, "Peluquería")}`);
console.log(`\n${LINEA}\n Fin de la demostración\n${LINEA}`);
