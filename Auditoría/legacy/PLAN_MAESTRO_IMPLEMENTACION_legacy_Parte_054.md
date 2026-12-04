<!-- Plan Maestro original; parte 054/071; offsets Unicode [868344,883562); contenido original contiguo. -->

**Addendum C1.664 — historial de capacitación y desarrollo profesional ACCOUNTING (TASK-153)**
- getEmployeeTrainingHistory deriva identidad y rol de sesión firmada, exige relación única UserID↔ExpedienteID y valida ámbito/ResourceOwnership antes de exponer inscripciones, certificados, resultados, observaciones o planes.
- Consultas específicas ajenas responden RESOURCE_NOT_FOUND; empleado solo consulta su identidad firmada. IDs duplicados, expedientes/usuarios ambiguos y esquemas inválidos se excluyen o fallan cerrados. Lecturas no crean hojas y se conserva data.cursos/inscripciones/planesDesarrollo.
- El endpoint se incorpora a resourceScopeActions y a la excepción de autoservicio de empleados. El contrato ACCOUNTING departmental resource access pasó en CI run 43345686480; el workflow global falla posteriormente en User Role Membership contract (foreignLegacy nulo en línea 119), problema previo y ajeno al subalcance. Identity Mapping and Transport Security run 43345296984 SUCCESS.
- BETA-FUNC-042 Pendiente beta; no se desplegó Apps Script/Sheets ni se usaron datos reales.
- **Estado:** Pendiente.


**Addendum C1.665 — incidencias laborales y medidas disciplinarias ACCOUNTING (TASK-153)**
- getLaborIncidentsHistory exige sesión firmada y rol permitido; el endpoint pasa a resourceScopeActions y cada EmpleadoID debe resolver a un único expediente con ResourceOwnership autorizado.
- Incidencias y medidas se filtran por departamento/institución; consultas específicas ajenas usan RESOURCE_NOT_FOUND; IDs duplicados, mappings ambiguos y medidas ligadas a incidencias huérfanas/ambiguas se excluyen. Se valida el esquema y la lectura no crea hojas.
- Se conserva la forma data.incidencias/medidasDisciplinarias y los filtros de presentación. El contrato completo local aislado PASS. Department Scope Contract run 43346646478: contrato ACCOUNTING PASS; workflow global FAIL posterior en User Role Membership contract (línea 119, foreignLegacy nulo), pasos posteriores SKIPPED. Apps Script/Sheets real no desplegado.
- BETA-FUNC-043 Pendiente beta. TASK-153 / AUD-NG-386 continúa En ejecución. Siguiente callsite elegible: getWorkShiftsAndSubstitutionsHistory.


**Addendum C1.666 — historial de turnos, sustituciones y horas extras ACCOUNTING (TASK-153 / AUD-NG-386)**
- getWorkShiftsAndSubstitutionsHistory deriva identidad/rol de sesión firmada y limita el acceso a RecursosHumanos, Director, Administrador y Subdirector; el endpoint se integra a resourceScopeActions para exigir ámbito departamental/institucional verificado.
- Cada empleado se resuelve mediante relación única UserID↔ExpedienteID y assertEmployeeExpedienteScopeAccess_/ResourceOwnership. Para sustituciones se valida el acceso a ambos participantes. departamentoArea solo filtra resultados ya autorizados.
- Valida encabezados exactos; excluye IDs duplicados y mappings ambiguos; consulta específica fuera de ámbito RESOURCE_NOT_FOUND; hojas ausentes devuelven colecciones vacías sin crearlas. Preserva data.turnos/sustituciones/horasExtras y contadores.
- Contrato focalizado añadido; ejecución local/CI pendiente. Apps Script/Sheets real no desplegado; BETA-FUNC-044 Pendiente beta.
- **Estado:** Pendiente.


**Addendum C1.666-R1 — corrección del contrato de pruebas**
- CI Department Scope run 43349115076 confirmó PASS en cuatro contratos previos y detectó SyntaxError en accounting-departmental-resource-access.test.js: redeclaración de `creations` al añadir el escenario de hojas ausentes del historial de turnos. El fallo ocurrió al cargar el archivo de pruebas, antes de ejecutar assertions del nuevo endpoint.
- Se renombró el contador del escenario a `shiftCreations`; no cambia la lógica productiva. CI de confirmación pendiente.


