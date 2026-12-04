## C1.416 — Clasificación y precedencia de AUD-NG-007

- AUD-NG-007 se reclasifica de PM-00 provisional a PM-03 (Integración, procesos y eventos).
- La fase se determina por su rol como capacidad transversal de timeout/abort en `fetchApi`, no como una prueba final PM-08.
- **Dependencia de planificación existente:** TASK-429 (PM-05) consume AUD-NG-007; por tanto, AUD-NG-007 debe quedar antes de TASK-429 para respetar la secuencia PM.
- Evidencia actual: `js/api.js` SHA `c54d23ad1fc84add9e204a0233d824a2bfcc8ed3`. El parámetro `options.timeout` no se aplica; el timer se fija en 60000 ms y el `catch` no lo limpia antes de reintentar.
- Estado AUD-NG-007: Pendiente. Sin cambios de código, sin pruebas ejecutadas y sin auditoría duplicada.
===============================================================================

===============================================================================
## C1.417 — Resolución AUD-NG-096: estado histórico de TASK-050
- AUD-NG-096 se cierra como tarea documental PM-00; TASK-050 no cambia de estado.
- Commit histórico `40c9e15f85224f716d0ddfa597b72e1142ed0191`, blob Dirección `bd6b1e573e3eda36e34af2a8c83f0483673026a0`: encabezado TASK-050 `[X]`, estado interno `[ ] Pendiente`.
- HEAD previo `b055ecf685ad7a6a2d18bd11323767dd772bbe76`, blob Dirección `0f82e33a8c62a4bb31b9b1280d10d0838f213c94`: encabezado `[ ]`, estado `[ ] Pendiente`; ocho criterios permanecen sin marcar.
- Se añade nota aditiva al bloque TASK-050; preservado el histórico. AUD-NG-091…096 siguen vinculadas. Solo AUD-NG-096 se marca Completada.
- Sin cambios funcionales ni auditoría duplicada.
===============================================================================

===============================================================================
## C1.418 — Reconciliación de TASK-637 / inventario integral
- Tree de partida HEAD `9ad4b2ed33ea07fa0f63e5fe90f1d01cee8d9be1`, no truncado, 1.051 blobs.
- Inventario C1.299: 1024 filas parseables; 27 rutas omitidas; 31 rutas con tamaño/SHA obsoletos.
- Inventario C1.418: 1.051 rutas únicas; 0 omitidas; 0 extras; 0 discrepancias de SHA/tamaño en los 1.050 archivos externos al inventario; SELF con tamaño UTF-8 exacto.
- `index.html` conserva SHA `cd742047cdc4948259dd721119429b04f78330ca`. Resumen funcional por área recalculado.
- TASK-637 queda Completada; los snapshots C1.299 se conservan como historial. No se modificó código, rutas fuente ni datos productivos.
===============================================================================

===============================================================================
## C1.419 — Triage PM-00 y orden topológico

- TASK-279 → PM-03; dependencia de autorización: AUD-NG-128 PM-01; no iniciar TASK-279 hasta verificarla.
- TASK-680 → PM-04; depende de F8-TASK19/20 PM-02 y F8-TASK22 PM-04. Espacios/roles configurables por institución; no se requiere organigrama/documentación institucional para motor genérico y pruebas sintéticas (§10.83).
- TASK-681 permanece PM-03 con F8-TASK21 PM-02 y F8-TASK23 PM-01.
- TAREA-10/13 son agregados: AUD-NG-165 PM-01 y AUD-NG-168 PM-05 tienen clasificación propia.
- Veintidós IDs solo contienen encabezados, sin objetivo/dependencias/criterios; excluidos de cola ejecutable conforme §6.1, no completados.
- PM-00 queda sin trabajo ejecutable; PM-01 habilitada.
===============================================================================

===============================================================================
## C1.420 — AUD-NG-128: bypass de tickets y reglas de automatización

