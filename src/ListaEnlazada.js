const Nodo = require('./Nodo');

class ListaEnlazada {
  constructor() {
    this.cabeza = null; 
    this.cola = null;   
    this.tamano = 0;    
  }

  // O(1) agregarALfinal.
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

  // O(1): agregarALincio//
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
    if (typeof callback !== 'function') {
      throw new TypeError('recorrer necesita una función como parámetro');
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
}

module.exports; {

ListaEnlazada;

}