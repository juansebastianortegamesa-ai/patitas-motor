// MINI RETO 5, paso 4: pruebas de la Cola con cinco turnos.
const assert = require("assert");
const Cola = require("../src/estructuras/Cola"); // ".." sube de "pruebas" a la raíz del proyecto

const turno = (mascota, tutor, horaLlegada, motivo) => ({
  mascota,
  tutor,
  horaLlegada,
  motivo,
});

const turnos = [
  turno("Lola (gata)", "Ana Pérez", "08:00", "Vacunación anual"),
  turno("Toby (perro)", "Carlos Ruiz", "08:10", "Consulta por cojera"),
  turno("Mía (gata)", "Laura Gil", "08:25", "Control posquirúrgico"),
  turno("Rocky (perro)", "Juan Mesa", "08:40", "Limpieza dental"),
  turno("Nina (conejo)", "Sofía Díaz", "08:55", "Revisión general"),
];

function datosReales(cola) {
  const datos = [];
  let actual = cola.frente; 
  while (actual !== null) {
    datos.push(actual.dato); 
    actual = actual.siguiente; 
  }
  return datos;
}

function verificar(nombre, cola, esperado) {
  const reales = datosReales(cola);

  
  assert.strictEqual(reales.length, esperado.length, `${nombre}: nodos reales != esperado`);
  reales.forEach((d, i) =>
    assert.strictEqual(d, esperado[i], `${nombre}: orden incorrecto en la posición ${i}`)
  );

  // Los métodos de consulta //
  assert.strictEqual(cola.tamano(), esperado.length, `${nombre}: tamano incorrecto`);
  assert.strictEqual(cola.estaVacia(), esperado.length === 0, `${nombre}: estaVacia incorrecto`);

  if (esperado.length === 0) {
    // Cola vacía: frente y final con null//
    assert.strictEqual(cola.frente, null, `${nombre}: frente debe ser null`);
    assert.strictEqual(cola.final, null, `${nombre}: final debe ser null`);
    assert.strictEqual(cola.verFrente(), null, `${nombre}: verFrente debe ser null`);
  } else {
    assert.strictEqual(cola.frente.dato, esperado[0], `${nombre}: frente incorrecto`);
    assert.strictEqual(cola.final.dato, esperado[esperado.length - 1], `${nombre}: final incorrecto`);

    assert.strictEqual(cola.final.siguiente, null, `${nombre}: final.siguiente debe ser null`);
    assert.strictEqual(cola.verFrente(), esperado[0], `${nombre}: verFrente incorrecto`);
  }
}

// 1 Cola recién creada // 
const cola = new Cola();
verificar("Cola vacía", cola, []);
console.log("OK  Cola vacía: frente=null, final=null, tamano=0");

// desencolar en cola vacía devuelve null y deja la cola válida //
assert.strictEqual(cola.desencolar(), null);
verificar("Desencolar en cola vacía", cola, []);
console.log("OK  desencolar en cola vacía -> null y la cola queda en estado válido");

//Encolar los cinco turnos//
turnos.forEach((t, i) => {
  cola.encolar(t);

  verificar(`Encolar turno ${i + 1}`, cola, turnos.slice(0, i + 1));
});
console.log("OK  Se encolaron 5 turnos: frente=Lola, final=Nina, tamano=5");

//4) verFrente//
assert.strictEqual(cola.verFrente(), turnos[0]);
verificar("verFrente no modifica", cola, turnos);
console.log("OK  verFrente muestra a Lola y no modifica la cola");

//5 hacer que los turnos salgan en el mismo orden//
const salida = [];
for (let i = 0; i < turnos.length; i++) {
  salida.push(cola.desencolar());

  verificar(`Desencolar ${i + 1}`, cola, turnos.slice(i + 1));
}
turnos.forEach((t, i) => assert.strictEqual(salida[i], t, `el turno ${i} salió fuera de orden`));
console.log("OK  Orden FIFO:", salida.map((t) => t.mascota).join(" -> "));

//6
assert.strictEqual(cola.frente, null);
assert.strictEqual(cola.final, null);
assert.strictEqual(cola.desencolar(), null); 
verificar("Vacía tras desencolar todo", cola, []);
console.log("OK  Cola vacía tras desencolar todo: frente=null, final=null");

//7) La cola sigue siendo usable después de vaciarse//
cola.encolar(turnos[0]);
// Con un solo nodo, frente y final son el MISMO objeto (strictEqual compara referencias).
assert.strictEqual(cola.frente, cola.final);
verificar("Reuso tras vaciarse", cola, [turnos[0]]);
assert.strictEqual(cola.desencolar(), turnos[0]);
verificar("Vacía otra vez", cola, []);
console.log("OK  La cola sigue funcionando después de vaciarse");

// Intercalar encolar y desencolar //
const c2 = new Cola();
c2.encolar("A");
c2.encolar("B");
assert.strictEqual(c2.desencolar(), "A");
c2.encolar("C");
verificar("Intercalado", c2, ["B", "C"]);
assert.strictEqual(c2.desencolar(), "B");
assert.strictEqual(c2.desencolar(), "C");
verificar("Intercalado vacío", c2, []);
console.log("OK  Intercalar encolar/desencolar mantiene el orden FIFO");

//9//
for (const nombre of ["encolar", "desencolar"]) {
  const codigo = Cola.prototype[nombre].toString().replace(/\/\/.*$/gm, "");
  assert.ok(!/\b(for|while|do)\b/.test(codigo), `${nombre} contiene un ciclo`);
}
console.log("OK  encolar y desencolar no contienen ciclos (for / while / do)");

//10  Pruebas aleatorias //
let semilla = 12345;
const aleatorio = () => {
  semilla = (semilla * 1664525 + 1013904223) % 4294967296; // fórmula de un generador congruencial lineal
  return semilla / 4294967296; // número entre 0 y 1
};
const c3 = new Cola();
const modelo = [];
for (let paso = 0; paso < 20000; paso++) {
  if (aleatorio() < 0.55) {
    c3.encolar(paso);
    modelo.push(paso);
  } else {
   
    assert.strictEqual(c3.desencolar(), modelo.length > 0 ? modelo.shift() : null);
  }
  if (paso % 500 === 0) verificar(`Aleatorio paso ${paso}`, c3, modelo);
}
verificar("Aleatorio final", c3, modelo);
console.log("OK  20.000 operaciones aleatorias coinciden con un arreglo de referencia");
 

