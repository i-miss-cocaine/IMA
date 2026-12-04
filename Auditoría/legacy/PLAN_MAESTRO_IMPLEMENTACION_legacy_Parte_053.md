<!-- Plan Maestro original; parte 053/071; offsets Unicode [852415,868344); contenido original contiguo. -->

**Addendum C1.642 — reapertura correctiva de T153-S02**
- La revisión posterior al cierre C1.640 encontró que los lectores locales de ámbitos en ACADEMIC, ACCOUNTING, TASK y EXAM no aplicaban el vínculo firmado MembershipID/InstitutionID ni validaban ResponsibilityID activo. El contexto seguro de USER no se propagaba automáticamente a los helpers locales de cada proyecto.
- Se corrigieron los cuatro lectores para exigir el vínculo exacto de sesión/membresía/tenant/rol, responsabilidad interna/institucional activa, AssignmentID único, vigencia fail-closed y reducción por activeDepartmentId. La compatibilidad legacy solo admite filas sin vínculo de membresía/tenant.
- Contrato V8 aislado PASS para los cuatro lectores; sintaxis USER/ACADEMIC/ACCOUNTING/TASK/EXAM/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** localizar todos los lectores restantes de `AsignacionesAmbitosRoles` y verificar que usan el contexto ligado a membresía o una excepción legacy fail-closed.



**Addendum C1.643 — lectores contextuales USER/ACADEMIC**
- ACADEMIC `validateContextualAccess` deja de leer AsignacionesAmbitosRoles por UserID/ScopeType/Estado; delega en `getVerifiedAcademicDepartmentScope_`, que comprueba sesión, rol, membresía, tenant, responsabilidad y vigencia.
- USER `getUserScopeConfig` devuelve el contexto efectivo para autconsulta. La lectura administrativa de otro usuario requiere permiso y, cuando hay varias membresías, una MembershipID exacta; no une roles de forma implícita ni usa legacy fallback si el usuario tiene membresías en otro tenant.
- Contrato C1.643 PASS. T153-S02 sigue En ejecución hasta completar la revisión del firmante de firma avanzada.

**Addendum C1.644 — aislamiento de firmantes y cierre de T153-S02**
- `assertAdvancedSignatureSignerScope_` valida el ámbito de firma por membresía exacta, rol, institución y responsabilidad activa. Si existen varias membresías se requiere `firmanteMembershipId` + `firmanteRoleId`; no se hereda el ámbito de otro rol.
- El fallback legacy solo opera si no existen registros de membresía del usuario en ningún tenant y la fila de ámbito carece de InstitutionID/MembershipID.
- Revisión estática de los seis entrypoints backend del subflujo: USER, ACADEMIC, ACCOUNTING, TASK, EXAM y DEVELOPER. Las lecturas restantes están ligadas a contexto/membresía; el único acceso adicional en ACCOUNTING es una escritura de revocación local durante offboarding. DEVELOPER permanece separado.
- Contrato V8 aislado PASS (C1.621–C1.644); sintaxis USER/ACADEMIC/ACCOUNTING/TASK/EXAM/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets multi-proyecto Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente unidad:** revisar dependencias y trabajo elegible tras T153-S01. Su inventario técnico está hecho, pero la autoridad/crosswalk departamental sigue sin evidencia; no fusionar catálogos ni migrar datos.



**Addendum C1.645 — ampliación de S01-1: inventario técnico de catálogos**
- La revisión estática de USER/ACADEMIC/ACCOUNTING/TASK/EXAM/DEVELOPER confirma dos catálogos no enlazados: `CatalogoDepartamentos` (USER) y `DepartamentosAcademicos` (ACADEMIC). Se documentan además las relaciones `HistorialAdscripciones`, `CatalogoCargos`, `AreasCurricularesExtensiones`, `CatalogoAsignaturas`, `ExpedientesLaborales` y `ResourceOwnership`.
- Los IDs no están armonizados: USER genera `DEP-` pero permite override; ACADEMIC recibe `DepartamentoID` externo; las áreas curriculares siembran `DEPT-*` sin validación; ACCOUNTING compara DepartamentoID o nombre y conserva fallback textual; TASK/EXAM validan ownership contra ámbito pero no contra catálogo.
- No se encontró caché/sincronización específica de catálogos en los seis entrypoints; los caches existentes son de rol u ownership. `admision.html` no contiene referencias directas a los nombres de catálogo. No se inspeccionó exhaustivamente todo el árbol frontend ni se accedió a filas productivas.
- **Estado:** C1.645 amplía el inventario, pero no cierra S01-1 como exhaustivo ni T153-S01. No se selecciona fuente ni se alteran datos. S01-2…S01-7 siguen pendientes según sus puertas.
- **Siguiente trabajo técnico elegible:** definir un contrato neutral/configurable de resolución de referencias y crosswalk con fixtures sintéticos, sin imponer cuál catálogo es autoridad ni producir mappings reales.



