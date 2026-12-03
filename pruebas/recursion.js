// MINI RETO 11: paso 3 hacer que las recursivas dan el mismo resultado que su equivalente iterativa //
const assert = require("assert");
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");

const datos = {
  Lola: [
    { fecha: "02/02", motivo: "Vacunación anual", veterinario: "Dra. Ríos", costo: 85000 },
    { fecha: "15/03", motivo: "Control de peso", veterinario: "Dr. Gómez", costo: 40000 },
    { fecha: "20/05", motivo: "Limpieza dental", veterinario: "Dra. Ríos", costo: 150000 },
  ],
  Toby: [
    { fecha: "10/01", motivo: "Consulta por cojera", veterinario: "Dr. Gómez", costo: 60000 },
    { fecha: "12/01", motivo: "Radiografía de pata", veterinario: "Dr. Gómez", costo: 120000 },
    { fecha: "05/04", motivo: "Vacunación anual", veterinario: "Dra. Ríos", costo: 85000 },
  ],
  Mía: [
    { fecha: "18/02", motivo: "Esterilización", veterinario: "Dra. Ríos", costo: 280000 },
    { fecha: "25/02", motivo: "Control posquirúrgico", veterinario: "Dra. Ríos", costo: 0 },
  ],
};

function crear(atenciones) {
  const lista = new ListaEnlazada();
  atenciones.forEach((a) => lista.agregarAlFinal(a));
  return lista;
}

// Versiones ITERATIVAS de referencia 
function tamanioIterativo(lista) {
  let n = 0;
  lista.recorrer(() => {
    n++;
  });
  return n;
}
function costoIterativo(lista) {
  let total = 0;
  lista.recorrer((a) => {
    total += a.costo ?? 0;
  });
  return total;
}
const esVacunacion = (a) => typeof a.motivo === "string" && a.motivo.includes("Vacunación");

// Captura lo que imprime una función (para probar el console.log por defecto).
function capturarSalida(fn) {
  const original = console.log;
  const lineas = [];
  console.log = (texto) => lineas.push(texto);
  try {
    fn();
  } finally {
    console.log = original;
  }
  return lineas;
}

// las mascotas en iterativo //

const costosEsperados = { Lola: 275000, Toby: 265000, Mía: 280000 }; // tabla de la guía
const tamaniosEsperados = { Lola: 3, Toby: 3, Mía: 2 };

for (const mascota of Object.keys(datos)) {
  const lista = crear(datos[mascota]);
  const antes = lista.aArreglo();

  // tamaño
  assert.strictEqual(lista.tamanioRecursivo(), tamaniosEsperados[mascota], `${mascota}: tamanioRecursivo`);
  assert.strictEqual(lista.tamanioRecursivo(), tamanioIterativo(lista), `${mascota}: recursivo != iterativo`);
  assert.strictEqual(lista.tamanioRecursivo(), lista.obtenerTamano(), `${mascota}: recursivo != tamano guardado`);

  // costo
  assert.strictEqual(lista.costoTotalRecursivo(), costosEsperados[mascota], `${mascota}: costoTotalRecursivo`);
  assert.strictEqual(lista.costoTotalRecursivo(), costoIterativo(lista), `${mascota}: costo recursivo != iterativo`);

  // búsqueda: mismo dato (el MISMO objeto) que la versión iterativa
  assert.strictEqual(lista.buscarRecursivo(esVacunacion), lista.buscar(esVacunacion), `${mascota}: buscarRecursivo`);

  // ninguna operación modifica la lista
  assert.deepStrictEqual(lista.aArreglo(), antes, `${mascota}: la lista cambió`);
  assert.strictEqual(lista.tamano, antes.length, `${mascota}: tamano cambió`);
  console.log(
    `OK  ${mascota}: tamanio=${lista.tamanioRecursivo()}, costo=$${lista.costoTotalRecursivo().toLocaleString("es-CO")}, ` +
      `buscar coincide con la versión iterativa`
  );
}

// La última de Mía tiene costo 0: cuenta como atención y suma 0 al dinero.
const mia = crear(datos.Mía);
assert.strictEqual(mia.tamanioRecursivo(), 2);
assert.strictEqual(mia.costoTotalRecursivo(), 280000);
assert.strictEqual(mia.buscarRecursivo(esVacunacion), null);
console.log("OK  Mía: la atención de costo 0 cuenta (2 atenciones) y suma 0; sin vacunación -> null");

// Con la primera coincidencia, no la última (igual que buscar).
const toby = crear(datos.Toby);
assert.strictEqual(toby.buscarRecursivo(esVacunacion).fecha, "05/04");
const dosVacunas = crear([
  { fecha: "01/01", motivo: "Vacunación", costo: 1 },
  { fecha: "02/02", motivo: "Vacunación", costo: 2 },
]);
assert.strictEqual(dosVacunas.buscarRecursivo(esVacunacion).fecha, "01/01");
console.log("OK  buscarRecursivo devuelve la PRIMERA coincidencia (como buscar)");

