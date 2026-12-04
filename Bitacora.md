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

En el script asigné `null` al siguiente del primer nodo (en `pruebas/nodos.js` ese bloque está comentado con `/* ... */`; se descomenta para reproducirlo):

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

---

## MiniReto 3: corregir el historial sin romper la cadena

Operaciones nuevas en `ListaEnlazada`: `buscar(condicion)`, `insertarDespuesDe(condicion, dato)` y `eliminar(condicion)`. Las tres reciben una **función de condición** como parámetro (un callback): quien llama decide qué dato busca, y la lista decide cómo recorrerse.

Las tres recorren la lista con dos referencias:

- `actual`: el nodo que se está examinando.
- `anterior`: el nodo que va justo detrás de `actual`. Solo `eliminar` lo necesita, porque para sacar un nodo hay que cambiar el `siguiente` del que lo precede.

### 1. Dibujos previos de los tres casos de eliminación

Lista de partida en los tres casos: `A → B → C`, con `tamano = 3`.

**Dibujo 1. Eliminar la cabeza (se elimina A)**

```text
ANTES
cabeza → [A|•] → [B|•] → [C|null]
                           ▲
                  cola ────┘

DESPUÉS
         [A|•]  (ya no está en la cadena)
cabeza → [B|•] → [C|null]
                    ▲
           cola ────┘
           tamano = 2
```

Cambian: `cabeza` (pasa a `A.siguiente`) y `tamano`. `cola` **no** cambia.

**Dibujo 2. Eliminar un nodo intermedio (se elimina B)**

```text
ANTES
cabeza → [A|•] → [B|•] → [C|null]
                           ▲
                  cola ────┘

DESPUÉS
cabeza → [A|•] → [C|null]        [B|•]  (ya no está en la cadena)
                    ▲
           cola ────┘
           tamano = 2
```

Cambian: `A.siguiente` (pasa a apuntar a C, el que venía después de B) y `tamano`. `cabeza` y `cola` **no** cambian.

**Dibujo 3. Eliminar la cola (se elimina C)**

```text
ANTES
cabeza → [A|•] → [B|•] → [C|null]
                           ▲
                  cola ────┘

DESPUÉS
cabeza → [A|•] → [B|null]        [C|•]  (ya no está en la cadena)
                    ▲
           cola ────┘
           tamano = 2
```

Cambian: `B.siguiente` (pasa a ser `null`), `cola` (pasa a ser B) y `tamano`. `cabeza` **no** cambia. Para poder hacer esto hace falta conocer B, el nodo **anterior** a la cola.

**Caso borde. Eliminar el único nodo**

```text
ANTES                      DESPUÉS
cabeza ──┐                 cabeza → null
         ▼                 cola   → null
       [A | null]          tamano = 0
         ▲
cola ────┘
tamano = 1
```

Cambian: `cabeza`, `cola` y `tamano`. Si no se pone `cola` en `null`, la lista vacía quedaría con una `cola` apuntando a un nodo que ya no existe.

**Inserción. `insertarDespuesDe` el nodo B (se inserta X)**

```text
ANTES
cabeza → [A|•] → [B|•] → [C|null]

DESPUÉS
cabeza → [A|•] → [B|•] → [X|•] → [C|null]
```

Cambian: `X.siguiente` (apunta a C), `B.siguiente` (apunta a X) y `tamano`. El orden importa: primero `nuevo.siguiente = actual.siguiente` y después `actual.siguiente = nuevo`. Si se invierte, se pierde la referencia a C y todo lo que venía después queda inalcanzable. Si el nodo encontrado es la cola, además `cola` pasa a ser el nodo nuevo.

**Resumen de qué cambia**

| Operación | `cabeza` | `cola` | Enlace que cambia | `tamano` |
|---|---|---|---|---|
| Eliminar la cabeza | pasa a `cabeza.siguiente` | no cambia (salvo que fuera el único nodo) | ninguno | -1 |
| Eliminar un nodo intermedio | no cambia | no cambia | `anterior.siguiente = actual.siguiente` | -1 |
| Eliminar la cola | no cambia | pasa a `anterior` | `anterior.siguiente = null` | -1 |
| Eliminar el único nodo | pasa a `null` | pasa a `null` | ninguno | -1 |
| Eliminar algo que no existe | no cambia | no cambia | ninguno | no cambia |
| Insertar después de un nodo intermedio | no cambia | no cambia | `nuevo.siguiente = actual.siguiente` y `actual.siguiente = nuevo` | +1 |
| Insertar después de la cola | no cambia | pasa al nodo nuevo | `actual.siguiente = nuevo` | +1 |

### 2. Análisis de complejidad

| Método | Tiempo | Justificación |
|---|---|---|
| `buscar` | O(n) | En el peor caso (el dato no existe o está al final) recorre los n nodos. En el mejor caso, si está en la cabeza, es O(1) |
| `insertarDespuesDe` | O(n) | Encontrar el nodo cuesta O(n). La inserción en sí (dos enlaces, quizá `cola`, y `tamano`) es O(1) |
| `eliminar` | O(n) | Encontrar el nodo y su anterior cuesta O(n). Desenlazarlo es O(1). Si el nodo es la cabeza, el ciclo no avanza y es O(1) |

**¿Por qué eliminar la cola en una lista simplemente enlazada requiere recorrerla?**

Eliminar la cola exige dos cambios: poner `siguiente = null` en el **penúltimo** nodo y mover `cola` hacia él. Pero en una lista simplemente enlazada cada nodo solo conoce al que viene **después**; no existe ninguna referencia hacia atrás. La `cola` sabe que es el último, pero no sabe quién es su anterior. La única manera de encontrar al penúltimo es empezar en `cabeza` y avanzar hasta el nodo cuyo `siguiente` sea la cola, lo que cuesta O(n).

Esto contrasta con `agregarAlFinal`, que es O(1): para agregar solo hace falta conocer al **último** nodo (lo da `cola`), no al penúltimo.

### 3. Decisiones de diseño

- `buscar` devuelve el **primer dato** que cumple la condición (el dato, no el nodo), o `null` si ninguno la cumple.
- `eliminar` devuelve el dato eliminado, o `null` si no existe. Si la lista está vacía, también devuelve `null` y no modifica nada.
- `insertarDespuesDe` devuelve `true` si insertó y `false` si no encontró un nodo que cumpla la condición. El enunciado no dice qué hacer en ese caso; elegí devolver `false` y dejar la lista intacta.
- Si hay datos repetidos, `eliminar` y `insertarDespuesDe` actúan solo sobre el **primero** que cumpla la condición. Esto cubre el caso de una atención registrada dos veces.
- Las tres operaciones validan con `_validarCondicion` que la condición sea una función y, si no lo es, lanzan `TypeError` con un mensaje claro. Se valida al inicio para que el error salte siempre, incluso con la lista vacía, donde el ciclo nunca llegaría a llamar a la condición y el valor equivocado pasaría sin avisar.

### 4. Resultados de las pruebas

Ejecución de `node casos-bordes.js` (carpeta `pruebas`):

```text
OK  Caso 1: eliminar en lista vacía -> [] cabeza=null cola=null tamano=0
OK  Caso 2: eliminar el único nodo -> [] cabeza=null cola=null tamano=0
OK  Caso 3: eliminar la cabeza -> [B, C] cabeza=B cola=C tamano=2
OK  Caso 4: eliminar la cola -> [A, B] cabeza=A cola=B tamano=2
OK  Caso 5: eliminar algo que no existe -> [A, B, C] cabeza=A cola=C tamano=3
OK  Caso 6: insertar después de la cola -> [A, B, C, D] cabeza=A cola=D tamano=4
OK   1: eliminar un nodo intermedio -> [A, C] cabeza=A cola=C tamano=2
OK  Extra 2: insertar después de la cabeza (en medio) -> [A, X, B, C] cabeza=A cola=C tamano=4
OK  Extra 3: insertar entre dos nodos -> [A, B, X, C] cabeza=A cola=C tamano=4
OK  Extra 4: insertar donde no existe la condición -> [A, B] cabeza=A cola=B tamano=2
OK  Extra 5: insertar en lista vacía -> [] cabeza=null cola=null tamano=0
OK  Extra 6: con duplicados elimina solo el primero -> [B, A] cabeza=B cola=A tamano=2
OK  Extra 7: la lista sigue usable tras vaciarse -> [N] cabeza=N cola=N tamano=1
OK  Extra 8: buscar no modifica la lista -> [A, B, C] cabeza=A cola=C tamano=3
OK  Extra 9: buscar con objetos devuelve el primero que coincide
OK  buscar, insertarDespuesDe y eliminar rechazan una condición que no sea función
```

Los **seis casos borde** que pide la actividad (paso 4) son los Casos 1 a 6. La verificación de `cabeza`, `cola` y `tamano` después de cada prueba (paso 5) la hace la función `verificar`, y su resultado se ve en cada línea de arriba:

| Caso | Operación | Devuelve | Lista resultante | `cabeza` | `cola` | `tamano` |
|---|---|---|---|---|---|---|
| 1 | `eliminar` en lista vacía | `null` | `[]` | `null` | `null` | 0 |
| 2 | `eliminar` el único nodo (A) | `'A'` | `[]` | `null` | `null` | 0 |
| 3 | `eliminar` la cabeza (A) de `[A, B, C]` | `'A'` | `[B, C]` | B | C | 2 |
| 4 | `eliminar` la cola (C) de `[A, B, C]` | `'C'` | `[A, B]` | A | B | 2 |
| 5 | `eliminar` un dato que no existe | `null` | `[A, B, C]` | A | C | 3 |
| 6 | `insertarDespuesDe` la cola (C) el dato D | `true` | `[A, B, C, D]` | A | D | 4 |

Después de **cada** prueba, `verificar` comprueba:

- El orden de los datos con `aArreglo()`.
- Que `tamano` coincide con el esperado **y** con la cantidad real de nodos, contados recorriendo la cadena.
- Que `cola` es exactamente el último nodo real de la cadena (se encuentra recorriendo desde `cabeza`, sin usar `cola`).
- Que `cola.siguiente` es `null`.
- Que en una lista vacía `cabeza` y `cola` son `null`, y con un solo nodo son el mismo objeto.

**Las pruebas de los MiniRetos anteriores siguen pasando** (el MiniReto 3 modificó `ListaEnlazada.js`):

```text
PS D:\programacion\riwitrabajos\motor-patitas\pruebas> node lista.js
OK  Lista vacía: cabeza=null, cola=null, tamano=0
OK  Caso 1: agregarAlFinal en lista vacía -> [A] tamano=1
OK  Caso 2: agregarAlInicio en lista vacía -> [A] tamano=1
OK  Caso 3: agregarAlFinal con un nodo -> [A, B] tamano=2
OK  Caso 4: agregarAlInicio con un nodo -> [B, A] tamano=2
OK  Caso 5: agregarAlFinal con varios nodos -> [A, B, C, D] tamano=4
OK  Caso 6: agregarAlInicio con varios nodos -> [D, A, B, C] tamano=4
OK  recorrer rechaza algo que no sea función
```

```text
PS D:\programacion\riwitrabajos\motor-patitas\pruebas> node nodos.js
Historial de Lola:
02/02 - Vacunación (Dra. Ríos) - $85.000
15/03 - Control de peso (Dr. Gómez) - $40.000
20/05 - Limpieza dental (Dra. Ríos) - $150.000
Costo total: $275.000
Después de perder el enlace:
02/02 - Vacunación
```

### 5. Experimentos: ¿las pruebas detectan errores?

Para comprobar que las pruebas realmente sirven, rompí el código a propósito de dos maneras y ejecuté `node casos-bordes.js`.

**Experimento 1: quitar el método `eliminar` completo.**

```text
casos-bordes.js:59
assert.strictEqual(lista.eliminar(es('A')), null);
                         ^

TypeError: lista.eliminar is not a function
```

JavaScript busca `eliminar` dentro de `lista`; como la clase ya no lo define, el resultado es `undefined`, y `undefined` no se puede llamar con `()`. El error aparece en la línea 59, que es la primera vez que las pruebas usan `eliminar` (Caso 1).

**Experimento 2: en `eliminar`, cambiar `this.cola = anterior;` por `this.cola = actual;`.**

```text
OK  Caso 1: eliminar en lista vacía -> [] cabeza=null cola=null tamano=0
AssertionError [ERR_ASSERTION]: Caso 2: eliminar el único nodo: cola no es el último nodo real
+ actual - expected

+ Nodo {
+   dato: 'A',
+   siguiente: null
+ }
- null
    at verificar (casos-bordes.js:37:10)
```

**Cómo se lee:**

- El Caso 1 pasó porque con la lista vacía `eliminar` devuelve `null` antes de llegar a la línea modificada.
- El Caso 2 falló en la línea 37 de `verificar`, la comprobación de que `cola` es el último nodo real. "actual" es lo que la lista tiene guardado en `cola` (el nodo A) y "expected" es lo que debería haber (`null`, porque la lista quedó vacía).
- **Por qué es un error aunque el dato eliminado sí se devuelva bien:** al eliminar el único nodo, `cabeza` queda en `null` (correcto), pero con el cambio `cola` queda apuntando a `actual`, es decir, **al nodo que acaba de eliminarse**. Es una referencia "fantasma" a un nodo que ya no pertenece a la lista. El dato devuelto, `aArreglo()` y `tamano` se ven bien, y solo la comprobación sobre `cola` lo delata.
- **Qué consecuencia tendría si pasara desapercibido:** al eliminar la cola de `[A, B, C]` con este error, `cola` seguiría en C. Un `agregarAlFinal('D')` posterior colgaría D de un nodo que ya no está en la cadena: D quedaría inalcanzable y `tamano` no coincidiría con la cantidad real de nodos. Es exactamente lo que prohíbe el criterio de la actividad ("ninguna operación deja nodos inalcanzables ni `tamano` incorrecto").

**Qué debería pasar y por qué (análisis del Experimento 2)**

*Idea clave.* En `eliminar`, este bloque actualiza la `cola` solo cuando el nodo eliminado era el último:

```javascript
if (actual === this.cola) {
  this.cola = anterior;   // correcto: la nueva cola es el nodo que iba justo ANTES
}
```

`actual` es precisamente el nodo que se está sacando de la lista, así que la nueva cola no puede ser `actual`: tiene que ser `anterior`. Si no hay `anterior` (el nodo eliminado era el único), `anterior` vale `null` y la lista queda vacía, con `cabeza = null` y `cola = null`. Con el error (`this.cola = actual`), la cola queda apuntando al nodo que acaba de salir de la lista.

*Cuándo se ejecuta esa línea.* Solo si `actual === this.cola`, es decir, únicamente cuando se elimina el **último** nodo. En cualquier otro caso la condición es falsa y el error no se manifiesta. Por eso no todos los casos fallan:

| Caso | ¿Llega a la línea modificada? | Resultado con el error | Por qué |
|---|---|---|---|
| 1. Eliminar en lista vacía | No: devuelve `null` antes del ciclo de enlaces | Pasa | No se modifica nada |
| 2. Eliminar el único nodo | **Sí**: el único nodo es la cola | **Falla** | `cola` queda en A, debía ser `null` |
| 3. Eliminar la cabeza (A de `[A, B, C]`) | No: `actual` es A y la cola es C | Pasa | `actual !== cola` |
| 4. Eliminar la cola (C de `[A, B, C]`) | **Sí**: C es la cola | **Falla** | `cola` queda en C, debía ser B |
| 5. Eliminar algo que no existe | No: devuelve `null` al no encontrarlo | Pasa | No se modifica nada |
| 6. Insertar después de la cola | No: usa `insertarDespuesDe`, no `eliminar` | Pasa | La línea modificada no se ejecuta |

Al ejecutar `node casos-bordes.js` normalmente solo se ve el **primer** fallo (el Caso 2), porque un `AssertionError` detiene el script y el Caso 4 nunca llega a correr. Revisados por separado, los casos que fallan son el 2 y el 4, que son exactamente los dos en que se elimina el último nodo.

*Seguimiento del Caso 2 con el error* (lista `[A]`, se elimina A):

| Momento | `anterior` | `actual` | `cabeza` | `cola` | `tamano` |
|---|---|---|---|---|---|
| Antes de eliminar | (no existe) | (no existe) | A | A | 1 |
| Termina el ciclo de búsqueda (A cumple la condición) | `null` | A | A | A | 1 |
| `anterior === null`, entonces `cabeza = actual.siguiente` | `null` | A | `null` | A | 1 |
| `actual === cola`, entonces `cola = actual` (**error**) | `null` | A | `null` | **A** | 1 |
| `tamano--` y `return actual.dato` | `null` | A | `null` | **A** | 0 |

Resultado: `cabeza` es `null` pero `cola` apunta a A, un nodo que ya no pertenece a la lista. Lo correcto era `cola = anterior = null`. La comprobación de la línea 37 lo detecta: `cola` ("actual") es el nodo A, y el último nodo real encontrado recorriendo desde la cabeza ("expected") es `null`.

*Seguimiento del Caso 4 con el error* (lista `[A, B, C]`, se elimina C): el ciclo termina con `anterior = B` y `actual = C`. Como `anterior` no es `null`, se hace `B.siguiente = C.siguiente`, o sea `B.siguiente = null` (correcto). Luego `actual === cola`, y con el error `cola = actual` deja la cola en C, cuando debía quedar en B (`anterior`). El resultado es `[A, B]` con `tamano = 2`, pero `cola` apunta a C, que ya no está en la cadena.

