# Plan Maestro IMA — Ciclo 4, parte activa 119

**Tarea:** AUD-NG-231 · **Prioridad:** P1 · **Área:** Otros / Integridad / Seguridad  
**Fecha:** 2026-12-08 · **Norma:** NDASC 1.12 · **Estado:** implementación en rama; beta pendiente.

## Identidad y procedencia
- Fuente original: `pendientes/Otros/Original_legacy/Parte_078.md`, C1.92 / TAREA-F4-P3-03.
- Función propietaria: `backend/user-service/Code.gs::auditAndReconcileIdentityInconsistencies`.
- Dependencias funcionales: hoja Usuarios, DelegacionesSeguridad, HistorialAdscripciones, CatalogoDepartamentos, CatalogoCargos, CacheService, LockService y logStructuredEvent.
- Se conserva el alcance único de AUD-NG-231. AUD-NG-219, AUD-NG-161, AUD-NG-229 y AUD-NG-005 permanecen como relaciones externas, no se duplican.

## Investigación comparativa aplicada
Fecha: 2026-12-08.
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/ — ScriptLock serializa secciones críticas compartidas; waitLock produce error al vencer y releaseLock libera la sección.
- Google Apps Script Class Lock: https://developers.google.com/apps-script/reference/lock/lock.html — documenta hasLock, waitLock y releaseLock; Google recomienda SpreadsheetApp.flush() antes de liberar locks cuando hay escrituras de Sheets.
- Google Apps Script Range: https://developers.google.com/apps-script/reference/spreadsheet/range.html — setValues requiere una matriz rectangular compatible con el rango; getValues devuelve la cuadrícula de valores.
- Decisión: mantener un único ScriptLock en el límite de la operación; no llamar al handler público de revocación desde dentro del lock (evita lock anidado). Extraer la transición de dominio a `revokeSecurityDelegationRecordLocked_`, compartida por revocación manual y reconciliación.
- Límite del entorno: no se dispone de una hoja productiva ni de credenciales Apps Script para probar mutaciones reales; beta manual permanece bloqueada.

## Auditoría integrada: hallazgos comprobados
1. La versión previa aceptaba Usuarios ausente o sin filas y construía un conjunto vacío, clasificando todas las referencias activas como huérfanas.
2. No validaba el esquema de la hoja Usuarios ni exigía un mínimo de identidades válidas/activas.
3. Ya existían controles parciales (autoFix booleano estricto, alcance institucional, ScriptLock y finally); se preservan y se refuerza la revalidación del actor.
4. Delegaciones se modificaban directamente sin usar una transición de dominio compartida; la invalidación de versión y caché podía omitirse.
5. Adscripciones no validaban departamento/cargo ni estado de catálogos, y se cerraban sin actor, motivo ni fecha de cierre.
6. La evidencia solo era un resumen, sin ID/estado anterior/nuevo/actor/resultado por registro.

### Comparativa de producto y comunidad
- Microsoft Entra ID Governance Access Reviews (servicio cloud, documentación consultada 2026): permite revisiones recurrentes, historial, decisiones y consulta/exportación de resultados; el plan oficial pide definir recursos, identidades, frecuencia, revisores, acciones y comunicaciones. Fuentes: https://learn.microsoft.com/entra/id-governance/deploy-access-reviews ; https://learn.microsoft.com/entra/id-governance/complete-access-review
- Okta Identity Governance Access Certifications (servicio cloud, documentación consultada 2026): campañas recurrentes, decisiones aprobar/revocar, revisión por identidad/recurso y paquetes de auditoría con decisiones y resultados de remediación. Fuentes: https://help.okta.com/en-us/Content/Topics/identity-governance/access-certification/iga-access-cert.htm ; https://help.okta.com/en-us/Content/Topics/identity-governance/access-certification/ac-get-started.htm
- Reddit r/entra (septiembre 2026, un hilo): se reporta que la remediación automática no cubría mail-enabled groups; es evidencia anecdótica de límites por tipo de recurso, no una prueba general. https://www.reddit.com/r/entra/comments/1wcviof/access_reviews_in_microsoft_entra_id_governance/
- Reddit r/sysadmin (abril 2026, un hilo de migración multi-tenant): usuarios describen cuentas huérfanas y offboarding incompleto cuando hay fuentes de identidad paralelas; recomiendan resolver autoridad de identidad y responsable antes de desactivar. Evidencia anecdótica, muestra pequeña. https://fr.reddit.com/r/sysadmin/comments/1swwto6/8_months_post-acquisition_and_we_still_have_200/
- Decisión para IMA: no desactivar cuentas maestras automáticamente por inactividad o referencias inconsistentes; validar fuente y catálogos, corregir solo delegaciones/adscripciones huérfanas, registrar actor/motivo/resultado por fila y dejar la decisión humana trazable.