**Addendum C1.646 — contrato neutral de catálogo departamental (T153-S01)**
- Se incorporó el módulo puro backend/shared/DepartmentCatalogContract.gs: validación de configuración aprobada por institución/dominio, snapshot, clave estable, estado/vigencia, códigos con namespace, jerarquía acíclica y resolución SOURCE/CROSSWALK.
- CROSSWALK exige mapping activo/aprobado con referencia de aprobación y vigencia; el destino canónico debe existir una sola vez y estar activo/vigente. Si hay varios destinos se exige requestedCanonicalId explícito; ausencia/ambigüedad falla cerrado.
- Pruebas sintéticas C1.646 añadidas al contrato RBAC: ID estable frente a renombre, rechazo de nombre como ID, inactivo/futuro/vencido/fecha inválida, aprobación, clave duplicada, padre ausente/ciclo, código ambiguo, mapping no aprobado/ausente/ambiguo y destino canónico inexistente/inactivo. Se añadieron regresiones para IDs reservados del prototipo y effectiveAt=0.
- Verificación local: 21 aserciones de contrato, 4 regresiones de ID reservado y epoch cero PASS; sintaxis del módulo PASS con Node v22.16.0.
- CI run 43285818735: Department Scope e Internal Responsibility RBAC PASS; workflow total FAIL en User Role Membership Contract, fallo ya reproducible en run 43283289566 anterior a C1.646. No se declara CI global PASS.
- El módulo no tiene callsites productivos; no crea configuración, no selecciona autoridad, no toca datos reales ni migra IDs. No implementa todavía POLITICA_ESTRICTA_AISLAMIENTO_DEPARTAMENTAL ni grants interdepartamentales; TASK-153 sigue En ejecución.
- Siguiente acción técnica: completar el inventario estático frontend pendiente de S01-1, sin inferir autoridad ni requerir datos institucionales para esa inspección.



**Addendum C1.647 — inventario estático del frontend (T153-S01-1)**
- Se inspeccionaron 46 archivos HTML/JS de aplicación, excluyendo tests, material didáctico y juegos. No hay referencias front-end directas a las hojas CatalogoDepartamentos o DepartamentosAcademicos; las consultas usan endpoints ACADEMIC.
- js/config.js declara ACADEMIC_DEPARTMENTS_CATALOG con IDs DEPT-* y AREA-* sin usos encontrados en los otros archivos revisados. Las pantallas Dirección/Secretaría contienen otra lista DEP-* que no coincide; Dirección envía el ID a assignDepartmentHead, mientras Secretaría no carga el handler del formulario en sus scripts.
- assignDepartmentHead crea un registro desconocido usando Nombre=DepartamentoID sin validar catálogo. getDepartmentAcademicPlanning devuelve datos de planificación y etiquetas de departamento. Coordinación mantiene un filtro hardcodeado sin listener localizado; RRHH, flujos/documentos y contabilidad manejan departamento como texto libre/etiqueta.
- No se modifican IDs ni catálogos por falta de correspondencia/autoridad demostrada. Cobertura estática frontend completada; S01-1/T153-S01 no se cierra sin evidencia de autoridad y datos institucionales.
- Siguiente trabajo técnico: contrato puro para POLITICA_ESTRICTA_AISLAMIENTO_DEPARTAMENTAL y grants de referencia de solo lectura, con fixtures sintéticos.



