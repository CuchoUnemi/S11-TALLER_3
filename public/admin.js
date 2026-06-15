document.addEventListener('DOMContentLoaded', cargarSuscriptores);

async function cargarSuscriptores() {
  try {
    const respuesta = await fetch('/api/suscriptores');
    const suscriptores = await respuesta.json();
    
    const tbody = document.querySelector('#tabla-suscriptores tbody');
    tbody.innerHTML = '';

    if (suscriptores.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 40px; color: #6B7280;">No hay suscriptores registrados aún.</td></tr>';
      return;
    }

    suscriptores.forEach(sub => {
      const tr = document.createElement('tr');
      tr.className = 'row-data';
      const claveSegura = sub.clave || '';
      
      tr.innerHTML = `
        <td>
          <div style="font-weight: 600; color: #111827;">${sub.nombre}</div>
        </td>
        <td style="color: #4B5563;">${sub.correo}</td>
        <td><span class="badge badge-${sub.frecuencia.toLowerCase()}">${sub.frecuencia}</span></td>
        <td>
          <div class="actions">
            <button class="btn btn-edit" onclick="abrirModal('${sub._id}', '${sub.nombre}', '${sub.correo}', '${sub.frecuencia}', '${claveSegura}')">
              Editar
            </button>
            <button class="btn btn-delete" onclick="eliminarSuscriptor('${sub._id}')">
              Eliminar
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (error) {
    console.error('Error:', error);
  }
}

async function eliminarSuscriptor(id) {
  if (!confirm('¿Estás seguro de que deseas eliminar este suscriptor?')) return;
  try {
    const respuesta = await fetch(`/api/suscriptores/${id}`, { method: 'DELETE' });
    if (respuesta.ok) cargarSuscriptores();
  } catch (error) { console.error(error); }
}

function abrirModal(id, nombre, correo, frecuencia, clave) {
  document.getElementById('editId').value = id;
  document.getElementById('editNombre').value = nombre;
  document.getElementById('editCorreo').value = correo;
  document.getElementById('editFrecuencia').value = frecuencia;
  document.getElementById('editClave').value = clave;
  
  document.getElementById('editModal').classList.add('active');
}

function closeModal() {
  document.getElementById('editModal').classList.remove('active');
}

document.getElementById('editForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('editId').value;
  const data = {
    nombre: document.getElementById('editNombre').value,
    correo: document.getElementById('editCorreo').value,
    clave: document.getElementById('editClave').value,
    frecuencia: document.getElementById('editFrecuencia').value
  };

  try {
    const res = await fetch(`/api/suscriptores/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) {
      closeModal();
      cargarSuscriptores();
    }
  } catch (error) { console.error(error); }
});
