<!-- Plan Maestro original; parte 063/071; offsets Unicode [1013492,1029874); contenido original contiguo. -->

### C1.873 — AUD-NG-167: normalización documental canónica
- Se alineó el normalizador del template con USER/Academic/provider: solo A–Z/0–9 ASCII y uppercase. Antes el template conservaba puntuación que otros servicios eliminaban, generando reglas de unión inconsistentes.
- Pruebas de binary patch verifican que separadores alternativos produzcan la misma clave canónica y que colisiones por puntuación se rechacen. El orden del template se mantiene al mapear.
- SACE template compatibility Action 44633789679 SUCCESS; Academic-Service 44633412787 SUCCESS.
- Commit 9127122fe8191dc9cc0b7c26f86b9cc9e717e5ce. Evidencia en Checkpoints_Parte_0019.txt — C1.873.
- Siguiente: revisar tipos de documento y marcadores SACE; la regla oficial y equivalencias institucionales continúan sin certificación.

### C1.874 — AUD-NG-167: auditoría de tipo documental y marcador SACE
- USER mantiene TipoIdentificacion; Academic no lo confunde con documentMarker. El proveedor exige documentTypeMappings explícito y el template compara el marcador con la plantilla.
- manifest.json y Mapa_Compatibilidad_SACE.md no aportan un catálogo oficial verificable. No se agrega mapping predeterminado ni se declara equivalencia; salida sigue CANDIDATE.
- Auditoría sin cambios de código. SACE template compatibility Action 44633789679 SUCCESS con normalización canónica.
- Siguiente: auditar escala, precisión y rango de notas para evitar redondeos silenciosos o supuestos normativos.

### C1.875 — AUD-NG-167: escala y precisión sin inferencias
- El parcheador ya no asume precision=2 cuando falta el parámetro; exige precisión explícita 0 o 2 y rechaza valores que no se representen exactamente. Aplica la verificación también a recuperación.
- Min/max siguen explícitos y se validan por rango; no se agrega escala normativa predeterminada.
- SACE template compatibility Action 44634449646 SUCCESS.
- Commit 8a95ebc2ca31fe5d0acaedee50a017a04d12e750. Evidencia en Checkpoints_Parte_0019.txt — C1.875.
- Siguiente: auditar límites de notas/inasistencias y su coherencia con los periodos y el snapshot Academic.

### C1.876 — AUD-NG-167: límites de notas e inasistencias
- Se añadieron pruebas de frontera para 0/100, rechazo de notas negativas/superiores a 100 y conteos de inasistencia acotados por sesiones seleccionadas. La fuente rechaza duplicados por alumno/sesión.
- El template exige min/max y precisión explícitos, sin redondeo silencioso; las notas del proveedor requieren estado calculated y 0–100.
- SACE template compatibility Action 44634708300 SUCCESS.
- Commit 60e6f6f7dcc6de1c4296767e9ba2447a1897b739. Evidencia en Checkpoints_Parte_0019.txt — C1.876.
- Siguiente: auditoría temporal de periodos, sesiones, cierres y límites de fecha/zona horaria.

### C1.877 — AUD-NG-167: coherencia temporal de periodos y cierres
- Academic valida que las sesiones incluidas no sean futuras, que FechaCierre sea parseable, no posterior al instante del snapshot y no anterior al día local de la sesión.
- Periodos y sesiones usan fechas calendario derivadas en la zona horaria del servicio; el proveedor usa límites inclusivos, rechaza solapamiento/inversión y excluye sesiones fuera de ambos periodos.
- Pruebas de cierres antes de sesión/futuros, límites inclusivos y sesiones externas PASS. Academic-Service Action 44635526817 SUCCESS; SACE template compatibility 44635261490 SUCCESS.
- Commit 4e4cddc6ea50feaad4d8bd1d667e3bf719fd23ae. Evidencia en Checkpoints_Parte_0019.txt — C1.877.
- Siguiente: auditar consistencia temporal/versión entre matrícula, identidad USER y snapshots gradebook de ambos parciales, sin ampliar bloqueos a llamadas interservicio.


## 10.82 AUD-NG-226 / TASK-506 — primer incremento de integridad de adscripciones (C1.905)