**Addendum C1.648 — contrato de política de referencias interdepartamentales**
- Se añade evaluateDepartmentReferenceAccess_ al módulo compartido. La clave institucional POLITICA_ESTRICTA_AISLAMIENTO_DEPARTAMENTAL acepta BLOQUEO_TOTAL_CROSS_DEPARTAMENTO (default) y PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL.
- La decisión exige identidad/ámbito y propiedad de recurso verificados por servidor. Mismo departamento sigue sujeto a RBAC; alcance institucional requiere concesión explícita. El modo permisivo solo habilita READ_REFERENCE con grant exacto, vigente, activo, no revocado, autor/fecha, allowlists de campos y documentos; no se permiten wildcard ni operaciones de escritura/descarga/firma/exportación/historial.
- auditEvent captura actor, membresía, rol, tenant, departamentos, recurso, operación, campos/documentos solicitados, decisión, motivo, GrantID, AuthorizedBy y timestamp. El consumidor debe persistirlo antes de divulgar; denegaciones no exponen allowlists.
- Pruebas locales: 56 aserciones de política, 25 de catálogo, 4 IDs reservados y sintaxis PASS. CI 43287675970: contratos Department Scope e Internal Responsibility PASS (C1.646/C1.648); falla preexistente User Role Membership en línea 119, también observada en run 43283289566 previo.
- Sin hojas reales, callsites productivos, escritura de auditoría ni acceso activado. TASK-153 sigue En ejecución. Siguiente trabajo: contrato genérico de identidad/ciclo de vida parametrizable para S01-3, sin anticipar decisiones de S01-2.



**Addendum C1.649 — contrato genérico de identidad y ciclo de vida (T153-S01-3)**
- Se incorpora validateDepartmentLifecycleEvent_ al módulo compartido. La configuración de estado/transiciones debe estar aprobada y versionada; el motor no impone vocabulario institucional.
- DepartmentID es inmutable; renombre, cambio de código+namespace y cambio de padre preservan historial. Se permiten raíces sin padre; padres deben existir/estar activos y no formar ciclos. Código activo único por namespace.
- Se validan transiciones parametrizadas, actor/motivo/aprobación, vigencia y scope tenant/domain verificado. EventID con firma igual es idempotente; colisión, duplicidad, fecha inválida/futura o evento fuera de orden se rechazan.
- MERGE/SPLIT preservan ID histórico, requieren destino/propuestas nuevas y no transfieren recursos; las propuestas SPLIT no se crean. Cada evento genera before/after, firma, versión y referencia de aprobación de configuración.
- Local: 68 aserciones lifecycle, 56 policy, 25 catalog, 4 IDs reservados y sintaxis PASS. CI run 43289049534 confirma 69 assertions lifecycle PASS y C1.646/C1.648 PASS; workflow falla en User Role Membership línea 119, fallo preexistente del run 43283289566.
- Sin escrituras, hojas ni datos reales. TASK-153/T153-S01 sigue En ejecución. Siguiente: evaluar dry-run genérico de reconciliación para S01-4 sin usar crosswalks reales.


**Addendum C1.650 — preflight de reconciliación departamental (T153-S01-4)**
- Se añade buildDepartmentCatalogReconciliationReport_ como reporte dry-run sin escritura. Exige autoridad canónica explícita, aprobada y verificada por servidor; snapshots y crosswalk verificados para la institución/dominio; mapping con catálogo destino exacto, aprobación, aprobador, timestamp, vigencia y no revocación.
- Clasifica correspondencias exactas, equivalencias aprobadas, relaciones 1:N/N:1, ausencia y conflictos; informa crosswalk huérfanos y cobertura canónica. Nombres son solo presentación, no clave; no selecciona autoridad ni migra.
- CI run 43290539079: 40 aserciones C1.650 PASS; workflow general falla en User Role Membership línea 119, igual que un run anterior a C1.646. Local C1.650 NOT RUN; por NDASC no se cierra esta unidad.
- Sin datos reales, escrituras, callsites ni crosswalk institucionales.