**Addendum C1.666-R2 — comparación cross-realm del fixture**
- Department Scope run 43349284072 ejecutó satisfactoriamente los escenarios nuevos previos al caso de hojas ausentes; la aserción final de ese caso falló porque deepStrictEqual compara prototipos entre realms VM/host. El objeto real y esperado tenían los mismos campos/valores.
- Se aplica JSON round-trip a la respuesta antes de deepEqual; no hay cambios de lógica productiva. CI de confirmación pendiente.


**Cierre C1.666 — verificación del historial de turnos ACCOUNTING**
- Department Scope Contract run 43349369496 (commit 04e66f9682fe78c12b75b6a41df9cfa8e8437120): `Accounting departmental resource and payment voucher access contracts passed.` Se ejecutaron y aprobaron los escenarios añadidos para identidad/rol, aislamiento DEP-A/DEP-B/institución, consulta ajena, sustituciones con ambos participantes autorizados, horas extras, IDs duplicados, mappings ambiguos, esquema inválido y ausencia de creación de hojas.
- Los cuatro contratos previos del workflow también PASS. El workflow global falló después en User Role Membership contract línea 119 (foreignLegacy nulo, acceso a .role); fallo heredado de C1.665, no relacionado con ACCOUNTING. Pasos posteriores, incluido syntax-check global, SKIPPED.
- Contrato focalizado ejecutado en Node.js 24, runner aislado sin despliegue; checkout local del entorno bloqueado por DNS github.com. Apps Script/Sheets real NOT RUN; BETA-FUNC-044 Pendiente beta.
- **Estado:** Pendiente.


**Addendum C1.667 — consulta de boletas de pago y datos salariales ACCOUNTING (TASK-153 / AUD-NG-387)**
- getStaffPayrollReceipt exige identidad firmada y roles autorizados. Profesor/roles de autoservicio se limitan al expediente ligado de forma única al userId firmado; RR. HH./Director/Administrador/Subdirector/Contador consultan únicamente expedientes con ResourceOwnership y ámbito verificado.
- PlanillasNomenclatura se vincula por EmpleadoId=ExpedienteID. BoletaID se valida contra PlanillaID, EmpleadoId y PeriodoMes, y la consulta conserva la autorización del expediente. Los filtros no conceden permisos.
- Esquemas exactos, IDs de planilla/boleta duplicados y mappings ambiguos fail-closed, anti-enumeración RESOURCE_NOT_FOUND, hojas ausentes sin creación, respuesta status/boletas preservada.
- Department Scope Contract run 43350422517: contrato ACCOUNTING departmental resource access PASS con C1.667; Department Scope, Internal Responsibility RBAC, ACCOUNTING import y USER migrated ownership también PASS. Workflow global falla después en User Role Membership contract línea 119 (foreignLegacy nulo), fallo heredado previo y ajeno; pasos posteriores SKIPPED.
- Node.js 24 runner aislado, sin despliegue; Apps Script/Sheets real NOT RUN; BETA-FUNC-045 Pendiente beta.
- **Estado:** Pendiente.


## 10.104 TASK-153 / AUD-NG-388 — consulta de anticipos/préstamos y amortización ACCOUNTING (C1.668)

- `getEmployeeLoansAdvances` exige identidad de sesión firmada y limita los roles a Empleado, RecursosHumanos y Administrador. Empleado consulta solo filas asociadas a su UserID firmado; RecursosHumanos queda limitado por expediente laboral único, ResourceOwnership y ámbito departamental/institucional verificado; Administrador conserva el ámbito institucional, sin omitir ownership.
- Los filtros `empleadoId`, `estadoAprobacion` y `prestamoId` solo reducen el conjunto ya autorizado. Se excluyen PrestamoID duplicados y mappings UserID↔ExpedienteID ambiguos. Consultas específicas ajenas responden RESOURCE_NOT_FOUND.
- `getLoanAmortizationSchedule` conserva el payload firmado y reutiliza el lector protegido; exige una coincidencia única y propaga errores de autorización/anti-enumeración. Las lecturas usan `getSheetByName`, encabezados exactos y no crean hojas. Se conserva `status/solicitudes` y la forma de la tabla de amortización.
- Verificación: parseo V8 de Code.gs y contrato PASS; Department Scope Contract run 43351706517 confirma ACCOUNTING departmental resource access PASS, además de Department Scope, Internal Responsibility RBAC, ACCOUNTING import y USER migrated ownership PASS. El workflow global falla después en User Role Membership contract línea 119 (foreignLegacy nulo), fallo heredado y no atribuible a C1.668. Apps Script/Sheets real NOT RUN.
- BETA-FUNC-046 Pendiente beta. **Estado:** C1.668 completada para estas lecturas; TASK-153 / AUD-NG-386 permanece En ejecución por otras superficies.
- **Siguiente acción:** revisar el siguiente callsite elegible de consulta de asistencia ACCOUNTING, comenzando por `getStaffAttendanceLogs`, y verificar su prioridad/dependencias antes de modificar.


