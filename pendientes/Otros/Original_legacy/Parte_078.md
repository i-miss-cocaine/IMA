- **Severidad/Clasificación:** Medio (P2) · Seguridad · Gobierno de privilegios · Observabilidad.
- **Archivos Involucrados:** backend/user-service/Code.gs; configuración de Apps Script/activadores; eventual panel o canal de entrega.
- **Dependencias Expuestas:** generatePrivilegeAndAccountAuditReport, ScriptApp.newTrigger, getSecurityDelegations, ROLE_PERMISSIONS, LogsSistema, reportes de privilegios.
- **Descripción del Alcance:** La función genera un objeto y lo devuelve a quien invoca el endpoint, pero no existe activador temporal, invocación desde UI ni persistencia/entrega del informe. Por tanto, no hay evidencia de una revisión periódica automatizada. Además, el resumen consulta delegaciones con `getSecurityDelegations({statusFilter:"ACTIVA"})`, omite el contexto de autenticación y usa un nombre de filtro que el handler no reconoce; el conteo de delegaciones vigentes queda en cero. El evento de log no equivale a conservar el informe ni a demostrar que un responsable revisó los resultados.
- **Criterios de Aceptación:**
  - Definir frecuencia, propietario, zona horaria y activador temporal real; documentar instalación, recuperación y prevención de ejecuciones duplicadas.
  - Persistir cada informe con timestamp, periodo cubierto, versión de política, métricas, detalle permitido, identificador de ejecución y resultado; retenerlo conforme a política.
  - Entregar el informe a responsables autorizados o exponerlo en un panel protegido; registrar recepción, revisión, decisión y acciones correctivas.
  - Consultar delegaciones con contexto autenticado verificado y filtro `estado:"Activa"`; contar únicamente delegaciones vigentes al momento del corte.
  - Manejar errores parciales sin emitir un reporte de éxito incompleto; registrar estado de ejecución y permitir reintento seguro.
  - Pruebas cubren permisos, cuentas privilegiadas, cuentas sin login, cuentas >90 días, delegaciones Activa/Revocada/Expirada, ejecución duplicada, fallo de envío y persistencia.
- **Relaciones y límites:** AUD-NG-160 cubre vigencia/invalidación de roles; AUD-NG-161 cubre pruebas reales de concurrencia/automatización; AUD-NG-219 cubre autoridad/consulta de delegaciones; AUD-NG-220 cubre la fecha y anonimización de cuentas inactivas. AUD-NG-230 se limita a la periodicidad, evidencia y consistencia del reporte.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-231 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-231] Hacer fail-safe y trazable la auto-reconciliación de identidades
- **Origen del Hallazgo:** C1.92 / TAREA-F4-P3-03.
- **Severidad/Clasificación:** Alta (P1) · Integridad de datos · Operación destructiva · Seguridad.
- **Archivos Involucrados:** backend/user-service/Code.gs.
- **Dependencias Expuestas:** auditAndReconcileIdentityInconsistencies, Usuarios, DelegacionesSeguridad, HistorialAdscripciones, CacheService, LockService, logStructuredEvent.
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

---

<!-- ID: F19-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK12] Implementar suite automatizada de regresión integral de inventario y activos
- **Hallazgo de origen:** apartado H P3; PT-01..PT-05 y brechas G; ampliación AUD-NG-023.
- **Severidad:** Media (calidad). **Objetivo:** demostrar funcionalidad real de inventario, activos, mantenimiento y contabilidad.
- **Acción ejecutable:** implementar `runPhase19InventoryAndAssetsRegressionSuite` cubriendo PT19-01..PT19-20, incluyendo stock por ubicación, transferencias y recepción, custodia/devolución, depreciación y partida doble, requisiciones, conteos, mantenimiento, bajas e idempotencia.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `backend/developer-service/Code.gs`, `tests/regression/academic-grading-suite.js` y `modular-dashboard-suite.js`.
- **Dependencias/riesgos:** datos aislados, persistencia, locks, permisos y flujos reales; riesgo de PASS nominal basado en variables locales.
- **Alcance:** suite de regresión Fase 19; reutilizar infraestructura existente y probar operaciones reales o dobles conductuales fieles.
- **Criterios de aceptación:** cada prueba ejecuta el contrato funcional; verifica persistencia, permisos, concurrencia, rollback e idempotencia; cubre las 20 pruebas transversales; evidencia reproducible con resultado por caso.
- **Prioridad:** P3. **Estado:** Pendiente de revalidación.
- **Reconciliación:** Auditoria.txt registra TASK-022 como F19-Task20, aunque el informe de fase usa F19-Task12 para la suite. Se conserva F19-Task12 como ID del informe y se registra la equivalencia histórica sin renombrar ni duplicar. AUD-NG-023 demuestra que la suite F19 construye datos simulados y no invoca operaciones reales; debe corregirse esa limitación antes de considerar el objetivo cumplido.
- **Evidencia de cierre:** pendiente; la existencia de una suite y resultados nominales no demuestra el ciclo real.

---

