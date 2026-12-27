'use strict';

/* Sesión y autenticación compartidas por las páginas de MyAgenda. */
window.MyAgendaAuth = (() => {
  const LOGIN = '/login.html';
  const INICIO = '/index.html';
  const TOKEN = 'token';
  const USUARIO = 'usuario';
  const AVISO = 'myagenda-aviso';

  function limpiarSesion() {
    sessionStorage.removeItem(TOKEN);
    sessionStorage.removeItem(USUARIO);
  }

  function cerrarSesion(mensaje = 'Has cerrado sesión.') {
    limpiarSesion();
    sessionStorage.setItem(AVISO, mensaje);
    window.location.replace(LOGIN);
  }

  // Añadir Authorization a TODAS las peticiones protegidas, sin perder Content-Type.
  async function fetchAutenticado(url, opciones = {}) {
    const token = sessionStorage.getItem(TOKEN);
    if (!token) {
      cerrarSesion('Inicia sesión para continuar.');
      throw new Error('Debes iniciar sesión');
    }
    const destino = new URL(url, window.location.origin);
    if (destino.origin !== window.location.origin) {
      throw new Error('La petición debe dirigirse a la API de MyAgenda');
    }
    const headers = new Headers(opciones.headers || {});
    headers.set('Authorization', `Bearer ${token}`);
    const respuesta = await fetch(destino, { ...opciones, headers, cache: 'no-store' });
    if (respuesta.status === 401) {
      cerrarSesion('Tu sesión ya no es válida. Inicia sesión de nuevo.');
      throw new Error('Sesión inválida o expirada');
    }
    return respuesta;
  }

  async function leerJSON(respuesta, mensaje) {
    const datos = await respuesta.json().catch(() => null);
    if (!respuesta.ok || datos === null) {
      throw new Error(datos?.mensaje || mensaje);
    }
    return datos;
  }

  function mostrarAviso(elemento, mensaje, esError = false) {
    elemento.textContent = mensaje;
    elemento.classList.toggle('is-error', esError);
  }

  // Comprobar el token con el servidor; nunca confiar en el rol guardado localmente.
  async function inicializarPagina({ soloAdmin = false } = {}) {
    const estado = document.getElementById('session-status');
    const contenido = document.getElementById('contenido');
    const botonSalir = document.getElementById('logout-button');
    if (botonSalir) botonSalir.addEventListener('click', () => cerrarSesion());
    if (!sessionStorage.getItem(TOKEN)) {
      cerrarSesion('Inicia sesión para acceder a tu agenda.');
      return null;
    }
    try {
      const respuesta = await fetchAutenticado('/api/auth/perfil');
      const usuario = await leerJSON(respuesta, 'No se pudo verificar la sesión.');
      if (!usuario || !['usuario', 'admin'].includes(usuario.rol)) {
        cerrarSesion('Sesión inválida.');
        return null;
      }
      sessionStorage.setItem(USUARIO, JSON.stringify(usuario));
      const etiqueta = document.getElementById('session-user');
      const enlaceAdmin = document.getElementById('admin-link');
      if (etiqueta) {
        etiqueta.textContent = `${usuario.nombre} · ${usuario.rol === 'admin' ? 'Administrador' : 'Usuario'}`;
        etiqueta.hidden = false;
      }
      if (enlaceAdmin) enlaceAdmin.hidden = usuario.rol !== 'admin';
      if (botonSalir) botonSalir.hidden = false;
      const saludo = document.getElementById('welcome-name');
      if (saludo) saludo.textContent = usuario.nombre;
      if (soloAdmin && usuario.rol !== 'admin') {
        estado.textContent = 'No tienes permisos para acceder a esta sección.';
        estado.classList.add('is-error');
        return null;
      }
      estado.hidden = true;
      contenido.hidden = false;
      return usuario;
    } catch (error) {
      // Un problema de conexión no demuestra que la sesión haya caducado.
      if (sessionStorage.getItem(TOKEN)) {
        estado.textContent = `${error.message} Recarga la página para volver a intentarlo.`;
        estado.classList.add('is-error');
        if (botonSalir) botonSalir.hidden = false;
      }
      return null;
    }
  }

  // Registro e inicio de sesión se envían a los endpoints públicos correspondientes.
  function configurarFormulario(formulario, registro) {
    const mensaje = document.getElementById('auth-feedback');
    const boton = formulario.querySelector('button[type="submit"]');
    formulario.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      if (boton.disabled) return;
      const campos = new FormData(formulario);
      const password = String(campos.get('password'));
      const cuerpo = { correo: String(campos.get('correo')).trim().toLowerCase(), password };
      if (new TextEncoder().encode(password).length > 72) {
        mostrarAviso(mensaje, 'La contraseña no debe superar los 72 bytes.', true);
        return;
      }
      if (registro) {
        cuerpo.nombre = String(campos.get('nombre')).trim();
        if (cuerpo.nombre.length < 2 || password.length < 8) {
          mostrarAviso(mensaje, 'Completa el nombre y una contraseña de al menos 8 caracteres.', true);
          return;
        }
        if (password !== campos.get('confirmar')) {
          mostrarAviso(mensaje, 'Las contraseñas no coinciden.', true);
          return;
        }
      }
      boton.disabled = true;
      mostrarAviso(mensaje, registro ? 'Creando cuenta…' : 'Iniciando sesión…');
      try {
        const respuesta = await fetch(registro ? '/api/auth/registro' : '/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cuerpo),
          cache: 'no-store'
        });
        const datos = await leerJSON(respuesta, registro ? 'No se pudo crear la cuenta.' : 'No se pudo iniciar sesión.');
        if (registro) {
          limpiarSesion();
          sessionStorage.setItem(AVISO, 'Cuenta creada correctamente. Ya puedes iniciar sesión.');
          window.location.replace(LOGIN);
        } else {
          if (typeof datos.token !== 'string' || !datos.token || !datos.usuario) {
            throw new Error('El servidor no devolvió una sesión válida.');
          }
          sessionStorage.setItem(TOKEN, datos.token);
          sessionStorage.setItem(USUARIO, JSON.stringify(datos.usuario));
          formulario.reset();
          window.location.replace(INICIO);
        }
      } catch (error) {
        mostrarAviso(mensaje, error.message, true);
        boton.disabled = false;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const login = document.getElementById('login-form');
    const registro = document.getElementById('register-user-form');
    if (login) {
      const aviso = sessionStorage.getItem(AVISO);
      if (aviso) {
        mostrarAviso(document.getElementById('auth-feedback'), aviso);
        sessionStorage.removeItem(AVISO);
      }
      configurarFormulario(login, false);
    }
    if (registro) configurarFormulario(registro, true);
  });

  // Si el navegador restaura una página protegida tras cerrar sesión, volver a verificarla.
  window.addEventListener('pageshow', (evento) => {
    if (evento.persisted && document.body.dataset.protected === 'true') {
      document.getElementById('contenido').hidden = true;
      window.location.reload();
    }
  });

  return { fetchAutenticado, inicializarPagina, cerrarSesion };
})();
