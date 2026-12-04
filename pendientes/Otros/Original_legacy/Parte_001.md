# Backlog consolidado — Otros

**Estado de esta migración:** todas las tareas se consideran pendientes. Las marcas históricas de completado se han retirado en este destino; esto no constituye verificación de implementación.

**Fuentes integradas:** informes de auditoría de `AUDITORIAS/`, `Pendientes.md`, `completadas.md` y los archivos departamentales preexistentes. Los registros con el mismo identificador se reúnen en una sola tarea.

**Integridad:** se conservan los requisitos originales sin resumen ni paráfrasis. Se eliminan líneas exactamente repetidas tras normalizar espacios/capitalización. Los títulos alternativos se conservan como referencia. Las fuentes originales se mantienen sin alteración para trazabilidad.

---

<!-- ID: AUD-NG-002 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-002] Eliminar operaciones sensibles de las listas de acciones públicas y aplicar autorización contextual
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-002
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs
- **Dependencias Expuestas:** PUBLIC_ACTIONS, validateRolePermission, getStudentTasks, getAllTasks, getAllStudentProjects, getDriveStorageQuotaMetricsReport, getStudentExams, getAllExams, saveAdmissionDraft, getAdmissionDraft
- **Descripción del Alcance:** Retirar de PUBLIC_ACTIONS las operaciones que acceden o modifican datos institucionales o personales. Obtener el usuario objetivo exclusivamente de claims verificados. Comprobar permisos de rol, relación familiar, grupo, ámbito y propiedad del borrador antes de devolver o modificar registros. Las rutas públicas de admisión deben usar una capacidad opaca de alta entropía vinculada al borrador, no el correo como prueba de identidad. La revocación de sesiones de USER se mantiene en AUD-NG-159.
- **Criterios de Aceptación:** Las consultas y escrituras sensibles sin token/capacidad válida fallan; manipular userId, grado o sección no permite consultar registros ajenos; los borradores no pueden leerse ni sobrescribirse con solo conocer emailResponsable; cada rol obtiene solo los datos autorizados y los intentos indebidos quedan auditados.
- **Ampliación C1.72:** ACADEMIC conserva saveAdmissionDraft/getAdmissionDraft en PUBLIC_ACTIONS; ambos seleccionan por draftKey o emailResponsable y getAdmissionDraft devuelve draftData sin demostrar propiedad. USER logoutUser/revokeUserSession ya está cubierto por AUD-NG-159 y TAREA-F4-P0-03; no forma parte de AUD-NG-002. Esta precisión corrige la clasificación duplicada de C1.72.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-159 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-159] Proteger logoutUser y revocación de sesiones contra revocación arbitraria de cuentas
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-159 (auditoría de completadas.md, TAREA-01).
- **Severidad/Clasificación:** Crítico (P0).
- **Archivos Involucrados:** backend/user-service/Code.gs; js/auth.js; js/api.js; js/ui-common.js.
- **Dependencias Expuestas:** PUBLIC_ACTIONS, validateRolePermission, logoutUser, revokeUserSession, verifySessionToken, generateSessionToken, loginUser, CacheService, handleLogout, handleSessionExpired, fetchApi.
- **Descripción del Alcance:** Eliminar el bypass de autenticación para logoutUser. Exigir un token de sesión válido y derivar userId/sessionId exclusivamente de sus claims verificados. El cierre ordinario debe revocar únicamente la sesión actual. Las revocaciones globales por userId deben quedar restringidas a una operación administrativa protegida, con motivo, actor verificado y auditoría. La interfaz debe invocar el cierre remoto antes de eliminar el estado local; no basta con borrar localStorage/sessionStorage.
- **Criterios de Aceptación:**
  - Una llamada sin token o con token inválido no puede revocar ninguna sesión.
  - Un usuario solo puede cerrar la sesión identificada por sus propios claims; manipular userId/sessionId en el payload no cambia el objetivo.
  - Una revocación global requiere rol/permiso administrativo explícito y deja actor, objetivo, motivo y timestamp auditables.
  - Un usuario puede autenticarse de nuevo después de una revocación de sesión ordinaria; el cierre de una sesión no bloquea tokens nuevos.
  - La UI llama logoutUser con la credencial vigente, espera respuesta y limpia el estado local; los errores de sesión revocada/expirada activan el manejador de cierre local.
  - Pruebas negativas: llamada anónima con userId ajeno, sessionId ajeno, token inválido más userId, token válido con IDs manipulados y revocación administrativa autorizada.