*Por qué es un error aunque el dato eliminado sí se devuelva bien.* `eliminar` devuelve `actual.dato`, que es correcto en ambos casos. Además, `aArreglo()` y `tamano` coinciden con lo esperado, porque `aArreglo()` recorre desde `cabeza` (no usa `cola`) y `tamano--` sí se ejecutó. Las tres primeras comprobaciones de `verificar` pasan; solo la comprobación sobre `cola` descubre el problema. Si `verificar` revisara únicamente el contenido y el tamaño, este error pasaría sin ser detectado.

*Por qué conviene comprobar el estado justo después de cada operación.* El Extra 7 (`eliminar` el único nodo y luego `agregarAlFinal('N')`) pasa incluso con el error. Al agregar a una lista con `cabeza === null`, `agregarAlFinal` reasigna `cabeza` y `cola`, y eso tapa el estado incorrecto que dejó `eliminar`. Por eso el Caso 2, que verifica la lista inmediatamente después de eliminar, es el que lo detecta.

Después del experimento devolví el cambio a `this.cola = anterior;` y las 16 pruebas volvieron a pasar.

### 6. Errores encontrados

**Error 1. La función `verificar` de `lista.js` no soporta listas vacías** (detectado al preparar los casos borde, antes de que llegara a fallar en una prueba).

- **Dónde:** `pruebas/lista.js`, línea 32:
  ```javascript
  assert.strictEqual(lista.cabeza.dato, esperado[0], `${nombre}: cabeza incorrecta`);
  ```
- **Problema:** con una lista vacía, `cabeza` es `null`, y leer `.dato` de `null` lanza `TypeError: Cannot read properties of null (reading 'dato')`. En el MiniReto 2 no se notaba porque todos los casos terminaban con al menos un nodo. En el MiniReto 3 hay casos que terminan con la lista vacía (eliminar en lista vacía, eliminar el único nodo). Se comprobó ejecutando esa función con una lista vacía: falla con ese mismo error.
- **Solución:** en `casos-bordes.js`, `verificar` separa los dos casos con `if (esperado.length === 0)`. Si la lista debe estar vacía, comprueba que `cabeza` y `cola` sean `null`; solo lee `.dato` cuando hay nodos.
- **Lección:** toda función auxiliar de pruebas debe contemplar la lista vacía, y leer una propiedad de un valor que puede ser `null` obliga a comprobarlo antes.

**Error 2 (riesgo detectado y prevenido). Una condición que no es función pasa sin avisar cuando la lista está vacía.**

- **Problema:** sin validación, `buscar(42)` sobre una lista vacía devuelve `null` en lugar de fallar, porque el ciclo `while (actual !== null)` no se ejecuta y nunca se intenta llamar a `condicion(...)`. Con una lista que sí tiene datos, el mismo error sí aparece, pero como `TypeError: condicion is not a function` dentro del ciclo, lejos de la verdadera causa (quien llamó pasó un valor equivocado).
- **Solución:** el método `_validarCondicion` se llama en la primera línea de `buscar`, `insertarDespuesDe` y `eliminar`, de modo que el error salta siempre y con el mensaje `la condición debe ser una función`.
- **Lección:** validar los parámetros al inicio de un método hace que los errores aparezcan cerca de su causa y no dependan del estado de la lista.

**Errores provocados a propósito:** en la sección 5 se documentan dos errores generados deliberadamente para comprobar las pruebas: `TypeError: lista.eliminar is not a function` (al quitar el método) y `AssertionError ... cola no es el último nodo real` (al cambiar `anterior` por `actual`).


---

## MiniReto 4: Patitas v0.1, historiales completos
En el MiniReto 4 se integra `ListaEnlazada` dentro de una clase coordinadora (`RegistroClinico`) mediante **composición**, usando un `Map` para administrar los historiales de varias mascotas a la vez, generar reportes recorriendo cada lista y comparar el rendimiento de la lista enlazada frente a un arreglo nativo.

Para manejar varias mascotas sin mezclar sus atenciones, creé la clase `RegistroClinico` (`src/RegistroClinico.js`). En lugar de heredar de `ListaEnlazada`, aplica **composición**: guarda un `Map` (`this.historiales`) donde cada clave es el nombre de la mascota y su valor es una instancia independiente de `ListaEnlazada`.

### 1. Diagrama de la estructura (composición con `Map` y `ListaEnlazada`)

Representación en memoria tras cargar los 8 registros digitalizados de la clínica en `src/reporte.js`:

```text
 RegistroClinico
 +-------------------------------------------------------------------------+
 | this.historiales (Map)                                                  |
 |                                                                         |
 |  "Lola (gata)"  ──> ListaEnlazada (tamano: 3)                           |
 |                      cabeza -> [02/02] -> [15/03] -> [20/05] -> null    |
 |                                                      ▲                  |
 |                                                    cola                 |
 |                                                                         |
 |  "Toby (perro)" ──> ListaEnlazada (tamano: 3)                           |
 |                      cabeza -> [10/01] -> [12/01] -> [05/04] -> null    |
 |                                                      ▲                  |
 |                                                    cola                 |
 |                                                                         |
 |  "Mía (gata)"   ──> ListaEnlazada (tamano: 2)                           |
 |                      cabeza -> [18/02] -> [25/02] -> null               |
 |                                           ▲                             |
 |                                         cola                            |
 +-------------------------------------------------------------------------+
```

### 2. Tabla comparativa: `ListaEnlazada` vs. arreglo

Comparación de complejidad temporal para las cinco operaciones clave entre nuestra `ListaEnlazada` (con punteros `cabeza` y `cola`) y un arreglo nativo (`Array`) de JavaScript:

| Operación | `ListaEnlazada` | Arreglo (`Array`) | Por qué se comportan así |
|---|---|---|---|
| **Agregar al final** | **O(1)** | **O(1)** amortizado | En la lista se conecta el nuevo nodo directo a `this.cola.siguiente` y se actualiza `this.cola` sin recorrer la cadena. En un arreglo (`push`) se escribe al final del bloque de memoria; solo cuesta O(n) ocasionalmente cuando el motor necesita redimensionar el arreglo. |
| **Agregar al inicio** | **O(1)** | **O(n)** | En la lista basta con crear el nodo, apuntar `nuevo.siguiente` a `this.cabeza` y mover `this.cabeza`. En un arreglo (`unshift`), hay que desplazar **todos** los n elementos una posición a la derecha en memoria para abrir espacio en el índice `0`. |
| **Acceder a la atención número *k*** | **O(n)** | **O(1)** | La lista no guarda nodos en memoria contigua ni tiene índices; obliga a caminar nodo por nodo desde `cabeza` hasta llegar al paso *k*. El arreglo calcula la dirección exacta de memoria en un solo salto (`arreglo[k]`). |
| **Buscar** | **O(n)** | **O(n)** | Sin un índice ordenado por el criterio de búsqueda, ambas estructuras deben inspeccionar elemento por elemento desde el principio hasta encontrar coincidencia o llegar al final. |
| **Eliminar la primera** | **O(1)** | **O(n)** | En la lista solo se mueve `this.cabeza = this.cabeza.siguiente` (y se pone `cola = null` si queda vacía). En un arreglo (`shift`), tras borrar la posición `0`, hay que reindexar y mover los n - 1 elementos restantes hacia la izquierda. |

### 3. Decisiones de diseño

- **Uso de `Map` como índice de historiales:** elegí `Map` en lugar de un objeto literal (`{}`) porque evita colisiones con propiedades heredadas del prototipo (`Object.prototype`: en un objeto `{}`, `obj["constructor"]` existe aunque nadie lo haya registrado, mientras que en un `Map` no), admite cualquier tipo de clave y ofrece operaciones directas en O(1) promedio (`.has()`, `.get()`, `.set()`). Además mantiene el orden de inserción, que es el orden en que aparecen las mascotas en el reporte.
- **Creación automática del historial en `registrarAtencion(mascota, atencion)`:** antes de insertar, el método comprueba `!this.historiales.has(mascota)`. Si es la primera visita del paciente, crea una `ListaEnlazada` vacía y la guarda en el `Map`; si ya existía, recupera su lista y agrega la atención al final en O(1) sin sobrescribir consultas anteriores.
- **Validaciones defensivas al inicio:** `registrarAtencion` verifica que `mascota` sea un texto no vacío y que `atencion` sea un objeto (ni `null` ni un arreglo) antes de tocar el `Map`, evitando crear entradas vacías si llegan datos inválidos.
- **Búsqueda de vacunación sin índices:** en `src/reporte.js`, la vacunación de cada paciente se obtiene exclusivamente con el método `buscar` de `ListaEnlazada` (`historial.buscar(...)`), sin convertir la lista a arreglo ni usar posiciones numéricas. Cuando `buscar` devuelve `null` (como en el caso de Mía), el reporte muestra `"sin registro"`. La condición comprueba primero que `motivo` sea un texto, para que una atención sin motivo no detenga el reporte.
- **Límite conocido de "última vacunación":** `buscar` devuelve la **primera** coincidencia desde la cabeza, y el historial está en orden cronológico (la más antigua primero). Con los datos actuales cada mascota tiene a lo sumo una vacunación, así que el resultado coincide con la última. Si una mascota tuviera dos vacunaciones, `buscar` devolvería la más antigua; para obtener la más reciente habría que registrar las atenciones con `agregarAlInicio` o recorrer toda la lista y quedarse con la última coincidencia.

### 4. Resultados de ejecución del reporte

Ejecución de `node reporte.js` (carpeta `src`) con los 8 registros digitalizados de la clínica. El mismo reporte se obtiene desde la raíz del proyecto con `node src/reporte.js`:

```text
PS D:\programacion\riwitrabajos\motor-patitas\src> node reporte.js
Mascota: Lola (gata)
Número de atenciones: 3
Historial cronológico:
  • 02/02 - Vacunación anual (Dra. Ríos) - $85.000
  • 15/03 - Control de peso (Dr. Gómez) - $40.000
  • 20/05 - Limpieza dental (Dra. Ríos) - $150.000
Última vacunación: 02/02 - Vacunación anual (Dra. Ríos)
Costo total: $275.000
------------------------------------------------------
Mascota: Toby (perro)
Número de atenciones: 3
Historial cronológico:
  • 10/01 - Consulta por cojera (Dr. Gómez) - $60.000
  • 12/01 - Radiografía de pata (Dr. Gómez) - $120.000
  • 05/04 - Vacunación anual (Dra. Ríos) - $85.000
Última vacunación: 05/04 - Vacunación anual (Dra. Ríos)
Costo total: $265.000
------------------------------------------------------
Mascota: Mía (gata)
Número de atenciones: 2
Historial cronológico:
  • 18/02 - Esterilización (Dra. Ríos) - $280.000
  • 25/02 - Control posquirúrgico (Dra. Ríos) - $0
Última vacunación: sin registro
Costo total: $280.000
------------------------------------------------------
```

**Resumen verificado por paciente:**

| Mascota | Atenciones | Orden cronológico | Última vacunación (`buscar`) | Costo total |
|---|---|---|---|---|
| **Lola (gata)** | 3 | `02/02` → `15/03` → `20/05` | `02/02 - Vacunación anual (Dra. Ríos)` | **$275.000** |
| **Toby (perro)** | 3 | `10/01` → `12/01` → `05/04` | `05/04 - Vacunación anual (Dra. Ríos)` | **$265.000** |
| **Mía (gata)** | 2 | `18/02` → `25/02` | `sin registro` | **$280.000** |

### 5. Casos contemplados en el reporte

- **Paciente sin vacunación registrada (Mía):** al ejecutar `historial.buscar(...)`, el ciclo recorre sus dos nodos (`Esterilización` y `Control posquirúrgico`) y, al no encontrar coincidencia, devuelve `null`. El reporte traduce ese `null` a `"sin registro"` sin lanzar errores.
- **Atención con costo `$0` (Mía, `25/02`):** el control posquirúrgico tiene costo `0`. El acumulador `costoTotal += atencion.costo` suma `0` correctamente y mantiene el total en `$280.000` sin afectar el conteo de atenciones (`2`).
- **Aislamiento entre historiales:** al registrar atenciones intercaladas o secuenciales para Lola, Toby y Mía, cada clave del `Map` mantiene su propia referencia de `cabeza`, `cola` y `tamano`, de modo que las operaciones sobre una mascota no alteran las listas de las demás.

### 6. Estado de la versión v0.1

Con `Nodo.js`, `ListaEnlazada.js`, `RegistroClinico.js`, `reporte.js`, las pruebas unitarias en `pruebas/`, esta bitácora y el archivo `README.md`, queda completada la versión **Patitas v0.1** lista para subir al repositorio.

---

## MiniReto 5: la fila de espera con una `Cola` (FIFO)

En recepción los turnos se atienden en el orden en que llegan: **primero en entrar, primero en salir** (FIFO, *First In, First Out*). Implementé la clase `Cola` (`src/cola.js`) reutilizando `Nodo`. Es una lista enlazada con dos referencias: `frente` (el primer nodo, por donde se **saca**) y `final` (el último nodo, por donde se **agrega**), más un contador `cantidad`. Con las dos referencias, ni agregar ni sacar necesitan recorrer la cadena.

### 1. Dibujo previo: encolar a Lola, Toby y Mía, y desencolar una vez

```text
ESTADO INICIAL
frente → null
final  → null
cantidad = 0

DESPUÉS DE encolar(Lola)
frente ──┐
         ▼
       [Lola | null]
         ▲
final ───┘
cantidad = 1

DESPUÉS DE encolar(Toby)
frente → [Lola|•] → [Toby|null]
                       ▲
              final ───┘
cantidad = 2

DESPUÉS DE encolar(Mía)
frente → [Lola|•] → [Toby|•] → [Mía|null]
                                  ▲
                         final ───┘
cantidad = 3

DESPUÉS DE desencolar()  → devuelve Lola
         [Lola]  (salió de la cola)
frente → [Toby|•] → [Mía|null]
                       ▲
              final ───┘
cantidad = 2
```

Qué cambia en cada operación:

| Operación | `frente` | `final` | Enlace que cambia | `cantidad` |
|---|---|---|---|---|
| `encolar` en cola vacía | pasa al nodo nuevo | pasa al nodo nuevo | ninguno | +1 |
| `encolar` con nodos | no cambia | pasa al nodo nuevo | `final.siguiente = nuevo` | +1 |
| `desencolar` con varios nodos | pasa a `frente.siguiente` | no cambia | ninguno | -1 |
| `desencolar` el último nodo | pasa a `null` | **pasa a `null`** | ninguno | -1 |
| `desencolar` en cola vacía | no cambia | no cambia | ninguno (devuelve `null`) | no cambia |

**Dos detalles que importan:**

- En `encolar`, el orden es primero `final.siguiente = nuevo` y después `final = nuevo`. Si se invierte, se pierde la referencia al antiguo último nodo y no se puede enlazar.
- En `desencolar`, cuando se saca el último nodo, `frente` queda en `null` por sí solo (porque el `siguiente` del último era `null`), pero **`final` hay que ponerlo en `null` a mano**. Si no, `final` quedaría apuntando a un nodo que ya salió y el siguiente `encolar` lo colgaría de algo que ya no pertenece a la cola.

### 2. Qué hace cada método

| Método | Qué hace | Devuelve | Tiempo |
|---|---|---|---|
| `constructor()` | Crea la cola vacía: `frente = null`, `final = null`, `cantidad = 0` | — | O(1) |
| `encolar(dato)` | Envuelve el dato en un `Nodo`, lo enlaza detrás del último y lo marca como `final`. Si la cola estaba vacía, también lo marca como `frente` | nada | O(1) |
| `desencolar()` | Saca el nodo del `frente`, avanza `frente` al siguiente y, si la cola quedó vacía, pone `final` en `null`. En cola vacía no hace nada | el dato del turno que sale, o `null` si la cola está vacía | O(1) |
| `verFrente()` | Mira el dato del primer turno **sin sacarlo** | el dato del frente, o `null` si está vacía | O(1) |
| `estaVacia()` | Compara `cantidad` con 0 | `true` / `false` | O(1) |
| `tamano()` | Devuelve el contador `cantidad` | un número | O(1) |

### 3. Decisiones de diseño

- `encolar` y `desencolar` **no tienen ciclos**: hacen un número fijo de asignaciones sin importar cuántos turnos haya en la cola. Eso es lo que las hace O(1).
- `desencolar` en cola vacía devuelve `null` sin lanzar error y **no modifica** `frente` ni `final`, así que la cola sigue en un estado válido.
- `desencolar` devuelve el **dato** (el turno), no el nodo: quien usa la cola solo ve turnos, no la estructura interna.
- Al sacar un nodo se le pone `siguiente = null` para que no quede enlazado con los demás.
- `tamano()` es O(1) porque se mantiene un contador (`cantidad`), igual que `tamano` en `ListaEnlazada`.
- Cada turno es un objeto `{ mascota, tutor, horaLlegada, motivo }`.
- El archivo de pruebas se llama `pruebas/COLAS.js` (en mayúsculas) porque el editor no me dejó crear dos archivos con el mismo nombre.

