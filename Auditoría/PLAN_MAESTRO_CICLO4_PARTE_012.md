# Plan Maestro IMA — Ciclo 4, parte activa 012
**Migración de matriz de aceptación original TASK-153 (C3.080).** El texto se preserva íntegro; los estados PASS históricos no son cierres vigentes del Ciclo 4. Fuente normativa: NDASC 1.11.

---

# Matriz de aceptación — TASK-153 — C3.080

**Rama:** `NG_beta_0.0.0.1_work`  
**Fuente:** seis criterios originales preservados en `RECUPERACION/Pendientes_RECUPERADO/Parte_033.md` y `Parte_034.md`; copia operativa `pendientes/Dirección/Pendientes_legacy/Parte_005.md`.  
**Regla de cierre:** TASK-153 no se cierra por contratos aislados; cada criterio requiere evidencia de dominio y entrada pública. La prueba beta real queda separada.

| Criterio | Contratos de dominio existentes | E2E C3.080 | Estado |
|---|---|---|---|
| 1. Manipular IDs no permite leer recursos de otro departamento | ACADEMIC admission/document scope; ACCOUNTING employee ownership/document scope; TASK delegated student scope/task mutation integrity; EXAM resource ownership; USER signature ownership | C3.082 E2E por doPost/handlers reales TASK/EXAM: IDs de estudiante falsificados, ownership cruzado/ausente/duplicado/inactivo, cross-tenant, no mutación ajena | E2E TASK/EXAM PASS; ACADEMIC/ACCOUNTING cubiertos en criterios locales; USER signature pendiente |
| 2. Endpoints directos aplican las restricciones de la UI | role-scope-consumers; session-context-reuse; guards específicos por servicio | USER, ACADEMIC, TASK y EXAM rechazan antes de dispatch; ACCOUNTING propaga RESOURCE_SCOPE_DENIED desde el handler | E2E endpoint PASS al validar CI |
| 3. Búsquedas/listados no revelan recursos no autorizados | academic-admission-list-scope; user-directory-department-scope; user-global-omnibox-search-scope; task-service-delegated-student-scope; exam-grade-distribution-student-ownership; accounting-operational-read-scope | No se simula todavía el dataset completo a través de todos los routers | Contrato PASS; E2E pendiente |
| 4. Referencias compartidas solo exponen metadata autorizada y revocación inmediata | department-reference-local-authorization; department-reference-local-management (USER legacy aislado) | C3.081 ejecuta grant→read metadata→revoke→read denegada en ACADEMIC/ACCOUNTING; incluye política estricta, campo y documento fuera de allowlist | E2E local PASS; USER interservicio excluido por NDASC 1.8 §17.8; beta NOT RUN |
| 5. Descarga, firma y exportación respetan el ámbito | academic-student-document-secure-stream; accounting-employee-document-download; accounting-payroll-receipt-download; user-document-delivery-permission; user-signature-document-ownership; task141-document-access-hardening | C3.084 TASK preview PASS; C3.085 ACADEMIC stream PASS; C3.086 ACCOUNTING downloads PASS; C3.087 USER attachments/signature PASS; C3.088 USER outbox/open PASS | TASK + ACADEMIC + ACCOUNTING + USER attachments/signature/outbox/open E2E PASS; USER register/retry/revoke/dispatch E2E pendiente |
| 6. Roles globales funcionan solo por permisos explícitos | role-scope-consumers; exam-resource-ownership-scope; user-global-audit-scope; user-global-leaderboard-scope; user-global-omnibox-search-scope | C3.080 prueba el gate de rol, no la matriz positiva completa de roles globales | Contrato PASS; E2E positivo pendiente |

## Alcance E2E de C3.080
- Se crea una suite separada `tests/e2e/`.
- Se ejecutan los `doPost` reales desde JSON en los cinco servicios.
- USER/ACADEMIC/TASK/EXAM: rechazo del gate antes del handler.
- ACCOUNTING: propagación de denegación del handler de lectura documental.
- No se afirma E2E de navegador, Apps Script desplegado ni red entre proyectos.

