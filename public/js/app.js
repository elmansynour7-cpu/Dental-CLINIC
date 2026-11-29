function showSection(id) {
    document.querySelectorAll('.page-section').forEach(function(s) {
        s.style.display = 'none';
    });
    var target = document.getElementById('sec-' + id);
    if (target) {
        target.style.display = 'block';
        window.scrollTo(0, 0);
    }
    document.querySelectorAll('.nav-link').forEach(function(link) {
        if (link.getAttribute('data-section') === id) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    if (id === 'doctors')      { loadSpecialtiesForFilter(); loadDoctors(null, null); }
    if (id === 'appointments') { loadAppointments(); }
    if (id === 'booking')      { loadSpecialties(); setupInputEvents(); }
}

function goToBooking(specialtyId) {
    showSection('booking');
    setTimeout(function() {
        var sel = document.getElementById('specialty-select');
        if (sel) {
            sel.value = String(specialtyId);
            loadDoctorsBySpecialty(String(specialtyId));
        }
    }, 400);
}

function goToBookingWithDoctor(specialtyId, doctorId) {
    showSection('booking');
    setTimeout(function() {
        var sel = document.getElementById('specialty-select');
        if (sel) {
            sel.value = String(specialtyId);
            loadDoctorsBySpecialty(String(specialtyId), String(doctorId));
        }
    }, 400);
}

document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.nav-link[data-section]').forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            showSection(this.getAttribute('data-section'));
        });
    });
    showSection('home');
    initSearch();
    initCanvas();
    initBookingEvents();
    initContactForm();
    var refreshBtn = document.getElementById('btn-refresh-appointments');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadAppointments);
    }
});

function initSearch() {
    function doSearch() {
        var query = prompt('Enter dentist name or specialty:');
        if (query && query.trim() !== '') {
            showSection('doctors');
            setTimeout(function() { loadDoctors(null, query.trim()); }, 150);
        }
    }
    var b1 = document.getElementById('btn-quick-search');
    var b2 = document.getElementById('btn-prompt-search');
    if (b1) b1.addEventListener('click', doSearch);
    if (b2) b2.addEventListener('click', doSearch);
}

function initCanvas() {
    var canvas = document.getElementById('ecg-canvas');
    if (!canvas) return;
    var ctx    = canvas.getContext('2d');
    var W      = canvas.width;
    var H      = canvas.height;
    var points = [];
    var x      = 0;

    function drawGrid() {
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth   = 1;
        for (var gx = 0; gx < W; gx += 20) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
        }
        for (var gy = 0; gy < H; gy += 20) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
        }
    }

    function getY(pos) {
        var c = pos % 160;
        var b = H / 2;
        if (c > 30 && c < 45)  return b - Math.sin((c - 30)  / 15 * Math.PI) * 12;
        if (c >= 50 && c < 55) return b + 10;
        if (c >= 55 && c < 65) return b - 65;
        if (c >= 65 && c < 72) return b + 25;
        if (c > 90 && c < 120) return b - Math.sin((c - 90)  / 30 * Math.PI) * 18;
        return b;
    }

    function render() {
        ctx.fillStyle = 'rgba(15,23,42,0.25)';
        ctx.fillRect(0, 0, W, H);
        drawGrid();
        x += 2.5;
        if (x > W) { x = 0; points = []; }
        var y = getY(x);
        points.push({ x: x, y: y });
        ctx.beginPath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth   = 2.5;
        ctx.shadowColor = '#0284c7';
        ctx.shadowBlur  = 8;
        for (var i = 0; i < points.length; i++) {
            if (i === 0) ctx.moveTo(points[i].x, points[i].y);
            else         ctx.lineTo(points[i].x, points[i].y);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle  = '#f43f5e';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur  = 12;
        ctx.fill();
        ctx.shadowBlur  = 0;
        requestAnimationFrame(render);
    }
    render();
}

function setupInputEvents() {
    document.querySelectorAll('#booking-form input, #booking-form select, #booking-form textarea').forEach(function(el) {
        el.addEventListener('focus', function() {
            this.classList.remove('input-error');
            this.style.borderColor = 'var(--primary-color)';
        });
        el.addEventListener('blur', function() {
            if (this.hasAttribute('required') && !this.value.trim()) {
                this.classList.add('input-error');
            } else {
                this.classList.remove('input-error');
                this.style.borderColor = '';
            }
        });
    });
    var dateInput = document.getElementById('appointment_date');
    if (dateInput) {
        var today = new Date().toISOString().split('T')[0];
        dateInput.min   = today;
        dateInput.value = today;
    }
}

