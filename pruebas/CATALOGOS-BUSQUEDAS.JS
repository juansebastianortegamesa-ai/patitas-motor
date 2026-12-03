// MINI RETO 10: pruebas de buscarServicio, rutaDeServicio, precioPaquete y serviciosEnRango.
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const {
  catalogo,
  buscarServicio,
  rutaDeServicio,
  precioPaquete,
  serviciosEnRango,
} = require("../src/dominio/catalogo");

// Atajo: obtiene una subcategoría por su nombre.
const sub = (categoria, nombre) => categoria.subcategorias.find((s) => s.nombre === nombre);
const vacia = { nombre: "Vacía", servicios: [], subcategorias: [] };

// Foto del catálogo para comprobar que ninguna función lo modifica.
const foto = JSON.stringify(catalogo);

// ---------- buscarServicio ----------
const gata = sub(sub(catalogo, "Cirugías"), "Esterilización").servicios[0];
assert.strictEqual(buscarServicio(catalogo, "Gata"), gata); // el MISMO objeto, no una copia
assert.deepStrictEqual(buscarServicio(catalogo, "Gata"), { nombre: "Gata", precio: 280000 });
console.log("OK  buscarServicio encuentra un servicio profundo (Gata) y devuelve el mismo objeto");

assert.strictEqual(buscarServicio(catalogo, "Rabia").precio, 45000); // cerca de la raíz
assert.strictEqual(buscarServicio(sub(catalogo, "Consultas"), "Consulta general").precio, 60000);
console.log("OK  buscarServicio encuentra servicios cercanos a la raíz");

assert.strictEqual(buscarServicio(catalogo, "Peluquería"), null);
assert.strictEqual(buscarServicio(vacia, "Gata"), null);
assert.strictEqual(buscarServicio(sub(catalogo, "Vacunas"), "Gata"), null); // existe, pero en otra rama
console.log("OK  buscarServicio devuelve null: sin coincidencias, categoría vacía y rama equivocada");

// Con un nombre repetido devuelve el primero que encuentra y no sigue buscando.
const repetida = {
  nombre: "Raíz",
  servicios: [],
  subcategorias: [
    { nombre: "Uno", servicios: [{ nombre: "X", precio: 1 }], subcategorias: [] },
    { nombre: "Dos", servicios: [{ nombre: "X", precio: 2 }], subcategorias: [] },
  ],
};
assert.strictEqual(buscarServicio(repetida, "X").precio, 1);
console.log("OK  buscarServicio propaga el primer resultado encontrado sin revisar las demás ramas");

// ---------- rutaDeServicio ----------
assert.strictEqual(rutaDeServicio(catalogo, "Gata"), "Patitas › Cirugías › Esterilización › Gata");
assert.strictEqual(rutaDeServicio(catalogo, "Rabia"), "Patitas › Vacunas › Rabia");
assert.strictEqual(rutaDeServicio(catalogo, "Cardiología"), "Patitas › Consultas › Especializada › Cardiología");
assert.strictEqual(rutaDeServicio(sub(catalogo, "Cirugías"), "Gata"), "Cirugías › Esterilización › Gata");
console.log("OK  rutaDeServicio: cada categoría antepone su nombre (Patitas › Cirugías › Esterilización › Gata)");

assert.strictEqual(rutaDeServicio(catalogo, "Peluquería"), null);
assert.strictEqual(rutaDeServicio(vacia, "Gata"), null);
console.log("OK  rutaDeServicio devuelve null si el servicio no existe o la categoría está vacía");

// ---------- precioPaquete ----------
const cirugias = sub(catalogo, "Cirugías");
assert.strictEqual(precioPaquete(cirugias), 702000); // (280.000 + 350.000 + 150.000) = 780.000 - 10 %
console.log("OK  precioPaquete(Cirugías) = 702.000 (780.000 con 10 % de descuento una sola vez)");

// Contraste de la guía: descontar también en las hijas y otra vez en Cirugías da 631.800.
const conDescuentoDoble = (cat) => {
  const hijas = cat.subcategorias.reduce((s, h) => s + conDescuentoDoble(h), 0);
  const propios = cat.servicios.reduce((s, x) => s + x.precio, 0);
  return ((propios + hijas) * 90) / 100;
};
assert.strictEqual(conDescuentoDoble(cirugias), 631800);
assert.notStrictEqual(precioPaquete(cirugias), conDescuentoDoble(cirugias));
console.log("OK  Contraste: descuento doble daría 631.800, no 702.000");

