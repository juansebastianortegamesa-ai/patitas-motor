// pruebas/todo.js - Pruebas finales de Patitas v1.0 (MiniReto 12)
// Ejecutar desde la raíz:  node pruebas/todo.js
// (también funciona desde la carpeta pruebas: node todo.js)
//
// Por cada estructura hay al menos un caso NORMAL y un caso BORDE.
// Cada prueba muestra "OK" o "FALLA". Si alguna falla, el programa termina con código 1.

const assert = require("assert");

const Nodo = require("../src/estructuras/Nodo");
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");
const Cola = require("../src/estructuras/Cola");
const Pila = require("../src/estructuras/Pila");
const RegistroClinico = require("../src/dominio/RegistroClinico");
const Recepcion = require("../src/dominio/Recepcion");
const Editor = require("../src/dominio/Editor");
const { simular, MANANA_SABADO } = require("../src/dominio/simulacion");
const {
  catalogo,
  contarServicios,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  precioPaquete,
  serviciosEnRango,
} = require("../src/dominio/catalogo");

let aprobadas = 0;
let falladas = 0;

// Ejecuta una prueba: si no lanza error, imprime OK; si lanza, imprime FALLA y el motivo.
function probar(nombre, funcion) {
  try {
    funcion();
    aprobadas++;
    console.log(`OK     ${nombre}`);
  } catch (error) {
    falladas++;
    console.log(`FALLA  ${nombre}`);
    console.log(`         -> ${error.message.split("\n")[0]}`);
  }
}

// Ejecuta fn sin dejar pasar lo que imprime (para no ensuciar la salida con avisos).
function enSilencio(fn) {
  const original = console.log;
  console.log = () => {};
  try {
    return fn();
  } finally {
    console.log = original;
  }
}

const es = (valor) => (dato) => dato === valor;
const crearLista = (...datos) => {
  const lista = new ListaEnlazada();
  datos.forEach((d) => lista.agregarAlFinal(d));
  return lista;
};

// Recorre los nodos REALES (sin fiarse de los contadores) y devuelve sus datos.
function datosDesde(primerNodo) {
  const datos = [];
  for (let n = primerNodo; n !== null; n = n.siguiente) datos.push(n.dato);
  return datos;
}

// ===================================================================
console.log("PRUEBAS FINALES DE PATITAS v1.0\n");

// ------------------------------ Nodo ------------------------------
console.log("-- Nodo");
probar("Nodo (normal): guarda el dato y empieza sin siguiente", () => {
  const n = new Nodo("A");
  assert.strictEqual(n.dato, "A");
  assert.strictEqual(n.siguiente, null);
});
probar("Nodo (borde): dos nodos se enlazan y un enlace perdido corta la cadena", () => {
  const a = new Nodo("A");
  const b = new Nodo("B");
  a.siguiente = b;
  assert.deepStrictEqual(datosDesde(a), ["A", "B"]);
  a.siguiente = null;
  assert.deepStrictEqual(datosDesde(a), ["A"]);
});

