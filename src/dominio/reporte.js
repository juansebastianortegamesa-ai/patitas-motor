// MINI RETO 4 
const RegistroClinico = require("./RegistroClinico");
const registro = new RegistroClinico()

const datosClinica = [
  { mascota: "Lola (gata)", fecha: "02/02", motivo: "Vacunación anual", veterinario: "Dra. Ríos", costo: 85000 },
  { mascota: "Lola (gata)", fecha: "15/03", motivo: "Control de peso", veterinario: "Dr. Gómez", costo: 40000 },
  { mascota: "Lola (gata)", fecha: "20/05", motivo: "Limpieza dental", veterinario: "Dra. Ríos", costo: 150000 },
  { mascota: "Toby (perro)", fecha: "10/01", motivo: "Consulta por cojera", veterinario: "Dr. Gómez", costo: 60000 },
  { mascota: "Toby (perro)", fecha: "12/01", motivo: "Radiografía de pata", veterinario: "Dr. Gómez", costo: 120000 },
  { mascota: "Toby (perro)", fecha: "05/04", motivo: "Vacunación anual", veterinario: "Dra. Ríos", costo: 85000 },
  { mascota: "Mía (gata)", fecha: "18/02", motivo: "Esterilización", veterinario: "Dra. Ríos", costo: 280000 },
  { mascota: "Mía (gata)", fecha: "25/02", motivo: "Control posquirúrgico", veterinario: "Dra. Ríos", costo: 0 },
];

// mini reto 4 paso 3//
for (const { mascota, ...atencion } of datosClinica) {
  registro.registrarAtencion(mascota, atencion);
}


for (const mascota of registro.historiales.keys()) {
  
  const historial = registro.obtenerHistorial(mascota);

 
  if (historial === null || historial.estaVacia()) {
    console.log(`Mascota: ${mascota} -> Sin atenciones registradas.\n`);
    continue; // "continue" salta a la siguiente vuelta del ciclo for.
  }

  console.log(`Mascota: ${mascota}`);
  console.log(`Número de atenciones: ${historial.obtenerTamano()}`);
  console.log("Historial cronológico:");

  let costoTotal = 0;
  historial.recorrer((atencion) => {
    const costo = atencion.costo ?? 0;
    costoTotal += costo;
    const costoTexto = costo.toLocaleString("es-CO");
    console.log(
      `  • ${atencion.fecha} - ${atencion.motivo} (${atencion.veterinario}) - $${costoTexto}`
    );
  });

  // PASO 4: 
   const vacunacion = historial.buscar((atencion) =>
    typeof atencion.motivo === "string" && atencion.motivo.toLowerCase().includes("vacunación")
  );
 
  

  const ultimaVacunacion = vacunacion
    ? `${vacunacion.fecha} - ${vacunacion.motivo} (${vacunacion.veterinario})`
    : "sin registro";

  console.log(`Última vacunación: ${ultimaVacunacion}`);
  console.log(`Costo total: $${costoTotal.toLocaleString("es-CO")}`);
  console.log("------------------------------------------------------");
}