- **Archivos/módulos:** `js/teacher.js`, `previewSchoolDocument`, editor CUV y generación PDF backend.
- **Dependencias/riesgos:** diseñador universal de documentos/plantillas; riesgo de regresión y diferencias entre motores de impresión.
- **Alcance:** renderizado y fidelidad de campos en los formatos indicados, preservando plantillas vigentes.
- **Criterios de aceptación:** posiciones dentro de tolerancia definida en Carta, Oficio y A4; sin recortes/desbordamientos; regresión visual con varias plantillas, escalas y navegadores.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; se observó desplazamiento A4 vs Carta y E2E-41-07 fue aprobada con observaciones.

---

<!-- ID: TAREA-07 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-07] Ampliación de criterios existentes derivada de TAREA-07 (2026-11-05)
No se crea un AUD-NG nuevo. Las brechas se asignan a tareas ya existentes:

- AUD-NG-146: exigir SHA-256 real y comparación estricta (rechazar checksum vacío o distinto); verifyBackupIntegrity debe ejecutarse dentro de restoreSystemBackup antes de cualquier escritura. Validar esquema, alcance y relaciones; corregir el contrato UI/backend de confirmación; exigir copia previa del estado vivo, token contextual de un solo uso, registro de resultado, programación real y retención de backups.
- TASK-151: incluir inventario y copia recuperable de archivos binarios, manifiesto, hashes SHA-256 por archivo y por respaldo, versiones, relaciones con expedientes y controles de acceso/retención.
- TASK-152: restaurar datos y binarios, verificar hashes antes/después, evitar sobrescribir archivos/registros posteriores sin autorización y validar referencias/permisos tras recuperar.
- TASK-087/TASK-251: dry-run con diferencias por registro/ID/dependencia y restauración granular por hoja/entidad; crear respaldo del estado actual antes de restaurar y abortar si falla.
- TASK-079: medir RPO/RTO reales desde la última copia íntegra hasta la validación post-restauración.
- TASK-149/TASK-150: aplicar retención real a documentos/expedientes, legal hold y disposición con doble autorización; no incrementar contadores como sustituto de archivar.
- TASK-064: cuotas y crecimiento por identidad/servicio, umbrales y alertas preventivas.
- TASK-345: conciliación periódica de archivos físicos, registros y referencias Drive.
- Documentar la ubicación institucional de backups (incluida evaluación de Shared Drives), propietario, ACL, retención, restauración y continuidad; no depender silenciosamente de la raíz de la cuenta ejecutora.

Hallazgo nuevo: ninguno. Las brechas de TAREA-07 se vinculan a tareas preexistentes.

### [AUD-NG-164] Completar catálogo curricular maestro y relaciones de asignaturas/planes/ofertas
- Severidad: Alto (P1).
- Alcance: consolidar áreas y departamentos; definir asignaturas con ID/código único, área, departamento, programa, grado, idioma, carga horaria, créditos, prerrequisitos y obligatoriedad; versionar planes y validar ofertas; conservar historia y propagar cambios a formularios/reportes.
- Criterios: fuente única sincronizada cliente/backend; departamentos sin catálogos paralelos; referencias válidas; soporte de modelos hondureños/bilingües; desactivación sin pérdida histórica; pruebas de integridad y múltiples grados.
- Relacionadas: TASK-005, AUD-NG-011, AUD-NG-018, AUD-NG-093, AUD-NG-108, AUD-NG-111, AUD-NG-113, AUD-NG-115, AUD-NG-117 y TASK-153.
- Estado: [ ] Pendiente
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección G)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `js/teacher.js`
- **Dependencias Expuestas:** Google Drive, Google Sheets, respaldos, inventario de cuentas y políticas institucionales.
- **Descripción del Alcance:**
  1. Inventariar el almacenamiento utilizado por departamento, tipo de archivo y propietario.
  2. Identificar las cuotas reales y las limitaciones aplicables a las cuentas y servicios utilizados.
  3. Supervisar el crecimiento de los archivos y detectar incrementos anormales.
  4. Definir políticas de conservación para expedientes, calificaciones, documentos fiscales, contratos, entregas y archivos temporales.
  5. Impedir la eliminación automática de documentos que deban conservarse.
  6. Diferenciar copias de respaldo, archivos históricos y documentos operativos.
  7. Verificar la integridad de los respaldos (`generateBackupJSON`) y su correspondencia con los registros de origen mediante sumas de comprobación SHA-256.
  8. Permitir restauraciones controladas y granulares cuando resulte técnicamente viable.
  9. Evitar que una restauración sobrescriba información posterior sin advertencia y autorización.
  10. Registrar qué se restauró, desde qué respaldo y con qué resultado.
  11. Detectar referencias a archivos inexistentes y respaldos incompletos.
  12. Evaluar el uso de unidades compartidas institucionales cuando estén disponibles y sean adecuadas.
  13. Definir alertas y procedimientos de actuación cuando el espacio disponible se aproxime a los límites.
  14. Medir el tiempo necesario para recuperar servicios y datos prioritarios.
