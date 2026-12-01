// MINI RETO 7: pruebas de la Pila (LIFO).
// Ejecutar desde la carpeta "pruebas":  node pila.js
const assert = require("assert");
const Pila = require("../src/Pila");

// Recorre la cadena REAL de nodos desde el tope hacia abajo (sin fiarse de `cantidad`).
function datosReales(pila) {
  const datos = [];
  let actual = pila.tope;
  while (actual !== null) {
    datos.push(actual.dato);
    actual = actual.siguiente;
  }
  return datos;
}

// `esperado` va escrito de TOPE hacia la BASE.
function verificar(nombre, pila, esperado) {
  const reales = datosReales(pila);
  assert.deepStrictEqual(reales, esperado, `${nombre}: contenido u orden incorrecto`);
  assert.strictEqual(pila.tamano(), esperado.length, `${nombre}: tamano incorrecto`);
  assert.strictEqual(pila.estaVacia(), esperado.length === 0, `${nombre}: estaVacia incorrecto`);
  if (esperado.length === 0) {
    assert.strictEqual(pila.tope, null, `${nombre}: tope debe ser null`);
    assert.strictEqual(pila.verTope(), null, `${nombre}: verTope debe ser null`);
  } else {
    assert.strictEqual(pila.verTope(), esperado[0], `${nombre}: verTope incorrecto`);
  }
}

// 1) Pila recién creada
const pila = new Pila();
verificar("Pila vacía", pila, []);
console.log("OK  Pila vacía: tope=null, tamano=0");

// 2) Desapilar con la pila vacía: devuelve null y no rompe nada
assert.strictEqual(pila.desapilar(), null);
verificar("Desapilar en pila vacía", pila, []);
console.log("OK  desapilar en pila vacía -> null y la pila sigue en estado válido");

// 3) Apilar A, B, C: el último en entrar queda en el tope
["A", "B", "C"].forEach((dato, i, todos) => {
  pila.apilar(dato);
  verificar(`Apilar ${dato}`, pila, todos.slice(0, i + 1).reverse());
});
console.log("OK  Se apilaron A, B, C: tope=C, tamano=3");

// 4) verTope no modifica la pila
assert.strictEqual(pila.verTope(), "C");
verificar("verTope no modifica", pila, ["C", "B", "A"]);
console.log("OK  verTope muestra C y no modifica la pila");

// 5) LIFO: sale en orden inverso al de entrada
const salida = [];
for (let i = 0; i < 3; i++) {
  salida.push(pila.desapilar());
}
assert.deepStrictEqual(salida, ["C", "B", "A"]);
verificar("Vacía tras desapilar todo", pila, []);
console.log("OK  Orden LIFO:", salida.join(" -> "), "(entraron A, B, C)");

// 6) La pila sigue siendo usable después de vaciarse
pila.apilar("X");
verificar("Reuso tras vaciarse", pila, ["X"]);
assert.strictEqual(pila.desapilar(), "X");
verificar("Vacía otra vez", pila, []);
console.log("OK  La pila sigue funcionando después de vaciarse");

// 7) Intercalar apilar y desapilar
const p2 = new Pila();
p2.apilar(1);
p2.apilar(2);
assert.strictEqual(p2.desapilar(), 2);
p2.apilar(3);
verificar("Intercalado", p2, [3, 1]);
assert.strictEqual(p2.desapilar(), 3);
assert.strictEqual(p2.desapilar(), 1);
assert.strictEqual(p2.desapilar(), null);
verificar("Intercalado vacío", p2, []);
console.log("OK  Intercalar apilar/desapilar mantiene el orden LIFO");

// 8) vaciar
const p3 = new Pila();
p3.apilar("a");
p3.apilar("b");
p3.vaciar();
verificar("Después de vaciar", p3, []);
p3.apilar("z");
verificar("Usable después de vaciar", p3, ["z"]);
console.log("OK  vaciar deja la pila vacía y utilizable");

// 9) CRITERIO "todas las operaciones son O(1)": ningún método tiene ciclos.
//    (mismo truco de COLAS.js: leer el código fuente, quitar los comentarios // y buscar
//     las palabras for / while / do)
for (const nombre of ["apilar", "desapilar", "verTope", "estaVacia", "tamano", "vaciar"]) {
  const codigo = Pila.prototype[nombre].toString().replace(/\/\/.*$/gm, "");
  assert.ok(!/\b(for|while|do)\b/.test(codigo), `${nombre} contiene un ciclo`);
}
console.log("OK  apilar, desapilar, verTope, estaVacia, tamano y vaciar no contienen ciclos");

// 10) Pruebas aleatorias: 20.000 operaciones contra un arreglo de referencia
let semilla = 777;
const aleatorio = () => {
  semilla = (semilla * 1664525 + 1013904223) % 4294967296; // generador congruencial lineal
  return semilla / 4294967296;
};
const p4 = new Pila();
const modelo = []; // el arreglo de referencia: push y pop trabajan por el final
for (let paso = 0; paso < 20000; paso++) {
  const r = aleatorio();
  if (r < 0.55) {
    p4.apilar(paso);
    modelo.push(paso);
  } else if (r < 0.99) {
    assert.strictEqual(p4.desapilar(), modelo.length > 0 ? modelo.pop() : null);
  } else {
    p4.vaciar();
    modelo.length = 0;
  }
  if (paso % 500 === 0) verificar(`Aleatorio paso ${paso}`, p4, [...modelo].reverse());
}
verificar("Aleatorio final", p4, [...modelo].reverse());
console.log("OK  20.000 operaciones aleatorias coinciden con un arreglo de referencia");