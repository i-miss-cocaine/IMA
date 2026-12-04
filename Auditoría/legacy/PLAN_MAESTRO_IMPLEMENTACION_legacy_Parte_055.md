<!-- Plan Maestro original; parte 055/071; offsets Unicode [883562,899996); contenido original contiguo. -->

- **Trazabilidad:** TASK-153 / PM-01; AUD-NG-140 / REQ-EXP-014; continuidad de C1.671 / AUD-NG-391.
- **Alcance:** integrar en el modal existente de autoservicio del dashboard de RR. HH. el listado de periodos y la descarga de boletas PDF privadas; no se reimplementa la generación/recuperación backend ya verificada.
- El listado usa getStaffPayrollReceipt; la recuperación usa getPayrollReceiptPDFFile cuando la boleta ya tiene archivo y recurre a generatePayrollReceiptPDF cuando aún no existe o el archivo recuperable requiere regeneración. El backend aplica claims, ownership y ámbito. La respuesta Base64 se valida por firma PDF y se convierte en Blob application/pdf; el helper sanea el nombre, dispara la descarga y revoca la URL temporal. Los datos del listado se renderizan con nodos DOM/textContent.
- **Archivos:** backend/accounting-service/Code.gs; dashboard-recursos-humanos.html; js/hr-payroll-pdf.js; tests/security/accounting-departmental-resource-access.test.js; .github/workflows/department-scope-contract.yml; beta_test.txt; Auditoria.txt; changueslogs.txt; Plan Maestro; checkpoint e índice.
- **Commits de implementación/verificación:** 426108abcdc5a50826167a53afea0bb06ef61999 (UI, helper y permisos de lectura de nómina); d740e2597f8fb7ef266585d2c49d0c6589a06c2c (alineación de aserciones estáticas del contrato ACCOUNTING).
- **Verificación CI:** run 43359108246 Identity mapping and transport security **SUCCESS**. Run 43359108272: contratos anteriores PASS y ACCOUNTING falló por una primera expectativa estática desactualizada, corregida en d97b993. Run 43359194452 detectó una segunda expectativa antigua de la allowlist, corregida en d740e259. Ambas ejecuciones son fallos de contrato estático, no regresiones funcionales. Run 43359254980: Department Scope, Internal Responsibility RBAC, ACCOUNTING departmental import, USER migrated ownership y ACCOUNTING departmental resource access **PASS**; este último ejecutó las pruebas nuevas de listado/recuperación/descarga PDF. El workflow global falla después en User Role Membership contract línea 119 (verifySessionToken(foreignLegacy) devuelve null y el test lee .role), incidencia heredada documentada desde C1.665; pasos posteriores SKIPPED.
- **Prueba local:** node --check y contrato aislado del helper js/hr-payroll-pdf.js **PASS** con mock de navegador: firma %PDF-, Base64, MIME application/pdf, nombre saneado, click/limpieza del anchor, revocación URL y rechazo de respuesta/firma inválidas. Checkout completo local NOT RUN por DNS al resolver github.com. El contrato del repositorio se ejecutó en runner Node.js 24 y terminó PASS.
- **Límites:** navegador real y Apps Script/Google Drive desplegados NOT RUN; BETA-FUNC-049 (backend PDF) y BETA-FUNC-050 (UI descarga) Pendiente beta. Sin despliegue ni datos reales.
- **Estado:** Pendiente.



