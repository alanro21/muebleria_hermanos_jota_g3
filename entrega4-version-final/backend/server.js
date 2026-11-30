require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const loggerMiddleware = require('./middleware/logger');
const Usuario = require('./models/Usuario');
const { router: productosRouter } = require('./routes/productos');
const { router: authRouter } = require('./routes/auth')
const { router: pruebaAuthRouter } = require('./routes/pruebaAuth');
const { router: pedidosRouter } = require('./routes/pedidos')

const app = express();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(loggerMiddleware);

app.use('/api/productos', productosRouter);
app.use('/api/auth', authRouter);
app.use('/api/test', pruebaAuthRouter);
app.use('/api/pedidos', pedidosRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

let databaseReady = Promise.resolve();
if (process.env.MONGO_URI) {
  databaseReady = mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
      await Usuario.createIndexes();
      console.log('¡Conexión exitosa e índices de usuarios listos!');
    });
} else {
  console.error('Sin MONGO_URI: las rutas de productos devolverán HTTP 503.');
}

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  databaseReady
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Servidor corriendo en el puerto ${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Error al conectar o preparar índices:', error);
      process.exitCode = 1;
    });
} else {
  databaseReady.catch((error) => {
    console.error('Error al conectar o preparar índices:', error);
  });
}

module.exports = app;
