# Vía Segura — Plataforma Web de Reportes Comunitarios

Aplicación web interactiva desarrollada para el proyecto **Vía Segura**, enfocada en la prevención y el registro de incidentes comunitarios en León, Guanajuato.

La plataforma permite a los ciudadanos registrarse, iniciar sesión según su rol (**Cliente** o **Administrador**), reportar incidentes con ubicación georreferenciada mediante la **API de OpenStreetMap (Nominatim)**, visualizar la confirmación del folio junto con un mapa interactivo del punto seleccionado, consultar su historial de reportes y, desde el panel de administración, gestionar, editar o eliminar incidentes registrados.

---

## 1. Integrantes y Roles

| Integrante | Rol | Responsabilidades |
| :--- | :--- | :--- |
| *Luis Ariel Granados Campos* | Lead Dev & DevOps | Configuración inicial del repositorio Git, estructura base, CSS modular y maquetado de vistas de acceso (`index.html`, `registro.html`). |
| *Javier Alejandro Sálazar Mártinez* | Front-End Developer | Maquetado de vistas internas, desarrollo de formularios, integración de lógica en JavaScript y flujo de confirmación (`inicio.html`, `usuario.html`, `reportar.html`, `reporte_exitoso.html`, `admin.html`). |
| *Jesús Alberto Cortés García* | QA & Documentation | Documentación del proyecto, trazabilidad de requerimientos, auditoría de calidad de interfaz y manual de navegación. |

---

## 2. Trazabilidad: Requerimientos ----> Vistas Web

| ID Requerimiento | Descripción del Requerimiento | Vista Web Implementada | Archivo HTML |
| :---: | :--- | :--- | :--- |
| *RF-01* | Inicio de sesión con validación de credenciales y redirección por rol | Pantalla de Login | `index.html` |
| *RF-02* | Registro de nuevos clientes con almacenamiento local | Pantalla de Registro | `registro.html` |
| *RF-03* | Panel principal de cliente y tabla de consulta de sus reportes (solo lectura) | Panel de Cliente | `usuario.html` |
| *RF-04* | Menú de bienvenida y acceso rápido al registro de incidentes | Dashboard / Inicio | `inicio.html` |
| *RF-05* | Formulario para reportar incidentes con búsqueda de ubicación vía API | Formulario de Reporte | `reportar.html` |
| *RF-06* | Confirmación con folio generado automáticamente y mapa embebido de OpenStreetMap | Resumen de Confirmación | `reporte_exitoso.html` |
| *RF-07* | Administración de reportes (editar/eliminar) y consulta de clientes registrados | Panel de Administrador | `admin.html` |

---

