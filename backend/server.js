const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(require('express').static(require('path').join(__dirname, '..', 'frontend')));
app.use(cors());
app.use(express.json());

// Conexión a MySQL
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.error('❌ Error conectando a la base de datos:', err);
        console.error('📌 Verifica que MySQL esté corriendo y las credenciales en .env');
        return;
    }
    console.log('✅ Conectado a MySQL correctamente');
});

// ========== ENDPOINTS DE AUTENTICACIÓN ==========

// Login de administrador y colaborador
app.post('/api/login', (req, res) => {
    const { usuario, password, rol } = req.body;
    
    let sql, params;
    
    if (rol === 'admin') {
        sql = 'SELECT * FROM administrador WHERE usuario = ? AND password = ?';
        params = [usuario, password];
    } else {
        sql = 'SELECT * FROM profesional WHERE usuario = ? AND password = ?';
        params = [usuario, password];
    }
    
    db.query(sql, params, (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (result.length > 0) {
            res.json({ 
                success: true, 
                message: 'Login exitoso', 
                user: result[0],
                rol: rol 
            });
        } else {
            res.status(401).json({ success: false, message: 'Credenciales incorrectas' });
        }
    });
});

// ========== ENDPOINTS DE CITAS ==========

// Obtener todas las citas con información completa (para admin)
app.get('/api/citas', (req, res) => {
    const sql = `
        SELECT c.id_cita, c.num_cita, cl.nom_clie, cl.tel_clie, p.nom_prof, 
               s.nombre_servicio, s.precio, c.fecha, c.hora, c.estado
        FROM cita c
        JOIN cliente cl ON c.id_cedula_clie = cl.id_cedula_clie
        JOIN profesional p ON c.id_prof = p.id_prof
        LEFT JOIN servicio s ON c.id_servicio = s.id_servicio
        ORDER BY c.fecha DESC, c.hora DESC
    `;
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

// Obtener citas por profesional (para colaborador)
app.get('/api/citas/profesional/:id', (req, res) => {
    const { id } = req.params;
    const sql = `
        SELECT c.id_cita, c.num_cita, cl.nom_clie, cl.tel_clie, 
               s.nombre_servicio, s.precio, c.fecha, c.hora, c.estado
        FROM cita c
        JOIN cliente cl ON c.id_cedula_clie = cl.id_cedula_clie
        LEFT JOIN servicio s ON c.id_servicio = s.id_servicio
        WHERE c.id_prof = ?
        ORDER BY c.fecha DESC, c.hora DESC
    `;
    db.query(sql, [id], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

// Crear nueva cita
app.post('/api/citas', (req, res) => {
    const { cedula, nombre, telefono, id_prof, id_servicio, fecha, hora } = req.body;
    
    const checkCliente = 'SELECT * FROM cliente WHERE id_cedula_clie = ?';
    db.query(checkCliente, [cedula], (err, clienteResult) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (clienteResult.length === 0) {
            const insertCliente = 'INSERT INTO cliente (id_cedula_clie, nom_clie, tel_clie) VALUES (?, ?, ?)';
            db.query(insertCliente, [cedula, nombre, telefono], (err) => {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }
                crearCita();
            });
        } else {
            crearCita();
        }
        
        function crearCita() {
            const num_cita = Math.floor(100000 + Math.random() * 900000);
            
            const insertCita = `
                INSERT INTO cita (num_cita, id_cedula_clie, id_prof, id_servicio, fecha, hora)
                VALUES (?, ?, ?, ?, ?, ?)
            `;
            db.query(insertCita, [num_cita, cedula, id_prof, id_servicio, fecha, hora], (err, result) => {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }
                res.json({ 
                    success: true, 
                    message: 'Cita agendada exitosamente',
                    num_cita: num_cita
                });
            });
        }
    });
});

// Actualizar estado de cita (SOLO ADMIN)
app.put('/api/citas/:id/estado', (req, res) => {
    const { id } = req.params;
    const { estado, rol } = req.body;
    
    // Solo admin puede cambiar a cualquier estado
    if (rol !== 'admin') {
        return res.status(403).json({ 
            success: false, 
            message: 'Solo el administrador puede cambiar el estado de las citas' 
        });
    }
    
    const sql = 'UPDATE cita SET estado = ? WHERE id_cita = ?';
    db.query(sql, [estado, id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, message: 'Estado actualizado correctamente' });
    });
});

// ========== ENDPOINT PARA COLABORADOR CAMBIAR ESTADO ==========