- Fuente actual backend/user-service/Code.gs blob 85d12dad06826fdc37660f47d92e6976ff28bfe7.
- validateRolePermission autorizaba incondicionalmente submitProblemTicket/getProblemTickets/replyProblemTicket/configureAutomationRules. Los handlers de tickets ya usan _verifiedUserId y filtran propiedad; configure/getAutomationRules ya tenían guardias internas de roles. Se precisa el hallazgo sin afirmar que esos controles internos faltaban.
- Política explícita: cuenta activa autenticada crea/lee/responde sus propios tickets; atención de tickets ajenos y reglas de automatización solo para Administrador/Desarrollador/Director.
- Se centraliza TICKET_ADMIN_ROLES_; se retiran las acciones del bypass incondicional. Otros bypasses no incluidos en AUD-NG-128 quedan fuera de alcance.
- Prueba contractual añadida en tests/security/problem-ticket-authorization.test.js. Pendiente ejecución/CI y Code Review.
===============================================================================
===============================================================================
## C1.421 — Cierre AUD-NG-128

- La política de autorización central se valida: cuenta activa con sesión verificada puede gestionar sus propios tickets; identidad de autor/lector/respondedor procede de claims; ticket ajeno requiere rol administrativo; reglas de automatización solo Administrador/Desarrollador/Director.
- Pruebas dinámicas con hojas simuladas: listado propio, ocultación de nota interna, acceso administrativo, rechazo de respuesta cruzada sin escritura, respuesta del titular, respuesta administrativa y submit con userId falsificado conservando el ID verificado.
- Pruebas de autorización central: sesión ausente/inactiva denegada; rol estudiante/docente no puede leer/configurar reglas; Director sí.
- Sintaxis de Code.gs y test aprobada. El test contractual ejecutado en entorno JS aislado con shim compatible; no se reportaron checks CI.
- AUD-NG-128 Completada en el alcance local/contractual; no se certifica Apps Script desplegado ni datos productivos.
===============================================================================
===============================================================================
## C1.422 — AUD-NG-001: transporte de identidad desde sesión persistida

- Se verificó que js/auth.js ya conserva result.data.sessionToken/result.sessionToken en currentUser.
- Brecha vigente en js/api.js: el token persistido solo se inyectaba si el payload no incluía sessionToken/authToken/token; requesterUserId/requesterRole también podían ser aportados por el consumidor.
- Se corrige para que, en acciones protegidas, el token y requester* procedan de currentUser y se eliminen credenciales alternativas; sin sesión local se eliminan todos esos campos.
- loginUser/registerUser/requestPasswordRecovery/resetPassword quedan excluidas para preservar el flujo de autenticación y el token de recuperación.
- Se añade prueba dinámica de prioridad de sesión, eliminación de suplantación, no mutación del payload y preservación del token de recuperación.
- AUD-NG-001 permanece En ejecución hasta prueba/revisión.
===============================================================================
===============================================================================
## C1.423 — Cierre AUD-NG-001

- login persiste el token firmado; fetchApi siempre reemplaza las credenciales de payload por la sesión persistida en acciones no-bootstrap, y elimina credenciales/requester* si no hay sesión local.
- requesterUserId/requesterRole se derivan de currentUser; el payload original no se muta.
- resetPassword conserva el token de recuperación y no recibe la sesión anterior.
- Test dinámico: token persistido prevalece sobre sessionToken/authToken/token falsos; requester* falsificados reemplazados; sin sesión se eliminan credenciales; resetPassword conserva capability.
- Flujo doPost USER probado con getUserVerifiedRole/validateRolePermission reales y verifySessionToken simulado: operación protegida con token válido deriva U-REAL; sin token o token inválido devuelve AUTH_PERMISSION_DENIED.
- Cinco servicios backend inspeccionados: verificación de token firmado y respuesta AUTH_PERMISSION_DENIED ante autorización fallida.
- Todas las aserciones pasaron en entorno JS aislado con shim compatible. GitHub no reportó checks CI; no se ejecutó Apps Script productivo. AUD-NG-001 Completada en alcance local/contractual.
===============================================================================
===============================================================================
## C1.424 — Cierre AUD-NG-003: expiración de sesiones