// -------------------------- ListaEnlazada ----------------------------
console.log("-- ListaEnlazada");
probar("ListaEnlazada (normal): agregar al final y al inicio mantiene el orden", () => {
  const l = crearLista("A", "B");
  l.agregarAlInicio("Z");
  assert.deepStrictEqual(l.aArreglo(), ["Z", "A", "B"]);
  assert.strictEqual(l.tamano, 3);
  assert.strictEqual(l.cola.dato, "B");
});
probar("ListaEnlazada (normal): buscar e insertarDespuesDe", () => {
  const l = crearLista("A", "B", "C");
  assert.strictEqual(l.buscar(es("B")), "B");
  assert.strictEqual(l.insertarDespuesDe(es("B"), "X"), true);
  assert.deepStrictEqual(l.aArreglo(), ["A", "B", "X", "C"]);
});
probar("ListaEnlazada (borde): eliminar el único nodo deja cabeza y cola en null", () => {
  const l = crearLista("A");
  assert.strictEqual(l.eliminar(es("A")), "A");
  assert.strictEqual(l.cabeza, null);
  assert.strictEqual(l.cola, null);
  assert.strictEqual(l.tamano, 0);
});
probar("ListaEnlazada (borde): eliminar la cola mueve la cola al nodo anterior", () => {
  const l = crearLista("A", "B", "C");
  assert.strictEqual(l.eliminar(es("C")), "C");
  assert.strictEqual(l.cola.dato, "B");
  assert.strictEqual(l.cola.siguiente, null);
  l.agregarAlFinal("D"); // la lista sigue funcionando
  assert.deepStrictEqual(l.aArreglo(), ["A", "B", "D"]);
});
probar("ListaEnlazada (borde): lista vacía, dato inexistente y condición inválida", () => {
  const vacia = new ListaEnlazada();
  assert.strictEqual(vacia.eliminar(es("A")), null);
  assert.strictEqual(vacia.buscar(es("A")), null);
  assert.strictEqual(vacia.insertarDespuesDe(es("A"), "X"), false);
  assert.strictEqual(crearLista("A").eliminar(es("Z")), null);
  assert.throws(() => crearLista("A").buscar(42), TypeError);
});
probar("ListaEnlazada (normal): versiones recursivas coinciden con las iterativas", () => {
  const l = crearLista({ costo: 10 }, { costo: 20 }, { costo: 5 });
  assert.strictEqual(l.tamanioRecursivo(), l.tamano);
  assert.strictEqual(l.costoTotalRecursivo(), 35);
  assert.strictEqual(l.buscarRecursivo((a) => a.costo === 20), l.buscar((a) => a.costo === 20));
  const reves = [];
  l.imprimirAlReves((a) => reves.push(a.costo));
  assert.deepStrictEqual(reves, [5, 20, 10]);
});
probar("ListaEnlazada (borde): recursivas con lista vacía y 100.000 nodos (RangeError)", () => {
  const vacia = new ListaEnlazada();
  assert.strictEqual(vacia.tamanioRecursivo(), 0);
  assert.strictEqual(vacia.costoTotalRecursivo(), 0);
  assert.strictEqual(vacia.buscarRecursivo(() => true), null);
  const grande = new ListaEnlazada();
  for (let i = 0; i < 100000; i++) grande.agregarAlFinal({ costo: 1 });
  assert.throws(() => grande.tamanioRecursivo(), RangeError); // la pila de llamadas se agota
  assert.strictEqual(grande.tamano, 100000); // el contador sigue siendo O(1) y correcto
});

// ------------------------------- Cola -------------------------------
console.log("-- Cola");
probar("Cola (normal): el primero en entrar es el primero en salir (FIFO)", () => {
  const c = new Cola();
  ["A", "B", "C"].forEach((d) => c.encolar(d));
  assert.strictEqual(c.verFrente(), "A");
  assert.strictEqual(c.desencolar(), "A");
  assert.strictEqual(c.desencolar(), "B");
  assert.strictEqual(c.tamano(), 1);
});
probar("Cola (borde): desencolar en cola vacía devuelve null", () => {
  const c = new Cola();
  assert.strictEqual(c.desencolar(), null);
  assert.strictEqual(c.verFrente(), null);
  assert.strictEqual(c.estaVacia(), true);
});
probar("Cola (borde): sacar el último deja frente y final en null y sigue usable", () => {
  const c = new Cola();
  c.encolar("A");
  assert.strictEqual(c.desencolar(), "A");
  assert.strictEqual(c.frente, null);
  assert.strictEqual(c.final, null);
  c.encolar("B");
  assert.strictEqual(c.frente, c.final);
  assert.strictEqual(c.desencolar(), "B");
});