<!-- ID: TAREA-F4-P3-01 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-F4-P3-01] C1.90 — Revisión de TAREA-F4-P3-01
### [AUD-NG-230] Automatizar, persistir y verificar la revisión periódica de privilegios y cuentas
- **Origen del Hallazgo:** C1.90 / TAREA-F4-P3-01.
- **Severidad/Clasificación:** Medio (P2) · Seguridad · Gobierno de privilegios · Observabilidad.
- **Archivos Involucrados:** backend/user-service/Code.gs; configuración de Apps Script/activadores; eventual panel o canal de entrega.
- **Dependencias Expuestas:** generatePrivilegeAndAccountAuditReport, ScriptApp.newTrigger, getSecurityDelegations, ROLE_PERMISSIONS, LogsSistema, reportes de privilegios.
- **Descripción del Alcance:** La función genera un objeto y lo devuelve a quien invoca el endpoint, pero no existe activador temporal, invocación desde UI ni persistencia/entrega del informe. Por tanto, no hay evidencia de una revisión periódica automatizada. Además, el resumen consulta delegaciones con `getSecurityDelegations({statusFilter:"ACTIVA"})`, omite el contexto de autenticación y usa un nombre de filtro que el handler no reconoce; el conteo de delegaciones vigentes queda en cero. El evento de log no equivale a conservar el informe ni a demostrar que un responsable revisó los resultados.
- **Criterios de Aceptación:**
  - Definir frecuencia, propietario, zona horaria y activador temporal real; documentar instalación, recuperación y prevención de ejecuciones duplicadas.
  - Persistir cada informe con timestamp, periodo cubierto, versión de política, métricas, detalle permitido, identificador de ejecución y resultado; retenerlo conforme a política.
  - Entregar el informe a responsables autorizados o exponerlo en un panel protegido; registrar recepción, revisión, decisión y acciones correctivas.
  - Consultar delegaciones con contexto autenticado verificado y filtro `estado:"Activa"`; contar únicamente delegaciones vigentes al momento del corte.
  - Manejar errores parciales sin emitir un reporte de éxito incompleto; registrar estado de ejecución y permitir reintento seguro.
  - Pruebas cubren permisos, cuentas privilegiadas, cuentas sin login, cuentas >90 días, delegaciones Activa/Revocada/Expirada, ejecución duplicada, fallo de envío y persistencia.
- **Relaciones y límites:** AUD-NG-160 cubre vigencia/invalidación de roles; AUD-NG-161 cubre pruebas reales de concurrencia/automatización; AUD-NG-219 cubre autoridad/consulta de delegaciones; AUD-NG-220 cubre la fecha y anonimización de cuentas inactivas. AUD-NG-230 se limita a la periodicidad, evidencia y consistencia del reporte.
- **Estado:** [ ] Pendiente

### [TASK-510] [AUD-NG-230] Programar y entregar la revisión periódica de privilegios y cuentas
- **Origen:** C1.90 / TAREA-F4-P3-01.
- **Prioridad:** P2 (Media).
- **Componentes:** backend/user-service/Code.gs; activadores Apps Script; repositorio de informes; panel/notificación administrativa.
- **Problema:** La función solo devuelve un objeto bajo invocación manual; no hay trigger, persistencia, entrega ni evidencia de revisión. El conteo de delegaciones vigentes es incorrecto por llamada interna sin contexto y filtro statusFilter incompatible.
- **Requisitos:** activador real; reporte versionado/persistido; destinatarios autorizados; estado de revisión; consulta de delegaciones con identidad verificada y estado correcto; manejo de fallos y reintentos idempotentes.
- **Criterios:** ejecución programada verificable; informe recuperable; conteo correcto de delegaciones activas; evidencia de revisión y acciones; pruebas de autorización, periodicidad, fallos y duplicados.
- **Relaciones:** AUD-NG-160, AUD-NG-161, AUD-NG-219, AUD-NG-220.

- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Bajo · Seguridad · Gobierno
- **Archivos Involucrados:** `backend/user-service/Code.gs`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P3-03 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-F4-P3-03] C1.92 — Revisión de TAREA-F4-P3-03
### [AUD-NG-231] Hacer fail-safe y trazable la auto-reconciliación de identidades
- **Origen del Hallazgo:** C1.92 / TAREA-F4-P3-03.
- **Severidad/Clasificación:** Alta (P1) · Integridad de datos · Operación destructiva · Seguridad.
- **Archivos Involucrados:** backend/user-service/Code.gs.
- **Dependencias Expuestas:** auditAndReconcileIdentityInconsistencies, Usuarios, DelegacionesSeguridad, HistorialAdscripciones, CacheService, LockService, logStructuredEvent.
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

===============================================================================
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Bajo · Integridad · Identidad
- **Archivos Involucrados:** `backend/user-service/Code.gs`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-016 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-016] Mejorar la experiencia de uso, accesibilidad y adaptación móvil del proceso de admisión
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P3-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.14, Brecha P3-01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `admision.html`, `js/ui-common.js`, `css/`