## Actualización C3.081
- ACADEMIC/ACCOUNTING: ciclo local real grant→read→revoke→read denegada PASS en `tests/e2e/department-reference-lifecycle.e2e.test.js`.
- USER conserva un endpoint heredado de autorización interservicio, pero no se usa como autoridad de los consumidores locales; no reparado ni invocado conforme a NDASC 1.8 §17.8.

## Actualización C3.082
- TASK/EXAM: `tests/e2e/task-exam-departmental-isolation.e2e.test.js` PASS en GitHub Actions `47459105136`; 1,454 PASS / 0 FAIL. Se probaron IDs falsificados, ownership cross-department/cross-tenant/ausente/duplicado/inactivo y no mutación de tareas ajenas.
- No se detectó brecha productiva en los flujos cubiertos; la lógica backend TASK/EXAM no cambió.

## Actualización C3.084–C3.086
- TASK submission preview: E2E PASS; archivos públicos, en papelera o con sharing no verificable fallan cerrado antes de emitir enlaces.
- ACADEMIC secure stream: E2E PASS; token HMAC single-use, scope/ownership real, binding, SHA-256 y lock; una autenticación por token issuance.
- ACCOUNTING: E2E PASS para documentos laborales y boletas PDF; scope/ownership real, integridad/privacidad y una identidad/permiso por request.

## Próxima cobertura
1. USER: register/retry/revoke/dispatch E2E por doPost, con revalidación post-lock y notificaciones.
2. Búsquedas/listados/importaciones: datasets completos por routers y filtros departamentales.
3. Roles globales: casos positivos y negativos por permiso explícito.


## Actualización C3.087
- USER: getAdministrativeRequestAttachment, registerDocumentSignature y createAdvancedSignatureRequest E2E por doPost PASS.
- Adjuntos: permiso de ruta reutilizado sin doble RBAC, llamada directa segura y SolicitudID duplicado rechazado antes de Drive; PDF/hash/archivo privado verificados.
- Firmas: una identidad/permiso por solicitud; scope/ownership, signer, privacidad, versión/hash y lock conservados.
- GitHub Actions 47462589326: 1,487 PASS / 0 FAIL; 16 node --check y git diff --check PASS.
- IMA Critical Data Operations 47462589388 falla solo en comparación histórica C3.020 por whitespace preexistente en archivos de auditoría no modificados; el diff del commit actual pasa.


## Actualización C3.088
- USER departmental delivery: outbox y my-outbox por doPost; apertura autenticada por destinatario.
- Corregido esquema de hoja ausente, RBAC duplicado del helper y orden de autorización antes de Drive.
- GitHub Actions 47463707586: 1,499 PASS / 0 FAIL; 16 node --check y git diff --check PASS.
- Registro, retry, revoke y dispatch, incluidas notificaciones y revalidaciones post-lock, permanecen pendientes para C3.089.


## Revalidación Ciclo 4
- Criterios 1, 2, 4 y parte del 5 conservan evidencia E2E histórica; revalidar al modificar el dominio correspondiente.
- Criterio 5 USER register/retry/revoke/dispatch se cubre ahora en tests/e2e/user-document-delivery-effects.e2e.test.js y contratos de email retry; GitHub Actions 47467262567 (1,513/1,513) y 47467387490 (1,515/1,515) PASS.
- Criterios 3 y 6 permanecen brechas E2E: búsquedas/listados/importaciones con datasets completos por router y matriz positiva/negativa de roles globales.
- Beta desplegada Apps Script/Sheets/Drive y navegador real permanece NOT RUN.
- La tarea TASK-153 global no se declara cerrada hasta satisfacer los seis criterios completos; los criterios 3 y 6 no se consideran satisfechos por la cobertura parcial existente.


## Reconciliación de AUD-NG-140 / REQ-EXP-014 — autoservicio, asistencia y boletas con identidad verificada

**Ubicación canónica:** TASK-153 / PM-01, como criterio/subrequisito de seguridad independiente.  
**Fuente:** `pendientes/Dirección/Pendientes_legacy/Parte_023.md` (AUD-NG-140); Plan Maestro histórico parte 004 y evidencias C1.672–C1.677 en partes 054–055.  
**Relación:** se vincula con los flujos de nómina/asistencia y con TASK-153; no es duplicado de TASK-007/008 (cálculo de salario e integración de novedades).

