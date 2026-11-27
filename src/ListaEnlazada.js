const Nodo = require('./nodo');

class ListaEnlazada{
  constructor() {
    this.cabeza = null; 
    this.cola = null;   
    this.tamano = 0;    
  }

  // mini reto2 
  //paso3//

  // O(1) agregarALfinal // agrega un nodo sin recorrer la lista.//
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

  // O(1): agregarALincio// agrega un nodo al inicio //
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



  // PASO 4//
  // recorrer callback  //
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



  //aArreglo//
  // O(n): reutiliza recorrer para llenar un arreglo//
  aArreglo() {
    const resultado = [];
    this.recorrer((dato) => {        
      resultado.push(dato);         
    });
    return resultado;
  }


  //paso 5 //
  // O(1)
  estaVacia() {
    return this.tamano === 0;
  }

  // O(1)
  obtenerTamano() {
    return this.tamano;
  }
}



module.exports = ListaEnlazada;



  











