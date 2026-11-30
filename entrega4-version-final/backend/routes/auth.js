const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const router = express.Router();
const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;

function emailNormalizado(email) {
    return email.trim().toLowerCase();
}

function respuestaEmailDuplicado(res) {
    return res.status(409).json({
        error: 'El email ya esta registrado'
    });
}

router.post('/register', async (req, res) => {
    try {
        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const { nombre, email, password } = body;

        if (
            typeof nombre !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !nombre.trim() ||
            !email.trim() ||
            !password.trim()
        ) {
            return res.status(400).json({
                error: 'Nombre, email y contraseña son obligatorios'
            });
        }

        const nombreNormalizado = nombre.trim();
        const emailLimpio = emailNormalizado(email);
        const passwordBytes = Buffer.byteLength(password, 'utf8');

        if (!emailValido.test(emailLimpio)) {
            return res.status(400).json({
                error: 'El email no es válido'
            });
        }

        if (password.trim().length < 6 || passwordBytes > MAX_PASSWORD_BYTES) {
            return res.status(400).json({
                error: 'La contraseña debe tener al menos 6 caracteres y no superar 72 bytes'
            });
        }

        const usuarioExistente = await Usuario.findOne({ email: emailLimpio });
        if (usuarioExistente) {
            return respuestaEmailDuplicado(res);
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const nuevoUsuario = new Usuario({
            nombre: nombreNormalizado,
            email: emailLimpio,
            password: passwordHash
        });

        await nuevoUsuario.save();
        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario: {
                id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                email: nuevoUsuario.email
            }
        });
    } catch (error) {
        if (error && error.code === 11000) {
            return respuestaEmailDuplicado(res);
        }
        return res.status(500).json({
            error: 'Error al registrar el usuario'
        });
    }
});

router.post('/login', async (req, res) => {
    try {
        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const { email, password } = body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                error: 'Email y contraseña son obligatorios'
            });
        }

        const emailLimpio = emailNormalizado(email);
        if (!emailValido.test(emailLimpio) || Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
            return res.status(400).json({
                error: 'Email o contraseña inválidos'
            });
        }

        const usuario = await Usuario.findOne({ email: emailLimpio });
        if (!usuario) {
            return res.status(401).json({
                error: 'Credenciales incorrectas'
            });
        }

        const passwordValida = await bcrypt.compare(password, usuario.password);
        if (!passwordValida) {
            return res.status(401).json({
                error: 'Credenciales incorrectas'
            });
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret || !jwtSecret.trim()) {
            console.error('JWT_SECRET no está configurado');
            return res.status(500).json({
                error: 'Error al iniciar sesión'
            });
        }

        const token = jwt.sign(
            { id: String(usuario._id) },
            jwtSecret,
            { expiresIn: '1d' }
        );

        return res.status(200).json({
            token,
            user: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: 'Error al iniciar sesión'
        });
    }
});

module.exports = { router };