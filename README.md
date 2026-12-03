# Patitas Motor v1.0

Motor de software de la clínica veterinaria **Patitas**, escrito en JavaScript (Node.js) **sin dependencias externas**. Cada pieza está construida a mano para estudiar estructuras de datos: nodos, listas enlazadas, colas, pilas y recursión.

## Qué hace el motor

| Capacidad | Problema de la clínica que resuelve |
|---|---|
| Historiales clínicos | Guardar las atenciones de cada mascota en orden cronológico, corregirlas y calcular costos |
| Recepción con prioridad | Atender primero las urgencias y, dentro de cada tipo, por orden de llegada |
| Editor con deshacer y rehacer | Corregir los errores de la recepcionista sin romper el historial |
| Catálogo de servicios | Mostrar la jerarquía de servicios, buscar uno con su ruta y calcular el precio de un paquete |

## Requisitos

- **Node.js 18 o superior.** Se probó con Node v22.23.5.
- No hay que instalar paquetes: no usa librerías externas.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
git clone <URL-del-repositorio> patitas-motor
cd patitas-motor

node demo.js            # demostración con las cinco secciones
node pruebas/todo.js    # pruebas finales: muestra OK o FALLA por cada una
```

Si tienes `npm`, los mismos comandos están como scripts: `npm run demo` y `npm test`.

### Qué muestra `node demo.js`

1. **Catálogo de servicios**, con su jerarquía, el total de servicios y la profundidad.
2. **Simulación de la mañana** del sábado con urgencias primero (tiempos de espera y promedios).
3. **Corrección con deshacer y rehacer**, mostrando el historial y el tamaño de las dos pilas en cada paso.
4. **Historiales finales** de Lola, Toby y Mía, con costo total y vacunación registrada.
5. **Búsqueda de un servicio** con su ruta, el precio de un paquete y los servicios en un rango de precios.

### Pruebas

| Comando | Qué hace |
|---|---|
| `node pruebas/todo.js` | Pruebas finales: al menos un caso normal y uno borde por estructura. Termina con código 1 si algo falla |
| `npm run test:retos` | Ejecuta las pruebas detalladas de los MiniRetos 1 a 11, una por una |
| `npm run medir:cola` | Mide 100.000 turnos en `Cola` frente a un arreglo con `push` y `shift` (puede tardar unos 8 segundos) |
| `npm run medir:recursion` | Prueba de 100.000 atenciones con recursión: provoca `RangeError` a propósito y mide tiempos |

## Organización del código

```text
patitas-motor/
├── demo.js                      Demostración final (node demo.js)
├── package.json
├── Bitacora.md                  Bitácora de los 12 MiniRetos
├── src/
│   ├── estructuras/             Estructuras genéricas, sin nada de veterinaria
│   │   ├── Nodo.js
│   │   ├── ListaEnlazada.js
│   │   ├── Cola.js
│   │   └── Pila.js
│   └── dominio/                 Lógica de la clínica, construida sobre las estructuras
│       ├── RegistroClinico.js
│       ├── Recepcion.js
│       ├── Editor.js
│       ├── catalogo.js
│       ├── simulacion.js
│       └── reporte.js
└── pruebas/
    ├── todo.js                  Pruebas finales (OK / FALLA)
    └── ...                      Pruebas detalladas de cada MiniReto
