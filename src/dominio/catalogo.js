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

// MINI RETO 10: 
// buscarServicio(categoria, nombre)
function buscarServicio(categoria, nombre) {

  for (const servicio of categoria.servicios) {
    if (servicio.nombre === nombre) {
      return servicio; 
    }
  }
 
  for (const sub of categoria.subcategorias) {
    const encontrado = buscarServicio(sub, nombre);
    if (encontrado !== null) {
      return encontrado; 
    }
  }
  return null;
}
// rutaDeServicio(categoria, nombre) 
function rutaDeServicio(categoria, nombre) {
  for (const servicio of categoria.servicios) {
    if (servicio.nombre === nombre) {
      return `${categoria.nombre} › ${servicio.nombre}`;
    }
  }
  for (const sub of categoria.subcategorias) {
    const camino = rutaDeServicio(sub, nombre);
    if (camino !== null) {
      return `${categoria.nombre} › ${camino}`; // antepone su nombre
    }
  }
  return null;
}


// sumaPrecios(categoria) -> suma SIN descuento de toda la rama
function sumaPrecios(categoria) {
  let total = 0;
  for (const servicio of categoria.servicios) {
    total += servicio.precio;
  }
  for (const sub of categoria.subcategorias) {
    total += sumaPrecios(sub);
  }
  return total;
}

// precioPaquete(categoria)
const DESCUENTO_PAQUETE = 10; // porcentaje

function precioPaquete(categoria) {
  const total = sumaPrecios(categoria);
  return (total * (100 - DESCUENTO_PAQUETE)) / 100;
}


// serviciosEnRango(categoria, minimo, maximo)
function serviciosEnRango(categoria, minimo, maximo) {
  let resultado = categoria.servicios.filter(
    (servicio) => servicio.precio >= minimo && servicio.precio <= maximo
  );
  for (const sub of categoria.subcategorias) {
    resultado = resultado.concat(serviciosEnRango(sub, minimo, maximo));
  }
  return resultado;
}

module.exports = {
  catalogo,
  contarServicios,
  listarCatalogo,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  sumaPrecios,
  precioPaquete,
  serviciosEnRango,
};