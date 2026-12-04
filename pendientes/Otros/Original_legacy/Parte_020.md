  Las importaciones interrumpidas no pueden reanudarse de forma segura. Si un archivo de 500 filas falla después de procesar 249 por timeout de Apps Script o desconexión, volver a importarlo procesa todo el archivo desde el inicio, duplicando los registros que ya se guardaron o corrompiendo correlativos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Identificación única de lote y clave idempotente por fila:*
     - Cada importación debe poseer un `ejecucionId` único y permanente (`MIG-timestamp-hash`).
     - El identificador debe mantenerse a lo largo de todos los reintentos.
     - Asignar a cada fila una clave de idempotencia (`idempotencyKey` = hash de datos de la fila + `ejecucionId`).
     - Cuando exista un identificador institucional, utilizarlo para reconocer el registro; la misma fila no debe crear dos registros aunque se reintente múltiples veces.
  2. *Puntos de control (Checkpoints) y procesamiento por bloques:*
     - Registrar el estado individual de cada fila en `DetalleRegistrosImportados`: `pendiente`, `procesando`, `completada`, `omitida`, `rechazada`, `error_recuperable`.
     - Guardar el último punto de control confirmado en `AuditoriaMigraciones` (`ultimoBloqueIndice`).
     - Procesar archivos en bloques controlados (ej. 50-100 filas) confirmando el resultado de cada bloque.
     - Interrupciones en un bloque no invalidan los bloques previos ya confirmados.
  3. *Reintentos progresivos y reanudación selectiva:*
     - Reconocer errores transitorios aplicando reintentos progresivos limitados; no reintentar indefinidamente errores de validación definitivos.
     - Implementar `resumeFailedImportBatch(payload)` para continuar desde las filas pendientes sin reprocesar las completadas.
     - Permitir descargar los registros fallidos con indicación precisa de fila y error para corregirlos y reintentarlos.
  4. *Protección y consistencia de identificadores institucionales:*
     - Coordinar la asignación de identificadores con el bloqueo atómico existente de `LockService` en `generateInstitutionalId`.
     - Una fila reintentada no debe recibir un nuevo ID cada vez que se ejecute.
     - Una reserva de ID no se considera completada hasta que el registro correspondiente sea confirmado en la hoja de destino.
- **Criterios de Aceptación:**
  - [ ] Una importación de 500 filas interrumpida tras procesar 249 puede reanudarse procesando únicamente las filas pendientes.
  - [ ] Las primeras 249 filas no se duplican bajo ninguna circunstancia.
  - [ ] Los identificadores institucionales asignados a registros ya creados permanecen inalterados.
  - [ ] Peticiones repetidas con el mismo identificador de lote o clave de idempotencia devuelven el resultado existente sin duplicar inserciones.
  - [ ] Errores de validación en filas aisladas no bloquean el procesamiento de las filas válidas del lote.
  - [ ] El estado mostrado en pantalla coincide exactamente con los registros confirmados en la base de datos.
- **Dependencias:** F41-Task03, `LockService` y `SecuenciasIDs`.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6594-6636; clave TASK-155; asignación única: Otros -->

---

<!-- ID: TASK-155 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-155] [P0] Motor de reversión selectiva de importaciones masivas (Rollback Seguro)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 3 (Integridad transaccional y reversión con detección de conflictos)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`revertDataImportBatch`, `validateImportRollbackFeasibility`, `previewImportRollbackImpact`)
  - Hojas de Cálculo: `AuditoriaMigraciones`, `DetalleRegistrosImportados`
- **Subcapacidades Relacionadas:** F41-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-10), E (E2E-41-11) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existe un registro de importaciones en `AuditoriaMigraciones`, pero no hay un mecanismo para revertir los cambios realizados por un lote. Una importación defectuosa puede corromper datos sin forma segura de recuperar el estado anterior. Eliminar a ciegas todas las filas es inaceptable si los registros adquirieron transacciones hijas o modificaciones legítimas posteriores.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Captura previa de instantáneas (Snapshots) por fila:*
     - Antes de modificar cualquier registro en `importDataWithColumnMapping`, registrar en `DetalleRegistrosImportados`: `ejecucionId`, `registroId`, `tipoOperacion` (`INSERT`/`UPDATE`), `valoresAnterioresJSON`, `valoresNuevosJSON`, `camposModificadosJSON`, `fechaHora`, `usuarioResponsable`.
     - Guardar la identidad del registro mediante su identificador institucional estable, no por número de fila.
     - Conservar detalle suficiente para reconstruir el estado anterior sin depender del archivo Excel/CSV original.
  2. *Motor de reversión selectiva:*
     - Desarrollar `revertDataImportBatch(payload)`: Identificar todos los registros afectados por el lote.
     - Distinguir registros creados (INSERT) de registros preexistentes actualizados (UPDATE).
     - Eliminar registros creados por la importación únicamente cuando sea seguro y carezcan de dependencias posteriores.
     - Restaurar los valores anteriores de registros actualizados sin sobreescribir campos no tocados por la importación.
  3. *Detección de dependencias y modificaciones posteriores:*
     - Comparar el estado actual de cada registro con el estado que dejó la importación.
     - Detectar cambios posteriores realizados por usuarios, procesos automáticos o importaciones subsecuentes.
     - Detectar registros vinculados a matrículas, calificaciones, pagos, comprobantes o firmas.
     - Si existe modificación posterior en un campo que se pretende restaurar, generar un conflicto para resolución asistida.
     - Si las modificaciones posteriores afectan campos diferentes, permitir reversión selectiva de los campos sin conflicto.
  4. *Previsualización obligatoria y control de autorización:*
     - Desarrollar `previewImportRollbackImpact(payload)` mostrando: Total de registros a revertir, Registros a restaurar, Registros creados a eliminar, Registros con dependencias bloqueantes, Campos en conflicto y resultado previsto.
     - Restringir la reversión a roles autorizados (`Administrador`, `Director`), exigiendo motivo formal y confirmación explícita auditada.
     - No eliminar el registro original de `AuditoriaMigraciones`; registrar la reversión como un nuevo evento vinculado conservando la trazabilidad completa.
