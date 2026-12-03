//mini reto 2 paso 6 //

const assert = require('assert'); // esta modulo  sirve para soltar error si algo no se cumple// 
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");


function crear(...datos) {
  const lista = new ListaEnlazada();
  datos.forEach((dato) => lista.agregarAlFinal(dato));
  return lista;
}


function contarNodos(lista) {
  let contador = 0;
  lista.recorrer(() => {
    contador++;
  });
  return contador;
}

function verificar(nombre, lista, esperado) {
  // deepStrictEqual compara el CONTENIDO de dos arreglos, elemento a elemento
  assert.deepStrictEqual(lista.aArreglo(), esperado, `${nombre}: orden incorrecto`);

  
  assert.strictEqual(lista.tamano, esperado.length, `${nombre}: tamano incorrecto`);
  assert.strictEqual(contarNodos(lista), lista.tamano, `${nombre}: tamano no coincide con los nodos reales`);

  if (esperado.length === 0) {
  
    assert.strictEqual(lista.cabeza, null, `${nombre}: cabeza debe ser null`);
    assert.strictEqual(lista.cola, null, `${nombre}: cola debe ser null`);
  } else {
    const ultimo = esperado.length - 1; // posición del último dato esperado
    assert.strictEqual(lista.cabeza.dato, esperado[0], `${nombre}: cabeza incorrecta`);
    assert.strictEqual(lista.cola.dato, esperado[ultimo], `${nombre}: cola incorrecta`);
    assert.strictEqual(lista.cola.siguiente, null, `${nombre}: cola.siguiente debe ser null`);
    if (esperado.length === 1) {
    
      assert.strictEqual(lista.cabeza, lista.cola, `${nombre}: cabeza y cola deben ser el mismo nodo`);
    }
  }
  console.log(`OK  ${nombre} -> [${lista.aArreglo().join(', ')}] tamano=${lista.tamano}`);
}

// Estado inicial: lista vacía  //
const vacia = new ListaEnlazada();
assert.strictEqual(vacia.cabeza, null);
assert.strictEqual(vacia.cola, null);
assert.strictEqual(vacia.estaVacia(), true);
assert.strictEqual(vacia.obtenerTamano(), 0);
assert.deepStrictEqual(vacia.aArreglo(), []);
console.log('OK  Lista vacía: cabeza=null, cola=null, tamano=0');

// Los seis casos //
let lista = new ListaEnlazada();
lista.agregarAlFinal('A');
verificar('Caso 1: agregarAlFinal en lista vacía', lista, ['A']);

lista = new ListaEnlazada();
lista.agregarAlInicio('A');
verificar('Caso 2: agregarAlInicio en lista vacía', lista, ['A']);

lista = crear('A');
lista.agregarAlFinal('B');
verificar('Caso 3: agregarAlFinal con un nodo', lista, ['A', 'B']);

lista = crear('A');
lista.agregarAlInicio('B');
verificar('Caso 4: agregarAlInicio con un nodo', lista, ['B', 'A']);

lista = crear('A', 'B', 'C');
lista.agregarAlFinal('D');
verificar('Caso 5: agregarAlFinal con varios nodos', lista, ['A', 'B', 'C', 'D']);

lista = crear('A', 'B', 'C');
lista.agregarAlInicio('D');
verificar('Caso 6: agregarAlInicio con varios nodos', lista, ['D', 'A', 'B', 'C']);

// Validación del callback//
assert.throws(() => crear('A').recorrer(42), TypeError);
console.log('OK  recorrer rechaza algo que no sea función');


