'use strict';

/*
 * MyAgenda
 * Lógica de actividades compartida por index.html, registro.html y tareas.html.
 * Las actividades se consultan y guardan a través de la API REST y SQLite.
 */

const API = '/api/actividades';

// Adaptar los datos del backend al frontend
function adaptarActividad(actividad) {
    return {
        id: String(actividad.id),
        title: actividad.titulo,
        subject: actividad.asignatura,
        dueDate: actividad.fecha_entrega,
        priority: actividad.prioridad,
        description: actividad.descripcion ?? '',
        completed: actividad.completada === 1,
        createdAt: actividad.fecha_creacion
    };
}
async function obtenerActividadAPI(id) {

  const respuesta = await MyAgendaAuth.fetchAutenticado(
      `${API}/${encodeURIComponent(id)}`
  );

  const actividad = await respuesta.json();

  if (!respuesta.ok) {
      throw new Error(
          actividad.mensaje || 'No se pudo consultar la actividad'
      );
  }

  return adaptarActividad(actividad);
}

// Consultar todas las actividades desde la API REST
async function listarActividadesAPI() {

    const respuesta = await MyAgendaAuth.fetchAutenticado(API);

    if (!respuesta.ok) {
        throw new Error('No se pudieron cargar las actividades');
    }

    const actividades = await respuesta.json();

    return actividades.map(adaptarActividad);
}
// Eliminar una actividad mediante la API REST
async function eliminarActividadAPI(id) {

    const respuesta = await MyAgendaAuth.fetchAutenticado(
        `${API}/${encodeURIComponent(id)}`, {
            method: 'DELETE'
        }
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            resultado.mensaje || 'No se pudo eliminar la actividad'
        );
    }

    return resultado;
}
// Registrar o actualizar una actividad mediante la API
async function guardarActividadAPI(data, id = '') {

  const respuesta = await MyAgendaAuth.fetchAutenticado(id ? `${API}/${encodeURIComponent(id)}` : API, {
      method: id ? 'PUT' : 'POST',

      headers: {
          'Content-Type': 'application/json'
      },

      body: JSON.stringify({
          titulo: data.title.trim(),
          asignatura: data.subject.trim(),
          fecha_entrega: data.dueDate,
          prioridad: data.priority,
          descripcion: data.description.trim()
      })
  });

  const resultado = await respuesta.json();

  if (!respuesta.ok) {
      throw new Error(resultado.mensaje || 'Error al guardar la actividad');
  }

  return resultado;
}

// Cambiar únicamente el estado de una actividad en SQLite
async function actualizarEstadoActividadAPI(id, completada) {
    const respuesta = await MyAgendaAuth.fetchAutenticado(`${API}/${encodeURIComponent(id)}/estado`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            completada: completada ? 1 : 0
        })
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            resultado.mensaje || 'No se pudo actualizar el estado'
        );
    }

    return resultado;
}

// Crear elementos seguros sin interpretar datos de usuarios como HTML
function crearElemento(etiqueta, clase = '', texto = '') {
    const elemento = document.createElement(etiqueta);

    if (clase) {
        elemento.className = clase;
    }

    elemento.textContent = texto;
    return elemento;
}

