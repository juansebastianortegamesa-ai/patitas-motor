// src/dominio/Editor.js
const RegistroClinico = require("./RegistroClinico");
const Pila = require("../estructuras/Pila");
const Nodo = require("../estructuras/Nodo"); 
const ListaEnlazada = require("../estructuras/ListaEnlazada"); 

class Editor {
  constructor() {
    this.registro = new RegistroClinico();
    this.pilaDeshacer = new Pila();
    this.pilaRehacer = new Pila();
  }

  agregar(mascota, atencion) {
    if (typeof mascota !== "string" || mascota.trim() === "") throw new TypeError("Mascota inválida");
    if (typeof atencion !== "object" || atencion === null || Array.isArray(atencion)) throw new TypeError("Atención inválida");

    this.registro.registrarAtencion(mascota, atencion);
    this.pilaDeshacer.apilar({ tipo: "agregar", mascota, atencion });
    this.pilaRehacer.vaciar();
    return true;
  }

  eliminar(mascota, condicion) {
    if (typeof condicion !== "function") throw new TypeError("Condición inválida");

    const historial = this.registro.obtenerHistorial(mascota);
    if (!historial) return null;

    let actual = historial.cabeza;
    let anterior = null;
    let indice = 0; 
    
    while (actual !== null && !condicion(actual.dato)) {
      anterior = actual;
      actual = actual.siguiente;
      indice++; 
    }

    if (actual === null) return null; 

    const atencionEliminada = actual.dato;
    historial.eliminar(condicion);
    
    // Guardamos el índice en la pila
    this.pilaDeshacer.apilar({ 
      tipo: "eliminar", 
      mascota, 
      atencion: atencionEliminada, 
      indice: indice 
    });
    
    this.pilaRehacer.vaciar();
    return atencionEliminada;
  }

  deshacer() {
    if (this.pilaDeshacer.estaVacia()) return false;

    const accion = this.pilaDeshacer.desapilar();

    if (accion.tipo === "agregar") {
      const historial = this.registro.obtenerHistorial(accion.mascota);
      if (historial) {
        let actual = historial.cabeza;
        let ultimoNodo = null;
        let prev = null;
        let ultimoPrev = null;

        while (actual) {
          if (actual.dato === accion.atencion) {
            ultimoNodo = actual;
            ultimoPrev = prev;
          }
          prev = actual;
          actual = actual.siguiente;
        }

        if (ultimoNodo) {
          if (ultimoPrev) ultimoPrev.siguiente = ultimoNodo.siguiente;
          else historial.cabeza = ultimoNodo.siguiente;
          if (ultimoNodo === historial.cola) historial.cola = ultimoPrev;
          historial.tamano--;
        }
        
        if (historial.tamano === 0) {
          this.registro.historiales.delete(accion.mascota);
        }
      }
    } else if (accion.tipo === "eliminar") {
      let historial = this.registro.obtenerHistorial(accion.mascota);
      if (!historial) {
       
        this.registro.historiales.set(accion.mascota, new ListaEnlazada());
        historial = this.registro.obtenerHistorial(accion.mascota);
      }
      
 
      if (accion.indice === 0) {
        historial.agregarAlInicio(accion.atencion);
      } else {
        let actual = historial.cabeza;
        let i = 0;
        
        while (actual !== null && i < accion.indice - 1) {
          actual = actual.siguiente;
          i++;
        }
        
        if (actual !== null) {
         
          const nuevo = new Nodo(accion.atencion);
          nuevo.siguiente = actual.siguiente;
          actual.siguiente = nuevo;
          
          if (actual === historial.cola) {
            historial.cola = nuevo;
          }
          historial.tamano++;
        } else {
          historial.agregarAlFinal(accion.atencion);
        }
      }
    }

    this.pilaRehacer.apilar(accion);
    return true;
  }

  rehacer() {
    if (this.pilaRehacer.estaVacia()) return false;

    const accion = this.pilaRehacer.desapilar();

    if (accion.tipo === "agregar") {
      this.registro.registrarAtencion(accion.mascota, accion.atencion);
    } else if (accion.tipo === "eliminar") {
      const historial = this.registro.obtenerHistorial(accion.mascota);
      
      if (historial) {
        
        let actual = historial.cabeza;
        let anterior = null;
        let i = 0;
        
        while (actual !== null && i < accion.indice) {
          anterior = actual;
          actual = actual.siguiente;
          i++;
        }
        
        if (actual !== null) {
          if (anterior) anterior.siguiente = actual.siguiente;
          else historial.cabeza = actual.siguiente;
          
          if (actual === historial.cola) historial.cola = anterior;
          historial.tamano--;
        }
      }
      
      if (historial && historial.tamano === 0) {
        this.registro.historiales.delete(accion.mascota);
      }
    }

    this.pilaDeshacer.apilar(accion);
    return true;
  }
}

module.exports = Editor;