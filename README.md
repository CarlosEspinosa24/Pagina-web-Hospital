# Hospital Aurora Salud

Prototipo de la interfaz web de un hospital, con enfoque en **hospitalización**. Permite consultar el estado de un paciente internado, ver horarios de visita, hacer el pre-registro de ingreso y agendar citas médicas.

Proyecto escolar de la Actividad 5.3, *Principios de diseño de interfaces web*, hecho con HTML, CSS y JavaScript.

> **Aviso:** el hospital, los médicos, los pacientes y los teléfonos son ficticios. El sitio no tiene servidor: ningún formulario envía datos, correos ni mensajes. No uses datos personales reales.

## Páginas

| Página | Archivo | Contenido |
|---|---|---|
| Inicio | `index.html` | Horarios del día, accesos rápidos y especialidades |
| Hospitalización | `hospitalizacion.html` | Información y trámites para pacientes internados y sus familias |
| Médicos | `medicos.html` | Directorio con búsqueda y filtros |
| Agendar cita | `citas.html` | Solicitud de cita en 4 pasos |
| Contacto | `contacto.html` | Teléfonos, ubicación simulada, formulario y preguntas frecuentes |

## Funciones principales

### Hospitalización
- Consulta del estado de un paciente con número de expediente y primer apellido.
- Horarios de visita por área, con indicador de abierto o cerrado según la hora del dispositivo.
- Explicación del ingreso programado, el ingreso por urgencias y el alta.
- Tipos de habitación y formulario de pre-registro.
- Lista de qué llevar, con avance guardado en el navegador.

### Citas y médicos
- Búsqueda de médicos por nombre, especialidad o disponibilidad.
- Cita con resumen antes de confirmar y folio simulado.
- Validación de datos, borrador temporal y opción de deshacer una cancelación.
- Descarga de la cita para el calendario (`.ics`) e impresión del comprobante.

### Accesibilidad y diseño
- Diseño adaptable a celular, tableta y computadora.
- Tamaño de texto ajustable y modo de alto contraste.
- Navegación con teclado, foco visible y etiquetas en los formularios.
- Compatibilidad con la preferencia de reducir movimiento.

## Pacientes de prueba

| Expediente | Apellido | Estado |
|---|---|---|
| `HOSP-1024` | García | Estable |
| `HOSP-2048` | López | Delicado, bajo vigilancia |
| `HOSP-3072` | Martínez | Alta autorizada |

## Cómo ejecutarlo

No hay que instalar nada:

1. Descarga o clona este repositorio.
2. Abre `index.html` en un navegador actual.

También puedes abrir la carpeta en Visual Studio Code y usar la extensión Live Server.

## Tecnologías

- **HTML5** para la estructura.
- **CSS3** para el diseño adaptable, con variables, Grid y Flexbox.
- **JavaScript** sin frameworks para la interacción.
- **localStorage y sessionStorage** para guardar preferencias, avances y borradores en el navegador.
- **Atkinson Hyperlegible**, cargada desde Google Fonts. Sin internet se usa la fuente del sistema.

## Estructura

```text
Hospital/
├── css/
│   └── styles.css
├── js/
│   └── main.js
├── index.html
├── hospitalizacion.html
├── medicos.html
├── citas.html
├── contacto.html
└── README.md
```

## Autores

- Carlos Espinosa
- Kenia Denisse

Prototipo elaborado con apoyo de inteligencia artificial, como lo solicita la actividad.
