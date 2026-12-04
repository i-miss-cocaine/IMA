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
- **Estado:** Pendiente

---

<!-- ID: F8-TASK21 | Fuentes: completadas.md -->
### [ ] [F8-TASK21] Implementar el modelo común de comunicaciones institucionales y solicitudes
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
- **Estado:** Pendiente

---

<!-- ID: F8-TASK22 | Fuentes: completadas.md -->
### [ ] [F8-TASK22] Implementar el aprovisionamiento automático, versionado de esquemas y migración de Spreadsheets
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
- **Estado:** Pendiente

---

<!-- ID: F8-TASK23 | Fuentes: completadas.md -->
### [ ] [F8-TASK23] Implementar la independencia de servicios backend, seguridad Drive y límites de Google Sheets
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
  1. Interceder comunicaciones inter-servicio únicamente a través de endpoints y contratos API stablables.
  2. Aplicar permisos de privilegio mínimo a archivos y carpetas en Google Drive.
  3. Implementar estrategias de lecturas agrupadas y cachés invalidables para prevenir el agotamiento de cuotas en Google Sheets.
- **Criterios de Aceptación:**
  - CA-ARQ-115: Ningún microservicio escribe directamente en las tablas privadas de otro dominio sin contrato API.
  - CA-ARQ-116: Las operaciones agrupadas previenen el agotamiento de cuotas de lectura y escritura en Google Sheets.
- **Estado:** Pendiente

---

<!-- ID: F9-TASK11 | Fuentes: completadas.md -->
### [ ] [F9-TASK11] Ampliar las recuperaciones académicas y su integración con los resultados oficiales
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task08 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Recuperaciones, evaluaciones extraordinarias y promoción académica)
- **Archivos Involucrados:**
  - `backend/exam-service/Code.gs`
  - `teacher-dashboard.html` / `js/teacher.js`
- **Dependencias Expuestas:** F9-Task03, F9-Task04, F9-Task07 y matrícula académica
- **Descripción del Alcance:**
  Garantizar que los métodos de recuperación se apliquen de acuerdo con las reglas institucionales y que el resultado sea coherente con los registros históricos, los boletines y los archivos oficiales.

  Requisitos Funcionales:
  1. Asociar cada recuperación con el estudiante, la asignatura, el período y la calificación original que pretende recuperar.
  2. Permitir registrar el motivo, la fecha, el tipo de recuperación y la regla de cálculo utilizada.
  3. Definir qué métodos están permitidos en cada contexto académico.
  4. Evitar que la recuperación cree accidentalmente una segunda calificación independiente que se contabilice como una actividad ordinaria adicional.
  5. Calcular el resultado final de acuerdo con la política aplicable, distinguiendo entre sustitución, promedio y conservación de la nota más alta.
  6. Validar los rangos y condiciones de las notas originales y recuperadas.
  7. Conservar las dos calificaciones y el método aplicado, incluso cuando el resultado oficial utilice únicamente una nota final.
  8. Actualizar los promedios, estados de aprobación, boletines e historiales que dependan de la calificación recuperada.
  9. Restringir el registro y la aprobación de recuperaciones según las responsabilidades asignadas.
  10. Evitar que una recuperación posterior altere un período cerrado sin seguir el procedimiento de rectificación o reapertura autorizado.
  11. Permitir consultar el historial de recuperaciones de un estudiante por período y asignatura.
- **Criterios de Aceptación:**
  - Cada recuperación queda vinculada a su calificación original.
  - El resultado coincide con el método configurado.
  - Una recuperación no se contabiliza dos veces en el promedio.
  - Los cambios se reflejan en los documentos dependientes.
  - Los períodos cerrados mantienen sus restricciones.
  - Las recuperaciones fuera de las condiciones permitidas se rechazan o quedan pendientes de autorización.
- **Estado:** Pendiente

---

<!-- ID: F9-TASK14 | Fuentes: completadas.md -->
### [ ] [F9-TASK14] Mejorar el rendimiento, la persistencia y la recuperación de operaciones de calificación
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task13 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Estabilidad, rendimiento y almacenamiento)
- **Archivos Involucrados:**
  - `backend/exam-service/Code.gs`
  - `js/api.js`