### Requisitos que deben mantenerse en la matriz
1. El autoservicio deriva actor/rol de identidad verificada (`_verifiedUserId`, `_verifiedRole`); no confía en `authRole` ni `authUserId` enviados por el cliente.
2. `recordStaffCheckIn` no acepta `empleadoId` ni horario esperado arbitrarios desde payload: la identidad del actor y el horario deben derivarse de contrato/horario autorizado. Solo RR. HH. o roles autorizados registran asistencia de terceros.
3. `getStaffAttendanceLogs` limita al empleado a sus propios registros; ausencia de ID no puede convertirse en lectura global. RR. HH. queda limitado al ámbito autorizado.
4. `generatePayrollReceiptPDF`/descarga usa identidad y ownership verificados; empleado solo accede a su boleta; el PDF debe existir, ser real, privado y no una URL ficticia o controlada por el cliente.
5. Mantener pruebas de IDOR/suplantación, cruce departamental, rol no autorizado, colección vacía, error, observaciones XSS y acceso a PDF privado.

### Evidencia histórica preservada
- **C1.672:** integración cliente de boletas PDF privadas en autoservicio; identidad firmada/ownership y descarga Base64 como Blob.
- **C1.673:** pestaña “Mi Asistencia”; obtiene `effectiveUserId` desde `getEmployeeSelfServicePortal` y lo usa para consultar `getStaffAttendanceLogs`; no envía tokens ni identidad elegida por controles del cliente; harness aislado PASS para render, vacío, error y texto XSS.
- **C1.676:** cierre de contratos ACCOUNTING/ACADEMIC/USER/TASK; corrección de harness y del scope delegado tutor-estudiante.
- **C1.677:** consolidación de identidad verificada, autoservicio, asistencia y recibos. Department Scope run 43364730161 SUCCESS (19 pasos); Task-Service run 43364715823 SUCCESS. Harness local Node.js 22.16.0 y `node --check` PASS; suite local completa NOT RUN por DNS.
- **Límites:** navegador real y Apps Script/Sheets/Drive desplegados NOT RUN; BETA-FUNC-050/051 permanecen pendientes beta. El estado del requisito continúa Pendiente de revalidación Ciclo 4; la evidencia histórica no cierra TASK-153 global.

### Clasificación de deduplicación
AUD-NG-140 es un subrequisito de seguridad de TASK-153 y un flujo relacionado con nómina/asistencia. No debe fusionarse con TASK-007/008 ni con TASK-174: esos cubren cálculo contractual, novedades económicas y amortización de préstamos, respectivamente. Reutilizar la evidencia C1.672–C1.677 y revalidar únicamente brechas/criterios pendientes, sin repetir implementación ya demostrada.


## Reconciliación de TASK-085 y TASK-346 — subrequisitos de seguridad TASK-153

### TASK-085 — Acceso seguro y temporal a documentos institucionales sensibles
**Ubicación canónica:** TASK-153 / criterio 5 (descarga, entrega y acceso documental), como subrequisito con ID de origen preservado.  
**Fuente:** `pendientes/Padre/Pendientes_legacy/Parte_001.md`; Plan Maestro histórico parte 019.  
**Relación:** se solapa con la transmisión segura de documentos TASK-153 C3.085/C3.086, pero sus criterios específicos de ciclo de vida del token se mantienen visibles.

Requisitos que deben verificarse:
1. Token HMAC firmado y ligado a `documentId`, `userId`, `operation`, `issuedAt`, `expiresAt` y nonce.
2. URL temporal de corta vigencia; el servidor valida identidad, permiso, ámbito, estado del documento y expiración antes de entregar bytes.
3. Revocación ante cambio de rol, cuenta, ownership o estado del documento; un token antiguo no conserva acceso tras perderse la autorización.
4. Cada acceso queda auditado; no exponer URL pública permanente ni confiar en identidad/operación del cliente.
5. Pruebas de token vencido, alterado, reutilizado, revocado, usuario ajeno y operación no autorizada.

**Evidencia histórica relacionada:** TASK-153 C3.085 documentó token HMAC ligado a documento/versión/usuario/sesión/operación, single-use/replay, scope/ownership, SHA-256 y archivo privado; C3.086 cubrió descargas contables con ownership, scope, hash y no entrega de bytes ante denegación. Revalidar explícitamente revocación por cambios de cuenta/rol/documento y auditoría del acceso. No crear una segunda implementación paralela.

