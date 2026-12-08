# Plan Maestro IMA — Ciclo 4, parte activa 118
**Tarea:** TASK-686 · **Prioridad:** P1 · **Fase:** PM-01/PM-02 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Identidad y requisitos originales
- **ID canónico:** TASK-686.
- **Fuente matriz:** `Auditoría/PLAN_MAESTRO_CICLO4_PARTE_009.md`.
- **Origen:** AUD-NG-357.
- **Archivos originales:** `backend/academic-service/Code.gs`, `admision.html` y hoja `BorradoresAdmision`.
- **Objetivo original:** impedir lectura, sobrescritura o suplantación de borradores por email/identificación.
- **Requisitos originales preservados:** capacidad/secreto aleatorio de alta entropía vinculado al borrador y con expiración; propiedad comprobada en lectura/escritura; límites y auditoría; clave pública de seguimiento separada del ID interno.
- **Aceptación original:** email/DNI/`draftKey` público no autorizan; capacidad inválida/revocada/expirada falla; solo titular autorizado recupera/actualiza; reintentos/concurrencia no pisan ni duplican borradores.

## Investigación comparativa
Consulta: 2026-12-07.
1. **OWASP Session Management Cheat Sheet** (fuente técnica primaria): recomienda CSPRNG, entropía suficiente, tokens sin PII, almacenamiento de verificador/hash cuando se protege la base de sesiones y expiración impuesta en servidor. También distingue timeout de inactividad y timeout absoluto. https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
   - Aplicación IMA: token de 256 bits generado con `crypto.getRandomValues`; solo SHA-256 almacenado; el servidor valida hash, estado e inactividad. El TTL implementado es de 30 días desde el último guardado; no se introduce un límite absoluto sin definir primero la duración del ciclo de admisión.
2. **Google Apps Script LockService** (documentación oficial): `getScriptLock()` y `tryLock()` protegen secciones críticas frente a ejecuciones simultáneas; la documentación también recomienda hacer flush antes de liberar el lock. https://developers.google.com/apps-script/reference/lock/lock-service
   - Aplicación IMA: ScriptLock de 10 segundos en creación, lectura, actualización, revocación y consumo del borrador; escrituras de fila en una sola operación `setValues` y `SpreadsheetApp.flush()` antes de liberar.
3. **Experiencias de usuarios (Reddit, evidencia anecdótica, no especificación técnica):**
   - En r/college, un solicitante informó que el portal de becas mostraba “draft successfully saved”, pero el borrador ya no aparecía al volver 8–12 días después; varias respuestas recomendaron conservar una copia independiente. https://www.reddit.com/r/college/comments/19by5zo/
   - En r/CustomsBroker, participantes describieron formularios de registro que quedaban en estado Draft, bloqueaban el avance y dependían de un método de inicio de sesión/código enviado por correo que no funcionaba o no permitía recuperar el trámite. https://www.reddit.com/r/CustomsBroker/comments/1gharv6/carm_registration_not_working_canada/
   - Muestra: dos hilos públicos, comunidades y procesos distintos, autoselección y sin representatividad estadística. Se usan solo para identificar riesgos de UX: confirmación de persistencia poco confiable, pérdida de recuperación, y falta de una acción explícita para revocar/descartar. No se usan para definir controles de seguridad.
   - Decisión IMA: ofrecer credencial privada copiable y recuperación explícita; mostrar una referencia pública no autorizante; permitir revocación; no convertir email/DNI ni la referencia pública en credenciales.

## Auditoría integrada — brechas comprobadas
1. `saveAdmissionDraft` generaba el token en servidor cuando el cliente no lo enviaba. Un retry de una petición cuyo resultado se perdió podía crear otra fila; la ruta no tenía ScriptLock ni control de revisión.
2. `getAdmissionDraft` buscaba por hash pero devolvía el `borradorId` interno y no validaba expiración.
3. El esquema solo guardaba `AccessTokenHash`; no existían expiración, referencia pública, revisión ni hash de integridad del contenido.
4. El guardado concurrente podía permitir que una petición antigua terminara después de una nueva y sobrescribiera el borrador.
5. La UI derivaba `draftKey` de correo/DNI y guardaba borradores/tokens en almacenamiento persistente del navegador; además no ofrecía recuperación remota explícita por una credencial independiente.
6. `createAdmissionRequest` consumía el token sin exigir que correspondiera exactamente a un borrador activo y vigente.
7. La firma/idempotencia de solicitudes podía incluir el token en claro; no había límite de uso por capacidad ni bitácora durable de acceso/actualización.