function validateForm(e) {
    var name     = document.getElementById('patient_name').value.trim();
    var phone    = document.getElementById('patient_phone').value.trim();
    var date     = document.getElementById('appointment_date').value;
    var spec     = document.getElementById('specialty-select').value;
    var doc      = document.getElementById('doctor-select').value;
    var errDiv   = document.getElementById('error-box');

    errDiv.style.display = 'none';
    errDiv.textContent   = '';

    if (!/^[A-Za-z\s]{3,}$/.test(name)) {
        errDiv.textContent  = 'Error: Full name must be letters only, minimum 3 characters.';
        errDiv.style.display = 'block';
        document.getElementById('patient_name').classList.add('input-error');
        if (e) e.preventDefault();
        return false;
    }
    if (!/^(010|011|012|015)[0-9]{8}$/.test(phone)) {
        errDiv.textContent  = 'Error: Phone must be 11 digits starting with 010, 011, 012, or 015.';
        errDiv.style.display = 'block';
        document.getElementById('patient_phone').classList.add('input-error');
        if (e) e.preventDefault();
        return false;
    }
    if (!spec) {
        errDiv.textContent  = 'Error: Please choose a dental specialty.';
        errDiv.style.display = 'block';
        if (e) e.preventDefault();
        return false;
    }
    if (!doc) {
        errDiv.textContent  = 'Error: Please select an attending dentist.';
        errDiv.style.display = 'block';
        if (e) e.preventDefault();
        return false;
    }
    var selected = new Date(date);
    var today    = new Date();
    today.setHours(0, 0, 0, 0);
    if (selected < today) {
        errDiv.textContent  = 'Error: Appointment date cannot be in the past.';
        errDiv.style.display = 'block';
        if (e) e.preventDefault();
        return false;
    }
    return true;
}

function loadSpecialties() {
    var sel = document.getElementById('specialty-select');
    if (!sel) return;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/specialties', true);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
            var res  = JSON.parse(xhr.responseText);
            var html = '<option value="">-- Choose Specialty --</option>';
            res.data.forEach(function(s) {
                html += '<option value="' + s.specialty_id + '">' + s.name + '</option>';
            });
            sel.innerHTML = html;
        }
    };
    xhr.send();
}

function loadDoctorsBySpecialty(specId, selectedDocId) {
    var sel = document.getElementById('doctor-select');
    if (!sel) return;
    if (!specId) {
        sel.innerHTML = '<option value="">-- Select Specialty First --</option>';
        sel.disabled  = true;
        updateFee();
        return;
    }
    sel.disabled  = true;
    sel.innerHTML = '<option value="">Loading...</option>';
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/doctors?specialty_id=' + specId, true);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
            var res  = JSON.parse(xhr.responseText);
            var html = '<option value="">-- Select Dentist --</option>';
            res.data.forEach(function(d) {
                html += '<option value="' + d.doctor_id + '" data-fee="' + d.consultation_fee + '">'
                      + d.full_name + ' - ' + d.room_number + ' [' + d.consultation_fee + ' EGP]</option>';
            });
            sel.innerHTML = html;
            sel.disabled  = false;
            if (selectedDocId) {
                sel.value = selectedDocId;
            } else if (res.data.length > 0) {
                sel.selectedIndex = 1;
            }
            updateFee();
        }
    };
    xhr.send();
}

function updateFee() {
    var sel      = document.getElementById('doctor-select');
    var insurance = document.getElementById('check-insurance') ? document.getElementById('check-insurance').checked : false;
    var xray      = document.getElementById('check-ecg')       ? document.getElementById('check-ecg').checked       : false;
    var cleaning  = document.getElementById('check-sugar')     ? document.getElementById('check-sugar').checked     : false;
    var display   = document.getElementById('fee-display');
    var base = 0;
    if (sel && sel.selectedIndex > 0) {
        base = parseFloat(sel.options[sel.selectedIndex].getAttribute('data-fee')) || 0;
    }
    var extra    = (xray ? 100 : 0) + (cleaning ? 150 : 0);
    var subtotal = base + extra;
    var total    = insurance ? Math.round(subtotal * 0.80) : subtotal;
    if (display) {
        display.textContent = Math.max(0, total) + ' EGP' + (insurance ? ' (20% discount)' : '');
    }
}

