// MINI RETO 11 : prueda de  100.000 atenciones.
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");

const N = 100000;

function construir(n) {
  const lista = new ListaEnlazada();
  for (let i = 0; i < n; i++) {
    lista.agregarAlFinal({ fecha: "01/01", motivo: "Control", veterinario: "Dra. Ríos", costo: 1000 });
  }
  return lista;
}

// Cuenta iterativa de referencia
function tamanioIterativo(lista) {
  let n = 0;
  let actual = lista.cabeza;
  while (actual !== null) {
    n++;
    actual = actual.siguiente;
  }
  return n;
}

function tamanioConAcumulador(nodo, acumulado = 0) {
  if (nodo === null) return acumulado;
  return tamanioConAcumulador(nodo.siguiente, acumulado + 1);
}

// Ejecuta fn y devuelve { ok, valor | error } sin dejar que la excepción termine el programa.
function intentar(fn) {
  try {
    return { ok: true, valor: fn() };
  } catch (error) {
    return { ok: false, error };
  }
}

//  esto Mide el tiempo medio (ms) de repetir fn varias veces.
function medirMs(fn, repeticiones) {
  const inicio = process.hrtime.bigint();
  for (let i = 0; i < repeticiones; i++) fn();
  return Number(process.hrtime.bigint() - inicio) / 1e6 / repeticiones;
}

console.log(`Node ${process.version} | Prueba con ${N.toLocaleString("es-CO")} atenciones`);
console.log("=".repeat(70));

//  La prueba pedida: tamanioRecursivo() con 100.000 
const grande = construir(N);
console.log(`Lista construida: tamano guardado = ${grande.obtenerTamano().toLocaleString("es-CO")}`);

const r = intentar(() => grande.tamanioRecursivo());
if (r.ok) {
  console.log(`1) tamanioRecursivo() devolvió ${r.valor.toLocaleString("es-CO")} (NO se agotó la pila en esta máquina)`);
} else {
  console.log(`1) tamanioRecursivo() lanzó ${r.error.name}: ${r.error.message}`);
  console.log(`   ¿es un RangeError? ${r.error instanceof RangeError}`);
}

// 2) ¿La lista quedó intacta después del error?
console.log(
  `2) Después del intento: tamano guardado = ${grande.tamano.toLocaleString("es-CO")}, ` +
    `conteo iterativo = ${tamanioIterativo(grande).toLocaleString("es-CO")}, ` +
    `cola.siguiente = ${grande.cola.siguiente}`
);

//3) Las otras operaciones recursivas con 100.000 
for (const [nombre, fn] of [
  ["costoTotalRecursivo()", () => grande.costoTotalRecursivo()],
  ["buscarRecursivo(sin coincidencia)", () => grande.buscarRecursivo(() => false)],
  ["imprimirAlReves(sin imprimir)", () => grande.imprimirAlReves(() => {})],
]) {
  const x = intentar(fn);
  console.log(`3) ${nombre}: ${x.ok ? "terminó sin error" : `${x.error.name}: ${x.error.message}`}`);
}

//4) ¿Node optimiza la llamada en posición de cola? 
const t = intentar(() => tamanioConAcumulador(grande.cabeza));
console.log(
  `4) Versión con acumulador (llamada en posición de cola): ` +
    `${t.ok ? `devolvió ${t.valor} (Node la optimizó)` : `${t.error.name}: ${t.error.message}`}`
);

// Alternativas que sí funcionan con 100.000 
console.log(`5) Conteo iterativo (while): ${tamanioIterativo(grande).toLocaleString("es-CO")}`);
console.log(`   obtenerTamano() (campo guardado): ${grande.obtenerTamano().toLocaleString("es-CO")}`);

// Límite aproximado:
function aguanta(n) {
  return intentar(() => construir(n).tamanioRecursivo()).ok;
}
const limites = [];
for (let corrida = 0; corrida < 3; corrida++) {
  let bajo = 1000; 
  let alto = N;
  if (!r.ok) {
    while (alto - bajo > 100) {
      const medio = Math.floor((bajo + alto) / 2);
      if (aguanta(medio)) bajo = medio;
      else alto = medio;
    }
    limites.push(bajo);
  }
}
if (limites.length > 0) {
  console.log(
    `6) Máximo aproximado de nodos que aguanta tamanioRecursivo en 3 corridas: ${limites
      .map((l) => l.toLocaleString("es-CO"))
      .join(", ")} (precisión de ±100)`
  );
}

