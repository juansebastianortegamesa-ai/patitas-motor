// MINI RETO 6, paso 1:
const Cola = require("./Cola");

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
      this.generales.encolar(turno);P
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
    return this.generales.desencolar();
  }

  hayEspera() {
    return !this.urgencias.estaVacia() || !this.generales.estaVacia();
  }
}

module.exports = Recepcion;