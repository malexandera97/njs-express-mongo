const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const Bike = require('../models/Bike');
const User = require('../models/User');

let mongoServer;
let authToken;

const testUser = { email: 'test@bikerental.hn', password: 'pass1234' };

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

  // Crear usuario de prueba y obtener JWT
  await request(app).post('/api/auth/register').send(testUser);
  const loginRes = await request(app).post('/api/auth/login').send(testUser);
  authToken = loginRes.body.token;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Bike.deleteMany({});
});

// ---------------------------------------------------------------------------
describe('Autenticación JWT — acceso denegado sin token', () => {
  test('Retorna 401 al acceder sin token', async () => {
    const res = await request(app).get('/api/bikes');
    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
describe('GET /api/bikes - Obtener todas las bicicletas', () => {
  test('Retorna 200 y un arreglo vacío cuando no hay bicicletas', async () => {
    const res = await request(app)
      .get('/api/bikes')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(0);
  });

  test('Retorna 200 y la lista de bicicletas existentes', async () => {
    await Bike.create(sampleBike);

    const res = await request(app)
      .get('/api/bikes')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].model).toBe('Trek FX 3');
    expect(res.body[0].brand).toBe('Trek');
  });
});

// ---------------------------------------------------------------------------
describe('POST /api/bikes - Crear una bicicleta', () => {
  test('Retorna 201 y la bicicleta creada', async () => {
    const res = await request(app)
      .post('/api/bikes')
      .set('Authorization', `Bearer ${authToken}`)
      .send(sampleBike);

    expect(res.statusCode).toBe(201);
    expect(res.body._id).toBeDefined();
    expect(res.body.model).toBe('Trek FX 3');
    expect(res.body.brand).toBe('Trek');
    expect(res.body.location.description).toBe('Parque Central, Tegucigalpa');
  });

  test('Retorna 400 si faltan campos requeridos', async () => {
    const res = await request(app)
      .post('/api/bikes')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ model: 'Solo modelo, sin brand ni location' });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
describe('GET /api/bikes/:id - Obtener una bicicleta por ID', () => {
  test('Retorna 200 y la bicicleta correspondiente', async () => {
    const bike = await Bike.create(sampleBike);

    const res = await request(app)
      .get(`/api/bikes/${bike._id}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(String(bike._id));
    expect(res.body.model).toBe('Trek FX 3');
  });

  test('Retorna 404 si el ID no existe', async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .get(`/api/bikes/${fakeId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
describe('PUT /api/bikes/:id - Actualizar una bicicleta', () => {
  test('Retorna 200 y la bicicleta actualizada', async () => {
    const bike = await Bike.create(sampleBike);

    const res = await request(app)
      .put(`/api/bikes/${bike._id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ color: 'Verde', available: false });

    expect(res.statusCode).toBe(200);
    expect(res.body.color).toBe('Verde');
    expect(res.body.available).toBe(false);
  });

  test('Retorna 404 al intentar actualizar un ID inexistente', async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .put(`/api/bikes/${fakeId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ color: 'Negro' });

    expect(res.statusCode).toBe(404);
  });
});

// ---------------------------------------------------------------------------
describe('DELETE /api/bikes/:id - Eliminar una bicicleta', () => {
  test('Retorna 200 y confirma la eliminación', async () => {
    const bike = await Bike.create(sampleBike);

    const res = await request(app)
      .delete(`/api/bikes/${bike._id}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Bicicleta eliminada');
    expect(res.body.bike._id).toBe(String(bike._id));
  });

  test('Retorna 404 al intentar eliminar un ID inexistente', async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .delete(`/api/bikes/${fakeId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(404);
  });

  test('La bicicleta ya no existe en la base después de eliminarla', async () => {
    const bike = await Bike.create(sampleBike);
    await request(app)
      .delete(`/api/bikes/${bike._id}`)
      .set('Authorization', `Bearer ${authToken}`);

    const found = await Bike.findById(bike._id);
    expect(found).toBeNull();
  });
});
