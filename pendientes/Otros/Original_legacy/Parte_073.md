  Establecer una supervisión preventiva para anticipar problemas de capacidad en Google Drive, detectar patrones de fallo en operaciones de carga/descarga y evitar interrupciones en la gestión documental de expedientes.

  Requisitos Funcionales:
  1. Supervisar los fallos de carga, lectura, actualización y recuperación de documentos, distinguiendo entre: falta de permisos, cuotas alcanzadas, errores temporales de conexión, archivos inaccesibles o inconsistencias en BD.
  2. Registrar métricas operativas (cargas exitosas/fallidas, volumen procesado, tiempo de respuesta) sin almacenar ni exponer datos personales sensibles.
  3. Incorporar alertas configurables por umbrales de capacidad: preventiva al 80%, prioridad alta al 90%, estado crítico al 95%.
  4. Diferenciar la capacidad total disponible de cuotas de solicitudes y restricciones específicas de la cuenta.
  5. Permitir a los administradores consultar el estado del servicio documental y el historial de incidentes.
  6. Aplicar reintentos controlados únicamente a errores transitorios, evitando reintentos que generen referencias duplicadas.
  7. Informar claramente el estado final del archivo y de la referencia en BD tras un fallo.
  8. Implementar un procedimiento de conciliación que detecte archivos guardados sin referencia válida en BD y referencias en BD cuyo archivo en Drive no exista.
  9. Garantizar que la supervisión no bloquee ni ralentice la carga normal de documentos.
- **Criterios de Aceptación:**
  - CA-078: El sistema obtiene y muestra las métricas de almacenamiento disponibles mediante los servicios autorizados.
  - CA-079: Cuando no se dispone de una métrica fiable, la interfaz identifica expresamente esa limitación.
  - CA-080: Los umbrales configurados generan el estado de advertencia correspondiente.
  - CA-081: Una misma condición persistente no genera notificaciones ilimitadas.
  - CA-082: Los errores de consulta quedan registrados y no se interpretan como almacenamiento disponible.
  - CA-083: Una carga documental fallida no se presenta como exitosa ni deja una referencia válida a un archivo inexistente.
  - CA-084: La conciliación identifica inconsistencias sin eliminar documentos automáticamente.
  - CA-085: La supervisión no consume innecesariamente las cuotas de ejecución de Google Apps Script.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-018 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-018] Completar la gestión de autorizaciones, responsables legales y contactos de emergencia
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 4 (P2 · Protección de Estudiantes)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Protección de estudiantes y permisos familiares)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `dashboard-secretaria.html`
  - `js/secretary.js`
- **Dependencias Expuestas:** `RelacionesEstudianteTutor`, `RelacionesFamiliares`, `updateFamilyLinkPermissions`, `revokeFamilyLink`, `validateContextualAccess`
- **Descripción del Alcance:**
  Reforzar la administración del ciclo de vida de las autorizaciones familiares y de tutores, haciendo explícitos sus efectos en el acceso a información académica, financiera, documental y de asistencia.

  Requisitos Funcionales:
  1. Mantener separadas las relaciones de parentesco, representación legal, responsabilidad financiera, contacto de emergencia y autorización de retiro.
  2. Permitir múltiples responsables por estudiante y múltiples estudiantes por responsable con registros independientes.
  3. Registrar vigencia, estado, fecha de autorización, fecha de revocación, usuario responsable y evidencia documental asociada.
  4. Permitir revocar una autorización específica sin eliminar otras relaciones válidas.
  5. Establecer reglas para autorizaciones vencidas, responsables sin cuenta de usuario e invitaciones pendientes.
  6. Propagar las revocaciones de inmediato a las comprobaciones de acceso del servidor (`validateContextualAccess`).
  7. Permitir registrar restricciones de custodia judicial o disputas legales para limitar la exposición de datos según permisos efectivos.
  8. Mostrar a los administradores la lista consolidada de quienes tienen acceso al expediente y sus categorías de consulta.
  9. Evitar que editar un responsable sobrescriba datos personales del estudiante o de otros vínculos.
