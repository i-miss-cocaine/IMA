- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de aislamiento y autorización servidor.
- **Origen del Hallazgo:** AUD-NG-193 en Auditoria.txt (T-UX-12; permisos efectivos y confidencialidad del panel de RR. HH.).
- **Severidad/Clasificación:** Alto / P1 (exposición de información laboral entre usuarios autenticados).
- **Archivos Involucrados:** `backend/accounting-service/Code.gs` y pruebas de regresión del servicio de Contabilidad/RR. HH.
- **Dependencias Expuestas:** `ROLE_PERMISSIONS.Empleado`, `validateRolePermission`, `validateContextualAccess`, `_verifiedUserId`, `getEmployeeRecords`, `getLeaveVacationRequests`, `getVacationRequests`, `ExpedientesLaborales` y `SolicitudesVacaciones`.
- **Descripción del Alcance:**
  1. Aplicar aislamiento ABAC en servidor para las consultas de autoservicio laboral. Actualmente el rol `Empleado` tiene permiso para `getEmployeeRecords` y `getLeaveVacationRequests`, pero `validateContextualAccess` solo aplica aislamiento contextual específico a Estudiante/Alumno.
  2. En `getEmployeeRecords`, vincular la consulta del empleado autenticado con `_verifiedUserId` y resolver su propio expediente en servidor. No permitir que el cliente obtenga todos los expedientes omitiendo filtros ni que consulte otro `userId` o `expedienteId`.
  3. En `getVacationRequests` (invocado por `getLeaveVacationRequests`), limitar al empleado autenticado a sus propias solicitudes. No confiar en `expedienteId` aportado por el cliente como prueba de titularidad.
  4. Mantener la consulta global únicamente para los roles administrativos autorizados (por ejemplo, RecursosHumanos) y validar explícitamente la capacidad requerida antes de devolver información de terceros.
  5. Revisar los campos de salida para no exponer observaciones, motivos u otros datos laborales ajenos a quien consulta; devolver únicamente los datos necesarios para cada vista.
  6. Registrar y rechazar intentos de manipular IDs de otros empleados sin revelar si el expediente o solicitud existe.
- **Criterios de Aceptación:**
  - Un empleado autenticado sin filtros solo obtiene su expediente y sus propias solicitudes; nunca recibe la colección completa.
  - Cambiar `userId`, `expedienteId` o identificadores de solicitud en el payload no permite leer datos de otro empleado.
  - Recursos Humanos conserva el acceso global que corresponda a su función y los demás roles solo acceden mediante permisos explícitos.
  - Las comprobaciones se realizan en el backend con identidad verificada; ocultar controles en el frontend no cuenta como autorización.
  - Pruebas de regresión cubren empleado A consultando empleado B, filtros ausentes, IDs manipulados, usuario sin expediente, rol RR. HH. autorizado y rol no autorizado.
  - Las pruebas no utilizan ni exponen datos personales productivos.
- **Relaciones y límites:** T-UX-12 exige que los servicios respeten los permisos efectivos. TASK-489 corrige el contrato de presentación de solicitudes; TASK-490 corrige la autorización y el aislamiento de datos. No ampliar permisos de RR. HH. ni duplicar las tareas generales de RBAC ya registradas.
- **Estado histórico anterior:** Completada en código/CI; beta pendiente.
- **Estado:** Pendiente.

- **Cierre técnico C1.740 (2026-11-15):** identidad SELF derivada del token verificado en getEmployeeRecords/getVacationRequests; IDs ajenos rechazados con RESOURCE_NOT_FOUND; intentos auditados sin registrar el ID objetivo; observaciones internas ocultas en autoservicio; HR departamental/institucional y roles administrativos probados. Contrato de ownership y acceso departamental PASS; Department Scope 43674129348, Identity Mapping 43674075666 y Department Reference Consumers 43674075654 SUCCESS. BETA-FUNC-096 pendiente de despliegue/runtime.

---

