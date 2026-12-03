// MINI RETO 7, pasos 5 y 6: 
const assert = require("assert");
const Editor = require("../src/dominio/Editor"); 
const RegistroClinico = require("../src/dominio/RegistroClinico");
const ListaEnlazada = require("../src/estructuras/ListaEnlazada"); 


// Tres atenciones de Lola. El campo `id` solo sirve para identificarlas fácil en las pruebas.
const atencion = (id, fecha, motivo, costo) => ({ id, fecha, motivo, veterinario: "Dra. Ríos", costo });
const A = atencion("A", "02/02", "Vacunación", 85000);
const B = atencion("B", "15/03", "Control de peso", 40000);
const C = atencion("C", "20/05", "Limpieza dental", 150000);

// Condición para eliminar: es("A") devuelve una función que pregunta "¿es la atención A?"
const es = (id) => (a) => a.id === id;


// Contenido de una pila escrito de BASE a TOPE, recorriendo los nodos reales.
// Cada acción se muestra como "agregar A" o "eliminar A".
function contenidoPila(pila) {
  const nodos = [];
  let actual = pila.tope;
  while (actual !== null) {
    nodos.push(actual.dato);
    actual = actual.siguiente;
  }
  assert.strictEqual(nodos.length, pila.tamano(), "tamano de la pila distinto de los nodos reales");
  return nodos.reverse().map((accion) => `${accion.tipo} ${accion.atencion.id}`);
}

// Comprueba el historial de una mascota: contenido, tamano, cola y cabeza.
// esperado === null significa "esa mascota NO debe tener historial en el Map".
function verificarHistorial(nombre, editor, mascota, esperado) {
  const lista = editor.registro.obtenerHistorial(mascota);
  if (esperado === null) {
    assert.strictEqual(lista, null, `${nombre}: no debería existir el historial de ${mascota}`);
    return;
  }
  assert.notStrictEqual(lista, null, `${nombre}: debería existir el historial de ${mascota}`);
  assert.deepStrictEqual(lista.aArreglo().map((a) => a.id), esperado, `${nombre}: contenido incorrecto`);
  assert.strictEqual(lista.tamano, esperado.length, `${nombre}: tamano incorrecto`);
  // Cuenta los nodos REALES y encuentra el último real (sin fiarse de lista.tamano ni lista.cola).
  let nodos = 0;
  let ultimo = null;
  for (let n = lista.cabeza; n !== null; n = n.siguiente) {
    nodos++;
    ultimo = n;
  }
  assert.strictEqual(nodos, lista.tamano, `${nombre}: tamano no coincide con los nodos reales`);
  assert.strictEqual(lista.cola, ultimo, `${nombre}: cola no es el último nodo real`);
  if (esperado.length === 0) {
    assert.strictEqual(lista.cabeza, null, `${nombre}: cabeza debe ser null`);
  }
}

// PASO 5 y 6: la secuencia de la actividad, con el estado de las dos pilas en cada paso

console.log("Secuencia de la actividad (historial de Lola, base -> tope en las pilas)");
console.log("=".repeat(78));

const e = new Editor();
assert.ok(e.registro instanceof RegistroClinico, "el Editor debe envolver un RegistroClinico");

// Los valores esperados se calcularon A MANO antes de ejecutar el programa.
const pasos = [
  { texto: "agregar A",  hacer: () => e.agregar("Lola", A),
    historial: ["A"],           deshacer: ["agregar A"],                                rehacer: [] },
  { texto: "agregar B",  hacer: () => e.agregar("Lola", B),
    historial: ["A", "B"],      deshacer: ["agregar A", "agregar B"],                   rehacer: [] },
  { texto: "eliminar A", hacer: () => e.eliminar("Lola", es("A")),
    historial: ["B"],           deshacer: ["agregar A", "agregar B", "eliminar A"],     rehacer: [] },
  { texto: "deshacer",   hacer: () => e.deshacer(),
    historial: ["A", "B"],      deshacer: ["agregar A", "agregar B"],                   rehacer: ["eliminar A"] },
  { texto: "deshacer",   hacer: () => e.deshacer(),
    historial: ["A"],           deshacer: ["agregar A"],                                rehacer: ["eliminar A", "agregar B"] },
  { texto: "rehacer",    hacer: () => e.rehacer(),
    historial: ["A", "B"],      deshacer: ["agregar A", "agregar B"],                   rehacer: ["eliminar A"] },
  { texto: "agregar C",  hacer: () => e.agregar("Lola", C),
    historial: ["A", "B", "C"], deshacer: ["agregar A", "agregar B", "agregar C"],      rehacer: [] },
  { texto: "rehacer",    hacer: () => e.rehacer(),
    historial: ["A", "B", "C"], deshacer: ["agregar A", "agregar B", "agregar C"],      rehacer: [] },
];

