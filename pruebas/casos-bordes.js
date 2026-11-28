//casos bordes del mini reto 3 // paso 4//

const assert = require('assert');
const ListaEnlazada = require('../src/ListaEnlazada');

// Construye una lista con los datos dados: crear('A', 'B') -> A, B
function crear(...datos) {
  const lista = new ListaEnlazada();
  datos.forEach((dato) => lista.agregarAlFinal(dato));
  return lista;
}

// Cuenta los nodos REALES recorriendo la cadena (sin mirar lista.tamano)
function contarNodos(lista) {
  let contador = 0;
  lista.recorrer(() => {
    contador++;
  });
  return contador;
}

// Encuentra el último nodo REAL caminando desde la cabeza (sin usar lista.cola)
function ultimoNodoReal(lista) {
  let actual = lista.cabeza;
  while (actual !== null && actual.siguiente !== null) {
    actual = actual.siguiente;
  }
  return actual; // null si la lista está vacía
}

// Verifica TODOS los criterios de una lista contra el resultado esperado
function verificar(nombre, lista, esperado) {
  assert.deepStrictEqual(lista.aArreglo(), esperado, `${nombre}: orden incorrecto`);
  assert.strictEqual(lista.tamano, esperado.length, `${nombre}: tamano incorrecto`);
  assert.strictEqual(contarNodos(lista), lista.tamano, `${nombre}: tamano no coincide con los nodos reales`);
  // la cola guardada debe ser EL MISMO objeto que el último nodo real
  assert.strictEqual(lista.cola, ultimoNodoReal(lista), `${nombre}: cola no es el último nodo real`);

  if (esperado.length === 0) {
    // lista vacía: no hay nodos, así que no se puede leer .dato
    assert.strictEqual(lista.cabeza, null, `${nombre}: cabeza debe ser null`);
    assert.strictEqual(lista.cola, null, `${nombre}: cola debe ser null`);
  } else {
    assert.strictEqual(lista.cabeza.dato, esperado[0], `${nombre}: cabeza incorrecta`);
    assert.strictEqual(lista.cola.dato, esperado[esperado.length - 1], `${nombre}: cola incorrecta`);
    assert.strictEqual(lista.cola.siguiente, null, `${nombre}: cola.siguiente debe ser null`);
    if (esperado.length === 1) {
      assert.strictEqual(lista.cabeza, lista.cola, `${nombre}: cabeza y cola deben ser el mismo nodo`);
    }
  }
  
  const cab = lista.cabeza === null ? null : lista.cabeza.dato; // dato de la cabeza, o null si no hay
  const col = lista.cola === null ? null : lista.cola.dato;     // dato de la cola, o null si no hay
  console.log(`OK  ${nombre} -> [${lista.aArreglo().join(', ')}] cabeza=${cab} cola=${col} tamano=${lista.tamano}`);

}




// Fábrica de condiciones: es('A') devuelve una función que pregunta "¿el dato es 'A'?"
const es = (valor) => (dato) => dato === valor;

// ===== Los seis casos borde de la actividad =====
let lista = new ListaEnlazada();
assert.strictEqual(lista.eliminar(es('A')), null);          // devuelve null
verificar('Caso 1: eliminar en lista vacía', lista, []);

lista = crear('A');
assert.strictEqual(lista.eliminar(es('A')), 'A');           // devuelve el dato eliminado
verificar('Caso 2: eliminar el único nodo', lista, []);

lista = crear('A', 'B', 'C');
assert.strictEqual(lista.eliminar(es('A')), 'A');
verificar('Caso 3: eliminar la cabeza', lista, ['B', 'C']);

lista = crear('A', 'B', 'C');
assert.strictEqual(lista.eliminar(es('C')), 'C');
verificar('Caso 4: eliminar la cola', lista, ['A', 'B']);
assert.strictEqual(lista.cola.siguiente, null);             // criterio: la nueva cola termina en null

lista = crear('A', 'B', 'C');
assert.strictEqual(lista.eliminar(es('Z')), null);          // criterio: devuelve null...
verificar('Caso 5: eliminar algo que no existe', lista, ['A', 'B', 'C']); // ...y no modifica la lista

lista = crear('A', 'B', 'C');
assert.strictEqual(lista.insertarDespuesDe(es('C'), 'D'), true);
verificar('Caso 6: insertar después de la cola', lista, ['A', 'B', 'C', 'D']);

// ===== Casos extra =====
lista = crear('A', 'B', 'C');
assert.strictEqual(lista.eliminar(es('B')), 'B');
verificar('Extra 1: eliminar un nodo intermedio', lista, ['A', 'C']);

lista = crear('A', 'B', 'C');
assert.strictEqual(lista.insertarDespuesDe(es('A'), 'X'), true);
verificar('Extra 2: insertar después de la cabeza (en medio)', lista, ['A', 'X', 'B', 'C']);

lista = crear('A', 'B', 'C');
assert.strictEqual(lista.insertarDespuesDe(es('B'), 'X'), true);
verificar('Extra 3: insertar entre dos nodos', lista, ['A', 'B', 'X', 'C']);

lista = crear('A', 'B');
assert.strictEqual(lista.insertarDespuesDe(es('Z'), 'X'), false);
verificar('Extra 4: insertar donde no existe la condición', lista, ['A', 'B']);

lista = new ListaEnlazada();
assert.strictEqual(lista.insertarDespuesDe(es('A'), 'X'), false);
verificar('Extra 5: insertar en lista vacía', lista, []);

lista = crear('A', 'B', 'A');                               // dato repetido
assert.strictEqual(lista.eliminar(es('A')), 'A');
verificar('Extra 6: con duplicados elimina solo el primero', lista, ['B', 'A']);

lista = crear('A');
lista.eliminar(es('A'));                                    // la lista queda vacía...
lista.agregarAlFinal('N');                                  // ...y debe seguir funcionando
verificar('Extra 7: la lista sigue usable tras vaciarse', lista, ['N']);

lista = crear('A', 'B', 'C');
assert.strictEqual(lista.buscar(es('B')), 'B');
assert.strictEqual(lista.buscar(es('Z')), null);
assert.strictEqual(new ListaEnlazada().buscar(es('A')), null);
verificar('Extra 8: buscar no modifica la lista', lista, ['A', 'B', 'C']);

// buscar con objetos (como las atenciones de Lola)
lista = crear(
  { motivo: 'Vacunación', fecha: '02/02' },
  { motivo: 'Control', fecha: '15/03' },
  { motivo: 'Vacunación', fecha: '20/05' },
);
assert.strictEqual(lista.buscar((a) => a.motivo === 'Vacunación').fecha, '02/02');
console.log('OK  Extra 9: buscar con objetos devuelve el primero que coincide');

// Las tres operaciones deben rechazar una "condición" que no sea función
assert.throws(() => crear('A').buscar(42), TypeError);
assert.throws(() => crear('A').insertarDespuesDe('A', 'X'), TypeError);
assert.throws(() => crear('A').eliminar(null), TypeError);
console.log('OK  buscar, insertarDespuesDe y eliminar rechazan una condición que no sea función');