//Casos borde: lista vacía y un solo nodo 
const vacia = new ListaEnlazada();
assert.strictEqual(vacia.tamanioRecursivo(), 0);
assert.strictEqual(vacia.costoTotalRecursivo(), 0);
assert.strictEqual(vacia.buscarRecursivo(() => true), null);
assert.deepStrictEqual(capturarSalida(() => vacia.imprimirAlReves()), []);
console.log("OK  Lista vacía: tamanio 0, costo 0, buscar null e imprimirAlReves no imprime nada");

const una = crear([datos.Lola[0]]);
assert.strictEqual(una.tamanioRecursivo(), 1);
assert.strictEqual(una.costoTotalRecursivo(), 85000);
assert.strictEqual(una.buscarRecursivo(esVacunacion), datos.Lola[0]);
assert.deepStrictEqual(capturarSalida(() => una.imprimirAlReves()), ["Vacunación anual"]);
console.log("OK  Un solo nodo: tamanio 1, costo 85.000, busca y se imprime bien");

// Una atención sin campo costo suma 0 (no produce NaN ni lanza error).
const sinCosto = crear([{ motivo: "x" }, { motivo: "y", costo: 5 }]);
assert.strictEqual(sinCosto.costoTotalRecursivo(), 5);
console.log("OK  Una atención sin costo suma 0 (sin NaN)");

// imprimirAlReves:la más reciente primero 
const lola = crear(datos.Lola);
const alReves = [];
lola.imprimirAlReves((a) => alReves.push(a.motivo));
assert.deepStrictEqual(alReves, ["Limpieza dental", "Control de peso", "Vacunación anual"]);
console.log("OK  imprimirAlReves(Lola): Limpieza dental -> Control de peso -> Vacunación anual");

// Comparación con el orden normal invertido (versión con arreglo)
for (const mascota of Object.keys(datos)) {
  const lista = crear(datos[mascota]);
  const reves = [];
  lista.imprimirAlReves((a) => reves.push(a.fecha));
  assert.deepStrictEqual(reves, lista.aArreglo().map((a) => a.fecha).reverse(), `${mascota}: orden inverso`);
}
console.log("OK  imprimirAlReves coincide con aArreglo().reverse() para Lola, Toby y Mía");

// El console.log por defecto imprime el motivo, una línea por atención.
assert.deepStrictEqual(
  capturarSalida(() => toby.imprimirAlReves()),
  ["Vacunación anual", "Radiografía de pata", "Consulta por cojera"]
);
console.log("OK  imprimirAlReves por defecto imprime los motivos de Toby de la más reciente a la más antigua");

// ---------- Validaciones ----------
assert.throws(() => new ListaEnlazada().buscarRecursivo(42), TypeError); // incluso con la lista vacía
assert.throws(() => crear(datos.Lola).buscarRecursivo(null), TypeError);
assert.throws(() => crear(datos.Lola).imprimirAlReves("x"), TypeError);
console.log("OK  buscarRecursivo e imprimirAlReves rechazan algo que no sea función");

// Comparación en muchos tamaños (recursivo == iterativo) 
let semilla = 99;
const aleatorio = () => {
  semilla = (semilla * 1664525 + 1013904223) % 4294967296;
  return semilla / 4294967296;
};
for (const n of [0, 1, 2, 3, 10, 50, 200, 1000]) {
  const atenciones = [];
  for (let i = 0; i < n; i++) {
    atenciones.push({ id: i, motivo: i % 7 === 0 ? "Vacunación" : "Control", costo: Math.floor(aleatorio() * 1000) });
  }
  const lista = crear(atenciones);
  assert.strictEqual(lista.tamanioRecursivo(), n);
  assert.strictEqual(lista.tamanioRecursivo(), tamanioIterativo(lista));
  assert.strictEqual(lista.costoTotalRecursivo(), costoIterativo(lista));
  assert.strictEqual(lista.buscarRecursivo((a) => a.id === n - 1), n === 0 ? null : atenciones[n - 1]);
  assert.strictEqual(lista.buscarRecursivo((a) => a.id === -1), null);
  const reves = [];
  lista.imprimirAlReves((a) => reves.push(a.id));
  assert.deepStrictEqual(reves, atenciones.map((a) => a.id).reverse());
}
console.log("OK  Listas de 0, 1, 2, 3, 10, 50, 200 y 1.000 atenciones: recursivo == iterativo en las cuatro operaciones");

// Estructura del código
const limpiar = (fn) => fn.toString().replace(/\/\/.*$/gm, "");
const proto = ListaEnlazada.prototype;