### 10.266 TASK-153 / AUD-NG-389 — ACCOUNTING: aislamiento del historial de asistencia (C1.669)

- **Trazabilidad:** TASK-153 / PM-01; AUD-NG-140 / REQ-EXP-014; hallazgo operativo AUD-NG-389.
- **Alcance de esta iteración:** getStaffAttendanceLogs únicamente. No se amplía a registro de asistencia, autoservicio completo ni generación de PDF.
- La consulta exige identidad firmada y allowlist de roles. Empleado/Trabajador/Personal consulta únicamente filas ligadas al UserID firmado; RecursosHumanos y roles de gestión permitidos consultan solo empleados con relación UserID↔ExpedienteID única y autorización assertEmployeeExpedienteScopeAccess_/ResourceOwnership.
- Los filtros empleadoId, fechaInicio y fechaFin reducen el conjunto autorizado, nunca conceden acceso. Se rechazan consultas ajenas con RESOURCE_NOT_FOUND; IDs de asistencia y mappings ambiguos se excluyen; se valida el esquema exacto y los rangos de fecha; hojas ausentes devuelven lista vacía sin creación. Se conserva status/asistencias.
- **Verificación:** Department Scope Contract run 43353897445: ACCOUNTING departmental resource access PASS; Department Scope, Internal Responsibility RBAC, ACCOUNTING import y USER migrated ownership PASS. El workflow global falla después en User Role Membership contract línea 119 (verifySessionToken(foreignLegacy) nulo y acceso a .role), fallo heredado observado antes de C1.669; pasos posteriores SKIPPED. Identity mapping and transport security run 43353684292 SUCCESS. Node.js 24; el contrato focalizado compila/ejecuta las funciones extraídas en VM. Syntax-check global quedó SKIPPED por el fallo previo. Apps Script/Sheets real NOT RUN.
- **Commits de código/prueba:** ef320645c76f70fe7272f152daa612dc5d3e1a78; 2af7112011cf4a50834c34fc798002342705da23; b759debc0c650575a2b883e0f5882a39fa15af46; 5e37f9bd449fc6739fcf781e8a1658dd73185d43.
- **Beta:** BETA-FUNC-047 Pendiente beta. No se declara certificación funcional ni despliegue.
- **Estado:** Pendiente.
- **Siguiente acción elegible:** revisar recordStaffCheckIn para derivar la identidad del empleado de la sesión y restringir el registro de terceros a RR. HH./roles autorizados, verificando primero sus dependencias y el contrato original.


### 10.267 TASK-153 / AUD-NG-390 — ACCOUNTING: escritura segura de asistencia (C1.670)

