const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const crypto = require('node:crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Usuario = require('../models/Usuario');
const Pedido = require('../models/Pedido');
const Product = require('../models/Product');
const { router: authRouter } = require('./auth');
const { router: pedidosRouter } = require('./pedidos');

const originalJwtSecret = process.env.JWT_SECRET;
const jwtSecret = crypto.randomBytes(32).toString('hex');
let server;
let baseUrl;

test('user schema declares a unique index for email', () => {
  const emailIndex = Usuario.schema.indexes().find(([fields]) => fields.email === 1);
  assert.ok(emailIndex);
  assert.equal(emailIndex[1].unique, true);
});

before(async () => {
  process.env.JWT_SECRET = jwtSecret;
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRouter);
  app.use('/api/pedidos', pedidosRouter);
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  if (originalJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalJwtSecret;
  }
});

test('register validates input, normalizes email, and stores only a bcrypt hash', async () => {
  const originalFindOne = Usuario.findOne;
  const originalSave = Usuario.prototype.save;
  const password = crypto.randomBytes(12).toString('hex');
  let savedUser;
  let existingUser = null;
  Usuario.findOne = async () => existingUser;
  Usuario.prototype.save = async function save() {
    savedUser = this;
    return this;
  };

  try {
    const invalidNameResponse = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: '   ',
        email: 'user@example.com',
        password: crypto.randomBytes(12).toString('hex'),
      }),
    });
    assert.equal(invalidNameResponse.status, 400);

    const invalidEmailResponse = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Persona',
        email: 'not-an-email',
        password: crypto.randomBytes(12).toString('hex'),
      }),
    });
    assert.equal(invalidEmailResponse.status, 400);

    const shortPasswordResponse = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Persona',
        email: 'user@example.com',
        password: crypto.randomBytes(2).toString('hex'),
      }),
    });
    assert.equal(shortPasswordResponse.status, 400);

    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: '  Persona de prueba  ',
        email: ' User@Example.com ',
        password,
      }),
    });

    assert.equal(response.status, 201);
    const data = await response.json();
    assert.equal(data.usuario.nombre, 'Persona de prueba');
    assert.equal(data.usuario.email, 'user@example.com');
    assert.equal(Object.hasOwn(data.usuario, 'password'), false);
    assert.notEqual(savedUser.password, password);
    assert.equal(await bcrypt.compare(password, savedUser.password), true);

    existingUser = savedUser;
    const duplicateResponse = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Otra persona',
        email: 'USER@example.com',
        password,
      }),
    });
    assert.equal(duplicateResponse.status, 409);
  } finally {
    Usuario.findOne = originalFindOne;
    Usuario.prototype.save = originalSave;
  }
});

test('register returns conflict when MongoDB reports a duplicate-key race', async () => {
  const originalFindOne = Usuario.findOne;
  const originalSave = Usuario.prototype.save;
  Usuario.findOne = async () => null;
  Usuario.prototype.save = async () => {
    const error = new Error('duplicate key');
    error.code = 11000;
    throw error;
  };

  try {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Persona',
        email: 'persona@example.com',
        password: crypto.randomBytes(12).toString('hex'),
      }),
    });
    assert.equal(response.status, 409);
  } finally {
    Usuario.findOne = originalFindOne;
    Usuario.prototype.save = originalSave;
  }
});

test('login checks bcrypt credentials and returns the required JWT response', async () => {
  const originalFindOne = Usuario.findOne;
  const password = crypto.randomBytes(12).toString('hex');
  const userId = new mongoose.Types.ObjectId();
  Usuario.findOne = async () => ({
    _id: userId,
    nombre: 'Persona',
    email: 'persona@example.com',
    password: await bcrypt.hash(password, 10),
  });

  try {
    const response = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'PERSONA@example.com', password }),
    });
    assert.equal(response.status, 200);

    const data = await response.json();
    assert.deepEqual(Object.keys(data).sort(), ['token', 'user']);
    assert.deepEqual(data.user, {
      id: userId.toString(),
      nombre: 'Persona',
      email: 'persona@example.com',
    });
    assert.equal(Object.hasOwn(data.user, 'password'), false);
    assert.equal(jwt.verify(data.token, jwtSecret).id, userId.toString());

    const invalidResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'persona@example.com',
        password: crypto.randomBytes(12).toString('hex'),
      }),
    });
    assert.equal(invalidResponse.status, 401);
  } finally {
    Usuario.findOne = originalFindOne;
  }
});

test('orders reject missing, invalid, and expired tokens and isolate the authenticated user', async () => {
  const originalFind = Pedido.find;
  const originalSave = Pedido.prototype.save;
  const originalFindById = Product.findById;
  const userId = new mongoose.Types.ObjectId().toString();
  const otherUserId = new mongoose.Types.ObjectId().toString();
  const productId = new mongoose.Types.ObjectId().toString();
  const orderFixture = { _id: 'order-fixture', usuario: userId };
  let capturedFilter;
  let savedOrder;

  Pedido.find = (filter) => {
    capturedFilter = filter;
    return { populate: async () => [orderFixture] };
  };
  Pedido.prototype.save = async function save() {
    savedOrder = this;
    return this;
  };
  Product.findById = async () => ({
    _id: productId,
    nombre: 'Producto',
    precio: 100,
    stock: 5,
  });

  try {
    const missingResponse = await fetch(`${baseUrl}/api/pedidos/mis-pedidos`);
    assert.equal(missingResponse.status, 401);

    const unauthenticatedCreateResponse = await fetch(`${baseUrl}/api/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productos: [] }),
    });
    assert.equal(unauthenticatedCreateResponse.status, 401);

    const invalidResponse = await fetch(`${baseUrl}/api/pedidos/mis-pedidos`, {
      headers: { Authorization: `Bearer ${crypto.randomBytes(16).toString('hex')}` },
    });
    assert.equal(invalidResponse.status, 401);

    const tokenWithoutUser = jwt.sign({}, jwtSecret, { expiresIn: '1h' });
    const missingIdentityResponse = await fetch(`${baseUrl}/api/pedidos/mis-pedidos`, {
      headers: { Authorization: `Bearer ${tokenWithoutUser}` },
    });
    assert.equal(missingIdentityResponse.status, 401);

    const expiredToken = jwt.sign({ id: userId }, jwtSecret, { expiresIn: -1 });
    const expiredResponse = await fetch(`${baseUrl}/api/pedidos/mis-pedidos`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.equal(expiredResponse.status, 401);

    const token = jwt.sign({ id: userId }, jwtSecret, { expiresIn: '1h' });
    const listResponse = await fetch(`${baseUrl}/api/pedidos/mis-pedidos?usuario=${otherUserId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(listResponse.status, 200);
    assert.deepEqual(capturedFilter, { usuario: userId });

    const createResponse = await fetch(`${baseUrl}/api/pedidos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        usuario: otherUserId,
        productos: [{ producto: productId, cantidad: 2 }],
      }),
    });
    assert.equal(createResponse.status, 201);
    assert.equal(String(savedOrder.usuario), userId);
    assert.notEqual(String(savedOrder.usuario), otherUserId);
  } finally {
    Pedido.find = originalFind;
    Pedido.prototype.save = originalSave;
    Product.findById = originalFindById;
  }
});