// Colaborador puede cambiar el estado de sus propias citas (solo a completada)
app.put('/api/citas/colaborador/:id/estado', (req, res) => {
    const { id } = req.params;
    const { estado, id_prof } = req.body;
    
    // Solo permite marcar como completada
    if (estado !== 'completada') {
        return res.status(400).json({ 
            success: false, 
            message: 'Los colaboradores solo pueden marcar citas como completada' 
        });
    }
    
    // Verificar que la cita existe y pertenece al colaborador
    const verificarSql = 'SELECT id_prof, estado FROM cita WHERE id_cita = ?';
    db.query(verificarSql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (result.length === 0) {
            return res.status(404).json({ success: false, message: 'Cita no encontrada' });
        }
        
        // Verificar que la cita pertenece al colaborador autenticado
        if (result[0].id_prof !== parseInt(id_prof)) {
            return res.status(403).json({ 
                success: false, 
                message: 'No tienes permiso para modificar esta cita' 
            });
        }
        
        // Verificar que la cita no esté ya completada o cancelada
        if (result[0].estado === 'completada') {
            return res.status(400).json({ 
                success: false, 
                message: 'Esta cita ya está marcada como completada' 
            });
        }
        
        if (result[0].estado === 'cancelada') {
            return res.status(400).json({ 
                success: false, 
                message: 'No se puede completar una cita cancelada' 
            });
        }
        
        // Actualizar el estado
        const updateSql = 'UPDATE cita SET estado = ? WHERE id_cita = ?';
        db.query(updateSql, [estado, id], (err) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ 
                success: true, 
                message: 'Cita marcada como completada correctamente' 
            });
        });
    });
});

// ========== ENDPOINTS DE CONSULTA ==========

// Obtener profesionales (colaboradores)
app.get('/api/profesionales', (req, res) => {
    const sql = 'SELECT id_prof, nom_prof, usuario, email FROM profesional ORDER BY nom_prof';
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

// Obtener servicios (UN SOLO ENDPOINT - CORREGIDO)
app.get('/api/servicios', (req, res) => {
    const sql = 'SELECT * FROM servicio ORDER BY nombre_servicio';
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

// ========== ENDPOINTS PARA REPORTES DE PAGO ==========

// Obtener resumen de colaborador con clientes de últimos 15 días y cálculo de pago
app.get('/api/resumen-colaborador-pago/:id', (req, res) => {
    const { id } = req.params;
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() - 15);
    const fechaStr = fechaLimite.toISOString().split('T')[0];
    
    // 1. Obtener clientes atendidos en últimos 15 días
    const sqlClientes = `
        SELECT DISTINCT c.id_cita, c.num_cita, cl.nom_clie, cl.tel_clie, 
               s.nombre_servicio, s.precio, c.fecha, c.hora
        FROM cita c
        JOIN cliente cl ON c.id_cedula_clie = cl.id_cedula_clie
        JOIN servicio s ON c.id_servicio = s.id_servicio
        WHERE c.id_prof = ? AND c.estado = 'completada' AND c.fecha >= ?
        ORDER BY c.fecha DESC
    `;
    
    // 2. Obtener total de servicios
    const sqlTotal = `
        SELECT SUM(s.precio) as total_servicios
        FROM cita c
        JOIN servicio s ON c.id_servicio = s.id_servicio
        WHERE c.id_prof = ? AND c.estado = 'completada' AND c.fecha >= ?
    `;
    
    db.query(sqlClientes, [id, fechaStr], (err, clientes) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        db.query(sqlTotal, [id, fechaStr], (err, totalResult) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            
            const totalServicios = totalResult[0]?.total_servicios || 0;
            const pagoColaborador = totalServicios * 0.9;  // 90% para colaborador
            const gananciaAdmin = totalServicios * 0.1;     // 10% para administración
            
            res.json({
                colaborador_id: id,
                clientes: clientes,
                total_servicios: totalServicios,
                pago_colaborador: pagoColaborador,
                ganancia_administracion: gananciaAdmin,
                fecha_desde: fechaStr,
                fecha_hasta: new Date().toISOString().split('T')[0]
            });
        });
    });
});

// Obtener resumen de TODOS los colaboradores con cálculos de pago (para admin)
app.get('/api/resumen-todos-pagos', (req, res) => {
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() - 15);
    const fechaStr = fechaLimite.toISOString().split('T')[0];
    
    const sql = `
        SELECT p.id_prof, p.nom_prof, p.email,
               COALESCE(SUM(s.precio), 0) as total_servicios,
               COUNT(c.id_cita) as total_citas
        FROM profesional p
        LEFT JOIN cita c ON p.id_prof = c.id_prof AND c.estado = 'completada' AND c.fecha >= ?
        LEFT JOIN servicio s ON c.id_servicio = s.id_servicio
        GROUP BY p.id_prof, p.nom_prof, p.email
        ORDER BY p.nom_prof
    `;
    
    db.query(sql, [fechaStr], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        let totalGeneralLocal = 0;
        let totalPagarColaboradores = 0;
        let totalServiciosGeneral = 0;
        
        const colaboradores = results.map(row => {
            const totalServicios = parseFloat(row.total_servicios) || 0;
            const pagoColaborador = totalServicios * 0.9;
            const gananciaAdmin = totalServicios * 0.1;
            
            totalPagarColaboradores += pagoColaborador;
            totalGeneralLocal += gananciaAdmin;
            totalServiciosGeneral += totalServicios;
            
            return {
                id: row.id_prof,
                nombre: row.nom_prof,
                email: row.email,
                total_citas: row.total_citas || 0,
                total_servicios: totalServicios,
                pago_colaborador: pagoColaborador,
                ganancia_administracion: gananciaAdmin
            };
        });
        
        res.json({
            periodo: {
                desde: fechaStr,
                hasta: new Date().toISOString().split('T')[0]
            },
            colaboradores: colaboradores,
            resumen_general: {
                total_servicios: totalServiciosGeneral,
                total_pagar_colaboradores: totalPagarColaboradores,
                total_ganancia_local: totalGeneralLocal
            }
        });
    });
});

