# Bitácora de Desarrollo - Proyecto Patitas Motor

Semana 2, día 1.

---

## MiniReto 1: lista enlazada de atenciones clínicas de Lola

### 1. Diagrama de nodos y flechas

Representación gráfica de la lista enlazada simple creada para el historial de Lola:

```text
 [cabeza]
    |
    v
+-------------------+       +-------------------+       +-------------------+
| Nodo 1            |       | Nodo 2            |       | Nodo 3            |
| Fecha: 02/02      |       | Fecha: 15/03      |       | Fecha: 20/05      |
| Vacunación        | ----> | Control de peso   | ----> | Limpieza dental   | ----> null
| Dra. Ríos         |       | Dr. Gómez         |       | Dra. Ríos         |
| Costo: $85.000    |       | Costo: $40.000    |       | Costo: $150.000   |
+-------------------+       +-------------------+       +-------------------+
```

### 2. Enlace perdido a propósito (paso 6)

En el script asigné `null` al siguiente del primer nodo:

```javascript
cabeza.siguiente = null;
```

**¿Qué ocurre con el recorrido?**
El recorrido se detiene después del primer nodo. La consola solo imprime:

```text
02/02 - Vacunación
```

El programa no puede leer "Control de peso" ni "Limpieza dental". El costo total también cambiaría: pasaría de $275.000 a $85.000.

**¿Por qué ocurre?**

1. **Ruptura de la cadena.** En una lista enlazada, cada nodo guarda una referencia al siguiente. Al hacer `cabeza.siguiente = null`, el primer nodo ya no apunta al segundo, sino a "nada".
2. **El avance del ciclo.** El recorrido avanza con `actual = actual.siguiente`. En la primera vuelta, `actual` es la cabeza: imprime sus datos y avanza. Como su `siguiente` ahora es `null`, `actual` pasa a valer `null`.
3. **La condición de parada.** El ciclo es `while (actual !== null)`. En la segunda vuelta la condición es `null !== null`, que es falsa, así que el ciclo termina.
4. **Nodos inalcanzables.** Los nodos 2 y 3 dejan de ser alcanzables desde la cabeza, porque el único camino hacia ellos eran los enlaces. En mi script siguen existiendo porque las constantes `nodo2` y `nodo3` aún los referencian. Si solo la cadena los referenciara, el recolector de basura (*garbage collector*) de JavaScript podría liberarlos de la memoria.

---

## MiniReto 2: `ListaEnlazada` con `cabeza`, `cola` y `tamano`

### 1. Dibujos previos: qué referencias cambian

**Por qué existe `cola`:** sin ella, agregar al final obliga a recorrer toda la lista hasta el último nodo, lo que cuesta O(n). Guardando una referencia al último nodo se llega a él directamente, y la operación pasa a O(1).

**Dibujo 1. `agregarAlFinal` en lista vacía (se agrega A)**

```text
ANTES                      DESPUÉS
cabeza → null              cabeza ──┐
cola   → null                       ▼
tamano = 0                        [A | null]
                                    ▲
                           cola ────┘
                           tamano = 1
```

Cambian: `cabeza`, `cola` y `tamano`. Los dos primeros apuntan al **mismo** nodo.

**Dibujo 2. `agregarAlFinal` en lista con varios nodos (se agrega D)**

```text
ANTES
cabeza → [A|•] → [B|•] → [C|null]
                           ▲
                  cola ────┘
                  tamano = 3

DESPUÉS
cabeza → [A|•] → [B|•] → [C|•] → [D|null]
                                    ▲
                           cola ────┘
                           tamano = 4
```

Cambian: `C.siguiente` (se alcanza con `cola.siguiente`), `cola` y `tamano`. `cabeza` **no** cambia.

**Dibujo 3. `agregarAlInicio` en lista vacía (se agrega A)**

```text
ANTES                      DESPUÉS
cabeza → null              cabeza ──┐
cola   → null                       ▼
tamano = 0                        [A | null]
                                    ▲
                           cola ────┘
                           tamano = 1
```

Cambian: `cabeza`, `cola` y `tamano`. Es el mismo resultado que en el dibujo 1: un solo nodo que es a la vez primero y último.

**Dibujo 4. `agregarAlInicio` en lista con varios nodos (se agrega D)**

```text
ANTES
cabeza → [A|•] → [B|•] → [C|null]
                           ▲
                  cola ────┘
                  tamano = 3

DESPUÉS
cabeza → [D|•] → [A|•] → [B|•] → [C|null]
                                   ▲
                          cola ────┘
                          tamano = 4
```

Cambian: `D.siguiente` (apunta a la antigua cabeza), `cabeza` y `tamano`. `cola` **no** cambia.

**Resumen de qué cambia en cada operación**

