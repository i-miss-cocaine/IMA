# Plan de implementación — TASK-153 / F41-08 — C3.077

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_F41-08_C3.077.md`
**Rama exclusiva:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `83a45c4ff63783351bb849d1fd40179ffeabf81e`

## Objetivo
Cerrar el subalcance verificable de continuidad sin reabrir comunicados, notificaciones unificadas, búsqueda interdepartamental ni inventario ya cerrados.

## Secuencia
1. Mantener `getNews` sin cambios y conservar su contrato existente; solo corregir si las pruebas revelan un defecto reproducible.
2. Alinear la firma ACADEMIC con v2: normalización recursiva, exclusión de credenciales no confiables, identidad verificada incluida, rechazo de arrays como payload y compatibilidad con firmas legacy.
3. Actualizar lectura/escritura de caché ACADEMIC para reconocer firmas legacy compatibles y almacenar nuevas firmas con `signatureVersion: 2`, conservando la clave actual.
4. Añadir al helper canónico de justificaciones una búsqueda bajo lock por estudiante, fechas normalizadas exactas y período. Reutilizar coincidencias idénticas; rechazar contenido diferente y duplicados ambiguos; permitir nuevas solicitudes después de Rechazada/Cancelada.
5. Restringir la entrada directa ACADEMIC a Estudiante/Alumno sobre sí mismos y roles familiares con estudiante explícito; la validación contextual debe comprobar el vínculo familiar. Rechazar personal no presentador, incluidos docentes.
6. Añadir contratos para canonicalización, compatibilidad legacy, deduplicación, conflicto, ambigüedad, estados terminales y ámbito de actor.
7. Revisar diff completo, sintaxis, concurrencia/lock y ejecutar `node --test tests/contracts/*.test.js`, `node --check` del workflow y `git diff --check` mediante GitHub Actions.
8. Registrar resultados reales, limitaciones beta, checkpoint y commit. TASK-153 global permanece abierta.

## Criterios de aceptación de esta unidad
- Firmas ACADEMIC/USER compatibles en el esquema v2 para el mismo payload lógico.
- Cambios de identidad verificada o de datos funcionales producen firmas distintas.
- Reintentos con credenciales rotatorias no producen conflicto falso; caché legacy compatible se conserva.
- No se crea una segunda justificación activa para el mismo estudiante, fechas y período.
- Contenido distinto para una combinación ya activa devuelve conflicto; registros múltiples existentes devuelven ambigüedad.
- Rechazadas/Canceladas no bloquean una nueva solicitud.
- Los flujos USER existentes, permisos, evidencia privada, sincronización y contratos de noticias no sufren regresión.
- No se declara PASS sin ejecución verificable.

## Siguiente
Tras cerrar esta unidad, reevaluar el Plan Maestro y los criterios restantes de TASK-153; no declarar cerrada la tarea global por este subalcance.


## Resultado ejecutado — C3.077
- PASS: firma ACADEMIC v2, compatibilidad legacy y guardado con `signatureVersion: 2`.
- PASS: deduplicación canónica bajo lock; conflicto, ambigüedad y estados terminales.
- PASS: restricciones de rol para la entrada directa ACADEMIC.
- PASS: GitHub Actions `47454360525`: 1,430/1,430 contratos; sintaxis Node y `git diff --check HEAD^ HEAD`.
- PASS: 18 verificaciones focalizadas V8.
- Advertencia separada: workflow `47454360523` falla en la comparación acumulada desde C3.020 por whitespace heredado en archivos legacy; el diff del commit actual pasa.
- NOT RUN: beta real Apps Script/Sheets/Drive.
- TASK-153 global continúa abierta. Siguiente: revisar reserva atómica del motor idempotente ACADEMIC y los criterios restantes del backlog.
