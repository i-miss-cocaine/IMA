  7. Si se necesita reabrir un expediente, permitirlo únicamente a usuarios con rol `Director` / `Administrador`, mediante una operación explícita (`reopenAdmissionRequest`) que conserve la decisión original y su historial.
  8. Registrar el estado anterior, el nuevo estado, el responsable del cambio, la fecha, la justificación y el identificador de la operación en `HistorialCambiosEntidad` y `logStructuredEvent`.
  9. Proteger las transiciones frente a solicitudes concurrentes con `LockService` y frente a reintentos con claves de idempotencia.
  10. Separar explícitamente el estado de admisión del estado de matrícula para que una solicitud admitida no se considere automáticamente matriculada.
- **Criterios de Aceptación:**
  - [ ] Un estado desconocido es rechazado por el servidor con error `INVALID_ADMISSION_STATE`.
  - [ ] No se permite pasar directamente de `Recibida` a `Convertida`.
  - [ ] No se permite convertir una solicitud sin aprobación previa en estado `Admitida`.
  - [ ] Un rechazo sin justificación obligatoria se rechaza sin modificar el estado.
  - [ ] Una solicitud con requisitos obligatorios pendientes no puede avanzar a una etapa que los requiera.
  - [ ] Un usuario sin autorización no puede modificar estados aunque invoque directamente el endpoint backend.
  - [ ] Dos cambios simultáneos no sobrescriben silenciosamente una decisión más reciente.
  - [ ] Un reintento no genera decisiones, notificaciones ni registros duplicados.
  - [ ] El historial en `HistorialCambiosEntidad` permite reconstruir cada transición y su autor.
  - [ ] Reabrir una solicitud no elimina ni altera el registro de su decisión anterior.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-005 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-005] Crear la consola administrativa de revisión y decisión de admisiones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.6, Brecha P0-01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `dashboard-direccion.html`, `teacher-dashboard.html`, `js/teacher.js`, `backend/academic-service/Code.gs` (l. 748, 779, 800)
- **Dependencias Expuestas:** Endpoints `getAdmissionRequests`, `updateAdmissionStatus`, `convertAdmissionToStudent`, `setupAdvancedTableFilters`
- **Descripción del Alcance:**
  1. Crear la vista administrativa e interfaz de tabla para consultar, filtrar y administrar solicitudes de admisión.
  2. Implementar filtros avanzados por año lectivo, grado solicitado, estado, fecha de recepción y presencia de requisitos pendientes (`setupAdvancedTableFilters`).
  3. Mostrar modal de detalle integral con datos del aspirante, responsable declarado, documentos adjuntos, entrevistas, evaluaciones y timeline de estados.
  4. Distinguir visualmente solicitudes incompletas, en revisión, evaluadas y listas para decisión final.
  5. Permitir asignar responsables de revisión e ingresar observaciones internas confidenciales.
  6. Renderizar únicamente los botones de transición de estado autorizados según el estado actual de la solicitud y el rol del usuario.
  7. Exigir justificación obligatoria en campo de texto antes de confirmar rechazos o cambios de estado críticos.
  8. Mostrar advertencias si faltan documentos obligatorios, evaluaciones o si la capacidad de la sección está agotada.
  9. Sincronizar el estado visual con la respuesta real del backend (impedir marcas de éxito si el backend falla).
  10. Permitir ejecutar la conversión a matrícula con un solo clic desde solicitudes en estado `Admitida`, navegando directamente al expediente resultante.
  11. Implementar paginación en servidor e indicadores de carga (`renderUIProgressSkeleton`).
  12. Aplicar restricciones ABAC/RBAC para que el personal de nivel sólo acceda a las solicitudes de su departamento asignado.