```

Regla de dependencias: `dominio/` usa `estructuras/`, y `estructuras/` no usa nada de `dominio/`. Dentro de `estructuras/`, `ListaEnlazada`, `Cola` y `Pila` usan `Nodo`.

## Estructuras implementadas y su uso en Patitas

### `Nodo` (`src/estructuras/Nodo.js`)
Guarda un `dato` y una referencia `siguiente`. Es la pieza con la que se construyen la lista, la cola y la pila.

### `ListaEnlazada` (`src/estructuras/ListaEnlazada.js`)
Lista simplemente enlazada con `cabeza`, `cola` y `tamano`.
**Uso en Patitas:** es el **historial clínico de cada mascota**. Las atenciones se agregan al final (orden cronológico), se buscan con una condición (`buscar`), se corrigen (`insertarDespuesDe`, `eliminar`) y se recorren para sumar costos. También tiene versiones recursivas (`tamanioRecursivo`, `costoTotalRecursivo`, `buscarRecursivo`, `imprimirAlReves`).

### `Cola` (`src/estructuras/Cola.js`)
Estructura FIFO (primero en entrar, primero en salir) con `frente`, `final` y `cantidad`.
**Uso en Patitas:** la **fila de espera**. `Recepcion` usa dos colas, una de urgencias y otra de generales.

### `Pila` (`src/estructuras/Pila.js`)
Estructura LIFO (último en entrar, primero en salir) con `tope` y `cantidad`.
**Uso en Patitas:** el `Editor` usa dos pilas, una de acciones por **deshacer** y otra de acciones por **rehacer**.

### Módulos de dominio

| Módulo | Qué es | Estructuras que usa |
|---|---|---|
| `RegistroClinico` | Un `Map` de mascota a su historial | `Map` + `ListaEnlazada` |
| `Recepcion` | Prioridad de urgencias sobre generales | 2 × `Cola` |
| `Editor` | Registro con acciones reversibles | `RegistroClinico` + 2 × `Pila` |
| `simulacion` | Simula la mañana: llegadas, turnos, esperas y promedios | `Recepcion` + `Editor` |
| `catalogo` | Categorías anidadas con funciones recursivas | Objetos anidados + recursión |

## Complejidad de cada estructura y operación

**n** es el número de elementos de la estructura. En el catálogo, **n** es el total de categorías y servicios, y **h** la profundidad (niveles de categorías anidadas).

### `Nodo`

| Operación | Tiempo |
|---|---|
| Crear un nodo | O(1) |

### `ListaEnlazada`

| Operación | Tiempo | Notas |
|---|---|---|
| `agregarAlFinal` | O(1) | Usa `cola` |
| `agregarAlInicio` | O(1) | Usa `cabeza` |
| `estaVacia`, `obtenerTamano` | O(1) | Usan el contador `tamano` |
| `recorrer`, `aArreglo` | O(n) | `aArreglo` también usa O(n) de memoria |
| `buscar` | O(n) | O(1) si el dato está en la cabeza |
| `insertarDespuesDe` | O(n) | Encontrar el nodo cuesta O(n); enlazar es O(1) |
| `eliminar` | O(n) | O(1) si es la cabeza. Eliminar la cola exige encontrar al penúltimo |
| `tamanioRecursivo`, `costoTotalRecursivo`, `buscarRecursivo`, `imprimirAlReves` | O(n) | Además O(n) de **pila de llamadas**: con 100.000 nodos lanzan `RangeError` |
| `imprimirAlRevesIterativo` | O(n) | Usa O(n) de memoria en el heap y sí funciona con 100.000 |

### `Cola`

| Operación | Tiempo |
|---|---|
| `encolar`, `desencolar`, `verFrente`, `estaVacia`, `tamano` | O(1) |

### `Pila`

| Operación | Tiempo |
|---|---|
| `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamano`, `vaciar` | O(1) |

### Módulos de dominio

| Módulo y operación | Tiempo | Notas |
|---|---|---|
| `RegistroClinico.registrarAtencion` | O(1) | `Map` (promedio) + `agregarAlFinal` |
| `RegistroClinico.obtenerHistorial` | O(1) | Búsqueda por clave en el `Map` (promedio) |
| `Recepcion.registrarLlegada`, `llamarSiguiente`, `hayEspera` | O(1) | Operaciones de `Cola` |
| `Editor.agregar` | O(1) | `registrarAtencion` + `apilar` + `vaciar` |
| `Editor.eliminar` | O(n) | Recorre el historial para encontrar la atención |
| `Editor.deshacer` de un `agregar` | O(n) | Recorre el historial completo para quitar la última coincidencia |
| `Editor.deshacer` de un `eliminar` | O(1) si era la primera atención; si no, O(posición) | Reinserta en su posición original |
| `Editor.rehacer` de un `agregar` | O(1) | Agrega al final |
| `Editor.rehacer` de un `eliminar` | O(posición) | Vuelve a quitarla de su posición |
| `simular` con m llegadas | O(m log m) | El orden por hora de llegada domina; cada atención cuesta O(1) más lo que cueste el `Editor.agregar` |

### Catálogo (recursión)

| Función | Tiempo | Espacio extra |
|---|---|---|
| `contarServicios`, `listarCatalogo`, `profundidad` | O(n) | O(h) de pila de llamadas |
| `buscarServicio`, `rutaDeServicio` | O(n) en el peor caso (servicio inexistente) | O(h) |
| `sumaPrecios`, `precioPaquete` | O(n) | O(h) |
| `serviciosEnRango` | O(n + k·h), con k coincidencias | O(h) + O(k) del resultado (`concat` copia los resultados parciales) |

### Comparación con un arreglo (`Array`)

| Operación | `ListaEnlazada` / `Cola` / `Pila` | Arreglo |
|---|---|---|
| Agregar al final | O(1) | O(1) amortizado |
| Agregar o quitar al inicio | O(1) | O(n) (`unshift`, `shift`) |
| Acceder a la posición *k* | O(n) | O(1) |
| Buscar | O(n) | O(n) |

En la medición con 100.000 turnos, `Array.shift` tardó unos 7,7 segundos y `Cola.desencolar` unos 2,2 milisegundos (detalle en la bitácora, MiniReto 5).

## Límites conocidos

- **Recursión sobre la lista:** las operaciones recursivas de `ListaEnlazada` se agotan con listas muy largas (unos 9.400 a 13.900 nodos en la máquina donde se midió). Para listas largas se usan las versiones con ciclo.
- **Nombres exactos:** `buscarServicio` y `rutaDeServicio` distinguen mayúsculas y tildes.
- **Editor:** solo se pueden deshacer las acciones hechas a través del `Editor`. Si otro código modifica `editor.registro` directamente, las pilas dejan de coincidir con el historial.
- **Una cola y una pila no validan el tipo del dato:** cualquier valor se puede guardar, incluido `null`, pero `desencolar` y `desapilar` devuelven `null` para "vacía", así que guardar `null` es ambiguo.

## Bitácora

`Bitacora.md` contiene el proceso completo de los 12 MiniRetos: diagramas, trazas a mano, mediciones, errores encontrados y el cierre con la estructura elegida para cada problema.
