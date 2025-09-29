// enums/unit.enum.ts
export enum UnitType {
  // Weight units
  KILOGRAMS = 'kg',
  POUNDS = 'lbs',
  GRAMS = 'g',
  OUNCES = 'oz',

  // Dimension units
  METERS = 'm',
  CENTIMETERS = 'cm',
  MILLIMETERS = 'mm',
  INCHES = 'in',
  FEET = 'ft',

  // Temperature units
  CELSIUS = 'C',
  FAHRENHEIT = 'F',
  KELVIN = 'K',
}

// Helper functions to filter units by type
export const WeightUnits = [
  UnitType.KILOGRAMS,
  UnitType.POUNDS,
  UnitType.GRAMS,
  UnitType.OUNCES,
];

export const DimensionUnits = [
  UnitType.METERS,
  UnitType.CENTIMETERS,
  UnitType.MILLIMETERS,
  UnitType.INCHES,
  UnitType.FEET,
];

export const TemperatureUnits = [
  UnitType.CELSIUS,
  UnitType.FAHRENHEIT,
  UnitType.KELVIN,
];
