# REGISTRO MAESTRO DE TAREAS COMPLETADAS DE DESARROLLO Y OPTIMIZACIÓN
**Plataforma Integral de Gestión Educativa — New Generation Christian Academy**
**Versión:** 3.0 Final
**Fecha de Cierre e Integración:** Octubre de 2026

---

## RESUMEN EJECUTIVO
Este documento registra el 100% de las tareas completadas, verificadas y consolidadas a lo largo de las Fases 1, 2 y 3 del desarrollo de la plataforma educativa. Todas las tareas han superado las auditorías técnicas, verificaciones de Code Review y pruebas de integración.

---

# FASE 1: AUDITORÍA Y EXPANSIÓN DE CAPACIDADES BASE

# REGISTRO MAESTRO DE TAREAS PENDIENTES DE DESARROLLO Y OPTIMIZACIÓN
**Plataforma Integral de Gestión Educativa — New Generation Christian Academy**
**Versión de Referencia:** 1.0
**Origen:** Auditoría de las Fases 1, 2 y 3, octubre de 2026

---

## AUDITORÍA Y VERIFICACIÓN DE CODE REVIEWS (BLOCKING ISSUES)

### [X] [AUDIT-CR-01] Verificación y resolución de normalizeString en backend/user-service/Code.gs
- **Origen:** Auditoría de Code Review de chat history
- **Estado:** [X] Completada (Definida en línea 839 de `backend/user-service/Code.gs` y comentada explícitamente).

### [X] [AUDIT-CR-02] Verificación y resolución de toggleRoleMenuAccordionSection en js/ui-common.js
- **Origen:** Auditoría de Code Review de chat history
- **Estado:** [X] Completada (Definida en línea 4540 de `js/ui-common.js` y comentada explícitamente).

### [X] [AUDIT-CR-03] Verificación e inserción de nodo DOM body en openMobileHamburgerDrawer
- **Origen:** Auditoría de Code Review de chat history
- **Estado:** [X] Completada (Presente en línea 4674 de `js/ui-common.js` con `document.body.appendChild(drawer)`).

### [X] [AUDIT-CR-04] Eliminación de re-selección de texto en Omnibox durante la escritura
- **Origen:** Auditoría de Code Review de chat history
- **Estado:** [X] Completada (Restringida la llamada focus/select a la apertura inicial del modal en línea 4822 de `js/ui-common.js`).

---

## GRUPO PRIORIDAD P0 (CRÍTICO)

### [X] [TAREA-01] Validar y reforzar la seguridad de los servicios y la separación de permisos
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección C & I)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/task-service/Code.gs`, `backend/exam-service/Code.gs`, `js/auth.js`, `js/api.js`
- **Dependencias Expuestas:** Sistema de identidad, sesiones, RBAC, configuración de despliegues y todos los servicios que exponen datos privados.
- **Descripción del Alcance:**
  1. Verificar cómo se autentican las peticiones a los cinco servicios existentes y cómo se obtiene la identidad del usuario.
  2. No confiar en identificadores, roles, permisos o departamentos enviados directamente por el navegador. El servidor debe obtenerlos de una sesión o credencial verificable y validar su vigencia.
  3. Aplicar autorización en el servidor para cada operación, incluyendo lecturas, escrituras, descargas, modificaciones, eliminaciones, exportaciones y operaciones administrativas.
  4. Implementar una matriz de permisos que contemple, como mínimo, Administrador, Director, Secretaría, Recursos Humanos, Contabilidad, Docente, Estudiante y Responsable o Padre de familia, además de los roles adicionales existentes.
  5. Separar los permisos de acceso a la aplicación de los permisos de acceso a archivos, hojas de cálculo y otros recursos de Google.
  6. Proteger las operaciones que utilicen la identidad del desplegador, ya que podrían disponer de acceso a recursos que el usuario final no tiene autorizados.
  7. Verificar los controles de origen de las peticiones, protección contra solicitudes falsificadas, gestión de sesiones, caducidad y revocación de credenciales, según la arquitectura real.
  8. Restringir los despliegues al público cuando no sean estrictamente necesarios. Si un servicio requiere acceso público, debe contar con controles de autenticación y autorización adecuados para cada operación.
  9. Evitar que los errores expongan datos personales, identificadores sensibles, credenciales o información interna.
  10. Registrar los accesos y las operaciones sensibles, identificando al actor real, la acción, el recurso, el resultado y la fecha.
- **Criterios de Aceptación:**
  - Alterar el rol enviado desde el navegador no permite elevar privilegios.
  - Un usuario sin sesión válida no puede ejecutar operaciones privadas.
  - Un docente no puede modificar las calificaciones o entregas de cursos ajenos sin autorización.
  - Un estudiante no puede consultar entregas, exámenes o expedientes de otros estudiantes.
  - Un usuario de un departamento no puede acceder a datos confidenciales de otro departamento sin permiso.
  - Las peticiones con credenciales caducadas o revocadas son rechazadas.
  - Las operaciones sensibles se comprueban en el servidor, incluso cuando se invocan directamente sin utilizar la interfaz.
  - Los intentos no autorizados generan respuestas controladas y registros de auditoría.
  - Las pruebas de regresión confirman que los usuarios autorizados conservan sus funciones legítimas.
- **Estado:** [X] Completada

### [X] [FASE2-T01] Verificar y reforzar la autorización institucional y la vigencia de los permisos entre servicios
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 1)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/task-service/Code.gs`, `backend/exam-service/Code.gs`, `js/auth.js`, `js/api.js`
- **Dependencias Expuestas:** Mecanismos actuales de autenticación, `getUserVerifiedRole`, caché de permisos y puntos de entrada de los servicios.
- **Descripción del Alcance:**
  1. Identificar cómo se autentican las solicitudes y cómo se determina la identidad real del usuario.
  2. Separar la autenticación, que identifica al usuario, de la autorización, que determina las operaciones que puede realizar.
  3. Verificar los permisos en el servidor para cada operación protegida, incluidos los accesos directos a los microservicios.
  4. No confiar exclusivamente en "authUserId", "authRole" ni otros atributos enviados por el cliente.
  5. Definir cómo se propagan las revocaciones, los cambios de rol, las desactivaciones y las modificaciones de permisos.
  6. Revisar la caché utilizada por "getUserVerifiedRole", sus claves, su ámbito, su tiempo de vida y sus mecanismos de invalidación.
  7. Evitar que un fallo de consulta de permisos se interprete como autorización válida.
  8. Aplicar el principio de mínimo privilegio a los procesos automáticos y a las comunicaciones entre servicios.
  9. Registrar los rechazos de autorización con información suficiente para investigar incidentes, sin exponer credenciales ni datos personales innecesarios.
  10. Mantener las sesiones y los permisos de cada usuario aislados, evitando que una respuesta almacenada en caché se reutilice para otra identidad.
  11. Unificar convergentemente la validación de rol del servidor con opciones configurables en la plataforma en caso de disputa de políticas de caché.
