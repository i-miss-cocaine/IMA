- AUD-NG-154: ampliar los archivos cubiertos a backend/accounting-service/Code.gs y backend/user-service/Code.gs, además de TASK/ACADEMIC. Normalizar nombres (case, acentos y espacios), usar IDs estables y rutas canónicas; verificar que tryLock se adquirió antes de continuar. Considerar que ScriptLock solo coordina ejecuciones del mismo proyecto y definir un mecanismo seguro cuando varios deployments comparten el mismo padre de Drive. Incluir todas las estructuras departamentales, no solo la docente.
- AUD-NG-155: verificar que toda carga (normal y reanudable) conserva el Drive fileId real, ruta, metadatos y relación con expediente/registro; detectar archivos huérfanos y fallos de persistencia.
- AUD-NG-058/TASK-143: incluir también las rutas del servicio TASK que comparten carpetas con ANYONE_WITH_LINK; auditar archivos y carpetas existentes, permisos heredados y accesibilidad anónima, y confirmar la revocación efectiva de enlaces no autorizados.
- TASK-139/TASK-140/TASK-295/TASK-346: aplicar permisos por operación, categoría/sensibilidad, rol, departamento y relación con expediente; evaluar herencia y revocar accesos residuales.
- TASK-345: detectar archivos/carpetas inexistentes, movidos, inaccesibles, huérfanos y referencias rotas.
- TASK-149/TASK-150/TASK-456: definir archivado, traslado, conservación y eliminación con autorización, retención y trazabilidad.
- Las rutas de USER/ACCOUNTING que sustituyen PARENT_FOLDER_ID ausente o inválido por DriveApp.getRootFolder() deben generar error/alerta observable o usar una política de fallback explícita y autorizada; no crear silenciosamente en la raíz de la cuenta ejecutora.

Hallazgo nuevo: ninguno. La cobertura se mantiene en tareas preexistentes.

- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección F)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`, `js/teacher.js`, `js/accounting.js`
- **Dependencias Expuestas:** Configuración institucional, RBAC, Google Drive y servicios que crean documentos.
- **Descripción del Alcance:**
  1. Definir una estructura documental configurable por departamento y tipo de recurso (Dirección, Secretaría, Recursos Humanos, Contabilidad, Docencia, Alumnado, Biblioteca, Transporte y nuevas áreas).
  2. Permitir crear carpetas y subcarpetas según la configuración institucional.
  3. Buscar y reutilizar carpetas existentes antes de crear nuevas (`getOrCreateFolder`).
  4. Mantener identificadores estables de las carpetas, sin depender exclusivamente de sus nombres.
  5. Registrar la relación entre expedientes, registros institucionales y archivos.
  6. Permitir configurar permisos de lectura, edición, creación y eliminación.
  7. Revisar la herencia de permisos y los accesos mediante enlaces.
  8. Detectar recursos inexistentes, movidos o inaccesibles.
  9. Evitar la exposición de documentos sensibles por enlaces públicos o permisos excesivos.
  10. Gestionar la creación de carpetas concurrentes sin producir duplicados.
  11. Permitir actualizar la estructura sin romper las referencias existentes.
  12. Definir las reglas para archivar, trasladar y eliminar recursos.
- **Criterios de Aceptación:**
  - Solicitudes repetidas de creación no producen carpetas duplicadas.
  - Los documentos conservan su relación con los registros correspondientes.
  - Un usuario sin autorización no puede acceder a un documento mediante su enlace directo.
  - Los cambios de nombre o ubicación no rompen las referencias que la aplicación deba conservar.
  - Los fallos de permisos o de acceso se registran sin dejar operaciones aparentemente completadas.
  - Las pruebas de concurrencia no generan estructuras inconsistentes.
- **Estado:** Pendiente

---

<!-- ID: TAREA-15 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-15] Completar la supervisión institucional de servicios, errores y recuperación
No crear AUD-NG-170. Las brechas detectadas quedan vinculadas a AUD-NG-131, AUD-NG-144, AUD-NG-145, AUD-NG-083, TASK-064 y AUD-NG-161. AUD-NG-163 no debe ejecutarse independientemente.

================================================================

AMPLIACIÓN DE TAREAS EXISTENTES DERIVADA DE TAREA-16 (2026-11-05)

No se crea un AUD-NG nuevo. Se amplían tareas existentes sin borrar ni reemplazar sus registros.
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección D & I)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `js/ui-common.js`
- **Dependencias Expuestas:** Tareas 03 y 05, registros de auditoría y servicios existentes.
- **Descripción del Alcance:**
  1. Registro de versiones desplegadas por servicio.
  2. Monitoreo de disponibilidad, tiempos de respuesta y errores clasificados por categoría (autenticación, cuotas, almacenamiento, lógica).
  3. Panel de salud operativa para administradores sin exponer secretos ni PII.
  4. Identificador de trazabilidad correlativo por petición (`requestId`) entre frontend y microservicios.
  5. Alertas preventivas para fallos repetidos o caídas de dependencias.
- **Criterios de Aceptación:**
  - Un administrador autorizado puede identificar qué servicio falló y cuándo.
  - Los errores de una operación pueden rastrearse entre los componentes implicados.
  - Las alertas permiten distinguir fallos críticos de errores recuperables.
  - La supervisión no expone información sensible.
  - Los procedimientos de recuperación pueden probarse sin modificar datos reales de producción.
- **Estado:** Pendiente

---

<!-- ID: TAREA-16 | Fuentes: completadas.md -->
### [ ] [TAREA-16] Establecer pruebas de carga, concurrencia e integridad para los procesos críticos
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección J)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Servicios académicos, contables, documentales y mecanismos de pruebas.
- **Descripción del Alcance:**
  1. Pruebas de concurrencia e integridad en cobros, matrículas, numeración de documentos CUV, entregas y exámenes.
  2. Verificación de bloqueos atómicos `LockService.getScriptLock()` e idempotencia.
  3. Pruebas de estrés con volúmenes masivos simultáneos de peticiones HTTP.
  4. Verificación de caché sin filtración de datos entre roles o cuentas.
- **Criterios de Aceptación:**
  - No se generan duplicados bajo solicitudes simultáneas.
  - Las operaciones que modifican datos mantienen su integridad.
  - Los errores no dejan registros parcialmente completados sin detectar.
  - Las mediciones permiten identificar los cuellos de botella.
  - Los resultados de las pruebas pueden reproducirse.
  - Las pruebas no alteran datos institucionales reales.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P1-03 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P1-03] Implementar una matriz dinámica de permisos por rol, acción, módulo y ámbito
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Alto · Autorización · Administración
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `js/ui-common.js`, Dashboards
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P1-04 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P1-04] Implementar una política unificada de autorización contextual RBAC/ABAC
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Alto · Seguridad · Backend
- **Archivos Involucrados:** `backend/*/Code.gs`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P1-05 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P1-05] Incorporar un panel de gobierno de privacidad y gestión de derechos sobre datos
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Alto · Privacidad · Administración
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `politica-de-privacidad.html`, `js/ui-common.js`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P1-06 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P1-06] Fortalecer la trazabilidad mediante historial de cambios y auditoría de versiones
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Alto · Auditoría · Integridad
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `BitacoraEventos`, `BitacoraTraceability`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P1-08 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P1-08] Implementar un mecanismo central de propagación y recuperación de cambios de seguridad
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Alto · Arquitectura · Consistencia
- **Archivos Involucrados:** `backend/*/Code.gs`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P1-09 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P1-09] Crear un panel de seguridad, auditoría y cumplimiento institucional
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Alto · Observabilidad · Seguridad
- **Archivos Involucrados:** `js/ui-common.js`, `dashboard-direccion.html`, `backend/user-service/Code.gs`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P2-01 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P2-01] Eliminar la generación de identificadores de usuario basada en marcas de tiempo
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Medio · Identidad
- **Archivos Involucrados:** `backend/user-service/Code.gs`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P2-02 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P2-02] Implementar una gestión completa del ciclo de vida de cuentas y sesiones
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Medio · Identidad · Administración
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `js/auth.js`, `js/ui-common.js`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P2-05 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P2-05] Consolidar la documentación institucional de privacidad y tratamiento de datos
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Medio · Privacidad · Documentación
- **Archivos Involucrados:** `politica-de-privacidad.html`, `politica-de-uso.html`, `politica-financiera.html`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P3-02 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P3-02] Optimizar los informes de auditoría y el diagnóstico de incidencias
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Bajo · Observabilidad · Rendimiento
- **Archivos Involucrados:** `backend/user-service/Code.gs`
- **Estado:** Pendiente

---

<!-- ID: TASK-043 | Fuentes: Pendientes.md -->
### [ ] [TASK-043] P0 — PRIORIDAD CRÍTICA


---

<!-- ID: TASK-048 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-048] [P0] [Seguridad y Red - Protocolo Universal de Comunicación Interservicio y Gestión de Credenciales]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task04`.
- **Capacidades Relacionadas:** F23-010, F23-023, F23-025, F23-029.
- **Problema Detectado:**
  Existe comunicación mediante HMAC-SHA256, pero la autenticación y autorización no están estandarizadas para todos los servicios. La utilización de claves estáticas compartidas aumenta el riesgo de exposición y dificulta la revocación selectiva.