### 4. Resultados de las pruebas

Ejecución de `node COLAS.js` (carpeta `pruebas`):

```text
PS D:\programacion\riwitrabajos\motor-patitas\pruebas> node COLAS.js
OK  Cola vacía: frente=null, final=null, tamano=0
OK  desencolar en cola vacía -> null y la cola queda en estado válido
OK  Se encolaron 5 turnos: frente=Lola, final=Nina, tamano=5
OK  verFrente muestra a Lola y no modifica la cola
OK  Orden FIFO: Lola (gata) -> Toby (perro) -> Mía (gata) -> Rocky (perro) -> Nina (conejo)
OK  Cola vacía tras desencolar todo: frente=null, final=null
OK  La cola sigue funcionando después de vaciarse
OK  Intercalar encolar/desencolar mantiene el orden FIFO
OK  encolar y desencolar no contienen ciclos (for / while / do)
OK  20.000 operaciones aleatorias coinciden con un arreglo de referencia
```

Qué comprueba cada parte:

- **`verificar`** se llama después de **cada** operación. Recorre la cadena real desde `frente` (sin fiarse de `final` ni de `cantidad`) y comprueba el orden, el tamaño, que `final` sea el último nodo real, que `final.siguiente` sea `null` y que, con la cola vacía, `frente` y `final` sean `null`.
- **Orden FIFO:** los cinco turnos (Lola, Toby, Mía, Rocky, Nina) salen exactamente en el orden en que llegaron.
- **Cola vacía:** `desencolar` devuelve `null` sin errores y la cola queda con `frente` y `final` en `null`.
- **Sin ciclos:** la prueba lee el código fuente de `encolar` y `desencolar` y comprueba que no aparezcan las palabras `for`, `while` ni `do`.
- **Prueba aleatoria:** hace 20.000 operaciones al azar (con semilla fija, así siempre es la misma) en la `Cola` y en un arreglo de referencia, y comprueba que siempre coinciden.

### 5. Errores encontrados y cómo se resolvieron

**`AssertionError: Cola vacía: final debe ser null` (`actual: undefined`, `expected: null`)** al ejecutar `node COLAS.js` por primera vez.

- **Causa:** en el constructor de `Cola` faltaba la línea `this.final = null;`. Una propiedad que nunca se asigna vale `undefined`, y `undefined` no es `null`: la prueba usa `strictEqual`, que no los considera iguales.
- **Consecuencia que habría tenido:** `encolar` pregunta `this.final === null`. Con `undefined` esa condición es falsa, así que entraría al `else` y trataría de leer `this.final.siguiente`, lo que lanza un `TypeError`.
- **Solución:** agregar `this.final = null;` en el constructor, junto a `frente` y `cantidad`. Con eso las 10 pruebas pasaron.
- **Lección:** el constructor debe declarar todas las propiedades de la clase con su valor inicial, aunque sea `null`.

### 6. Medición con 100.000 turnos: `Cola` vs. arreglo con `push` y `shift`

Script: `pruebas/comparacion.js` (usa `console.time` y `console.timeEnd`). Ejecuté `node comparacion.js` (carpeta `pruebas`) **tres veces**:

```text
PS D:\programacion\riwitrabajos\motor-patitas\pruebas> node comparacion.js
Cola.encolar    x100000: 26.566ms
Cola.desencolar x100000: 2.244ms
Array.push      x100000: 8.303ms
Array.shift     x100000: 7.745s
Cola vacía: true | Arreglo vacío: true
PS D:\programacion\riwitrabajos\motor-patitas\pruebas> node comparacion.js
Cola.encolar    x100000: 23.188ms
Cola.desencolar x100000: 2.153ms
Array.push      x100000: 9.727ms
Array.shift     x100000: 7.742s
Cola vacía: true | Arreglo vacío: true
PS D:\programacion\riwitrabajos\motor-patitas\pruebas> node comparacion.js
Cola.encolar    x100000: 22.201ms
Cola.desencolar x100000: 2.161ms
Array.push      x100000: 8.234ms
Array.shift     x100000: 7.757s
Cola vacía: true | Arreglo vacío: true
```

| Operación (x100.000 turnos) | Ejecución 1 | Ejecución 2 | Ejecución 3 | Promedio | Complejidad por operación |
|---|---|---|---|---|---|
| `Cola.encolar` | 26,6 ms | 23,2 ms | 22,2 ms | 24,0 ms | O(1) |
| `Cola.desencolar` | 2,2 ms | 2,2 ms | 2,2 ms | 2,2 ms | O(1) |
| `Array.push` | 8,3 ms | 9,7 ms | 8,2 ms | 8,8 ms | O(1) amortizado |
| `Array.shift` | 7.745 ms | 7.742 ms | 7.757 ms | 7.748 ms (7,7 s) | O(n) |

**Cómo se lee:**

- **Sacar un turno:** con 100.000 turnos, `Array.shift` tardó entre **3.450 y 3.600 veces más** que `Cola.desencolar` en las tres ejecuciones (promedio: 7.748 ms contra 2,2 ms, unas 3.540 veces).
- **Agregar un turno:** `Array.push` fue entre 2,4 y 3,2 veces **más rápido** que `Cola.encolar` (promedio: 8,8 ms contra 24,0 ms, unas 2,7 veces).
- **Estabilidad:** `Cola.desencolar` casi no cambió (2,15 a 2,24 ms) y `Array.shift` varió solo 15 ms entre las tres ejecuciones (de 7.742 a 7.757 ms). Los tiempos de `encolar` y `push` variaron más, pero siguieron en el mismo orden de magnitud.
- **Mismo trabajo:** la última línea de cada ejecución confirma que las dos estructuras terminaron vacías.

### 7. Complejidad de cada operación

| Operación | `Cola` (lista enlazada) | Arreglo (`push` / `shift`) |
|---|---|---|
| Encolar | O(1) | `push`: O(1) amortizado |
| Desencolar | O(1) | `shift`: O(n) |
| Ver el frente | O(1) | O(1) (`arreglo[0]`) |
| ¿Está vacía? | O(1) | O(1) |
| Tamaño | O(1) | O(1) |

### 8. Explicación de la diferencia

- **`desencolar` en la cola** solo mueve `frente` al `siguiente` y actualiza el contador: un número fijo de pasos, sin importar si hay 5 o 100.000 turnos. Por eso 100.000 desencolados tardaron solo unos 2,2 ms en las tres ejecuciones.
- **`shift` en un arreglo** quita el primer elemento y, según la documentación de MDN, mueve cada valor restante una posición a la izquierda. Con n elementos son n - 1 movimientos por llamada: O(n). Repetirlo n veces suma del orden de n² movimientos, y eso explica por qué 100.000 `shift` tardaron segundos. (MDN describe ese comportamiento, pero no indica la complejidad; el O(n) lo deduzco de esa descripción.)
- **`push` vs. `encolar`:** el arreglo fue más rápido al agregar. Ambos son O(1), pero `encolar` crea un objeto `Nodo` por cada turno y reservar memoria cuesta más que escribir al final de un arreglo. Que dos operaciones tengan la misma complejidad no significa que tarden lo mismo: la notación O ignora las constantes.
- **Conclusión:** para una fila donde se encola por el final y se atiende por el frente, la lista enlazada con `frente` y `final` evita el costo de sacar del inicio de un arreglo.

### 9. Límites de la medición

- Ejecuté `comparacion.js` **tres veces** en el mismo computador y con Node v24.22.0; en esas tres los resultados fueron muy parecidos. Eso no garantiza que sean iguales en otro computador, con otra versión de Node o con otro estado de la memoria, así que los valores absolutos no deben tomarse como universales. Lo que sí se mantuvo en las tres ejecuciones es que `Cola.desencolar` fue miles de veces más rápido que `Array.shift` con 100.000 turnos.
- Medí un único tamaño (100.000 turnos), como pide la actividad. Con solo ese dato no puedo mostrar cómo crece `Array.shift` al aumentar n; el O(n) de `shift` se apoya en la descripción de MDN, y la medición es consistente con ella.
- La medición del arreglo usa `shift` sobre objetos creados con `crearTurno`; no probé otras formas de usar un arreglo como cola.

-------------------------------------

# dia 1 semana 2 

## MiniReto 6: urgencias primero (dos colas con prioridad)

La directora médica definió la política: las **urgencias** se atienden antes que cualquier consulta general; entre urgencias se respeta el orden de llegada, y lo mismo entre generales. Cada atención dura **20 minutos** y hay **un solo consultorio**. Se usan **dos instancias de `Cola`**: `urgencias` y `generales`.

### 1. Traza manual (hecha ANTES de programar la simulación)

**Reglas que apliqué para calcular:**

1. Solo se puede atender a quien **ya llegó** (hora de llegada <= hora actual).
2. Cada vez que el consultorio queda libre, se mira quién espera: si hay urgencias, sale la urgencia más antigua; si no hay urgencias, sale la general más antigua.
3. Si llegan a la **misma hora** en que el consultorio se libera, esa mascota ya cuenta como "esperando" (llegó a tiempo para ser elegida).
4. Espera = hora de inicio de atención − hora de llegada.

Hora de referencia: 8:00 = minuto 0 de la mañana.

| Hora | Mascota | Tipo | Llega (min) |
|---|---|---|---|
| 8:00 | Toby | General | 0 |
| 8:05 | Max | General | 5 |
| 8:10 | Luna | Urgencia | 10 |
| 8:20 | Simón | General | 20 |
| 8:25 | Kira | Urgencia | 25 |
| 8:40 | Nala | General | 40 |
| 9:00 | Rocky | Urgencia | 60 |

**Paso a paso (cada vez que el consultorio se libera):**

| Consultorio libre a las | Esperando en ese momento | Elegida | Por qué |
|---|---|---|---|
| 8:00 | Toby (G) | **Toby** | Es el único que llegó |
| 8:20 | Max (G), Luna (U), Simón (G, llega justo ahora) | **Luna** | Hay una urgencia; pasa por encima de Max aunque Max llegó antes |
| 8:40 | Max (G), Simón (G), Kira (U), Nala (G, llega justo ahora) | **Kira** | Hay una urgencia esperando |
| 9:00 | Max (G), Simón (G), Nala (G), Rocky (U, llega justo ahora) | **Rocky** | Hay una urgencia esperando |
| 9:20 | Max (G), Simón (G), Nala (G) | **Max** | No hay urgencias; sale la general que llegó primero |
| 9:40 | Simón (G), Nala (G) | **Simón** | Orden de llegada entre generales |
| 10:00 | Nala (G) | **Nala** | La única que queda |

**Resultado manual:**

| Orden | Mascota | Tipo | Llegada | Inicio | Fin | Espera (min) |
|---|---|---|---|---|---|---|
| 1 | Toby | General | 8:00 | 8:00 | 8:20 | 0 |
| 2 | Luna | Urgencia | 8:10 | 8:20 | 8:40 | 10 |
| 3 | Kira | Urgencia | 8:25 | 8:40 | 9:00 | 15 |
| 4 | Rocky | Urgencia | 9:00 | 9:00 | 9:20 | 0 |
| 5 | Max | General | 8:05 | 9:20 | 9:40 | 75 |
| 6 | Simón | General | 8:20 | 9:40 | 10:00 | 80 |
| 7 | Nala | General | 8:40 | 10:00 | 10:20 | 80 |

**Promedios manuales:**

- Urgencias: (10 + 15 + 0) / 3 = 25 / 3 = **8,33 min**
- Generales: (0 + 75 + 80 + 80) / 4 = 235 / 4 = **58,75 min**

La mañana termina a las 10:20.

**Detalle que importa:** a las 9:00 Rocky llega en el mismo minuto en que el consultorio queda libre. Si la simulación llamara al siguiente *antes* de registrar esa llegada, atendería a Max (general) y Rocky (urgencia con dificultad para respirar) quedaría esperando. Por eso, en cada ciclo, **primero se registran las llegadas y después se llama al siguiente**.

### 2. Decisiones de diseño

- `Recepcion` guarda **dos instancias de `Cola`** (`urgencias` y `generales`) y decide en cuál va cada turno según `turno.tipo`.
- `llamarSiguiente()` no usa ciclos ni comparaciones de hora: la prioridad es solo "¿hay algo en `urgencias`? entonces sale de ahí; si no, de `generales`". El orden de llegada dentro de cada tipo lo garantiza la propia `Cola` (FIFO).
- La simulación es **por eventos con horas en minutos**: las horas "8:05" se convierten a minutos desde la medianoche (8:05 = 485) para poder restar y comparar con números.
- Cuando el consultorio está libre y **nadie espera**, el reloj salta directamente a la próxima llegada (no avanza minuto a minuto).
- Se usan **acumuladores** (`sumaEspera` y `cantidad` por tipo) para los promedios, sin volver a recorrer listas.
- `simulacion.js` exporta la función `simular` y solo imprime el reporte cuando se ejecuta directamente, para poder reutilizarla en las pruebas.

### 3. Resultado del programa

Ejecución de `node simulacion.js` (carpeta `src`):

```text
Mañana del sábado: orden real de atención
------------------------------------------------------------------
1. Toby (General, Control de vacunas) - llegó 8:00 - atendida 8:00 - espera 0 min
2. Luna (Urgencia, Intoxicación) - llegó 8:10 - atendida 8:20 - espera 10 min
3. Kira (Urgencia, Herida en pata) - llegó 8:25 - atendida 8:40 - espera 15 min
4. Rocky (Urgencia, Dificultad para respirar) - llegó 9:00 - atendida 9:00 - espera 0 min
5. Max (General, Revisión de piel) - llegó 8:05 - atendida 9:20 - espera 75 min
6. Simón (General, Corte de uñas) - llegó 8:20 - atendida 9:40 - espera 80 min
7. Nala (General, Desparasitación) - llegó 8:40 - atendida 10:00 - espera 80 min
------------------------------------------------------------------
Espera promedio de urgencias: 8,33 min
Espera promedio de generales: 58,75 min
El consultorio terminó a las 10:20
```

### 4. Comparación con la traza manual (paso 6)

El orden, la hora de inicio y la espera de las 7 mascotas, los dos promedios (8,33 y 58,75) y la hora de cierre (10:20) **coinciden** con el cálculo manual hecho antes de programar. No hubo diferencias, así que no hay un error que documentar en este reto.

### 5. Pruebas (`node recepcion.js`, carpeta `pruebas`)

```text
OK  llamarSiguiente en recepción vacía -> null
OK  Prioridad: urgencias primero y FIFO dentro de cada tipo
OK  registrarLlegada rechaza tipos inválidos y turnos que no son objetos
OK  Criterio 1: ninguna mascota se atiende antes de su hora de llegada
OK  Criterio 2: ninguna general se atiende habiendo una urgencia esperando
OK  Criterio 3: dentro de cada tipo se respeta el orden de llegada
OK  Un solo consultorio: las atenciones no se superponen
OK  Criterio 4: coincide con la traza manual (promedios 8,33 y 58,75; fin 10:20)
OK  Sin llegadas: nada atendido y promedios null (sin dividir entre 0)
OK  Con el consultorio libre y sin cola, el reloj salta a la siguiente llegada
OK  Una urgencia que llega justo al liberarse el consultorio pasa primero
OK  La simulación no modifica los datos originales; 8:05 = 485 min
```
---------------------------------

## mini reto 7
---

## MiniReto 7: deshacer y rehacer con la pila (LIFO)

La recepcionista registra y elimina atenciones todo el día y a veces se equivoca. Hace falta un botón de **deshacer** y otro de **rehacer**, con la regla de cualquier editor: si después de deshacer se hace una acción nueva, ya no se puede rehacer lo anterior. Para lograrlo implementé la clase `Pila` (`src/Pila.js`) y la clase `Editor` (`src/Editor.js`), que envuelve al `RegistroClinico` y usa **dos pilas**: una de deshacer y otra de rehacer.

### 1. Dibujo previo: la pila (LIFO)

LIFO significa *Last In, First Out*: el **último** en entrar es el **primero** en salir, como una pila de platos. Solo se pone y se quita por arriba, y esa parte de arriba se llama `tope`. Es lo contrario de la `Cola` del MiniReto 5 (FIFO), que necesitaba dos referencias (`frente` y `final`). La pila necesita **una sola**: `tope`.

```text
ESTADO INICIAL
tope → null
cantidad = 0

DESPUÉS DE apilar(A)
tope ──┐
       ▼
     [A | null]
cantidad = 1

DESPUÉS DE apilar(B)
tope → [B|•] → [A|null]
cantidad = 2

DESPUÉS DE apilar(C)
tope → [C|•] → [B|•] → [A|null]
cantidad = 3

DESPUÉS DE desapilar()  → devuelve C (el último que entró)
         [C]  (salió de la pila)
tope → [B|•] → [A|null]
cantidad = 2
```

Qué cambia en cada operación:

| Operación | `tope` | Enlace que cambia | `cantidad` |
|---|---|---|---|
| `apilar` en pila vacía | pasa al nodo nuevo | `nuevo.siguiente = null` (el tope anterior era `null`) | +1 |
| `apilar` con nodos | pasa al nodo nuevo | `nuevo.siguiente = tope anterior` | +1 |
| `desapilar` con varios nodos | pasa a `tope.siguiente` | ninguno | -1 |
| `desapilar` el último nodo | pasa a `null` | ninguno | -1 |
| `desapilar` en pila vacía | no cambia | ninguno (devuelve `null`) | no cambia |

