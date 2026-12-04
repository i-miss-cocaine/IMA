<!-- Plan Maestro original; parte 036/071; offsets Unicode [575974,590593); contenido original contiguo. -->

- **Hallazgo:** el reintento podía reutilizar una matrícula preexistente no originada por la solicitud actual, sobrescribir grado/sección y asociar un movimiento IngresoNuevo ajeno a la conversión por coincidir únicamente expediente/año/tipo.
- **Corrección:** se incorporan validadores de reintento. La matrícula existente solo se reutiliza cuando usuario/año coinciden y la observación identifica exactamente la misma solicitud, además de coincidir grado y sección; múltiples coincidencias o matrícula de otro origen producen error cerrado. Los movimientos se buscan por expediente/año/tipo y marcador exacto de solicitud; se rechazan duplicados y cualquier vínculo a una matrícula distinta. Movimientos ordinarios/importados ya no se confunden con el movimiento de esta conversión.
- **Pruebas:** contrato persistente añadido para reuso de matrícula propia, rechazo de matrícula ajena, rechazo de cambio de grado/sección, ambigüedad, ignorar movimiento ajeno, reuso del movimiento propio y rechazo de vínculo/duplicado. Parseo de Code.gs y test PASS; ejecución dinámica aislada de los validadores PASS.
- **Límites:** suite Node completa y CI no ejecutados; no hay despliegue ni datos reales. La idempotencia cubre matrícula y movimiento de conversión; no representa una garantía transaccional global para integraciones externas o escrituras remotas que persistan y lancen.
- **Estado:** Pendiente.


### 10.109 TASK-153 / ACADEMIC — validar artefactos en reintento de admisión ya convertida (C1.451)

- **Hallazgo:** el retorno temprano para una solicitud en estado `Convertida` verificaba el ownership del expediente, pero informaba éxito sin comprobar que el expediente siguiera siendo único ni que existieran la cuenta estudiantil, matrícula y movimiento de ingreso propios de esa solicitud.
- **Corrección:** el retorno ya convertido ahora exige un único expediente con PersonaID, una cuenta activa única de estudiante para esa persona, una matrícula única del usuario/año con marcador exacto de solicitud y grado coincidente, y el movimiento exacto de ingreso vinculado a esa matrícula y con grado/sección coincidentes. Devuelve los identificadores verificados. Los artefactos faltantes o inconsistentes fallan cerradamente; no se reparan ni eliminan datos automáticamente.
- **Pruebas locales ejecutadas:** sintaxis de Code.gs y del contrato PASS. Ejecución dinámica aislada del retorno completo PASS para conversión íntegra; fallos esperados PASS para matrícula ausente, movimiento ausente, movimiento vinculado a otra matrícula, sección discordante y expediente duplicado.
- **Límites:** suite Node completa y CI no ejecutados en esta iteración. Sin despliegue ni datos reales. La conciliación verifica expediente/cuenta/matrícula/movimiento; no certifica cargos financieros, documentos ni vínculos familiares porque sus esquemas actuales no permiten atribuirlos inequívocamente a esta conversión. No se realiza reparación automática.
- **Estado:** Pendiente.


### 10.110 TASK-153 / ACADEMIC — atribución e idempotencia del cargo de admisión (C1.452)

- **Hallazgo:** `registerStudentEnrollment` evitaba cargos duplicados por usuario/concepto, sin distinguir año, matrícula ni solicitud. La conversión podía omitir el cargo por coincidencia con un cargo ordinario ajeno. La hoja `CargosEstudiante` no guardaba referencia de origen.
- **Corrección:** los cargos generados por conversión ahora guardan `ReferenciaOrigen` en la décima columna con referencia exacta `ADMISION|<solicitudId>|<matriculaId>`. La creación/reutilización verifica referencia única, usuario, concepto por año e importes consistentes. Un cargo activo sin referencia o de otro origen produce conflicto; referencias duplicadas producen ambigüedad. Un cargo legado anulado no bloquea una nueva creación. El retorno de admisión ya convertida exige el cargo exacto y devuelve su CargoID.
- **Frontera de confianza:** la acción pública `registerStudentEnrollment` elimina `_chargeReference` y `_rollbackActions` del payload y delega a `registerStudentEnrollmentInternal_` (función privada por sufijo); solo la conversión construye la referencia interna. El cargo creado se incorpora al journal LIFO para compensación. Los cargos ordinarios conservan filas de nueve columnas; solo el flujo de admisión migra el encabezado a `ReferenciaOrigen`.
- **Pruebas locales:** sintaxis Code.gs/test PASS. Harness aislado PASS para creación de cargo marcado, reintento sin duplicar, rollback del cargo, compatibilidad de cargo ordinario de nueve columnas, exclusión de legado anulado, rechazo de cargo activo sin marca, importe cambiado, importe incompleto, referencia duplicada/propietario distinto y filtrado de metadatos internos en la acción pública. Conciliación completa aislada PASS con expediente/cuenta/matrícula/cargo/movimiento.
- **Compatibilidad histórica:** los cargos anteriores no tienen referencia de origen. No se les asigna retrospectivamente una solicitud por coincidencia de concepto o importe. Los reintentos de conversiones históricas con cargo no marcado quedan en conflicto/incompletos y requieren conciliación manual sustentada antes de cualquier backfill.
- **Límites:** suite Node completa y CI no ejecutados. Sin despliegue ni datos reales. No se afirma atomicidad ACID de Google Sheets ni conciliación automática de registros históricos.
- **Estado:** Pendiente.


