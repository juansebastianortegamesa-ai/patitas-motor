// MiniReto 1 de la semana 2 del dia 2 .
const Nodo = require("./Nodo");
class Cola {
 constructor() {
  this.frente = null;
  this.final = null;      // ← la línea que faltaba
  this.cantidad = 0;
}
  // ---------------------------------------------------------------
  encolar(dato) {
    const nuevo = new Nodo(dato);
    if (this.final === null) {
      this.frente = nuevo;
      this.final = nuevo;
    } else { 
      this.final.siguiente = nuevo;
      this.final = nuevo;
    }
    this.cantidad++;
  }

  desencolar() {
    if (this.frente === null) {
      return null;
    }   
    const saliente = this.frente;   
    this.frente = saliente.siguiente;
    if (this.frente === null) {
      this.final = null;
    }
    saliente.siguiente = null;

  
    this.cantidad--;
    return saliente.dato;
  }
  verFrente() {
    return this.frente === null ? null : this.frente.dato;
  }
  estaVacia() {
    return this.cantidad === 0;
  }
  tamano() {
    return this.cantidad;
  }
}

module.exports = Cola;