**El orden importa en `apilar`:** primero `nuevo.siguiente = this.tope` y **después** `this.tope = nuevo`. Si se invierte, el nodo nuevo queda apuntándose **a sí mismo** y se pierde toda la pila que estaba debajo (ver el experimento 5 de la sección 7).

**Cómo se mueven las acciones entre las dos pilas del editor:**

```text
 acción nueva ──► [ pilaDeshacer ] ──── deshacer() ───►  [ pilaRehacer ]
                        ▲                                       │
                        └─────────────── rehacer() ◄────────────┘

 Regla del editor: toda acción NUEVA, además de apilarse en pilaDeshacer,
 VACÍA pilaRehacer (lo que se podía rehacer ya no tiene sentido).
```

### 2. Decisión: ¿nodos o arreglo?

Construí la pila con **nodos enlazados** (reutilizando `Nodo`, igual que `ListaEnlazada` y `Cola`).

| | Pila con nodos (la que implementé) | Pila con arreglo (`push` / `pop`) |
|---|---|---|
| `apilar` | O(1) **en el peor caso**: crea un nodo y mueve `tope` | `push`: O(1) **amortizado** |
| `desapilar` | O(1): mueve `tope` al `siguiente` | `pop`: O(1) |
| `verTope`, `estaVacia`, `tamano` | O(1) | O(1) |
| Peor caso de una sola operación | siempre un número fijo de asignaciones | `push` puede costar O(n) en la vez que el arreglo se llena y hay que copiarlo a un espacio mayor |

**Por qué elegí nodos:**

1. **El requisito es "todas las operaciones en tiempo constante".** Con nodos, *cada* llamada hace un número fijo de asignaciones, sin excepciones. Con un arreglo, `push` es constante solo "en promedio" (amortizado), y el lenguaje no garantiza esa complejidad: depende de cómo lo implemente el motor de JavaScript.
2. **Coherencia con el proyecto:** ya tengo `Nodo`, `ListaEnlazada` y `Cola`. Reutilizar `Nodo` mantiene la misma lógica de enlaces y el mismo cuidado con el orden de las asignaciones.
3. **Costo de la decisión:** un objeto `Nodo` por elemento gasta más memoria y es algo más lento en la práctica que escribir al final de un arreglo (en el MiniReto 5 `Array.push` fue unas 2,7 veces más rápido que `Cola.encolar`). Para el historial de una recepción, con pocas acciones, esa diferencia no importa.

*Límite de esta justificación:* que `push` sea O(1) amortizado es conocimiento general de estructuras de datos (arreglos dinámicos); no lo verifiqué contra el estándar de JavaScript ni lo medí para este reto. MDN describe `push` y `pop`, pero no declara su complejidad.

### 3. Análisis de complejidad

**`Pila` (todas O(1), como exige el criterio):**

| Método | Tiempo | Justificación |
|---|---|---|
| `apilar(dato)` | O(1) | Crea un nodo y hace tres asignaciones (`nuevo.siguiente`, `tope`, `cantidad`). Sin ciclos |
| `desapilar()` | O(1) | Comprueba si está vacía y mueve `tope`. Sin ciclos |
| `verTope()` | O(1) | Lee `tope.dato`. Sin ciclos |
| `estaVacia()` | O(1) | Compara `cantidad` con 0 |
| `tamano()` | O(1) | Devuelve el contador (no cuenta nodos) |
| `vaciar()` | O(1) | Asigna `tope = null` y `cantidad = 0`. Los nodos quedan sin dueño y los libera el recolector de basura; mi código no los recorre |

**`Editor` (el criterio de O(1) aplica a `Pila`; aquí hay operaciones O(n) por la lista simplemente enlazada):**

| Operación | Tiempo | Justificación |
|---|---|---|
| `agregar` | O(1) | `Map.has` y `registrarAtencion` (`agregarAlFinal`) son O(1), más `apilar` y `vaciar` |
| `eliminar` | O(n) | Recorre la lista para encontrar la posición y la vuelve a recorrer para quitarla |
| `deshacer` de un `agregar` | O(n) | Hay que quitar el **último** nodo, y en una lista simplemente enlazada eso exige llegar al penúltimo (la misma razón del MiniReto 3) |
| `deshacer` de un `eliminar` | O(1) si era la primera; si no, O(posición) | `agregarAlInicio` es O(1); `insertarDespuesDe` recorre hasta la posición |
| `rehacer` | O(1) si era un `agregar`; O(posición) si era un `eliminar` | Es el camino contrario de `deshacer` |

### 4. Diseño del `Editor`

El `Editor` aplica **composición**: *tiene* un `RegistroClinico` (`this.registro`) y dos `Pila` (`this.pilaDeshacer` y `this.pilaRehacer`), no hereda de ninguno. Los historiales siguen siendo `ListaEnlazada` dentro del `Map` del `RegistroClinico`; no modifiqué ninguna de esas dos clases.

**Cada acción es un objeto que dice qué se hizo y cómo revertirlo.** El **mismo objeto** viaja de una pila a la otra (no se copia):

| `tipo` | Qué guarda | Qué se hizo | Cómo se revierte |
|---|---|---|---|
| `"agregar"` | `mascota`, `atencion`, `creoHistorial` | Se agregó la atención al final del historial | Se quita la **última** atención. Si esa acción creó el historial (`creoHistorial`), también se borra del `Map` |
| `"eliminar"` | `mascota`, `atencion`, `posicion` | Se quitó la atención que estaba en `posicion` (0 = primera) | Se reinserta en esa **misma posición** |

Cómo se aplican las acciones:

- `deshacer()`: saca la acción del tope de `pilaDeshacer`, la revierte y la apila en `pilaRehacer`.
- `rehacer()`: saca la acción del tope de `pilaRehacer`, la vuelve a aplicar y la apila en `pilaDeshacer`. Lo hace con `apilar` directo y **no** con `_registrar`, porque `_registrar` vaciaría la pila de rehacer.
- Acción nueva (`agregar` o `eliminar`): `_registrar` la apila en `pilaDeshacer` y **vacía** `pilaRehacer` con `vaciar()`.

**Por qué basta con guardar la posición (invariante):** como cada acción nueva vacía `pilaRehacer`, cuando se deshace una acción el historial está **exactamente** como quedó justo después de hacerla. Por eso la posición guardada sigue siendo válida. Es la misma razón por la que "ya no se puede rehacer lo anterior" no es un capricho: sin esa regla, las posiciones guardadas podrían apuntar a un historial distinto.

### 5. Decisiones de diseño

- **Se revierte por posición, no por contenido.** El enunciado no lo dice; lo elegí porque la misma atención (el mismo objeto) puede aparecer dos veces en un historial. Ver el riesgo 1 de la sección 8.
- **Una acción que no cambia nada no se anota.** `eliminar` sin coincidencias (o sobre una mascota sin historial) devuelve `null`, no se apila en `pilaDeshacer` y **no vacía** `pilaRehacer`: no hubo acción, así que no se invalida nada.
- **Los datos inválidos no dejan rastro.** `agregar` llama primero a `registrarAtencion`, que valida y lanza `TypeError`. Si lanza, la ejecución se corta antes de tocar las pilas.
- **`deshacer()` y `rehacer()` devuelven `true`/`false`** (hizo algo / no había nada) en lugar de lanzar un error cuando la pila está vacía. Es el mismo criterio de `desencolar`, que devuelve `null` en una cola vacía.
- **`desapilar()` devuelve `null` en una pila vacía.** El inconveniente: no se puede distinguir de apilar un `null`. En este proyecto lo apilado son objetos (acciones), así que no hay ambigüedad.
- **Deshacer el primer `agregar` de una mascota la quita del `Map`.** Si solo se quitara la atención, quedaría un historial vacío que antes no existía y el registro no quedaría "exactamente como antes".
- **`vaciar()`** es un método extra de `Pila` (no estaba en el enunciado) para borrar la pila de rehacer en O(1).

### 6. Traza de la secuencia de la actividad (historial de Lola)

Las pilas se escriben de **base a tope** (el último elemento de cada lista es el tope). Los valores esperados los calculé a mano antes de ejecutar el programa; la prueba `pruebas/editor.js` los compara con el estado real de cada paso.

| Paso | Acción | Historial de Lola | Pila deshacer | Pila rehacer | Tamaños (deshacer / rehacer) |
|---|---|---|---|---|---|
| Inicio | — | (sin historial) | `[]` | `[]` | 0 / 0 |
| 1 | `agregar A` | `[A]` | `[agregar A]` | `[]` | 1 / 0 |
| 2 | `agregar B` | `[A, B]` | `[agregar A, agregar B]` | `[]` | 2 / 0 |
| 3 | `eliminar A` | `[B]` | `[agregar A, agregar B, eliminar A]` | `[]` | 3 / 0 |
| 4 | `deshacer` | `[A, B]` | `[agregar A, agregar B]` | `[eliminar A]` | 2 / 1 |
| 5 | `deshacer` | `[A]` | `[agregar A]` | `[eliminar A, agregar B]` | 1 / 2 |
| 6 | `rehacer` | `[A, B]` | `[agregar A, agregar B]` | `[eliminar A]` | 2 / 1 |
| 7 | `agregar C` | `[A, B, C]` | `[agregar A, agregar B, agregar C]` | `[]` | 3 / 0 |
| 8 | `rehacer` | `[A, B, C]` | `[agregar A, agregar B, agregar C]` | `[]` | 3 / 0 |

**Cómo se lee:**

- **Pasos 1 a 3:** cada acción se apila arriba de `pilaDeshacer`. `pilaRehacer` sigue vacía porque nada se ha deshecho.
- **Paso 4:** `deshacer` saca el tope (`eliminar A`) y lo revierte: A estaba en la posición 0, así que vuelve con `agregarAlInicio` y el historial regresa a `[A, B]`. La acción se mueve a `pilaRehacer`.
- **Paso 5:** `deshacer` saca `agregar B` y quita la última atención (B). Cae **encima** de `eliminar A` en `pilaRehacer`: `[eliminar A, agregar B]`. Es LIFO: lo último que se deshizo es lo primero que se rehará.
- **Paso 6:** `rehacer` saca `agregar B` del tope de `pilaRehacer` y vuelve a agregar B. Regresa a `pilaDeshacer` y `eliminar A` sigue esperando en `pilaRehacer`.
- **Paso 7:** `agregar C` es una acción **nueva**: se apila en `pilaDeshacer` y `pilaRehacer` se **vacía**. `eliminar A` se pierde: ya no se puede rehacer.
- **Paso 8:** `pilaRehacer` está vacía, así que `rehacer()` devuelve `false` y no cambia nada: ni el historial ni las pilas.

### 7. Resultados de las pruebas

Ejecuté las pruebas con Node v22.23.5 en el entorno donde preparé el reto. Para la bitácora, vuelve a ejecutarlas en tu computador y, si prefieres, pega tu propia salida.

Ejecución de `node pila.js` (carpeta `pruebas`):

```text
OK  Pila vacía: tope=null, tamano=0
OK  desapilar en pila vacía -> null y la pila sigue en estado válido
OK  Se apilaron A, B, C: tope=C, tamano=3
OK  verTope muestra C y no modifica la pila
OK  Orden LIFO: C -> B -> A (entraron A, B, C)
OK  La pila sigue funcionando después de vaciarse
OK  Intercalar apilar/desapilar mantiene el orden LIFO
OK  vaciar deja la pila vacía y utilizable
OK  apilar, desapilar, verTope, estaVacia, tamano y vaciar no contienen ciclos
OK  20.000 operaciones aleatorias coinciden con un arreglo de referencia
```

Ejecución de `node editor.js` (carpeta `pruebas`). La traza de los ocho pasos que imprime es la de la sección 6; después vienen estas comprobaciones:

```text
OK  Criterio: después de una acción nueva, rehacer no tiene efecto (devuelve false)
OK  El Editor reutiliza RegistroClinico y ListaEnlazada; las atenciones son los mismos objetos
OK  Criterio: deshacer y rehacer con la pila vacía devuelven false y no lanzan errores
OK  Eliminar la cabeza: deshacer la reinserta en su sitio y rehacer la vuelve a quitar
OK  Eliminar un nodo intermedio: deshacer la reinserta en su sitio y rehacer la vuelve a quitar
OK  Eliminar la cola: deshacer la reinserta en su sitio y rehacer la vuelve a quitar
OK  Eliminar el único nodo: deshacer restaura cabeza y cola
OK  Con atenciones repetidas, deshacer/rehacer actúan sobre la posición correcta
OK  eliminar sin coincidencias devuelve null, no se anota y NO vacía rehacer
OK  Datos inválidos lanzan TypeError sin tocar el historial ni las pilas
OK  Deshacer el primer agregar de una mascota deja el registro como estaba (sin historial)
OK  Con varias mascotas, deshacer solo afecta al historial de la acción deshecha
OK  5000 operaciones aleatorias (agregar/eliminar/deshacer/rehacer): el Editor siempre coincide con el modelo
```

**Cómo se verifica cada criterio de cumplimiento:**

| Criterio | Cómo se comprueba |
|---|---|
| Todas las operaciones de `Pila` son O(1) | `pila.js` lee el código fuente de los seis métodos y comprueba que no contengan `for`, `while` ni `do` (el mismo truco de `COLAS.js`). Además, cada método hace un número fijo de asignaciones (sección 3) |
| Deshacer revierte exactamente la última acción y rehacer la vuelve a aplicar | Después de **cada** paso, `verificarHistorial` comprueba el contenido, `tamano`, que `cola` sea el último nodo real y que `cabeza` sea `null` si está vacía. Además, eliminar la cabeza, un nodo intermedio, la cola y el único nodo se deshace y se rehace en su posición, y la prueba aleatoria de 5.000 operaciones compara el editor con un modelo de referencia |
| Después de una acción nueva, rehacer no tiene efecto | Pasos 7 y 8 de la traza, y el experimento 1 de abajo |
| La traza muestra el estado de ambas pilas en los ocho pasos | Sección 6 |
| Deshacer o rehacer con la pila vacía no produce errores | La prueba con un editor nuevo y la de "deshacer de más" devuelven `false` sin lanzar nada |

**Las pruebas anteriores siguen pasando** (no modifiqué ninguna clase de los retos anteriores): `nodos.js`, `lista.js`, `casos-bordes.js`, `COLAS.js`, `Recepcion.js` y `reporte.js` terminan sin errores, y `simulacion.js` sigue dando 8,33 y 58,75 minutos de espera promedio.

### 8. Experimentos: ¿las pruebas detectan errores?

Para comprobar que las pruebas sirven, rompí el código a propósito de cinco maneras, en una copia del proyecto, y ejecuté las pruebas. Las cinco roturas fueron detectadas:

| # | Rotura | Qué pasó |
|---|---|---|
| 1 | Quitar `this.pilaRehacer.vaciar()` de `_registrar` | `AssertionError: Paso 7: agregar C: pila rehacer`. Después de `agregar C`, la pila de rehacer conservaba `eliminar A` en vez de quedar vacía |
| 2 | Deshacer un `agregar` quitando "esa atención" por identidad (primera coincidencia) en vez de la última posición | `AssertionError: Deshacer agregar repetido: contenido incorrecto` |
| 3 | Deshacer un `eliminar` reinsertando siempre al inicio (ignorando la posición) | `AssertionError: Deshacer eliminar un nodo intermedio: contenido incorrecto` |
| 4 | `rehacer()` anota con `_registrar` en vez de apilar directo | `AssertionError: Paso 6: rehacer: pila rehacer`. Rehacer vaciaba la pila de rehacer y se perdía `eliminar A` |
| 5 | `Pila.apilar` con el orden invertido (`this.tope = nuevo;` antes de `nuevo.siguiente = this.tope;`) | `RangeError: Invalid array length` |

**La rotura 5, explicada:** con el orden invertido, `nuevo.siguiente = this.tope` ocurre cuando `this.tope` ya vale `nuevo`, así que el nodo queda apuntándose **a sí mismo**. La función de pruebas que recorre la cadena (`datosReales`) nunca llega a `null`: sigue agregando el mismo dato a un arreglo hasta que JavaScript se queda sin espacio y lanza `RangeError`. Es lo mismo que le pasaría a cualquier recorrido de la pila: un ciclo infinito.

### 9. Errores y riesgos detectados

No me apareció ningún error al ejecutar las pruebas por primera vez. Sí detecté cuatro riesgos **al diseñar** el `Editor` y los resolví antes de escribir el código; los dos primeros los comprobé con un experimento.

**Riesgo 1. Revertir por contenido falla con atenciones repetidas.** Mi primera idea era revertir buscando "esa atención" con una condición por identidad (`d => d === atencion`). Pero `ListaEnlazada.eliminar` quita la **primera** coincidencia. Comprobé con un script: en `[A, B, A]` (la misma atención A dos veces), `eliminar(d => d === A)` deja `[B, A]`. Entonces deshacer el último `agregar` habría quitado la A **equivocada**: el historial quedaría en un orden distinto al original.
- **Solución:** guardar la `posicion` en la acción y quitar o reinsertar **por posición** con `_enPosicion`. El experimento 2 muestra que la prueba lo detectaría.

