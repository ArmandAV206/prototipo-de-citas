const STORAGE_KEYS = {
    USER: 'mediturno_user',
    APPOINTMENTS: 'mediturno_appointments'
};

const VALID_USERS = ['paciente1', 'admin', 'maria_garcia'];

let currentUser = null;
let appointments = [];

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



function loadFromStorage() {
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
    if (storedUser) {
        currentUser = storedUser;
    }

    const storedAppointments = localStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
    if (storedAppointments) {
        try {
            appointments = JSON.parse(storedAppointments);
        } catch (e) {
            appointments = [];
        }
    } else {
        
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
    
}



function renderAppointments() {
   
    appointmentList.innerHTML = '';

    if (!appointments || appointments.length === 0) {
        noAppointmentsMsg.style.display = 'block';
        return;
    }

    noAppointmentsMsg.style.display = 'none';

    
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
        
        const formattedDate = new Date(app.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
        dateSpan.textContent = formattedDate;
        
        infoDiv.appendChild(descSpan);
        infoDiv.appendChild(dateSpan);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '✕';
        
        deleteBtn.dataset.id = app.id; 
        
        li.appendChild(infoDiv);
        li.appendChild(deleteBtn);
        
        appointmentList.appendChild(li);
    });

    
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
        
        loginSection.classList.add('hidden');
        dashboardSection.classList.remove('hidden');
        displayNameSpan.textContent = currentUser;
        renderAppointments();
    } else {
        
        loginSection.classList.remove('hidden');
        dashboardSection.classList.add('hidden');
        usernameInput.value = 'paciente1'; // Valor por defecto
        loginError.textContent = '';
    }
}



function addAppointment(description, date) {
    if (!description || !date) {
        appointmentError.textContent = 'Por favor, completa todos los campos.';
        return false;
    }

    
    const newAppointment = {
        id: Date.now().toString(), 
        description: description.trim(),
        date: date,
        createdBy: currentUser,
        createdAt: new Date().toISOString()
    };

    appointments.push(newAppointment);
    saveAppointments();
    appointmentError.textContent = ''; 
    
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




loginBtn.addEventListener('click', () => {
    const username = usernameInput.value.trim().toLowerCase();

    if (!username) {
        loginError.textContent = 'Por favor, ingresa un usuario.';
        return;
    }

    
    if (VALID_USERS.includes(username)) {
        saveUser(username);
        renderUI();
        loginError.textContent = '';
    } else {
        loginError.textContent = 'Usuario no válido. Prueba con "paciente1" o "admin".';
    }
});


usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        loginBtn.click();
    }
});


logoutBtn.addEventListener('click', () => {
    clearSession();
    renderUI();
});


addAppointmentBtn.addEventListener('click', () => {
    addAppointment(appointmentDesc.value, appointmentDate.value);
});


appointmentDesc.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addAppointmentBtn.click();
    }
});


function init() {
    
    loadFromStorage();
    
    
    if (appointments.length === 0) {
        
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 2);
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);

        const exampleAppointments = [
            { id: '1', description: 'Consulta general con Dr. Pérez', date: tomorrow.toISOString().split('T')[0], createdBy: 'paciente1' },
            { id: '2', description: 'Revisión de resultados', date: nextWeek.toISOString().split('T')[0], createdBy: 'paciente1' }
        ];
        
        
    }

    
    const today = new Date().toISOString().split('T')[0];
    appointmentDate.min = today;

    
    renderUI();
}


init();