### TASK-346 — Revisión automática de permisos obsoletos y accesos residuales
**Relación:** gobierno de privilegios relacionado con TASK-153; cotejar con AUD-NG-230 (revisión periódica de privilegios/cuentas, parte activa 009) antes de abrir implementación paralela. Mantener TASK-346 como origen hasta resolver solapamiento.  
**Fuente:** `pendientes/Padre/Pendientes_legacy/Parte_003.md`; Plan Maestro histórico parte 006.  
**Prioridad:** P1 · **Estado:** Pendiente de revalidación.

Requisitos que deben verificarse:
1. Detectar eventos de desvinculación laboral, cambio de departamento/rol, fin de contrato, egreso de estudiante, cambio de tutor legal y expiración de autorizaciones temporales.
2. Identificar permisos directos, heredados y excepcionales tanto en Drive como en la aplicación.
3. Generar alertas ante accesos incompatibles que persisten tras cambios institucionales.
4. Revocar automáticamente solo cuando la política lo autorice expresamente; casos ambiguos generan tarea de revisión para la autoridad responsable.
5. Preservar documentos, autoría e historial de auditoría del usuario desvinculado.

**Criterios de aceptación:** desvincular empleado identifica permisos documentales; cambios de rol recalculan accesos; permisos temporales expirados dejan de autorizar; la revocación no elimina documentos ni historial.

### Distinción entre subrequisitos
- TASK-085 regula tokens temporales y acceso a documentos sensibles.
- TASK-346 regula el ciclo de vida de permisos ante cambios institucionales.
- AUD-NG-140 regula autoservicio, asistencia y boletas de empleado.
Los tres se relacionan con TASK-153, pero no son duplicados entre sí. TASK-085 cuenta con evidencia parcial en C3.085/C3.086; TASK-346 permanece pendiente de evidencia de implementación. No se declara cierre global de TASK-153.


## Reconciliación de F11-TASK05 — confirmaciones de lectura y autorizaciones familiares

**Ubicación canónica:** TASK-153 / PM-01 como subrequisito de identidad, tutoría y autorización; mantener F11-TASK05 como ID de origen, sin convertirlo en alias de TASK-085 ni de TASK-346.  
**Fuente:** `pendientes/Padre/Pendientes_legacy/Parte_001.md` (bloque F11-TASK05); Plan Maestro histórico parte 006 (PM-01, P1).

### Requisitos
1. Emitir solicitudes de consentimiento a tutores legalmente vinculados y verificados para cada trámite que lo requiera.
2. Registrar por separado lectura, respuesta y decisión: leer un comunicado no equivale a aprobar una autorización.
3. Asociar cada decisión con trámite, estudiante, versión del consentimiento, actor verificado, fecha/hora y evidencia de firma.
4. Permitir revocación/corrección conforme a reglas institucionales, conservando historial inmutable y versión anterior.
5. Integrar notificaciones y `SolicitudesAutorizacion`/`ApprovalWorkflows`; impedir que una persona no vinculada al estudiante pueda consentir.
6. La firma/consentimiento digital no sustituye requisitos legales externos no especificados en el informe.

### Criterios de aceptación
- Solo tutores autorizados pueden consentir.
- Cada decisión se vincula al trámite y versión exactos, con actor y marca temporal.
- Lectura y aprobación son estados distintos.
- El historial puede consultarse y no se altera retroactivamente.
- Evidencia de cierre: pendiente; la fuente declara ausencia de motor unificado y aprobación solo parcial.

**Relaciones:** TASK-085 protege el acceso temporal al documento; TASK-346 gobierna revocación de permisos residuales; F11-TASK05 registra consentimiento/lectura. Son tres responsabilidades distintas dentro del gobierno de identidad y autorizaciones de TASK-153.


## Reconciliación de AUD-NG-123 y AUD-NG-125 — ámbito familiar e historial de asistencia

**Ubicación canónica:** TASK-153 / criterios de ámbito, ownership y trazabilidad académica; mantener los IDs como subrequisitos distintos.  
**Fuente:** `pendientes/Secretaria/Pendientes_legacy/Parte_048.md`, blob `e7cb9c2b20a0606d7e473d8a95ce1690930de29a`.