function playSound() {
    var audio = document.getElementById('alert-sound');
    if (audio) {
        audio.play().catch(function() {
            var ctx = new (window.AudioContext || window.webkitAudioContext)();
            var osc = ctx.createOscillator();
            osc.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.3);
        });
    }
}

function initBookingEvents() {
    document.addEventListener('change', function(e) {
        if (!e.target) return;
        if (e.target.id === 'specialty-select') loadDoctorsBySpecialty(e.target.value);
        if (e.target.id === 'doctor-select' ||
            e.target.id === 'check-insurance' ||
            e.target.id === 'check-ecg' ||
            e.target.id === 'check-sugar') updateFee();
    });
    document.addEventListener('input', function(e) {
        if (e.target && e.target.id === 'pain_range') {
            var out = document.getElementById('pain-output');
            if (out) out.textContent = e.target.value + ' / 10';
        }
    });
    document.addEventListener('submit', function(e) {
        if (!e.target || e.target.id !== 'booking-form') return;
        e.preventDefault();
        if (!validateForm(e)) return;
        var btn = document.getElementById('btn-submit-booking');
        btn.disabled    = true;
        btn.textContent = 'Booking...';
        var payload = {
            patient_name:     document.getElementById('patient_name').value.trim(),
            patient_phone:    document.getElementById('patient_phone').value.trim(),
            patient_email:    document.getElementById('patient_email').value.trim(),
            doctor_id:        document.getElementById('doctor-select').value,
            appointment_date: document.getElementById('appointment_date').value,
            appointment_time: document.getElementById('appointment_time').value,
            notes:            document.getElementById('notes').value.trim()
        };
        var xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/appointments', true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.onreadystatechange = function() {
            if (xhr.readyState !== 4) return;
            btn.disabled    = false;
            btn.textContent = 'Confirm & Submit Dental Booking 🦷';
            var success = document.getElementById('success-box');
            var err     = document.getElementById('error-box');
            if (xhr.status === 200 || xhr.status === 201) {
                var res = JSON.parse(xhr.responseText);
                playSound();
                alert('Booking confirmed! ID: #' + res.appointment_id);
                success.innerHTML    = '<strong>Success:</strong> ' + res.message + ' - Booking #' + res.appointment_id;
                success.style.display = 'block';
                err.style.display    = 'none';
                e.target.reset();
                updateFee();
            } else {
                var errRes = JSON.parse(xhr.responseText);
                err.textContent   = errRes.error || 'Booking failed.';
                err.style.display = 'block';
                success.style.display = 'none';
            }
        };
        xhr.send(JSON.stringify(payload));
    });
}

function loadSpecialtiesForFilter() {
    var sel = document.getElementById('filter-specialty');
    if (!sel) return;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/specialties', true);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
            var res  = JSON.parse(xhr.responseText);
            var html = '<option value="">All Specialties</option>';
            res.data.forEach(function(s) {
                html += '<option value="' + s.specialty_id + '">' + s.name + '</option>';
            });
            sel.innerHTML = html;
        }
    };
    xhr.send();
    sel.addEventListener('change', function() { loadDoctors(this.value, null); });
}

function loadDoctors(specId, query) {
    var container = document.getElementById('doctors-container');
    var spinner   = document.getElementById('loading-spinner');
    if (!container) return;
    if (spinner) spinner.style.display = 'block';
    container.innerHTML = '';
    var url = '/api/doctors' + (specId ? '?specialty_id=' + specId : '');
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.onreadystatechange = function() {
        if (xhr.readyState !== 4) return;
        if (spinner) spinner.style.display = 'none';
        if (xhr.status === 200) {
            var res  = JSON.parse(xhr.responseText);
            var list = res.data || [];
            if (query) {
                var q = query.toLowerCase();
                list = list.filter(function(d) {
                    return d.full_name.toLowerCase().includes(q) || d.qualification.toLowerCase().includes(q);
                });
            }
            renderDoctors(list);
        } else {
            container.innerHTML = '<p>Failed to load doctors.</p>';
        }
    };
    xhr.send();
}

