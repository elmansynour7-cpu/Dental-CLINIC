const mysql = require('mysql2/promise');

const mockSpecialties = [
    { specialty_id: 1, name: 'Orthodontics & Dentofacial Orthopedics', description: 'Clear aligners, metal braces, and bite correction', icon_class: 'smile' },
    { specialty_id: 2, name: 'Dental Implants & Oral Surgery', description: 'Titanium implants, wisdom tooth extraction, and surgery', icon_class: 'tooth' },
    { specialty_id: 3, name: 'Endodontics & Root Canal Treatment', description: 'Single-visit painless root canal therapy', icon_class: 'shield' },
    { specialty_id: 4, name: 'Cosmetic Dentistry & Teeth Whitening', description: 'Hollywood smile, veneers, and laser whitening', icon_class: 'sparkles' },
    { specialty_id: 5, name: 'Pediatric Dentistry', description: 'Pain-free dental care for children and fluoride treatments', icon_class: 'baby' }
];

const mockDoctors = [
    { doctor_id: 1, specialty_id: 1, full_name: 'Dr. Ahmed El-Sherif', qualification: 'Consultant Orthodontist', consultation_fee: 250.00, room_number: 'Room 101', available_days: 'Sat,Mon,Wed' },
    { doctor_id: 2, specialty_id: 1, full_name: 'Dr. Noha Abdel-Salam', qualification: 'Specialist Invisalign', consultation_fee: 220.00, room_number: 'Room 102', available_days: 'Sun,Tue,Thu' },
    { doctor_id: 3, specialty_id: 2, full_name: 'Dr. Sara Abdel-Moneim', qualification: 'Consultant Oral Surgeon', consultation_fee: 300.00, room_number: 'Room 201', available_days: 'Sun,Tue,Thu' },
    { doctor_id: 4, specialty_id: 2, full_name: 'Dr. Hazem El-Kady', qualification: 'Consultant Dental Implants', consultation_fee: 280.00, room_number: 'Room 202', available_days: 'Sat,Mon,Wed' },
    { doctor_id: 5, specialty_id: 3, full_name: 'Dr. Tarek Mahmoud', qualification: 'Specialist Microscopic Endodontics', consultation_fee: 200.00, room_number: 'Room 301', available_days: 'Mon,Wed,Fri' },
    { doctor_id: 6, specialty_id: 3, full_name: 'Dr. Rania Farouk', qualification: 'Specialist Root Canal Therapy', consultation_fee: 190.00, room_number: 'Room 302', available_days: 'Sat,Sun,Tue' },
    { doctor_id: 7, specialty_id: 4, full_name: 'Dr. Mariam Khaled', qualification: 'Specialist Digital Smile Design', consultation_fee: 220.00, room_number: 'Room 401', available_days: 'Sat,Sun,Tue' },
    { doctor_id: 8, specialty_id: 4, full_name: 'Dr. Karim Samy', qualification: 'Consultant Dental Veneers', consultation_fee: 240.00, room_number: 'Room 402', available_days: 'Mon,Wed,Thu' },
    { doctor_id: 9, specialty_id: 5, full_name: 'Dr. Youssef Ibrahim', qualification: 'Specialist Pediatric Dentistry', consultation_fee: 180.00, room_number: 'Room 501', available_days: 'Sat,Mon,Thu' },
    { doctor_id: 10, specialty_id: 5, full_name: 'Dr. Dina Salah', qualification: 'Consultant Pediatric Dental Care', consultation_fee: 190.00, room_number: 'Room 502', available_days: 'Sun,Tue,Wed' }
];

let mockAppointments = [
    {
        appointment_id: 1,
        patient_name: 'Michael John',
        patient_phone: '01012345678',
        patient_email: 'michael.john@example.com',
        doctor_id: 7,
        appointment_date: '2026-12-02',
        appointment_time: '18:00:00',
        notes: 'Laser whitening checkup',
        status: 'confirmed',
        created_at: new Date().toISOString()
    }
];

let nextAppointmentId = 2;

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'care_clinic_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

let pool = null;
let useMySQL = false;

async function initDB() {
    try {
        pool = mysql.createPool(dbConfig);
        const connection = await pool.getConnection();
        connection.release();
        useMySQL = true;
    } catch (err) {
        useMySQL = false;
    }
}

async function query(sql, params = []) {
    if (useMySQL && pool) {
        try {
            return await pool.query(sql, params);
        } catch (err) {
            console.error(err.message);
        }
    }

    const normalized = sql.trim().toLowerCase();

    if (normalized.startsWith('select') && normalized.includes('from specialties')) {
        return [mockSpecialties, []];
    }

    if (normalized.startsWith('select') && normalized.includes('from doctors')) {
        if (params.length > 0 && normalized.includes('where specialty_id =')) {
            const specId = Number(params[0]);
            const filtered = mockDoctors.filter(d => d.specialty_id === specId);
            return [filtered, []];
        }
        return [mockDoctors, []];
    }

    if (normalized.startsWith('select') && normalized.includes('from appointments')) {
        const enriched = mockAppointments.map(app => {
            const doc = mockDoctors.find(d => d.doctor_id === Number(app.doctor_id)) || {};
            const spec = mockSpecialties.find(s => s.specialty_id === Number(doc.specialty_id)) || {};
            return {
                ...app,
                doctor_name: doc.full_name || 'General Dentist',
                specialty_name: spec.name || 'General Dentistry',
                room_number: doc.room_number || 'Room 101',
                consultation_fee: doc.consultation_fee || 200
            };
        });
        return [enriched, []];
    }

    if (normalized.startsWith('insert into appointments')) {
        const newApp = {
            appointment_id: nextAppointmentId++,
            patient_name: params[0],
            patient_phone: params[1],
            patient_email: params[2],
            doctor_id: Number(params[3]),
            appointment_date: params[4],
            appointment_time: params[5],
            notes: params[6] || '',
            status: 'confirmed',
            created_at: new Date().toISOString()
        };
        mockAppointments.push(newApp);
        return [{ insertId: newApp.appointment_id, affectedRows: 1 }, []];
    }

    if (normalized.startsWith('delete from appointments')) {
        const idToDelete = Number(params[0]);
        const initialLength = mockAppointments.length;
        mockAppointments = mockAppointments.filter(a => a.appointment_id !== idToDelete);
        const affectedRows = initialLength - mockAppointments.length;
        return [{ affectedRows }, []];
    }

    return [[], []];
}

initDB();

module.exports = {
    query,
    isUsingMySQL: () => useMySQL
};