- **Criterios de Aceptación:**
  - Un respaldo permite identificar los datos y recursos que contiene.
  - Las alteraciones del respaldo se detectan mediante mecanismos de integridad adecuados.
  - La restauración se prueba en un entorno seguro y no modifica inadvertidamente los datos de producción.
  - Las referencias a documentos restaurados son consistentes.
  - Las políticas de conservación impiden eliminar automáticamente datos protegidos.
  - Las alertas identifican el recurso afectado y permiten actuar antes de que se interrumpan operaciones esenciales.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P1-01 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P1-01] Implementar el motor transversal de delegaciones de seguridad y permisos temporales
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P1-01)
- **Severidad/Clasificación:** Alto · Seguridad · Gobierno Institucional
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `js/ui-common.js`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P1-02 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P1-02] Implementar el motor automático de retención, archivo y anonimización de datos
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P1-02)
- **Severidad/Clasificación:** Alto · Privacidad · Protección de datos
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-006 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-006] Implementar la gestión documental de aspirantes antes de la matrícula
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P1-02) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.3, Brecha P1-02)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs` (l. 4838-4930), `js/student.js`, `js/secretary.js`
- **Dependencias Expuestas:** Hoja `DocumentosEstudiante`, `DriveApp`, `getSecureDocumentStream`
- **Descripción del Alcance:**
  1. Modificar `uploadStudentDocument` y `getStudentDocuments` para aceptar tanto `expedienteId` de estudiante activo como `solicitudId` de aspirante pre-matriculado.
  2. Mantener la asociación del documento con la `solicitudId` durante todo el ciclo de admisión y migrarla al `expedienteId` durante la conversión.
  3. Administrar catálogo de requisitos documentales por año lectivo y grado (Partida de nacimiento, certificados anteriores, fotos, ficha médica, solvencia).
  4. Definir obligatoriedad, fecha límite, formatos permitidos (PDF, JPG, PNG) y límite de tamaño por archivo (máximo 10 MB).
  5. Controlar estados del documento: `Pendiente`, `Recibido`, `En_Revision`, `Aceptado`, `Rechazado`, `Requiere_Sustitucion`.
  6. Permitir a Secretaría revisar archivos, calificar estado e ingresar observaciones públicas para la familia.
  7. Permitir sustituir documentos rechazados conservando el historial de versiones anteriores en Drive.
  8. Validar en el servidor los bytes del archivo y la extensión real del tipo MIME (no confiar en la cabecera del cliente).
  9. Impedir la aceptación de archivos corruptos o de tamaño 0 bytes.
  10. Garantizar que las interrupciones durante la carga no dejen registros huérfanos o inválidos en la base de datos.
  11. Proteger el acceso a los archivos mediante `getSecureDocumentStream` verificando pertenencia o rol administrativo.
  12. Transferir automáticamente los documentos aprobados al expediente final del estudiante cuando se complete la conversión a matrícula.
  13. Impedir descargas no autorizadas bloqueando URLs públicas de Drive sin proxy autenticado.
  14. Mostrar alertas visuales de documentos vencidos o rechazados en los paneles de la familia y de dirección.
- **Criterios de Aceptación:**
  - [ ] Un aspirante puede cargar un documento asociado a su `solicitudId` antes de estar matriculado.
  - [ ] El documento queda correctamente vinculado a la solicitud de origen.
  - [ ] Archivos con formatos no permitidos (.exe, .bat, etc.) o superiores a 10 MB son rechazados en el servidor.
  - [ ] Cargas interrumpidas o con error no aparecen como documentos válidos.
  - [ ] Un documento rechazado muestra el motivo e instruye la sustitución.
  - [ ] La sustitución de un archivo conserva la versión anterior en el historial de Drive.
  - [ ] Peticiones no autorizadas con IDs de archivo ajenos son denegadas con error 403.
  - [ ] Los requisitos pendientes se despliegan en el portal familiar y en la consola de admisiones.
  - [ ] La conversión a matrícula migra los documentos de la solicitud al nuevo expediente sin duplicar archivos en Drive.
  - [ ] La presencia de documentos obligatorios pendientes o rechazados bloquea la conversión ordinaria.
  - [ ] Las operaciones documentales quedan registradas en la bitácora de auditoría.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-014 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-014] Completar la trazabilidad de admisiones y las notificaciones de auditoría
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P1-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.15, Brecha P1-01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs` (l. 743, 795), `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Hojas `BitacoraEventos`, `BitacoraTraceability`, `HistorialCambiosEntidad`, `logStructuredEvent`
- **Descripción del Alcance:**
  1. Registrar todas las operaciones críticas de admisión en `logStructuredEvent`, `BitacoraTraceability` y `HistorialCambiosEntidad`.
  2. Persistir en la auditoría: ID de solicitud, tipo de acción, usuario o actor, fecha/hora exacta, IP/sesión, valores anteriores, valores nuevos, motivo y resultado.
  3. Registrar el diff sanitizado de cambios de estado, modificaciones de datos de aspirantes y sustituciones de documentos en `HistorialCambiosEntidad`.
  4. Proteger la bitácora frente a modificaciones o eliminaciones directas (registros inalterables y de solo lectura).
  5. Diferenciar eventos de negocio (`ADMISSION_CREATED`, `STATUS_CHANGED`, `CONVERTED_TO_STUDENT`) de logs de error o depuración técnica.
  6. Registrar de forma diferenciada las peticiones fallidas y las excepciones producidas durante el proceso de admisión.
  7. Registrar los accesos y descargas de documentos de menores para cumplimiento de leyes de privacidad.
  8. Sanitizar automáticamente contraseñas, tokens, DNI sensibles y secrets mediante `sanitizeValueForAudit` antes de guardar en la bitácora.
  9. Aplicar seudonimización o enmascaramiento de datos personales en los logs exportables.
  10. Habilitar la consulta paginada del historial de auditoría de un aspirante desde la consola de administración.
  11. Facilitar la reconstrucción cronológica completa de una conversión o de una operación que haya fallado parcialmente.
  12. Vincular los identificadores de trazabilidad (`correlationId`) entre el servicio académico, de usuarios y contable.
- **Criterios de Aceptación:**
  - [ ] Toda actualización de estado o conversión de admisión genera su registro de diff en `HistorialCambiosEntidad`.
  - [ ] Intentos de modificación no autorizados en la bitácora son bloqueados.
  - [ ] Los logs sanitizan contraseñas, tokens e información altamente confidencial.
  - [ ] Operaciones fallidas quedan marcadas con nivel `ERROR` o `WARN` con el detalle de la excepción.
  - [ ] Se puede reconstruir la línea de tiempo completa de una solicitud desde su recepción hasta la matrícula.
  - [ ] Descargas de documentos de menores quedan registradas con el usuario y la fecha.
  - [ ] El `correlationId` permite rastrear una transacción a través de los 5 microservicios backend.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-003 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-003] Establecer una batería automatizada de regresión para el ciclo de vida del estudiante
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 15 (P1 · Fiabilidad Funcional)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Fiabilidad y pruebas automatizadas)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - Suite de Pruebas / Script de verificación
- **Dependencias Expuestas:** `runConcurrencyAndConsistencySuite`, `validateApiContractsTestSuite`, `runCurricularAreaServiceTests`, `getStudentFile`, `mergeStudentFiles`
- **Descripción del Alcance:**
  Crear una suite automatizada e integral de pruebas de regresión que permita verificar periódicamente los flujos del ciclo de vida del estudiante y prevenir fallos ante futuros cambios en el código.

  Requisitos Funcionales:
  1. Crear pruebas repetibles para los flujos principales: creación de expediente, detección y fusión de duplicados, asociación/revocación de responsables, carga/sustitución/recuperación de documentos, matrícula inicial y renovación, cambios de sección y grado, traslado/retiro/reincorporación, promoción/repitencia/graduación, antecedentes históricos, integraciones, permisos y respaldos.
  2. Incluir casos positivos, entradas inválidas, operaciones concurrentes, fallos de servicios dependientes y reintentos.
  3. Verificar tanto los resultados visibles como los cambios persistidos en las hojas de cálculo y Drive.
  4. Comprobar que los roles no autorizados no puedan ejecutar acciones mediante llamadas directas al backend.
  5. Asegurar que las pruebas utilicen datos sintéticos y aislados sin afectar información de producción.
  6. Comprobar que los cambios de un año lectivo no modifiquen las calificaciones ni las matrículas de años anteriores.
  7. Generar un informe de ejecución que distinga claramente entre pruebas aprobadas, fallidas y no ejecutadas.
- **Criterios de Aceptación:**
  - CA-016: Cada flujo crítico dispone de pruebas reproducibles para su comportamiento esperado y sus casos de error.
  - CA-017: Las pruebas detectan la creación duplicada de matrículas ante reintentos concurrentes.
  - CA-018: Las pruebas detectan accesos no autorizados a expedientes y documentos.
  - CA-019: Las pruebas detectan alteraciones indebidas del historial académico.
  - CA-020: Los fallos de integración no se interpretan como operaciones exitosas.
  - CA-021: Las pruebas pueden ejecutarse sin modificar expedientes reales.
  - CA-022: Los resultados permiten identificar el caso fallido, la condición de entrada y el resultado observado.
- **Estado:** Pendiente