- **Criterios de Aceptación:**
  - CA-093: Un responsable con permiso exclusivamente de emergencia no puede acceder a calificaciones ni información financiera.
  - CA-094: La revocación de un vínculo impide las consultas posteriores protegidas por ese vínculo.
  - CA-095: La revocación de una autorización no elimina otros permisos independientes válidos.
  - CA-096: Un responsable vinculado a varios estudiantes conserva únicamente los accesos autorizados para cada uno.
  - CA-097: Un vínculo vencido no otorga permisos activos.
  - CA-098: Los cambios quedan registrados con autor, fecha, valor anterior, valor nuevo y motivo.
  - CA-099: Las restricciones legales documentadas prevalecen sobre los permisos ordinarios incompatibles.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-021 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-021] Implementar una matriz de integridad y conciliación entre los módulos institucionales
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 8 (P2 · Consistencia de Datos)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Integridad de datos entre microservicios)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** `auditAndReconcileIdentityInconsistencies`, `reconcileRestoredDataIntegrity`, `ExpedientesEstudiantes`, `Matriculas`, `Cobros`, `Asistencia`
- **Descripción del Alcance:**
  Establecer comprobaciones de consistencia que detecten divergencias de datos entre el expediente académico, la gestión de usuarios, el módulo financiero y el control de asistencia.

  Requisitos Funcionales:
  1. Definir la propiedad del dato por módulo (fuente de verdad).
  2. Mantener la correspondencia estricta entre `ExpedienteID`, `PersonaID`, `MatriculaID`, `UsuarioID` y referencias contables/asistencia.
  3. Verificar que los cambios de matrícula se propaguen a finanzas y asistencia según reglas de negocio.
  4. Diferenciar sincronizaciones inmediatas, diferidas y registros inmutables.
  5. Detectar matrículas huérfanas, cargos vinculados a IDs inexistentes y registros de asistencia desalineados.
  6. Registrar origen, fecha, resultado y errores de sincronización (`correlationId`).
  7. En fallos parciales, indicar qué módulo fue actualizado y cuál quedó pendiente.
  8. Permitir reintentos idempotentes.
  9. Proveer una consola administrativa de conciliación con acciones autorizadas de resolución.
  10. Prohibir modificaciones/fusiones automáticas de datos financieros o académicos sin revisión humana.
- **Criterios de Aceptación:**
  - CA-112: Una matrícula activa se vincula al expediente y periodo escolar correctos en todos los módulos.
  - CA-113: Un fallo de sincronización entre servicios queda registrado sin ocultarse.
  - CA-114: Los reintentos de sincronización no duplican cargos ni matrículas.
  - CA-115: Los registros históricos mantienen sus valores originales.
  - CA-116: La consola de conciliación identifica la entidad afectada, causa y acción recomendada.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-022 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-022] Ampliar la gestión de documentos con versiones, integridad y recuperación controlada
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 9 (P2 · Protección Documental)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Gestión documental avanzada y versiones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `dashboard-secretaria.html`
  - `js/secretary.js`
- **Dependencias Expuestas:** `DocumentosEstudiante`, `uploadStudentDocument`, `getStudentDocuments`, `DriveApp`
- **Descripción del Alcance:**
  Reforzar el control de versiones de los documentos del expediente, garantizando la conservación de antecedentes históricos y la verificación de accesibilidad real de los archivos en Google Drive.

  Requisitos Funcionales:
  1. Separar el documento lógico del expediente de cada versión física del archivo.
  2. Al sustituir un documento, conservar la referencia a la versión previa y a la versión vigente.
  3. Registrar usuario, fecha, motivo y resultado de revisión de cada versión.
  4. Verificar la accesibilidad física del archivo en Drive al consultar, detectando enlaces rotos o borrados externos.
  5. Proteger el acceso documental mediante endpoints autenticados y tokens temporales en lugar de URLs públicas.
  6. Permitir restaurar una versión anterior mediante acción autorizada, registrándola como nueva versión activa.
  7. Separar la eliminación lógica del registro de la eliminación física del archivo según políticas de retención.
  8. Mantener las validaciones de tipo (PDF, JPG, PNG, WEBP) y tamaño (10MB).
- **Criterios de Aceptación:**
  - CA-117: La sustitución de un documento conserva una referencia verificable a la versión anterior.
  - CA-118: La versión vigente se recupera correctamente tras recargar.
  - CA-119: Las referencias a archivos borrados en Drive se reportan como inconsistencias.
  - CA-120: Usuarios no autorizados no pueden descargar versiones previas mediante llamadas directas.
  - CA-121: La restauración de una versión genera un evento en el historial.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-027 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-027] Fortalecer la recuperación y verificación de copias de seguridad del expediente
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 14 (P2 · Recuperación ante Incidentes)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Copias de seguridad y recuperación)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `createSystemBackup`, `verifyBackupIntegrity`, `restoreSystemBackup`, `reconcileRestoredDataIntegrity`
- **Descripción del Alcance:**
  Reforzar los procedimientos de restauración de respaldos, validando no solo la suma Checksum SHA-256 sino la integridad referencial completa de los expedientes y sus archivos en Drive.

  Requisitos Funcionales:
  1. Validar suma SHA-256 de la copia de seguridad antes de iniciar restauración.
  2. Verificar que el respaldo contenga las tablas esenciales (`ExpedientesEstudiantes`, `Matriculas`, `DocumentosEstudiante`, `MovimientosEstudiante`, `RelacionesFamiliares`).
  3. Escanear y reportar referencias a archivos de Drive inexistentes o inaccesibles.
  4. Ofrecer vista previa del impacto antes de confirmar la sobrescritura de datos.
  5. Exigir código de confirmación (`RESTORE-CONFIRMED`) y motivo documentado.
  6. Ejecutar reconciliación post-restauración y emitir informe de consistencia referencial.