function formatDate(dateString) {
  if (!dateString) return 'Sin fecha';
  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function priorityClass(priority) {
  if (priority === 'Alta') return 'priority-high';
  if (priority === 'Baja') return 'priority-low';
  return 'priority-medium';
}

function setupMenu() {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (!menuButton || !nav) return;

  menuButton.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
}

/* ------------------------- INICIO: estadísticas ------------------------- */

 async function renderDashboard() {
  const totalElement = document.getElementById('total-activities');
  if (!totalElement) return;

  let activities;

try {
    activities = await listarActividadesAPI();
} catch (error) {
    console.error(error);

    const upcomingList = document.getElementById('upcoming-list');

    if (upcomingList) {
        upcomingList.textContent = error.message;
    }

    return;
}
  const pending = activities.filter((activity) => !activity.completed);
  const completed = activities.filter((activity) => activity.completed);

  totalElement.textContent = activities.length;
  document.getElementById('pending-activities').textContent = pending.length;
  document.getElementById('completed-activities').textContent = completed.length;

  const upcomingList = document.getElementById('upcoming-list');
  if (!upcomingList) return;

  const upcoming = pending
    .slice()
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);

  // Mostrar las notas sin interpretar sus datos como HTML
  upcomingList.replaceChildren();

  if (upcoming.length === 0) {
    const notasIniciales = [
      ['note-yellow', 'TU AGENDA', 'Todo empieza aquí',
        'Registra tu primera actividad para verla en este espacio.'],
      ['note-pink', 'RECUERDA', 'Un paso a la vez',
        'Organiza tus entregas y cumple tus objetivos poco a poco.'],
      ['note-lilac', 'CONSEJO', 'Prioriza tus tareas',
        'Comienza por las actividades más próximas o importantes.']
    ];

    notasIniciales.forEach(([color, etiqueta, titulo, mensaje]) => {
      const nota = crearElemento('article', 'note ' + color);
      const pin = crearElemento('span', 'note-pin');
      pin.setAttribute('aria-hidden', 'true');

      nota.append(
        pin,
        crearElemento('p', 'note-kicker', etiqueta),
        crearElemento('h3', '', titulo),
        crearElemento('p', '', mensaje)
      );

      upcomingList.appendChild(nota);
    });
    return;
  }

  const colors = ['note-yellow', 'note-pink', 'note-lilac'];

  upcoming.forEach((activity, index) => {
    const nota = crearElemento('article', 'note ' + colors[index]);
    const pin = crearElemento('span', 'note-pin');
    pin.setAttribute('aria-hidden', 'true');

    nota.append(
      pin,
      crearElemento('p', 'note-kicker',
        activity.priority.toUpperCase() + ' · PENDIENTE'),
      crearElemento('h3', '', activity.title),
      crearElemento('p', '', activity.subject),
      crearElemento('span', 'note-date',
        'Entrega: ' + formatDate(activity.dueDate))
    );

    upcomingList.appendChild(nota);
  });
}

/* ------------------------- REGISTRO: formulario ------------------------- */

async function setupRegistration() {

  const form = document.getElementById('activity-form');
  if (!form) return;

  const fields = {
      id: document.getElementById('activity-id'),
      title: document.getElementById('activity-title'),
      subject: document.getElementById('activity-subject'),
      date: document.getElementById('activity-date'),
      priority: document.getElementById('activity-priority'),
      description: document.getElementById('activity-description')
  };

  const errorElements = {
      title: document.getElementById('title-error'),
      subject: document.getElementById('subject-error'),
      date: document.getElementById('date-error')
  };

  const feedback = document.getElementById('form-feedback');
  const submitButton = document.getElementById('save-activity-button');
  const pageTitle = document.getElementById('form-page-title');
  const formHeading = document.getElementById('activity-form-heading');

  // Limpiar los mensajes de error
  function clearErrors() {
      Object.values(errorElements).forEach((element) => {
          element.textContent = '';
      });
  }

  // Validar los campos
  function validateForm() {

      clearErrors();

      let isValid = true;

      if (fields.title.value.trim().length < 3) {
          errorElements.title.textContent =
              'El título debe tener al menos 3 caracteres.';
          isValid = false;
      }

      if (fields.subject.value.trim().length < 2) {
          errorElements.subject.textContent =
              'Escribe el nombre de la asignatura.';
          isValid = false;
      }

      if (!fields.date.value) {
          errorElements.date.textContent =
              'Selecciona una fecha de entrega.';
          isValid = false;
      }

      if (!isValid) {

          const firstInvalid = Object.values(errorElements)
              .find((element) => element.textContent);

          if (firstInvalid === errorElements.title) {
              fields.title.focus();
          } else if (firstInvalid === errorElements.subject) {
              fields.subject.focus();
          } else {
              fields.date.focus();
          }
      }

      return isValid;
  }

  // Recuperar el ID desde la URL
  const params = new URLSearchParams(window.location.search);
  const editId = params.get('editar');

  // EDITAR: recuperar los datos originales desde la API
  if (editId) {

      submitButton.disabled = true;

      try {

          const activity = await obtenerActividadAPI(editId);

          fields.id.value = activity.id;
          fields.title.value = activity.title;
          fields.subject.value = activity.subject;
          fields.date.value = activity.dueDate;
          fields.priority.value = activity.priority;
          fields.description.value = activity.description;

          submitButton.textContent = 'Guardar cambios';
          pageTitle.textContent = 'Editar actividad';
          formHeading.textContent = 'Modificar detalles de la actividad';

          submitButton.disabled = false;

      } catch (error) {

          feedback.textContent = error.message;
          console.error(error);

          return;
      }
  }

  // Evento para registrar o actualizar
  form.addEventListener('submit', async (event) => {

      event.preventDefault();

      if (submitButton.disabled) return;

      feedback.textContent = '';

      if (!validateForm()) return;

      const data = {
          title: fields.title.value,
          subject: fields.subject.value,
          dueDate: fields.date.value,
          priority: fields.priority.value,
          description: fields.description.value
      };

      const id = fields.id.value;

      submitButton.disabled = true;

      try {

          // POST si no existe ID, PUT si existe ID
          await guardarActividadAPI(data, id);

          feedback.textContent = id
              ? '¡La actividad se actualizó correctamente!'
              : '¡La actividad se registró correctamente!';

          window.setTimeout(() => {
              window.location.href = 'tareas.html';
          }, 700);

      } catch (error) {

          feedback.textContent = error.message;
          submitButton.disabled = false;
      }
  });

  // Evento para limpiar el formulario
  form.addEventListener('reset', () => {

      if (editId) {
          window.location.href = 'registro.html';
          return;
      }

      window.setTimeout(() => {

          fields.id.value = '';
          clearErrors();
          feedback.textContent = '';

          submitButton.textContent = 'Registrar actividad';

          if (pageTitle) {
              pageTitle.textContent = 'Registrar nueva actividad';
          }

          if (formHeading) {
              formHeading.textContent = 'Detalles de la actividad';
          }

      }, 0);
  });
}