// ------------------------------- Pila -------------------------------
console.log("-- Pila");
probar("Pila (normal): el último en entrar es el primero en salir (LIFO)", () => {
  const p = new Pila();
  ["A", "B", "C"].forEach((d) => p.apilar(d));
  assert.strictEqual(p.verTope(), "C");
  assert.strictEqual(p.desapilar(), "C");
  assert.strictEqual(p.desapilar(), "B");
  assert.strictEqual(p.tamano(), 1);
});
probar("Pila (borde): desapilar en pila vacía devuelve null", () => {
  const p = new Pila();
  assert.strictEqual(p.desapilar(), null);
  assert.strictEqual(p.verTope(), null);
  assert.strictEqual(p.estaVacia(), true);
});
probar("Pila (borde): vaciar deja la pila vacía y utilizable", () => {
  const p = new Pila();
  p.apilar("a");
  p.apilar("b");
  p.vaciar();
  assert.strictEqual(p.tope, null);
  assert.strictEqual(p.tamano(), 0);
  p.apilar("z");
  assert.strictEqual(p.verTope(), "z");
});

// --------------------------- RegistroClinico ---------------------------
console.log("-- RegistroClinico (Map + ListaEnlazada)");
probar("RegistroClinico (normal): cada mascota tiene su propio historial", () => {
  const r = new RegistroClinico();
  r.registrarAtencion("Lola", { fecha: "02/02", costo: 1 });
  r.registrarAtencion("Toby", { fecha: "10/01", costo: 2 });
  r.registrarAtencion("Lola", { fecha: "15/03", costo: 3 });
  assert.strictEqual(r.obtenerHistorial("Lola").tamano, 2);
  assert.strictEqual(r.obtenerHistorial("Toby").tamano, 1);
});
probar("RegistroClinico (borde): mascota inexistente, nombre vacío y atención inválida", () => {
  const r = new RegistroClinico();
  assert.strictEqual(r.obtenerHistorial("Nadie"), null);
  assert.throws(() => r.registrarAtencion("", {}), TypeError);
  assert.throws(() => r.registrarAtencion("Lola", null), TypeError);
  assert.throws(() => r.registrarAtencion("Lola", [1]), TypeError);
  assert.strictEqual(r.historiales.size, 0); // los datos inválidos no dejan rastro
});

// ------------------------------ Recepcion ------------------------------
console.log("-- Recepcion (dos colas)");
probar("Recepcion (normal): urgencias antes que generales, FIFO dentro de cada tipo", () => {
  const r = new Recepcion();
  const g1 = { mascota: "G1", tipo: "General" };
  const g2 = { mascota: "G2", tipo: "General" };
  const u1 = { mascota: "U1", tipo: "Urgencia" };
  [g1, g2, u1].forEach((t) => r.registrarLlegada(t));
  assert.strictEqual(r.llamarSiguiente(), u1);
  assert.strictEqual(r.llamarSiguiente(), g1);
  assert.strictEqual(r.llamarSiguiente(), g2);
});
probar("Recepcion (borde): sala vacía devuelve null y los tipos inválidos se rechazan", () => {
  const r = new Recepcion();
  assert.strictEqual(enSilencio(() => r.llamarSiguiente()), null);
  assert.strictEqual(r.hayEspera(), false);
  assert.throws(() => r.registrarLlegada({ mascota: "X", tipo: "Otro" }), TypeError);
  assert.throws(() => r.registrarLlegada(null), TypeError);
});

// --------------------------- Simulación ---------------------------
console.log("-- Simulación de la mañana");
probar("Simulación (normal): orden de atención y promedios de la traza manual", () => {
  const res = enSilencio(() => simular(MANANA_SABADO));
  assert.deepStrictEqual(
    res.atendidos.map((a) => a.mascota),
    ["Toby", "Luna", "Kira", "Rocky", "Max", "Simón", "Nala"]
  );
  assert.ok(Math.abs(res.promedios.urgencias - 25 / 3) < 1e-9);
  assert.strictEqual(res.promedios.generales, 58.75);
});
probar("Simulación (borde): sin llegadas no atiende a nadie ni divide entre cero", () => {
  const res = enSilencio(() => simular([]));
  assert.deepStrictEqual(res.atendidos, []);
  assert.strictEqual(res.promedios.urgencias, null);
  assert.strictEqual(res.promedios.generales, null);
});

