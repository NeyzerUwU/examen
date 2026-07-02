const API_URL = 'http://localhost:3000/api/auth';

// Cargar CAPTCHA al inicio
loadCaptcha();

// Evento para refrescar CAPTCHA
document.getElementById('refreshCaptcha').addEventListener('click', loadCaptcha);

// Validación en tiempo real de la contraseña
const passwordInput = document.getElementById('password');
passwordInput.addEventListener('input', validatePasswordStrength);

// Validación en tiempo real del email
const emailInput = document.getElementById('email');
emailInput.addEventListener('input', validateEmail);
emailInput.addEventListener('blur', validateEmail);

// Validación en tiempo real del teléfono
const telefonoInput = document.getElementById('telefono');
telefonoInput.addEventListener('input', validateTelefono);
telefonoInput.addEventListener('blur', validateTelefono);

// Toggle mostrar/ocultar contraseña
const togglePassword = document.getElementById('togglePassword');
togglePassword.addEventListener('click', function() {
  const type = passwordInput.type === 'password' ? 'text' : 'password';
  passwordInput.type = type;
  this.textContent = type === 'password' ? '👁️' : '🔒';
});

// Evento de submit del formulario
document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = {
    nombre: document.getElementById('nombre').value,
    email: document.getElementById('email').value,
    telefono: document.getElementById('telefono').value,
    direccion: document.getElementById('direccion').value,
    password: document.getElementById('password').value,
    captcha: document.getElementById('captcha').value
  };
  
  // Validación de contraseña en el frontend
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#._-])[A-Za-z\d@$!%*?&#._-]{8,}$/;
  
  if (!passwordRegex.test(formData.password)) {
    showMessage('La contraseña debe tener al menos 8 caracteres, incluir mayúsculas, minúsculas, números y símbolos', 'error');
    return;
  }
  
  try {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData),
      credentials: 'include'
    });
    
    const data = await response.json();
    
    if (data.success) {
      showMessage('Registro exitoso. Redirigiendo...', 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1500);
    } else {
      showMessage(data.message, 'error');
      loadCaptcha(); // Recargar CAPTCHA después de error
      document.getElementById('captcha').value = '';
      
      // Mostrar errores específicos si existen
      if (data.errors && data.errors.length > 0) {
        const errorMessages = data.errors.map(err => `${err.field}: ${err.message}`).join('\n');
        showMessage(data.message + '\n\nDetalles:\n' + errorMessages, 'error');
      }
    }
    
  } catch (error) {
    console.error('Error:', error);
    showMessage('Error de conexión. Por favor intente más tarde.', 'error');
    loadCaptcha();
  }
});

async function loadCaptcha() {
  try {
    const response = await fetch(`${API_URL}/captcha`, {
      credentials: 'include'
    });
    
    const svg = await response.text();
    document.getElementById('captchaImage').innerHTML = svg;
  } catch (error) {
    console.error('Error al cargar CAPTCHA:', error);
    document.getElementById('captchaImage').innerHTML = '<p>Error al cargar CAPTCHA</p>';
  }
}

function showMessage(text, type) {
  const messageDiv = document.getElementById('message');
  messageDiv.textContent = text;
  messageDiv.className = `message ${type}`;
  messageDiv.classList.remove('hidden');
}

function validatePasswordStrength() {
  const password = passwordInput.value;
  const strengthMeter = document.getElementById('strengthMeter');
  
  // Requisitos individuales
  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[@$!%*?&#._-]/.test(password)
  };
  
  // Actualizar indicadores visuales
  updateRequirement('req-length', requirements.length);
  updateRequirement('req-uppercase', requirements.uppercase);
  updateRequirement('req-lowercase', requirements.lowercase);
  updateRequirement('req-number', requirements.number);
  updateRequirement('req-special', requirements.special);
  
  // Calcular fortaleza
  const validCount = Object.values(requirements).filter(Boolean).length;
  
  // Actualizar barra de fortaleza
  strengthMeter.className = 'strength-meter-fill';
  
  if (validCount === 0) {
    strengthMeter.classList.remove('weak', 'medium', 'strong');
  } else if (validCount <= 2) {
    strengthMeter.classList.add('weak');
  } else if (validCount <= 4) {
    strengthMeter.classList.add('medium');
  } else {
    strengthMeter.classList.add('strong');
  }
}

function updateRequirement(elementId, isValid) {
  const element = document.getElementById(elementId);
  
  if (isValid) {
    element.classList.remove('invalid');
    element.classList.add('valid');
  } else {
    element.classList.remove('valid');
    element.classList.add('invalid');
  }
}

function validateEmail() {
  const email = emailInput.value;
  const validation = document.getElementById('emailValidation');
  const icon = validation.querySelector('.validation-icon');
  const text = validation.querySelector('.validation-text');
  
  // Si está vacío, no mostrar nada
  if (email.length === 0) {
    validation.classList.remove('show');
    return;
  }
  
  validation.classList.add('show');
  
  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (emailRegex.test(email)) {
    validation.classList.remove('invalid', 'neutral');
    validation.classList.add('valid');
    text.textContent = 'Correo electrónico válido';
  } else {
    validation.classList.remove('valid', 'neutral');
    validation.classList.add('invalid');
    
    if (!email.includes('@')) {
      text.textContent = 'Falta el símbolo @';
    } else if (!email.includes('.')) {
      text.textContent = 'Falta el dominio (ejemplo: .com, .mx)';
    } else if (email.indexOf('@') > email.lastIndexOf('.')) {
      text.textContent = 'Formato incorrecto (ejemplo@dominio.com)';
    } else {
      text.textContent = 'Formato de correo no válido';
    }
  }
}

function validateTelefono() {
  const telefono = telefonoInput.value;
  const validation = document.getElementById('telefonoValidation');
  const icon = validation.querySelector('.validation-icon');
  const text = validation.querySelector('.validation-text');
  
  // Si está vacío, no mostrar nada
  if (telefono.length === 0) {
    validation.classList.remove('show');
    return;
  }
  
  validation.classList.add('show');
  
  // Validar solo números
  const numericRegex = /^[0-9]*$/;
  
  if (!numericRegex.test(telefono)) {
    validation.classList.remove('valid', 'neutral');
    validation.classList.add('invalid');
    text.textContent = 'Solo se permiten números';
    return;
  }
  
  // Validar longitud
  if (telefono.length === 10) {
    validation.classList.remove('invalid', 'neutral');
    validation.classList.add('valid');
    text.textContent = 'Teléfono válido (10 dígitos)';
  } else if (telefono.length < 10) {
    validation.classList.remove('valid', 'invalid');
    validation.classList.add('neutral');
    text.textContent = `Faltan ${10 - telefono.length} dígito(s)`;
  } else {
    validation.classList.remove('valid', 'neutral');
    validation.classList.add('invalid');
    text.textContent = 'Máximo 10 dígitos';
  }
}
