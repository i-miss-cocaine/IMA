- **Evidencia:** monolith-decomposition-plan.md 388eda1feee9826f7be85665e56b35a566b8a5be; developer-service Code.gs 8aa4bac67cfe5c8c54da51a0784a56fef633e412 (2.901 líneas); suite 0495e1d526a872c33310935a003a83d924d34683; completadas.md f57f1aef832e81e44fc4f7ec36a852d50e464676.
- **Pruebas:** inspección manual del plan, archivo fuente, catálogo de acciones, validador y suite; no ejecutados Node, Apps Script, HTTP, namespace productivo ni E2E.
- **Código fuente:** sin modificaciones; completadas.md y Pendientes.md sin cambios; rama base intacta.
- **Siguiente tarea exacta:** F8-Task15 — actualizar el mapa de dependencias y la documentación arquitectónica, marcada [ ] en completadas.md desde línea 5121.
- **Próxima acción:** verificar si existe AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK15.md; si falta, auditar repository-inventory.md, routing-and-paths.md, staged-migration-procedure.md, MapaDependencias.md y developer-service Code.gs contra la correspondencia con el árbol real, rutas, dependencias y contratos.

- **ID Anterior:** `[TAREA-MOD-03]`
- **Origen del Hallazgo:** Anexo de Tareas: Modularización / Tarea MOD-03 (P1 · Descomposición de Archivos Monolíticos)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Descomposición de código)
- **Archivos Involucrados:**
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
- **Estado:** Pendiente

---

<!-- ID: F8-TASK15 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK15] / TAREA-MOD-05 — Mapa de dependencias y documentación arquitectónica (C1.275)
- **Dictamen:** NO CUMPLE; CA-MOD-109 NO CUMPLE.
- **Hallazgos:** AUD-NG-336 documentación sin grafo completo de dependencias/datos; AUD-NG-337 generador de mapa estático con orden de carga incorrecto/incompleto; AUD-NG-338 ausencia de build y reglas de incorporación reproducibles.
- **Tarea nueva:** TASK-678 — construir mapa arquitectónico canónico y verificable con relaciones HTML/JS/CSS, servicios, endpoints, contratos, fuentes de datos y orden por página.
- **Tareas existentes ampliadas:** TASK-674 (verificación de rutas reales), TASK-675 (build/deploy y alta de archivos), TASK-665 (pruebas de consistencia), TASK-677 (contratos/firmas) y TASK-662 (contratos de servicios).
- **No duplicar:** AUD-NG-324 (ruta raíz del mapa), AUD-NG-330 (manifiesto estático) y AUD-NG-331 (configuración de despliegue/exclusión) se reconfirman y amplían.
- **Pendientes.md:** blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee recuperado íntegro (1.786.011 caracteres, 20.224 líneas, 515 IDs únicos, máximo TASK-636); sin cambios.
- **Evidencia:** repository-inventory.md eeed10fd8da0db3cd119c5a9778e9cb8b2233808; routing-and-paths.md c64e6a952c1ce12a47cb00a2d324f39cd6581a47; staged-migration-procedure.md 2b46af3095596fcd7a9744e4cc500b50b38a34f0; spreadsheets-schema.md 0c8d5c4c2976d4b64949c693e66395896ce16246; MapaDependencias.md en AUDITORIAS/ 17564f9af34f77c0bb30cbf9461300c46dacdd03; developer-service Code.gs 8aa4bac67cfe5c8c54da51a0784a56fef633e412; index.html cd742047cdc4948259dd721119429b04f78330ca.
- **Pruebas:** inspección manual y comparación de orden de carga; no ejecutados Node, HTTP, navegador, GitHub Pages, Apps Script, build ni clasp.
- **Código fuente:** sin modificaciones; completadas.md y Pendientes.md sin cambios; rama base intacta.
- **Siguiente tarea exacta:** F8-Task16 — implementar independencia funcional y comunicación entre roles, marcada [ ] en completadas.md desde línea 5144.
- **Próxima acción:** verificar si existe AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK16.md; si falta, auditar developer-service, user-service y academic-service contra separación de fuentes maestras, hojas funcionales, vistas/proyecciones, contratos de comunicación y ausencia de copias inconsistentes.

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
- **Estado:** Pendiente

---

<!-- ID: F8-TASK16 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK16] / TAREA-ARQ-01 — Independencia funcional y comunicación entre roles (C1.276)
- **Dictamen:** NO CUMPLE; CA-ARQ-101 y CA-ARQ-102 NO CUMPLEN.
- **Hallazgos:** AUD-NG-339 (aprovisionamiento simulado y auditoría de aislamiento no verificable); AUD-NG-340 (escrituras cruzadas/atributos de identidad repetidos); AUD-NG-341 (sesión/asignaciones no soportan roles simultáneos); AUD-NG-342 (solicitudes no persistidas y eventos sin entrega interservicio).
- **Tareas nuevas:** TASK-679 (propiedad única de escritura/fuente de verdad); TASK-680 (aprovisionamiento real de espacios funcionales); TASK-681 (solicitudes persistentes y eventos interservicio); TASK-682 (roles simultáneos y ámbitos independientes).
- **Tareas existentes ampliadas:** F8-Task19 (registro central), F8-Task20 (espacios por rol), F8-Task21 (comunicaciones), F8-Task22 (aprovisionamiento) y F8-Task23 (independencia entre servicios); F8-Task16 se reabre por CA-ARQ-101/102.
- **Evidencia:** developer-service 8aa4bac67cfe5c8c54da51a0784a56fef633e412; user-service 12079dd410aa6d8afbce55a4bc62a79dea605f9f; academic-service df87a2eea9f0ef79d0b966d03fd5bbe432003df5; completadas.md f57f1aef832e81e44fc4f7ec36a852d50e464676 (5144–5343).
- **Pruebas:** inspección manual; no ejecutados Apps Script runtime, Drive/Sheets productivos, despliegue, concurrencia ni E2E.
- **Código fuente/datos productivos:** sin cambios. Pendientes.md consultado por instrucción expresa; sin modificaciones.
- **Siguiente tarea exacta:** F8-Task17 — identificadores estables y columnas comunes de control, marcada [ ] en completadas.md 5170–5193.
- **Próxima acción:** comprobar si existe AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK17.md; no existe en la ruta consultada. Auditar directamente developer/user/academic/task/exam/accounting services y validar IDs/columnas reales en todas las tablas, no solo el catálogo estático.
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
- **Estado:** Pendiente

---

<!-- ID: F8-TASK17 | Fuentes: completadas.md -->
### [ ] [F8-TASK17] Estandarizar convenciones de identificadores estables y columnas comunes de control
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
- **Estado:** Pendiente

---

<!-- ID: F8-TASK18 | Fuentes: completadas.md -->
### [ ] [F8-TASK18] Implementar hojas estandarizadas de eventos, errores y auditoría por Spreadsheet funcional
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
- **Estado:** Pendiente

---

<!-- ID: F8-TASK19 | Fuentes: completadas.md -->
### [ ] [F8-TASK19] Implementar el Spreadsheet central de configuración y aprovisionamiento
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
- **Estado:** Pendiente

---

<!-- ID: F8-TASK20 | Fuentes: completadas.md -->
### [ ] [F8-TASK20] Implementar el catálogo de Spreadsheets funcionales por rol institucional
- **ID Anterior:** `[TAREA-ARQ-05]`
- **Origen del Hallazgo:** Anexo Técnico: Arquitectura de Roles / Tarea ARQ-05 (P1 · Catalogo de Espacios Funcionales)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Estructura de espacios funcionales)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
