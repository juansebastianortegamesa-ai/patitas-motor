//mini 1 paso 3 //


const Nodo = require("../src/Nodo");

const nodo1 = new Nodo({
  fecha: '02/02', motivo: 'Vacunación', veterinario: 'Dra. Ríos', costo: 85000,
});

const nodo2 = new Nodo({
  fecha: '15/03', motivo: 'Control de peso', veterinario: 'Dr. Gómez', costo: 40000,
});

const nodo3 = new Nodo({
  fecha: '20/05', motivo: 'Limpieza dental', veterinario: 'Dra. Ríos', costo: 150000,
});


//  paso 4 //   
nodo1.siguiente = nodo2;  
nodo2.siguiente = nodo3;  
const cabeza = nodo1;     


//paso 5 //
console.log('Historial de Lola:');
let actual = cabeza;           
while (actual !== null) {      
  const a = actual.dato;       
  console.log(`${a.fecha} - ${a.motivo} (${a.veterinario}) - $${a.costo}`);
  actual = actual.siguiente;   
}

// PASO 5: segundo recorrido para sumar el costo total //
let total = 0;                  
actual = cabeza;                
while (actual !== null) {
  total += actual.dato.costo;   
    actual = actual.siguiente; }

console.log(`Costo total: $${total.toLocaleString('es-CO')}`);

// paso 6 //
//  PASO 6: perder un enlace a propósito ---
cabeza.siguiente = null;  // el primer nodo ya no apunta al segundo

console.log('Después de perder el enlace:');
actual = cabeza;
while (actual !== null) {
  console.log(`${actual.dato.fecha} - ${actual.dato.motivo}`);
  actual = actual.siguiente;
}