function renderDoctors(list) {
    var container = document.getElementById('doctors-container');
    if (!container) return;
    if (list.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding:40px;">No dentists found.</p>';
        return;
    }
    var html = '';
    list.forEach(function(d) {
        html += '<div class="card card-hover-effect">'
              + '<div class="card-icon">👨‍⚕️</div>'
              + '<h3 class="card-title">' + d.full_name + '</h3>'
              + '<div style="font-weight:600;color:var(--primary-color);margin-bottom:8px;">' + d.qualification + '</div>'
              + '<p class="card-desc">'
              + '📍 ' + d.room_number + '<br>'
              + '🗓️ ' + (d.available_days || 'Daily') + '<br>'
              + '💵 <strong>' + d.consultation_fee + ' EGP</strong>'
              + '</p>'
              + '<a href="#" class="btn btn-primary btn-sm" style="width:100%;margin-top:auto;"'
              + ' onclick="goToBookingWithDoctor(' + d.specialty_id + ',' + d.doctor_id + ');return false;">'
              + 'Book 📅</a>'
              + '</div>';
    });
    container.innerHTML = html;
}

function loadAppointments() {
    var tbody = document.getElementById('appointments-list-body');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="9">Loading...</td></tr>';
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/appointments', true);
    xhr.onreadystatechange = function() {
        if (xhr.readyState !== 4) return;
        if (xhr.status === 200) {
            var res = JSON.parse(xhr.responseText);
            renderAppointments(res.data || []);
        } else {
            tbody.innerHTML = '<tr><td colspan="9">Failed to load.</td></tr>';
        }
    };
    xhr.send();
}

function renderAppointments(list) {
    var tbody = document.getElementById('appointments-list-body');
    if (!tbody) return;
    if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9">No appointments found.</td></tr>';
        return;
    }
    var html = '';
    list.forEach(function(a) {
        var badge = a.status === 'cancelled' ? 'badge-cancelled'
                  : a.status === 'pending'   ? 'badge-pending'
                  : 'badge-confirmed';
        html += '<tr>'
              + '<td><strong>#' + a.appointment_id + '</strong></td>'
              + '<td>' + (a.patient_name  || '-') + '</td>'
              + '<td>' + (a.patient_phone || '-') + '</td>'
              + '<td>' + (a.doctor_name   || '-') + ' (' + (a.room_number || '-') + ')</td>'
              + '<td>' + (a.specialty_name || '-') + '</td>'
              + '<td>' + (a.appointment_date ? a.appointment_date.substring(0, 10) : '-') + '</td>'
              + '<td>' + (a.appointment_time || '-') + '</td>'
              + '<td><span class="badge ' + badge + '">' + (a.status || 'confirmed') + '</span></td>'
              + '<td><button onclick="cancelAppointment(' + a.appointment_id + ')" class="btn btn-danger btn-sm">Cancel</button></td>'
              + '</tr>';
    });
    tbody.innerHTML = html;
}

function cancelAppointment(id) {
    if (!confirm('Cancel appointment #' + id + '?')) return;
    var xhr = new XMLHttpRequest();
    xhr.open('DELETE', '/api/appointments/' + id, true);
    xhr.onreadystatechange = function() {
        if (xhr.readyState !== 4) return;
        var box = document.getElementById('status-alert');
        if (xhr.status === 200) {
            if (box) {
                box.className     = 'alert alert-success';
                box.style.display = 'block';
                box.textContent   = 'Appointment #' + id + ' cancelled.';
                setTimeout(function() { box.style.display = 'none'; }, 4000);
            }
            loadAppointments();
        } else {
            alert('Error cancelling appointment.');
        }
    };
    xhr.send();
}

function initContactForm() {
    document.addEventListener('submit', function(e) {
        if (!e.target || e.target.id !== 'contact-form') return;
        e.preventDefault();
        var name    = document.getElementById('contact_name').value.trim();
        var email   = document.getElementById('contact_email').value.trim();
        var phone   = document.getElementById('contact_phone').value.trim();
        var message = document.getElementById('contact_message').value.trim();
        var box     = document.getElementById('contact-alert');
        if (!name || !email || !message) {
            box.className     = 'alert alert-danger';
            box.textContent   = 'Please fill all required fields.';
            box.style.display = 'block';
            return;
        }
        var xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/contact', true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.onreadystatechange = function() {
            if (xhr.readyState !== 4) return;
            if (xhr.status === 200) {
                var res = JSON.parse(xhr.responseText);
                box.className     = 'alert alert-success';
                box.textContent   = res.message;
                box.style.display = 'block';
                e.target.reset();
            } else {
                box.className     = 'alert alert-danger';
                box.textContent   = 'Failed to send message.';
                box.style.display = 'block';
            }
        };
        xhr.send(JSON.stringify({ name: name, email: email, phone: phone, message: message }));
    });
}
