const { calculateBuild } = require("./calculateBuild.utils");

function validateBuild(car, parts) {
  const errors = [];

  // Los ids de las piezas elegidas, como texto, para poder compararlos
  const partIds = parts.map((part) => {
    return part._id.toString();
  });

  // Regla 1: solo una pieza por categoría
  const usedCategories = [];
  parts.forEach((part) => {
    if (usedCategories.includes(part.category)) {
      errors.push(`Solo se puede elegir una pieza de tipo ${part.category}`);
    } else {
      usedCategories.push(part.category);
    }
  });

  // Regla 2: cada pieza tiene que ser compatible con el coche
  const carId = car._id.toString();
  parts.forEach((part) => {
    const compatibleIds = part.compatibleCars.map((id) => {
      return id.toString();
    });
    if (!compatibleIds.includes(carId)) {
      errors.push(
        `${part.name} no es compatible con el ${car.brand} ${car.model}`,
      );
    }
  });

  // Regla 3: las piezas que requiere tienen que estar en la build
  parts.forEach((part) => {
    part.requires.forEach((requiredPart) => {
      if (!partIds.includes(requiredPart._id.toString())) {
        errors.push(`${part.name} requiere ${requiredPart.name}`);
      }
    });
  });

  // Regla 4: no puede haber piezas incompatibles entre sí
  parts.forEach((part) => {
    part.incompatibleWith.forEach((otherPart) => {
      if (partIds.includes(otherPart._id.toString())) {
        errors.push(`${part.name} no es compatible con ${otherPart.name}`);
      }
    });
  });

  // Regla 5: límite de potencia
  const { stats } = calculateBuild(car, parts);
  parts.forEach((part) => {
    if (part.maxPower && stats.power > part.maxPower) {
      errors.push(
        `${part.name} aguanta como máximo ${part.maxPower} CV y esta build tiene ${stats.power} CV`,
      );
    }
  });

  return errors;
}


module.exports = { validateBuild };