// src/editor.js
const RegistroClinico = require("./RegistroClinico");
const Pila = require("./Pila");
const Nodo = require("./Nodo"); // <-- NUEVO
const ListaEnlazada = require("./ListaEnlazada"); // <-- NUEVO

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
    let indice = 0; // <-- NUEVO: Llevamos la posición
    
    while (actual !== null && !condicion(actual.dato)) {
      anterior = actual;
      actual = actual.siguiente;
      indice++; // <-- Aumentamos el índice al avanzar
    }

    if (actual === null) return null; 

    const atencionEliminada = actual.dato;
    historial.eliminar(condicion);
    
    // Guardamos el índice en la pila
    this.pilaDeshacer.apilar({ 
      tipo: "eliminar", 
      mascota, 
      atencion: atencionEliminada, 
      indice: indice // <-- CAMBIADO: Guardamos el número, no el dato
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
        // Si el historial se borró (porque se eliminó el único nodo), lo creamos
        this.registro.historiales.set(accion.mascota, new ListaEnlazada());
        historial = this.registro.obtenerHistorial(accion.mascota);
      }
      
      // Reinsertamos usando la POSICIÓN EXACTA (índice)
      if (accion.indice === 0) {
        historial.agregarAlInicio(accion.atencion);
      } else {
        let actual = historial.cabeza;
        let i = 0;
        // Caminamos hasta el nodo que estaba justo ANTES de donde se eliminó
        while (actual !== null && i < accion.indice - 1) {
          actual = actual.siguiente;
          i++;
        }
        
        if (actual !== null) {
          // Hacemos el "puente" manualmente insertando el nuevo nodo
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
        // Eliminamos usando la POSICIÓN EXACTA (índice)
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