- USER valida usuario activo (`Usuarios.EstadoCuenta`), departamento/cargo activos y relación cargo-departamento; valida jefaturas administrativas existentes y activas. La gestión de jefaturas se mantiene en `CatalogoDepartamentos` mediante USER, sin asumir que `DepartamentosAcademicos` sea el mismo catálogo.
- ASSIGN_USER usa ScriptLock para revalidar y serializar el cambio; crea una fila candidata Pendiente, cierra la adscripción anterior y activa la nueva. Ante fallo, restaura la anterior y marca la candidata Cancelada; reintentos sobre la asignación ya activa devuelven el ID existente. Identificadores se generan antes del lock para evitar adquisición anidada del ScriptLock.
- Se agregan `GET_CARGOS` y paginación estable por offset/limit (máximo 200) a `getUserInstitutionalAffiliations`. Se incorpora contrato Node al workflow Department Scope Contract.
- **Evidencia actual:** parseo V8 del servicio y del contrato PASS; ejecución Node/CI pendiente del commit. No se afirma cierre de tarea.
- **Pendientes:** UI RRHH, autorización contextual por departamento, crosswalk/relación validada con el modelo académico y contratos adicionales de concurrencia/rollback/UI. La función `assignDepartmentHead` no existe en ACADEMIC en el baseline; no se crea un duplicado académico.
- **Estado:** Pendiente.


## 10.83 AUD-NG-226 / TASK-506 — gobernanza académica, crosswalk y UI HR (C1.906)

- Se aplica ámbito departamental contextual a USER para consulta de jerarquía/cargos/adscripciones y operaciones de escritura; las desactivaciones respetan dependencias activas y el crosswalk académico-administrativo.
- Se completan transiciones de catálogo: CREATE/UPDATE/DEACTIVATE_DEPT, CREATE/UPDATE/DEACTIVATE_CARGO, ASSIGN_USER y END_AFFILIATION, además de jefatura administrativa. Reasignación mantiene bloqueo, candidata, compensación y reintento idempotente.
- Se localiza y corrige la acción existente `assignDepartmentHead` de ACADEMIC: identidad, permiso, scope, departamento y usuario activos, bloqueo y auditoría desde la sesión. No crea departamentos implícitamente.
- Se define `VinculosDepartamentosInstitucionales` como relación many-to-many explícita entre `DepartamentosAcademicos` y `CatalogoDepartamentos`; ambos catálogos siguen separados. Se validan ambos extremos, se soporta link/read/unlink paginado y USER bloquea la baja administrativa si existe vínculo activo.
- Dashboard HR conecta catálogos con selectores, altas/bajas, asignaciones, finalización y paginación del historial. Contratos Node 24 para jerarquía, adscripciones, gobernanza académica y UI PASS. El workflow global mantiene un fallo ajeno al alcance: Phase22 no encuentra `configureSchoolDocumentTemplate`, reproducido antes del cambio.
- **Estado:** Pendiente.


## 10.84 AUD-NG-221 / TASK-501 y AUD-NG-222 / TASK-502 — dependencias de autorización para AUD-NG-226 (C1.907)

- La implementación local de ámbitos en USER/ACADEMIC para TASK-506 no sustituye el contrato transversal. Los registros vigentes de legacy mantienen TASK-501 y TASK-502 como Pendientes; se deben ejecutar conforme al Plan Maestro y sin duplicar sus superficies.
- **Siguiente orden:** TASK-501 (matriz dinámica por rol, módulo, acción y ámbito; clave/upsert compuesto, editor restringido, versión y auditoría) y luego TASK-502 (política ABAC común fail-closed en USER, ACADEMIC, ACCOUNTING, TASK y EXAM).
- TASK-506 conserva su estado En ejecución hasta integrar la matriz/ABAC común y verificar la autorización contextual real de las consultas/operaciones de departamentos, cargos, adscripciones y crosswalk.
- Evidencia C1.907: UI HR editable, UI Dirección para crosswalk, cinco contratos Node 24 PASS; único FAIL de CI en Phase22 por configureSchoolDocumentTemplate ausente y previo al cambio.

### Continuidad C1.912 — AUD-NG-222 / TASK-502 (sin cierre)