- Revalidación de verifySessionToken en USER, ACADEMIC, ACCOUNTING, TASK y EXAM.
- Los cinco servicios exigen iat/exp como enteros seguros, exp > iat, expiración futura, lifetime <= 86400 segundos, tolerancia acotada de iat futuro y claims userId/role/sessionId completos.
- USER genera iat/exp numéricos con lifetime exacto de 86400 segundos.
- Prueba tests/security/session-token-expiry.test.js: diez escenarios por servicio (50) más generación; todas las aserciones pasaron en entorno JS aislado con shim compatible.
- Firma HMAC y datos de usuario simulados; sin Apps Script productivo ni checks CI reportados. AUD-NG-003 Completada en alcance local/contractual.
===============================================================================
===============================================================================
## C1.425 — Reparación de integridad documental

- Se detectó que el commit C1.424 desplazó contenido entre pendientes/Otros/Pendientes.md, Plan Maestro, MapaDependencias, changueslogs y Checkpoints.
- Los blobs autoritativos se restauraron desde el padre C1.423: backlog 86565f2af67bc55f74637cadc300797c8f9d6366; Plan Maestro 0ad235951fec2ddb14f83a153ba5c7fc89f0a483; Mapa b3d2e732728d81a1fca378040644da145fbad21e; changueslogs eb0fba4bf7c57c9d9dc962fa5f933e343b9f0299; checkpoint 915534b05136b30549301e3ba55754694e92c5de; índice e1e641700e677defe9421e460cc7fb3f5f163de6.
- Se reaplicó C1.424 en las rutas correctas: AUD-NG-003 cerrada, prueba de expiración añadida, mapa/log/checkpoint/índice actualizados.
- C1.425 es el registro correctivo autoritativo; no se modificó código ni la rama base.
===============================================================================
===============================================================================
## C1.426 — Cierre AUD-NG-004: secreto HMAC y rotación

- USER/ACADEMIC/ACCOUNTING/TASK/EXAM obtienen AUTH_TOKEN_SECRET de Script Properties; longitud mínima 32; error de lectura o propiedad ausente/corta produce fallo cerrado.
- No existe derivación desde SPREADSHEET_ID en getAuthTokenSecret.
- Test hmac-secret-config.test.js: configuración válida, ausente, corta, error de propiedades, aceptación clave activa, rechazo de firma antigua después de rotar y aceptación de firma nueva en cinco servicios; generación USER cambia firma.
- Runbook Auditoría/PROTOCOLO_ROTACION_AUTH_TOKEN_SECRET.md documenta generación CSPRNG, Script Properties por servicio, rotación coordinada e invalidación de sesiones/envelopes.
- Pruebas ejecutadas en entorno JS aislado con shim compatible; HMAC/Script Properties simulados. No se verificaron valores productivos ni checks CI.
- AUD-NG-004 Completada en alcance de código/documentación/pruebas locales.
===============================================================================
===============================================================================
## C1.427 — TASK-153: motor genérico de propiedad departamental

- T153-S01 se limita a datos institucionales reales; no bloquea el motor genérico.
- USER incorpora ResourceOwnership, registerResourceOwnership protegido por permiso dinámico MatrizPermisosRoles y assertRecordOwnership fail-closed.
- InstitutionID se deriva del contexto verificado, no del payload. DepartmentID se valida contra ámbitos activos; institutionWide solo aplica dentro de la misma institución.
- No se codifican nombres de departamentos ni cargos.
- Pruebas sintéticas cubren ámbito propio, acceso institucional global, aislamiento entre instituciones, payload spoof, permiso dinámico, registro fuera de ámbito, propiedad ausente y duplicada.
- TASK-153 sigue En ejecución: falta integración transversal y referencias compartidas interdepartamentales.
===============================================================================