- **Criterios de Aceptación:**
  - [ ] El personal autorizado de Secretaría y Dirección puede consultar y filtrar solicitudes en tiempo real.
  - [ ] Los filtros producen resultados coherentes con los registros persistidos en la hoja.
  - [ ] El modal de detalle permite revisar todos los componentes del expediente sin cambiar de pantalla.
  - [ ] Los botones de acción muestran únicamente transiciones válidas para el estado activo.
  - [ ] Una respuesta de error mantiene visible el estado real persistido en el servidor.
  - [ ] El rechazo sin justificación obligatoria no se puede confirmar.
  - [ ] Un usuario no autorizado no puede consultar ni decidir solicitudes invocando directamente el endpoint.
  - [ ] La paginación navega limpiamente sin omitir ni duplicar filas.
  - [ ] Se detectan cambios concurrentes realizados por otro usuario antes de sobrescribir una decisión.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-012 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-012] Incorporar seguimiento de aspirantes en el portal familiar
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.9 y 5.14, Brecha P0-01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `student-dashboard.html`, `js/student.js` (l. 180-260), `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Endpoints `getGuardianStudents`, `getAdmissionRequests`, `initFamilyStudentSwitcher`
- **Descripción del Alcance:**
  1. Habilitar en el Portal Familiar la consulta de solicitudes de admisión de aspirantes vinculados junto a los estudiantes matriculados.
  2. Extender el selector multiestudiante (`initFamilyStudentSwitcher`) para categorizar entre "🎓 Estudiantes Matriculados" y "📝 Aspirantes en Admisión".
  3. Desplegar panel de seguimiento de admisión con el estado actual del trámite, fecha de recepción y código de seguimiento.
  4. Renderizar línea de tiempo visual con las etapas completadas y pendientes (Solicitud -> Documentos -> Entrevista -> Decisión -> Matrícula).
  5. Mostrar lista de documentos requeridos, resaltando archivos aprobados, pendientes y rechazados con botón para subir la sustitución.
  6. Desplegar citas de entrevistas y pruebas de ingreso agendadas, con fecha, hora, ubicación/enlace e instrucciones.
  7. Mostrar observaciones públicas del equipo de admisiones y solicitudes de información adicional.
  8. Permitir retomar el llenado de solicitudes incompletas o borradores guardados.
  9. Notificar ofertas de plazas vacantes y proporcionar botón para aceptar o rechazar la vacante desde el portal.
  10. Mantener una separación clara entre los expedientes de aspirantes y los expedientes académicos/financieros de alumnos activos.
  11. Aplicar aislamiento IDOR para que los tutores consulten únicamente las solicitudes de sus aspirantes autorizados.
  12. Diferenciar claramente entre "Sin información registrada", "Falta de permisos" y "Error de carga del servidor".
  13. Evitar atribuir cobros de admisión como deudas de matrícula de estudiantes activos.
- **Criterios de Aceptación:**
  - [ ] Un tutor autenticado puede conmutar entre sus hijos matriculados y sus hijos postulantes desde el portal.
  - [ ] Intento de consultar solicitudes de aspirantes ajenos modificando IDs es bloqueado en el backend.
  - [ ] Las solicitudes de admisión se distinguen visualmente con etiquetas y colores de las matrículas activas.
  - [ ] El panel muestra el estado real de los documentos, citas y decisiones de admisión.
  - [ ] Cambios realizados por admisiones se reflejan inmediatamente al actualizar el portal familiar.
  - [ ] Los errores de servidor muestran alertas descriptivas sin presentar datos vacíos como inexistentes.
  - [ ] La interfaz guía a la familia sobre los pasos exactos para completar la admisión.
  - [ ] Al convertirse en estudiante, el aspirante pasa automáticamente a la sección de estudiantes matriculados.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-017 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-017] Mejorar la gestión de duplicados, validación y calidad de los datos de aspirantes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.1 y 5.6, Brecha P0-01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/academic-service/Code.gs` (l. 714, 4615-4650), `js/student.js`
- **Dependencias Expuestas:** Endpoint `findDuplicateStudents`, `normalizeString`, `SolicitudesAdmision`
- **Descripción del Alcance:**
  1. Implementar reglas estrictas de validación de formato en el servidor para DNI, pasaportes, números telefónicos, correos y fechas de nacimiento.
  2. Implementar la normalización diacrítica de texto (`normalizeString`) eliminando tildes, caracteres especiales y espacios redundantes antes de comparar.
  3. Extender `findDuplicateStudents` para comparar solicitudes de admisión activas contra expedientes existentes y otras solicitudes recibidas.
  4. Algoritmo de detección que clasifique:
     - Coincidencia Exacta (Mismo DNI / Identificación Nacional) -> Bloqueo preventivo de solicitud duplicada.
     - Coincidencia Alta (Mismos Nombres, Apellidos y Fecha de Nacimiento) -> Alerta de revisión para Secretaría.
     - Coincidencia Media (Mismo Email y Teléfono con Nombres Similares) -> Advertencia de posible duplicado.
  5. Prohibir la fusión o vinculación automática de registros sin la verificación manual de Secretaría.
  6. Proteger la privacidad evitando que los mensajes de alerta de duplicidad expongan datos personales de los expedientes existentes a usuarios no autorizados.
  7. Panel de resolución de duplicados para que Secretaría apruebe la creación de un nuevo expediente o vincule a una persona existente.
  8. Registrar la decisión de resolución de duplicados en la bitácora de auditoría.
  9. Validar que la corrección de datos en una solicitud conserve la trazabilidad original.
