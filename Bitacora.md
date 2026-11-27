# Bitácora de Desarrollo - Proyecto Patitas Motor

### dia 1 semana dos 

## 1. Diagrama de Nodos y Flechas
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

*mini reto 6 *
¿Qué ocurre con el recorrido?
Al ejecutar el código, el recorrido se detiene abruptamente. La consola solo imprime el primer nodo:
02/02 - Vacunación

El programa es incapaz de leer el "Control de peso" y la "Limpieza dental". El cálculo del costo total también se vería afectado, arrojando únicamente $85.000.

¿Por qué ocurre esto? (Explicación técnica)
Ruptura de la cadena: En una lista enlazada, cada nodo guarda una referencia (dirección de memoria) al siguiente. Al hacer 
cabeza.siguiente = null
, le dijimos al primer nodo que ya no apunte al segundo, sino a la "nada" (null).

El fallo del bucle: Nuestro código avanza con la instrucción actual = actual.siguiente. En la primera vuelta, actual es la cabeza, imprime los datos y luego intenta avanzar. Pero como su 
siguiente
 ahora es null, actual se vuelve nulo.

La condición de parada: El bucle dice while (actual !== null). En la segunda vuelta, la condición es null !== null, lo cual es falso. El bucle termina inmediatamente.

Pérdida de acceso: Los Nodos 2 y 3 siguen existiendo en la memoria RAM, pero al romper el único puente que llevaba a ellos, quedan "huérfanos". JavaScript eventualmente los borrará de la memoria con su recolector de basura (Garbage Collector) porque ya no hay forma de acceder a ellos.


--------------------------------------------------------------------------
DIA 1 MINI RETO 2

1 agregarAlFinal en lista vacía

ANTES                     DESPUÉS
cabeza → null             cabeza ──┐
cola   → null                      ▼
tamano = 0                       [A | null]
                                   ▲
                          cola ────┘
                          tamano = 1

Cambian: cabeza, cola y tamano. Los dos apuntan al mismo nodo.

2. agregarAlFinal en lista con varios nodos (agregar D)

ANTES
cabeza → [A|•] → [B|•] → [C|null]
                          ▲
                 cola ────┘

DESPUÉS
cabeza → [A|•] → [B|•] → [C|•] → [D|null]
                                    ▲
                           cola ────┘

Cambian: C.siguiente (que se obtiene con cola.siguiente), cola y tamano. cabeza no cambia.

3. agregarAlInicio en lista vacía: igual que el caso 1.

4. agregarAlInicio en lista con varios nodos (agregar D)

ANTES
cabeza → [A|•] → [B|•] → [C|null]  ← cola

DESPUÉS
cabeza → [D|•] → [A|•] → [B|•] → [C|null]  ← cola

Cambian: D.siguiente (apunta a la antigua cabeza), cabeza y tamano. cola no cambia.

