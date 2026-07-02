const API_URL = 'http://localhost:3000/api/auth';

// Verificar sesión al cargar la página
checkSession();

// Evento de logout
document.getElementById('logoutBtn').addEventListener('click', logout);

async function checkSession() {
  try {
    const response = await fetch(`${API_URL}/check-session`, {
      credentials: 'include'
    });
    
    const data = await response.json();
    
    if (data.success && data.user) {
      // Mostrar información del usuario
      document.getElementById('userName').textContent = data.user.nombre;
      document.getElementById('userEmail').textContent = data.user.email;
      document.getElementById('displayNombre').textContent = data.user.nombre;
      document.getElementById('displayTelefono').textContent = data.user.telefono;
      document.getElementById('displayDireccion').textContent = data.user.direccion;
    } else {
      // Sesión no válida, redirigir al login
      window.location.href = 'login.html';
    }
    
  } catch (error) {
    console.error('Error:', error);
    window.location.href = 'login.html';
  }
}

async function logout() {
  try {
    const response = await fetch(`${API_URL}/logout`, {
      method: 'POST',
      credentials: 'include'
    });
    
    const data = await response.json();
    
    if (data.success) {
      showMessage('Sesión cerrada correctamente', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    } else {
      showMessage('Error al cerrar sesión', 'error');
    }
    
  } catch (error) {
    console.error('Error:', error);
    showMessage('Error de conexión', 'error');
  }
}

function showMessage(text, type) {
  const messageDiv = document.getElementById('message');
  messageDiv.textContent = text;
  messageDiv.className = `message ${type}`;
  messageDiv.classList.remove('hidden');
  
  setTimeout(() => {
    messageDiv.classList.add('hidden');
  }, 3000);
}
