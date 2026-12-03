// Nombre en español de cada categoría de pieza
const categoryLabels = {
  paint: "Pintura",
  wheels: "Llantas",
  engine: "Motor",
  brakes: "Frenos",
  suspension: "Suspensión",
  exhaust: "Escape",
};

// Convierte 45000 en "45.000 €"
function euros(amount) {
  return `${amount.toLocaleString("es-ES")} €`;
}

function budgetEmail(build, user, deposit) {
  // Una fila de la tabla por cada pieza
  const rows = build.parts.map((part) => {
    return `
      <tr>
        <td style="padding:8px 0;color:#777;">${categoryLabels[part.category] || part.category}</td>
        <td style="padding:8px 0;">${part.name}</td>
        <td style="padding:8px 0;text-align:right;">${part.price === 0 ? "De serie" : euros(part.price)}</td>
      </tr>`;
  });

  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#222;">
    <h1 style="letter-spacing:6px;">PATINA</h1>
    <p>Hola ${user.username},</p>
    <p>Hemos recibido tu señal y tu cita en el taller está reservada. Este es el presupuesto de tu build:</p>

    <h2 style="margin-bottom:4px;">${build.name}</h2>
    <p style="color:#777;margin-top:0;">${build.car.brand} ${build.car.model} · ${build.car.year}</p>

    <table style="width:100%;border-collapse:collapse;border-top:1px solid #ddd;">
      ${rows.join("")}
    </table>

    <table style="width:100%;margin-top:16px;border-top:2px solid #222;">
      <tr><td style="padding:6px 0;">Inversión en piezas</td><td style="text-align:right;">${euros(build.totalPrice)}</td></tr>
      <tr><td style="padding:6px 0;">Valor estimado del coche</td><td style="text-align:right;">${euros(build.estimatedValue)}</td></tr>
      <tr><td style="padding:6px 0;">Originalidad</td><td style="text-align:right;">${build.originality}%</td></tr>
      <tr><td style="padding:6px 0;"><strong>Señal pagada</strong></td><td style="text-align:right;"><strong>${euros(deposit / 100)}</strong></td></tr>
    </table>

    <p style="margin-top:24px;">El taller se pondrá en contacto contigo para concretar la fecha.</p>
    <p style="color:#777;font-size:12px;">Proyecto académico: el pago se ha realizado en modo de prueba.</p>
  </div>`;
}

module.exports = { budgetEmail };