## 3. Tecnologías Utilizadas

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![OpenStreetMap](https://img.shields.io/badge/OpenStreetMap-7EBC6F?style=for-the-badge&logo=openstreetmap&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)

### ¿Cómo se usan estas tecnologías en el proyecto?

- **HTML5:** Define la estructura semántica de cada vista (`index.html`, `registro.html`, `usuario.html`, `inicio.html`, `reportar.html`, `reporte_exitoso.html` y `admin.html`), incluyendo formularios validados, tablas de consulta, el modal de edición y el `iframe` para el mapa.
- **CSS3 (`css/estilos.css`):** Centraliza la paleta de colores institucionales mediante variables CSS, diseño responsivo con Flexbox y Grid, tarjetas, insignias de estado, botones, tablas con desplazamiento horizontal y estilos del modal de edición.
- **JavaScript (`js/app.js`):** Controla toda la lógica del lado del cliente:
  - Autenticación, control de acceso por rol (`protegerRuta`) y manejo de sesiones.
  - Generación automática de folio (`#VS-...`) y fecha/hora del sistema al registrar incidentes.
  - Consumo asíncrono (`fetch` + `async/await`) de la API externa para geocodificación.
  - Renderizado dinámico de tablas para cliente (solo lectura) y administrador (editar y borrar).
- **Web Storage (`localStorage` y `sessionStorage`):** Permite persistir cuentas de clientes (`usuarios`), reportes registrados (`reportes`), sesión activa (`sessionActiva`), último reporte (`ultimoReporte`) e historial de accesos (`historialAccesos`) sin requerir un servidor backend.
- **API de OpenStreetMap (Nominatim + Mapa Embebido):**
  - En `reportar.html`, `buscarUbicacion()` consulta el endpoint `https://nominatim.openstreetmap.org/search` (`format=jsonv2`, `countrycodes=mx`) para convertir la dirección escrita en coordenadas (`latitud`, `longitud`) y dirección normalizada (`display_name`).
  - En `reporte_exitoso.html`, esas coordenadas se usan para cargar el mapa interactivo de OpenStreetMap (`https://www.openstreetmap.org/export/embed.html`) con el marcador en la ubicación exacta y un enlace directo al punto en OpenStreetMap.
- **Git y GitHub:** Control de versiones distribuido y colaboración entre los integrantes del equipo.

---

## 4. Instrucciones de Ejecución

1. Clonar o descargar el repositorio:
   ```bash
   git clone https://github.com/Mcpapu9/Act9ColaborativaWeb.git
   ```
2. Abrir la carpeta del proyecto en Visual Studio Code y ejecutar con un servidor local (por ejemplo, la extensión **Live Server**) abriendo `index.html`, para asegurar la correcta carga de rutas y peticiones a la API.
3. Acceso de prueba:
   - **Cliente:** Registra una cuenta nueva desde `registro.html` e inicia sesión en `index.html`.
   - **Administrador:** Inicia sesión con el usuario `admin` y contraseña `123` para acceder a `admin.html`.

---

## 5. Mapa de Navegación

La aplicación opera en el navegador con persistencia local (`localStorage` / `sessionStorage`) y conexión directa a la API de OpenStreetMap:

```text
[ index.html ] (Login) <---> [ registro.html ] (Registro de Cliente)
      |
      +---(Rol: Cliente)---> [ usuario.html ] (Panel + Tabla de mis reportes)
      |                           |
      |                           +---> [ inicio.html ] (Dashboard)
      |                           |          |
      |                           |          v
      |                           +---> [ reportar.html ] (Formulario + API Nominatim)
      |                                      |
      |                                      v
      |                                [ reporte_exitoso.html ] (Folio + Mapa OSM)
      |                                      |
      |                                      +---> Regresar a [ usuario.html ] / [ reportar.html ]
      |
      +---(Rol: Administrador)---> [ admin.html ] (Tabla de reportes: editar/borrar + Tabla de clientes)
```

---

## 6. Evidencia Visual (Capturas Responsivas)

### Acceso
| Inicio de Sesión (`index.html`) | Registro de Usuario (`registro.html`) |
| :---: | :---: |
| ![Inicio de Sesión](img/login.png) | ![Registro de Usuario](img/signin.png) |

- **`login.png`:** Pantalla de acceso con el logotipo de Vía Segura, campos de correo/usuario y contraseña, validación visual de credenciales incorrectas y enlace directo al registro.
- **`signin.png`:** Formulario de creación de cuenta de cliente con captura de nombre completo, teléfono, correo electrónico y contraseña almacenados en `localStorage`.

### Panel de Cliente
| Panel del Cliente (`usuario.html`) |
| :---: |
| ![Panel de Usuario](img/panelusuario.png) |

- **`panelusuario.png`:** Muestra el encabezado con el nombre del usuario autenticado y cierre de sesión, saludo personalizado, accesos directos para registrar un nuevo reporte o ir al inicio, y la tabla de solo lectura **Mis incidentes reportados** filtrada por el cliente en sesión (con folio, tipo, fecha, ubicación, descripción y estado).

### Flujo de Reporte y Mapa con API
| Formulario de Incidente (`reportar.html`) | Confirmación con Folio y Mapa (`reporte_exitoso.html`) |
| :---: | :---: |
| ![Reportar Incidente](img/reporte.png) | ![Reporte Exitoso](img/reporteexitoso.png) |

- **`reporte.png`:** Formulario con los datos del cliente precargados automáticamente desde la sesión, selector de tipo de incidente, campo de dirección conectado al botón **Buscar ubicación** (API Nominatim de OpenStreetMap) y descripción del evento.
- **`reporteexitoso.png`:** Comprobante del reporte enviado con folio único generado automáticamente (`#VS-...`), fecha y hora del sistema, dirección normalizada, coordenadas geográficas, insignia de estatus y el **mapa interactivo embebido de OpenStreetMap** centrado con marcador en el punto seleccionado, además del botón **Ver punto en OpenStreetMap**.

### Panel de Administración
| Administración de Reportes y Clientes (`admin.html`) |
| :---: |
| ![Panel de Administración](img/paneladmin.png) |

- **`paneladmin.png`:** Vista exclusiva del administrador con la tabla **Reportes registrados** (incluye insignias de estado diferenciadas como *En proceso*, *Atendido* y *Cerrado*, junto con botones **Editar** y **Borrar** por cada fila) y la tabla **Clientes registrados** con los datos de contacto de los usuarios dados de alta.