// ------------------------------- Editor -------------------------------
console.log("-- Editor (dos pilas: deshacer y rehacer)");
const at = (id) => ({ id, fecha: "01/01", motivo: "x", costo: 0 });
const idsDe = (editor, mascota) => {
  const h = editor.registro.obtenerHistorial(mascota);
  return h === null ? null : h.aArreglo().map((a) => a.id);
};
probar("Editor (normal): deshacer una eliminación la devuelve a su posición y rehacer la repite", () => {
  const e = new Editor();
  ["A", "B", "C"].forEach((id) => e.agregar("Lola", at(id)));
  e.eliminar("Lola", (a) => a.id === "B");
  assert.deepStrictEqual(idsDe(e, "Lola"), ["A", "C"]);
  assert.strictEqual(e.deshacer(), true);
  assert.deepStrictEqual(idsDe(e, "Lola"), ["A", "B", "C"]);
  assert.strictEqual(e.rehacer(), true);
  assert.deepStrictEqual(idsDe(e, "Lola"), ["A", "C"]);
});
probar("Editor (borde): deshacer y rehacer con pilas vacías devuelven false", () => {
  const e = new Editor();
  assert.strictEqual(e.deshacer(), false);
  assert.strictEqual(e.rehacer(), false);
});
probar("Editor (borde): una acción nueva vacía la pila de rehacer", () => {
  const e = new Editor();
  e.agregar("Lola", at("A"));
  e.agregar("Lola", at("B"));
  e.deshacer();
  assert.strictEqual(e.pilaRehacer.tamano(), 1);
  e.agregar("Lola", at("C"));
  assert.strictEqual(e.pilaRehacer.tamano(), 0);
  assert.strictEqual(e.rehacer(), false);
  assert.deepStrictEqual(idsDe(e, "Lola"), ["A", "C"]);
});
probar("Editor (borde): deshacer el primer agregar de una mascota quita su historial", () => {
  const e = new Editor();
  e.agregar("Lola", at("A"));
  e.deshacer();
  assert.strictEqual(e.registro.obtenerHistorial("Lola"), null);
  e.rehacer();
  assert.deepStrictEqual(idsDe(e, "Lola"), ["A"]);
});

// ------------------------------ Catálogo ------------------------------
console.log("-- Catálogo (recursión sobre una jerarquía)");
probar("Catálogo (normal): contar, profundidad, ruta y búsqueda de un servicio", () => {
  assert.strictEqual(contarServicios(catalogo), 9);
  assert.strictEqual(profundidad(catalogo), 3);
  assert.strictEqual(buscarServicio(catalogo, "Gata").precio, 280000);
  assert.strictEqual(rutaDeServicio(catalogo, "Gata"), "Patitas › Cirugías › Esterilización › Gata");
});
probar("Catálogo (normal): precio de paquete (10 % una sola vez) y servicios en rango", () => {
  const cirugias = catalogo.subcategorias.find((s) => s.nombre === "Cirugías");
  assert.strictEqual(precioPaquete(cirugias), 702000);
  assert.strictEqual(serviciosEnRango(catalogo, 80000, 150000).length, 5);
});
probar("Catálogo (borde): servicio inexistente y categoría vacía", () => {
  const vacia = { nombre: "Vacía", servicios: [], subcategorias: [] };
  assert.strictEqual(buscarServicio(catalogo, "Peluquería"), null);
  assert.strictEqual(rutaDeServicio(catalogo, "Peluquería"), null);
  assert.strictEqual(contarServicios(vacia), 0);
  assert.strictEqual(profundidad(vacia), 1);
  assert.strictEqual(precioPaquete(vacia), 0);
  assert.deepStrictEqual(serviciosEnRango(vacia, 0, 999999), []);
  assert.deepStrictEqual(serviciosEnRango(catalogo, 150000, 80000), []); // rango invertido
});

// ------------------------------ Resumen ------------------------------
console.log(`\n${aprobadas} pruebas OK, ${falladas} FALLA`);
if (falladas > 0) {
  console.log("RESULTADO: FALLA");
  process.exit(1);
}
console.log("RESULTADO: OK en todas las pruebas");
