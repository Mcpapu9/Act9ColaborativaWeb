const base = [
    {
        user: 'admin',
        password: '123',
        rol: 'Administrador',
        url: 'admin.html'
    }
];

// Registrar un nuevo cliente
function registrarPersona(e) {
    e.preventDefault();

    // Obtener los datos del formulario
    const nombre = document.getElementById('nombre').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const correo = document.getElementById('correo').value.trim();
    const password = document.getElementById('pass').value.trim();

    // Obtener usuarios guardados
    let usuarios = JSON.parse(
        localStorage.getItem('usuarios')
    ) || [];

    // Comprobar si el correo ya existe
    const existe = usuarios.find(u => u.user === correo);

    if (existe) {
        alert('Este correo ya está registrado.');
        return;
    }

    // Crear el nuevo cliente
    const nuevoUsuario = {
        user: correo,
        password: password,
        rol: 'Cliente',
        url: 'per.html',
        nombre: nombre,
        telefono: telefono,
        correo: correo
    };

    // Agregar al arreglo
    usuarios.push(nuevoUsuario);

    // Guardar en localStorage
    localStorage.setItem(
        'usuarios',
        JSON.stringify(usuarios)
    );

    alert('Cuenta creada correctamente.');

    window.location.href = 'index.html';
}

// Iniciar sesión
function iniciarSesion(e) {
    e.preventDefault();

    // Obtener datos del formulario
    const inputUser = document.getElementById('inputUser').value.trim();
    const inputPass = document.getElementById('inputPass').value.trim();
    const errorMsg = document.getElementById('errorMsg');

    // Obtener clientes registrados
    const usuarios = JSON.parse(
        localStorage.getItem('usuarios')
    ) || [];

    // Unir administrador y clientes
    const todosLosUsuarios = [...base, ...usuarios];

    // Buscar usuario y contraseña
    const usuarioAutenticado = todosLosUsuarios.find(
        u => u.user === inputUser && u.password === inputPass
    );

    if (usuarioAutenticado) {

        errorMsg.classList.add('d-none');

        // Guardar sesión
        sessionStorage.setItem(
            'sessionActiva',
            JSON.stringify(usuarioAutenticado)
        );

        // Registrar el acceso
        registrarAcceso();

        // Redirigir según el tipo de usuario
        window.location.href = usuarioAutenticado.url;

    } else {

        errorMsg.classList.remove('d-none');
    }
} // Aquí termina iniciarSesion()

// Evitar que un usuario con sesión activa vuelva al login
function saltarLoginSiAutenticado() {
    const sesion = JSON.parse(
        sessionStorage.getItem('sessionActiva')
    );

    if (sesion && sesion.url) {
        alert('Ya tienes una sesión iniciada como ' + sesion.rol);
        window.location.href = sesion.url;
    }
}

// Proteger las páginas según el tipo de usuario
function protegerRuta(rolEsperado) {
    const rawSesion = sessionStorage.getItem('sessionActiva');

    // Comprobar si existe una sesión
    if (!rawSesion) {
        window.location.href = 'index.html';
        return;
    }

    const sesion = JSON.parse(rawSesion);

    // Comprobar si el usuario tiene el rol correcto
    if (!sesion || sesion.rol !== rolEsperado) {
        window.location.href = 'index.html';
        return;
    }

    // Mostrar información del usuario
    const infoUsuario = document.getElementById('infoUsuario');

    if (infoUsuario) {
        infoUsuario.textContent =
            `${sesion.user} (${sesion.rol})`;
    }
}

// Registrar el acceso del usuario
function registrarAcceso() {

    // Obtener historial
    let historial = JSON.parse(
        sessionStorage.getItem('historialAccesos')
    ) || [];

    // Obtener fecha y hora
    const fecha = new Date();

    const fechaHora = fecha.getFullYear() + '-' +
        String(fecha.getMonth() + 1).padStart(2, '0') + '-' +
        String(fecha.getDate()).padStart(2, '0') + ' ' +
        String(fecha.getHours()).padStart(2, '0') + ':' +
        String(fecha.getMinutes()).padStart(2, '0') + ':' +
        String(fecha.getSeconds()).padStart(2, '0');

    // Crear registro
    const numeroAcceso = historial.length + 1;
    const nuevoAcceso = `Acceso ${numeroAcceso}: ${fechaHora}`;

    historial.push(nuevoAcceso);

    // Guardar historial
    sessionStorage.setItem(
        'historialAccesos',
        JSON.stringify(historial)
    );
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
    const sesion = JSON.parse(
        sessionStorage.getItem('sessionActiva')
    );

    if (!sesion) return;

    // Comprobar que los campos existan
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
        // Consultar la API
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(direccion)}&countrycodes=mx&limit=1`;

        const respuesta = await fetch(url);

        if (!respuesta.ok) {
            throw new Error('Error al consultar la API');
        }

        // Convertir respuesta a JSON
        const datos = await respuesta.json();

        if (datos.length === 0) {
            resultado.textContent = 'No se encontró la ubicación.';
            ubicacionSeleccionada = null;
            return;
        }

        // Obtener el primer resultado
        const lugar = datos[0];

        ubicacionSeleccionada = {
            direccion: lugar.display_name,
            latitud: lugar.lat,
            longitud: lugar.lon
        };

        // Mostrar resultado en el DOM
        resultado.textContent =
            'Ubicación encontrada: ' + lugar.display_name;

    } catch (error) {

        resultado.textContent =
            'No se pudo consultar la ubicación. Intenta nuevamente.';

        console.error(error);
    }
}

// Guardar un nuevo reporte
function guardarReporte(e) {
    e.preventDefault();

    // Obtener datos del formulario
    const nombre = document.getElementById('nombre').value.trim();
    const apellidos = document.getElementById('apellidos').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const correo = document.getElementById('correo').value.trim();
    const fecha = document.getElementById('fecha').value;
    const tipo = document.getElementById('tipo').value;
    const descripcion = document.getElementById('descripcion').value.trim();

    // Comprobar que se haya buscado la ubicación
    if (!ubicacionSeleccionada) {
        alert('Primero debes buscar la ubicación del incidente.');
        return;
    }

    // Obtener reportes guardados
    let reportes = JSON.parse(
        localStorage.getItem('reportes')
    ) || [];

    // Obtener usuario de la sesión
    const sesion = JSON.parse(
        sessionStorage.getItem('sessionActiva')
    );

    if (!sesion || sesion.rol !== 'Cliente') {
        alert('Debes iniciar sesión como cliente.');
        return;
    }

    // Crear nuevo reporte
    const nuevoReporte = {
        id: Date.now(),
        nombre: nombre,
        apellidos: apellidos,
        telefono: telefono,
        correo: correo,
        fecha: fecha,
        tipo: tipo,
        descripcion: descripcion,
        ubicacion: ubicacionSeleccionada,
        usuario: sesion.user,
        estado: 'Pendiente',
        fechaRegistro: new Date().toLocaleString()
    };
    // Agregar reporte al arreglo
    reportes.push(nuevoReporte);

    // Guardar en localStorage
    localStorage.setItem(
        'reportes',
        JSON.stringify(reportes)
    );

    alert('Reporte registrado correctamente.');

    // Redirigir a la confirmación
    window.location.href = 'reporte_exitoso.html';
}
