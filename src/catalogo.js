// MINI RETO 9: catálogo de servicios con funciones recursivas.
const catalogo = {
  nombre: "Patitas",
  servicios: [],
  subcategorias: [
    {
      nombre: "Consultas",
      servicios: [
        { nombre: "Consulta general", precio: 60000 },
        { nombre: "Consulta a domicilio", precio: 90000 },
      ],
      subcategorias: [
        {
          nombre: "Especializada",
          servicios: [
            { nombre: "Dermatología", precio: 110000 },
            { nombre: "Cardiología", precio: 130000 },
          ],
          subcategorias: [],
        },
      ],
    },
    {
      nombre: "Cirugías",
      servicios: [],
      subcategorias: [
        {
          nombre: "Esterilización",
          servicios: [
            { nombre: "Gata", precio: 280000 },
            { nombre: "Perra", precio: 350000 },
          ],
          subcategorias: [],
        },
        {
          nombre: "Limpieza dental",
          servicios: [{ nombre: "Con anestesia", precio: 150000 }],
          subcategorias: [],
        },
      ],
    },
    {
      nombre: "Vacunas",
      servicios: [
        { nombre: "Rabia", precio: 45000 },
        { nombre: "Triple felina", precio: 85000 },
      ],
      subcategorias: [],
    },
  ],
};


// contarServicios(categoria)

function contarServicios(categoria) {
  let total = categoria.servicios.length; 
  for (const sub of categoria.subcategorias) {
    total += contarServicios(sub); 
  }
  return total;
}


// listarCatalogo(categoria, nivel)//

function listarCatalogo(categoria, nivel = 0) {
  console.log("  ".repeat(nivel) + categoria.nombre); // sangría = 2 espacios por nivel
  for (const servicio of categoria.servicios) {
    console.log(
      "  ".repeat(nivel + 1) + `- ${servicio.nombre}: $${servicio.precio.toLocaleString("es-CO")}`
    );
  }
  for (const sub of categoria.subcategorias) {
    listarCatalogo(sub, nivel + 1);
  }
}


// profundidad(categoria)

function profundidad(categoria) {
  let mayorHijo = 0;
  for (const sub of categoria.subcategorias) {
    const p = profundidad(sub);
    if (p > mayorHijo) {
      mayorHijo = p;
    }
  }
  return 1 + mayorHijo;
}

module.exports = { catalogo, contarServicios, listarCatalogo, profundidad };
