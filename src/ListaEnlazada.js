const Nodo = require("./Nodo");

class ListaEnlazada {
  constructor() {
    this.cabeza = null;
    this.cola = null;
    this.tamano = 0;
  }

  // O(1) agregarAlfinal.
  agregarAlFinal(dato) {
    const nuevo = new Nodo(dato);
    if (this.cabeza === null) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      this.cola.siguiente = nuevo;
      this.cola = nuevo;
    }
    this.tamano++;
  }

  // O(1): agregarAlincio//
  agregarAlInicio(dato) {
    const nuevo = new Nodo(dato);
    if (this.cabeza === null) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      nuevo.siguiente = this.cabeza;
      this.cabeza = nuevo;
    }
    this.tamano++;
  }

  // O(n): visita cada nodo y le pasa su dato a la función "callback"
  recorrer(callback) {
    if (typeof callback !== "function") {
      throw new TypeError("recorrer necesita una función como parámetro");
    }
    let actual = this.cabeza;
    while (actual !== null) {
      callback(actual.dato);
      actual = actual.siguiente;
    }
  }

  // O(n): reutiliza recorrer para llenar un arreglo
  aArreglo() {
    const resultado = [];
    this.recorrer((dato) => {
      resultado.push(dato);
    });
    return resultado;
  }

  // O(1)
  estaVacia() {
    return this.tamano === 0;
  }

  // O(1)
  obtenerTamano() {
    return this.tamano;
  }

  //MiniReto 3 paso
  // _validarCondicion: comprueba que "condicion" sea una función.
  _validarCondicion(condicion) {
    if (typeof condicion !== "function") {
      throw new TypeError("la condición debe ser una función");
    }
  }

  // O(n):
  // buscar//
  // este sirve pa devolver el primer DATO que cumple la condición, o null si no cumple ninguna//
  buscar(condicion) {
    this._validarCondicion(condicion);
    let actual = this.cabeza;
    while (actual !== null) {
      if (condicion(actual.dato)) {
        return actual.dato;
      }
      actual = actual.siguiente;
    }
    return null;
  }

  // O(n): insertardespuesde //
  //inserta "dato" justo después del primer nodo que cumpla la condición, Devuelve true si insertó, false si no encontró ningún nodo
  insertarDespuesDe(condicion, dato) {
    this._validarCondicion(condicion);
    let actual = this.cabeza;

    while (actual !== null && !condicion(actual.dato)) {
      actual = actual.siguiente;
    }
    if (actual === null) {
      return false;
    }

    const nuevo = new Nodo(dato);
    nuevo.siguiente = actual.siguiente;
    actual.siguiente = nuevo;
    if (actual === this.cola) {
      this.cola = nuevo;
    }
    this.tamano++;
    return true;
  }

  // O(n): eliminar//
  //  este sirve pa  eliminar el primer nodo que cumpla la condición y devuelve su dato.
  // Devuelve null si no existe (o si la lista está vacía).

  eliminar(condicion) {
    this._validarCondicion(condicion);
    let anterior = null;
    let actual = this.cabeza;
    while (actual !== null && !condicion(actual.dato)) {
      anterior = actual;
      actual = actual.siguiente;
    }
    if (actual === null) {
      return null;
    }
    if (anterior === null) {
      this.cabeza = actual.siguiente;
    } else {
      anterior.siguiente = actual.siguiente;
    }
    if (actual === this.cola) {
      this.cola = anterior;
    }
    this.tamano--;
    return actual.dato;
  }
}

module.exports = ListaEnlazada;