**Riesgo 2. Un historial vacío que antes no existía.** Si la primera acción de una mascota es un `agregar` y se deshace, quitar solo la atención deja un historial vacío en el `Map`: el registro **no** queda exactamente como antes.
- **Solución:** el campo `creoHistorial`. Al deshacer, si esa acción creó el historial, se borra del `Map`.

**Riesgo 3. Anotar acciones que no cambiaron nada.** Un `eliminar` sin coincidencias o un `agregar` con datos inválidos no cambian el historial. Si se anotaran, `deshacer` "deshacería" algo que nunca ocurrió y `pilaRehacer` se vaciaría sin motivo.
- **Solución:** esos casos terminan antes de llamar a `_registrar`.

**Riesgo 4. Rehacer no debe contar como acción nueva.** Es el experimento 4: si `rehacer` usara `_registrar`, vaciaría la pila de rehacer en cada uso.

### 10. Límites

- **`_enPosicion` depende de un detalle de `ListaEnlazada`:** que `eliminar` e `insertarDespuesDe` llamen a la condición una vez por nodo, en orden desde la cabeza, y se detengan en el primero que devuelve `true`. Es lo que hace el código actual y lo que describe su comentario ("el primer nodo que cumpla la condición"), pero si se cambiara esa implementación habría que revisar `Editor`.
- **Solo se deshace lo hecho a través del `Editor`.** Si otro código modifica `editor.registro` directamente, las pilas dejan de coincidir con el historial.
- **El historial de acciones no tiene límite de tamaño.** Un editor real suele limitarlo; aquí no se pidió.
- **Las acciones guardan la referencia a la atención, no una copia.** Si alguien modificara el objeto después de agregarlo, deshacer y rehacer usarían el objeto ya modificado.

---------------
---

## MiniReto 8: Patitas v0.2, simulación integrada y corrección de errores

En este reto final integramos todas las estructuras construidas hasta ahora (`Cola`, `Pila`, `ListaEnlazada`, `RegistroClinico`, `Recepcion` y `Editor`) en una única simulación funcional de la mañana del sábado.

### 1. Simulación del error de la recepcionista (Instrucción 2)

Para probar la robustez del `Editor` en un entorno realista, la simulación incluye un bloque de código que simula un error humano. Cuando se atiende al primer paciente (Toby), ocurre lo siguiente en el código:
1. La recepcionista lo registra por error en una mascota llamada `"Mascota Fantasma"`.
2. El sistema detecta el error inmediatamente y ejecuta `editor.deshacer()`.
3. Finalmente, registra la atención en el historial correcto de `"Toby"`.

**¿Qué ocurre internamente con las estructuras?**
*   El `Editor` apila la acción `{ tipo: 'agregar', mascota: 'Mascota Fantasma', ... }` en `pilaDeshacer`.
*   Al llamar a `deshacer()`, el `Editor` lee esa acción, elimina la atención de la lista y, al notar que la lista queda vacía, **borra la entrada del `Map`** (evitando historiales vacíos).
*   La acción pasa a `pilaRehacer` y luego se registra la acción correcta para Toby.
*   Esto demuestra que el patrón de comandos reversibles no solo funciona en pruebas aisladas, sino dentro de un flujo de trabajo continuo.

### 2. Validación de seguridad en Recepción (Instrucción 4)

En `src/Recepcion.js`, el método `llamarSiguiente()` fue actualizado para manejar el caso borde de querer llamar a un paciente cuando no hay nadie.
*   Si las dos colas (`urgencias` y `generales`) están vacías, el sistema no lanza un error de tipo `undefined`.
*   En su lugar, imprime en consola un aviso amigable: `"⚠️ Aviso del sistema: Se intentó llamar al siguiente paciente, pero la sala está vacía."` y retorna `null`.

### 3. Tabla de Estructuras del Motor Patitas (Instrucción 5)

| Estructura | Principio | Uso en Patitas | Complejidad (Big O) |
| :--- | :--- | :--- | :--- |
| **Nodo** | Unidad básica | Guarda el dato y el puntero al siguiente nodo. | O(1) |
| **Lista Enlazada** | Secuencial | Almacena el historial clínico cronológico de cada mascota. | Agregar al final: O(1)<br>Buscar/Eliminar: O(n) |
| **Cola** | FIFO (First In, First Out) | Gestiona los turnos de llegada en la recepción (Urgencias y Generales). | Encolar/Desencolar: O(1) |
| **Pila** | LIFO (Last In, First Out) | Almacena las acciones para el Editor (Deshacer/Rehacer). | Apilar/Desapilar: O(1) |
| **Map (Diccionario)** | Clave-Valor | Asocia el nombre de la mascota con su Lista Enlazada de historial. | Búsqueda por clave: O(1) |
| **Editor** | Historial de Estados | Envuelve al RegistroClínico y usa dos Pilas para revertir o repetir acciones. | Deshacer/Rehacer: O(1) |

### 4. Resultados de la simulación integrada

Al ejecutar `node src/simulacion.js`, el sistema procesa la mañana, atiende a las 7 mascotas respetando la prioridad de urgencias (FIFO y Colas), y muestra el historial clínico actualizado en el `Map` del `Editor`, confirmando que las 7 atenciones quedaron en el lugar correcto y que "Mascota Fantasma" fue eliminada con éxito.
----------------------------------------------------------------
## MiniReto 9: catálogo de servicios con recursión

El catálogo de la clínica es un **objeto anidado**: cada categoría tiene `nombre`, `servicios` (arreglo de `{ nombre, precio }`) y `subcategorias` (arreglo de categorías con **esta misma forma**). Como cada subcategoría es una categoría más pequeña, el mismo código sirve para cualquier nivel. Eso es lo que permite la recursión sin saber de antemano cuántos niveles hay.

Las tres funciones están en `src/catalogo.js` y la prueba en `pruebas/catalogo.js`.

### 1. Diseño de cada función (escrito antes de programar)

| Función | Caso base | Reducción | Combinación |
|---|---|---|---|
| `contarServicios(categoria)` | Categoría **sin subcategorías**: el `for...of` no da ninguna vuelta y el resultado es solo `categoria.servicios.length`. Es un caso base **implícito** (no hay un `if` explícito). | Cada subcategoría es el mismo problema en una categoría más pequeña: `contarServicios(sub)`. | `servicios propios + suma de lo que devuelve cada subcategoría` |
| `listarCatalogo(categoria, nivel)` | Categoría sin subcategorías: imprime su nombre y sus servicios, y el `for...of` de subcategorías no hace nada. Implícito. | Cada subcategoría se lista con `nivel + 1`. | No devuelve valor: el resultado son las líneas impresas, en el orden en que se imprimen (primero la categoría, luego sus servicios, luego las subcategorías). |
| `profundidad(categoria)` | Categoría sin subcategorías: `mayorHijo` se queda en 0 y devuelve `1 + 0 = 1`. Implícito. | `profundidad(sub)` de cada subcategoría. | `1 + la MAYOR profundidad entre los hijos` (no la suma: interesa la rama más larga). |

**Decisiones de diseño**

- **`profundidad` cuenta la raíz como nivel 1.** Una categoría sin subcategorías tiene profundidad 1. Por eso el catálogo original da 3 (Patitas > Consultas > Especializada). La actividad no aclara si la raíz cuenta; elegí que sí y lo dejo escrito.
- **`nivel = 0` por defecto** en `listarCatalogo`, para poder llamarla como `listarCatalogo(catalogo)`.
- **Sangría de 2 espacios por nivel:** `"  ".repeat(nivel)`. Los servicios van un nivel más adentro que su categoría (`nivel + 1`).
- **Ciclos:** cada función tiene `for...of` sobre las subcategorías, y ese ciclo contiene la llamada recursiva. Ningún `for` está dentro de otro `for`: la profundidad la recorre la recursión, no ciclos anidados.

### 2. Resultados

Ejecución de `node catalogo.js` (carpeta `pruebas`):

```text
OK  contarServicios(catalogo) = 9
OK  contarServicios funciona en subcategorías y en el caso base (Consultas=4, Cirugías=3, Vacunas=2, vacía=0)
OK  listarCatalogo imprime la jerarquía completa con sangría y precios
OK  profundidad(catalogo) = 3 antes de agregar la subcategoría
OK  Tras agregar Oftalmología: contarServicios=10, profundidad=4 y el listado la incluye (código sin cambios)
OK  Ninguna función tiene ciclos anidados y las tres se llaman a sí mismas (recursión)
OK  La sangría se hace con " ".repeat(...)
```

Salida real de `listarCatalogo(catalogo)`:

```text
Patitas
  Consultas
    - Consulta general: $60.000
    - Consulta a domicilio: $90.000
    Especializada
      - Dermatología: $110.000
      - Cardiología: $130.000
  Cirugías
    Esterilización
      - Gata: $280.000
      - Perra: $350.000
    Limpieza dental
      - Con anestesia: $150.000
  Vacunas
    - Rabia: $45.000
    - Triple felina: $85.000
```

| Criterio | Resultado |
|---|---|
| `contarServicios(catalogo)` con el catálogo original | **9** (2 + 2 + 2 + 1 + 2) |
| `listarCatalogo(catalogo)` con sangría | Correcto (salida de arriba) |
| `profundidad(catalogo)` antes de agregar | **3** |
| Después de agregar "Oftalmología" en "Especializada" | `contarServicios` = **10**, `profundidad` = **4** |
| Ciclos anidados de profundidad fija | Ninguno (comprobado leyendo el código fuente) |

### 3. Paso 6: agregar una subcategoría sin cambiar el código

```javascript
especializada.subcategorias.push({
  nombre: "Oftalmología",
  servicios: [{ nombre: "Examen de la vista", precio: 120000 }],
  subcategorias: [],
});
```

Sin tocar ninguna función: `contarServicios` pasa de 9 a 10, `profundidad` pasa de 3 a 4 y `listarCatalogo` muestra "Oftalmología" con 3 niveles de sangría y su servicio con 4. Las funciones no saben cuántos niveles hay: cada una solo sabe tratar **una** categoría y delegar sus subcategorías a sí misma.

### 4. Traza de la pila de llamadas: `contarServicios(Cirugías)`

"Cirugías" no tiene servicios propios y tiene dos subcategorías: "Esterilización" (2 servicios) y "Limpieza dental" (1 servicio).

```text
> contarServicios("Cirugías")  servicios propios=0        (pila: Cirugías)
  > contarServicios("Esterilización")  propios=2          (pila: Cirugías, Esterilización)
  < devuelve 2                                            (Esterilización sale de la pila)
  total acumulado = 0 + 2 = 2                             (pila: Cirugías)
  > contarServicios("Limpieza dental")  propios=1         (pila: Cirugías, Limpieza dental)
  < devuelve 1                                            (Limpieza dental sale de la pila)
  total acumulado = 2 + 1 = 3                             (pila: Cirugías)
< devuelve 3                                              (pila vacía)
```

- **Máximo de llamadas apiladas a la vez: 2.** Esterilización y Limpieza dental nunca están en la pila al mismo tiempo: la primera termina y sale antes de que empiece la segunda.
- **Es una pila (LIFO):** la última llamada en entrar (Esterilización) es la primera en terminar, y recién entonces `Cirugías` retoma su ciclo donde lo había dejado. Es la misma estructura que `Pila.js` del MiniReto 7, pero administrada por JavaScript.
- Esta traza la escribí a mano y la comprobé con una ejecución instrumentada que imprime cada entrada y salida: coincidió línea por línea.

### 5. Errores y lecciones

- **Olvidar que la recursión necesita avanzar hacia el caso base.** Si el ciclo recorriera `categoria.subcategorias` pero llamara a `contarServicios(categoria)` en vez de `contarServicios(sub)`, la función se llamaría a sí misma con el mismo argumento para siempre y terminaría con `RangeError: Maximum call stack size exceeded` (la pila de llamadas se llena).
- **`profundidad` no se suma, se compara.** Sumar las profundidades de los hijos daría un número mayor al real cuando hay ramas paralelas; hay que quedarse con la mayor.
- **Lección:** en recursión sobre estructuras anidadas, primero se define qué hace la función con **una** categoría (caso base) y qué delega a las subcategorías (reducción), y luego cómo junta los resultados (combinación).
---------------------------------------------------------------------------------



---

# día 3 semana 2

## MiniReto 10: buscar un servicio y calcular un paquete

Cuatro funciones recursivas nuevas sobre el mismo catálogo del MiniReto 9: `buscarServicio`, `rutaDeServicio`, `precioPaquete` (que usa un auxiliar, `sumaPrecios`) y `serviciosEnRango`. Están en `src/catalogo.js` y se prueban en `pruebas/catalogos-busquedas.js`. Ninguna modifica el catálogo, y las tres del MiniReto 9 (`contarServicios`, `listarCatalogo`, `profundidad`) quedaron intactas.

### 1. Diseño de cada función (escrito antes de programar)

| Función | Caso base (cuándo parar) | Reducción (qué recibe la llamada recursiva) | Combinación (cómo reunir lo que devuelve cada rama) |
|---|---|---|---|
| `buscarServicio(categoria, nombre)` | Un servicio propio tiene ese nombre: devuelve ese objeto. O no quedan subcategorías por revisar: devuelve `null`. | `buscarServicio(sub, nombre)` para cada subcategoría. | La **primera** rama que devuelva algo distinto de `null` gana y se **propaga de inmediato**. Las demás ramas ya no se revisan. |
| `rutaDeServicio(categoria, nombre)` | El servicio está en esta categoría: devuelve `"esta categoría › servicio"`. O no se encuentra: `null`. | `rutaDeServicio(sub, nombre)` para cada subcategoría. | Cada categoría **antepone su nombre** al camino que recibió de su hija: `` `${categoria.nombre} › ${camino}` ``. Si la hija devolvió `null`, no hay camino y no se antepone nada. |
| `sumaPrecios(categoria)` (auxiliar) | Sin servicios ni subcategorías: devuelve 0 (caso base implícito: ningún ciclo da vueltas). | `sumaPrecios(sub)` para cada subcategoría. | `precios propios + suma de lo que devuelve cada subcategoría`. **Sin descuento.** |
| `precioPaquete(categoria)` | El de `sumaPrecios`. | El de `sumaPrecios`. | Llama a `sumaPrecios` y aplica el 10 % de descuento **una sola vez**, al final. |
| `serviciosEnRango(categoria, minimo, maximo)` | Sin servicios ni subcategorías: devuelve `[]`. | `serviciosEnRango(sub, minimo, maximo)` para cada subcategoría. | `servicios propios que cumplen` unidos con `concat` a los que devuelve cada subcategoría. Los dos límites **se incluyen** (`>=` y `<=`). |

### 2. Decisiones de diseño

- **`buscarServicio` devuelve el objeto original, no una copia.** Así quien llama puede comparar con `===` y ver el mismo `{ nombre, precio }` que está dentro del catálogo.
- **Hay que comprobar `!== null` antes de propagar.** Dentro del ciclo de subcategorías no se puede hacer `return buscarServicio(sub, nombre)` directamente: devolvería lo de la primera hija aunque fuera `null` y nunca revisaría las demás (ver sección 6).
- **`rutaDeServicio` devuelve un texto** con el separador ` › ` (como en la actividad: `Patitas › Cirugías › Esterilización › Gata`), o `null` si no existe. La actividad no dice si debe ser texto o arreglo; elegí texto porque así está escrito el ejemplo.
- **El nombre se compara exacto** (`===`): distingue mayúsculas y tildes. `"gata"` no encuentra `"Gata"`.
- **Con nombres repetidos se devuelve el primero** que se encuentra en el orden del catálogo (primero los servicios propios de la categoría y luego las subcategorías, de arriba abajo).
- **El descuento se aplica una sola vez, fuera de la recursión.** La suma de toda la rama se hace con `sumaPrecios` y `precioPaquete` descuenta al final. Si el descuento estuviera dentro de la recursión, cada nivel volvería a descontar lo que ya traía descontado.
- **Aritmética con enteros:** `(total * 90) / 100` en lugar de `total * 0.9`. Con los datos de este catálogo las dos formas dan el mismo resultado (lo comprobé: `780000 * 0.9` da `702000`), así que no es un arreglo de un error que haya visto. Es una precaución, porque `0.9` no se puede representar de forma exacta en binario y con otros totales podría aparecer un resto decimal.
- **El porcentaje es una constante** (`DESCUENTO_PAQUETE = 10`) y no un número suelto dentro de la fórmula.
- **`serviciosEnRango` devuelve los objetos originales** (no copias), en el orden del listado del catálogo.
- **Rango invertido** (`minimo > maximo`): no lanza error, devuelve `[]` porque ningún precio puede ser a la vez mayor que el mínimo y menor que el máximo.

### 3. Resultados

Ejecución de `node CATALOGOS-BUSQUEDAS.JS` (carpeta `pruebas`) **desde un clon limpio** del repositorio (`git clone` del repositorio público `patitas-motor` y luego `cd patitas-motor`, `cd pruebas`):