## Seguimiento TASK-153 — C1.428
- PM-01 / P0 continúa en ejecución. El registro USER `ResourceOwnership` se consume ahora desde ACADEMIC y ACCOUNTING para expedientes estudiantiles, documentos/solicitudes vinculadas, expedientes laborales y comprobantes de pago.
- Los endpoints preservan autoservicio autenticado de estudiante/tutor/empleado; el acceso de personal, incluido alcance institucional global, exige propiedad activa única y DepartmentID no vacío.
- La restauración de versiones académicas queda protegida por identidad, propiedad del documento y correspondencia documento-versión.
- No se añade dependencia nueva ni se altera la posición de TASK-153. T153-S01 no bloquea el motor genérico.
- Siguiente tramo de implementación: `backend/task-service/Code.gs` y `backend/exam-service/Code.gs`, con sus contratos de seguridad; después auditar DEVELOPER y los recursos institucionales/solicitudes de firma. Reutilizar AUD-NG-002 y los informes existentes, sin duplicar hallazgos.
- Referencias compartidas, operación granular, normalización de errores/listados, importaciones y E2E permanecen pendientes.


## Seguimiento CI TASK-153 — C1.429
- Department Scope Contract: éxito, run 42839462181. Identity mapping and transport security: éxito, run 42839462098.
- Task-Service security local contracts: fallo, run 42839462129. La causa identificada es una aserción de test desactualizada sobre la forma literal de declarar el allowlist administrativo; el código usa TICKET_ADMIN_ROLES_ y getUserVerifiedRole(payload). El fallo ya se reproducía en commits anteriores a C1.428.
- Se corrige el contrato, no el control de producción. Rerun pendiente. La integración de ResourceOwnership en TASK sigue siendo el siguiente tramo técnico.


## Seguimiento C1.430 — TASK-153 / CI Task-Service
- HEAD verificado: d0d01c8d; commit: fix(security): honor institution-wide ownership assignment scope.
- El alcance institucional global puede seleccionar un DepartmentID de la misma institución para registrar ResourceOwnership; se mantiene la exigencia de departamento no vacío y permiso dinámico.
- Task-Service security local contracts: éxito, run 42846982461. Task-Service backup and restore contract: éxito, run 42846982439.
- TASK-153 sigue En ejecución. Próximo tramo: endpoints de lectura/mutación TASK, luego EXAM y aplicabilidad DEVELOPER; referencias compartidas, permisos granulares, filtros/importaciones y E2E pendientes.


 
## C1.641 — T153-S01: revalidación de inventario de catálogos
- USER `manageDepartmentPositions` sigue creando `CatalogoDepartamentos` con `deptId/nombre/jefaturaUserId/estado/fechaCreacion`; no incluye InstitutionID/jerarquía y no se encontró consumidor productivo como fuente canónica.
- ACADEMIC `assignDepartmentHead` crea/actualiza `DepartamentosAcademicos` con `DepartamentoID/Nombre/JefeUserId/Estado/FechaActualizacion/AutorizadoPor`; no valida IDs contra USER ni incorpora InstitutionID/jerarquía.
- ACADEMIC `getDepartmentAcademicPlanning` consume esa hoja; ACCOUNTING `resolveEmployeeDepartmentId_` la consulta por ID/nombre y mantiene fallback textual para expedientes laborales.
- No se encontró FK/crosswalk entre catálogos. `AsignacionesAmbitosRoles` y `ResourceOwnership` contienen DepartmentID pero no constituyen catálogo canónico.
- Resultado: no fusionar ni migrar. T153-S01 queda pendiente de autoridad/correspondencia verificable por institución; T153-S03/S04 dependen de ello. T153-S02 ya está completada por C1.640.