// Obtener detalle de clientes por colaborador para PDF
app.get('/api/detalle-clientes-colaborador/:id', (req, res) => {
    const { id } = req.params;
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() - 15);
    const fechaStr = fechaLimite.toISOString().split('T')[0];
    
    const sql = `
        SELECT c.num_cita, cl.nom_clie, cl.tel_clie, 
               s.nombre_servicio, s.precio, c.fecha, c.hora
        FROM cita c
        JOIN cliente cl ON c.id_cedula_clie = cl.id_cedula_clie
        JOIN servicio s ON c.id_servicio = s.id_servicio
        WHERE c.id_prof = ? AND c.estado = 'completada' AND c.fecha >= ?
        ORDER BY c.fecha DESC
    `;
    
    db.query(sql, [id, fechaStr], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

// ========== ENDPOINTS PARA REPORTES LEGACY (MANTENER COMPATIBILIDAD) ==========

// Obtener resumen de servicios realizados por profesional (legacy)
app.get('/api/resumen-profesional/:id', (req, res) => {
    const { id } = req.params;
    const sql = `
        SELECT s.nombre_servicio, COUNT(*) as cantidad, SUM(s.precio) as total
        FROM cita c
        JOIN servicio s ON c.id_servicio = s.id_servicio
        WHERE c.id_prof = ? AND c.estado = 'completada'
        GROUP BY s.id_servicio, s.nombre_servicio
    `;
    db.query(sql, [id], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        let totalGeneral = 0;
        results.forEach(r => {
            totalGeneral += parseFloat(r.total);
        });
        
        res.json({
            servicios: results,
            totalGeneral: totalGeneral
        });
    });
});

// Obtener resumen de todos los profesionales (legacy)
app.get('/api/resumen-todos-profesionales', (req, res) => {
    const sql = `
        SELECT p.id_prof, p.nom_prof, 
               s.nombre_servicio, COUNT(c.id_cita) as cantidad, SUM(s.precio) as total
        FROM cita c
        JOIN profesional p ON c.id_prof = p.id_prof
        JOIN servicio s ON c.id_servicio = s.id_servicio
        WHERE c.estado = 'completada'
        GROUP BY p.id_prof, p.nom_prof, s.id_servicio, s.nombre_servicio
        ORDER BY p.nom_prof, s.nombre_servicio
    `;
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        const profesionales = {};
        results.forEach(row => {
            if (!profesionales[row.id_prof]) {
                profesionales[row.id_prof] = {
                    nom_prof: row.nom_prof,
                    servicios: [],
                    totalGeneral: 0
                };
            }
            profesionales[row.id_prof].servicios.push({
                nombre_servicio: row.nombre_servicio,
                cantidad: row.cantidad,
                total: parseFloat(row.total)
            });
            profesionales[row.id_prof].totalGeneral += parseFloat(row.total);
        });
        
        res.json(profesionales);
    });
});

// ========== INICIAR SERVIDOR ==========

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📋 Endpoints disponibles:`);
    console.log(`   POST   /api/login`);
    console.log(`   GET    /api/citas`);
    console.log(`   GET    /api/citas/profesional/:id`);
    console.log(`   POST   /api/citas`);
    console.log(`   PUT    /api/citas/:id/estado (SOLO ADMIN)`);
    console.log(`   PUT    /api/citas/colaborador/:id/estado (COLABORADOR)`);
    console.log(`   GET    /api/profesionales`);
    console.log(`   GET    /api/servicios`);
    console.log(`   GET    /api/resumen-colaborador-pago/:id`);
    console.log(`   GET    /api/resumen-todos-pagos`);
    console.log(`   GET    /api/detalle-clientes-colaborador/:id`);
    console.log(`   GET    /api/resumen-profesional/:id (legacy)`);
    console.log(`   GET    /api/resumen-todos-profesionales (legacy)`);
});