- **Relaciones:** AUD-NG-001 (propagación del token), AUD-NG-005 (revocación coherente entre servicios), TAREA-01, FASE2-T01 y TAREA-F4-P0-03.
- **Ampliación C1.74:** handleLogout en ui-common.js solo borra claves locales y redirige; no llama a logoutUser. handleSessionExpired también limpia estado local, pero api.js no invoca ese manejador al recibir AUTH_PERMISSION_DENIED ni un código específico de sesión revocada. auth.js no conserva sessionToken y api.js no lo transmite, según AUD-NG-001. La revocación backend sigue además limitada al ScriptCache USER, según AUD-NG-005.
- **Ampliación C1.86 / TAREA-F4-P2-02:** Se revalidó que `logoutUser` sigue incluido en `PUBLIC_ACTIONS` (USER 922-925) y acepta `userId/sessionId` del payload; si el token se proporciona, los claims solo rellenan los identificadores que falten, no sustituyen identificadores manipulados. `handleLogout` (ui-common.js 225-235) elimina datos locales y redirige sin llamar a logoutUser. Se confirma el alcance previamente registrado; no crear duplicado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-218 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-218] Hacer atómico y limitar por origen el control de intentos de autenticación
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-218 (TAREA-F4-P0-04, C1.75).
- **Severidad/Clasificación:** Crítico (P0) · Seguridad · Autenticación · Fuerza bruta y denegación de servicio.
- **Archivos Involucrados:** backend/user-service/Code.gs.
- **Dependencias Expuestas:** loginUser, Usuarios (columnas 11-13), LockService, contador de intentos fallidos, estado Bloqueada, ALLOWED_ACCOUNT_STATE_TRANSITIONS.
- **Descripción del Alcance:** loginUser lee el contador de fallos y después lo incrementa/escribe sin exclusión mutua ni operación atómica. Solicitudes concurrentes pueden leer el mismo valor y sobrescribir incrementos, debilitando el umbral de bloqueo. La protección se limita a cinco contraseñas incorrectas para una cuenta existente; no hay ventana temporal, espera progresiva ni limitación de frecuencia por origen confiable. Un tercero puede provocar el bloqueo persistente de una cuenta conocida con cinco intentos y el endpoint no aplica una política de desbloqueo temporal. Las solicitudes con credenciales ausentes y los identificadores inexistentes tampoco consumen un límite por origen.
- **Criterios de Aceptación:**
  - El incremento y la evaluación del contador son atómicos bajo concurrencia; no se pierden intentos simultáneos.
  - Se aplica una política configurable por cuenta y ventana temporal, con espera progresiva o bloqueo temporal y recuperación segura.
  - Se limita también el volumen de solicitudes por origen solo cuando exista una señal obtenida de forma confiable en servidor; no confiar en IP, fingerprint o deviceId arbitrarios del payload.
  - Las respuestas externas no permiten enumerar cuentas ni distinguir contraseña incorrecta, cuenta bloqueada o identificador inexistente.
  - Las solicitudes incompletas, identificadores inexistentes y cuentas bloqueadas quedan sujetas a límites contra abuso sin filtrar información sensible.
  - El bloqueo automático actualiza e invalida el estado de cuenta mediante el flujo coordinado de AUD-NG-005.
  - Pruebas aisladas cubren umbral, ventana, recuperación, concurrencia, solicitudes paralelas, cuenta inexistente, credenciales ausentes, cuenta bloqueada y resistencia a denegación de servicio por bloqueo inducido.