/* ------------------------- TAREAS: consulta y administración ------------------------- */

function setupActivitiesPage() {

  const list = document.getElementById('activities-list');
  if (!list) return;

  const searchInput = document.getElementById('activity-search');
  const filterButtons = Array.from(
      document.querySelectorAll('[data-filter]')
  );
  const resultsMessage = document.getElementById('results-message');

  let activeFilter = 'todas';

  // Arreglo temporal de actividades recibidas de la API
  let activities = [];
  let accionEnCurso = false;

  // Actualizar los contadores
  function updateCounts(activities) {

      document.getElementById('count-all').textContent =
          activities.length;

      document.getElementById('count-pending').textContent =
          activities.filter((item) => !item.completed).length;

      document.getElementById('count-completed').textContent =
          activities.filter((item) => item.completed).length;
  }

  // Mostrar las actividades en la interfaz
  function render() {

      updateCounts(activities);

      const searchTerm = searchInput.value
          .trim()
          .toLocaleLowerCase('es');

      // Aplicar filtros y búsqueda
      const filtered = activities.filter((activity) => {

          const matchesFilter =
              activeFilter === 'todas' ||
              (activeFilter === 'pendientes' && !activity.completed) ||
              (activeFilter === 'completadas' && activity.completed);

          const searchableText =
              `${activity.title} ${activity.subject} ${activity.description}`
                  .toLocaleLowerCase('es');

          return matchesFilter &&
              searchableText.includes(searchTerm);

      }).sort((a, b) => a.dueDate.localeCompare(b.dueDate));

      // Mostrar mensaje si no existen actividades
      if (filtered.length === 0) {

          const message = activities.length === 0
              ? 'Aún no tienes actividades registradas.'
              : 'No se encontraron actividades con esos criterios.';

          const estadoVacio = crearElemento('div', 'empty-state');
          const icono = crearElemento('span', '', '🌷');
          icono.setAttribute('aria-hidden', 'true');

          const enlace = crearElemento('a', 'button button-primary',
              'Registrar actividad');
          enlace.href = 'registro.html';

          estadoVacio.append(
              icono,
              crearElemento('h3', '', message),
              crearElemento('p', '',
                  'Prueba otra búsqueda o registra una nueva actividad.'),
              enlace
          );

          list.replaceChildren(estadoVacio);

          resultsMessage.textContent =
              '0 actividades mostradas.';

          return;
      }

      // Construir las tarjetas de actividades con elementos DOM seguros
      list.replaceChildren();

      filtered.forEach((activity) => {

          const tarjeta = crearElemento(
              'article',
              'activity-card' + (activity.completed ? ' is-completed' : '')
          );

          const info = crearElemento('div', 'activity-info');
          const titulo = crearElemento('h3', 'activity-title', activity.title);
          const meta = crearElemento('div', 'activity-meta');

          meta.append(
              crearElemento('span', '', activity.subject),
              crearElemento('span', '',
                  'Entrega: ' + formatDate(activity.dueDate)),
              crearElemento('span',
                  'priority ' + priorityClass(activity.priority),
                  activity.priority + ' prioridad'),
              crearElemento('span',
                  'status ' + (activity.completed ? 'status-done' : 'status-pending'),
                  activity.completed ? 'Completada' : 'Pendiente')
          );

          info.append(titulo, meta);

          if (activity.description) {
              info.appendChild(
                  crearElemento('p', 'activity-description', activity.description)
              );
          }

          const acciones = crearElemento('div', 'activity-actions');
          const botones = [
              {
                  accion: 'toggle',
                  texto: activity.completed ? 'Reabrir' : 'Completar',
                  clase: 'action-button'
              },
              {
                  accion: 'edit',
                  texto: 'Editar',
                  clase: 'action-button'
              },
              {
                  accion: 'delete',
                  texto: 'Eliminar',
                  clase: 'action-button delete'
              }
          ];

          botones.forEach(({ accion, texto, clase }) => {
              const boton = crearElemento('button', clase, texto);
              boton.type = 'button';
              boton.dataset.action = accion;
              boton.dataset.id = activity.id;
              acciones.appendChild(boton);
          });

          tarjeta.append(info, acciones);
          list.appendChild(tarjeta);
      });

      resultsMessage.textContent =
          `${filtered.length} ${filtered.length === 1
              ? 'actividad mostrada'
              : 'actividades mostradas'}.`;
  }

  // NUEVO: cargar las actividades desde el backend
  async function cargarActividades() {

      try {

          activities = await listarActividadesAPI();

          render();

      } catch (error) {

          list.replaceChildren();
          resultsMessage.textContent = error.message;

          console.error(error);
      }
  }

  // Evento de los filtros
  filterButtons.forEach((button) => {

      button.addEventListener('click', () => {

          activeFilter = button.dataset.filter;

          filterButtons.forEach((item) => {

              const isActive = item === button;

              item.classList.toggle('active', isActive);

              item.setAttribute(
                  'aria-pressed',
                  String(isActive)
              );
          });

          render();
      });
  });

  // Evento del buscador
  searchInput.addEventListener('input', render);

  // Delegación de eventos: completar, reabrir, editar y eliminar
  list.addEventListener('click', async (event) => {

      const button = event.target.closest('button[data-action]');

      if (!button || button.disabled || accionEnCurso) return;

      const { action, id } = button.dataset;
      const activity = activities.find((item) => item.id === id);

      if (!activity) return;

      if (action === 'edit') {
          window.location.href =
              `registro.html?editar=${encodeURIComponent(id)}`;
          return;
      }

      if (action !== 'delete' && action !== 'toggle') return;

      if (action === 'delete') {
          const confirmed = window.confirm(
              `¿Seguro que deseas eliminar "${activity.title}"?`
          );
          if (!confirmed) return;
      }

      // Evitar peticiones duplicadas mientras se guarda el cambio
      accionEnCurso = true;
      button.disabled = true;

      try {

          if (action === 'delete') {
              await eliminarActividadAPI(id);
          } else {
              await actualizarEstadoActividadAPI(id, !activity.completed);
          }

          // Volver a consultar SQLite para actualizar tarjetas y contadores
          await cargarActividades();

      } catch (error) {
          resultsMessage.textContent = error.message;
          console.error(error);
      } finally {
          accionEnCurso = false;
          button.disabled = false;
      }
  });

  // Cargar las actividades al abrir la página
  cargarActividades();
}

/* ------------------------- Inicialización ------------------------- */

document.addEventListener('DOMContentLoaded', async () => {
  setupMenu();
  // No consultar ni renderizar actividades hasta comprobar la sesión.
  const usuario = await MyAgendaAuth.inicializarPagina();
  if (!usuario) return;

  const page = document.body.dataset.page;
  if (page === 'inicio') renderDashboard();
  if (page === 'registro') setupRegistration();
  if (page === 'tareas') setupActivitiesPage();
});