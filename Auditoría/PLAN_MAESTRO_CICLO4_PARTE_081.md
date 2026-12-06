# Plan Maestro IMA — Ciclo 4, parte activa 081
**Tarea matriz:** C4-002 / TASK-153 · **Criterios relacionados:** 1, 2 y 5 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Cerrar la revalidación de identidad/permiso después de adquirir el bloqueo en operaciones de firma digital y revisar el aislamiento de consultas de estado, certificados, adjuntos y evidencias. TASK-153 permanece EN EJECUCIÓN; esta parte no declara cierre de la tarea matriz.

## Investigación comparativa
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/ — getScriptLock() y tryLock() protegen secciones críticas frente a ejecuciones concurrentes; el lock debe mantenerse solo en la sección que requiere exclusión mutua.
- AWS SaaS Architecture Fundamentals, Tenant Isolation: https://docs.aws.amazon.com/whitepapers/latest/saas-architecture-fundamentals/tenant-isolation.html — autenticación/autorización no sustituyen el aislamiento; cada recurso debe limitarse al tenant del contexto confiable.
- AWS SaaS Architecture Fundamentals, SaaS Identity: https://docs.aws.amazon.com/whitepapers/latest/saas-architecture-fundamentals/saas-identity.html — la identidad autenticada debe quedar vinculada al tenant y propagarse como contexto coherente.

## Auditoría integrada única
1. registerDocumentSignature comprobaba permiso/identidad antes de adquirir ScriptLock, pero no llamaba a revalidateSignatureActionAfterLock_ al entrar en la sección crítica. La autorización podía quedar obsoleta entre la validación inicial y la operación protegida.
2. createAdvancedSignatureRequest presentaba la misma brecha post-lock.
3. checkAdvancedSignatureStatus y generateSignatureAuditCertificate ya invocaban revalidateSignatureActionAfterLock_; se conservaron sin duplicar validaciones.
4. assertAdvancedSignatureDocumentScope_ resuelve identidad, institución, ownership y departamento desde contexto verificado; assertUserDocumentOperationPermission_ aplica el permiso documental granular y assertAdvancedSignatureSignerScope_ comprueba la relación/ámbito del firmante.
5. getAdministrativeRequestAttachment autentica la acción, comprueba la institución, filtra solicitud y evidencia por InstitutionID, verifica relación familiar u ownership/ámbito de personal, aplica permiso documental y exige archivo Drive privado con validación de formato e integridad. verifyDocumentEvidenceIntegrity reutiliza ese flujo en modo verifyOnly, sin devolver bytes.
6. La revalidación post-lock es un requisito explícito de los flujos de firma y de la matriz histórica TASK-153; no se añadió una segunda validación redundante dentro de helpers.

## Implementación
Archivo: backend/user-service/Code.gs.
- registerDocumentSignature: después de adquirir ScriptLock, revalida la acción registerDocumentSignature y exige que usuario/rol coincidan con la identidad capturada antes del lock.
- createAdvancedSignatureRequest: después de adquirir ScriptLock, revalida la acción createAdvancedSignatureRequest con el mismo control de continuidad de identidad.
- Se reutiliza revalidateSignatureActionAfterLock_, que reconstruye la identidad desde el token de sesión, vuelve a evaluar el permiso y rechaza cambios de usuario/rol.
- No se alteraron esquemas, filas históricas, bytes, hashes, tipos de firma, reglas de ownership, permisos de firmante ni respuestas públicas.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Identidad y permiso vigentes dentro de la sección crítica | Registro de conformidad sin revalidación post-lock | Revalidación tras lock en registerDocumentSignature | Diff del commit 143cc6669d2e9273378405e4706fef0da52460f5 |
| Solicitud de firma con actor vigente | Creación de solicitud sin revalidación post-lock | Revalidación tras lock en createAdvancedSignatureRequest | Diff del mismo commit |
| Aislamiento documental | Lecturas/operaciones usan tenant, ownership y permisos granulares | Se conservan guards y filtros existentes | Inspección estática de handlers/helpers |
| Integridad del adjunto | Archivo privado, tipo, hash, tamaño y versión | Sin cambios; controles existentes preservados | Inspección estática de getAdministrativeRequestAttachment y verifyDocumentEvidenceIntegrity |

## Verificación y límites
- PASS estático: ambos handlers invocan la revalidación inmediatamente después de adquirir el lock y antes de abrir/consultar el recurso compartido.
- PASS estático: se comparan usuario y rol reautenticados con los valores capturados al inicio.
- PASS estático: diff limitado a dos inserciones en backend/user-service/Code.gs; no se modificaron líneas ajenas al alcance.
- PASS estático: checkAdvancedSignatureStatus y generateSignatureAuditCertificate ya tenían el control post-lock y se conservaron.
- PASS estático: los handlers de adjuntos/evidencias mantienen filtros por tenant, ownership, permiso granular, Drive privado y verificación de integridad.
- BLOCKED: beta manual en Apps Script/Sheets/Drive para revocación de sesión/permisos entre validación inicial y adquisición del lock, cambio de tenant, concurrencia de firmas y lectura/descarga cruzada entre instituciones.
- NOT RUN: Node.js CLI, suites automatizadas, E2E y GitHub Actions. NDASC 1.12 §2.3 establece verificación manual focalizada y prohíbe ejecutar suites generales como rutina. No se declara ejecución local ni CI.
- TASK-153 permanece EN EJECUCIÓN; no se declara PASS funcional ni cierre de la matriz.

## Siguiente tarea elegible
Revisar la inicialización/migración de esquemas de adjuntos y evidencias invocada desde rutas de lectura, comprobar si puede producir escrituras concurrentes o cambios de encabezados fuera de lock, y corregir únicamente si se confirma una carrera o incompatibilidad. Continuar después con los lectores/escritores restantes de evidencias y auditoría documental.