```text
OK  buscarServicio encuentra un servicio profundo (Gata) y devuelve el mismo objeto
OK  buscarServicio encuentra servicios cercanos a la raíz
OK  buscarServicio devuelve null: sin coincidencias, categoría vacía y rama equivocada
OK  buscarServicio propaga el primer resultado encontrado sin revisar las demás ramas
OK  rutaDeServicio: cada categoría antepone su nombre (Patitas › Cirugías › Esterilización › Gata)
OK  rutaDeServicio devuelve null si el servicio no existe o la categoría está vacía
OK  precioPaquete(Cirugías) = 702.000 (780.000 con 10 % de descuento una sola vez)
OK  Contraste: descuento doble daría 631.800, no 702.000
OK  precioPaquete: categoría vacía = 0, Vacunas = 117.000, catálogo completo = 1.170.000
OK  serviciosEnRango(80.000, 150.000) = 5 servicios (incluye el límite 150.000)
OK  serviciosEnRango incluye ambos límites (mínimo y máximo)
OK  serviciosEnRango devuelve [] sin coincidencias, en categoría vacía y con rango invertido
OK  Ninguna de las funciones modifica el catálogo
OK  Una subcategoría nueva se encuentra, se suma y se filtra sin cambiar las funciones
OK  buscarServicio, rutaDeServicio, sumaPrecios (usada por precioPaquete) y serviciosEnRango son recursivas
```

| Criterio de la actividad | Resultado |
|---|---|
| Ruta a "Gata" | `Patitas › Cirugías › Esterilización › Gata` |
| "Peluquería" (no existe) | `null` en `buscarServicio` y en `rutaDeServicio` |
| Servicios entre 80.000 y 150.000 COP (ambos límites incluidos) | **5**: Consulta a domicilio (90.000), Dermatología (110.000), Cardiología (130.000), Con anestesia (150.000) y Triple felina (85.000) |
| Paquete de Cirugías | **702.000 COP** (780.000 menos 10 %) |
| Categoría vacía | `buscarServicio` y `rutaDeServicio` devuelven `null`, `precioPaquete` devuelve 0 y `serviciosEnRango` devuelve `[]` |
| Servicio cercano a la raíz | "Rabia": ruta de 3 nombres, `Patitas › Vacunas › Rabia` |
| Servicio profundo | "Gata": ruta de 4 nombres, dentro de una categoría de nivel 3 |
| Búsqueda sin coincidencias | `null` / `[]` según la función |

Prueba adicional que no pedía la actividad: con una subcategoría nueva agregada bajo "Vacunas" ("Refuerzos" con "Refuerzo anual" a 80.000), las cuatro funciones la incluyen **sin cambiar el código**: la ruta es `Patitas › Vacunas › Refuerzos › Refuerzo anual`, el paquete de Vacunas pasa a 189.000 y el rango 80.000–150.000 pasa a 6 servicios.

Las pruebas del MiniReto 9 (`node catalogo.js`) siguen pasando después de modificar `src/catalogo.js`.

### 4. Trazas de las llamadas recursivas

**`rutaDeServicio(Patitas, "Gata")`** (comprobada con una ejecución instrumentada que imprime cada entrada y salida; coincidió línea por línea):

```text
> rutaDeServicio("Patitas", "Gata")
  > rutaDeServicio("Consultas", "Gata")
    > rutaDeServicio("Especializada", "Gata")
    < null                                          (no está en Especializada)
  < null                                            (no está en Consultas)
  > rutaDeServicio("Cirugías", "Gata")
    > rutaDeServicio("Esterilización", "Gata")
    < "Esterilización › Gata"                       (caso base: está en sus servicios propios)
  < "Cirugías › Esterilización › Gata"              (Cirugías antepone su nombre)
< "Patitas › Cirugías › Esterilización › Gata"      (Patitas antepone su nombre)
```

- La rama de "Vacunas" **nunca se visita**: Cirugías ya devolvió algo distinto de `null` y Patitas propagó el resultado sin seguir.
- Máximo de llamadas apiladas a la vez: **3** (Patitas, Cirugías y Esterilización). Coincide con la profundidad del catálogo (`profundidad(catalogo)` = 3).
- Con "Peluquería" la traza recorre **todas** las categorías (Patitas, Consultas, Especializada, Cirugías, Esterilización, Limpieza dental y Vacunas), cada una devuelve `null` y el resultado final es `null`. Es el peor caso.

**`precioPaquete(Cirugías)`:** "Cirugías" no tiene servicios propios y tiene dos subcategorías.

| Llamada | Servicios propios | Lo que devuelve `sumaPrecios` |
|---|---|---|
| `sumaPrecios(Esterilización)` | Gata 280.000 + Perra 350.000 | 630.000 |
| `sumaPrecios(Limpieza dental)` | Con anestesia 150.000 | 150.000 |
| `sumaPrecios(Cirugías)` | 0 propios + 630.000 + 150.000 | **780.000** |

`precioPaquete` aplica el descuento una vez: 780.000 × 90 / 100 = **702.000 COP**.

**Contraste numérico: qué pasa si se descuenta dos veces**

| Forma | Cuenta | Resultado |
|---|---|---|
| Correcta: sumar todo y descontar una vez | (280.000 + 350.000 + 150.000) × 0,9 | **702.000 COP** |
| Incorrecta: descontar en las hijas y otra vez en Cirugías | ((630.000 + 150.000) × 0,9) × 0,9. Es decir: Esterilización 630.000 × 0,9 = 567.000, Limpieza dental 150.000 × 0,9 = 135.000, suma 702.000, y Cirugías vuelve a descontar 702.000 × 0,9 | **631.800 COP** |

La diferencia es de 70.200 COP (un 10 % extra de descuento que nadie ofreció). Pasa porque cada nivel de la recursión vuelve a aplicar el descuento sobre algo que ya lo traía. Por eso el descuento va fuera de la recursión.

### 5. Complejidad

Sea **n** el total de nodos del catálogo (categorías + servicios) y **h** la profundidad (máximo de categorías anidadas).

| Función | Tiempo | Espacio | Justificación |
|---|---|---|---|
| `buscarServicio` | O(n) en el peor caso | O(h) | En el peor caso (el servicio no existe) se visitan todas las categorías y todos los servicios. Si el servicio está en una rama temprana, se detiene antes. El espacio extra es la pila de llamadas: como mucho h llamadas a la vez. |
| `rutaDeServicio` | O(n) en el peor caso | O(h) pila + el texto de la ruta | Igual que `buscarServicio`; además construye un texto que mide más o menos h nombres. |
| `sumaPrecios` / `precioPaquete` | O(n) | O(h) | Visita cada categoría y cada servicio exactamente una vez. |
| `serviciosEnRango` | O(n + k·h) con k coincidencias | O(h) pila + O(k) resultado | Visita los n nodos una vez. Además `concat` copia el arreglo parcial en cada nivel por el que sube, así que cada coincidencia puede copiarse hasta h veces. Con un catálogo pequeño no se nota. |

Ninguna función tiene ciclos anidados de profundidad fija: la profundidad la recorre la recursión.

### 6. Errores que evité y comprobé

Escribí versiones erróneas a propósito y las ejecuté para ver el síntoma real:

| Error | Síntoma real | Causa |
|---|---|---|
| En `rutaDeServicio`, devolver lo de la primera hija sin comprobar `null` (`return` dentro del ciclo de subcategorías) | Para "Gata" devolvió `Patitas › Consultas › null` | La primera subcategoría (Consultas) no tiene a "Gata", devuelve `null`, y ese `null` se usa como si fuera un camino. Nunca se revisan Cirugías ni Vacunas. |
| Límites exclusivos (`precio > 80000 && precio < 150000`) en `serviciosEnRango` | Devolvió **4** servicios en vez de 5: falta "Con anestesia" (150.000) | El precio de ese servicio es justo el límite superior. Para incluir los dos extremos hay que usar `>=` y `<=`. |
| Descontar en cada rama (descuento doble) | `precioPaquete(Cirugías)` dio **631.800** en vez de 702.000 | El 10 % se aplica en las hijas y otra vez en la madre. |

**Lección:** en una búsqueda recursiva, la llamada a la hija devuelve un resultado que hay que **inspeccionar** (`!== null`) antes de decidir si se propaga o se sigue con la siguiente rama. Y cuando una operación (como el descuento) debe ocurrir una sola vez, no puede estar dentro de la recursión.

### 7. Límites

- Las funciones **no validan sus argumentos**: si `categoria` fuera `null` o no tuviera `servicios` y `subcategorias`, lanzarían un `TypeError` de JavaScript. Todas las categorías del catálogo tienen esa forma.
- `buscarServicio` y `rutaDeServicio` distinguen mayúsculas y tildes (`"Peluqueria"` sin tilde no es lo mismo que `"Peluquería"`).
- Con dos servicios del mismo nombre solo se encuentra el primero.
- `rutaDeServicio` devuelve un texto; para recorrer cada nombre por separado habría que dividirlo por ` › ` o cambiar la función para que devuelva un arreglo.
- La profundidad probada es de 4 niveles. No probé un catálogo de miles de niveles; en Node una recursión muy profunda puede terminar en `RangeError: Maximum call stack size exceeded` (la misma pila de llamadas que se vio en el MiniReto 9).

# ---------------------------------------------------------------------------------

## MiniReto 11: recorrer el historial con llamadas recursivas

Cuatro operaciones recursivas nuevas en `ListaEnlazada` (`src/ListaEnlazada.js`): `tamanioRecursivo()`, `costoTotalRecursivo()`, `buscarRecursivo(condicion)` e `imprimirAlReves()`. Cada método público llama a una **auxiliar que recibe un nodo** (`_tamanioDesde`, `_costoDesde`, `_buscarDesde`, `_alRevesDesde`). Las pruebas están en `pruebas/recursion.js` (comparación con las versiones iterativas) y `pruebas/recursion-limite.js` (la prueba **separada** de 100.000 atenciones). Además agregué `imprimirAlRevesIterativo()` como equivalente iterativo, para poder comparar.

### 1. Diseño de cada función (escrito antes de programar)

| Auxiliar | Caso base (cuándo parar) | Reducción (qué recibe la llamada recursiva) | Combinación |
|---|---|---|---|
| `_tamanioDesde(nodo)` | `nodo === null` devuelve **0** | `nodo.siguiente` | `1 + lo que devuelve el resto de la cadena` |
| `_costoDesde(nodo)` | `nodo === null` devuelve **0** | `nodo.siguiente` | `costo de este nodo + lo que devuelve el resto` (sin costo suma 0) |
| `_buscarDesde(nodo, condicion)` | `nodo === null` devuelve **`null`** (llegó al final sin encontrarlo) | `nodo.siguiente` | Si este nodo cumple la condición, devuelve su dato y **no baja más**. Si no, devuelve lo que devuelva el resto. |
| `_alRevesDesde(nodo, visitar)` | `nodo === null` no hace nada (`return`) | `nodo.siguiente` | **Primero** baja hasta el final y **después**, al regresar de la llamada, visita este nodo. No devuelve valor. |

**Trazas a mano (comprobadas con una ejecución instrumentada)**

`tamanioRecursivo()` con Mía (2 atenciones): `1 + (1 + 0) = 2`.

`imprimirAlReves()` con Lola:

```text
> baja a: Vacunación anual
  > baja a: Control de peso
    > baja a: Limpieza dental
      > (nodo null) -> return
    < regresa y VISITA: Limpieza dental
  < regresa y VISITA: Control de peso
< regresa y VISITA: Vacunación anual
```

Sale: Limpieza dental, Control de peso, Vacunación anual (la más reciente primero), **sin arreglo ni pila explícita**: la pila es la de llamadas de JavaScript. Si se visitara el nodo **antes** de la llamada recursiva (`console.log` primero y `_alRevesDesde(nodo.siguiente)` después), saldría en el orden normal (Vacunación, Control, Limpieza). Lo único que cambia entre "al derecho" y "al revés" es **en qué línea** está el `console.log` respecto a la llamada.

**Por qué la pila de llamadas hace ese trabajo por ti** (explicación pedida en el paso 2)

1. Cada vez que una función llama a otra, JavaScript guarda en la **pila de llamadas** un marco con lo que la función que queda esperando necesita para continuar: sus datos (`nodo`, `visitar`) y **la línea por la que debe seguir** cuando la llamada regrese.
2. Al bajar por la cadena, cada llamada a `_alRevesDesde` deja su marco pendiente. Los marcos se apilan **en el orden de la lista**: el de Vacunación anual queda abajo y el de Limpieza dental arriba.
3. Una pila es **LIFO** (el último en entrar es el primero en salir). Cuando se llega a `nodo === null`, esa llamada termina, JavaScript reanuda el marco de arriba (Limpieza dental) **justo en la línea `visitar(nodo.dato)`**, luego el de Control de peso y por último el de Vacunación anual.
4. Entonces el orden inverso sale solo: lo que se guardó en el orden de la lista se saca en el orden contrario. Es el mismo trabajo que en el MiniReto 7 hacía mi clase `Pila` (con `apilar` y `desapilar`), pero aquí lo hace JavaScript con su propia pila, así que no hace falta arreglo, ni `Pila`, ni ciclo.
5. No es gratis: cada marco ocupa memoria de esa pila, que es pequeña. Con n nodos hay O(n) marcos pendientes, y por eso con 100.000 se agota (ver la sección 4).

**La misma pila vista en `tamanioRecursivo()` con Lola (3 nodos):**

```text
_tamanioDesde(Vacunación)        espera: 1 + ?        (pila: 1 marco)
  _tamanioDesde(Control)         espera: 1 + ?        (pila: 2 marcos)
    _tamanioDesde(Limpieza)      espera: 1 + ?        (pila: 3 marcos)
      _tamanioDesde(null)  -> 0                       (caso base; pila: 4 marcos = n + 1)
    Limpieza:    1 + 0 = 1
  Control:       1 + 1 = 2
Vacunación:      1 + 2 = 3
```

Con n nodos la pila llega a **n + 1 marcos** a la vez. De ahí sale el O(n) de memoria de la recursión.

### 2. Decisiones de diseño

- **Las auxiliares reciben un nodo** y no usan ningún ciclo: lo único que avanza es `nodo.siguiente`.
- **`tamanioRecursivo` cuenta visitando nodos** y no lee `this.tamano`. Así se puede comparar contra el campo guardado. La actividad lo llama `tamanioRecursivo` (con "i"); el resto de mi clase usa `tamano`, así que lo dejé con el nombre de la guía.
- **`costoTotalRecursivo` suma 0 si falta el costo** (`nodo.dato?.costo ?? 0`): no produce `NaN`. La atención de Mía con costo 0 cuenta como atención y suma 0 al dinero.
- **`buscarRecursivo` valida la condición al inicio** (igual que `buscar`), así el error salta aunque la lista esté vacía.
- **`imprimirAlReves` imprime el motivo por defecto** y acepta una función opcional (`visitar`) para decidir qué hacer con cada atención. Lo usé para probarla sin depender de lo que sale por consola.
- **Las versiones recursivas no modifican la lista.**
- **Agregué `imprimirAlRevesIterativo()` para poder comparar.** La actividad pide comparar cada versión recursiva con su equivalente iterativo, y para imprimir al revés no existe uno simple sin estructura auxiliar: en una lista simple no se puede retroceder desde la cola. La versión iterativa copia los datos a un arreglo (`aArreglo()`) y lo recorre de atrás hacia adelante. Es un método **aparte**: `imprimirAlReves()` sigue sin arreglos ni pilas explícitas, como pide el requisito.
- **Equivalentes iterativos de las otras tres:** `buscar` y `recorrer` (ya existían desde el MiniReto 2 y 3), el contador `tamano` y un conteo con `while` que escribí en la prueba.

### 3. Resultados de las pruebas

`node recursion.js` (carpeta `pruebas`):

```text
OK  Lola: tamanio=3, costo=$275.000, buscar coincide con la versión iterativa
OK  Toby: tamanio=3, costo=$265.000, buscar coincide con la versión iterativa
OK  Mía: tamanio=2, costo=$280.000, buscar coincide con la versión iterativa
OK  Mía: la atención de costo 0 cuenta (2 atenciones) y suma 0; sin vacunación -> null
OK  buscarRecursivo devuelve la PRIMERA coincidencia (como buscar)
OK  Lista vacía: tamanio 0, costo 0, buscar null e imprimirAlReves no imprime nada
OK  Un solo nodo: tamanio 1, costo 85.000, busca y se imprime bien
OK  Una atención sin costo suma 0 (sin NaN)
OK  imprimirAlReves(Lola): Limpieza dental -> Control de peso -> Vacunación anual
OK  imprimirAlReves coincide con aArreglo().reverse() para Lola, Toby y Mía
OK  imprimirAlReves por defecto imprime los motivos de Toby de la más reciente a la más antigua
OK  buscarRecursivo e imprimirAlReves rechazan algo que no sea función
OK  Listas de 0, 1, 2, 3, 10, 50, 200 y 1.000 atenciones: recursivo == iterativo en las cuatro operaciones
OK  Los cuatro métodos públicos llaman a una auxiliar recursiva y no hay ciclos
OK  imprimirAlReves no usa arreglos ni pilas explícitas (solo la pila de llamadas)
OK  Todas las auxiliares paran con nodo === null
OK  Después de eliminar, tamanioRecursivo y tamano siguen coincidiendo
OK  imprimirAlReves (recursiva) y imprimirAlRevesIterativo dan el mismo orden en Lola, Toby y Mía
OK  Las dos versiones de imprimir al revés coinciden también en listas de 0 a 1.000 atenciones
OK  imprimirAlRevesIterativo usa un arreglo auxiliar y no llama a la recursiva
OK  La alternativa O(n²) sin arreglo ni recursión da el mismo orden (se descarta por su costo)
```