## Plan e implementación realizada
- Fuente maestra fail-closed: exigir Usuarios con filas y columnas únicas UserID/IdUsuario y EstadoCuenta/Estado; abortar si está ausente, vacía, mal formada, contiene IDs duplicados, no tiene identidades activas o menos del 50% de sus filas pobladas contiene IDs únicos. El umbral mínimo se define como `max(1, ceil(filasPobladas * 0.5))`; nunca se ejecuta autocorrección con fuente degradada.
- Diagnóstico por defecto: solo `autoFix === true` habilita mutaciones; strings, números, false y ausencia del parámetro no mutan.
- Autorización y concurrencia: exigir actor verificado para autoFix; revalidar ámbito institucional y actor después de adquirir ScriptLock; liberar en finally y hacer flush antes de liberarlo.
- Prevalidación integral: revisar todos los candidatos antes de mutar; IDs activos duplicados/ausentes bloquean autocorrección; validar delegante y delegado como usuarios activos; validar userId, deptId y cargoId contra catálogos y estados activos; detectar cargo asignado a otro departamento.
- Revocación de delegaciones: actualizar solo estado/motivo de la fila (sin reescribir otras columnas), extraer `revokeSecurityDelegationRecordLocked_`, compartido por `revokeSecurityDelegation` y el escáner. Actualiza estado y motivo, incrementa versión de seguridad, invalida caché y registra actor/motivo/fecha mediante evento estructurado; restaura fila si falla la invalidación.
- Cierre de adscripciones: actualizar únicamente fechaFin, estado, motivo y autorizadoPor (sin reescribir columnas ajenas); verificar lectura posterior y restaurar esos campos si falla la escritura/verificación. Si la compensación falla, devolver resultado parcial explícito.
- Evidencia por registro: crear/validar `AuditoriaReconciliacionIdentidades` con AuditId, ExecutionId, Timestamp, EntityType, RecordId, Reference, PreviousState, NewState, Reason, ActorId, Result y ErrorCode. Persistir PENDING antes de cada mutación y APPLIED/ERROR después. Si falla la actualización final, mantener PENDING como evidencia de resultado incierto y reportar partial.
- No ejecutar una mutación cuando no puede persistirse primero su evidencia. Los fallos posteriores no ocultan cambios previos; cada resultado conserva estado por fila.

## Mapa requisito → cambio → evidencia
| Requisito original | Implementación | Evidencia disponible |
|---|---|---|
| Usuarios ausente/vacía/esquema inválido | Validación previa y umbral 50% + una identidad activa | Inspección estática del guard fail-closed |
| autoFix estricto | Comparación booleana `=== true` | Inspección estática |
| Lock y snapshot | ScriptLock, revalidación post-lock y finally | Inspección estática |
| Prevalidar usuarios/delegaciones/adscripciones/catálogos | Índices de catálogos y candidatos antes de la fase de escritura | Inspección estática |
| Revocación y caché | Helper de dominio compartido + versión + cache removal | Inspección estática |
| Actor/motivo/fecha de cierre | Columnas de HistorialAdscripciones | Inspección estática |
| Evidencia por fila y fallos parciales | Hoja de auditoría con PENDING/APPLIED/ERROR | Inspección estática |

## Archivos modificados
- `backend/user-service/Code.gs`
- `tests/contracts/user-identity-reconciliation-scope.contract.test.js`

## Verificación y límites
- PASS (inspección estática): guardas de fuente maestra, esquema, umbral, actor, alcance, lock y finally presentes.
- PASS (inspección estática): prevalidación de catálogos y referencias antes de entrar al bucle de mutaciones.
- PASS (inspección estática): revocación de delegación usa helper compartido y versiona/invalida caché.
- PASS (inspección estática): evidencia por registro se escribe como PENDING antes del cambio; resultado APPLIED/ERROR y partial ante fallo.
- NOT RUN: pruebas automatizadas/Node CLI; NDASC 1.12 §2.3 establece verificación manual ordinaria y prohíbe ejecutar suites generales por rutina.
- BLOCKED: escenarios reales en Apps Script/Sheets con Usuarios ausente/vacía/dañada, fallo de escritura, concurrencia, caché activa y verificación de registros de auditoría.
- El contrato fuente se amplió con fixtures para esos casos, pero no se ejecutó.

## Siguiente paso
Completar beta manual cuando exista entorno Apps Script aislado con datos sintéticos; continuar inmediatamente con la siguiente tarea P1/P2 independiente elegible sin esperar beta de esta tarea.
