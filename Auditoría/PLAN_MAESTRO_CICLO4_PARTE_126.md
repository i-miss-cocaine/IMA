# Plan Maestro IMA — Ciclo 4, parte activa 126

**Fecha:** 2026-12-14  
**Sesión:** IMA-RESTART-20261214-001  
**Tarea:** C4-002 / TASK-153  
**Prioridad:** P0  
**Norma:** NDASC 1.14  
**HEAD de entrada:** 90d8f0bc50b093a2393966dc71b9b26242cbc63a  
**HEAD de salida de implementación:** 3ed71cd906bdf883fc5dd3e019f00f60bad2e328

## 1. Unidad funcional

Reutilizar la identidad autenticada dentro de una misma ejecución del flujo de entrega documental USER, evitando volver a verificar el token de sesión al entrar/salir de ScriptLock.

## 2. Requisito y hallazgo

El contexto de entrada de doPost ya establece __identityVerified, _verifiedUserId y _verifiedRole. getUserVerifiedRole reutiliza ese contexto cuando __identityVerified === true.

Sin embargo, revalidateDocumentDeliverySenderAfterLock_ llamaba a revalidateSignatureActionAfterLock_, que borraba los campos autenticados del payload y provocaba una nueva verificación de sesión/token dentro de la misma ejecución. Eso añadía procesamiento y llamadas innecesarias, contrariando la identidad validada una vez en el límite de entrada.

## 3. Implementación

Archivo: backend/user-service/Code.gs

- El helper conserva y comprueba el contexto ya autenticado: bandera de identidad, actor y rol coincidentes con el remitente original.
- Reevalúa validateRolePermission(action, request); esta función reutiliza la identidad cacheada y mantiene la autorización dinámica de la acción.
- Refresca _getUserContextScope_(request) para conservar la comprobación institucional y compara la institución con el contexto original.
- Elimina únicamente la reautenticación redundante del token en esta misma ejecución. No elimina permisos SHARE/REVOKE_ACCESS, aislamiento institucional/departamental ni comprobaciones de propiedad.
- Una nueva solicitud HTTP continúa autenticándose en su propio límite de entrada.

Archivo de contrato estático: tests/contracts/user-document-delivery-permission.contract.test.js

- Añadida una aserción estática para impedir que el helper vuelva a invocar revalidateSignatureActionAfterLock_ y para exigir la reutilización de identidad, autorización y ámbito.

## 4. Revisión estática local

- Sintaxis visible: delimitadores, bloques y referencias del helper revisados; no se ejecutó parser.
- Integridad del diff: sustitución limitada a revalidateDocumentDeliverySenderAfterLock_; no se eliminó código ajeno.
- Contratos: actor/rol deben coincidir con el remitente inicial; permiso de acción se reevalúa; ámbito institucional se vuelve a consultar.
- Lógica: identidad ausente, no verificada, rol NO_ACCESS o discrepancia de actor/rol falla cerrado.
- Concurrencia: no se añade ni prolonga ningún lock; la revalidación sigue en el punto post-lock existente; el contexto es local al payload de la ejecución.
- Seguridad: se mantiene la autorización dinámica y el aislamiento institucional/departamental. La sesión no se revalida en cada helper de la misma ejecución.
- Regresión focalizada: revisados getUserVerifiedRole, validateRolePermission, revalidateSignatureActionAfterLock_ y los consumidores del helper en registro, reintento, revocación y despacho.

**Resultado:** STATIC_REVIEW_PASS para este cambio focalizado.  
**Runtime:** RUNTIME_NOT_RUN; no se ejecutaron Node.js, npm/npx, CLI ni GitHub Actions.  
**Beta:** PENDIENTE_BETA para Apps Script/Sheets/Drive/Mail desplegados.

## 5. Estado de TASK-153

Esta unidad optimiza la autenticación dentro de la ejecución, pero no cierra C4-002/TASK-153. La matriz original de seis criterios permanece vigente; los escenarios E2E/beta y las brechas globales de búsquedas/listados y roles globales siguen sujetos a sus criterios y evidencia respectivos.

## 6. Siguiente acción

Continuar C4-002 con la siguiente brecha de código comprobable en registro/reintento/revocación/despacho, priorizando reducción de llamadas repetidas y tiempo de respuesta sin debilitar idempotencia, autorización, consentimiento, snapshot ni recuperación de efectos externos.