<!-- ID: TASK-506 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F4-P1-07.md ; Pendientes.md -->
### [ ] [TASK-506] Garantizar integridad referencial y atomicidad en departamentos, cargos y adscripciones institucionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-226, sección 3 de este informe. CREATE_DEPT/CREATE_CARGO aceptan identificadores y referencias sin validación suficiente; ASSIGN_USER no valida el estado ni las referencias completas y cierra la adscripción anterior antes de garantizar la nueva; la operación no es atómica bajo fallos o concurrencia; las consultas carecen de paginación y filtro de ámbito; la interfaz no utiliza los catálogos.
- **Severidad:** Alto.
- **Objetivo:** mantener catálogos institucionales consistentes y adscripciones laborales válidas, evitando filas huérfanas, duplicados, pérdida parcial de la adscripción vigente y divergencias entre los modelos administrativo y académico.
- **Acción ejecutable:**
  1. Formalizar los contratos y relaciones de CatalogoDepartamentos, CatalogoCargos e HistorialAdscripciones, incluidos estado, jerarquía, departamento asociado, jefatura, fechas de vigencia y referencias de usuario.
  2. Validar en servidor la unicidad de deptId/cargoId, la existencia y estado de departamentos/cargos, la existencia y estado de jefaturas y usuarios, y la compatibilidad de cada cargo con su departamento. Rechazar referencias inexistentes o inactivas.
  3. Revisar el modelo de departamentos académicos: documentar si DepartamentosAcademicos es una entidad independiente o si debe vincularse con CatalogoDepartamentos; establecer una relación explícita y validable sin fusionar ambos catálogos por suposición.
  4. Rediseñar ASSIGN_USER como operación transaccional lógica: validar todos los datos, reservar/generar el identificador y preparar la nueva adscripción antes de cerrar la anterior; ejecutar el cambio bajo bloqueo que cubra la operación completa; si la escritura falla, conservar o restaurar la adscripción previa y dejar evidencia recuperable.
  5. Impedir más de una adscripción activa incompatible por usuario según las reglas institucionales, incluyendo protección frente a solicitudes concurrentes y reintentos idempotentes.
  6. Completar los tipos de operación de gestión que realmente requiera el modelo (consulta, actualización, desactivación y reasignación), documentando sus transiciones y evitando que un endpoint acepte acciones no implementadas.
  7. Incorporar paginación estable, límites máximos y filtros por departamento/ámbito a getUserInstitutionalAffiliations; aplicar autorización contextual para impedir consultas fuera del ámbito permitido.
  8. Conectar la UI de RRHH con los catálogos y operaciones institucionales; reemplazar texto libre por selectores validados donde corresponda y presentar errores, historial y estado de la adscripción.
  9. Añadir pruebas para integridad referencial, identificadores duplicados, usuario/jefatura inactivos, cargo-departamento incompatible, fallos en cada etapa de reasignación, rollback/recuperación, reintentos, concurrencia, paginación, autorización y UI.
- **Archivos/módulos afectados:** backend/user-service/Code.gs (manageDepartmentPositions, generateInstitutionalId, getUserInstitutionalAffiliations); backend/academic-service/Code.gs (assignDepartmentHead y consultas relacionadas); dashboard-recursos-humanos.html; tests/regression/academic-grading-suite.js y pruebas específicas de USER/ACADEMIC/UI; contratos y documentación de CatalogoDepartamentos, CatalogoCargos, DepartamentosAcademicos e HistorialAdscripciones.
- **Dependencias y riesgos:** TASK-171 (ciclos y referencias jerárquicas), TASK-365 (organigrama visual), TASK-006/AUD-NG-017 (offboarding), AUD-NG-018/TASK-005 (asignaciones docentes a áreas académicas), AUD-NG-221/TASK-501 y AUD-NG-222/TASK-502 (permisos y autorización contextual), AUD-NG-145/AUD-NG-224 (bitácoras/versionado). AUD-NG-161/TASK-118 puede aportar controles de generación de identificadores, sin trasladar aquí su alcance de UserId. Riesgos: migración de registros huérfanos, reglas de unicidad no acordes con suplencias o adscripciones históricas, bloqueos concurrentes, rollback incompleto y confusión entre departamento laboral y académico.
- **Alcance:** CRUD/validación de catálogos administrativos, jefaturas, cargos y adscripciones laborales; consistencia de la reasignación y consulta histórica; relación explícita con el modelo académico cuando proceda. No incluye la asignación de docentes a áreas curriculares (TASK-005/AUD-NG-018), la visualización del organigrama (TASK-365), prevención de ciclos jerárquicos ya cubierta por TASK-171 ni procesos de baja/offboarding de TASK-006.
- **Criterios de aceptación:**
  1. No pueden crearse departamentos o cargos con IDs duplicados ni referencias inexistentes/inactivas.
  2. Las jefaturas y usuarios asignados existen, están activos y cumplen las reglas de ámbito.
  3. La relación entre departamentos administrativos y académicos está documentada y validada; no se mezclan modelos sin una decisión explícita.
  4. Una reasignación exitosa deja exactamente el estado activo permitido y conserva el historial; un fallo no cierra ni pierde la adscripción previa.
  5. Las operaciones concurrentes y los reintentos no producen adscripciones activas duplicadas ni resultados parciales; el mecanismo de bloqueo cubre el flujo completo.
  6. Las consultas de adscripciones están paginadas, limitadas y filtradas por ámbito con autorización contextual efectiva.
  7. La UI de RRHH utiliza catálogos institucionales y muestra resultados/errores reales, sin depender de texto libre para referencias controladas.
  8. Las pruebas automatizadas cubren integridad, fallos, recuperación, concurrencia, paginación, permisos y regresión de USER/ACADEMIC/UI.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Avance C1.905:** USER valida referencias/estados, serializa reasignaciones con compensación y agrega paginación/consulta de cargos; contrato Node agregado al workflow. Sintaxis V8 PASS; CI pendiente. UI RRHH, autorización contextual y relación intercatálogo siguen pendientes.