- **Criterios de Aceptación:**
  - [ ] Intentos de registrar un aspirante con un DNI ya existente en `SolicitudesAdmision` o `ExpedientesEstudiantes` son detectados e informados.
  - [ ] No se realizan fusiones automáticas de personas basadas únicamente en coincidencias de nombres.
  - [ ] La consola de administración despliega alertas de duplicidad para la revisión de Secretaría.
  - [ ] Los mensajes de validación no revelan información confidencial de terceros.
  - [ ] La resolución de duplicados queda documentada con el usuario, fecha y decisión en la bitácora.
- **Estado:** Pendiente

---

<!-- ID: TASK-029 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-029] Control estricto de cupos, capacidad vehicular y asignaciones de transporte
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-02), Sección G (Defecto 1) y Plan de Implementación TAREA 01
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Seguridad física de estudiantes, cumplimiento de límites legales de capacidad vehicular y prevención de sobrecupos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`assignStudentTransport`, `getTransportRoutes`, `getTransportAssignments`)
  - `TransporteRutas`
  - `TransporteAsignaciones`
  - `TransporteVehiculos`
  - `js/accounting.js`
- **Dependencias Expuestas:** `TransporteRutas`, `TransporteAsignaciones`, `TransporteVehiculos`, `LockService`
- **Descripción del Alcance:**
  La función actual `assignStudentTransport` inserta registros mediante `appendRow` sin comprobar la cantidad de estudiantes que ya ocupan una ruta, permitiendo superar la capacidad configurada. Tampoco comprueba si un estudiante ya tiene otra asignación incompatible en el mismo horario.
  Requerimientos Funcionales Detallados:
  1. Capacidad vehicular independiente y tope de ruta:
     - Establecer la capacidad máxima autorizada de cada vehículo (`capacidadPasajeros` en `TransporteVehiculos`) como dato maestro independiente de la ruta.
     - La capacidad operativa de una ruta nunca podrá superar la capacidad autorizada del vehículo asignado a ella.
     - Si se cambia el vehículo asignado a una ruta, actualizar de inmediato la capacidad efectiva disponible.
  2. Cálculo estricto de ocupación y estados de cupo:
     - Contabilizar únicamente las asignaciones activas y vigentes para determinar la ocupación.
     - Mantener y diferenciar en tiempo real: Cupos totales autorizados, Cupos ocupados, Cupos disponibles, Cupos reservados y Estudiantes en lista de espera.
     - Adquirir candado de script (`LockService.getScriptLock()`) para evitar que dos solicitudes simultáneas consuman el último cupo disponible.
  3. Validaciones de asignación y prevención de colisiones:
     - Impedir de forma terminante que se asignen estudiantes por encima de la capacidad disponible.
     - Detectar asignaciones duplicadas para el mismo estudiante, ruta, jornada y período.
     - Detectar conflictos cuando un estudiante tenga dos rutas asignadas que coincidan en horario.
     - Permitir que un estudiante tenga rutas diferentes para ida y regreso, y asignaciones para días específicos de la semana.
     - Liberar el cupo automáticamente cuando una asignación se cancela, vence o queda inactiva.
     - Mantener el historial inalterable de asignaciones y cancelaciones.
- **Criterios de Aceptación:**
  - Una ruta con capacidad para 2 estudiantes acepta 2 asignaciones activas y rechaza la tercera por cupo agotado.
  - La capacidad se calcula considerando el vehículo realmente asignado a la ruta.
  - Una asignación cancelada o vencida libera el cupo inmediatamente.
  - Se detectan y bloquean asignaciones duplicadas o colisiones de horario en el mismo estudiante.
  - Las solicitudes simultáneas concurrentes no producen sobrecupos.
  - Los reportes de ocupación coinciden con las asignaciones reales.
- **Estado:** Pendiente

- **Reconciliación C3.034:** el alcance funcional coincide con TASK-105 / C1.754 (ciclo USER→ACADEMIC canónico, sincronización idempotente, sesiones exactas, historial y reversión). La suite vigente de GitHub Actions conserva PASS; no se repitió la implementación. BETA-FUNC-100 continúa pendiente para deployments Apps Script/Sheets reales.
<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1813-1846; clave TASK-030; asignación única: Secretaria -->

---

<!-- ID: TASK-030 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-030] Protección de datos de transporte y aislamiento de consultas por usuario (RBAC/ABAC)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-49), Sección G (Defecto 2) y Plan de Implementación TAREA 02
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Privacidad y protección de datos de menores, FERPA y prevención de fuga de geolocalización y paradas a terceros)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`getTransportAssignments`, `getTransportRoutes`, `resolveTransportAccessScope_`, `transportManagementReadScope_`, `transportAuditDenied_`, `transportAssertStudentOwnershipForMutation_`)
  - `TransporteAsignaciones`
  - `RelacionesFamiliares` y `ExpedientesEstudiantes`
  - `ROLE_PERMISSIONS`
