const base = [
    {
        user: 'admin',
        password: '123',
        rol: 'Administrador',
        url: 'admin.html'
    }
];

function obtenerJSONStorage(storage, clave, valorPorDefecto) {
    try {
        const raw = storage.getItem(clave);
        if (!raw) return valorPorDefecto;
        const parsed = JSON.parse(raw);
        return parsed ?? valorPorDefecto;
    } catch (error) {
        console.error(`Error al leer "${clave}" desde storage:`, error);
        return valorPorDefecto;
    }
}

// Registrar un nuevo cliente
function registrarPersona(e) {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const correo = document.getElementById('correo').value.trim();
    const password = document.getElementById('pass').value.trim();

    let usuarios = obtenerJSONStorage(localStorage, 'usuarios', []);

    const existe = usuarios.find(u => u.user === correo || u.correo === correo);
    if (existe) {
        alert('Este correo ya está registrado.');
        return;
    }

    const nuevoUsuario = {
        user: correo,
        password: password,
        rol: 'Cliente',
        url: 'usuario.html',
        nombre: nombre,
        telefono: telefono,
        correo: correo
    };

    usuarios.push(nuevoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    alert('Cuenta creada correctamente.');
    window.location.href = 'index.html';
}

function obtenerNombreUsuario(sesion) {
    if (!sesion) return 'Usuario';

    if (sesion.nombre && sesion.nombre.trim()) {
        return sesion.nombre.trim();
    }

    const referencia = sesion.correo || sesion.user;
    if (referencia) {
        const usuarios = obtenerJSONStorage(localStorage, 'usuarios', []);
        const encontrado = usuarios.find(
            u => u.correo === referencia || u.user === referencia
        );
        if (encontrado && encontrado.nombre && encontrado.nombre.trim()) {
            return encontrado.nombre.trim();
        }
    }

    return 'Usuario';
}

function mostrarBienvenidaCliente() {
    const sesion = obtenerJSONStorage(sessionStorage, 'sessionActiva', null);
    if (!sesion) return;

    const nombreReal = obtenerNombreUsuario(sesion);
    const nombreLimpio = (!nombreReal || nombreReal.includes('@')) ? 'Usuario' : nombreReal;

    const elNombre = document.getElementById('nombreUsuario');
    if (elNombre) {
        elNombre.textContent = nombreLimpio;
    }

    const infoUsuario = document.getElementById('infoUsuario');
    if (infoUsuario) {
        infoUsuario.textContent = nombreLimpio !== 'Usuario'
            ? nombreLimpio
            : (sesion.rol || 'Cliente');
    }
}

// Iniciar sesión
function iniciarSesion(e) {
    e.preventDefault();

    const inputUser = document.getElementById('inputUser').value.trim();
    const inputPass = document.getElementById('inputPass').value.trim();
    const errorMsg = document.getElementById('errorMsg');

    const usuarios = obtenerJSONStorage(localStorage, 'usuarios', []);
    const todosLosUsuarios = [...base, ...usuarios];

    const usuarioAutenticado = todosLosUsuarios.find(
        u => u.user === inputUser && u.password === inputPass
    );

    if (usuarioAutenticado) {
        if (errorMsg) {
            errorMsg.classList.add('d-none');
        }

        sessionStorage.setItem(
            'sessionActiva',
            JSON.stringify(usuarioAutenticado)
        );

        registrarAcceso();
        window.location.href = usuarioAutenticado.url;
    } else if (errorMsg) {
        errorMsg.classList.remove('d-none');
    }
}

// Evitar que un usuario con sesión activa vuelva al login
function saltarLoginSiAutenticado() {
    const sesion = obtenerJSONStorage(sessionStorage, 'sessionActiva', null);

    if (sesion && sesion.url) {
        alert('Ya tienes una sesión iniciada como ' + sesion.rol);
        window.location.href = sesion.url;
    }
}

// Proteger las páginas según el tipo de usuario
function protegerRuta(rolEsperado) {
    const sesion = obtenerJSONStorage(sessionStorage, 'sessionActiva', null);

    if (!sesion || !sesion.rol) {
        window.location.href = 'index.html';
        return;
    }

    if (rolEsperado && sesion.rol !== rolEsperado) {
        window.location.href = 'index.html';
        return;
    }

    const infoUsuario = document.getElementById('infoUsuario');
    if (infoUsuario) {
        const nombreReal = obtenerNombreUsuario(sesion);
        infoUsuario.textContent = (!nombreReal.includes('@') && nombreReal !== 'Usuario')
            ? nombreReal
            : sesion.rol;
    }
}

// Registrar el acceso del usuario
function registrarAcceso() {
    let historial = obtenerJSONStorage(sessionStorage, 'historialAccesos', []);

    const fecha = new Date();
    const fechaHora = fecha.getFullYear() + '-' +
        String(fecha.getMonth() + 1).padStart(2, '0') + '-' +
        String(fecha.getDate()).padStart(2, '0') + ' ' +
        String(fecha.getHours()).padStart(2, '0') + ':' +
        String(fecha.getMinutes()).padStart(2, '0') + ':' +
        String(fecha.getSeconds()).padStart(2, '0');

    const numeroAcceso = historial.length + 1;
    const nuevoAcceso = `Acceso ${numeroAcceso}: ${fechaHora}`;

    historial.push(nuevoAcceso);
    sessionStorage.setItem('historialAccesos', JSON.stringify(historial));
}

// Cerrar sesión
function cerrarSesion() {
    const confirmar = confirm(
        '¿Estás seguro de que deseas cerrar sesión?'
    );

    if (confirmar) {
        sessionStorage.removeItem('sessionActiva');
        window.location.href = 'index.html';
    }
}

// Cargar los datos del cliente
function cargarDatosPersona() {
    const sesion = obtenerJSONStorage(sessionStorage, 'sessionActiva', null);
    if (!sesion) return;

    const nombre = document.getElementById('nombre');
    const apellidos = document.getElementById('apellidos');
    const telefono = document.getElementById('telefono');
    const correo = document.getElementById('correo');

    const partes = (sesion.nombre || '').split(' ');

    if (nombre) {
        nombre.value = partes.shift() || '';
    }
    if (apellidos) {
        apellidos.value = partes.join(' ');
    }
    if (telefono) {
        telefono.value = sesion.telefono || '';
    }
    if (correo) {
        correo.value = sesion.correo || sesion.user;
    }
}

// Variable para almacenar la ubicación seleccionada
let ubicacionSeleccionada = null;

// Buscar ubicación mediante la API de OpenStreetMap
async function buscarUbicacion() {
    const direccion = document.getElementById('direccion').value.trim();
    const resultado = document.getElementById('resultadoUbicacion');

    if (direccion === '') {
        resultado.textContent = 'Escribe una dirección.';
        return;
    }

    resultado.textContent = 'Buscando ubicación...';

    try {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(direccion)}&countrycodes=mx&limit=1`;
        const respuesta = await fetch(url);

        if (!respuesta.ok) {
            throw new Error('Error al consultar la API');
        }

        const datos = await respuesta.json();

        if (datos.length === 0) {
            resultado.textContent = 'No se encontró la ubicación.';
            ubicacionSeleccionada = null;
            return;
        }

        const lugar = datos[0];
        ubicacionSeleccionada = {
            direccion: lugar.display_name,
            latitud: lugar.lat,
            longitud: lugar.lon
        };

        resultado.textContent = 'Ubicación encontrada: ' + lugar.display_name;
    } catch (error) {
        resultado.textContent = 'No se pudo consultar la ubicación. Intenta nuevamente.';
        console.error(error);
    }
}

// Guardar un nuevo reporte (fecha y hora generadas automáticamente)
function guardarReporte(e) {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const apellidos = document.getElementById('apellidos').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const correo = document.getElementById('correo').value.trim();
    const tipo = document.getElementById('tipo').value;
    const descripcion = document.getElementById('descripcion').value.trim();

    if (!ubicacionSeleccionada) {
        alert('Primero debes buscar la ubicación del incidente.');
        return;
    }

    const reportes = obtenerJSONStorage(localStorage, 'reportes', []);
    const sesion = obtenerJSONStorage(sessionStorage, 'sessionActiva', null);

    if (!sesion || sesion.rol !== 'Cliente') {
        alert('Debes iniciar sesión como cliente.');
        return;
    }

    const ahora = new Date();
    const folio = '#VS-' + ahora.getTime().toString(36).toUpperCase().slice(-7);
    const fechaSistema = ahora.toLocaleString('es-MX', {
        dateStyle: 'short',
        timeStyle: 'short'
    });

    const nuevoReporte = {
        id: ahora.getTime(),
        folio: folio,
        nombre: nombre,
        apellidos: apellidos,
        telefono: telefono,
        correo: correo,
        fecha: fechaSistema,
        tipo: tipo,
        descripcion: descripcion,
        ubicacion: ubicacionSeleccionada, // { direccion, latitud, longitud }
        usuario: sesion.user,
        estado: 'En proceso',
        fechaRegistro: fechaSistema
    };

    reportes.push(nuevoReporte);
    localStorage.setItem('reportes', JSON.stringify(reportes));
    sessionStorage.setItem('ultimoReporte', JSON.stringify(nuevoReporte));

    window.location.href = 'reporte_exitoso.html';
}

const TIPOS_INCIDENTE = {
    robo: 'Robo o asalto',
    vandalismo: 'Vandalismo / Daños',
    accidente: 'Accidente vial',
    sospechoso: 'Actividad sospechosa',
    otro: 'Otro'
};

function formatearUbicacion(ubicacion) {
    if (!ubicacion) return '—';
    if (typeof ubicacion === 'object') {
        return ubicacion.direccion || '—';
    }
    return String(ubicacion);
}

function crearCeldaTexto(texto) {
    const td = document.createElement('td');
    td.textContent = texto || '—';
    return td;
}

function crearCeldaEstado(estado) {
    const td = document.createElement('td');
    const badge = document.createElement('span');
    const textoEstado = estado || 'En proceso';
    badge.className = 'status-badge';
    if (textoEstado === 'Pendiente') {
        badge.classList.add('status-pendiente');
    } else if (textoEstado === 'Cerrado') {
        badge.classList.add('status-cerrado');
    }
    badge.textContent = textoEstado;
    td.appendChild(badge);
    return td;
}

function crearFilaVacia(colspan, mensaje) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = colspan;
    td.className = 'empty-row';
    td.textContent = mensaje;
    tr.appendChild(td);
    return tr;
}

// Mostrar solo los reportes del cliente autenticado (solo consulta)
function mostrarReportesCliente() {
    const tbody = document.getElementById('listaReportesCliente');
    if (!tbody) return;

    const sesion = obtenerJSONStorage(sessionStorage, 'sessionActiva', null);
    if (!sesion || sesion.rol !== 'Cliente') return;

    const reportes = obtenerJSONStorage(localStorage, 'reportes', []);
    const misReportes = reportes
        .filter(r => r.usuario === sesion.user || (sesion.correo && r.correo === sesion.correo))
        .slice()
        .reverse();

    tbody.innerHTML = '';

    if (misReportes.length === 0) {
        tbody.appendChild(crearFilaVacia(6, 'Aún no has registrado reportes.'));
        return;
    }

    misReportes.forEach(reporte => {
        const tr = document.createElement('tr');
        tr.appendChild(crearCeldaTexto(reporte.folio || ('#' + reporte.id)));
        tr.appendChild(crearCeldaTexto(TIPOS_INCIDENTE[reporte.tipo] || reporte.tipo));
        tr.appendChild(crearCeldaTexto(reporte.fechaRegistro || reporte.fecha));
        tr.appendChild(crearCeldaTexto(formatearUbicacion(reporte.ubicacion)));
        tr.appendChild(crearCeldaTexto(reporte.descripcion));
        tr.appendChild(crearCeldaEstado(reporte.estado));
        tbody.appendChild(tr);
    });
}

// Mostrar todos los reportes en el panel de administrador (con editar y borrar)
function mostrarReportesAdmin() {
    const tbody = document.getElementById('listaReportes');
    if (!tbody) return;

    const reportes = obtenerJSONStorage(localStorage, 'reportes', []).slice().reverse();
    tbody.innerHTML = '';

    if (reportes.length === 0) {
        tbody.appendChild(crearFilaVacia(8, 'No hay reportes registrados todavía.'));
        return;
    }

    reportes.forEach(reporte => {
        const tr = document.createElement('tr');
        const nombreCompleto = `${reporte.nombre || ''} ${reporte.apellidos || ''}`.trim();

        tr.appendChild(crearCeldaTexto(reporte.folio || ('#' + reporte.id)));
        tr.appendChild(crearCeldaTexto(nombreCompleto || reporte.usuario));
        tr.appendChild(crearCeldaTexto(TIPOS_INCIDENTE[reporte.tipo] || reporte.tipo));
        tr.appendChild(crearCeldaTexto(reporte.fechaRegistro || reporte.fecha));
        tr.appendChild(crearCeldaTexto(formatearUbicacion(reporte.ubicacion)));
        tr.appendChild(crearCeldaTexto(reporte.descripcion));
        tr.appendChild(crearCeldaEstado(reporte.estado));

        const tdAcciones = document.createElement('td');
        const contenedorAcciones = document.createElement('div');
        contenedorAcciones.className = 'actions-cell';

        const btnEditar = document.createElement('button');
        btnEditar.type = 'button';
        btnEditar.className = 'btn btn-secondary btn-sm';
        btnEditar.textContent = 'Editar';
        btnEditar.addEventListener('click', () => abrirModalEdicion(reporte.id));

        const btnBorrar = document.createElement('button');
        btnBorrar.type = 'button';
        btnBorrar.className = 'btn btn-danger btn-sm';
        btnBorrar.textContent = 'Borrar';
        btnBorrar.addEventListener('click', () => eliminarReporte(reporte.id));

        contenedorAcciones.appendChild(btnEditar);
        contenedorAcciones.appendChild(btnBorrar);
        tdAcciones.appendChild(contenedorAcciones);
        tr.appendChild(tdAcciones);

        tbody.appendChild(tr);
    });
}

function abrirModalEdicion(id) {
    const sesion = obtenerJSONStorage(sessionStorage, 'sessionActiva', null);
    if (!sesion || sesion.rol !== 'Administrador') return;

    const reportes = obtenerJSONStorage(localStorage, 'reportes', []);
    const reporte = reportes.find(r => String(r.id) === String(id));
    if (!reporte) return;

    document.getElementById('editReporteId').value = reporte.id;
    const selectTipo = document.getElementById('editTipo');
    selectTipo.value = reporte.tipo || 'otro';
    if (selectTipo.selectedIndex === -1) {
        selectTipo.value = 'otro';
    }
    document.getElementById('editDireccion').value = formatearUbicacion(reporte.ubicacion) === '—'
        ? ''
        : formatearUbicacion(reporte.ubicacion);
    document.getElementById('editDescripcion').value = reporte.descripcion || '';
    document.getElementById('editEstado').value = reporte.estado || 'En proceso';

    const modal = document.getElementById('modalEditarReporte');
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
}

function cerrarModalEdicion() {
    const modal = document.getElementById('modalEditarReporte');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
}

function guardarEdicionReporte(e) {
    e.preventDefault();

    const sesion = obtenerJSONStorage(sessionStorage, 'sessionActiva', null);
    if (!sesion || sesion.rol !== 'Administrador') return;

    const id = document.getElementById('editReporteId').value;
    const tipo = document.getElementById('editTipo').value;
    const direccion = document.getElementById('editDireccion').value.trim();
    const descripcion = document.getElementById('editDescripcion').value.trim();
    const estado = document.getElementById('editEstado').value;

    const reportes = obtenerJSONStorage(localStorage, 'reportes', []);
    const indice = reportes.findIndex(r => String(r.id) === String(id));
    if (indice === -1) return;

    const actual = reportes[indice];
    const nuevaUbicacion = (actual.ubicacion && typeof actual.ubicacion === 'object')
        ? { ...actual.ubicacion, direccion: direccion }
        : direccion;

    reportes[indice] = {
        ...actual,
        tipo: tipo,
        ubicacion: nuevaUbicacion,
        descripcion: descripcion,
        estado: estado
    };

    localStorage.setItem('reportes', JSON.stringify(reportes));
    cerrarModalEdicion();
    mostrarReportesAdmin();
}

function eliminarReporte(id) {
    const sesion = obtenerJSONStorage(sessionStorage, 'sessionActiva', null);
    if (!sesion || sesion.rol !== 'Administrador') return;

    if (!confirm('¿Estás seguro de eliminar este reporte?')) return;

    const reportes = obtenerJSONStorage(localStorage, 'reportes', []);
    const actualizados = reportes.filter(r => String(r.id) !== String(id));
    localStorage.setItem('reportes', JSON.stringify(actualizados));
    mostrarReportesAdmin();
}

// Mostrar clientes registrados en el panel de administrador
function mostrarUsuariosAdmin() {
    const tbody = document.getElementById('listaUsuarios');
    if (!tbody) return;

    const usuarios = obtenerJSONStorage(localStorage, 'usuarios', []);
    tbody.innerHTML = '';

    if (usuarios.length === 0) {
        tbody.appendChild(crearFilaVacia(4, 'No hay clientes registrados.'));
        return;
    }

    usuarios.forEach(usuario => {
        const tr = document.createElement('tr');
        tr.appendChild(crearCeldaTexto(usuario.nombre || usuario.user));
        tr.appendChild(crearCeldaTexto(usuario.telefono));
        tr.appendChild(crearCeldaTexto(usuario.correo || usuario.user));
        tr.appendChild(crearCeldaTexto(usuario.rol || 'Cliente'));
        tbody.appendChild(tr);
    });
}
