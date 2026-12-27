'use strict';

// Página administrativa: el backend vuelve a verificar el rol en /api/usuarios.
document.addEventListener('DOMContentLoaded', async () => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
  });
  const usuario = await MyAgendaAuth.inicializarPagina({ soloAdmin: true });
  if (!usuario) return;
  const lista = document.getElementById('users-list');
  const feedback = document.getElementById('users-feedback');
  try {
    const respuesta = await MyAgendaAuth.fetchAutenticado('/api/usuarios');
    const usuarios = await respuesta.json();
    if (!respuesta.ok) throw new Error(usuarios.mensaje || 'No se pudieron consultar los usuarios.');
    // textContent impide que los nombres de los usuarios se interpreten como HTML.
    usuarios.forEach((cuenta) => {
      const fila = document.createElement('tr');
      [cuenta.id, cuenta.nombre, cuenta.correo, cuenta.rol === 'admin' ? 'Administrador' : 'Usuario'].forEach((dato, i) => {
        const celda = document.createElement('td');
        if (i === 3) {
          const rol = document.createElement('span');
          rol.className = `status ${cuenta.rol === 'admin' ? 'status-done' : 'status-pending'}`;
          rol.textContent = dato;
          celda.append(rol);
        } else {
          celda.textContent = dato;
        }
        fila.append(celda);
      });
      lista.append(fila);
    });
    document.getElementById('user-count').textContent = `${usuarios.length} cuentas`;
    feedback.textContent = usuarios.length ? '' : 'No hay usuarios registrados.';
  } catch (error) {
    feedback.textContent = error.message;
    feedback.classList.add('is-error');
  }
});