// Tiempo por operación con tamaños que SÍ caben en la pila
console.log("-".repeat(70));
console.log("7) Tiempo medio por operación (ms) en listas de tamaños que caben en la pila");
console.log("   (tamano guardado y conteo iterativo también se miden con 100.000)");
const filas = [];
for (const n of [1000, 5000]) {
  const lista = construir(n);
  const rep = 300;
  filas.push({
    n,
    campo: medirMs(() => lista.obtenerTamano(), rep * 100),
    iterativo: medirMs(() => tamanioIterativo(lista), rep),
    recursivo: medirMs(() => lista.tamanioRecursivo(), rep),
    costoIter: medirMs(() => {
      let s = 0;
      lista.recorrer((a) => {
        s += a.costo;
      });
      return s;
    }, rep),
    costoRec: medirMs(() => lista.costoTotalRecursivo(), rep),
  });
}
const f = (x) => x.toFixed(5).padStart(10);
console.log("        n | obtenerTamano |   conteo while | tamanioRecursivo | costo (recorrer) | costoTotalRecursivo");
for (const fila of filas) {
  console.log(
    `${String(fila.n).padStart(9)} | ${f(fila.campo)}    | ${f(fila.iterativo)}     | ${f(fila.recursivo)}       | ${f(fila.costoIter)}       | ${f(fila.costoRec)}`
  );
}
const tGrande = medirMs(() => tamanioIterativo(grande), 30);
const campoGrande = medirMs(() => grande.obtenerTamano(), 30000);
const costoGrande = medirMs(() => {
  let s = 0;
  grande.recorrer((a) => {
    s += a.costo;
  });
  return s;
}, 30);
console.log(
  `${String(N).padStart(9)} | ${f(campoGrande)}    | ${f(tGrande)}     |   (RangeError)    | ${f(costoGrande)}       |   (RangeError)`
);
//  buscar (iterativa) vs buscarRecursivo, en el PEOR caso (no hay coincidencia)
console.log("-".repeat(70));
console.log("7b) buscar sin coincidencia (recorre todos los nodos), tiempo medio en ms");
console.log("        n |   buscar (while) | buscarRecursivo");
for (const n of [1000, 5000]) {
  const lista = construir(n);
  const ite = medirMs(() => lista.buscar(() => false), 300);
  const rec = medirMs(() => lista.buscarRecursivo(() => false), 300);
  console.log(`${String(n).padStart(9)} | ${f(ite)}       | ${f(rec)}`);
}
console.log(`${String(N).padStart(9)} | ${f(medirMs(() => grande.buscar(() => false), 30))}       | RangeError`);

// imprimirAlReves: recursiva (sin arreglos) vs iterativa (con arreglo)
console.log("-".repeat(70));
console.log("8) imprimirAlReves con un visitante vacío (sin imprimir), tiempo medio en ms");
console.log("        n | imprimirAlReves (recursiva) | imprimirAlRevesIterativo (arreglo)");
for (const n of [1000, 5000]) {
  const lista = construir(n);
  const rec = medirMs(() => lista.imprimirAlReves(() => {}), 300);
  const ite = medirMs(() => lista.imprimirAlRevesIterativo(() => {}), 300);
  console.log(`${String(n).padStart(9)} | ${f(rec)}                  | ${f(ite)}`);
}
const alReves100k = intentar(() => grande.imprimirAlReves(() => {}));
const iter100k = intentar(() => {
  let visitadas = 0;
  grande.imprimirAlRevesIterativo(() => {
    visitadas++;
  });
  return visitadas;
});
console.log(
  `${String(N).padStart(9)} | ${alReves100k.ok ? "terminó" : alReves100k.error.name}` +
    `                  | ${iter100k.ok ? `terminó (${iter100k.valor.toLocaleString("es-CO")} visitadas)` : iter100k.error.name}`
);

//  Memoria: pila de llamadas vs arreglo auxiliar en el heap 
console.log("-".repeat(70));
console.log("9) Memoria (aproximada)");


const PILA_V8_KB = 984; 
if (limites.length > 0) {
  const minimo = Math.min(...limites);
  const maximo = Math.max(...limites);
  const bytes = (llamadas) => Math.round((PILA_V8_KB * 1024) / llamadas);
  console.log(
    `9a) Pila de V8 por defecto: ${PILA_V8_KB} KB. Con ${minimo.toLocaleString("es-CO")} a ${maximo.toLocaleString("es-CO")} ` +
      `llamadas apiladas antes del RangeError, cada llamada ocupa unos ${bytes(maximo)} a ${bytes(minimo)} bytes (ESTIMACIÓN).`
  );
  console.log(
    `    Con 100.000 llamadas harían falta unos ${((100000 * bytes(maximo)) / 1024 / 1024).toFixed(1)} a ` +
      `${((100000 * bytes(minimo)) / 1024 / 1024).toFixed(1)} MB de pila, y solo hay ${PILA_V8_KB} KB.`
  );
}
// 9 Arreglo auxiliar de la versión iterativa:
const mediciones = [];
for (let veces = 0; veces < 7; veces++) {
  const antes = process.memoryUsage().heapUsed;
  const copia = grande.aArreglo(); 
  const despues = process.memoryUsage().heapUsed;
  if (copia.length !== N) throw new Error("la copia debería tener 100.000 elementos"); 
  mediciones.push(despues - antes);
}
mediciones.sort((a, b) => a - b);
const mediana = mediciones[Math.floor(mediciones.length / 2)];
console.log(
  `9b) Arreglo auxiliar con ${N.toLocaleString("es-CO")} referencias: ≈ ${(mediana / 1024).toFixed(0)} KB de aumento del heap ` +
    `(mediana de 7 mediciones). Las referencias finales ocuparían unos ${((N * 8) / 1024).toFixed(0)} KB (8 bytes cada una); ` +
    `la diferencia suele ser basura temporal que deja el arreglo al crecer con push, que heapUsed todavía cuenta.`
);
console.log("=".repeat(70));
console.log("Fin de la prueba: el programa terminó con normalidad.");
