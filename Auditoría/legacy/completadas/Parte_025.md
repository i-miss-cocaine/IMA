  - `docs/architecture/monolith-decomposition-plan.md`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Contratos de funciones públicas, namespaces, adaptadores de compatibilidad
- **Descripción del Alcance:**
  Dividir archivos monolíticos extensos por responsabilidad funcional (presentación, estado UI, lógica de negocio, servicios, validación) manteniendo contratos públicos.

  Requisitos Funcionales:
  1. Dividir archivos grandes por responsabilidad funcional sin perder funciones.
  2. Mantener nombres de operaciones públicas o proveer adaptadores de compatibilidad.
  3. Centralizar utilidades compartidas evitando redefiniciones duplicadas.
  4. Eliminar implementaciones antiguas únicamente tras verificar la ausencia de consumidores activos.
- **Criterios de Aceptación:**
  - CA-MOD-105: Cada función existente conserva un contrato de invocación válido y compatible.
  - CA-MOD-106: No existen funciones duplicadas ni colisiones en el ámbito global.
- **Estado:** [X] Completado

---

### [X] [F8-Task15] Actualizar el mapa de dependencias y la documentación arquitectónica
- **ID Anterior:** `[TAREA-MOD-05]`
- **Origen del Hallazgo:** Anexo de Tareas: Modularización / Tarea MOD-05 (P1 · Documentación Arquitectónica)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Documentación de arquitectura)
- **Archivos Involucrados:**
  - `MapaDependencias.md`
  - `docs/architecture/`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Estructura completa del repositorio, contratos de módulos y orden de inicialización
- **Descripción del Alcance:**
  Documentar el mapa definitivo de dependencias, árbol del repositorio, catálogo de módulos, contratos e inventario de funciones trasladadas.

  Requisitos Funcionales:
  1. Documentar dependencias directas e indirectas entre HTMLs, JS, CSS, microservicios y fuentes de datos.
  2. Especificar contratos de módulos reutilizables, orden de carga e inicialización.
  3. Documentar procesos de compilación y reglas para incorporar nuevos archivos.
- **Criterios de Aceptación:**
  - CA-MOD-109: `MapaDependencias.md` y la documentación de arquitectura corresponden con exactitud a la estructura del código.
- **Estado:** [X] Completado

---

### [X] [F8-Task16] Implementar los principios de independencia funcional y comunicación entre roles
- **ID Anterior:** `[TAREA-ARQ-01]`
- **Origen del Hallazgo:** Anexo Técnico: Arquitectura de Roles / Tarea ARQ-01 (P1 · Independencia Funcional)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Arquitectura de datos y fuentes oficiales)
- **Archivos Involucrados:**
  - `backend/developer-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Spreadsheets maestros (`Personas`, `ExpedientesEstudiantes`, `Matriculas`, `HistorialAcademico`), Spreadsheets funcionales por rol y Vistas/Proyecciones
- **Descripción del Alcance:**
  Establecer la separación entre Spreadsheets Maestros (única fuente de verdad oficial), Spreadsheets Funcionales por Rol (gestión operativa y solicitudes) y Vistas/Proyecciones Derivadas, evitando copias duplicadas o inconsistentes de datos.

  Requisitos Funcionales:
  1. Definir catálogo de responsabilidades, permisos, ámbitos y herramientas por rol.
  2. Garantizar que cada rol disponga de un espacio funcional asociado a su plantilla de trabajo sin duplicar datos maestros.
  3. Permitir que los usuarios tengan múltiples roles y responsabilidades simultáneas.
  4. Realizar comunicaciones inter-rol mediante identificadores estables, solicitudes, notificaciones y eventos.
  5. Asegurar la configurabilidad de roles y ámbitos sin modificar código ante cambios organizacionales.
- **Criterios de Aceptación:**
  - CA-ARQ-101: Los datos oficiales de matrículas, expedientes e historial conservan una única fuente de verdad.
  - CA-ARQ-102: Las comunicaciones inter-rol utilizan servicios y eventos sin duplicar registros maestros en Spreadsheets locales.
- **Estado:** [X] Completado

---

### [X] [F8-Task17] Estandarizar convenciones de identificadores estables y columnas comunes de control
- **ID Anterior:** `[TAREA-ARQ-02]`
- **Origen del Hallazgo:** Anexo Técnico: Arquitectura de Roles / Tarea ARQ-02 (P1 · Identificadores y Columnas Comunes)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Estandarización de relaciones y metadatos)
- **Archivos Involucrados:**
  - `backend/developer-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/task-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** Catálogo estandarizado de identificadores y metadatos de control
