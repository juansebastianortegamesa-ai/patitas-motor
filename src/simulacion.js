// MINI RETO 6, pasos 3, 4 y 5: simulación de la mañana del sábado.
// Simulación POR EVENTOS: el reloj no avanza minuto a minuto, sino que
// salta de evento en evento (llegadas y fin de cada atención).
// Todas las horas se manejan en MINUTOS desde la medianoche (8:05 = 485).
const Recepcion = require("./recepcion")

const DURACION_ATENCION = 20; // minutos que dura cada atención (un solo consultorio)

// ---------- Conversión de horas ----------

// "8:05" -> 485. split(":") separa el texto en ["8", "05"],
// map(Number) convierte cada pedazo a número y se calcula horas * 60 + minutos.
function horaAMinutos(texto) {
  const [horas, minutos] = texto.split(":").map(Number);
  return horas * 60 + minutos;
}

// 485 -> "8:05". padStart(2, "0") completa los minutos con un cero a la izquierda.
function minutosAHora(totalMinutos) {
  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;
  return `${horas}:${String(minutos).padStart(2, "0")}`;
}

// ---------- Datos: la mañana del sábado pasado ----------
const MANANA_SABADO = [
  { hora: "8:00", mascota: "Toby", tipo: "General", motivo: "Control de vacunas" },
  { hora: "8:05", mascota: "Max", tipo: "General", motivo: "Revisión de piel" },
  { hora: "8:10", mascota: "Luna", tipo: "Urgencia", motivo: "Intoxicación" },
  { hora: "8:20", mascota: "Simón", tipo: "General", motivo: "Corte de uñas" },
  { hora: "8:25", mascota: "Kira", tipo: "Urgencia", motivo: "Herida en pata" },
  { hora: "8:40", mascota: "Nala", tipo: "General", motivo: "Desparasitación" },
  { hora: "9:00", mascota: "Rocky", tipo: "Urgencia", motivo: "Dificultad para respirar" },
];

// ---------- La simulación ----------
// Recibe la lista de llegadas y devuelve los resultados (no imprime nada),
// así se puede reutilizar en las pruebas.
function simular(listaLlegadas, duracion = DURACION_ATENCION) {
  // Copia de las llegadas con la hora ya en minutos, ordenadas por hora.
  // Se crean objetos nuevos ({ ...l }) para NO modificar los datos originales.
  const pendientes = listaLlegadas
    .map((l) => ({ ...l, llegada: horaAMinutos(l.hora) }))
    .sort((a, b) => a.llegada - b.llegada);

  const recepcion = new Recepcion();
  const atendidos = [];

  // Acumuladores: suma de esperas y cantidad atendida por tipo.
  // Con ellos el promedio sale al final con una sola división.
  const acumuladores = {
    Urgencia: { sumaEspera: 0, cantidad: 0 },
    General: { sumaEspera: 0, cantidad: 0 },
  };

  let reloj = 0;            // hora actual de la simulación, en minutos
  let siguienteLlegada = 0; // posición de la próxima llegada que aún no se registra

  // Seguimos mientras falte alguien por llegar O haya alguien esperando.
  while (siguienteLlegada < pendientes.length || recepcion.hayEspera()) {
    // 1) PRIMERO se registran todas las llegadas hasta la hora actual
    //    (incluida quien llega justo ahora, como Rocky a las 9:00).
    while (
      siguienteLlegada < pendientes.length &&
      pendientes[siguienteLlegada].llegada <= reloj
    ) {
      recepcion.registrarLlegada(pendientes[siguienteLlegada]);
      siguienteLlegada++;
    }

    // 2) Consultorio libre pero nadie esperando: el reloj salta a la
    //    próxima llegada y se vuelve a empezar el ciclo para registrarla.
    //    (Aquí siguienteLlegada < pendientes.length está garantizado: si no,
    //    el while exterior ya habría terminado.)
    if (!recepcion.hayEspera()) {
      reloj = pendientes[siguienteLlegada].llegada;
      continue;
    }

    // 3) Hay alguien esperando: se llama al siguiente según la prioridad.
    const turno = recepcion.llamarSiguiente();
    const inicio = reloj;
    const espera = inicio - turno.llegada; // minutos que esperó
    const fin = inicio + duracion;

    atendidos.push({ ...turno, inicio, fin, espera });

    // Se actualizan los acumuladores del tipo correspondiente.
    acumuladores[turno.tipo].sumaEspera += espera;
    acumuladores[turno.tipo].cantidad++;

    // 4) El consultorio queda ocupado hasta el fin de esta atención.
    reloj = fin;
  }

  // Promedio = suma / cantidad. Si no hubo nadie de ese tipo, devolvemos
  // null para no dividir entre 0 (daría NaN).
  const promedio = (acc) => (acc.cantidad === 0 ? null : acc.sumaEspera / acc.cantidad);

  return {
    atendidos,
    promedios: {
      urgencias: promedio(acumuladores.Urgencia),
      generales: promedio(acumuladores.General),
    },
    horaFin: reloj,
  };
}

// ---------- Reporte (paso 4 y 5) ----------
function formatearMinutos(valor) {
  if (valor === null) return "sin atenciones";
  // 8,33 / 58,75: dos decimales con coma, como el resto del proyecto (es-CO).
  return valor.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " min";
}

function imprimirReporte(resultado) {
  console.log("Mañana del sábado: orden real de atención");
  console.log("------------------------------------------------------------------");
  resultado.atendidos.forEach((a, i) => {
    console.log(
      `${i + 1}. ${a.mascota} (${a.tipo}, ${a.motivo}) - ` +
        `llegó ${minutosAHora(a.llegada)} - atendida ${minutosAHora(a.inicio)} - ` +
        `espera ${a.espera} min`
    );
  });
  console.log("------------------------------------------------------------------");
  console.log(`Espera promedio de urgencias: ${formatearMinutos(resultado.promedios.urgencias)}`);
  console.log(`Espera promedio de generales: ${formatearMinutos(resultado.promedios.generales)}`);
  console.log(`El consultorio terminó a las ${minutosAHora(resultado.horaFin)}`);
}

// Solo imprime cuando se ejecuta con "node simulacion.js".
// Si otro archivo (las pruebas) hace require de este, no imprime nada.
if (require.main === module) {
  imprimirReporte(simular(MANANA_SABADO));
}

module.exports = { simular, imprimirReporte, horaAMinutos, minutosAHora, MANANA_SABADO };
