// MINI RETO 9: pruebas del catálogo recursivo.

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { catalogo, contarServicios, listarCatalogo, profundidad } = require("../src/catalogo");


const sub = (categoria, nombre) => categoria.subcategorias.find((s) => s.nombre === nombre);


function capturarListado(...args) {
  const original = console.log;
  const lineas = [];
  console.log = (texto) => lineas.push(texto);
  try {
    listarCatalogo(...args);
  } finally {
    console.log = original; 
  }
  return lineas;
}

// contarServicios(catalogo) devuelve 9 con el catálogo original
assert.strictEqual(contarServicios(catalogo), 9);
console.log("OK  contarServicios(catalogo) = 9");

assert.strictEqual(contarServicios(sub(catalogo, "Consultas")), 4);
assert.strictEqual(contarServicios(sub(catalogo, "Cirugías")), 3);
assert.strictEqual(contarServicios(sub(catalogo, "Vacunas")), 2);

// categoría sin subcategorías (y una vacía, sin servicios).
assert.strictEqual(contarServicios(sub(sub(catalogo, "Consultas"), "Especializada")), 2);
assert.strictEqual(contarServicios({ nombre: "Vacía", servicios: [], subcategorias: [] }), 0);
console.log("OK  contarServicios funciona en subcategorías y en el caso base (Consultas=4, Cirugías=3, Vacunas=2, vacía=0)");

// listarCatalogo 
const esperado = [
  "Patitas",
  "  Consultas",
  "    - Consulta general: $60.000",
  "    - Consulta a domicilio: $90.000",
  "    Especializada",
  "      - Dermatología: $110.000",
  "      - Cardiología: $130.000",
  "  Cirugías",
  "    Esterilización",
  "      - Gata: $280.000",
  "      - Perra: $350.000",
  "    Limpieza dental",
  "      - Con anestesia: $150.000",
  "  Vacunas",
  "    - Rabia: $45.000",
  "    - Triple felina: $85.000",
];
assert.deepStrictEqual(capturarListado(catalogo), esperado);


// listarCatalogo(este contiene la sangria)
assert.deepStrictEqual(
  capturarListado(sub(catalogo, "Vacunas"), 2),
  ["    Vacunas", "      - Rabia: $45.000", "      - Triple felina: $85.000"]
);
console.log("OK  listarCatalogo imprime la jerarquía completa con sangría y precios");

// profundidad(catalogo) correcta antes y después de agregar la subcategoría
assert.strictEqual(profundidad(catalogo), 3); 
assert.strictEqual(profundidad(sub(catalogo, "Vacunas")), 1);
assert.strictEqual(profundidad({ nombre: "Vacía", servicios: [], subcategorias: [] }), 1);
console.log("OK  profundidad(catalogo) = 3 antes de agregar la subcategoría");

//"Oftalmología"
const especializada = sub(sub(catalogo, "Consultas"), "Especializada");
especializada.subcategorias.push({
  nombre: "Oftalmología",
  servicios: [{ nombre: "Examen de la vista", precio: 120000 }],
  subcategorias: [],
});
assert.strictEqual(contarServicios(catalogo), 10); 
assert.strictEqual(profundidad(catalogo), 4); 
const despues = capturarListado(catalogo);
assert.strictEqual(despues.length, esperado.length + 2); 
assert.ok(despues.includes("      Oftalmología"), "Oftalmología aparece con 3 niveles de sangría");
assert.ok(despues.includes("        - Examen de la vista: $120.000"), "su servicio aparece con 4 niveles");
console.log("OK  Tras agregar Oftalmología: contarServicios=10, profundidad=4 y el listado la incluye (código sin cambios)");

// ninguna función usa ciclos anidados de profundidad fija 
const fuente = fs.readFileSync(path.join(__dirname, "../src/catalogo.js"), "utf8").replace(/\/\/.*$/gm, "");
function hayForAnidado(codigo) {
  const inicios = [...codigo.matchAll(/\bfor\s*\(/g)].map((m) => m.index);
  for (const inicio of inicios) {
    const abre = codigo.indexOf("{", inicio); // llave que abre el bloque del for
    let profundidadLlaves = 0;
    let cierra = abre;
    for (; cierra < codigo.length; cierra++) {
      if (codigo[cierra] === "{") profundidadLlaves++;
      if (codigo[cierra] === "}") profundidadLlaves--;
      if (profundidadLlaves === 0) break; // llave que cierra el bloque
    }
    if (/\bfor\s*\(/.test(codigo.slice(abre, cierra))) return true; // hay otro for adentro
  }
  return false;
}
assert.strictEqual(hayForAnidado(fuente), false, "hay un for dentro de otro for");
// Control: el detector SÍ detecta un for anidado (si no, la prueba no probaría nada).
assert.strictEqual(hayForAnidado("for (const a of x) { for (const b of a) { f(b); } }"), true);
for (const fn of [contarServicios, listarCatalogo, profundidad]) {
  assert.ok(fn.toString().includes(fn.name + "("), `${fn.name} debe llamarse a sí misma`);
}
console.log("OK  Ninguna función tiene ciclos anidados y las tres se llaman a sí mismas (recursión)");

// ===== Criterio extra: la sangría usa " ".repeat (requisito técnico) =====
assert.ok(/"\s+"\.repeat\(/.test(listarCatalogo.toString()), 'listarCatalogo debe usar " ".repeat(nivel)');
console.log('OK  La sangría se hace con " ".repeat(...)');