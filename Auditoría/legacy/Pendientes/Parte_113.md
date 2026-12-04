- **Descripción del Alcance:** El escáner construye validUserIds como conjunto vacío si la hoja Usuarios no existe o contiene solo encabezados. Si se invoca con autoFix truthy, cada delegación/adscripción activa se clasifica como huérfana y se cambia a Revocada/Inactiva; no hay precondición que aborte por fuente maestra ausente/vacía. La condición usa `if (autoFix)`, por lo que la cadena `"false"` también activa mutaciones. Las escrituras se ejecutan sin LockService, sin prevalidación completa ni rollback; se registra solo un resumen (issuesCount/fixedCount), no el ID/estado anterior/nuevo de cada fila. La revocación directa no invalida la caché `active_delegations_<delegadoId>`. Además, la detección de adscripciones solo valida que userId exista; no comprueba que deptId/cargoId existan o estén activos.
- **Criterios de Aceptación:**
  - Abortar sin mutaciones si Usuarios no existe, no tiene esquema válido, está vacío o el número de identidades válidas cae bajo una condición de seguridad definida.
  - Ejecutar en modo diagnóstico por defecto; aplicar cambios únicamente cuando `autoFix === true` (booleano estricto), nunca por strings u otros valores truthy.
  - Adquirir una sección crítica o usar versión/compare-and-set para evitar reconciliar sobre snapshots obsoletos; liberar lock en finally.
  - Prevalidar todos los candidatos antes de modificar; si una escritura falla, devolver resultado parcial explícito y permitir recuperación sin ocultar cambios previos.
  - Para delegaciones, aplicar la revocación por una ruta de dominio que invalide caché y registre motivo/actor/fecha; para adscripciones, registrar actor, motivo y fecha de cierre.
  - Guardar evidencia por registro (ID, referencia, estado anterior, estado nuevo, motivo, actor, timestamp y resultado), además del resumen.
  - Validar userId, delegante/delegado, deptId y cargoId contra sus catálogos/estados; no limitarse a la existencia del usuario.
  - Pruebas aisladas cubren hoja Usuarios ausente/vacía, encabezado solo, autoFix false/"false"/true, un registro huérfano, error en mitad del lote, concurrencia, caché activa y auditoría por registro.
- **Relaciones y límites:** AUD-NG-219 cubre ciclo de vida/cache de delegaciones; AUD-NG-161 cubre pruebas conductuales; AUD-NG-229 cubre read-modify-write de perfiles; AUD-NG-005 cubre propagación de estado de cuenta. AUD-NG-231 se limita a seguridad y atomicidad del proceso de reconciliación.
- **Estado:** [ ] Pendiente

### [TASK-511] [AUD-NG-231] Hacer segura y auditable la auto-reconciliación de identidad
- **Origen:** C1.92 / TAREA-F4-P3-03.
- **Prioridad:** P1 (Alta).
- **Componente:** backend/user-service/Code.gs.
- **Problema:** autoFix puede revocar/desactivar en masa si Usuarios falta/está vacío; valores truthy como "false" activan cambios; no hay lock, rollback ni auditoría individual; no se invalida la caché de delegaciones.
- **Requisitos:** precondiciones fail-safe; dry-run por defecto; booleano estricto; lock/versionado; prevalidación y recuperación de fallos parciales; invalidación de caché; evidencia por registro; validación de catálogo de departamentos/cargos.
- **Pruebas:** fuente maestra ausente/vacía; dry-run; autoFix estricto; concurrencia; fallo parcial; caché; delegaciones y adscripciones huérfanas.
- **Relaciones:** AUD-NG-219, AUD-NG-161, AUD-NG-229, AUD-NG-005.
- **Estado:** [ ] Pendiente