### 10.111 TASK-153 / ACADEMIC — evaluar trazabilidad de cargos históricos de admisión (C1.453)

- **Alcance:** determinar si los registros de auditoría/eventos existentes permiten asociar cargos históricos de matrícula con una solicitud de admisión de forma inequívoca, antes de considerar un backfill.
- **Evidencia de código:** `LogsSistema` conserva ID, timestamp, servicio, función, severidad, código, mensaje, payload y rol. El evento `ADMISSION_CONVERTED` registra solicitudId, expedienteId, matriculaRealId, año, grado y departamento; no registra CargoID, importes, fila de cargo ni ReferenciaOrigen. `registerStudentEnrollmentInternal_` no emite un evento propio al insertar `CargosEstudiante`.
- **Conclusión:** los eventos disponibles no proporcionan una relación verificable entre una matrícula de admisión y una fila histórica de cargo. Usuario, concepto, periodo, importe o proximidad temporal no demuestran procedencia. No ejecutar backfill ni modificar cargos históricos por coincidencias heurísticas.
- **Criterio de conciliación futura:** solo considerar registros respaldados por una fuente contable original que identifique inequívocamente el CargoID y la solicitud/matrícula, con trazabilidad preservada; si esa evidencia no existe, mantener el cargo sin atribución.
- **Hallazgo para la siguiente iteración:** la inspección estática de `convertAdmissionToStudent` detectó que se interpola `matriculaRealId` en `_chargeReference` antes de inicializar la constante con el resultado de `registerStudentEnrollmentInternal_`. La lectura cae en la zona temporal muerta y puede lanzar `ReferenceError`, impidiendo la conversión. Además, el retorno idempotente omite `cargoId` aunque el validador ya lo devuelve. Corregir y cubrir el flujo completo antes de continuar el alcance de admisiones.
- **Estado:** Pendiente.


### 10.112 TASK-153 / ACADEMIC — corregir referencia de cargo en conversión y propagar CargoID (C1.454)

- **Defecto corregido:** `convertAdmissionToStudent` construía `_chargeReference` usando `matriculaRealId` antes de inicializarlo, provocando acceso TDZ.
- **Implementación:** el flujo ahora entrega un prefijo interno `ADMISION|<solicitudId>|`; `registerStudentEnrollmentInternal_` deriva la referencia completa después de resolver `matriculaId`, antes de insertar/reutilizar el cargo. Devuelve `cargoId` tanto al crear como al reutilizar una referencia exacta.
- **Contrato:** `registerStudentEnrollment` elimina también `_chargeReferencePrefix` del payload público. La conversión exige `matriculaId` y `cargoId`, devuelve ambos en conversión nueva y en el retorno idempotente. El evento `ADMISSION_CONVERTED` incluye `cargoId` para trazabilidad de futuras conversiones.
- **Regresión añadida:** el contrato ACADEMIC amplía el escenario con fallo inyectado y rollback para repetir luego la conversión con éxito; verifica CargoID devuelto, referencia `ADMISION|solicitud|matrícula`, reintento de cargo con CargoID estable y filtrado del prefijo interno en la API pública.
- **Verificación:** revisión estática de cambios y contratos por lectura del diff PASS. Ejecución local Node/sintaxis: NOT RUN (no hay checkout local; el intento de clonar falló por resolución DNS de github.com). El estado de checks de GitHub no expone ejecuciones ni status para el HEAD consultado; no se declara PASS de CI ni de las pruebas dinámicas.
- **Estado:** Pendiente.

### 10.113 TASK-153 / ACADEMIC — cierre de verificación local de conversión y contención concurrente (C1.455)

- **Defecto adicional detectado por la regresión:** `registerStudentEnrollmentInternal_` tenía una autorreferencia TDZ en la rama ordinaria (`String(chargeReference || "")`) cuando no se proporcionaba prefijo de admisión. La ruta ordinaria ahora usa el parámetro privado `_chargeReference`; las matrículas ordinarias ya no dependen de una variable aún no inicializada.
- **Prueba de concurrencia local:** se añadió un contrato de contención del `ScriptLock`: verifica que la persistencia solo se consulta después de adquirir el lock, que el lock se libera en `finally` cuando falla una lectura y que una solicitud concurrente que no consigue el lock termina antes de leer o mutar hojas. No se simula ni se afirma concurrencia real de Google Sheets en producción.
- **Ejecución local aislada:** GitHub Actions run `42889702855` — SUCCESS. Ejecutó en checkout Node 24: `department-scope-contract.test.js`, `departmental-resource-access.test.js`, `academic-student-expediente-ownership.test.js` (incluye conversión/rollback/cargo y lock contention), `academic-admission-ownership.test.js`, `accounting-departmental-resource-access.test.js`, `resource-ownership-abac.test.js`, `student-payment-voucher-client.test.js` y `node --check` para User, Academic, Accounting y `js/student.js`. Todos los pasos terminaron PASS.
- **Corrección de prueba:** la primera ejecución del contrato ampliado falló por un escape de salto de línea en el fixture nuevo; se corrigió y la ejecución posterior completa terminó SUCCESS. No se oculta el intento fallido ni se considera defecto del código de producción.
- **Límites:** no hubo despliegue, llamadas a servicios vivos ni acceso a hojas/datos reales. Las pruebas beta que requieran servicios desplegados siguen reservadas a la versión beta.
- **Estado:** Pendiente.
- **Commits de esta continuación:** `3bb1d3b7dfc9c4d0259d6a124f353d46b0f38a13` (fix de referencia ordinaria), `91c17ba2bddc7cf4e9d35316b877ae7034898907` (contrato de contención de lock) y `ad44dde863065b2a2dc54580ee5a393f43d4570e` (corrección del fixture).