- **Dependencias Expuestas:** F9-Task04, F9-Task05, servicios de persistencia y mecanismos de auditoría
- **Descripción del Alcance:**
  Optimizar las operaciones masivas de lectura y escritura para reducir el consumo de cuotas, evitar bloqueos y acelerar la respuesta del libro de calificaciones.

  Requisitos Funcionales:
  1. Medir los tiempos de respuesta de las consultas y operaciones de guardado del libro de calificaciones.
  2. Identificar los cuellos de botella asociados a lecturas y escrituras repetidas en Google Sheets, procesamiento masivo y generación de reportes.
  3. Optimizar las operaciones masivas para evitar consultas repetitivas por cada estudiante cuando sea posible procesar los datos en lotes.
  4. Validar la integridad de los datos antes de persistirlos.
  5. Evitar registros duplicados cuando se repitan solicitudes debido a una desconexión, un tiempo de espera agotado o un reintento del usuario.
  6. Proporcionar resultados claros cuando una operación se complete parcialmente, identificando los registros guardados y los pendientes.
  7. Implementar mecanismos de concurrencia adecuados para evitar que dos usuarios sobrescriban cambios incompatibles.
  8. Mantener consistencia entre las calificaciones, los promedios calculados y los estados de publicación.
  9. Detectar cuándo las limitaciones del almacenamiento actual comienzan a afectar los tiempos de respuesta o la integridad de las operaciones.
  10. Documentar umbrales medibles para evaluar cuándo se requiere optimizar consultas, introducir procesamiento por lotes o considerar una migración de almacenamiento.
  11. Evitar migraciones o rediseños de infraestructura sin evidencia de que el almacenamiento actual resulta insuficiente.
  12. Verificar que los mecanismos de recuperación no restauren datos antiguos sobre calificaciones oficiales más recientes.
- **Criterios de Aceptación:**
  - Las operaciones masivas de prueba terminan dentro de los umbrales de rendimiento definidos para el tamaño de grupo esperado.
  - Los errores de persistencia se notifican de forma clara.
  - Los reintentos no crean duplicados ni sobrescriben silenciosamente cambios ajenos.
  - Los datos almacenados permanecen coherentes con los resultados calculados.
  - Las operaciones interrumpidas pueden identificarse y recuperarse sin alterar registros no relacionados.
  - Los indicadores de rendimiento permiten detectar degradaciones antes de que afecten significativamente al uso diario.
- **Estado:** Pendiente

---

<!-- ID: F10-TASK02 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [F10-TASK02] Completar la verificación integral de los 86 criterios de aceptación de la Fase 10
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.18 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Calidad funcional, verificación y evidencias)
- **Archivos Involucrados:**
  - `tests/regression/academic-grading-suite.js`
  - `tests/regression/modular-dashboard-suite.js`
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Criterios AT-001 a AT-086 de la Fase 10
- **Descripción del Alcance:**
  Verificar que cada criterio declarado en la Fase 10 disponga de evidencia reproducible, diferenciando la existencia de código de la ejecución efectiva de pruebas.
- **Criterios de Aceptación:**
  - Los 86 criterios de la Fase 10 disponen de trazabilidad y evidencias reproducibles.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 473-488; clave F10-Task14; asignación única: Otros -->

---

<!-- ID: F10-TASK14 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [F10-TASK14] Optimizar el rendimiento, la recuperación y la consistencia de los servicios
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.15 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Rendimiento, latencia y resiliencia)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `js/api.js`
- **Dependencias Expuestas:** Lotes de datos e idempotencia
- **Descripción del Alcance:**
  Optimizar consultas batch de asistencia, reducir operaciones repetitivas en Google Sheets y controlar la concurrencia en modificaciones simultáneas.
- **Criterios de Aceptación:**
  - Las operaciones masivas operan dentro de los umbrales de latencia establecidos.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 489-504; clave F10-Task15; asignación única: Otros -->

---

<!-- ID: F10-TASK15 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [F10-TASK15] Ampliar las pruebas automatizadas y la cobertura de regresión de la Fase 10
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.16 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Calidad de código y suites de regresión)
- **Archivos Involucrados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Suites de pruebas de la plataforma
- **Descripción del Alcance:**
  Incorporar pruebas automatizadas de integración y unitarias para los flujos de asistencia, justificantes, salidas anticipadas, incidencias, consejería, orientación y delegaciones.
- **Criterios de Aceptación:**
  - La suite de regresión valida automáticamente las reglas y contratos de la Fase 10.
- **Estado:** Pendiente

---

<!-- ID: F16-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK11] Integrar alertas de vencimiento de documentos y contratos en la interfaz de RR. HH.
- **Hallazgo de origen:** tabla E/F16-08: alertas disponibles por API, pero no integradas en la interfaz.
- **Severidad:** Alta (P1 en tabla E). **Objetivo:** hacer visibles y accionables los vencimientos para responsables autorizados.
- **Acción ejecutable:** conectar `getEmployeeContractAlerts` y alertas de credenciales/documentos al dashboard; mostrar fecha, tipo, empleado, días restantes y estado, con filtros y navegación autorizada.
- **Archivos/módulos:** accounting-service, `dashboard-recursos-humanos.html`, `js/accounting.js` y vistas documentales.
- **Dependencias/riesgos:** fechas de vigencia, permisos, zona horaria y datos documentales; riesgo de alertas tardías o exposición laboral.
