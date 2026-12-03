// MINI RETO 6, paso 6: pruebas de Recepcion y de la simulación.
const assert = require("assert");
const Recepcion = require("../src/dominio/Recepcion");
const {
  simular,
  MANANA_SABADO,
  minutosAHora,
  horaAMinutos,
} = require("../src/dominio/simulacion");

const turno = (mascota, tipo) => ({ mascota, tipo });

//Recepcion sola 
let r = new Recepcion();
assert.strictEqual(r.llamarSiguiente(), null);
assert.strictEqual(r.hayEspera(), false);
console.log("OK  llamarSiguiente en recepción vacía = NULL");

r = new Recepcion();
const g1 = turno("G1", "General");
const g2 = turno("G2", "General");
const u1 = turno("U1", "Urgencia");
const u2 = turno("U2", "Urgencia");
[g1, g2, u1, u2].forEach((t) => r.registrarLlegada(t));
assert.strictEqual(r.llamarSiguiente(), u1); 
assert.strictEqual(r.llamarSiguiente(), u2); 
assert.strictEqual(r.llamarSiguiente(), g1); 
assert.strictEqual(r.llamarSiguiente(), g2);
assert.strictEqual(r.llamarSiguiente(), null);
console.log("OK  Prioridad: urgencias primero y FIFO dentro de cada tipo");

assert.throws(() => new Recepcion().registrarLlegada(turno("X", "Otro")), TypeError);
assert.throws(() => new Recepcion().registrarLlegada(null), TypeError);
assert.throws(() => new Recepcion().registrarLlegada("Luna"), TypeError);
console.log("OK  registrarLlegada rechaza tipos inválidos y turnos que no son objetos");

//  Simulación:
const res = simular(MANANA_SABADO);
const { atendidos } = res;
assert.strictEqual(atendidos.length, MANANA_SABADO.length, "se atendieron todas las mascotas");

//nadie se atiende antes de su hora de llegada.
atendidos.forEach((a) => assert.ok(a.inicio >= a.llegada, `${a.mascota} atendida antes de llegar`));
console.log("Ok ninguna mascota se atiende antes de su hora de llegada");

//ninguna general se atiende mientras haya una urgencia esperando.
atendidos
  .filter((a) => a.tipo === "General")
  .forEach((g) => {
    atendidos
      .filter((u) => u.tipo === "Urgencia" && u.llegada <= g.inicio)
      .forEach((u) => assert.ok(u.inicio < g.inicio, `${g.mascota} pasó antes que la urgencia ${u.mascota}`));
  });
console.log("OK ninguna general se atiende habiendo una urgencia esperando");

//  3: dentro de cada tipo se respeta el orden de llegada.
for (const tipo of ["Urgencia", "General"]) {
  const delTipo = atendidos.filter((a) => a.tipo === tipo);
  for (let i = 1; i < delTipo.length; i++) {
    assert.ok(delTipo[i - 1].llegada <= delTipo[i].llegada, `${tipo}: orden de llegada roto`);
    assert.ok(delTipo[i - 1].inicio < delTipo[i].inicio, `${tipo}: orden de atención roto`);
  }
}
console.log("OK dentro de cada tipo se respeta el orden de llegada");

// Un solo consultorio: ninguna atención empieza antes de que termine la anterior.
for (let i = 1; i < atendidos.length; i++) {
  assert.ok(atendidos[i].inicio >= atendidos[i - 1].fin, "dos atenciones se superponen");
}
console.log("OK  Un solo consultorio: las atenciones no se superponen");

//4: coincide con el cálculo manual de la bitácora.
const manual = [
  ["Toby", "8:00", 0],
  ["Luna", "8:20", 10],
  ["Kira", "8:40", 15],
  ["Rocky", "9:00", 0],
  ["Max", "9:20", 75],
  ["Simón", "9:40", 80],
  ["Nala", "10:00", 80],
];
manual.forEach(([mascota, inicio, espera], i) => {
  assert.strictEqual(atendidos[i].mascota, mascota, `posición ${i + 1}: mascota`);
  assert.strictEqual(minutosAHora(atendidos[i].inicio), inicio, `${mascota}: hora de inicio`);
  assert.strictEqual(atendidos[i].espera, espera, `${mascota}: espera`);
});
assert.ok(Math.abs(res.promedios.urgencias - 25 / 3) < 1e-9, "promedio de urgencias");
assert.strictEqual(res.promedios.generales, 58.75);
assert.strictEqual(minutosAHora(res.horaFin), "10:20");
console.log("OK   coincide con la traza manual (promedios 8,33 y 58,75; fin 10:20)");

// ===== Casos borde =====
const vacia = simular([]);
assert.deepStrictEqual(vacia.atendidos, []);
assert.strictEqual(vacia.promedios.urgencias, null);
assert.strictEqual(vacia.promedios.generales, null);
console.log("OK  Sin llegadas: nada atendido y promedios null (sin dividir entre 0)");

// Consultorio libre y nadie esperando: el reloj salta a la próxima llegada.
const hueco = simular([
  { hora: "8:00", mascota: "A", tipo: "General", motivo: "x" },
  { hora: "10:00", mascota: "B", tipo: "Urgencia", motivo: "x" },
]);
assert.strictEqual(minutosAHora(hueco.atendidos[1].inicio), "10:00");
assert.strictEqual(hueco.atendidos[1].espera, 0);
console.log("OK  Con el consultorio libre y sin cola, el reloj salta a la siguiente llegada");

// Llegada en el mismo minuto en que el consultorio queda libre: cuenta como esperando.
const empate = simular([
  { hora: "8:00", mascota: "A", tipo: "General", motivo: "x" },
  { hora: "8:05", mascota: "B", tipo: "General", motivo: "x" },
  { hora: "8:20", mascota: "C", tipo: "Urgencia", motivo: "x" },
]);
assert.deepStrictEqual(empate.atendidos.map((a) => a.mascota), ["A", "C", "B"]);
console.log("OK  Una urgencia que llega justo al liberarse el consultorio pasa primero");

// La simulación no modifica los datos originales.
assert.strictEqual(MANANA_SABADO[0].llegada, undefined);
assert.strictEqual(horaAMinutos("8:05"), 485);
console.log("OK  La simulación no modifica los datos originales; 8:05 = 485 min");