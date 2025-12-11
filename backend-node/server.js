const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const JWT_SECRET = 'mi_secreto_super_seguro';

const db = mysql.createPool({
    host: 'db-mysql',
    user: 'root',
    password: 'root_password',
    database: 'db_usuarios_sistema',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const DOTNET_URL = 'http://backend-dotnet/notificar';
const getWelcomeHTML = (nombre) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px;">
        <div style="background-color: #0d6efd; padding: 20px; text-align: center; color: white;">
            <h1>¡Bienvenido a Veterinaria System!</h1>
        </div>
        <div style="padding: 20px; background-color: #ffffff;">
            <p>Hola <strong>${nombre}</strong>,</p>
            <p>Tu cuenta ha sido creada exitosamente.</p>
        </div>
    </div>
`;

const getCodeHTML = (codigo) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px;">
        <div style="background-color: #ffc107; padding: 20px; text-align: center;">
            <h2>Recuperación de Cuenta</h2>
        </div>
        <div style="padding: 30px; text-align: center;">
            <p>Tu código de seguridad es:</p>
            <h1 style="letter-spacing: 5px;">${codigo}</h1>
        </div>
    </div>
`;
app.post('/registro', async (req, res) => {
    const { nombre, apellidos, email, password, telefono } = req.body;
    if (!nombre || !apellidos || !email || !password || !telefono) {
        return res.status(400).json({ error: 'Por favor completa todos los campos obligatorios.' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const id = uuidv4();
        
        db.query('SELECT email FROM usuarios WHERE email = ?', [email], (err, results) => {
            if (results.length > 0) return res.status(400).json({ error: 'El correo ya está registrado' });
            
            const sql = `INSERT INTO usuarios (id, nombre, apellidos, email, password, telefono) VALUES (?, ?, ?, ?, ?, ?)`;
            db.query(sql, [id, nombre, apellidos, email, hashedPassword, telefono], async (err, result) => {
                if (err) return res.status(500).json({ error: err.message });

                try {
                    await axios.post(DOTNET_URL, {
                        tipo: 'BIENVENIDA',
                        email: email,
                        mensaje: getWelcomeHTML(nombre)
                    });
                } catch (e) { console.log('Error .NET:', e.message); }

                res.json({ msg: 'Usuario registrado exitosamente' });
            });
        });
    } catch (error) { res.status(500).json({ error: 'Error interno' }); }
});
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Ingresa correo y contraseña.' });
    }

    db.query('SELECT * FROM usuarios WHERE email = ?', [email], async (err, results) => {
        if (err || results.length === 0) return res.status(401).json({ error: 'Credenciales inválidas' });
        const user = results[0];
        
        if (!user.activo) return res.status(401).json({ error: 'Usuario inactivo' });

        const validPass = await bcrypt.compare(password, user.password);
        if (!validPass) return res.status(401).json({ error: 'Credenciales inválidas' });

        db.query('UPDATE usuarios SET fecha_ultima_sesion = NOW() WHERE id = ?', [user.id]);
        
        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '2h' });

        res.json({ 
            msg: 'Login exitoso', 
            token, 
            usuario: { 
                nombre: user.nombre, 
                apellidos: user.apellidos, 
                email: user.email, 
                telefono: user.telefono 
            } 
        });
    });
});
app.put('/perfil', (req, res) => {
    const { nombre, apellidos, telefono } = req.body;
    if (!nombre || !apellidos || !telefono) {
        return res.status(400).json({ error: 'No puedes dejar campos vacíos en tu perfil.' });
    }

    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(403).json({ error: 'No autorizado' });
    const token = authHeader.split(' ')[1];

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Token inválido' });
        
        const sql = 'UPDATE usuarios SET nombre = ?, apellidos = ?, telefono = ? WHERE id = ?';
        db.query(sql, [nombre, apellidos, telefono, user.id], (error, result) => {
            if (error) return res.status(500).json({ error: error.message });
            res.json({ msg: 'Perfil actualizado correctamente' });
        });
    });
});
app.post('/recuperar-password', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'El correo es obligatorio.' });

    const codigo = Math.floor(100000 + Math.random() * 900000).toString();

    db.query('UPDATE usuarios SET codigo_recuperacion = ? WHERE email = ?', [codigo, email], async (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Correo no registrado' });
        
        try {
            await axios.post(DOTNET_URL, {
                tipo: 'SEGURIDAD',
                email: email,
                mensaje: getCodeHTML(codigo)
            });
            res.json({ msg: 'Código enviado' });
        } catch (e) { res.status(500).json({ error: 'Error mensajería' }); }
    });
});
app.post('/verificar-codigo', (req, res) => {
    const { email, codigo } = req.body;
    if (!codigo) return res.status(400).json({ error: 'Ingresa el código.' });

    db.query('SELECT * FROM usuarios WHERE email = ? AND codigo_recuperacion = ?', [email, codigo], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(400).json({ error: 'Código incorrecto' });
        
        try {
            await axios.post(DOTNET_URL, {
                tipo: 'NOTIFICACION',
                email: email,
                mensaje: "Verificación de código exitosa."
            });
        } catch (e) { }

        res.json({ msg: 'Código válido' });
    });
});

app.post('/cambiar-password', async (req, res) => {
    const { email, codigo, nuevaPassword } = req.body;
    if (!nuevaPassword) return res.status(400).json({ error: 'La nueva contraseña es obligatoria.' });

    db.query('SELECT * FROM usuarios WHERE email = ? AND codigo_recuperacion = ?', [email, codigo], async (err, results) => {
        if (results.length === 0) return res.status(400).json({ error: 'Solicitud inválida' });

        const usuario = results[0];
        const esMismaPassword = await bcrypt.compare(nuevaPassword, usuario.password);
        if (esMismaPassword) {
            return res.status(400).json({ error: 'No puedes usar la misma contraseña anterior.' });
        }

        const hashedPassword = await bcrypt.hash(nuevaPassword, 10);
        
        db.query('UPDATE usuarios SET password = ?, codigo_recuperacion = NULL WHERE email = ?', [hashedPassword, email], (err) => {
            if(err) return res.status(500).json({ error: err.message });
            res.json({ msg: 'Contraseña actualizada' });
        });
    });
});

app.listen(3000, () => console.log('Server Node listo en puerto 3000'));