### 10.114 TASK-153 / ACADEMIC — proteger entrevistas de admisión y serializar agenda (C1.456)

- **Hallazgo en `recordInterviewOutcome`:** consultaba y materializaba la fila completa de entrevista antes de verificar identidad, ámbito y propiedad de la solicitud. Ahora autentica/valida el ámbito primero; bajo `ScriptLock` resuelve únicamente `EntrevistaID`/`SolicitudID`, verifica `SOLICITUD_ADMISION` en ResourceOwnership y solo después lee los detalles. El evaluador asignado o un rol manager autorizado puede registrar el resultado; la actualización queda dentro de la sección crítica.
- **Hallazgo en `scheduleAdmissionInterview`:** el control de solapamiento y `appendRow` no estaban serializados, permitiendo que dos solicitudes concurrentes superaran la comprobación y reservaran el mismo intervalo. Ambos pasos ahora se ejecutan bajo `ScriptLock`, con liberación en `finally`; una solicitud contenciosa falla cerradamente antes de leer o escribir la agenda.
- **Contrato local añadido:** `academic-admission-ownership.test.js` cubre solapamiento rechazado, intervalos adyacentes permitidos, contención del lock sin lecturas/escrituras, identidad antes de resolver el ID, ownership antes de leer detalles, denegación sin mutaciones y actualización autorizada de estado/observaciones.
- **Ejecución local aislada:** GitHub Actions run `42890756763` — SUCCESS, Node 24. Los contratos de alcance departamental, ACADEMIC expediente/admisión/entrevistas, ACCOUNTING y ResourceOwnership ABAC pasaron; también pasaron los contratos de cliente voucher y `node --check` de User/Academic/Accounting Code.gs y `js/student.js`.
- **Límites:** prueba de concurrencia mediante lock simulado y fixtures locales; no se afirma prueba de simultaneidad contra Google Sheets real. No hubo despliegue, servicio vivo ni datos institucionales reales.
- **Estado:** Pendiente.
- **Commits:** `eb0bc0f6d8dc44d07d9ba79778194fd3cf223ad2` (código), `0901d2b0e4d129123461a6219cdbb138cbc9e7a2` (contratos), `dc993865cbb07266e138d4702bd1c9c638c379e4` (contención del lock en test).

### 10.115 TASK-153 / ACADEMIC — serializar evaluaciones de admisión y fijar identidad de auditoría (C1.457)

- **Hallazgo:** `saveAdmissionEvaluation` generaba el ID con `skipLock: true` y ejecutaba `appendRow` sin una sección crítica. Solicitudes simultáneas podían competir por el recurso de ID/append. Además, el evento de auditoría tomaba el rol de `payload.authRole`, un valor controlable por el cliente.
- **Corrección:** la función ahora adquiere `ScriptLock` antes de obtener la hoja, generar el ID y anexar la evaluación; libera el lock en `finally` incluso ante fallos. El identificador del evaluador y el rol registrado en `EVALUATION_SAVED` proceden de `ctx.actor` verificado, no del payload.
- **Contrato local:** prueba de escritura con lock adquirido, ID y evaluador derivados del contexto verificado, rol de auditoría inmune a `authRole` falsificado, liberación del lock y rechazo contencioso sin lecturas ni append.
- **Ejecución local aislada:** GitHub Actions run `42891200883` — SUCCESS, Node 24. Contratos de alcance departamental, ACADEMIC expediente/admisión/entrevistas/evaluaciones, ACCOUNTING, ResourceOwnership ABAC y voucher client PASS; sintaxis Node de User/Academic/Accounting Code.gs y `js/student.js` PASS.
- **Límites:** lock y persistencia probados con fixtures locales; no se afirma concurrencia real de Google Sheets ni se ejecutó despliegue/datos reales.
- **Estado:** Pendiente.
- **Commits:** `f198730c1d8a37cc35a44a30c531b26ca6a5caaf` (código) y `9b0a53bfec2f984ce665c5ea9d0d282b7f207700` (contrato).

### 10.116 TASK-153 / ACADEMIC — endurecer la resolución de duplicados de admisión (C1.458)

