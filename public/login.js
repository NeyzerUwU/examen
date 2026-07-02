const API_URL = 'http://localhost:3000/api/auth';

// Cargar CAPTCHA al inicio
loadCaptcha();

// Evento para refrescar CAPTCHA
document.getElementById('refreshCaptcha').addEventListener('click', loadCaptcha);

// Evento de submit del formulario
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = {
    email: document.getElementById('email').value,
    password: document.getElementById('password').value,
    captcha: document.getElementById('captcha').value
  };
  
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData),
      credentials: 'include'
    });
    
    const data = await response.json();
    
    if (data.success) {
      showMessage('Inicio de sesión exitoso. Redirigiendo...', 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1500);
    } else {
      showMessage(data.message, 'error');
      loadCaptcha(); // Recargar CAPTCHA después de error
      document.getElementById('captcha').value = '';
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