### C1.673 — TASK-153 / AUD-NG-140 — historial de asistencia en autoservicio (sesión IMA-EXEC-20261112-1754Z-03)
- **Base de continuidad:** C1.672-R1; HEAD inicial c149f321ee41e567cbf54f99617ff97a11df0884; rama NG_beta_0.0.0.1_work. La rama base permanece en 44d9891132332e692dbe2ba8602b41f50a508a59.
- **Alcance único:** integrar la consulta existente getStaffAttendanceLogs en la pestaña de autoservicio del empleado. No se modificó backend ni se amplió el alcance de registro/corrección de asistencia.
- **Implementación:** pestaña “Mi Asistencia”, carga al seleccionar la pestaña y botón Actualizar. El cliente consulta primero getEmployeeSelfServicePortal, toma data.effectiveUserId devuelto por el servicio con identidad firmada y lo pasa como empleadoId a getStaffAttendanceLogs; así RR. HH. queda limitado al expediente del autoservicio y no solicita el conjunto de asistencia de todo su departamento. Renderiza fecha, entrada, salida, estado, tardanza y observaciones usando nodos DOM/textContent.
- **Seguridad y estados UI:** no se envían tokens ni identidad desde controles del cliente; el ID objetivo se deriva de la respuesta autenticada del backend. Se cubren respuesta exitosa, colección vacía, error de autorización y texto no confiable que debe permanecer inerte.
- **Archivos de implementación/prueba:** dashboard-recursos-humanos.html, tests/security/accounting-departmental-resource-access.test.js, beta_test.txt (BETA-FUNC-051).
- **Commits:** f54fb20748b5e2074442dca4f0b9447447337e39 (UI/contrato beta/pruebas); c149f321ee41e567cbf54f99617ff97a11df0884 (corrección de alcance a identidad verificada).
- **Verificaciones:** función cliente extraída del HEAD y ejecutada en harness aislado V8: parseo PASS; identidad efectiva enviada al endpoint PASS; renderizado PASS; estado vacío PASS; error PASS; observaciones XSS tratadas como texto PASS. Archivo de contrato parsea PASS. Se reutiliza la evidencia vigente del backend getStaffAttendanceLogs: ACCOUNTING resource access contract PASS en CI run 43353897445 (C1.669); el backend no cambió en esta iteración. Workflow CI para los commits de esta iteración: NOT RUN (no se generó workflow run ni status check por el mecanismo de actualización de ref); suite completa Node del repositorio NOT RUN. Navegador real y Apps Script/Sheets desplegados NOT RUN; BETA-FUNC-051 Pendiente beta.
- **Revisión:** diff limitado a los tres archivos indicados; sin cambios de rama base. No se declara PASS para la suite completa ni para beta.
- **Estado:** Pendiente.
- **Siguiente tarea elegible:** revisar el siguiente callsite/requisito independiente pendiente de TASK-153/AUD-NG-140 en Plan Maestro y backlog; no iniciar en este checkpoint.


### C1.674 — TASK-153 / T153-S02 — corrección del fixture del contrato User Role Membership
- Se corrigió el harness de tests/security/user-role-membership-contract.test.js: se simula PropertiesService para que isSessionRevoked_ pueda comprobar correctamente el ledger no inicializado cuando la hoja SesionesRevocadas no existe.
- Commit: ab5ce7b84b1c8ed9a1c36e6ceaaa16dc8880e69d. No se modificó lógica productiva.
- Ejecución local y CI: NOT RUN; checkout bloqueado por DNS y el commit no presenta workflow run/status checks. No se declara PASS.
- Estado: corrección publicada pendiente de ejecución del contrato. Siguiente acción: ejecutar el test focalizado en Node.js 24 y corregir fallos reproducibles.


### C1.675 — TASK-153 / T153-S02 — verificación focalizada User Role Membership
- Contrato tests/security/user-role-membership-contract.test.js ejecutado en GitHub Actions con Node.js 24.22.2: PASS (run 43362842576).
- El harness se completó con el mock de revocación de sesión para switchActiveRole y con el helper/constantes isSessionRevokedInSharedLedger_ para validar tokens en los cuatro microservicios. No hubo cambios de lógica productiva.
- El paso se movió antes de Accounting Departmental Resource Access en el workflow para que un fallo ajeno no impidiera ejecutar el contrato objetivo.
- El workflow global terminó FAILURE después del PASS objetivo: accounting-departmental-resource-access.test.js:706 falla en verifyAttendanceClientRendering (mensaje de error de historial frente a mensaje de un registro disponible). Se registra como fallo independiente, no resuelto en esta tarea.
- T153-S02 queda verificada en el alcance del contrato automatizado. Suite global, navegador real y Apps Script/Sheets desplegados no quedan certificados por este resultado.
- Siguiente tarea: seleccionar el siguiente requisito independiente pendiente de TASK-153/AUD-NG-140; tratar el fallo de ACCOUNTING en una iteración separada.


