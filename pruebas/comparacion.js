// =====================================================================
// MINI RETO 5, paso 5: Cola (lista enlazada) vs. arreglo con push/shift.
// Mide cuánto tardan 100.000 turnos en entrar y en salir de cada una.
// Ejecutar desde la carpeta "pruebas":  node comparacion.js
// OJO: la parte del arreglo (shift) puede tardar VARIOS SEGUNDOS. Es normal.
// =====================================================================
const Cola = require("../src/cola");

// Cantidad de turnos que pide la actividad. En JS se puede escribir
// 100000 o 100_000 (el guion bajo es solo para leer mejor).
const N = 100000;

// Crea un turno como los de la clínica (un objeto con los 4 campos).
// El parámetro "i" hace que cada turno sea distinto.
const crearTurno = (i) => ({
  mascota: "mascota" + i,
  tutor: "tutor" + i,
  horaLlegada: "08:00",
  motivo: "consulta",
});

// ---------- Parte 1: nuestra Cola ----------
const cola = new Cola();

// console.time("etiqueta") arranca un cronómetro con ese nombre;
// console.timeEnd("etiqueta") lo detiene e imprime el tiempo.
// La etiqueta debe ser IDÉNTICA en las dos llamadas.
console.time("Cola.encolar    x100000");
for (let i = 0; i < N; i++) {
  cola.encolar(crearTurno(i)); // agrega un turno al final: O(1)
}
console.timeEnd("Cola.encolar    x100000");

console.time("Cola.desencolar x100000");
for (let i = 0; i < N; i++) {
  cola.desencolar(); // saca el turno del frente: O(1)
}
console.timeEnd("Cola.desencolar x100000");

// ---------- Parte 2: un arreglo usado como cola ----------
// push agrega al final (equivale a encolar) y
// shift quita el primero (equivale a desencolar).
const arreglo = [];

console.time("Array.push      x100000");
for (let i = 0; i < N; i++) {
  arreglo.push(crearTurno(i));
}
console.timeEnd("Array.push      x100000");

console.time("Array.shift     x100000");
for (let i = 0; i < N; i++) {
  arreglo.shift(); // quita el primero y mueve todos los demás una posición
}
console.timeEnd("Array.shift     x100000");

// Comprobación final: las dos estructuras terminaron vacías, es decir,
// las cuatro mediciones hicieron el mismo trabajo.
console.log("Cola vacía:", cola.estaVacia(), "| Arreglo vacío:", arreglo.length === 0);