- **Requisitos Funcionales:**
  1. Establecer un protocolo común de comunicación entre los servicios.
  2. Identificar de manera inequívoca al servicio emisor y receptor.
  3. Firmar las solicitudes utilizando HMAC-SHA256 cuando corresponda al mecanismo de autenticación adoptado.
  4. Incluir identificador de solicitud, fecha de emisión, identificador de correlación y protección contra repetición.
  5. Validar la firma antes de ejecutar operaciones.
  6. Implementar control de vigencia de solicitudes.
  7. Gestionar secretos fuera del código fuente y del navegador (`PropertiesService`).
  8. Incorporar rotación de claves sin interrumpir innecesariamente la comunicación.
  9. Permitir revocar credenciales de un servicio sin afectar a los demás.
  10. Establecer permisos por operación, no solamente por servicio.
  11. Separar consultas, modificaciones, operaciones administrativas y acciones sensibles.
  12. Mantener compatibilidad de versiones del protocolo.
  13. Evitar que una respuesta autenticada se interprete automáticamente como una autorización para modificar cualquier recurso.
  14. Validar el contenido y la estructura de cada solicitud y respuesta.
- **Comportamiento Esperado:**
  Un servicio debe poder comunicarse con otro servicio perteneciente a una cuenta diferente, siempre que exista una autorización explícita.
  Un servicio no debe poder suplantar a otro ni utilizar sus credenciales para acceder a operaciones ajenas.
- **Criterios de Aceptación:**
  - [ ] Comunicación autenticada entre dos cuentas diferentes con verificación de firma HMAC.
  - [ ] Rechazar solicitudes sin firma o con firma incorrecta.
  - [ ] Rechazar solicitudes expiradas por tiempo de vigencia.
  - [ ] Rechazar repetición de solicitudes (protección anti-replay).
  - [ ] Ejecutar rotación de credenciales sin interrupción de servicio.
  - [ ] Revocación individual de un servicio específico.
  - [ ] Rechazar intento de ejecutar una operación no autorizada.
  - [ ] Inspeccionar el frontend para comprobar que no contiene secretos ni claves de servicio.
  - [ ] Verificar que los errores no exponen claves ni tokens en texto plano.
- **Nota de auditoría C1.29 / FASE2-01:** Aunque los criterios de esta tarea figuran [ ], el código revisado no demuestra comunicación autenticada entre despliegues. `createInterServiceEnvelope`/`verifyInterServiceEnvelope` aparecen como definiciones aisladas, no como llamadas; los doPost de los servicios despachan tras validación de usuario/rol sin verificar sobres interservicio. La ruta USER→TASK envía JSON sin sobre HMAC. Los follow-ups pendientes son AUD-NG-083, AUD-NG-084 y AUD-NG-086; no considerar acreditados los checks de integración, rotación y revocación hasta pruebas E2E entre proyectos independientes.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2653-2712; clave TASK-052; asignación única: Otros -->

---

<!-- ID: TASK-052 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-17.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-052] [P0] [Filtros y Dimensiones - Normalización de Filtros Temporales y Estructura Institucional]
- Implementar filtros de área, asignatura, grado, sección, programa, idioma, año lectivo y periodo sobre las relaciones académicas persistidas.
- Validar combinaciones de dimensiones y permisos en servidor; ignorar o rechazar filtros incompatibles en lugar de devolver un agregado global con etiquetas solicitadas por el cliente.
- Aplicar el filtro seleccionado de parcial de forma consistente a tareas, exámenes y notas, sin usar constantes como `PARCIAL_ACTUAL` ni omitirlo en una de las fuentes.