- **Criterios de Aceptación:**
  1. Una solicitud válida de un usuario autorizado se ejecuta correctamente.
  2. Una solicitud con identidad falsificada o rol manipulado se rechaza.
  3. Un usuario cuyo acceso haya sido revocado pierde el acceso dentro del plazo de revocación definido y comprobado.
  4. Una cuenta desactivada no puede ejecutar operaciones protegidas mediante una sesión anterior.
  5. Una indisponibilidad del servicio de autorización no concede permisos implícitamente.
  6. Las rutas protegidas se comportan igual ante llamadas desde la interfaz y llamadas directas al backend.
  7. Los intentos de acceso no autorizado generan registros de auditoría adecuados.
  8. Las pruebas confirman que la caché no mezcla permisos entre usuarios ni mantiene autorizaciones obsoletas fuera de la política aprobada.
- **Estado:** [X] Completada

### [X] [FASE2-T02] Garantizar la idempotencia de las operaciones y evitar duplicaciones por reintentos HTTP
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 5)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `js/api.js`, `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** `fetchApi`, contratos de comunicación y operaciones de escritura de los servicios implicados.
- **Descripción del Alcance:**
  1. Clasificar las operaciones por su comportamiento: lectura, escritura idempotente y operación no idempotente.
  2. Reintentar automáticamente las lecturas y las operaciones seguras para repetir.
  3. Para operaciones con efectos secundarios, utilizar claves de idempotencia u otro mecanismo equivalente que permita reconocer solicitudes repetidas.
  4. Asociar cada clave de idempotencia con la identidad de la operación, el resultado y el ámbito correspondiente.
  5. Impedir que la misma clave se reutilice con datos incompatibles.
  6. Definir el tiempo de conservación de las claves y las condiciones en que una solicitud puede volver a ejecutarse.
  7. Gestionar solicitudes simultáneas con la misma clave sin producir efectos duplicados.
  8. Distinguir un fallo anterior a la ejecución de un fallo posterior a una escritura ya completada.
  9. No considerar un objeto de fallback como una confirmación de éxito.
  10. Mantener la compatibilidad con las operaciones existentes que ya sean idempotentes.
- **Criterios de Aceptación:**
  1. Una lectura que falla temporalmente se reintenta dentro del límite configurado.
  2. Una operación de escritura que recibe una respuesta perdida no genera una segunda entidad al repetirse con la misma clave.
  3. Dos solicitudes concurrentes con la misma clave producen un único efecto de negocio.
  4. Una clave reutilizada con un contenido incompatible se rechaza.
  5. Una operación que nunca llegó a ejecutarse puede recuperarse sin generar duplicados.
  6. Una operación que ya se completó puede consultarse o reconocerse sin repetir sus efectos.
  7. Los errores permanentes de validación o autorización no provocan reintentos innecesarios.
  8. Los intentos, los reintentos y el resultado final pueden distinguirse en los registros.
  9. Las pruebas incluyen emisión de documentos, pagos, matrículas, planillas y otras escrituras de consecuencias relevantes.
- **Estado:** [X] Completada

### [X] [T-UX-01] Manejo Centralizado de Expiración de Sesión y Excepciones de Autorización
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 1)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `js/api.js`, `js/ui-common.js`, `js/auth.js`
- **Dependencias Expuestas:** `js/api.js`, `window.handleSessionExpired`, flujo de login.
- **Descripción del Alcance:**
  1. Detectar errores de sesión o permisos rechazados (`AUTH_PERMISSION_DENIED`) en `js/api.js`.
  2. Disparar el manejador `window.handleSessionExpired(reason)` limpiando almacenamiento local.
  3. Redirigir al usuario a `login.html?session_expired=...` desplegando banner informativo.
- **Criterios de Aceptación:**
  - Redirección limpia a login ante expiración de sesión sin errores no capturados.
- **Estado:** [X] Completada

---

## GRUPO PRIORIDAD P1 (ALTO)

### [X] [TAREA-02] Consolidar la matriz maestra de requisitos, dependencias y pruebas
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección H)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `MapaDependencias.md`, `README.md`, `AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md`
- **Dependencias Expuestas:** Inventario técnico y documentación de las fases existentes.
- **Descripción del Alcance:**
  1. Disponer de un registro único de requisitos funcionales, técnicos, de seguridad, rendimiento y mantenimiento.
  2. Asignar un identificador estable a cada requisito y subcapacidad.
  3. Relacionar cada requisito con: Fase y función, Componente implementado, Dependencias, Criterios de aceptación, Pruebas, Evidencias, Estado funcional, Prioridad, Tareas de resolución.
  4. Distinguir entre requisitos originales, capacidades existentes, defectos, funcionalidades incompletas y propuestas nuevas.
  5. Registrar las relaciones entre frontend, servicios, tablas, permisos, archivos e integraciones.
  6. Permitir detectar requisitos sin implementar, pruebas sin requisito asociado y componentes sin responsable o sin documentación suficiente.
  7. Mantener un registro de cambios para conocer cuándo se modificó un requisito y qué componentes pueden verse afectados.
  8. Incorporar las nuevas áreas curriculares y los servicios académicos especializados descritos en las tareas posteriores.
- **Criterios de Aceptación:**
  - Todo requisito incluido en el alcance tiene identificador, estado y criterio de aceptación.
  - Toda capacidad marcada como completa dispone de evidencias suficientes.
  - Las tareas pueden rastrearse hasta los requisitos que pretenden resolver.
  - Las dependencias permiten identificar el impacto potencial de un cambio.
  - Los elementos pendientes de prueba no aparecen como verificados.
  - La cobertura se calcula sobre elementos identificables, sin contabilizar los bloqueos como éxitos.
- **Estado:** [X] Completada

### [X] [TAREA-03] Implementar supervisión operativa y prevención de agotamiento de cuotas
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección G)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/task-service/Code.gs`, `backend/exam-service/Code.gs`, `js/api.js`, `js/persistence.js`
- **Dependencias Expuestas:** Los cinco servicios de Apps Script, mecanismos de registro, operaciones de Sheets y Drive.
- **Descripción del Alcance:**
  1. Identificar las operaciones que consumen recursos de Apps Script, Google Sheets, Google Drive, servicios externos y mecanismos de notificación.
  2. Registrar tiempos de ejecución, errores, reintentos, volúmenes procesados y fallos por servicio.
  3. Distinguir entre cuotas diarias, límites por usuario, límites por ejecución, concurrencia y restricciones de los servicios integrados.
  4. Configurar alertas preventivas para patrones anormales, errores repetidos y aproximación a los límites conocidos cuando existan métricas disponibles.
  5. Clasificar los errores como temporales, permanentes, de autorización, de validación o de cuota.
  6. Aplicar reintentos limitados con espera progresiva para los errores temporales.
  7. Impedir que los reintentos repitan operaciones ya completadas.
  8. Permitir reanudar trabajos masivos desde el último punto confirmado.
  9. Evitar que una tarea de larga duración bloquee innecesariamente otros procesos.
  10. Agrupar lecturas y escrituras cuando resulte adecuado y utilizar paginación para conjuntos extensos.
  11. Definir límites de concurrencia para las operaciones críticas.
  12. Incorporar un mecanismo de identificación de solicitudes para evitar duplicaciones en operaciones sensibles.
  13. Exponer un resumen de salud operativa accesible a los administradores autorizados.
- **Criterios de Aceptación:**
  - Un error temporal no provoca reintentos ilimitados.
  - Una operación que se reanuda no duplica pagos, registros, notificaciones ni archivos.
  - Los errores de cuota se identifican y generan información útil para el administrador.
  - Los procesos masivos pueden continuar por lotes cuando corresponda.