- **Relaciones y límites:** AUD-NG-145 conserva el alcance de bitácoras, sanitización y trazabilidad; AUD-NG-005 conserva la propagación/invalidez del estado Bloqueada; AUD-NG-159 conserva la protección de logout/revocación. AUD-NG-218 se limita a atomicidad, rate limiting y política antiabuso; no duplica esas tareas.
- **Estado:** [ ] Pendiente

---

<!-- ID: F19-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK01] Aislar y controlar existencias multialmacén en el Kardex
- **Hallazgo de origen:** secciones B, C.2, D, E/F19-02, PT-04 y G.1; ampliación posterior AUD-NG-142.
- **Severidad:** Crítica. **Objetivo:** mantener saldos físicos y consolidados correctos por artículo y ubicación.
- **Acción ejecutable:** calcular saldo anterior/nuevo por `itemCodigo` y `ubicacionResponsable`; normalizar ubicación histórica vacía a Bodega General; proteger movimientos con ScriptLock; validar tipos de movimiento permitidos y rechazar tipos desconocidos sin sobrescribir saldo con la cantidad solicitada.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `recordInventoryMovement`, `getInventoryKardex`, `InventariosKardex`, `js/accounting.js`.
- **Dependencias/riesgos:** ubicaciones históricas, transferencias, conteos físicos y reportes; riesgo de alterar saldos de otras bodegas o reescribir balances históricos.
- **Alcance:** integridad del Kardex por ubicación y tipos válidos; no borrar movimientos ni reconstruir saldos sin conciliación.
- **Criterios de aceptación:** saldo por artículo/ubicación independiente; consolidado igual a suma de ubicaciones; salida local bloqueada si no hay stock; ubicación vacía normalizada; tipo desconocido rechazado; movimiento inválido no modifica saldos; concurrencia no pierde actualizaciones.
- **Prioridad:** P0. **Estado:** Pendiente de revalidación/ampliación.
- **Reconciliación:** TASK-019/F19-Task01 se declaró completada el 2025-11-03 con filtrado local y pruebas reportadas. AUD-NG-023 advierte que la suite F19 usa datos simulados y AUD-NG-142 añade aceptación de tipos desconocidos con saldo incorrecto. Conservar TASK-019 como implementación histórica y ampliar esta tarea; no repetir el trabajo multialmacén ya realizado.
- **Evidencia de cierre:** pendiente para AUD-NG-142 y pruebas conductuales reales; la evidencia histórica de pruebas nominales no basta para cerrar la ampliación.

---

<!-- ID: F19-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK03] Validar transaccionalmente transferencias entre almacenes y recepción de destino
- **Hallazgo de origen:** secciones B, C.2.5, D, E/F19-05 y G/H P0; registros TASK-021 y AUD-NG-142.
- **Severidad:** Crítica. **Objetivo:** impedir transferencias superiores al stock local y recepciones superiores a lo despachado.
- **Acción ejecutable:** validar stock origen bajo ScriptLock; registrar transferencia con identificador y estados; implementar confirmación de recepción por custodio destino, cantidades recibidas/rechazadas y discrepancias; bloquear `cantidadRecibida > cantidadDespachada`; actualizar Kardex en forma atómica solo al confirmar.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `transferInventoryStock`, `confirmTransferReceipt`, `getInventoryTransfers`, `InventariosKardex`, nueva/actual hoja `TransferenciasInventario`, `js/accounting.js`.
- **Dependencias/riesgos:** F19-Task01, ubicaciones, estados de transferencia y permisos de remitente/receptor; riesgo de inflar existencias o confirmar dos veces.
- **Alcance:** despacho, tránsito, recepción total/parcial/rechazo y conciliación; no permitir que la UI altere saldos directamente.
- **Criterios de aceptación:** stock origen suficiente; origen/destino distintos; transferencia identificable e idempotente; recepción no supera cantidad despachada; diferencias quedan justificadas; Kardex se actualiza una sola vez por recepción confirmada; consolidado institucional se conserva.
- **Prioridad:** P0. **Estado:** Pendiente de revalidación.
- **Reconciliación:** TASK-021/F19-Task03 documenta un plan de acción para validación, persistencia y recepción, pero no contiene evidencia de cierre. AUD-NG-142 confirma que `confirmTransferReceipt` no limita la cantidad recibida. Completar/reabrir TASK-021 según el estado real, sin duplicar el flujo ya iniciado.
- **Evidencia de cierre:** pendiente para límite de cantidad recibida, persistencia, idempotencia y pruebas de transferencia real.