- USER exige permiso de dominio explícito para acciones de tutor con recurso estudiante; acciones no clasificadas fallan cerradas. Se incluyen los selectores estudianteUserId, studentUserId, targetStudentId, targetStudentUserId y expediente, evitando que userId del tutor oculte el recurso real. Las acciones extracurriculares se clasifican como permiso académico.
- ACADEMIC unifica la resolución de hijos autorizados para consulta/inscripción/cancelación extracurricular. Exige relación única, vigente, ID y mapeo únicos y PermisosJSON.permisoAcademico === true; datos o esquema ambiguos/ausentes fallan cerrados. Se mantiene ScriptLock en las mutaciones.
- El contrato de tarifas ACCOUNTING incorpora tutor único y permisos financieros explícitos en sus fixtures. No se cambió la política productiva de ACCOUNTING en este incremento.
- Evidencia Node 24 CI en HEAD 9620f0c4: contratos contextual ABAC, extracurricular y tarifas PASS; Academic-Service, Accounting Import, Task-Service, Hierarchical Configuration, Identity Mapping, SACE y UI Accessibility SUCCESS. Department Scope conserva un fallo ajeno en Phase22 por configureSchoolDocumentTemplate ausente. El agregado Exam de 5c431835 conserva fallos ajenos por configureSchoolDocumentTemplate y ensureSchoolDocumentIssuedSchema_ ausentes.
- BETA-FUNC-127 pendiente de staging. Apps Script/Sheets real y concurrencia entre proyectos NOT RUN.
- Estado: Pendiente.

### Continuidad C1.913 — AUD-NG-222 / TASK-502 (sin cierre)

- USER: permiso de dominio explícito para resumen financiero, solicitudes familiares, documentos y pagos conjuntos. Los pagos conjuntos vuelven a validar bajo ScriptLock y compensan el adjunto si el permiso se revoca antes de persistir. Becas/descuentos se vinculan al tutor autenticado y a estudiantes con permiso financiero único; lecturas filtran estudiantes no autorizados. La edición de permisos familiares valida booleanos, IDs únicos y lock.
- ACADEMIC: las lecturas/escrituras de documentos de expediente requieren PermisosJSON.permisoDocumental === true; permiso académico no sustituye permiso documental.
- TASK/EXAM: selectors estudiante/expediente se resuelven de forma única; el estudiante solo puede consultar su expediente propio, y los pares estudiante/expediente discordantes o de otro usuario se deniegan. Guardianes requieren relación primaria única con permiso académico explícito; EXAM no concede acceso por fallback legacy.
- Node 24 CI en HEAD 8a5d87f5: Accounting Import, Task-Service, Academic-Service, UI Accessibility, Hierarchical Configuration, SACE revision e Identity mapping SUCCESS. Los contratos contextual ABAC y task/exam guardian ejecutados dentro de Department Scope PASS; el workflow agregado falla únicamente en Phase22 por configureSchoolDocumentTemplate ausente. No se ejecutó Apps Script/Sheets real.
- Se añade BETA-FUNC-128 para permisos familiares por dominio, aislamiento de expediente y revocación bajo lock; permanece PENDIENTE DE BETA.
- Estado: Pendiente.


### Continuidad C1.914 — AUD-NG-222 / TASK-502 (sin cierre)

- ACCOUNTING: las relaciones familiares usadas para becas, créditos y cargos exigen un grant financiero explícito y booleano. Valores string/numéricos, JSON malformado, conflictos entre permiso directo y PermisosJSON o grants incompletos fallan cerrados; la validación de relación/persona/fechas/IDs se mantiene.
- ACADEMIC: getStudentEnrollmentHistory separa autorización académica para matrículas y permiso financiero explícito para cargos. Un tutor con permiso académico pero sin permiso financiero puede consultar matrículas, pero no recibe cargos. La ruta no usa los flags financieros legacy de RelacionesEstudianteTutor como autorización.
- Los contratos de seguridad actualizan fixtures para representar relaciones primarias, grants por dominio, identificadores de estudiante verificados, fuentes primarias ausentes y revocación; no se debilitó ninguna aserción de seguridad.
- Node 24 en HEAD a8d8b129: los contratos contextual-abac-five-services, task-exam-guardian-academic-permission, academic-coordinator-area, academic-planning-teacher, academic-guardian-primary-relation y academic-student-enrollment-history PASS. Accounting Import Preflight, Task-Service security, Identity Mapping, Hierarchical Configuration, Library Circulation y Department Reference Consumers SUCCESS en HEAD e3f82512. Department Scope 44945197805 falla únicamente en Phase22 por ausencia de configureSchoolDocumentTemplate; los contratos ABAC y de privacidad financiera se ejecutan antes y pasan.
- Verificación local: Node.js 22.16.0 ejecutó un harness aislado de getStudentEnrollmentHistory con permiso académico/financiero, denegación de cargos sin grant financiero y denegación por revocación del permiso académico; node --check PASS. No equivale a runtime Apps Script real.
- BETA-FUNC-128 se amplía para incluir historial de matrículas/cargos y crédito familiar; continúa PENDIENTE DE BETA. Apps Script/Sheets desplegado, staging y concurrencia real entre proyectos NOT RUN.
- HEAD de código verificado antes del registro: a8d8b129ea50e018102d5aad50eff38a54b4fff3. Rama base NG_beta_0.0.0.1 verificada en 44d9891132332e692dbe2ba8602b41f50a508a59; no modificada.
- Estado: Pendiente.
- Siguiente: Continuar el inventario de action/resource bindings restantes en USER/ACADEMIC/ACCOUNTING/TASK/EXAM, verificar aislamiento institucional y concurrencia de cambios de relación/asignación; después revalidar TASK-506. TASK-502 permanece En ejecución.


