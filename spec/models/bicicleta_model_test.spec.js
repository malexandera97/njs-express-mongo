const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Bike = require('../../models/Bike');

let mongoServer;

const sampleBike = {
  model: 'Trek FX 3',
  brand: 'Trek',
  color: 'Rojo',
  available: true,
  location: {
    description: 'Parque Central, Tegucigalpa',
    lat: 14.1005,
    lng: -87.2063
  }
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri() + 'red_bicicletas';
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Bike.deleteMany({});
});

describe('Modelo Bicicleta - Persistencia en MongoDB', () => {
  test('Crear y guardar una bicicleta en MongoDB', async () => {
    const bike = new Bike(sampleBike);
    const saved = await bike.save();

    expect(saved._id).toBeDefined();
    expect(saved.model).toBe('Trek FX 3');
    expect(saved.brand).toBe('Trek');
    expect(saved.color).toBe('Rojo');
    expect(saved.available).toBe(true);
  });

  test('Leer una bicicleta guardada desde MongoDB', async () => {
    const bike = new Bike(sampleBike);
    await bike.save();

    const found = await Bike.findById(bike._id);

    expect(found).not.toBeNull();
    expect(found.model).toBe('Trek FX 3');
    expect(found.location.description).toBe('Parque Central, Tegucigalpa');
    expect(found.location.lat).toBe(14.1005);
  });

  test('Actualizar una bicicleta en MongoDB', async () => {
    const bike = await Bike.create(sampleBike);

    await Bike.findByIdAndUpdate(bike._id, { color: 'Azul', available: false });
    const updated = await Bike.findById(bike._id);

    expect(updated.color).toBe('Azul');
    expect(updated.available).toBe(false);
  });

  test('Eliminar una bicicleta de MongoDB', async () => {
    const bike = await Bike.create(sampleBike);

    await Bike.findByIdAndDelete(bike._id);
    const found = await Bike.findById(bike._id);

    expect(found).toBeNull();
  });

  test('Obtener todas las bicicletas de la coleccion', async () => {
    await Bike.create(sampleBike);
    await Bike.create({
      model: 'Giant Escape 3',
      brand: 'Giant',
      color: 'Azul',
      available: true,
      location: { description: 'Parque La Merced', lat: 14.1035, lng: -87.2090 }
    });

    const bikes = await Bike.find();

    expect(bikes.length).toBe(2);
  });

  test('No permitir bicicleta sin campo requerido "model"', async () => {
    const bike = new Bike({
      brand: 'Trek',
      color: 'Rojo',
      location: { description: 'Centro', lat: 14.1, lng: -87.2 }
    });

    await expect(bike.save()).rejects.toThrow();
  });

  test('No permitir bicicleta sin campo requerido "brand"', async () => {
    const bike = new Bike({
      model: 'Trek FX 3',
      color: 'Rojo',
      location: { description: 'Centro', lat: 14.1, lng: -87.2 }
    });

    await expect(bike.save()).rejects.toThrow();
  });

  test('El campo "available" tiene valor por defecto true', async () => {
    const bike = await Bike.create({
      model: 'Cannondale Quick 4',
      brand: 'Cannondale',
      color: 'Amarillo',
      location: { description: 'Estadio Nacional', lat: 14.0922, lng: -87.2059 }
    });

    expect(bike.available).toBe(true);
  });
});