- **Descripción del Alcance:**
  Estandarizar el uso de identificadores estables (`persona_id`, `usuario_id`, `rol_id`, `responsabilidad_id`, `asignacion_id`, `periodo_id`, `nivel_id`, `grado_id`, `seccion_id`, `carrera_id`, `departamento_id`, `asignatura_id`, `docente_id`, `estudiante_id`, `matricula_id`, `curso_id`, `tarea_id`, `entrega_id`, `evaluacion_id`, `calificacion_id`, `documento_id`, `solicitud_id`, `evento_id`, `notificacion_id`, `correlacion_id`, `archivo_id`) y columnas comunes de control (`id`, `estado`, `creado_por`, `creado_en`, `actualizado_por`, `actualizado_en`, `version`, `activo`).

  Requisitos Funcionales:
  1. Reutilizar la nomenclatura estándar de IDs para todas las entidades del sistema sin establecer relaciones por nombre o correo.
  2. Incorporar las columnas comunes de control en todas las tablas operativas de la plataforma.
  3. Preservar la inmutabilidad de registros históricos de auditoría y calificaciones.
- **Criterios de Aceptación:**
  - CA-ARQ-103: Todas las relaciones entre hojas se basan en identificadores estables.
  - CA-ARQ-104: Las tablas operativas incorporan las columnas estándar de auditoría y versión de registro.
- **Estado:** [X] Completado

---

### [X] [F8-Task18] Implementar hojas estandarizadas de eventos, errores y auditoría por Spreadsheet funcional
- **ID Anterior:** `[TAREA-ARQ-03]`
- **Origen del Hallazgo:** Anexo Técnico: Arquitectura de Roles / Tarea ARQ-03 (P1 · Observabilidad por Spreadsheet)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Bitácoras descentralizadas de operación)
- **Archivos Involucrados:**
  - `backend/developer-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/task-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** `EventosSistema`, `ErroresSistema`, `AuditoriaCambios`
- **Descripción del Alcance:**
  Implementar las hojas estandarizadas `EventosSistema`, `ErroresSistema` y `AuditoriaCambios` en todos los Spreadsheets funcionales para registrar eventos operativos, fallos técnicos (sin exponer tokens o contraseñas) y auditoría de cambios.

  Requisitos Funcionales:
  1. Crear la hoja `EventosSistema` (`evento_log_id`, `fecha_hora`, `usuario_id`, `rol_id`, `tipo_evento`, `entidad_tipo`, `entidad_id`, `accion`, `resultado`, `correlacion_id`, `origen`, `detalle_resumido`).
  2. Crear la hoja `ErroresSistema` (`error_id`, `fecha_hora`, `usuario_id`, `rol_id`, `servicio_id`, `modulo_id`, `operacion`, `codigo_error`, `mensaje_resumido`, `correlacion_id`, `reintentable`, `estado_resolucion`, `resuelto_por`, `resuelto_en`).
  3. Crear la hoja `AuditoriaCambios` (`auditoria_id`, `fecha_hora`, `actor_usuario_id`, `actor_rol_id`, `entidad_tipo`, `entidad_id`, `accion`, `campo_afectado`, `referencia_version_anterior`, `referencia_version_nueva`, `motivo`, `correlacion_id`).
  4. Garantizar la separación de categorías sin mezclar eventos operativos, fallos técnicos y auditoría de seguridad.
- **Criterios de Aceptación:**
  - CA-ARQ-105: Los Spreadsheets funcionales incorporan las tres hojas estandarizadas de trazabilidad.
  - CA-ARQ-106: La hoja de errores no almacena datos sensibles, contraseñas o tokens de acceso.
- **Estado:** [X] Completado

---

### [X] [F8-Task19] Implementar el Spreadsheet central de configuración y aprovisionamiento
- **ID Anterior:** `[TAREA-ARQ-04]`
- **Origen del Hallazgo:** Anexo Técnico: Arquitectura de Roles / Tarea ARQ-04 (P1 · Registro Central)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Registro de configuración y aprovisionamiento)
- **Archivos Involucrados:**
  - `backend/developer-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `Roles`, `Responsabilidades`, `Capacidades`, `RolResponsabilidades`, `ResponsabilidadCapacidades`, `AsignacionesRoles`, `RegistroSpreadsheets`, `RegistroModulos`, `ConfiguracionInstitucional`, `PlantillasSpreadsheets`, `HistorialProvisionamiento`