// Estado inicial: sin historial y con las dos pilas vacías
verificarHistorial("Inicio", e, "Lola", null);
assert.deepStrictEqual(contenidoPila(e.pilaDeshacer), []);
assert.deepStrictEqual(contenidoPila(e.pilaRehacer), []);
console.log("Inicio     historial: (sin historial)   deshacer: []   rehacer: []");

pasos.forEach((paso, i) => {
  const nombre = `Paso ${i + 1}: ${paso.texto}`;
  const resultado = paso.hacer();
  verificarHistorial(nombre, e, "Lola", paso.historial);
  assert.deepStrictEqual(contenidoPila(e.pilaDeshacer), paso.deshacer, `${nombre}: pila deshacer`);
  assert.deepStrictEqual(contenidoPila(e.pilaRehacer), paso.rehacer, `${nombre}: pila rehacer`);
  console.log(`\n${nombre}${resultado === false ? "   (no hizo nada: devolvió false)" : ""}`);
  console.log(`  historial de Lola : [${paso.historial.join(", ")}]`);
  console.log(`  pila deshacer     : [${paso.deshacer.join(", ")}]  (tamano ${e.pilaDeshacer.tamano()})`);
  console.log(`  pila rehacer      : [${paso.rehacer.join(", ")}]  (tamano ${e.pilaRehacer.tamano()})`);
});
console.log("\n" + "=".repeat(78));

// El último rehacer no hizo nada: devolvió false y todo quedó igual.
assert.strictEqual(pasos[7].hacer(), false);
verificarHistorial("Rehacer repetido", e, "Lola", ["A", "B", "C"]);
console.log("OK  Criterio: después de una acción nueva, rehacer no tiene efecto (devuelve false)");

// Las atenciones son LOS MISMOS objetos (no copias) y la lista es una ListaEnlazada real.
assert.ok(e.registro.obtenerHistorial("Lola") instanceof ListaEnlazada);
assert.strictEqual(e.registro.obtenerHistorial("Lola").cabeza.dato, A);
console.log("OK  El Editor reutiliza RegistroClinico y ListaEnlazada; las atenciones son los mismos objetos");


// Pilas vacías: deshacer y rehacer no producen errores

{
  const v = new Editor();
  assert.strictEqual(v.deshacer(), false);
  assert.strictEqual(v.rehacer(), false);
  assert.deepStrictEqual(contenidoPila(v.pilaDeshacer), []);
  assert.deepStrictEqual(contenidoPila(v.pilaRehacer), []);
  verificarHistorial("Editor nuevo", v, "Lola", null);

  // También después de deshacerlo todo: un deshacer de más no rompe nada.
  v.agregar("Lola", A);
  assert.strictEqual(v.deshacer(), true);
  assert.strictEqual(v.deshacer(), false);
  assert.strictEqual(v.deshacer(), false);
  assert.strictEqual(v.rehacer(), true);
  assert.strictEqual(v.rehacer(), false);
  verificarHistorial("Deshacer de más", v, "Lola", ["A"]);
  console.log("OK  Criterio: deshacer y rehacer con la pila vacía devuelven false y no lanzan errores");
}


// Deshacer eliminar devuelve la atención EXACTAMENTE a su posición

