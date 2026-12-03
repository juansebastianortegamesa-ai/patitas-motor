// src/dominio/Recepcion.js
const Cola = require("../estructuras/Cola");

const TIPO_URGENCIA = "Urgencia";
const TIPO_GENERAL = "General";

class Recepcion {
  constructor() {
    this.urgencias = new Cola();
    this.generales = new Cola();
  }

  registrarLlegada(turno) {
    if (typeof turno !== "object" || turno === null || Array.isArray(turno)) {
      throw new TypeError("El turno debe ser un objeto con mascota y tipo");
    }

    if (turno.tipo === TIPO_URGENCIA) {
      this.urgencias.encolar(turno);
    } else if (turno.tipo === TIPO_GENERAL) {
      this.generales.encolar(turno);
    } else {
      throw new TypeError(
        `Tipo de turno inválido: "${turno.tipo}" (use "${TIPO_URGENCIA}" o "${TIPO_GENERAL}")`
      );
    }
  }

  llamarSiguiente() {
    if (!this.urgencias.estaVacia()) {
      return this.urgencias.desencolar();
    }
    if (!this.generales.estaVacia()) {
      return this.generales.desencolar();
    }
    
    // VALIDACIÓN DE SEGURIDAD (Instrucción 4)
    console.log(" Aviso del sistema: Se intentó llamar al siguiente paciente, pero la sala está vacía.");
    return null; 
  }

  hayEspera() {
    return !this.urgencias.estaVacia() || !this.generales.estaVacia();
  }
}

module.exports = Recepcion;