**Addendum C1.651 — contratos de consultas/listados e importaciones departamentales**
- filterDepartmentScopedRecords_ aplica filtro de resultados cargados por servidor usando actor/snapshots/ResourceOwnership verificados; ownership ausente, duplicado o fuera de institución falla cerrado; registros ajenos se omiten sin exponer existencia ni conteo. Los eventos de auditoría son internos y el consumidor debe persistirlos antes de responder.
- validateDepartmentalImportScope_ valida el lote completo antes de escribir; actor, membresía, destino y snapshots deben estar verificados. Bloquea destino no autorizado y lotes mixtos para actores departamentales. El alcance institucional solo admite destinos múltiples con asignaciones por RowID verificadas por servidor y tenant/dominio exactos.
- CI run 43293372396: 28 aserciones C1.651 y 40 C1.650 PASS. Workflow general falla después en User Role Membership línea 119 (TypeError al leer role de null), reproducido en runs anteriores a estos cambios. Local focalizado: node --check y 8 aserciones PASS con Node v22.16.0; suite completa local NOT RUN.
- Los helpers no tienen callsites productivos: no se afirma todavía que los endpoints ni importadores existentes apliquen estas reglas. TASK-153 sigue En ejecución.
- **Siguiente acción:** integrar los contratos en un endpoint de consulta/listado y en validateImportPreview, tras revisar sus lectores de ownership, RBAC, paginación y rollback. No tocar datos reales ni escoger autoridad departamental.

**Addendum C1.661 — consulta de documentos laborales ACCOUNTING (TASK-153)**
- `getEmployeeDocuments` exige identidad derivada de sesión firmada antes de consultar. Una consulta por ExpedienteID valida ownership/ámbito antes de enumerar y normaliza recursos ajenos a RESOURCE_NOT_FOUND para evitar revelar existencia.
- La lectura usa `getSheetByName` y no crea hojas; exige el esquema exacto de DocumentosLaborales. Filas sin DocumentoID/ExpedienteID o con DocumentoID duplicado se omiten; la autorización se resuelve una vez por expediente y filtros de categoría no conceden acceso.
- El contrato `accounting-departmental-resource-access.test.js` cubre ámbito DEP-A/DEP-B, autoservicio, institutionWide, spoof de identidad, identidad inválida, anti-enumeración, IDs duplicados, encabezados incorrectos y hoja ausente sin escrituras.
- Verificación local: 8 escenarios V8 aislados PASS; parseo completo Code.gs/test PASS. Node CLI NOT RUN; CI Department Scope run 43341736674: Department Scope, Internal Responsibility RBAC, ACCOUNTING departmental import, USER migrated ownership y ACCOUNTING departmental resource access PASS; el workflow falla después en user-role-membership-contract.test.js:119 porque verifySessionToken(foreignLegacy) devuelve null y el test lee .role (fallo conocido y previo a C1.661). Identity mapping run 43341736657 SUCCESS. Apps Script/Sheets real BETA-FUNC-039 Pendiente beta. No se usaron datos reales.
- **Estado:** Pendiente.

**Addendum C1.662 — consulta de contratos laborales ACCOUNTING (TASK-153)**
- `getEmployeeContracts` exige identidad de sesión firmada y valida ámbito/ResourceOwnership por ExpedienteID. Las consultas específicas ajenas responden RESOURCE_NOT_FOUND; los listados generales filtran cada expediente según el ámbito autorizado.
- Se incorpora la acción a `resourceScopeActions` y a la excepción de autoservicio Empleado. La lectura usa `getSheetByName`, valida los esquemas de ExpedientesLaborales/ContratosLaborales y excluye ContractID duplicados, ExpedienteID ambiguos/inexistentes y mapeos UserID→ExpedienteID ambiguos.
- El contrato `accounting-departmental-resource-access.test.js` cubre DEP-A/DEP-B, institutionWide, autoservicio, identidad falsificada/inválida, anti-enumeración, duplicados, esquema y hoja ausente sin escrituras.
- Verificación local: 12 escenarios V8 aislados PASS; parseo completo Code.gs/test PASS. CI final: Department Scope run 43342801024 ejecuta y aprueba el paso ACCOUNTING departmental resource access (incluye C1.662), además de Department Scope, Internal Responsibility RBAC, ACCOUNTING departmental import y USER migrated resource ownership. El workflow global termina FAIL después en user-role-membership-contract.test.js:119: verifySessionToken(foreignLegacy) devuelve null y el test accede a .role; mismo fallo ya observado antes de C1.662, no atribuible al cambio. Por el fallo posterior, pasos siguientes —incluido syntax-check global— quedan SKIPPED. Identity mapping run 43342801000 SUCCESS. Apps Script/Sheets real BETA-FUNC-040 Pendiente beta.
- **Estado:** Pendiente.