## Implementación realizada
Archivos funcionales:
- `backend/academic-service/Code.gs`
- `admision.html`
- `tests/contracts/admission-draft-capability.contract.test.js`

1. **Capacidad privada:** el navegador genera 32 bytes con `window.crypto.getRandomValues` (256 bits; 64 caracteres hex). El backend exige el formato y guarda solo `AccessTokenHash` SHA-256. El token no se devuelve en respuestas de guardado, no se escribe en hoja/auditoría y se transforma en hash antes de entrar en la firma de idempotencia.
2. **Expiración:** `AccessTokenExpiresAt` se fija a 30 días desde la creación y se renueva únicamente después de un guardado exitoso. La expiración se valida en backend; una capacidad expirada pasa a `Expirado` y no se reactiva reutilizando el mismo token. No se implementó un límite absoluto porque el Plan Maestro no define la duración máxima del ciclo de admisión; queda como decisión de producto, no como bloqueo técnico.
3. **Estados y revocación:** `revokeAdmissionDraft` requiere la capacidad y cambia el estado a `Revocado`. La resolución de capacidades solo admite estado `Borrador`; `Revocado`, `Consumido`, `Expirado` o cualquier otro estado falla cerrado. `createAdmissionRequest` valida la capacidad antes de crear la solicitud y la consume después de registrar la solicitud formal.
4. **Referencia pública:** `PublicDraftReference` es una referencia aleatoria no autorizante (24 caracteres hex); `BorradorID` queda interno. `saveAdmissionDraft` y `getAdmissionDraft` no devuelven `borradorId`; ninguna ruta acepta `PublicDraftReference` como autorización.
5. **Propiedad e integridad:** lectura, guardado y revocación requieren la capacidad privada y una coincidencia única de su hash. El servidor verifica el hash del JSON almacenado antes de permitir lectura/actualización/consumo. Email y DNI permanecen como datos del formulario/metadatos; no se usan para localizar ni autorizar el borrador.
6. **Concurrencia y reintentos:** ScriptLock serializa las operaciones. `DraftRevision` monotónica y `DraftDataHash` hacen idempotente el mismo contenido/revisión; una revisión menor con contenido distinto no sobrescribe; una misma revisión con contenido distinto devuelve conflicto. Actualizaciones y consumo escriben la fila completa con una sola operación `setValues`. La UI conserva secuencia de petición, ignora respuestas de otra capacidad y bloquea autosave cuando detecta conflicto entre sesiones hasta recuperar la última versión.
7. **Límites:** máximo 100,000 caracteres de JSON y 240 operaciones por ventana de 10 minutos por capacidad, con contadores persistentes `RateWindowStartedAt`/`RateWindowCount` en la fila del borrador. El límite no depende de CacheService.
8. **Auditoría:** hoja `AuditoriaBorradoresAdmision` con evento, referencia pública, prefijo de hash, acción, revisión, resultado y fecha. Registra CREATE, UPDATE, READ, EXPIRE, CONSUME y REVOKE; nunca almacena el token completo ni PII adicional. Si la escritura de auditoría falla después de persistir el cambio, la respuesta informa `auditStatus: PENDING` y se emite evento estructurado; no se declara que la bitácora quedó confirmada.
9. **UI:** el código nuevo deja de leer/escribir borradores o capacidades en localStorage/sessionStorage; elimina la dependencia de email/DNI/`draftKey` y presenta campo de recuperación explícita, copiar credencial y revocar. El titular debe conservar la credencial y pegarla para recuperar desde otro dispositivo; si la pierde, no se recupera mediante email/DNI. Claves locales creadas por versiones anteriores no se borran automáticamente para no destruir copias locales sin consentimiento; pueden permanecer en el navegador hasta su limpieza manual, pero el código nuevo no las consulta ni las usa como autorización.
10. **Esquema legado:** migración bajo lock añade columnas faltantes, crea referencias públicas, inicializa revisiones/hashes y asigna expiración a capacidades heredadas según su última actualización; filas antiguas vencidas se marcan `Expirado`. Los encabezados duplicados o ambiguos provocan fallo cerrado.