- **Criterios de Aceptación:**
  - [ ] Revertir una importación que solo creó registros los elimina exactamente, siempre que no tengan relaciones hijas posteriores.
  - [ ] Revertir una actualización restaura los valores anteriores exactos preservados en el snapshot.
  - [ ] Modificaciones posteriores sobre los registros son detectadas impidiendo la sobreescritura silenciosa de cambios legítimos.
  - [ ] Si un registro creado tiene una matrícula, nota o pago posterior, se bloquea su eliminación automática y se reporta el conflicto.
  - [ ] Revertir una importación previa no deshace los cambios de una importación posterior sobre el mismo registro.
  - [ ] Repetir una reversión completada no altera nuevamente los datos de la base de datos.
  - [ ] Una importación sin snapshot suficiente no puede revertirse mediante operaciones destructivas improvisadas.
- **Dependencias:** F41-Task02, `AuditoriaMigraciones`.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8114-8142; clave TASK-198; asignación única: Otros -->

---

<!-- ID: TASK-259 | Fuentes: Pendientes.md -->
### [ ] [TASK-259] BACKLOG DE DESARROLLO ESTRUCTURADO Y CONVERGENCIA TÉCNICA INTEGRAL
**Proyecto:** Plataforma Integral de Gestión Educativa · Fase 29
**Área:** Migración de datos, interoperabilidad, integridad histórica, conciliación, transición operativa y retiro de sistemas anteriores.
**Estrategia de Ejecución:** Conservación y ampliación de capacidades funcionales existentes (`createSystemBackup`/`restoreSystemBackup` con protección de notas en `academic-service`, `validateImportPreview` y `importDataWithColumnMapping` en `accounting-service`, compatibilidad oficial SACE, lectura batch en `developer-service`). Corrección prioritaria de las brechas críticas de aislamiento criptográfico, correspondencia de identidades, saldos iniciales, rollback con delta post-corte, y activación segura de cuentas migradas.
**Organización:** 28 tareas organizadas en 6 bloques temáticos, ordenadas estrictamente por secuencia de ejecución y agrupadas por prioridad consolidada (P0: 14 tareas críticas, P1: 11 tareas de alta prioridad, P2: 3 tareas de media prioridad).

---