### C1.676 — TASK-153 / AUD-NG-140 — cierre de contratos ACCOUNTING, ACADEMIC, USER y TASK
- Se corrigió el contrato de renderizado de Mi Asistencia: las aserciones de payload ya no comparan directamente objetos de distintos VM realms; se serializan de forma determinista. Se captura el error real del cliente para que una excepción del harness no se oculte como fallo genérico de UI.
- Se corrigió un defecto real de autorización de tutores en ACADEMIC: el ámbito del estudiante vinculado se resolvía usando claims del tutor, lo que provocaba mismatch de identidad. Ahora se verifica la sesión del tutor de forma independiente, se exige relación/AccesoPortal activos y mapping ResponsableID→PersonaID único, y se deriva el scope desde la identidad/membresía activa del estudiante. Se valida también la institución del tutor cuando su sesión lleva membresía.
- El acceso delegado falla cerrado ante membresía del estudiante no activa/futura/vencida/ambigua, rol no configurado, mapping ambiguo, ownership inexistente/inactivo/duplicado/ajeno o departamento no resuelto. Se conserva compatibilidad legacy solo cuando no existen registros de membresía para ese estudiante en la institución y el esquema de ámbitos es legacy.
- Los contratos ACADEMIC se ampliaron con escenarios positivos/negativos de tutor, scope del estudiante, membresía activa/revocada/ambigua, institución, ownership y mapping duplicado. El harness ACADEMIC y el harness TASK ahora cargan el helper compartido de scope y usan encabezados canónicos. Los harnesses USER incorporan revocación/PropertiesService y el estado legacy de membresías, además de encabezados canónicos en el contrato de firma.
- **Archivos:** backend/academic-service/Code.gs; tests/security/accounting-departmental-resource-access.test.js; tests/security/departmental-resource-access.test.js; tests/security/academic-student-expediente-ownership.test.js; tests/security/user-service-signature-ownership.test.js; tests/security/task-service-security-contract.test.js; tests/security/task-service-resource-ownership.test.js; beta_test.txt.
- **Verificación Department Scope:** GitHub Actions run 43364730161, Node.js 24.22.2, SUCCESS; todos los pasos del workflow completados: contratos Department Scope, Internal Responsibility RBAC, ACCOUNTING import/resource access, USER migrated ownership/role membership/signature ownership, ACADEMIC department/student expediente/admission, generic ResourceOwnership ABAC, sintaxis Apps Script, voucher privado y sintaxis de clientes/helper PDF.
- **Verificación Task-Service:** GitHub Actions run 43364715823, Node.js 22.23.4, SUCCESS; task-service-security-contract y task-service-resource-ownership PASS.
- **Verificación local aislada:** Node.js 22.16.0; contrato focal del scope delegado tutor-estudiante PASS (membresía activa, revocada, ambigua, institución no coincidente, token inválido y fallback legacy); node --check del harness PASS. Checkout local completo NOT RUN por indisponibilidad de red/DNS hacia github.com. No se declara ejecución local completa.
- **Beta:** BETA-FUNC-052 agregado a beta_test.txt; Pendiente beta, no bloquea la aprobación local. BETA-FUNC-051 permanece Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente tarea:** continuar con el siguiente requisito independiente pendiente de TASK-153/AUD-NG-140.



### C1.677 — AUD-NG-140 / REQ-EXP-014 — cierre de implementación y verificación
- Se concilia el alcance de identidad verificada, autoservicio, asistencia y recibos de nómina con las implementaciones C1.669–C1.673 y la corrección/validación C1.676.
- Department Scope run 43364730161 SUCCESS en Node.js 24.22.2 (19 pasos completos), incluido el contrato ACCOUNTING de autoservicio, historial de asistencia, generación/recuperación PDF y cliente; Task-Service run 43364715823 SUCCESS en Node.js 22.23.4.
- El harness local disponible en Node.js 22.16.0 y su node --check pasan. La suite completa en checkout local no se ejecutó por fallo DNS hacia github.com. Los workflows ejecutaron los contratos Node pertinentes en runners aislados.
- BETA-FUNC-050/051 siguen Pendiente beta para navegador y Apps Script/Sheets/Drive desplegados; no bloquean el cierre de código conforme a NDASC.
- **Estado:** Pendiente.