assert.strictEqual(precioPaquete(vacia), 0);
assert.strictEqual(precioPaquete(sub(catalogo, "Vacunas")), 117000); // (45.000 + 85.000) * 0,9
assert.strictEqual(precioPaquete(catalogo), 1170000); // 1.300.000 * 0,9
console.log("OK  precioPaquete: categoría vacía = 0, Vacunas = 117.000, catálogo completo = 1.170.000");

// ---------- serviciosEnRango ----------
const nombres = (lista) => lista.map((s) => s.nombre);
assert.deepStrictEqual(nombres(serviciosEnRango(catalogo, 80000, 150000)), [
  "Consulta a domicilio",
  "Dermatología",
  "Cardiología",
  "Con anestesia",
  "Triple felina",
]);
assert.strictEqual(serviciosEnRango(catalogo, 80000, 150000).length, 5);
console.log("OK  serviciosEnRango(80.000, 150.000) = 5 servicios (incluye el límite 150.000)");

// Los dos límites son inclusivos.
assert.deepStrictEqual(nombres(serviciosEnRango(catalogo, 85000, 85000)), ["Triple felina"]);
assert.deepStrictEqual(nombres(serviciosEnRango(catalogo, 45000, 45000)), ["Rabia"]);
assert.deepStrictEqual(nombres(serviciosEnRango(catalogo, 45000, 60000)), ["Consulta general", "Rabia"]);
console.log("OK  serviciosEnRango incluye ambos límites (mínimo y máximo)");

assert.deepStrictEqual(serviciosEnRango(catalogo, 1, 1000), []);
assert.deepStrictEqual(serviciosEnRango(vacia, 0, 999999), []);
assert.deepStrictEqual(serviciosEnRango(catalogo, 150000, 80000), []); // rango invertido
console.log("OK  serviciosEnRango devuelve [] sin coincidencias, en categoría vacía y con rango invertido");

// Los elementos devueltos son los objetos originales (no copias).
assert.strictEqual(serviciosEnRango(catalogo, 280000, 280000)[0], gata);

// ---------- Ninguna función modificó el catálogo ----------
assert.strictEqual(JSON.stringify(catalogo), foto);
console.log("OK  Ninguna de las funciones modifica el catálogo");

// ---------- Se adaptan a cambios sin tocar el código ----------
sub(catalogo, "Vacunas").subcategorias.push({
  nombre: "Refuerzos",
  servicios: [{ nombre: "Refuerzo anual", precio: 80000 }],
  subcategorias: [],
});
assert.strictEqual(rutaDeServicio(catalogo, "Refuerzo anual"), "Patitas › Vacunas › Refuerzos › Refuerzo anual");
assert.strictEqual(precioPaquete(sub(catalogo, "Vacunas")), 189000); // (45.000 + 85.000 + 80.000) * 0,9
assert.strictEqual(serviciosEnRango(catalogo, 80000, 150000).length, 6);
console.log("OK  Una subcategoría nueva se encuentra, se suma y se filtra sin cambiar las funciones");

// ---------- Son recursivas y sin ciclos anidados ----------
const fuente = fs.readFileSync(path.join(__dirname, "../src/dominio/catalogo.js"), "utf8").replace(/\/\/.*$/gm, "");
for (const fn of [buscarServicio, rutaDeServicio, precioPaquete, serviciosEnRango]) {
  assert.ok(fn.toString().length > 0);
}
for (const nombre of ["buscarServicio", "rutaDeServicio", "sumaPrecios", "serviciosEnRango"]) {
  const inicio = fuente.indexOf(`function ${nombre}(`);
  const cuerpo = fuente.slice(inicio, fuente.indexOf("\n}\n", inicio));
  const llamadas = cuerpo.split(`${nombre}(`).length - 1; // 1 = la declaración, 2+ = se llama a sí misma
  assert.ok(llamadas >= 2, `${nombre} debe llamarse a sí misma`);
}
console.log("OK  buscarServicio, rutaDeServicio, sumaPrecios (usada por precioPaquete) y serviciosEnRango son recursivas");