---

<!-- ID: F19-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK13] Validar autorización, ubicación física y atomicidad en la entrega de requisiciones
- **Hallazgo de origen:** AUD-NG-142, REQ-EXP-015, evidencia sobre `deliverMaterialRequisition`.
- **Severidad:** Crítica. **Objetivo:** impedir entregas no aprobadas y descuentos sobre una ubicación incorrecta.
- **Acción ejecutable:** exigir requisición aprobada y vigente; adquirir lock; resolver almacén/ubicación física autorizada; validar saldo local; ejecutar descuento y cambio de estado como una sola operación idempotente.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `deliverMaterialRequisition`, `MaterialesSolicitudes`, `InventariosKardex`, `AlmacenesUbicaciones`.
- **Dependencias/riesgos:** F19-Task01, aprobaciones, permisos por ubicación y F19-Task07; riesgo de entrega no autorizada, stock negativo y doble despacho.
- **Alcance:** entrega física de requisiciones; no permitir bypass de aprobación ni tratar el departamento como almacén por defecto sin referencia válida.
- **Criterios de aceptación:** solicitud aprobada antes de entrega; almacén de origen explícito; saldo suficiente; lock y operación idempotente; estado y Kardex se actualizan una sola vez; reintentos no duplican salida.
- **Prioridad:** P0 (asignada por severidad crítica de AUD-NG-142). **Estado:** Pendiente. **Tipo:** nueva tarea derivada de hallazgo posterior.
- **Evidencia de cierre:** pendiente; AUD-NG-142 no acredita corrección.

---

<!-- ID: F19-TASK15 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK15] Evitar el doble descuento de repuestos al actualizar órdenes de mantenimiento
- **Hallazgo de origen:** AUD-NG-142, REQ-EXP-015, evidencia sobre `manageMaintenanceOrder`.
- **Severidad:** Crítica. **Objetivo:** garantizar que cada consumo de repuesto se registre una sola vez por orden.
- **Acción ejecutable:** asociar movimientos de Kardex a un identificador único de consumo/orden; aplicar descuento solo en transición válida a Resuelto/Completado; al editar una orden completada, no repetir el consumo; permitir ajustes explícitos con trazabilidad.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `manageMaintenanceOrder`, `MantenimientoOrdenes`, `InventariosKardex`.
- **Dependencias/riesgos:** estados de orden, F19-Task01 y movimientos de repuestos; riesgo de inventario negativo o doble gasto.
- **Alcance:** idempotencia de consumo en mantenimiento; no bloquear ediciones administrativas que no cambian repuestos.
- **Criterios de aceptación:** cada repuesto se descuenta una vez; reintento/edición no duplica movimiento; cambio de cantidad genera ajuste explícito; orden y Kardex conservan referencia cruzada.
- **Prioridad:** P0 (asignada por severidad crítica de AUD-NG-142). **Estado:** Pendiente. **Tipo:** nueva tarea derivada de hallazgo posterior.
- **Evidencia de cierre:** pendiente; AUD-NG-142 identifica doble descuento al actualizar una orden completada.

---

<!-- ID: F19-TASK17 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK17] Preservar historial de cambios en activos patrimoniales
- **Hallazgo de origen:** AUD-NG-142, REQ-EXP-015, evidencia sobre `manageAssetItem`.