| Operación | Estado de la lista | `cabeza` | `cola` | Enlace nuevo | `tamano` |
|---|---|---|---|---|---|
| `agregarAlFinal` | vacía | cambia | cambia | ninguno | +1 |
| `agregarAlFinal` | con nodos | no cambia | cambia | `cola.siguiente = nuevo` | +1 |
| `agregarAlInicio` | vacía | cambia | cambia | ninguno | +1 |
| `agregarAlInicio` | con nodos | cambia | no cambia | `nuevo.siguiente = cabeza` | +1 |

**Orden de las asignaciones en `agregarAlInicio`:** primero `nuevo.siguiente = this.cabeza` y después `this.cabeza = nuevo`. Si se invirtiera el orden, se perdería la referencia a la antigua cabeza y toda la lista quedaría inalcanzable.

### 2. Análisis de complejidad

| Método | Tiempo | Justificación |
|---|---|---|
| `agregarAlFinal` | O(1) | Llega al último nodo directamente con `cola`. Hace un número fijo de asignaciones (crear el nodo, enlazar, mover `cola`, sumar a `tamano`), sin importar cuántos nodos haya. No contiene ciclos |
| `agregarAlInicio` | O(1) | Usa `cabeza`, que ya está a la mano. También un número fijo de asignaciones y ningún ciclo |
| `recorrer(callback)` | O(n) | Visita cada uno de los n nodos exactamente una vez, ejecutando el callback en cada uno |
| `aArreglo` | O(n) tiempo y O(n) espacio | Llama a `recorrer` (n pasos) y construye un arreglo nuevo con n elementos |
| `estaVacia` | O(1) | Solo compara `tamano` con 0 |
| `obtenerTamano` | O(1) | Devuelve el contador sin contar nodos. Es O(1) porque `tamano` se mantiene actualizado en cada inserción; sin el contador habría que recorrer la lista y sería O(n) |

### 3. Resultados de las pruebas

Ejecución de `node lista.js` (carpeta `pruebas`):

```text
OK  Lista vacía: cabeza=null, cola=null, tamano=0
OK  Caso 1: agregarAlFinal en lista vacía -> [A] tamano=1
OK  Caso 2: agregarAlInicio en lista vacía -> [A] tamano=1
OK  Caso 3: agregarAlFinal con un nodo -> [A, B] tamano=2
OK  Caso 4: agregarAlInicio con un nodo -> [B, A] tamano=2
OK  Caso 5: agregarAlFinal con varios nodos -> [A, B, C, D] tamano=4
OK  Caso 6: agregarAlInicio con varios nodos -> [D, A, B, C] tamano=4
OK  recorrer rechaza algo que no sea función
```

Después de cada operación, la prueba verifica estos puntos:

- `aArreglo()` devuelve los datos en el orden esperado.
- `tamano` coincide con el valor esperado **y** con la cantidad real de nodos, contados recorriendo la cadena con `recorrer`.
- `cabeza` apunta al primer dato y `cola` al último.
- `cola.siguiente` es `null`.
- Cuando hay un solo nodo, `cabeza` y `cola` son **el mismo objeto** (se compara con `strictEqual`, que compara referencias).

| Caso | Operación | Lista resultante | `cabeza` | `cola` | `tamano` |
|---|---|---|---|---|---|
| 1 | `agregarAlFinal('A')` en lista vacía | `[A]` | A | A | 1 |
| 2 | `agregarAlInicio('A')` en lista vacía | `[A]` | A | A | 1 |
| 3 | `agregarAlFinal('B')` con un nodo | `[A, B]` | A | B | 2 |
| 4 | `agregarAlInicio('B')` con un nodo | `[B, A]` | B | A | 2 |
| 5 | `agregarAlFinal('D')` con varios nodos | `[A, B, C, D]` | A | D | 4 |
| 6 | `agregarAlInicio('D')` con varios nodos | `[D, A, B, C]` | D | C | 4 |

### 4. Errores encontrados y cómo se resolvieron

**`TypeError: ListaEnlazada is not a constructor`** al ejecutar `pruebas/lista.js`.

- **Causa:** faltaba la línea `module.exports = ListaEnlazada;` al final de `src/ListaEnlazada.js`. Sin ella, `require` devuelve un objeto vacío `{}` en lugar de la clase, y `new` solo funciona con clases.
- **Solución:** agregar `module.exports = ListaEnlazada;` al final del archivo.
- **Lección:** lo que un archivo asigna a `module.exports` es exactamente lo que recibe `require` en otro archivo.

### 5. Conexión con el siguiente reto

En el MiniReto 3 se agregarán las operaciones para corregir un historial: buscar, insertar en medio y eliminar. Esas operaciones deberán mantener sincronizados `cabeza`, `cola` y `tamano`, como se dibujó arriba.
