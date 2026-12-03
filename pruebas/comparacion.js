// MINI RETO 5, paso 5: Cola (lista enlazada) vs. arreglo con 
const Cola = require("../src/estructuras/Cola");

const N = 100000;


const crearTurno = (i) => ({
  mascota: "mascota" + i,
  tutor: "tutor" + i,
  horaLlegada: "08:00",
  motivo: "consulta",
});

//Parte 1: nuestra Cola 
const cola = new Cola();

console.time("Cola.encolar   x100000");
for (let i = 0; i < N; i++) {
  cola.encolar(crearTurno(i)); 
}
console.timeEnd("Cola.encolar   x100000");

console.time("Cola.desencolar x100000");
for (let i = 0; i < N; i++) {
  cola.desencolar(); 
}
console.timeEnd("Cola.desencolar x100000");

// Parte 2: un arreglo usado como cola 
const arreglo = [];

console.time("Array.push      x100000");
for (let i = 0; i < N; i++) {
  arreglo.push(crearTurno(i));
}
console.timeEnd("Array.push      x100000");

console.time("Array.shift     x100000");
for (let i = 0; i < N; i++) {
  arreglo.shift(); 
}
console.timeEnd("Array.shift     x100000");

// Comprobación final: //
console.log("Cola vacía:", cola.estaVacia(), "| Arreglo vacío:", arreglo.length === 0);