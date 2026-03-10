// --- Simulación de Base de Datos en LocalStorage ---
const STORAGE_KEYS = {
    USER: 'mediturno_user',
    APPOINTMENTS: 'mediturno_appointments'
};

// "Base de datos" de usuarios válidos (simulación)
const VALID_USERS = ['paciente1', 'admin', 'maria_garcia'];

// --- Estado de la Aplicación ---
let currentUser = null;
let appointments = [];

// --- Elementos del DOM ---
const loginSection = document.getElementById('login-section');
const dashboardSection = document.getElementById('dashboard-section');
const usernameInput = document.getElementById('username-input');
const loginBtn = document.getElementById('login-btn');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');
const displayNameSpan = document.getElementById('display-name');
const appointmentDesc = document.getElementById('appointment-desc');
const appointmentDate = document.getElementById('appointment-date');
const addAppointmentBtn = document.getElementById('add-appointment-btn');
const appointmentError = document.getElementById('appointment-error');
const appointmentList = document.getElementById('appointment-list-container');
const noAppointmentsMsg = document.getElementById('no-appointments-msg');

// --- Funciones de Utilidad (LocalStorage) ---

function loadFromStorage() {
    // Cargar usuario
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
    if (storedUser) {
        currentUser = storedUser;
    }

    // Cargar citas (si existen)
    const storedAppointments = localStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
    if (storedAppointments) {
        try {
            appointments = JSON.parse(storedAppointments);
        } catch (e) {
            appointments = [];
        }
    } else {
        // Datos de ejemplo para cuando no hay citas
        appointments = [];
    }
}

function saveAppointments() {
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
}

function saveUser(username) {
    localStorage.setItem(STORAGE_KEYS.USER, username);
    currentUser = username;
}

function clearSession() {
    localStorage.removeItem(STORAGE_KEYS.USER);
    currentUser = null;
    // Nota: No borramos las citas, solo la sesión.
}

// --- Funciones de Renderizado ---

function renderAppointments() {
    // Limpiar lista actual
    appointmentList.innerHTML = '';

    if (!appointments || appointments.length === 0) {
        noAppointmentsMsg.style.display = 'block';
        return;
    }

    noAppointmentsMsg.style.display = 'none';

    // Ordenar citas por fecha (más próximas primero)
    const sortedAppointments = [...appointments].sort((a, b) => new Date(a.date) - new Date(b.date));

    sortedAppointments.forEach((app, index) => {
        const li = document.createElement('li');
        
        const infoDiv = document.createElement('div');
        infoDiv.className = 'appointment-info';
        
        const descSpan = document.createElement('span');
        descSpan.className = 'appointment-desc';
        descSpan.textContent = app.description;
        
        const dateSpan = document.createElement('span');
        dateSpan.className = 'appointment-date';
        // Formatear fecha para mostrar (opcional)
        const formattedDate = new Date(app.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
        dateSpan.textContent = formattedDate;
        
        infoDiv.appendChild(descSpan);
        infoDiv.appendChild(dateSpan);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '✕';
        // Usar el índice original del array para eliminar, no el ordenado
        deleteBtn.dataset.id = app.id; // Usaremos un ID único
        
        li.appendChild(infoDiv);
        li.appendChild(deleteBtn);
        
        appointmentList.appendChild(li);
    });

    // Agregar event listeners a los botones de eliminar
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.dataset.id;
            deleteAppointment(id);
        });
    });
}

function renderUI() {
    if (currentUser) {
        // Mostrar dashboard
        loginSection.classList.add('hidden');
        dashboardSection.classList.remove('hidden');
        displayNameSpan.textContent = currentUser;
        renderAppointments();
    } else {
        // Mostrar login
        loginSection.classList.remove('hidden');
        dashboardSection.classList.add('hidden');
        usernameInput.value = 'paciente1'; // Valor por defecto
        loginError.textContent = '';
    }
}

// --- Funciones de Negocio (Lógica de Citas) ---

function addAppointment(description, date) {
    if (!description || !date) {
        appointmentError.textContent = 'Por favor, completa todos los campos.';
        return false;
    }

    // Crear nueva cita con un ID único
    const newAppointment = {
        id: Date.now().toString(), // Simple ID basado en timestamp
        description: description.trim(),
        date: date,
        createdBy: currentUser,
        createdAt: new Date().toISOString()
    };

    appointments.push(newAppointment);
    saveAppointments();
    appointmentError.textContent = ''; // Limpiar error
    // Limpiar formulario
    appointmentDesc.value = '';
    appointmentDate.value = '';
    renderAppointments();
    return true;
}

function deleteAppointment(id) {
    appointments = appointments.filter(app => app.id !== id);
    saveAppointments();
    renderAppointments();
}

// --- Event Listeners ---

// Login
loginBtn.addEventListener('click', () => {
    const username = usernameInput.value.trim().toLowerCase();

    if (!username) {
        loginError.textContent = 'Por favor, ingresa un usuario.';
        return;
    }

    // Simular autenticación: verificar si el usuario existe en nuestra "base de datos"
    if (VALID_USERS.includes(username)) {
        saveUser(username);
        renderUI();
        loginError.textContent = '';
    } else {
        loginError.textContent = 'Usuario no válido. Prueba con "paciente1" o "admin".';
    }
});

// Permitir login con Enter
usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        loginBtn.click();
    }
});

// Logout
logoutBtn.addEventListener('click', () => {
    clearSession();
    renderUI();
});

// Agregar cita
addAppointmentBtn.addEventListener('click', () => {
    addAppointment(appointmentDesc.value, appointmentDate.value);
});

// Permitir agregar cita con Enter en el campo de descripción
appointmentDesc.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addAppointmentBtn.click();
    }
});

// --- Inicialización de la App ---
function init() {
    // Cargar datos desde localStorage
    loadFromStorage();
    
    // Si no hay citas, crear algunas de ejemplo (opcional)
    if (appointments.length === 0) {
        // Ejemplo: agregar una cita de muestra para hoy + 2 días
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 2);
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);

        const exampleAppointments = [
            { id: '1', description: 'Consulta general con Dr. Pérez', date: tomorrow.toISOString().split('T')[0], createdBy: 'paciente1' },
            { id: '2', description: 'Revisión de resultados', date: nextWeek.toISOString().split('T')[0], createdBy: 'paciente1' }
        ];
        
        // Solo agregar ejemplos si no hay usuario o para demo, pero mejor mantenerlo simple
        // Para este prototipo, no agregamos ejemplos automáticamente para no sobreescribir.
        // appointments = exampleAppointments; // Descomentar si quieres datos de ejemplo siempre.
    }

    // Establecer fecha mínima en el input de fecha (hoy)
    const today = new Date().toISOString().split('T')[0];
    appointmentDate.min = today;

    // Renderizar la UI según el estado actual
    renderUI();
}

// Iniciar la aplicación
init();