<!-- ID: TASK-497 | Fuentes: Pendientes.md -->
### [ ] [TASK-497] [P0] Aplicar control atómico y límites antiabuso al inicio de sesión
- **Prioridad:** P0 (Crítica).
- **Componentes Afectados:** backend/user-service/Code.gs; almacenamiento de intentos de autenticación; configuración institucional de seguridad.
- **Origen del Hallazgo:** AUD-NG-218 / TAREA-F4-P0-04.
- **Dependencias Principales:** loginUser, LockService, contador de fallos por cuenta, estado Bloqueada, ALLOWED_ACCOUNT_STATE_TRANSITIONS y AUD-NG-005.
- **Problema Detectado:** El contador de intentos se actualiza sin exclusión mutua; no existe límite temporal ni por origen confiable. Cinco intentos pueden bloquear de forma persistente una cuenta y las solicitudes concurrentes pueden sobrescribir incrementos.
- **Requisitos de Corrección:** Hacer atómico el read-modify-write del contador; definir ventanas, umbrales, espera progresiva y recuperación; limitar solicitudes por origen solo con metadatos confiables del servidor; impedir enumeración y bloqueo abusivo de cuentas; coordinar el cambio de estado con invalidación verificable.
- **Criterios de Aceptación:** Las pruebas concurrentes demuestran que no se pierden incrementos; el límite se aplica a intentos secuenciales y paralelos; la política temporal permite recuperación controlada; un atacante no puede bloquear indefinidamente cuentas ajenas sin controles adicionales; las respuestas mantienen un mensaje genérico; el estado de cuenta se propaga conforme a AUD-NG-005.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-515 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-01.md -->
### [ ] [TASK-515] Conectar el formulario real de planificación con el controlador de horarios
- **Hallazgo de origen:** AUD-NG-236 / H1.
- **Severidad:** Crítico.
- **Objetivo:** que el usuario autorizado pueda iniciar el flujo de creación/edición desde la interfaz publicada.
- **Acción ejecutable:** incorporar o corregir el formulario y los campos requeridos en teacher-dashboard.html, o reubicar el controlador al componente real; asegurar IDs/contratos consistentes y estados de error.
- **Archivos/módulos afectados:** teacher-dashboard.html; js/teacher.js.
- **Dependencias y riesgos:** API ACADEMIC, formularios dinámicos, permisos de edición y actualización de matriz.
- **Alcance:** conexión de interfaz; no ampliar capacidades de planificación visual fuera de F7-IMP-01.
- **Criterios de aceptación:** el formulario existe en el DOM cuando se registra el listener; todos los campos consultados existen; crear y editar producen solicitudes observables; errores se muestran sin falsos éxitos.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-516 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-01.md -->
### [ ] [TASK-516] Aplicar identidad/rol verificado al flujo de excepciones
- **Hallazgo de origen:** AUD-NG-236 / H2-H3; amplía AUD-NG-001.
- **Severidad:** Crítico.
- **Objetivo:** que las acciones privadas y las excepciones se autoricen con identidad validada en servidor.
- **Acción ejecutable:** corregir la propagación del token de sesión por el contrato API existente; derivar la capacidad de autorizar excepciones exclusivamente de _verifiedRole/claims verificados; rechazar roles enviados por el cliente como autoridad.
- **Archivos/módulos afectados:** js/api.js; backend/academic-service/Code.gs; js/teacher.js.
- **Dependencias y riesgos:** autenticación transversal, RBAC, delegaciones y dispatchers de microservicios.
- **Alcance:** integrar el flujo de horarios con la solución canónica de AUD-NG-001, sin crear un segundo mecanismo de sesión.
- **Criterios de aceptación:** createClassSchedule llega con token válido; token ausente/caducado se rechaza; usuario sin rol autorizado no registra excepciones; alterar authRole en el navegador no eleva privilegios.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-518 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-01.md -->
### [ ] [TASK-518] Corregir semántica y atomicidad de las excepciones de horario
- **Hallazgo de origen:** AUD-NG-236 / H4.
- **Severidad:** Crítico.
- **Objetivo:** permitir únicamente excepciones explícitas y legítimas sin omitir restricciones obligatorias ni dejar registros huérfanos.
- **Acción ejecutable:** evaluar primero todos los conflictos; clasificar bloqueos/advertencias/excepciones autorizables; vincular la excepción a la regla y al horario concreto; persistir excepción y horario mediante operación recuperable/atómica con rollback o compensación verificable.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js.
- **Dependencias y riesgos:** LockService, ExcepcionesHorarios, HorariosClase, bitácora y reintentos/idempotencia.
- **Alcance:** escritura y autorización de excepción en creación/edición; no permitir excepciones a reglas institucionales no dispensables.
- **Criterios de aceptación:** ninguna excepción salta validaciones obligatorias; justificación/actor/regla quedan registrados; fallo de escritura no deja excepción huérfana; repetición de solicitud no duplica registros.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-520 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-02.md -->
### [ ] [TASK-520] Integrar la matriz visual en el dashboard real
- **Hallazgo de origen:** AUD-NG-237 / H1-H2.
- **Severidad:** Crítico.
- **Objetivo:** ofrecer una matriz visible y operable desde el dashboard publicado.
- **Acción ejecutable:** incorporar contenedor, controles y tabla; conectar carga, renderizado, filtros, detalle y acciones; implementar seis perspectivas (institucional, docente, sección, asignatura, aula y recurso), estado vacío, responsive e impresión/exportación.
- **Archivos/módulos afectados:** teacher-dashboard.html; js/teacher.js.
- **Dependencias y riesgos:** navegación del dashboard, permisos, API ACADEMIC, responsive y accesibilidad.
- **Alcance:** vista de planificación F7-IMP-02; no sustituye el motor de conflictos F7-IMP-01.
- **Criterios de aceptación:** los IDs usados por el controlador existen; la matriz se monta y consulta datos; seis perspectivas funcionan; filtros y selección de detalle son utilizables; acciones dependen del rol; funciona en escritorio/tablet/móvil.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-526 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-03.md -->
### [ ] [TASK-526] Integrar modal y rutas privadas de resolución asistida
- **Hallazgo de origen:** AUD-NG-238 / H1.
- **Severidad:** Crítico.
- **Objetivo:** hacer accesible la herramienta desde el dashboard publicado.