{
  const posiciones = [
    ["la cabeza", "A", ["B", "C"]],
    ["un nodo intermedio", "B", ["A", "C"]],
    ["la cola", "C", ["A", "B"]],
  ];
  for (const [donde, id, tras] of posiciones) {
    const x = new Editor();
    [A, B, C].forEach((a) => x.agregar("Lola", a));
    assert.strictEqual(x.eliminar("Lola", es(id)).id, id);
    verificarHistorial(`Eliminar ${donde}`, x, "Lola", tras);
    x.deshacer();
    verificarHistorial(`Deshacer eliminar ${donde}`, x, "Lola", ["A", "B", "C"]);
    x.rehacer();
    verificarHistorial(`Rehacer eliminar ${donde}`, x, "Lola", tras);
    console.log(`OK  Eliminar ${donde}: deshacer la reinserta en su sitio y rehacer la vuelve a quitar`);
  }

  // Eliminar el único nodo: la lista queda vacía y deshacer la restaura (cabeza y cola).
  const u = new Editor();
  u.agregar("Lola", A);
  u.eliminar("Lola", es("A"));
  verificarHistorial("Eliminar el único", u, "Lola", []);
  u.deshacer();
  verificarHistorial("Deshacer eliminar el único", u, "Lola", ["A"]);
  console.log("OK  Eliminar el único nodo: deshacer restaura cabeza y cola");
}


// Atenciones repetidas (el MISMO objeto agregado dos veces)

{
  const d = new Editor();
  d.agregar("Lola", A);
  d.agregar("Lola", B);
  d.agregar("Lola", A); // la misma atención A otra vez: [A, B, A]
  d.deshacer(); // debe quitar la ÚLTIMA A, no la primera
  verificarHistorial("Deshacer agregar repetido", d, "Lola", ["A", "B"]);
  d.rehacer();
  verificarHistorial("Rehacer agregar repetido", d, "Lola", ["A", "B", "A"]);
  d.eliminar("Lola", es("A")); // elimina solo la primera A -> [B, A]
  verificarHistorial("Eliminar con duplicados", d, "Lola", ["B", "A"]);
  d.deshacer(); // debe reinsertar A en la posición 0
  verificarHistorial("Deshacer eliminar con duplicados", d, "Lola", ["A", "B", "A"]);
  console.log("OK  Con atenciones repetidas, deshacer/rehacer actúan sobre la posición correcta");
}


// Acciones que NO cambian nada no se anotan ni vacían rehacer

{
  const n = new Editor();
  n.agregar("Lola", A);
  n.deshacer(); // ahora pilaRehacer = [agregar A]

  assert.strictEqual(n.eliminar("Lola", es("Z")), null); // no hay ninguna Z
  assert.strictEqual(n.eliminar("Toby", es("A")), null); // Toby no tiene historial
  assert.deepStrictEqual(contenidoPila(n.pilaDeshacer), []);
  assert.deepStrictEqual(contenidoPila(n.pilaRehacer), ["agregar A"]);
  console.log("OK  eliminar sin coincidencias devuelve null, no se anota y NO vacía rehacer");

  assert.throws(() => n.agregar("Lola", null), TypeError);
  assert.throws(() => n.agregar("Lola", [1, 2]), TypeError);
  assert.throws(() => n.agregar("", A), TypeError);
  assert.throws(() => n.eliminar("Lola", "A"), TypeError);
  assert.deepStrictEqual(contenidoPila(n.pilaDeshacer), []);
  assert.deepStrictEqual(contenidoPila(n.pilaRehacer), ["agregar A"]);
  verificarHistorial("Tras errores", n, "Lola", null);
  console.log("OK  Datos inválidos lanzan TypeError sin tocar el historial ni las pilas");

  assert.strictEqual(n.rehacer(), true); // rehacer sigue funcionando
  verificarHistorial("Rehacer tras errores", n, "Lola", ["A"]);
}


// El primer agregar crea el historial; deshacerlo lo borra del Map

{
  const m = new Editor();
  m.agregar("Lola", A);
  assert.strictEqual(m.registro.historiales.has("Lola"), true);
  m.deshacer();
  assert.strictEqual(m.registro.historiales.has("Lola"), false);
  m.rehacer();
  verificarHistorial("Rehacer primer agregar", m, "Lola", ["A"]);
  console.log("OK  Deshacer el primer agregar de una mascota deja el registro como estaba (sin historial)");
}