- **Descripción del Alcance:**
  Implementar las hojas del Spreadsheet Central de Configuración para administrar la definición de roles, responsabilidades, capacidades, asignaciones por ámbito, registro de archivos Drive provisionados, plantilla de esquemas e historial de aprovisionamiento.

  Requisitos Funcionales:
  1. Implementar las tablas centrales de configuración y catálogo de permisos.
  2. Mantener la tabla `RegistroSpreadsheets` para asociar cada rol/usuario/ámbito con su archivo `spreadsheet_id` en Google Drive.
  3. Consultar identificadores de recursos desde el registro central sin hardcodear URLs o IDs en el código.
- **Criterios de Aceptación:**
  - CA-ARQ-107: La asignación de roles, ámbitos y Spreadsheets se consulta dinámicamente desde el registro central.
  - CA-ARQ-108: `HistorialProvisionamiento` registra el estado y resultado de cada aprovisionamiento de recursos.
- **Estado:** [X] Completado

---

### [X] [F8-Task20] Implementar el catálogo de Spreadsheets funcionales por rol institucional
- **ID Anterior:** `[TAREA-ARQ-05]`
- **Origen del Hallazgo:** Anexo Técnico: Arquitectura de Roles / Tarea ARQ-05 (P1 · Catalogo de Espacios Funcionales)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Estructura de espacios funcionales)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** Espacios funcionales para Administrador, Dirección, Secretaría, Coordinaciones, Docente, Estudiante, Tutores, Admisiones, Finanzas, Orientación, Biblioteca, Recursos Humanos, Eventos, Soporte y Auditoría
- **Descripción del Alcance:**
  Implementar la estructura de esquemas y tablas operativas para los Spreadsheets funcionales por rol (`SP_AdminPlataforma`, `SP_Direccion`, `SP_DireccionAcademica`, `SP_Secretaria`, `SP_CoordinacionNivel`, `SP_CoordinacionDepartamento`, `SP_Docente`, `SP_Estudiante`, `SP_Tutores`, `SP_Admisiones`, `SP_Finanzas`, `SP_Orientacion`, `SP_Biblioteca`, `SP_RecursosHumanos`, `SP_Eventos`, `SP_Soporte`, `SP_Auditoria`).

  Requisitos Funcionales:
  1. Crear las plantillas de esquemas operativos para cada rol institucional manteniendo la independencia funcional.
  2. Garantizar que la información personal o confidencial (e.g. orientación, finanzas, recursos humanos) permanezca en su espacio autorizado.
  3. Prever la configuración de opciones en disputa entre roles mediante parámetros ajustables en la plataforma.

  > **Nota de Arquitectura:** Las estructuras que están en el anexo A (carpetas del repositorio) y en el anexo B (hojas y spreadsheets por rol) son ejemplos de una estructura recomendable, y no una estructura obligatoria.

- **Criterios de Aceptación:**
  - CA-ARQ-109: Cada espacio funcional cuenta con su esquema de tablas operativas para la gestión propia del rol.
  - CA-ARQ-110: Los datos sensibles conservan aislamiento y permisos restrictivos por dominio de responsabilidad.
- **Estado:** [X] Completado

---