### Continuidad C1.915 — AUD-NG-222 / TASK-502 (sin cierre)
- Se reconciliaron seis commits posteriores al HEAD registrado en C1.914. USER ahora valida ownership de expediente en roster familiar y revisión de justificaciones; las lecturas familiares de asistencia requieren grant explícito y el contexto del estudiante se deriva de la autorización contextual verificada, sin reutilizar estado residual del payload.
- Contratos nuevos: roster familiar/expediente, grants de asistencia y revisión de expediente. El harness canónico de justificaciones carga el resolver y los fixtures de identidad/expediente requeridos.
- GitHub Actions en HEAD 78fe2f552e6c5622d4a869fe827ab189ccad0756: Academic-Service single authorization context SUCCESS; Department Scope ejecutó PASS en los contratos focalizados USER (roster, asistencia y review ownership), ownership académico, historial y sintaxis. El agregado falla únicamente en Phase22 porque falta configureSchoolDocumentTemplate; no se atribuye al cambio.
- Rama base verificada sin cambios. Apps Script/Sheets real y concurrencia entre proyectos NOT RUN; pruebas beta de despliegue siguen pendientes.
- Estado: Pendiente.


### Continuidad C1.916 — AUD-NG-222 / TASK-502 (sin cierre)
- Se corrigió getStudentProcedureNotificationLogs en USER: ya no admite consulta global sin target ni búsquedas por subcadena. Solicitudes se resuelven a estudiante/expediente únicos; estudiantes, tutores, administradores y personal quedan sujetos a su contexto/ámbito y ownership correspondientes.
- Nuevo contrato Node cubre target ausente, IDs similares, solicitud duplicada/inconsistente, expediente duplicado, aislamiento estudiante, tutor con grant, ownership de Director, scope institucional y hoja ausente. Se añadió al workflow y a su filtro de paths.
- GitHub Actions run 44948737639: contrato nuevo USER paso 85 PASS; otros contratos USER 82–84 y ownership académico 86–88 PASS; syntax-check 100 PASS. El agregado falla solo en Phase22 por ausencia de configureSchoolDocumentTemplate.
- Workflows complementarios del commit de código beac5277: Academic-Service, Identity, Accounting Import, Task-Service, SACE, UI y Hierarchical Configuration SUCCESS. Apps Script/Sheets real y concurrencia interproyecto NOT RUN; beta pendiente.
- Estado: Pendiente.


### Continuidad C1.917 — AUD-NG-222 / TASK-502 (sin cierre)
- USER getAdmissionNotificationLogs ya no expone todos los logs a roles departamentales: requiere solicitud única y assertRecordOwnership SOLICITUD_ADMISION/READ; la consulta global queda limitada a actores con institutionWide verificado. La búsqueda por solicitud usa tokens exactos y no crea hojas.
- Contrato Node incorporado al workflow y filtro de paths; cubre ausencia de target, aislamiento de solicitud, colisiones SOL-1/SOL-10, duplicados, ownership denegado y consulta global institucional.
- GitHub Actions run 44949096376: contrato nuevo paso 86 PASS; contratos USER 82–85, ownership académico 87–89 y syntax-check 101 PASS. El agregado falla solo en Phase22 por configureSchoolDocumentTemplate ausente.
- Workflows complementarios del commit de código 8df84706: Academic-Service, Hierarchical Configuration, Task-Service, SACE, Identity y Accounting Import SUCCESS. Apps Script/Sheets real y concurrencia interproyecto NOT RUN; beta pendiente.
- Estado: Pendiente.