// Varias mascotas no se mezclan

{
  const v = new Editor();
  v.agregar("Lola", A);
  v.agregar("Toby", B);
  v.agregar("Lola", C);
  v.deshacer(); // quita C de Lola
  verificarHistorial("Lola tras deshacer", v, "Lola", ["A"]);
  verificarHistorial("Toby intacto", v, "Toby", ["B"]);
  v.deshacer(); // quita B de Toby y borra el historial de Toby
  verificarHistorial("Toby borrado", v, "Toby", null);
  verificarHistorial("Lola intacta", v, "Lola", ["A"]);
  console.log("OK  Con varias mascotas, deshacer solo afecta al historial de la acción deshecha");
}


// Prueba aleatoria contra un MODELO DE REFERENCIA.
{
  let semilla = 2024;
  const aleatorio = () => {
    semilla = (semilla * 1664525 + 1013904223) % 4294967296;
    return semilla / 4294967296;
  };
  const elegir = (lista) => lista[Math.floor(aleatorio() * lista.length)];

  const mascotas = ["Lola", "Toby", "Mía"];
  // Seis atenciones; se reutilizan, así aparecen repetidas (misma referencia) a propósito.
  const pool = ["a", "b", "c", "d", "e", "f"].map((id) => atencion(id, "01/01", "x", 0));

  const ed = new Editor();
  const copiar = (estado) => new Map([...estado].map(([k, v]) => [k, [...v]]));
  const fotos = [new Map()]; // fotos[0] = registro vacío; cada foto: Map mascota -> [ids]
  let puntero = 0;

  const compararConFoto = (paso) => {
    const foto = fotos[puntero];
    assert.deepStrictEqual([...ed.registro.historiales.keys()].sort(), [...foto.keys()].sort(),
      `paso ${paso}: mascotas con historial distintas`);
    for (const [mascota, ids] of foto) verificarHistorial(`paso ${paso}`, ed, mascota, ids);
    assert.strictEqual(ed.pilaDeshacer.tamano(), puntero, `paso ${paso}: tamano de pilaDeshacer`);
    assert.strictEqual(ed.pilaRehacer.tamano(), fotos.length - 1 - puntero, `paso ${paso}: tamano de pilaRehacer`);
  };

  const PASOS = 5000;
  for (let paso = 1; paso <= PASOS; paso++) {
    const r = aleatorio();
    if (r < 0.3) {
      const mascota = elegir(mascotas);
      const a = elegir(pool);
      ed.agregar(mascota, a);
      const nueva = copiar(fotos[puntero]);
      if (!nueva.has(mascota)) nueva.set(mascota, []);
      nueva.get(mascota).push(a.id);
      fotos.length = puntero + 1; // una acción nueva descarta el "futuro"
      fotos.push(nueva);
      puntero++;
    } else if (r < 0.6) {
      const mascota = elegir(mascotas);
      const id = elegir(pool).id;
      const devuelta = ed.eliminar(mascota, es(id));
      const nueva = copiar(fotos[puntero]);
      const ids = nueva.get(mascota);
      const posicion = ids ? ids.indexOf(id) : -1;
      if (posicion === -1) {
        assert.strictEqual(devuelta, null, `paso ${paso}: debía devolver null`);
      } else {
        assert.strictEqual(devuelta.id, id, `paso ${paso}: eliminó otra atención`);
        ids.splice(posicion, 1); // el historial queda (vacío si era la única)
        fotos.length = puntero + 1;
        fotos.push(nueva);
        puntero++;
      }
    } else if (r < 0.8) {
      const puede = puntero > 0;
      assert.strictEqual(ed.deshacer(), puede, `paso ${paso}: resultado de deshacer`);
      if (puede) puntero--;
    } else {
      const puede = puntero < fotos.length - 1;
      assert.strictEqual(ed.rehacer(), puede, `paso ${paso}: resultado de rehacer`);
      if (puede) puntero++;
    }
    compararConFoto(paso);
  }
  console.log(`OK  ${PASOS} operaciones aleatorias (agregar/eliminar/deshacer/rehacer): el Editor siempre coincide con el modelo`);
}
