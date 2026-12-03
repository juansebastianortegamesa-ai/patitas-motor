//MINI RETO 4 DIA 1//
//PASO 1//
const ListaEnlazada = require("../estructuras/ListaEnlazada");

class RegistroClinico {
  constructor() {
    this.historiales = new Map();
  }

  // paso 2: registrarAtencion//
  registrarAtencion(mascota, atencion) {
    if (typeof mascota !== "string" || mascota.trim() === "") {
      throw new TypeError("El nombre de la mascota debe ser un texto no vacío");
    }

     if (typeof atencion !== "object" || atencion === null || Array.isArray(atencion)) {
        throw new TypeError("La atención debe ser un objeto (no un arreglo) con los datos de la consulta");
    }

    
    if (!this.historiales.has(mascota)) {
  
      this.historiales.set(mascota, new ListaEnlazada());
    }

   
    const historialMascota = this.historiales.get(mascota);

  
    historialMascota.agregarAlFinal(atencion);
  }

 
  obtenerHistorial(mascota) {

    return this.historiales.get(mascota) || null;
  }
}


module.exports = RegistroClinico;