### AUD-NG-123 — Consulta de asistencia de padres/tutores limitada a representados
- Verificar cada consulta con la relación familiar activa en `RelacionesFamiliares`; no confiar en `userId`, `sesionId` ni filtros del cliente.
- `getDailyAttendance`, `getClassAttendance` y `getStudentAttendanceSummary` no pueden devolver fechas/grupos completos ni estudiantes no vinculados.
- Padre/Tutor/Responsable consulta solo representados vigentes; estudiante solo ve su propia asistencia.
- Pruebas cruzadas con dos familias, IDs ajenos, sesión omitida y consultas amplias. Estado Pendiente.

### AUD-NG-125 — Historial inmutable de correcciones de asistencia
- Antes de actualizar una fila de asistencia, insertar evento append-only con estado/observación/justificación anterior y nuevo, actor verificado, fecha y motivo.
- La fila actual refleja el último estado; el historial no puede editarse ni borrarse.
- Correcciones autorizadas siguen permitidas; pruebas cubren múltiples correcciones y concurrencia. Estado Pendiente.

**Distinción:** AUD-NG-122 controla el ámbito del docente; AUD-NG-123 el ámbito familiar; AUD-NG-125 la trazabilidad de correcciones. No se fusionan con AUD-NG-124 (historial de calificaciones) ni AUD-NG-140 (autoservicio/asistencia/boletas de empleado).


## Reconciliación de seguridad transversal — TASK-636/TASK-502/TASK-501 (no fusionar con TASK-153)

### TASK-085 / F30-TASK04 — enlaces temporales firmados para documentos sensibles
F30-TASK04 es el mismo entregable de enlaces temporales HMAC de TASK-085 y queda como alias. TASK-085 sigue como subrequisito de TASK-153/criterio 5. Se preservan validación de destinatario, documento, institución, expiración y uso; auditoría de emisión/consumo; revocación al cambiar permisos; bloqueo de enlaces públicos/permanentes. Fuente F30: `Otros/Original_legacy/Parte_005.md`, blob `d2971174eeb0026673815a90792570796cd6be04`.

### F40-TASK03 — rol Auditor segregado de solo lectura
**Ubicación:** TASK-501 (matriz dinámica de permisos), subrequisito de rol segregado. Fuente: `Otros/Original_legacy/Parte_008.md`, blob `e213a3ee9b7a5651044e6156b233a23a5c2162c8`. Exige matriz explícita por operación, lecturas limitadas al ámbito, mutaciones/aprobaciones/configuración/eliminación denegadas en backend y auditoría de lectura/descarga. No heredar permisos de Director/Admin. Estado Pendiente; E2E-06 reportado fallido.

### TAREA-F4-P0-01 — autenticación y autorización unificadas en cinco microservicios
**Relación:** TASK-636 (bypasses/identidad/propiedad) y TASK-502 (ABAC contextual común); requisito arquitectónico transversal, no alias de TASK-153. Fuente: `Otros/Original_legacy/Parte_009.md`, blob `a7e7283bde1b4e23b838a808172eca1bde263f77`. Unificar validación de identidad/permisos en User, Academic, Accounting, Exam y Task; mantener ámbito por servicio, negar por defecto y no confiar en claims del payload. El ID de origen se conserva; no crear una segunda capa de autenticación paralela.

### F21-TASK02 — aislamiento RBAC/ABAC de asignaciones de transporte
**Ubicación:** TASK-502 / ABAC contextual por ámbito, subrequisito de transporte. Fuente: `Otros/Original_legacy/Parte_002.md`, blob `ef61ea91d2f3c8ffd611f4846b460684a2c19695`. Padres solo consultan menores vinculados; conductores solo rutas/viajes asignados; GPS no se expone públicamente; intentos no autorizados se auditan. No duplicar el portal/operación de transporte de TASK-197.

**Distinción:** F40-TASK03 corresponde a TASK-501; TAREA-F4-P0-01 se relaciona con TASK-636/TASK-502; F21-TASK02 corresponde a TASK-502. F34-TASK04 (hash de bytes de adjuntos recibidos) es distinto de TASK-148 (hash del documento final firmado); se registra como integridad de adjuntos, no como alias del motor de firma.