// 1) Cada método público llama a una auxiliar que recibe un nodo.
const pares = [
  ["tamanioRecursivo", "_tamanioDesde"],
  ["costoTotalRecursivo", "_costoDesde"],
  ["buscarRecursivo", "_buscarDesde"],
  ["imprimirAlReves", "_alRevesDesde"],
];
for (const [publico, auxiliar] of pares) {
  assert.ok(limpiar(proto[publico]).includes(`${auxiliar}(`), `${publico} debe llamar a ${auxiliar}`);
  // 2) La auxiliar se llama a sí misma (recursión) y no tiene ciclos.
  const codigo = limpiar(proto[auxiliar]);
  assert.ok(codigo.split(`${auxiliar}(`).length - 1 >= 2, `${auxiliar} debe llamarse a sí misma`);
  assert.ok(!/\b(for|while|do)\b/.test(codigo), `${auxiliar} no debe tener ciclos`);
  // 3) Los métodos públicos tampoco tienen ciclos.
  assert.ok(!/\b(for|while|do)\b/.test(limpiar(proto[publico])), `${publico} no debe tener ciclos`);
}
console.log("OK  Los cuatro métodos públicos llaman a una auxiliar recursiva y no hay ciclos");

// 4) imprimirAlReves sin arreglos ni pilas explícitas.
for (const nombre of ["imprimirAlReves", "_alRevesDesde"]) {
  const codigo = limpiar(proto[nombre]);
  assert.ok(!/\[|\bpush\b|\bunshift\b|\breverse\b|Pila|new Array/.test(codigo), `${nombre} usa un arreglo o una pila`);
}
console.log("OK  imprimirAlReves no usa arreglos ni pilas explícitas (solo la pila de llamadas)");

// 5) El caso base de las auxiliares es nodo === null.
for (const auxiliar of ["_tamanioDesde", "_costoDesde", "_buscarDesde", "_alRevesDesde"]) {
  assert.ok(limpiar(proto[auxiliar]).includes("nodo === null"), `${auxiliar}: caso base nodo === null`);
}
console.log("OK  Todas las auxiliares paran con nodo === null");

//  Las pruebas anteriores de la lista siguen vigentes (smoke) 
const humo = crear(["A", "B", "C"]);
assert.deepStrictEqual(humo.aArreglo(), ["A", "B", "C"]);
assert.strictEqual(humo.eliminar((d) => d === "B"), "B");
assert.strictEqual(humo.tamanioRecursivo(), 2);
assert.strictEqual(humo.cola.dato, "C");
console.log("OK  Después de eliminar, tamanioRecursivo y tamano siguen coincidiendo");

// Paso 3 completo: imprimirAlReves(recursiva) == imprimirAlRevesIterativo.
for (const mascota of Object.keys(datos)) {
  const lista = crear(datos[mascota]);
  const conRecursion = [];
  const conArreglo = [];
  lista.imprimirAlReves((a) => conRecursion.push(a.fecha));
  lista.imprimirAlRevesIterativo((a) => conArreglo.push(a.fecha));
  assert.deepStrictEqual(conRecursion, conArreglo, `${mascota}: imprimirAlReves != imprimirAlRevesIterativo`);
  assert.deepStrictEqual(
    capturarSalida(() => lista.imprimirAlReves()),
    capturarSalida(() => lista.imprimirAlRevesIterativo()),
    `${mascota}: la salida por consola difiere`
  );
}
assert.deepStrictEqual(capturarSalida(() => new ListaEnlazada().imprimirAlRevesIterativo()), []);
assert.throws(() => crear(datos.Lola).imprimirAlRevesIterativo(7), TypeError);
console.log("OK  imprimirAlReves (recursiva) y imprimirAlRevesIterativo dan el mismo orden en Lola, Toby y Mía");

for (const n of [0, 1, 2, 3, 10, 200, 1000]) {
  const atenciones = Array.from({ length: n }, (_, i) => ({ id: i, motivo: "m" + i, costo: i }));
  const lista = crear(atenciones);
  const a = [];
  const b = [];
  lista.imprimirAlReves((x) => a.push(x.id));
  lista.imprimirAlRevesIterativo((x) => b.push(x.id));
  assert.deepStrictEqual(a, b);
}
console.log("OK  Las dos versiones de imprimir al revés coinciden también en listas de 0 a 1.000 atenciones");


assert.ok(/aArreglo|\[\]|push/.test(limpiar(proto.imprimirAlRevesIterativo)), "la iterativa usa un arreglo auxiliar");
assert.ok(!limpiar(proto.imprimirAlRevesIterativo).includes("_alRevesDesde"), "la iterativa no es recursiva");
console.log("OK  imprimirAlRevesIterativo usa un arreglo auxiliar y no llama a la recursiva");


function alRevesCuadratico(lista, visitar) {
  for (let i = lista.obtenerTamano() - 1; i >= 0; i--) {
    let actual = lista.cabeza;
    for (let paso = 0; paso < i; paso++) actual = actual.siguiente;
    visitar(actual.dato);
  }
}
for (const mascota of Object.keys(datos)) {
  const lista = crear(datos[mascota]);
  const x = [];
  const y = [];
  alRevesCuadratico(lista, (a) => x.push(a.fecha));
  lista.imprimirAlReves((a) => y.push(a.fecha));
  assert.deepStrictEqual(x, y);
}
console.log("OK  La alternativa O(n²) sin arreglo ni recursión da el mismo orden (se descarta por su costo)");