### C1.678 — TASK-153 / T153-S03 — aislamiento de getStudentEnrollments
- **Defecto:** la puerta general de sesión/rol no bastaba; el handler confiaba en payload.userId y leía Matriculas sin validar la relación del actor con el expediente.
- **Implementación:** actor firmado; estudiante limitado a actor.userId; tutor condicionado a estudiante activo y relación/AccesoPortal; personal condicionado a ámbito y ownership del expediente. Resolución única de UserID/PersonaID, estudiante y expediente; esquema canónico; exclusión de MatriculaID duplicado; lectura sin crear hojas; errores de denegación anti-enumeración.
- **Contrato:** self, userId spoof, tutor vinculado/no vinculado, staff propietario/cruce departamental, identidad inválida, mapping ambiguo, expediente duplicado, matrícula duplicada, filtro de período, schema inválido y hoja ausente.
- **CI:** Department Scope 43366522801 SUCCESS en Node.js 24.22.2; Task-Service 43366522824 SUCCESS. Nuevo contrato de matrículas confirmado en el log del primero.
- **Límite:** checkout completo local no disponible por DNS; no se declara suite local completa. No hubo despliegue ni acceso a datos reales. BETA-FUNC-053 queda Pendiente beta.
- **Siguiente:** revisar getStudentEnrollmentHistory como endpoint separado; no se presume cubierto por este cambio.


### C1.688 — TASK-153 / T153-S05 — consumidor ACADEMIC de referencias documentales auditadas
- **Continuidad:** sesión IMA-EXEC-20261113-1205Z-01; checkpoint anterior C1.687; HEAD inicial de este incremento abac5afaf065f11f50dd203dff893473769b14d7; rama NG_beta_0.0.0.1_work; rama base 44d9891132332e692dbe2ba8602b41f50a508a59 sin cambios.
- **Alcance:** integración del endpoint existente getStudentDocuments con la autorización central USER solo para una consulta explícita de un expediente estudiantil, cuando la comprobación normal de ownership deniega exclusivamente por RESOURCE_SCOPE_DENIED. No se habilitan listados, solicitudes de admisión ni el expediente completo.
- **Transporte:** ACADEMIC construye un sobre HMAC-SHA256 dirigido a USER usando IMA_USER_SERVICE_URL HTTPS e IMA_DEPARTMENT_REFERENCE_HMAC_SECRET; envía la sesión firmada, EXPEDIENTE_ESTUDIANTE, campos y documentos solicitados. Rechaza respuesta HTTP no exitosa, JSON inválido, autorización no positiva, ausencia de requiresStandardAuthorization o divergencia de allowlists/IDs/auditEventId/GrantID.
- **Entrega limitada:** la ruta de referencia requiere expediente único, documentos pertenecientes al expediente, IDs sin duplicados y campos dentro de la allowlist técnica segura. Devuelve solo documentoId y los metadatos aprobados; nunca DriveFileId/DriveUrl, historial, observaciones, expediente completo ni contenido. Se conserva el RBAC ordinario del dispatcher y el flujo existente del mismo departamento. Lecturas ya no crean hojas ausentes.
- **Archivos de código/prueba/CI:** backend/academic-service/Code.gs; tests/security/academic-department-reference-consumer.test.js; .github/workflows/department-scope-contract.yml. BETA-FUNC-063 registrado en beta_test_Parte_0002.txt; beta_test.txt apunta a la continuación por superar 180.000 caracteres.
- **Commits:** implementación a0e902a773aa1fedec42329e6796a0302a43b297; contrato 7c4fe208d16062d1c0352388ca3dec2b04f9bff6; workflow 73feaacb4fe5378cb87c01a18afb99807fb636ba.
- **Pruebas:** se añadió contrato Node con 17 escenarios (HMAC, destino/acción, allowlists exactas, fallo cerrado, HTTP/JSON inválido, secreto/URL ausentes o inválidos, no enumeración, ausencia de Drive/historial y compatibilidad same-department). **NOT RUN local:** el checkout Node está bloqueado por DNS al resolver github.com. **CI:** al verificar el commit 73feaacb, combined status y workflow-run lookup no devolvieron checks/runs; no se declara PASS ni se afirma que Actions ejecutó el nuevo contrato. La sintaxis del archivo completo está incluida en el workflow, pendiente de resultado observable.
- **Code review:** diff focalizado en getStudentDocuments y helper nuevo; la rama base no se modifica. La autorización USER se consulta solo ante denegación de ownership, no ante fallos de identidad/esquema/propiedad ausente; las referencias no se usan para búsquedas o mutaciones. La integración no activa configuración ni secretos productivos.
- **Beta:** BETA-FUNC-063 Pendiente beta. Requiere ambos servicios desplegados y secreto coincidente configurado; no es bloqueo de implementación conforme a NDASC.
- **Estado:** Pendiente.
- **Siguiente acción elegible:** obtener evidencia ejecutada del contrato ACADEMIC en Node/Actions; después integrar un consumidor ACCOUNTING apropiado y la superficie de configuración/administración sin exponer contenido ni habilitar acceso por defecto.