- **Trazabilidad:** TASK-153 / PM-01; AUD-NG-140 / REQ-EXP-014; AUD-NG-390. Continuación del control de lectura C1.669.
- **Alcance de esta iteración:** recordStaffCheckIn y su puerta de autorización validateRolePermission; no se amplía a PDF, correcciones de asistencia ni otras operaciones de RR. HH.
- La mutación exige claims de sesión firmados. Empleado/Trabajador/Personal solo puede registrar su UserID autenticado; RecursosHumanos/Director/Administrador/Subdirector requieren ámbito verificado y ResourceOwnership activo para el expediente destino con operación WRITE. El cliente no determina la identidad del empleado.
- Se validan esquema y mapeo único UserID↔ExpedienteID; se rechazan roles/tipos no permitidos. La hora de entrada esperada se deriva del turno vigente en AsignacionesTurnosLaborales; se conserva fallback 07:30 si no hay turno y se ignora horaEntradaEsperada del cliente.
- El ciclo de marcaje usa LockService para serializar lectura y escritura; evita duplicar/sobrescribir Entrada o Salida y devuelve CONCURRENT_UPDATE_RETRY ante contención. Se preservan hoja, columnas y respuestas del contrato existente.
- **Verificación:** run 43355125476 (Node.js 24), contrato ACCOUNTING departmental resource access **PASS**; Department Scope, Internal Responsibility RBAC, ACCOUNTING departmental import y USER migrated resource ownership PASS. Workflow global falla después en User Role Membership contract línea 119 (verifySessionToken(foreignLegacy) nulo y lectura de .role), fallo heredado previo a C1.670; pasos posteriores, incluido syntax-check global, SKIPPED. El contrato VM compila/ejecuta la función y fixtures; Apps Script/Google Sheets reales NOT RUN.
- **Commits de implementación/pruebas:** d7f9b9caeb2303358f416eabe11ca2ebae5adb6c; 8d1a0c14ccdf9a6df9aa06e00ede136c60bc0167; 273e3aa6c1d155839bfd8f5a7cbff164e55dc91b; c41bca0e1d34a6c49f7966053a263343b9b61ffb; 38fc1402407eac98610e49df9f239921965d1934; 3930efe66e3b897720efd12bc9623acadf3aac86; 71a5f94d6086b6554ab17102271251f624d88bae.
- **Beta:** BETA-FUNC-048 Pendiente beta; no bloquea el cierre local.
- **Estado:** Pendiente.
- **Siguiente acción elegible:** revisar el flujo de generación/entrega de PDF de nómina para garantizar propiedad, privacidad y autorización de descarga, conforme al alcance original pendiente de AUD-NG-140.


### 10.268 TASK-153 / AUD-NG-391 — ACCOUNTING: generación y entrega privada de PDF de nómina (C1.671)

- **Trazabilidad:** TASK-153 / PM-01; AUD-NG-140 / REQ-EXP-014.
- `generatePayrollReceiptPDF` exige sesión firmada; Empleado/Trabajador/Personal solo puede generar el expediente derivado de claims. RecursosHumanos y Administrador requieren expediente único, `ResourceOwnership` y ámbito verificado. El cliente no puede seleccionar otro empleado ni cambiar el rol.
- Se exige una única planilla para expediente/periodo; BoletaID y PlanillaID ambiguos fallan cerrados. El PDF se renderiza mediante DocumentApp, se guarda en `Boletas_Pago_Privadas` bajo raíz de Drive, se fuerza `DriveApp.Access.PRIVATE` y se registra DriveFileId en BoletasPago, con migración compatible desde el encabezado histórico de diez columnas.
- `getPayrollReceiptPDFFile` vuelve a comprobar vínculo BoletaID→PlanillaID→ExpedienteID, ownership/ámbito, archivo no eliminado, privacidad, MIME application/pdf, extensión, firma %PDF- y tamaño máximo 10 MiB. Devuelve Base64, nunca URL pública ni ID de Drive.
- ScriptLock protege generación y los reintentos reutilizan el archivo existente. `getStaffPayrollReceipt` acepta encabezado legado y extendido.
- **Archivos:** backend/accounting-service/Code.gs; tests/security/accounting-departmental-resource-access.test.js; Auditoria.txt; beta_test.txt; changueslogs.txt; Plan Maestro; checkpoint e índice.
- **Verificación:** Department Scope Contract run 43357208066; ACCOUNTING departmental resource access PASS, incluidos escenarios PDF, IDOR, privacidad, reintento, concurrencia y parseo completo de Code.gs. También PASS Department Scope, Internal Responsibility RBAC, ACCOUNTING import y USER migrated resource ownership. Workflow global FAIL posterior en User Role Membership línea 119 (foreignLegacy nulo y acceso a .role), incidencia heredada anterior y ajena a C1.671; pasos posteriores SKIPPED. Checkout local NOT RUN por DNS github.com; el contrato aislado se ejecutó en runner Node.js 24. Apps Script/Drive real NOT RUN; BETA-FUNC-049 Pendiente beta.
- **Estado:** Pendiente.


### 10.269 TASK-153 / AUD-NG-140 — integración cliente de boletas PDF en autoservicio de RR. HH. (C1.672)

