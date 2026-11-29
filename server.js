const express = require('express');
const fs = require('fs');
const path = require('path');
const db = require('./config/db');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function logBooking(text) {
    const logPath = path.join(__dirname, 'logs', 'bookings.log');
    fs.appendFile(logPath, `[${new Date().toISOString()}] ${text}\n`, (err) => {
        if (err) console.error(err);
    });
}

app.get('/api/specialties', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM specialties');
        res.json({ success: true, count: rows.length, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get('/api/doctors', async (req, res) => {
    try {
        const specialtyId = req.query.specialty_id;
        let sql = 'SELECT * FROM doctors';
        let params = [];
        if (specialtyId) {
            sql += ' WHERE specialty_id = ?';
            params.push(specialtyId);
        }
        const [rows] = await db.query(sql, params);
        res.json({ success: true, count: rows.length, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/api/appointments', async (req, res) => {
    try {
        const { patient_name, patient_phone, patient_email, doctor_id, appointment_date, appointment_time, notes } = req.body;
        if (!patient_name || !patient_phone || !doctor_id || !appointment_date || !appointment_time) {
            return res.status(400).json({ success: false, error: 'Please fill out all required fields.' });
        }
        const sql = `
            INSERT INTO appointments (patient_name, patient_phone, patient_email, doctor_id, appointment_date, appointment_time, notes, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed')
        `;
        const [result] = await db.query(sql, [patient_name, patient_phone, patient_email || '', doctor_id, appointment_date, appointment_time, notes || '']);
        logBooking(`NEW_BOOKING | ID: #${result.insertId} | Patient: ${patient_name} | Phone: ${patient_phone} | Date: ${appointment_date} ${appointment_time}`);
        res.status(201).json({
            success: true,
            message: 'Dental appointment booked successfully.',
            appointment_id: result.insertId
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get('/api/appointments', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM appointments ORDER BY appointment_id DESC');
        res.json({ success: true, count: rows.length, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.delete('/api/appointments/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const [result] = await db.query('DELETE FROM appointments WHERE appointment_id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Appointment not found.' });
        }
        logBooking(`CANCEL_BOOKING | ID: #${id}`);
        res.json({ success: true, message: `Appointment #${id} cancelled successfully.` });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/api/contact', (req, res) => {
    const { name, email, phone, message } = req.body;
    logBooking(`CONTACT_MESSAGE | From: ${name} (${email}, ${phone || 'N/A'}) | Message: ${message.substring(0, 50)}`);
    res.json({ success: true, message: `Thank you ${name}, your message has been received successfully.` });
});

app.listen(PORT, () => {
    console.log(`CareDental Server is running on port ${PORT}!`);
});
