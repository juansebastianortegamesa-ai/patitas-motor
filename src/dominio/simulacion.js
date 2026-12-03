// src/dominio/simulacion.js
const Recepcion = require("./Recepcion"); 
const Editor = require("./Editor");

const DURACION_ATENCION = 20;

function horaAMinutos(texto) {
  const [horas, minutos] = texto.split(":").map(Number);
  return horas * 60 + minutos;
}

function minutosAHora(totalMinutos) {
  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;
  return `${horas}:${String(minutos).padStart(2, "0")}`;
}

const MANANA_SABADO = [
  { hora: "8:00", mascota: "Toby", tipo: "General", motivo: "Control de vacunas" },
  { hora: "8:05", mascota: "Max", tipo: "General", motivo: "Revisión de piel" },
  { hora: "8:10", mascota: "Luna", tipo: "Urgencia", motivo: "Intoxicación" },
  { hora: "8:20", mascota: "Simón", tipo: "General", motivo: "Corte de uñas" },
  { hora: "8:25", mascota: "Kira", tipo: "Urgencia", motivo: "Herida en pata" },
  { hora: "8:40", mascota: "Nala", tipo: "General", motivo: "Desparasitación" },
  { hora: "9:00", mascota: "Rocky", tipo: "Urgencia", motivo: "Dificultad para respirar" },
];

function simular(listaLlegadas, duracion = DURACION_ATENCION) {
  const pendientes = listaLlegadas
    .map((l) => ({ ...l, llegada: horaAMinutos(l.hora) }))
    .sort((a, b) => a.llegada - b.llegada);

  const recepcion = new Recepcion();
  const editor = new Editor();
  const atendidos = [];

  const acumuladores = {
    Urgencia: { sumaEspera: 0, cantidad: 0 },
    General: { sumaEspera: 0, cantidad: 0 },
  };

  let reloj = 0;
  let siguienteLlegada = 0;

  while (siguienteLlegada < pendientes.length || recepcion.hayEspera()) {
    while (
      siguienteLlegada < pendientes.length &&
      pendientes[siguienteLlegada].llegada <= reloj
    ) {
      recepcion.registrarLlegada(pendientes[siguienteLlegada]);
      siguienteLlegada++;
    }

    if (!recepcion.hayEspera()) {
      reloj = pendientes[siguienteLlegada].llegada;
      continue;
    }

    const turno = recepcion.llamarSiguiente();
    const inicio = reloj;
    const espera = inicio - turno.llegada;
    const fin = inicio + duracion;

    const atencionCompleta = { ...turno, inicio, fin, espera };
    atendidos.push(atencionCompleta);

    // SIMULACIÓN DEL ERROR DE LA RECEPCIONISTA 
    if (atendidos.length === 1) {
      editor.agregar("Mascota Fantasma", atencionCompleta);
      editor.deshacer(); 
    }
  
    editor.agregar(turno.mascota, atencionCompleta);

    acumuladores[turno.tipo].sumaEspera += espera;
    acumuladores[turno.tipo].cantidad++;

    reloj = fin;
  }

  const promedio = (acc) => (acc.cantidad === 0 ? null : acc.sumaEspera / acc.cantidad);

  return {
    atendidos,
    promedios: {
      urgencias: promedio(acumuladores.Urgencia),
      generales: promedio(acumuladores.General),
    },
    horaFin: reloj,
    editor, 
  };
}

function formatearMinutos(valor) {
  if (valor === null) return "sin atenciones";
  return valor.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " min";
}

function imprimirReporte(resultado) {
  console.log("======================================================");
  console.log(" REPORTE DE ATENCIÓN - MAÑANA DEL SÁBADO");
  console.log("======================================================");
  
  resultado.atendidos.forEach((a, i) => {
    console.log(
      `${i + 1}. ${a.mascota} (${a.tipo}) - ` +
        `Llegó: ${minutosAHora(a.llegada)} | Atendida: ${minutosAHora(a.inicio)} | ` +
        `Espera: ${a.espera} min`
    );
  });
  console.log("------------------------------------------------------");
  console.log(`Espera promedio Urgencias: ${formatearMinutos(resultado.promedios.urgencias)}`);
  console.log(`Espera promedio Generales: ${formatearMinutos(resultado.promedios.generales)}`);
  console.log(`El consultorio terminó a las ${minutosAHora(resultado.horaFin)}`);

  console.log("\n======================================================");
  console.log("📋 HISTORIAL CLÍNICO ACTUALIZADO");
  console.log("======================================================");

  const historiales = resultado.editor.registro.historiales;
  
  if (historiales.size === 0) {
    console.log("No hay historiales registrados.");
  } else {
    for (const [mascota, lista] of historiales) {
      console.log(`\n🐾 Mascota: ${mascota}`);
      lista.recorrer((atencion) => {
        console.log(`   - ${minutosAHora(atencion.inicio)} | Motivo: ${atencion.motivo}`);
      });
    }
  }
  console.log("======================================================\n");
}

if (require.main === module) {
  imprimirReporte(simular(MANANA_SABADO));
}

module.exports = { simular, imprimirReporte, horaAMinutos, minutosAHora, MANANA_SABADO };