### [X] [F8-Task21] Implementar el modelo común de comunicaciones institucionales y solicitudes
- **ID Anterior:** `[TAREA-ARQ-06]`
- **Origen del Hallazgo:** Anexo Técnico: Arquitectura de Roles / Tarea ARQ-06 (P1 · Servicio de Comunicaciones)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Servicio inter-rol de comunicaciones)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** `SP_ComunicacionesInstitucionales` (`Solicitudes`, `ParticipantesSolicitud`, `HistorialSolicitudes`, `Notificaciones`, `Conversaciones`, `ParticipantesConversacion`, `Mensajes`)
- **Descripción del Alcance:**
  Implementar el servicio de comunicaciones institucionales para gestionar solicitudes, avisos, notificaciones e hilos de conversación entre diferentes roles con identificadores estables y trazabilidad de transiciones.

  Requisitos Funcionales:
  1. Crear la estructura del Spreadsheet `SP_ComunicacionesInstitucionales`.
  2. Administrar el flujo de estados de solicitudes (Pendiente, Asignada, En Proceso, Resuelta, Rechazada, Cancelada).
  3. Validar permisos en la apertura de solicitudes y evitar notificaciones duplicadas mediante claves de idempotencia.
  4. Mantener la privacidad de conversaciones y archivos adjuntos mediante enlaces de acceso controlado.
- **Criterios de Aceptación:**
  - CA-ARQ-111: Las solicitudes inter-rol se gestionan con trazabilidad completa de transiciones de estado.
  - CA-ARQ-112: El envío de notificaciones es idempotente y no genera avisos repetidos ante reintentos.
- **Estado:** [X] Completado

---

### [X] [F8-Task22] Implementar el aprovisionamiento automático, versionado de esquemas y migración de Spreadsheets
- **ID Anterior:** `[TAREA-ARQ-07]`
- **Origen del Hallazgo:** Anexo Técnico: Arquitectura de Roles / Tarea ARQ-07 (P1 · Aprovisionamiento Dinámico)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Aprovisionamiento e historia de esquemas)
- **Archivos Involucrados:**
  - `backend/developer-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `PlantillasSpreadsheets`, `RegistroSpreadsheets`, `HistorialProvisionamiento`, Google Drive API
- **Descripción del Alcance:**
  Implementar el aprovisionamiento automático e idempotente de Spreadsheets a partir del catálogo de plantillas, aplicando permisos de Google Drive de privilegio mínimo y control de versión de esquemas para migraciones de tablas.

  Requisitos Funcionales:
  1. Verificar si ya existe un Spreadsheet compatible en `RegistroSpreadsheets` antes de crear uno nuevo.
  2. Aprovisionar automáticamente el archivo en Google Drive, aplicar protecciones de hojas y registrar en `RegistroSpreadsheets` e `HistorialProvisionamiento`.
  3. Ejecutar migraciones de esquemas agregando columnas u hojas requeridas sin destruir datos existentes.

  > **Nota de Arquitectura:** Las estructuras que están en el anexo A (carpetas del repositorio) y en el anexo B (hojas y spreadsheets por rol) son ejemplos de una estructura recomendable, y no una estructura obligatoria.

- **Criterios de Aceptación:**
  - CA-ARQ-113: La creación de espacios de trabajo es idempotente y no duplica archivos en Google Drive.
  - CA-ARQ-114: La actualización de esquemas migra estructuras de tablas de forma no destructiva.
- **Estado:** [X] Completado

---

### [X] [F8-Task23] Implementar la independencia de servicios backend, seguridad Drive y límites de Google Sheets
- **ID Anterior:** `[TAREA-ARQ-08]`
- **Origen del Hallazgo:** Anexo Técnico: Arquitectura de Roles / Tarea ARQ-08 (P1 · Seguridad y Escalabilidad)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Aislamiento de servicios y gestión de límites)
- **Archivos Involucrados:**
  - `backend/developer-service/Code.gs`
  - `js/api.js`
- **Dependencias Expuestas:** Contratos entre microservicios, permisos Drive de privilegio mínimo, monitoreo de cuotas
- **Descripción del Alcance:**
  Garantizar la independencia entre microservicios backend proscribiendo la escritura directa en hojas privadas de otros dominios, aplicando el principio de privilegio mínimo en Google Drive y gestionando límites de rendimiento.

  Requisitos Funcionales:
