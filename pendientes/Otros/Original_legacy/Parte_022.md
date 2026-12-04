- Aceptación: cada escenario tiene resultado esperado; bypass, IDOR y scopes cruzados se deniegan; permisos legítimos siguen operativos.
- Prioridad: P0. Estado: Pendiente.

---

<!-- ID: TASK-654 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK05.md -->
### [ ] [TASK-654] Implementar rollback real y comprobar la integridad restaurada
- **Hallazgo:** AUD-NG-299.
- **Severidad:** CRÍTICO/P0.
- **Objetivo:** restaurar efectivamente una versión válida y verificar el resultado antes de reportar éxito.
- **Acción:** definir fuente versionada y resoluble del código/esquema; ejecutar restauración controlada; incorporar prevalidación, respaldo, protección ante concurrencia, comprobación de integridad posterior y registro del resultado real; rechazar targets inexistentes.
- **Archivos/módulos:** backend/developer-service/Code.gs; docs/architecture/staged-migration-procedure.md; pruebas de regresión de rollback.
- **Dependencias/riesgos:** despliegues Apps Script, esquemas Sheets, respaldos, permisos y consistencia de datos; nunca probar contra datos institucionales productivos sin autorización y aislamiento.
- **Alcance:** rollback verificable y no destructivo en entorno aislado; no ejecutar restauración productiva durante esta auditoría.
- **Criterios de aceptación:** target inexistente se rechaza; fallo de restauración no devuelve success; código/esquema restaurados coinciden con baseline; integridad se comprueba con evidencia independiente; rollback repetido o interrumpido tiene comportamiento definido.
- **Prioridad:** P0.
- **Estado:** Pendiente.

---

<!-- ID: TASK-659 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK06.md -->
### [ ] [TASK-659] Hacer transaccional la finalización de cargas y la confirmación de entregas
- **Hallazgo:** AUD-NG-304.
- **Severidad:** CRÍTICO/P0.
- **Objetivo:** impedir success/COMPLETED hasta que el archivo final exista y su integridad esté verificada.
- **Acción:** reconstruir en estado provisional; validar todos los fragmentos esperados, hash/tamaño y existencia del archivo final; verificar fileId y propiedad/relación con la sesión antes de registrar entrega; devolver error si reconstructFileParts falla; persistir COMPLETED solo después de verificar el resultado; conservar la versión anterior hasta que la nueva se haya confirmado; separar borrador de entrega definitiva; definir compensación segura ante fallo entre Drive y Sheets.
- **Archivos/módulos:** backend/task-service/Code.gs; js/student.js; pruebas de carga y entrega.
- **Dependencias:** TASK-656; almacenamiento Drive; modelo de sesiones y versiones.
- **Alcance:** flujos directos, fragmentados y reanudables; no ejecutar pruebas destructivas con archivos académicos reales.
- **Criterios de aceptación:** fallos de cuota/API/reconstrucción nunca devuelven success ni COMPLETED; fileId inexistente/recurso incorrecto se rechaza; el registro Entregas solo se confirma después de verificar el archivo final; la versión anterior se conserva hasta confirmación de la nueva; pruebas de duplicado, fragmento faltante y reintento.
- **Prioridad:** P0.
- **Estado:** Pendiente.

---

<!-- ID: TASK-663 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK08.md -->
### [ ] [TASK-663] Persistir relaciones reutilizables rol-responsabilidad-capacidad-módulo-ámbito
- **Hallazgo:** AUD-NG-309.
- **Severidad/Prioridad:** CRÍTICO/P0.
- **Objetivo:** implementar relaciones muchos-a-muchos con independencia de permisos y ámbitos.
- **Archivos/componentes:** USER Code.gs, DEVELOPER Code.gs, tablas/hojas de relaciones, motor RBAC, dashboard y asignaciones.
- **Dependencias:** TASK-661, TASK-662, TASK-501, TASK-505 y TASK-488.
- **Alcance:** persistir rol-responsabilidad, responsabilidad-capacidad y asignaciones de usuario con roleId, responsibilityId, moduleId, operation/capacityId y scope; evitar que una actualización por userId+scopeType sobrescriba otra relación de rol; revocar solo la relación seleccionada; recalcular permisos efectivos sin borrar definiciones compartidas.
- **Aceptación:** una misma capacidad se asigna a dos roles con permisos/ámbitos diferentes; retirar una relación no altera la otra; múltiples roles/responsabilidades quedan persistidos y recuperables; fallos de escritura no devuelven éxito.
- **Estado:** Pendiente.

---

<!-- ID: TASK-666 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK09.md -->
### [ ] [TASK-666] Aplicar enforcement contextual fail-closed a todas las operaciones backend
- **Hallazgo:** AUD-NG-312.
- **Severidad/Prioridad:** CRÍTICO/P0.
- **Objetivo:** garantizar que cada lectura, búsqueda, listado y mutación valide el ámbito contra identidad y rol derivados de credenciales verificadas.
- **Archivos/componentes:** backend/user-service/Code.gs; backend/academic-service/Code.gs; servicios que consultan o modifican recursos académicos.
- **Dependencias:** TASK-501, TASK-636 y TASK-663.
- **Alcance:** definir políticas de ámbito por acción/recurso; resolver identidad desde claims; mapear grado, sección, asignatura, departamento, carrera, nivel y período a la asignación; validar antes de leer o escribir; denegar ante ausencia de asignación, parámetro requerido, hoja, dato, catálogo o error de consulta; impedir que el cliente elija qué control se ejecuta omitiendo scopeType/requestedValue.
- **Criterios de aceptación:** llamadas directas sin contexto requerido son rechazadas; registros fuera del ámbito no aparecen en listas/búsquedas ni pueden leerse o modificarse; errores de fuente de autorización producen denegación; el rol del payload no sustituye el claim verificado; las pruebas cubren lecturas y mutaciones.

---

<!-- ID: TASK-680 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK16.md -->
### [ ] [TASK-680] Implementar aprovisionamiento real y verificable de espacios funcionales
- Origen: AUD-NG-339.
- Severidad/Prioridad: CRÍTICO/P0. Estado: Pendiente.
- Objetivo/acción: conectar registro central a Spreadsheet real configurado por Script Properties; crear/copiar plantillas en Drive; asignar permisos mínimos y protecciones; persistir RegistroSpreadsheets e HistorialProvisionamiento; hacer idempotente el proceso; rechazar IDs sintéticos y eliminar fallbacks que reporten éxito si no se creó/reabrió el recurso; validar acceso efectivo por rol.
- Archivos/módulos: backend/developer-service/Code.gs; backend/user-service/Code.gs; backend/academic-service/Code.gs.
- Dependencias: F8-Task19, F8-Task20, F8-Task22; configuración de Drive y propiedades.
- Aceptación: archivo existe y se abre por ID real; registro/historial persistidos; permisos de Drive/hojas comprobados; segunda ejecución no duplica; errores de creación/acceso producen FAIL, nunca PASS simulado.
- Amplía: F8-Task19/20/22.

---

<!-- ID: TASK-681 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK16.md -->
### [ ] [TASK-681] Persistir solicitudes y entregar eventos interservicio con garantías
- Origen: AUD-NG-342.
- Severidad/Prioridad: CRÍTICO/P0. Estado: Pendiente.
- Objetivo/acción: provisionar SP_ComunicacionesInstitucionales; persistir solicitudes, participantes, conversaciones, mensajes e historial; validar estado real y permisos del actor desde claims; crear outbox/event store con destinatario, handler, correlationId e idempotencyKey; implementar consumidores por servicio, confirmaciones, DLQ/reintentos y auditoría de entrega; conectar ACADEMIC y otros servicios por contratos.
- Archivos/módulos: backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/developer-service/Code.gs; js/api.js; js/ui-common.js.
- Dependencias: F8-Task21, F8-Task23; catálogo de servicios/contratos y permisos.
- Aceptación: solicitudes/transiciones sobreviven a nuevas ejecuciones; historial inmutable; autorización de servidor; evento recibido y confirmado por servicio destino; reintentos idempotentes sin duplicar notificaciones/mutaciones; fallos quedan en DLQ observable.
- Amplía: F8-Task21/23 (CA-ARQ-111/112/115).

---

<!-- ID: AUD-NG-005 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-005] Garantizar revocación inmediata y coherente del estado de cuenta en todos los servicios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-005
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs, backend/academic-service/Code.gs, backend/accounting-service/Code.gs
- **Dependencias Expuestas:** Usuarios, CacheService, acct_state_*, revoked_user_*, revoked_session_*, revokeUserSession, invalidateUserRoleCache, purgeSecurityCaches, dispatchSecurityEvent, manageInstitutionalDataCache
- **Descripción del Alcance:** Centralizar o coordinar la invalidación de cachés de estado de cuenta y sesiones para que una suspensión, desvinculación o revocación se aplique en todos los servicios sin esperar a la expiración de caché. La invalidación debe ser verificable y no debe limpiar accidentalmente una marca de revocación.
- **Criterios de Aceptación:** Tras desactivar una cuenta, todos los servicios rechazan nuevas solicitudes en la siguiente operación; las pruebas cubren caché caliente y fría, revocación de sesión y fallos parciales; cada servicio confirma la aplicación del evento antes de reportar propagación exitosa.
- **Ampliación C1.26 / FASE2-T19:** En USER, verifySessionToken conserva acct_state_<userId> durante 60 segundos. manageAccountState cambia la hoja pero no invoca directamente invalidateUserRoleCache; el único archivo del proyecto USER no contiene una definición local de dispatchSecurityEvent, aunque la llama después de escribir el estado. loginUser bloquea la cuenta tras cinco intentos fallidos y registerUser(forceUpdate) puede reactivarla sin purgar acct_state. invalidateUserRoleCache elimina user_role_ (sin escritura identificada en el archivo) y acct_state_. La invalidación debe ejecutarse y verificarse en todos los cambios de estado, incluidos bloqueos automáticos y reactivaciones; no debe declararse éxito si falla.
- **Ampliación C1.74:** revokeUserSession escribe revoked_user_/revoked_session_ solo en el ScriptCache de USER. ACADEMIC, ACCOUNTING, EXAM y TASK consultan sus propios ScriptCache y tienen purgeSecurityCaches, pero la rama sessionId elimina revoked_session_<id> en vez de establecerlo; para SESSION_REVOKED sin accountState tampoco se crea revoked_user_. En USER, doPost referencia dispatchSecurityEvent, processSecurityEventQueue, getSecurityEventsQueue y purgeSecurityCaches sin definiciones locales encontradas en el código versionado; manageAccountState llama dispatchSecurityEvent después de modificar la hoja y no invalida directamente la caché. manageInstitutionalDataCache(FLUSH_GLOBAL) solo registra/loguea la purga y no elimina las claves globales. No se demuestra propagación efectiva entre servicios.
- **Criterios adicionales:** Con caché caliente y fría, probar suspensión, bloqueo por fuerza bruta, desactivación, reactivación y revocación en USER, TASK, EXAM, ACADEMIC y ACCOUNTING. Confirmar rechazo en la siguiente operación o documentar un límite de propagación verificable; simular fallos parciales de invalidación y comprobar que el resultado no se reporta como propagado. La revocación por sessionId debe escribir la marca que leen los validadores, nunca eliminarla.
- **Ampliación C1.75:** loginUser (2479-2554) incrementa el contador de fallos en Usuarios, columna 12, y al llegar a cinco escribe directamente "Bloqueada" en columna 11 (2542-2545). Esta transición automática no pasa por manageAccountState (2342-2386), no invoca invalidateUserRoleCache ni el dispatcher de seguridad y no confirma propagación de acct_state_ a los demás servicios. Se mantiene dentro del alcance de este hallazgo; no crear duplicado por el bloqueo automático.
- **Ampliación C1.83 / TAREA-F4-P1-08:** El alcance debe incluir también backend/developer-service/Code.gs. DEVELOPER verifica firma/expiración, pero no consulta revoked_user_, revoked_session_ ni estado vigente; no tiene consumidor ni purgador de eventos de seguridad. En USER, doPost enruta dispatchSecurityEvent/processSecurityEventQueue/getSecurityEventsQueue/purgeSecurityCaches sin definiciones locales. manageAccountState persiste Usuarios!K antes de llamar dispatchSecurityEvent; la referencia ausente genera error posterior a la mutación y doPost responde error sin rollback. revokeUserSession sigue escribiendo solo en ScriptCache USER; loginUser aplica bloqueo automático sin despacho. ACADEMIC/ACCOUNTING/TASK/EXAM implementan purgadores locales, pero eliminan revoked_session_<id> en vez de establecer la marca que consultan sus validadores; SESSION_REVOKED sin accountState tampoco crea revoked_user_. manageInstitutionalDataCache(FLUSH_GLOBAL) registra el pedido, no purga claves.
- **Criterios adicionales:** incorporar todos los consumidores backend, incluido DEVELOPER; cada cambio de estado, revocación de sesión/bloqueo y cambio de privilegios debe generar evento durable, idempotente y correlacionado; ningún productor informa propagación completa sin acuse verificable de cada consumidor; fallos parciales deben quedar recuperables sin ocultar la mutación ya persistida; los reintentos no deben eliminar marcas de revocación ni repetir efectos. Probar suspensión, bloqueo automático, reactivación, revocación por userId/sessionId y cambios de rol en caché caliente/fría, caída de un consumidor, reintento y recuperación. La cola genérica de notificaciones permanece en AUD-NG-176/TASK-474.
- **Ampliación C1.86 / TAREA-F4-P2-02:** `generateSessionToken` (1065-1080) emite tokens con expiración de 24 horas; `revokeUserSession` (2318-2330) escribe `revoked_user_*` y `revoked_session_*` con TTL de 21.600 segundos (6 horas). Si la marca expira y la cuenta sigue Activa, el token firmado puede conservar vigencia hasta completar sus 24 horas. Además, `loginUser` (2479-2547) solo rechaza Suspendida/Desactivada/Bloqueada y permite emitir token para Pendiente/InvitacionEnviada; `verifySessionToken` (1083-1140) exige estado vigente exactamente Activa, por lo que el login puede responder éxito y la siguiente llamada protegida rechazar el mismo token. `manageAccountState` (2342-2386) persiste Usuarios!K antes de llamar a `dispatchSecurityEvent`; el único archivo versionado en backend/user-service es Code.gs y no contiene definición local del dispatcher. La referencia ausente provoca error posterior a la escritura, sin rollback. Se amplía el hallazgo existente; no crear ID nuevo.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-145 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-145] Conectar bitácora central real, filtros y sanitización de datos sensibles
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-145 (REQ-EXP-018).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`; `backend/academic-service/Code.gs`; `backend/developer-service/Code.gs`; `js/developer.js`; `js/api.js`.
- **Dependencias Expuestas:** `logStructuredEvent`, `sanitizePayloadForLog`, `getStructuredLogs`, `getCentralizedLogs`, `renderStructuredLogsTable`.
- **Descripción del Alcance:** El backend USER devuelve campos ingleses (service/functionName/severity/errorCode/message/payload/userRole), pero developer.js espera campos españoles; la UI envía severidad/servicio/limit y el backend solo lee severity/startDate/endDate, por lo que los filtros no funcionan. La sanitización solo enmascara credenciales, no PII/RTN/cuentas/datos financieros. developer-service.getCentralizedLogs devuelve dos logs de muestra hardcodeados y marcar resuelto solo responde éxito sin persistir. La UI usa fallback con registros ficticios.
- **Criterios de Aceptación:** DTO único y filtros por servicio/severidad/fecha/límite funcionales; logs centrales leídos de fuente persistente; marcar resuelto persiste auditoría sin alterar evento original; sanitización de PII y datos financieros definida por esquema; sin registros ficticios como fallback; pruebas de filtros, campos y sanitización.