Salida de mi terminal (Node v26.12.0): las 21 comprobaciones pasaron.

| Mascota | Atenciones | Costo total (iterativo = recursivo) | Primera vacunación (`buscar` = `buscarRecursivo`) | Orden de `imprimirAlReves` (motivos) |
|---|---|---|---|---|
| Lola | 3 | $275.000 | 02/02 Vacunación anual | Limpieza dental, Control de peso, Vacunación anual |
| Toby | 3 | $265.000 | 05/04 Vacunación anual | Vacunación anual, Radiografía de pata, Consulta por cojera |
| Mía | 2 | $280.000 | `null` (sin registro) | Control posquirúrgico, Esterilización |

Las pruebas de los MiniRetos 1 al 10 siguen pasando después de modificar `ListaEnlazada.js`.

### 4. Prueba separada: 100.000 atenciones

`node recursion-limite.js` construye una lista de 100.000 atenciones (con un ciclo) y llama a `tamanioRecursivo()`. La prueba **captura** el error y lo registra, para que el programa termine con normalidad. Lo que ocurrió en mi computador (Node v26.12.0):

```text
Node v26.12.0 | Prueba con 100.000 atenciones
======================================================================
Lista construida: tamano guardado = 100.000
1) tamanioRecursivo() lanzó RangeError: Maximum call stack size exceeded
   ¿es un RangeError? true
2) Después del intento: tamano guardado = 100.000, conteo iterativo = 100.000, cola.siguiente = null
3) costoTotalRecursivo(): RangeError: Maximum call stack size exceeded
3) buscarRecursivo(sin coincidencia): RangeError: Maximum call stack size exceeded
3) imprimirAlReves(sin imprimir): RangeError: Maximum call stack size exceeded
4) Versión con acumulador (llamada en posición de cola): RangeError: Maximum call stack size exceeded
5) Conteo iterativo (while): 100.000
   obtenerTamano() (campo guardado): 100.000
6) Máximo aproximado de nodos que aguanta tamanioRecursivo en 3 corridas: 9.410, 13.857, 13.857 (precisión de ±100)
```

**Cómo se lee**

- **Por qué falla:** cada llamada recursiva queda **pendiente** (espera el resultado de la siguiente para sumarle 1), así que hay una llamada apilada por nodo. Con 100.000 nodos se necesitan 100.000 llamadas a la vez, y la pila de llamadas de Node tiene un tamaño limitado. Cuando se agota, lanza `RangeError: Maximum call stack size exceeded`.
- **Relación con la memoria O(n):** la recursión necesita **O(n) de memoria de pila** (n + 1 marcos a la vez, ver la sección 1), y esa pila es mucho más pequeña que la memoria normal del programa. Por eso un O(n) que en el heap sería inofensivo aquí termina en `RangeError`.
- **El error no daña los datos:** después del `RangeError`, `tamano` y el conteo iterativo siguen valiendo 100.000 y `cola.siguiente` sigue en `null`. Las operaciones recursivas **solo leen**.
- **Fallan las cuatro** operaciones recursivas (tamaño, costo, búsqueda sin coincidencia e imprimir al revés), porque las cuatro apilan una llamada por nodo.
- **Escribir la llamada en posición de cola no lo arregla** (punto 4): una versión con acumulador, donde la llamada recursiva es lo último que se hace, también falló. En mi ejecución Node no optimizó esas llamadas.
- **El límite exacto no es fijo:** en tres corridas dio 9.410, 13.857 y 13.857 nodos. La primera corrida dio menos que las otras dos; mi hipótesis, que no comprobé, es que la función todavía no estaba optimizada por el motor y sus marcos eran más grandes. El límite depende de la versión de Node, de la memoria de pila disponible y de si el motor ya optimizó la función. Por eso es un rango y no un número exacto.

### 5. Tabla de complejidad y medición: versión iterativa vs versión recursiva

**n** es el número de atenciones. **Pila** es la pila de llamadas (una llamada pendiente por nodo; en V8 mide 984 KB por defecto). **Heap** es la memoria dinámica normal del programa, mucho más grande que la pila.

**Complejidad de tiempo y de memoria de cada operación**

| Operación | Versión | Tiempo | Memoria extra | Con 100.000 atenciones |
|---|---|---|---|---|
| Tamaño | Iterativa A: campo guardado, `obtenerTamano()` | **O(1)** | O(1) | 0,00001 ms |
| Tamaño | Iterativa B: contar con `while` | O(n) | O(1) | 0,34 ms |
| Tamaño | Recursiva: `tamanioRecursivo()` | O(n) | **O(n) en la pila** | **RangeError** |
| Costo total | Iterativa: `recorrer` con acumulador | O(n) | O(1) | 0,62 ms |
| Costo total | Recursiva: `costoTotalRecursivo()` | O(n) | **O(n) en la pila** | **RangeError** |
| Buscar | Iterativa: `buscar` (`while`) | O(n) en el peor caso | O(1) | 0,69 ms (sin coincidencia) |
| Buscar | Recursiva: `buscarRecursivo()` | O(n) en el peor caso | O(k) en la pila, con k = posición donde lo encuentra (O(n) si no existe) | **RangeError** (sin coincidencia) |
| Imprimir al revés | Iterativa con arreglo auxiliar: `imprimirAlRevesIterativo()` | O(n) | **O(n) en el heap** | terminó (100.000 visitadas) |
| Imprimir al revés | Iterativa sin estructura auxiliar (ciclo dentro de ciclo) | O(n²) | O(1) | no medida: haría unos 5.000 millones de pasos |
| Imprimir al revés | Recursiva: `imprimirAlReves()` | O(n) | **O(n) en la pila** | **RangeError** |

**Tiempo medido** (milisegundos por llamada, en mi computador con Node v26.12.0). Con n = 100.000 las recursivas no se pueden medir porque lanzan `RangeError`.

| Operación y versión | n = 1.000 | n = 5.000 | n = 100.000 |
|---|---|---|---|
| Tamaño, campo guardado | 0,00002 | 0,00001 | 0,00001 |
| Tamaño, `while` | 0,00155 | 0,00707 | 0,34090 |
| Tamaño, recursiva | 0,00935 | 0,04601 | RangeError |
| Costo, `recorrer` | 0,00359 | 0,00988 | 0,61745 |
| Costo, recursiva | 0,01087 | 0,04700 | RangeError |
| Buscar, `while` | 0,00295 | 0,00646 | 0,69482 |
| Buscar, recursiva | 0,00973 | 0,04302 | RangeError |
| Imprimir al revés, con arreglo | 0,01423 | 0,05826 | terminó |
| Imprimir al revés, recursiva | 0,01165 | 0,05122 | RangeError |

Los tiempos cambian de una ejecución a otra y de un computador a otro; me sirven para comparar órdenes de magnitud, no como valores exactos.

**Memoria medida o estimada** (de `node recursion-limite.js`, secciones 6 y 9)

| Qué se mide | Valor | Cómo se obtuvo |
|---|---|---|
| Tamaño de la pila de V8 por defecto | 984 KB | valor de `--stack-size` que muestra `node --v8-options` (comprobado en Node v22.23.5). 
| Llamadas apiladas antes del `RangeError` en `tamanioRecursivo` | de 9.410 a 13.857 | búsqueda binaria, 3 corridas, precisión de ±100 |
| Bytes por llamada recursiva | **estimación:** unos 73 a 107 | 984 KB ÷ llamadas apiladas |
| Pila necesaria para 100.000 llamadas | **estimación:** de 7,0 a 10,2 MB, frente a 984 KB disponibles | cálculo con la estimación anterior |
| Arreglo auxiliar de `imprimirAlRevesIterativo` con 100.000 referencias | **teórico:** unos 781 KB finales (8 bytes por referencia). Medido: +2.710 KB de `heapUsed`, que incluye basura temporal del crecimiento del arreglo | `process.memoryUsage().heapUsed`, mediana de 7 mediciones |

**Cómo se lee la tabla**

- **Tamaño:** el campo guardado no cambia con n (0,00001 a 0,00002 ms en todos los tamaños), mientras que contar crece con n (de 0,0016 a 0,34 ms). Es la diferencia entre O(1) y O(n) para la misma respuesta.
- **Tamaño, costo y búsqueda:** las dos versiones tienen el **mismo O(n) de tiempo**. La diferencia real está en la memoria (O(1) frente a O(n) de pila) y en el tiempo constante. Con n = 5.000 la recursiva tardó 6,5 veces más en el tamaño (0,046 contra 0,0071), 4,8 veces más en el costo (0,047 contra 0,0099) y 6,7 veces más en buscar (0,043 contra 0,0065). Con n = 1.000 tardó 6,0, 3,0 y 3,3 veces más.
- **Imprimir al revés es el caso contrario:** la versión recursiva fue algo **más rápida** que la del arreglo (0,051 contra 0,058 ms con n = 5.000, unos 12 % menos; 0,0117 contra 0,0142 con n = 1.000), porque la iterativa tiene que crear y llenar un arreglo. Pero es la única que se cae con 100.000.
- **"O(n) de memoria" no pesa igual en todos los lugares.** El O(n) de la pila se agota hacia los 9.400 a 13.900 nodos porque la pila mide 984 KB. El O(n) del arreglo vive en el heap y con 100.000 referencias ocupa menos de 1 MB teórico, así que funciona.

### 6. Qué versión dejo como oficial en el motor, por operación

| Operación | Versión oficial | Justificación |
|---|---|---|
| Tamaño | **Campo `tamano`** (`obtenerTamano()`) | Cuesta O(1) y no depende de n (0,00001 ms con 100.000 atenciones). Se actualiza en cada inserción y eliminación, y las pruebas de los MiniRetos 2 y 3 comprueban que coincide con los nodos reales. Contarlo (con `while` o con recursión) da la misma respuesta con O(n), y la recursiva además gasta O(n) de pila y falla con 100.000. |
| Costo total | **Iterativa** (`recorrer` con acumulador) | Mismo O(n) de tiempo, pero O(1) de memoria extra. Funcionó con 100.000 (0,62 ms) y con 5.000 fue unas 4,8 veces más rápida. Es la que ya usa `reporte.js`. |
| Buscar | **Iterativa** (`buscar`) | Mismo argumento: O(1) de memoria extra frente a una llamada apilada por nodo visitado. Funcionó con 100.000 (0,69 ms) y con 5.000 fue unas 6,7 veces más rápida. En el peor caso (el dato no existe) la recursiva recorre toda la cadena y se cae con 100.000. Es la que ya usa `reporte.js`. |
| Imprimir en orden inverso | **`imprimirAlRevesIterativo()`** (arreglo auxiliar) | Es la única versión simple que terminó con 100.000 atenciones. Su costo extra es O(n) de memoria en el heap, unos 0,8 MB teóricos con 100.000 referencias. La recursiva falla desde unos 9.400 a 13.900 nodos y la que no usa estructuras (ciclo dentro de ciclo) cuesta O(n²). La recursiva queda como versión didáctica y es correcta para historiales cortos. |

**Decisión de fondo:** la recursión encaja bien cuando la profundidad de la recursión es **pequeña y acotada**, como en el catálogo del MiniReto 9, que tiene 3 o 4 niveles. En una lista enlazada la profundidad es **n**, y n puede crecer sin límite. Por eso, para recorrer cadenas largas elijo el ciclo, y para tamaño elijo el contador.

Si el historial de una mascota rara vez pasa de unos cientos de atenciones, la versión recursiva de `imprimirAlReves` también sería defendible por su simplicidad. En ese caso conviene dejar escrito el límite aproximado (unos 9.400 a 13.900 nodos en mi computador). Elegí la iterativa porque el motor no debería caerse si algún día una lista crece más de lo previsto.

### 7. Errores y lecciones

- **Sin caso base la recursión no termina:** si `_tamanioDesde` no comprobara `nodo === null`, intentaría leer `null.siguiente` y lanzaría `TypeError: Cannot read properties of null`.
- **El orden de las líneas lo cambia todo:** en `_alRevesDesde`, poner la visita **antes** o **después** de la llamada recursiva produce el orden normal o el inverso (comprobado ejecutando las dos versiones).
- **`RangeError` no es un error de lógica, es un límite:** el código es correcto, pero la pila se agota. Se arregla cambiando de enfoque (iterar), no corrigiendo una línea.
- **Escribir la llamada "al final" no basta para evitarlo:** en Node la versión con acumulador también falló con 100.000.
- **Contar no es lo mismo que leer el contador:** `tamanioRecursivo()` cuesta O(n) y `obtenerTamano()` cuesta O(1) para la misma respuesta.
- **Lección:** la recursión sobre una lista enlazada es elegante para listas cortas, pero su costo en pila crece con n. Antes de usarla hay que preguntarse cuánto puede crecer la entrada.


### 8. Límites

- Los tiempos y el límite aproximado de la pila son de **una sola máquina y una versión de Node** (v26.12.0 en mi computador). No son valores universales.
- Los bytes por llamada son una **estimación** (984 KB de pila divididos entre las llamadas apiladas), no una medición directa. El valor de 984 KB está comprobado en Node v22.23.5, no en Node v26.12.0. El aumento de `heapUsed` del arreglo auxiliar es ruidoso y incluye basura temporal; los 781 KB son un valor teórico (8 bytes por referencia).
- No medí el tiempo de la alternativa O(n²) para imprimir al revés con 100.000 atenciones (serían unos 5.000 millones de pasos); solo comprobé con listas cortas que da el mismo orden.
- `imprimirAlReves()` imprime solo el motivo por defecto, como en el ejemplo de la actividad. Para ver otras columnas hay que pasarle una función.
- `buscarRecursivo` devuelve la **primera** coincidencia, igual que `buscar`. No resuelve el problema de la **última** vacunación (MiniReto 4).

# ------------------------------------------------------


---

# día 4 semana 2

## MiniReto 12: Patitas v1.0, integración, pruebas y documentación

Último reto de la semana: integrar los historiales, la recepción, el editor y el catálogo en una demostración final con un solo comando, organizar el código en carpetas, escribir las pruebas finales, documentar el producto y lanzar la versión **v1.0**.

### 1. Qué se entrega

| Entregable | Archivo | Qué hace |
|---|---|---|
| Demostración | `demo.js` (raíz) | `node demo.js` muestra las cinco secciones: catálogo, simulación de la mañana, deshacer y rehacer, historiales finales y búsqueda de un servicio con ruta y precio de paquete |
| Pruebas finales | `pruebas/todo.js` | `node pruebas/todo.js` ejecuta 28 pruebas (caso normal y caso borde de cada estructura) y escribe `OK` o `FALLA` por cada una. Termina con código 1 si alguna falla |
| README de producto | `README.md` | Descripción, estructuras y su uso en Patitas, cómo ejecutar, organización de carpetas y tabla de complejidades |
| Bitácora | `Bitacora.md` | Este documento: los 12 MiniRetos y el cierre |
| Scripts | `package.json` | `npm run demo`, `npm test`, `npm run test:retos`, `npm run medir:cola`, `npm run medir:recursion` (sin dependencias) |

### 2. Reorganización de `src/` en carpetas

Antes, todos los módulos estaban sueltos en `src/`. Ahora se separan por **lo que son**:

- `src/estructuras/`: estructuras genéricas que no saben nada de veterinaria (`Nodo`, `ListaEnlazada`, `Cola`, `Pila`).
- `src/dominio/`: lógica de la clínica, construida sobre las estructuras (`RegistroClinico`, `Recepcion`, `Editor`, `catalogo`, `simulacion`, `reporte`).

```text
                 demo.js                      pruebas/todo.js
                    |                               |
        +-----------+-------------------------------+
        |
        v
  src/dominio/                          src/estructuras/
  +--------------------------+          +---------------------------+
  | simulacion ──> Recepcion ─────────> | Cola ─────────┐           |
  |      |                   |          |               v           |
  |      └──────> Editor ───────────────> Pila ───────> Nodo        |
  |                 |        |          |               ^           |
  |                 v        |          |               |           |
  |          RegistroClinico ─────────> | ListaEnlazada ┘           |
  | catalogo (objetos        |          +---------------------------+
  |  anidados + recursión)   |
  +--------------------------+
  Regla: dominio/ usa estructuras/; estructuras/ nunca usa dominio/.
```

**Cambios de rutas**

| Antes | Ahora |
|---|---|
| `src/nodo.js` | `src/estructuras/Nodo.js` |
| `src/ListaEnlazada.js` | `src/estructuras/ListaEnlazada.js` |
| `src/Cola.js` (o `cola.js`) | `src/estructuras/Cola.js` |
| `src/Pila.js` | `src/estructuras/Pila.js` |
| `src/RegistroClinico.js` | `src/dominio/RegistroClinico.js` |
| `src/recepcion.js` | `src/dominio/Recepcion.js` |
| `src/editor.js` | `src/dominio/Editor.js` |
| `src/catalogo.js` | `src/dominio/catalogo.js` |
| `src/simulacion.js` | `src/dominio/simulacion.js` |
| `src/reporte.js` | `src/dominio/reporte.js` |

