function calculateBuild(car, parts) {
  //creamos objeto con el coche original
  const stats = {
    power: car.baseStats.power,
    acceleration: car.baseStats.acceleration,
    topSpeed: car.baseStats.topSpeed,
    weight: car.baseStats.weight,
  };

  // contadores empiezan desde 0
  let totalPrice = 0;
  let totalImpact = 0;

  // sumamos a cada pieza lo que cambia, nos guiamos del file Part.model.js
  parts.forEach((part) => {
    starts.power += part.statsDelta.power;
    stats.acceleration += part.statsDelta.acceleration;
    stats.topSpeed += part.statsDelta.topSpeed;
    stats.weight += part.statsDelta.weight;
    totalPrice += part.price;
    totalImpact += part.originalityImpact;
  });

  // redodeamos la aceleracion
  stats.acceleration = Math.round(stats.acceleration * 10) / 10;

  const originality = Math.max(0, 100 - totalImpact);
  const estimatedValue = Math.round(
    car.basePrice * (0.6 + originality / 250) + totalPrice * 0.5
  );
    const type = originality >= 80 ? "purist" : "restomod";
    return { stats, totalPrice, originality, estimatedValue, type };
}

module.exports = {calculateBuild}