## Mapa requisito → cambio → evidencia
| Requisito | Cambio | Evidencia |
|---|---|---|
| Alta entropía y secreto ligado al borrador | CSPRNG 256 bits; SHA-256 almacenado; no se devuelve el token | `generateAdmissionDraftCapability`, `hashOpaqueAdmissionAccessToken`, contratos de secreto |
| Expiración/revocación | TTL 30 días; estados Expirado/Revocado/Consumido | `getAdmissionDraftTokenContext_`, `revokeAdmissionDraft` |
| Email/DNI no autorizan | UI elimina `draftKey`; backend resuelve solo por hash de capacidad | `saveAdmissionDraft`, `getAdmissionDraft`, contrato de UI |
| Solo titular lee/actualiza | hash único, estado activo, expiración e integridad de contenido | `getAdmissionDraftTokenContext_` |
| Límite y auditoría | contador persistente por token y hoja de auditoría | `enforceAdmissionDraftRateLimit_`, `AuditoriaBorradoresAdmision` |
| ID público separado | `PublicDraftReference`; ID interno no se devuelve | contratos de lectura/escritura |
| Sin pisar/duplicar | ScriptLock, revisión, hash, idempotencia y respuesta de conflicto | `saveAdmissionDraft`, `createAdmissionRequest`, guardas UI |

## Commits funcionales y contratos
Commits posteriores al checkpoint P79 (28 commits en la rama autorizada):
- 55cc83179b70b1dd2d006b2f6318b57efba2e49c — esquema de capacidad, expiración y auditoría.
- e50554d9909bcd4358487125287502cfb288cf2a — guardado con lock, revisión y expiración.
- aa063531bc7bb94d1337673b6563cae9b7fd410f — validación/consumo en solicitud formal.
- b5bca1036fe684060fed85a1ab2ab5cf430e1e9f y 197d87ea18d7a9c7e9a1036b050707585d58b768 — UI de recuperación explícita y retiro de almacenamiento por email/DNI.
- 972397b7fe86895229614afaf0d27526ef4252c0 — hash de capacidad en idempotencia.
- 7362a4df5f2d419f44091cfa62eb8d37428a45db y 675395a78bf8578eb0058d7546fb204d6b21a2d4 — revisiones obsoletas y conflictos entre sesiones.
- c0e888b1ed7ba8470b9531f5f2b866ea0132ae58 — escritura atómica de fila.
- db80b3ae01569f3a434224599e03a85076a429d4 — límite persistente por capacidad.
- 927979960a058f919976a3f88d83f2aeb6dcf2a4 y e946c3a2230b955960079937cb1d255524c75a21 — revocación backend/UI.
- 506296ce12e1330f1bd1b458a74bb0007e4be135 — no reflejar la capacidad privada en respuestas.
- Contrato añadido: `tests/contracts/admission-draft-capability.contract.test.js` (12 casos estáticos).

## Verificación y estado real
- PASS: parser V8 `new Function` sobre `backend/academic-service/Code.gs` completo (25,733 líneas).
- PASS: parser V8 sobre `admision.html` (script inline) y `tests/contracts/admission-draft-capability.contract.test.js`.
- PASS estático focalizado (16 condiciones): token requerido en save/read/revoke; expiración; estados no activos; unicidad del hash; integridad del JSON; rate limit persistente; auditoría; revisión monotónica; consumo en solicitud formal; hash en idempotencia; no echo del secreto; referencia pública separada; CSPRNG; recuperación/revocación UI; ausencia de claves por email/DNI; control de conflictos UI.
- PASS de estructura: IDs UI de recuperación/copia/revocación únicos.
- NOT RUN: Node.js CLI para ejecutar los 12 contratos. Node v22.16.0 está disponible, pero el checkout local falló por DNS (`Could not resolve host: github.com`); el parser V8 no equivale a ejecutar `node --test`.
- NOT RUN: suites completas Node/CLI/E2E y GitHub Actions según NDASC 1.12 §2.3; la rama no contiene workflows en `.github/workflows`.
- BLOCKED / Beta: ejecutar en Apps Script/Sheets con dos navegadores/usuarios: token válido/inválido, expirado (fecha simulada), revocado, consumido, hash de datos alterado, doble save simultáneo, reintento de misma revisión, revisiones cruzadas, rate limit 240/10m, falla de hoja de auditoría, creación duplicada y submit que consume token. Requiere despliegue/credenciales.
- Limitación explícita: el TTL es de inactividad (30 días desde último guardado); OWASP también recomienda un timeout absoluto. El Plan Maestro no fija el máximo del ciclo de admisión, por lo que no se inventó un plazo absoluto.
- Limitación operativa: la credencial no se guarda en almacenamiento persistente del navegador; el titular debe copiarla. No hay recuperación por correo/DNI.
- TASK-686 queda IMPLEMENTADA EN RAMA, no cerrada funcionalmente hasta beta y ejecución Node del contrato.

## Continuidad
- TASK-686: implementación en rama; beta y contrato Node pendientes.
- Siguiente tarea elegible independiente: TASK-687 (P2), reconciliar wrappers API activos sin dispatcher.
- TASK-688: implementación en rama según parte 116; beta pendiente.
- C4-003 continúa EN EJECUCIÓN.