- **Criterios de Aceptación:**
  - CA-138: Copias con Checksum alterado son rechazadas inmediatamente.
  - CA-139: Respaldos con referencias rotas emiten un reporte de advertencia detallado.
  - CA-140: La restauración exitosa conserva todas las relaciones históricas entre tablas.
  - CA-141: La operación queda registrada con autor, fecha, respaldo utilizado y resultado.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-09 | Fuentes: completadas.md -->
### [ ] [TAREA-F7-IMP-09] Desarrollar versiones de horarios, comparación y restauración controlada
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-09 (P2 · Control de Versiones de Horario)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Nueva capacidad de control de cambios)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `HorariosClase`, `publishClassSchedules`, `HistorialCambiosEntidad`, `F7-IMP-01`, `F7-IMP-08`
- **Descripción del Alcance:**
  Implementar el control de versiones de la matriz de horarios publicados con herramientas de comparación visual (diff), guardado de borradores no publicados y restauración controlada con re-validación de conflictos.

  Requisitos Funcionales:
  1. Registrar las versiones relevantes de un horario publicado.
  2. Identificar quién realizó cada cambio y cuándo.
  3. Mostrar las diferencias entre dos versiones.
  4. Identificar asignaciones nuevas, modificadas, canceladas y restauradas.
  5. Conservar el motivo del cambio cuando sea requerido por el flujo.
  6. Permitir guardar borradores sin alterar la versión publicada.
  7. Permitir comparar el borrador con el horario vigente.
  8. Permitir restaurar una versión anterior mediante una nueva operación controlada.
  9. Volver a validar los conflictos antes de restaurar o publicar.
  10. Conservar las versiones anteriores como historial.
  11. Registrar qué cambios se aplicaron al restaurar una versión.
  12. Evitar que la restauración elimine información posterior que no forme parte de la operación.
- **Criterios de Aceptación:**
  - CA-F7-57: Es posible comparar dos versiones e identificar las diferencias relevantes.
  - CA-F7-58: Un borrador no modifica el horario publicado.
  - CA-F7-59: Una restauración requiere autorización y validación.
  - CA-F7-60: Las versiones históricas permanecen consultables.
  - CA-F7-61: Una restauración no elimina silenciosamente cambios posteriores ajenos a ella.
  - CA-F7-62: Las diferencias y los resultados de la operación quedan registrados.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-20 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-20] Optimizar el rendimiento y la escalabilidad de las consultas de planificación
- **Dictamen:** NO CUMPLE. La consulta de horarios y recursos lee rangos completos y filtra después; la vista semanal no limita la lectura por año/período/intervalo; no existe paginación; la invalidación de caché no coincide con las claves reales ni se invoca en las mutaciones ordinarias; no hay benchmarks ni telemetría de endpoints.
- **Criterios:** CA-F7-122 NO CUMPLE; CA-F7-123 NO CUMPLE; CA-F7-124 PARCIAL (TTL 600 s limita la obsolescencia, pero no hay invalidación inmediata fiable); CA-F7-125 NO CUMPLE; CA-F7-126 NO CUMPLE; CA-F7-127 NO CUMPLE.
- **Hallazgos:** AUD-NG-257..260 nuevos (MEDIO/P2).
- **Tareas derivadas:** TASK-617 consultas de planificación filtradas/paginadas; TASK-618 invalidación de caché después de mutaciones; TASK-619 telemetría y benchmarks. Ampliar TASK-234, TASK-252 y TASK-429.
- **Evidencia:** Code.gs 3525-3595, 6718-6770, 7694-7749, 7986-8082, 6900-7116, 13814-13833, 14109-14165; teacher.js 664-682/2528-2548; student.js 884-955; suite regression 412 líneas.
- **Pruebas:** inspección manual/estática y verificación Git/blob. No ejecutados Apps Script, Sheets productivas, navegador, mediciones de latencia, carga, CacheService real, cuotas, Node ni E2E.
- **Siguiente tarea:** TAREA-F7-IMP-21, auditoría operativa y trazabilidad de la planificación.

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-20 (P2 · Rendimiento)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Optimización técnica y funcional)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `js/teacher.js`
  - `js/student.js`
- **Dependencias Expuestas:** `getClassSchedules`, `getStudentSchedule`, `getClassroomResources`
- **Descripción del Alcance:**
  Optimizar los algoritmos de lectura de horarios, agregando filtrado en el origen por año lectivo y docente, e implementando estrategias de almacenamiento en caché invalidables ante escrituras para reducir latencias en Google Apps Script.