Los `require` se actualizaron en las 12 pruebas anteriores y en los módulos. Dos rutas más que dependían de la ubicación: `CATALOGO.js` y `CATALOGOS-BUSQUEDAS.JS` leen `src/dominio/catalogo.js` con `fs.readFileSync`. Los comandos de los retos anteriores que decían `node simulacion.js` (carpeta `src`) ahora son `node src/dominio/simulacion.js`, y `node src/reporte.js` es `node src/dominio/reporte.js`.

**Problema de mayúsculas que corregí (importante para clonar en otro sistema).** Los archivos se llamaban `nodo.js`, `Cola.js`, `recepcion.js`, `editor.js`, pero algunos `require` los pedían con otra capitalización (`require("./Nodo")`, `require("../src/cola")`, `require("./Cola")`...). En Windows funciona porque no distingue mayúsculas de minúsculas; en Linux y macOS falla con `Cannot find module`. Ahora **cada archivo se llama exactamente como lo piden los `require`**: las clases con mayúscula inicial (`Nodo.js`, `Cola.js`, `Editor.js`, `Recepcion.js`) y los módulos de funciones en minúscula (`catalogo.js`, `simulacion.js`, `reporte.js`). Es un requisito para el criterio "el repositorio se puede clonar y ejecutar desde cero".

### 3. Resultados

`node pruebas/todo.js` (Node v22.23.5, Linux):

```text
PRUEBAS FINALES DE PATITAS v1.0

-- Nodo
OK     Nodo (normal): guarda el dato y empieza sin siguiente
OK     Nodo (borde): dos nodos se enlazan y un enlace perdido corta la cadena
-- ListaEnlazada
OK     ListaEnlazada (normal): agregar al final y al inicio mantiene el orden
OK     ListaEnlazada (normal): buscar e insertarDespuesDe
OK     ListaEnlazada (borde): eliminar el único nodo deja cabeza y cola en null
OK     ListaEnlazada (borde): eliminar la cola mueve la cola al nodo anterior
OK     ListaEnlazada (borde): lista vacía, dato inexistente y condición inválida
OK     ListaEnlazada (normal): versiones recursivas coinciden con las iterativas
OK     ListaEnlazada (borde): recursivas con lista vacía y 100.000 nodos (RangeError)
-- Cola
OK     Cola (normal): el primero en entrar es el primero en salir (FIFO)
OK     Cola (borde): desencolar en cola vacía devuelve null
OK     Cola (borde): sacar el último deja frente y final en null y sigue usable
-- Pila
OK     Pila (normal): el último en entrar es el primero en salir (LIFO)
OK     Pila (borde): desapilar en pila vacía devuelve null
OK     Pila (borde): vaciar deja la pila vacía y utilizable
-- RegistroClinico (Map + ListaEnlazada)
OK     RegistroClinico (normal): cada mascota tiene su propio historial
OK     RegistroClinico (borde): mascota inexistente, nombre vacío y atención inválida
-- Recepcion (dos colas)
OK     Recepcion (normal): urgencias antes que generales, FIFO dentro de cada tipo
OK     Recepcion (borde): sala vacía devuelve null y los tipos inválidos se rechazan
-- Simulación de la mañana
OK     Simulación (normal): orden de atención y promedios de la traza manual
OK     Simulación (borde): sin llegadas no atiende a nadie ni divide entre cero
-- Editor (dos pilas: deshacer y rehacer)
OK     Editor (normal): deshacer una eliminación la devuelve a su posición y rehacer la repite
OK     Editor (borde): deshacer y rehacer con pilas vacías devuelven false
OK     Editor (borde): una acción nueva vacía la pila de rehacer
OK     Editor (borde): deshacer el primer agregar de una mascota quita su historial
-- Catálogo (recursión sobre una jerarquía)
OK     Catálogo (normal): contar, profundidad, ruta y búsqueda de un servicio
OK     Catálogo (normal): precio de paquete (10 % una sola vez) y servicios en rango
OK     Catálogo (borde): servicio inexistente y categoría vacía

28 pruebas OK, 0 FALLA
RESULTADO: OK en todas las pruebas
```

Además, `npm run test:retos` ejecuta las diez pruebas detalladas de los MiniRetos 1 a 11 (`nodos`, `lista`, `casos-bordes`, `COLAS`, `PILA`, `editor`, `Recepcion`, `CATALOGO`, `CATALOGOS-BUSQUEDAS`, `recursion`) con las rutas nuevas y todas terminan sin errores. `reporte.js` y `simulacion.js` dan la misma salida de los MiniRetos 4 y 6 (8,33 y 58,75 minutos de espera promedio; cierre a las 10:20). `recursion-limite.js` sigue dando `RangeError` con 100.000 atenciones, como se documentó en el MiniReto 11.

**Experimento: ¿`todo.js` detecta errores?** En una copia del proyecto cambié en `Cola.desencolar` la línea `this.final = null;` por `this.final = this.final;` (el error clásico de no limpiar `final` al vaciar la cola). Resultado: `26 pruebas OK, 2 FALLA`, y las dos que fallaron fueron `Cola (borde): sacar el último deja frente y final en null y sigue usable` y `Simulación (normal)`, porque la simulación vacía la cola y vuelve a usarla. El programa terminó con `RESULTADO: FALLA`. La copia se borró; el código del proyecto no se tocó.

### 4. Resumen de los 12 MiniRetos

| # | MiniReto | Qué construí | Archivos | Estructura o técnica |
|---|---|---|---|---|
| 1 | La consulta cero | Nodo y recorrido manual de una cadena de 3 atenciones de Lola | `Nodo.js`, `nodos.js` | Nodo + enlaces |
| 2 | El historial clínico como lista | `ListaEnlazada` con `cabeza`, `cola`, `tamano` y agregar en O(1) | `ListaEnlazada.js`, `lista.js` | Lista enlazada simple |
| 3 | Corregir el historial | `buscar`, `insertarDespuesDe`, `eliminar` con función de condición | `ListaEnlazada.js`, `casos-bordes.js` | Lista + callbacks |
| 4 | Patitas v0.1 | `RegistroClinico` (historial por mascota) y reporte | `RegistroClinico.js`, `reporte.js` | `Map` + lista (composición) |
| 5 | La sala de espera | `Cola` FIFO y medición contra un arreglo (100.000 turnos) | `Cola.js`, `COLAS.js`, `comparacion.js` | Cola |
| 6 | Urgencias primero | `Recepcion` con dos colas y simulación por tiempo | `Recepcion.js`, `simulacion.js`, `Recepcion.js` (prueba) | 2 × Cola |
| 7 | Deshacer y rehacer | `Pila` y `Editor` con acciones reversibles | `Pila.js`, `Editor.js`, `PILA.js`, `editor.js` | Pila (LIFO) × 2 |
| 8 | Patitas v0.2 | Simulación integrada con `Editor` y corrección de un error de la recepcionista | `simulacion.js`, `Recepcion.js` | Cola + Pila + Lista + `Map` |
| 9 | El catálogo anidado | Catálogo de categorías y servicios; `contarServicios`, `listarCatalogo`, `profundidad` | `catalogo.js`, `CATALOGO.js` | Recursión sobre objetos anidados |
| 10 | Rutas y paquetes | `buscarServicio`, `rutaDeServicio`, `precioPaquete`, `serviciosEnRango` | `catalogo.js`, `CATALOGOS-BUSQUEDAS.JS` | Recursión con resultado propagado |
| 11 | El historial recursivo | Versiones recursivas de tamaño, costo, búsqueda e imprimir al revés; límite de 100.000 | `ListaEnlazada.js`, `recursion.js`, `recursion-limite.js` | Recursión y pila de llamadas |
| 12 | Patitas v1.0 | Reorganización, `demo.js`, `todo.js`, README y cierre | todo el repositorio | Integración |

### 5. Qué estructura elegí para cada problema y por qué

| Problema de la clínica | Estructura elegida | Por qué esta y no otra |
|---|---|---|
| Guardar las atenciones de una mascota en orden y poder corregirlas | `ListaEnlazada` con `cabeza` y `cola` | Se agrega al final en O(1) (gracias a `cola`) y se inserta o elimina en medio sin mover los demás elementos. Un arreglo obligaría a desplazar elementos. Lo que se paga: acceder a la atención número *k* cuesta O(n), y en este uso casi nunca se hace |
| Llevar el historial de varias mascotas a la vez | `Map` de mascota a lista | Buscar el historial por nombre es O(1) promedio. Un `Map` no tiene las propiedades heredadas de un objeto `{}` (`constructor`, `toString`...) y mantiene el orden de inserción |
| Atender los turnos en el orden de llegada | `Cola` (FIFO) | Encolar y desencolar son O(1). Con un arreglo, `shift` es O(n): con 100.000 turnos tardó unos 7,7 s contra unos 2,2 ms de la cola (MiniReto 5) |
| Urgencias antes que generales, y orden de llegada dentro de cada tipo | Dos colas (`urgencias` y `generales`) | La prioridad se decide con una pregunta ("¿hay urgencias?") y el orden dentro de cada tipo lo garantiza la propia cola. No hay que ordenar ni comparar horas en cada llamada |
| Deshacer lo último que se hizo | `Pila` (LIFO) | Lo último que se hizo es lo primero que se deshace: eso es exactamente LIFO. Todas las operaciones de `Pila` son O(1) |
| Rehacer lo que se deshizo | Una segunda `Pila` | Lo último que se deshizo es lo primero que se rehace. Se vacía cada vez que ocurre una acción nueva, porque lo que se podía rehacer ya no es coherente |
| Representar categorías dentro de categorías | Objetos anidados + funciones recursivas | La profundidad es pequeña y acotada (3 o 4 niveles) y no se conoce de antemano: cada función trata una categoría y delega las subcategorías a sí misma. Agregar un nivel nuevo no obliga a cambiar el código |
| Recorrer un historial largo (contar, sumar, buscar, imprimir) | Versión **iterativa** como oficial | Misma complejidad de tiempo, O(n), pero la recursiva gasta una llamada apilada por nodo y se agota con listas largas (`RangeError` con 100.000). El tamaño se lee del contador `tamano`, que es O(1) |
| Imprimir un historial del más reciente al más antiguo | `imprimirAlRevesIterativo` (arreglo auxiliar) | Es la única versión simple que terminó con 100.000 atenciones. La recursiva queda como versión didáctica para historiales cortos |

**Criterio general:** la recursión sirve cuando la profundidad es pequeña y acotada (catálogo); el ciclo sirve cuando la profundidad es el tamaño de los datos (lista).

### 6. Pila de llamadas (cierre del tema de la semana)

La pila que construí a mano en el MiniReto 7 (`Pila`) y la pila de llamadas de JavaScript son la misma idea: lo último que entra es lo primero que sale. En el MiniReto 9 (`contarServicios(Cirugías)`, máximo 2 llamadas apiladas), el MiniReto 10 (`rutaDeServicio(Patitas, "Gata")`, máximo 3) y el MiniReto 11 (`_alRevesDesde`, `n + 1` marcos) se dibujaron las trazas. Con 100.000 nodos la pila de llamadas se agota (`RangeError: Maximum call stack size exceeded`); la `Pila` propia no tiene ese límite porque guarda sus nodos en el heap.

### 7. Diferencias detectadas entre la bitácora anterior y el código final

Al revisar el código para este reto encontré estas diferencias. No cambié el código para ajustarlo a la bitácora; documento lo que el código realmente hace:

1. **MiniReto 7, sección 4 (diseño del `Editor`).** La bitácora describe acciones con los campos `creoHistorial` y `posicion`, y métodos auxiliares `_registrar` y `_enPosicion`. El `Editor.js` entregado guarda en cada acción `{ tipo, mascota, atencion }` y, para `eliminar`, el campo **`indice`** (la posición). No tiene `_registrar` ni `_enPosicion`: la lógica está escrita dentro de `agregar`, `eliminar`, `deshacer` y `rehacer`. El comportamiento es el mismo, y lo comprueban `pruebas/editor.js` (incluidas 5.000 operaciones aleatorias contra un modelo) y `todo.js`.
2. **MiniReto 8, tabla de estructuras.** Dice que "Deshacer/Rehacer" del `Editor` es O(1). Según el código no siempre: deshacer un `agregar` recorre todo el historial (O(n)), y rehacer o deshacer un `eliminar` recorre hasta la posición guardada. La tabla correcta está en el README.
3. **MiniReto 8, aviso de sala vacía.** Se describe con el símbolo de advertencia; el texto real de `Recepcion.llamarSiguiente` es ` Aviso del sistema: Se intentó llamar al siguiente paciente, pero la sala está vacía.`, sin el símbolo.
4. **Nombres de archivos y comandos de los retos anteriores** usan las rutas antiguas (`src/reporte.js`, `node simulacion.js` en la carpeta `src`...). Las rutas vigentes están en la tabla de la sección 2.

### 8. Límites

- La simulación (`simular`) incluye a propósito la prueba del "error de la recepcionista" (registrar a `Mascota Fantasma` y deshacerlo en la primera atención). Es una demostración del MiniReto 8: en un sistema real ese bloque no iría dentro de `simular`.
- Las pruebas de `todo.js` comprueban comportamiento, pero no miden rendimiento; las mediciones están en los MiniRetos 5 y 11.
- Las pruebas se ejecutaron en Node v22.23.5 sobre Linux. Los MiniRetos 5 y 11 documentan mediciones hechas en otro computador, con otra versión de Node.

### 9. Lanzamiento v1.0 y verificación desde cero

Comandos usados:

```bash
git add -A
git commit -m "MiniReto 12: Patitas v1.0"
git tag -a v1.0 -m "Patitas v1.0"
git clone . ../verificacion && cd ../verificacion
node demo.js            # código de salida 0, cinco secciones
node pruebas/todo.js    # 28 pruebas OK, 0 FALLA, código de salida 0
```

Resultado en el clon limpio (Node v22.23.5, Linux): `node demo.js` mostró las secciones 1 a 5 sin errores y `node pruebas/todo.js` terminó con `RESULTADO: OK en todas las pruebas`.

---

## Cómo usé la inteligencia artificial

Usé Claude (Anthropic) como asistente de apoyo en este reto. Dejo aquí exactamente para qué lo usé, para que quede claro qué es de mi autoría y qué se hizo con ayuda.

### Qué es mío

- Todo el código de los MiniRetos 1 a 11: `Nodo`, `ListaEnlazada`, `Cola`, `Pila`, `RegistroClinico`, `Recepcion`, `Editor`, `catalogo`, `simulacion` y `reporte`, que escribí y probé en mi computador.
- Todas las pruebas de los MiniRetos 1 a 11 (carpeta `pruebas/`), incluidas las mediciones de `comparacion.js` y `recursion-limite.js`.
- La bitácora de los MiniRetos 1 a 11 (diagramas, trazas, simulación, pila de llamadas) y los resultados que registré al ejecutar el código en mi equipo.

### Para qué usé la IA

1. **Recopilar y ordenar.** Le entregué mis archivos (`src/`, `pruebas/` y la bitácora) para que los leyera completos y recopilara la información en un solo lugar: el `README.md` (descripción, estructuras, uso en Patitas, cómo ejecutar y tabla de complejidades) y el cierre de la bitácora (resumen de los 12 MiniRetos y estructura elegida para cada problema).
2. **Revisar que todo funcionara junto.** Le pedí que ejecutara todas mis pruebas con la carpeta reorganizada en `estructuras/` y `dominio/` y que comprobara que el repositorio corre desde un clon limpio.
3. **Pasos mecánicos del MiniReto 12.** La IA actualizó las rutas de `require` al mover los archivos, normalizó las mayúsculas de los nombres (`Nodo.js`, `Cola.js`...) y preparó `demo.js` y `pruebas/todo.js` a partir de mis estructuras y mis pruebas anteriores.
44. **para resolver problemas que no podia resolver.** la ia ayudo a  realizar puntos en cada mini reto el cual no pude resolver, fueron realizados y explicados del por que, como funciona, y cuando aplicarlo en situaciones similares.

### Qué hice yo con lo que entregó la IA

- Revisé que el código de los MiniRetos 1 a 11 quedara igual que el mío ( el original): la IA comparó cada archivo con mi original y las únicas diferencias son las rutas de `require` y las mayúsculas de los nombres.
- Ejecuto yo mismo `node demo.js`, `node pruebas/todo.js` y `npm run test:retos` en mi computador para comprobar los resultados que se registran aquí.
- Verifico mi historial de git (`git log --oneline`) y hago yo el commit y el tag `v1.0` en mi repositorio.

### Qué NO hice con la IA

-  algunos puntos fueron hechos con ia y otros no, ya que algunos eran demaciado complejos como para realizarlos por mi mismo.
- No usé resultados inventados: los números que aparecen en el README y en la bitácora (esperas promedio, pruebas OK, tiempos) salen de ejecutar el código.

### Límites de la ayuda

- La IA trabajó en una copia del proyecto, no en mi repositorio real. No ve mi historial de git, así que el criterio "un commit por MiniReto" lo verifico yo.
- Las mediciones de los MiniRetos 5 y 11 son de mi computador; las pruebas de la IA se ejecutaron en Node v22.23.5 sobre Linux.
- Las diferencias que la IA encontró entre mi bitácora vieja y el código final están anotadas en la sección 7 de este cierre.