- **Evidencia de cierre:** pendiente. Registrar SHA de implementación, pruebas de integridad/atomicidad y concurrencia, validación de migración y evidencia de UI antes de cambiar el estado.
- **Origen del Hallazgo:** AUD-NG-226.
- **Severidad/Clasificación:** Alto (P1).
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; dashboard-recursos-humanos.html; tests/regression/academic-grading-suite.js.
- **Dependencias Expuestas:** CatalogoDepartamentos, CatalogoCargos, HistorialAdscripciones, DepartamentosAcademicos, Usuarios, manageDepartmentPositions, assignDepartmentHead, generateInstitutionalId.
- **Descripción del Alcance:** Cerrar validaciones referenciales, unicidad, consistencia intercatálogo y atomicidad de las operaciones de departamento, cargo y adscripción; conectar flujos a la consola HR con consultas paginadas y auditoría.
- **Criterios de Aceptación:** Se cumplen los criterios de AUD-NG-226; ningún fallo parcial cierra la asignación anterior; no se generan IDs duplicados ni referencias huérfanas; UI y pruebas verifican comportamiento real.
- **Estado:** Pendiente.

- **Avance C1.907:** dashboard HR permite actualizar departamentos/cargos y el panel de Dirección administra el crosswalk explícito many-to-many. Se auditan UPDATE_DEPT, DEACTIVATE_DEPT y ASSIGN_DEPARTMENT_HEAD; pruebas Node 24 cubren fallo al cerrar la fila anterior y al cancelar la candidata, conservando la adscripción previa. Los cinco contratos del alcance pasan; el único fallo del workflow es Phase22/configureSchoolDocumentTemplate preexistente. La autorización local no reemplaza AUD-NG-221/TASK-501 ni AUD-NG-222/TASK-502, aún pendientes. TASK-506 permanece En ejecución hasta integrar matriz/ABAC común, probar dispatcher/roles reales, estrés Apps Script y migración de huérfanos.

---


- **Avance C1.906:** USER aplica autorización contextual y operaciones CRUD/fin de adscripción con bloqueo, idempotencia, paginación y protección de dependencias. ACADEMIC valida assignDepartmentHead y mantiene DepartamentosAcademicos separado de CatalogoDepartamentos mediante VinculosDepartamentosInstitucionales many-to-many, activo y reversible. UI HR ya utiliza selectores, alta/baja de catálogos, asignación de jefatura y adscripción, y paginación de historial. Node 24: contratos de jerarquía, USER, ACADEMIC y UI PASS; suite global falla solo por Phase22/configureSchoolDocumentTemplate preexistente. Pendientes: edición visual de catálogos/crosswalk, dispatcher/roles reales, estrés concurrente y migración. TASK-506 sigue En ejecución.
<!-- ID: TASK-668 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK09.md -->
### [ ] [TASK-668] Resolver jerarquías y vigencia temporal de ámbitos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-314.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo:** validar que cada valor asignado exista, esté activo y sea coherente con sus entidades padre y con el período de vigencia.
- **Archivos/componentes:** backend/user-service/Code.gs; backend/academic-service/Code.gs; catálogos académicos e institucionales.
- **Dependencias:** TASK-661, TASK-662, TASK-663 y TASK-667.
- **Alcance:** enumerar tipos de ámbito permitidos; validar referencias a nivel, departamento, carrera, asignatura, grado, sección y período; comprobar relaciones padre-hijo; aplicar fechaInicio/fechaFin y estados; definir resolución de varias asignaciones y conflictos de roles sin usar el primer registro arbitrario.
- **Criterios de aceptación:** no se aceptan valores inexistentes/inactivos ni relaciones incompatibles; asignaciones futuras/vencidas no conceden acceso; el resultado para múltiples responsabilidades es determinista y auditable; no hay inferencia de ámbito por ausencia de datos.

---

<!-- ID: TASK-670 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK10.md -->
### [ ] [TASK-670] Completar el dashboard de coordinación académica como referencia funcional
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgos de origen:** AUD-NG-316, AUD-NG-317 y AUD-NG-319.
- **Severidad:** Alto.
- **Objetivo:** entregar un dashboard operativo con datos reales, filtros funcionales, módulos de supervisión y flujos de revisión conectados a servicios existentes.
- **Acción ejecutable:** implementar contrato de overview que reciba identidad/ámbito derivados del backend; calcular indicadores reales de docentes, cargas, vacantes, jornalizaciones, sílabos, eventos y pendientes; aplicar filtros de nivel/departamento/carrera/período; incorporar revisión, observaciones, solicitud de corrección, aprobación/rechazo e historial; añadir estados de error/vacío y navegación a documentación, horarios y reportes.
- **Archivos/módulos afectados:** dashboard-coordinacion.html; js/secretary.js; js/teacher.js solo si se justifica reutilización explícita; backend/academic-service/Code.gs; pruebas de regresión del módulo académico.
- **Dependencias y riesgos:** TASK-488, TASK-501, TASK-505, TASK-636, TASK-666, TASK-668, TASK-664 y TASK-665. Riesgo de exposición interdepartamental si el endpoint entrega registros globales o el cliente controla el ámbito.
- **Alcance:** no duplicar servicios de planificación, calendario, horarios o reportes existentes; reutilizar sus contratos, normalizar adaptadores y no introducir datos ficticios ni indicadores hardcodeados.
