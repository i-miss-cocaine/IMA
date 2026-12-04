  3. Preservar los mecanismos de integridad criptográfica existentes (cálculo y validación de hash SHA-256).
  4. Permitir consultar y previsualizar las conformidades firmadas directamente desde el historial del proceso.
  5. Mejorar la presentación visual del estado de firma en la interfaz institucional.
  6. Diferenciar claramente los estados: `Pendiente de Firma`, `Firmado`, `Rechazado`, `Firma Inválida / Revocada`.
  7. Evitar registrar dos veces la misma conformidad sobre una etapa resuelta.
  8. Mantener inalterables las firmas históricas aunque el flujo cambie de versión o estructura.
- **Criterios de Aceptación:**
  - [ ] Firmar digitalmente una etapa de workflow de prueba.
  - [ ] Consultar la conformidad y verificar su vinculación con el documento y la decisión.
  - [ ] Intentar firmar dos veces la misma etapa y comprobar que se bloquea la duplicación.
  - [ ] Publicar una nueva versión del flujo y comprobar que las firmas de instancias previas permanecen válidas.
  - [ ] Verificar que la verificación criptográfica confirma la autenticidad de la firma registrada.
- **Estado:** [ ] Pendiente

---
---
### [TASK-473] [F23-Task27] [P3] [Calidad y Testing - Ampliación de Pruebas Automatizadas de Integración y Regresión]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Todas las tareas implementadas de la Fase 23 (`F23-Task01` a `F23-Task26`).
- **Capacidades Relacionadas:** F23-032 y todas las subcapacidades de la Fase 23.
- **Problema Detectado:**
  La suite de pruebas existente está implementada parcialmente y no cubre suficientemente los escenarios de concurrencia, multicuenta, recuperación y ejecución distribuida.
- **Requisitos Funcionales:**
  1. Ampliar las pruebas automatizadas de definiciones, validación estructural y transiciones de flujos.
  2. Validar exhaustivamente permisos y roles RBAC/ABAC sobre cada etapa.
  3. Ejecutar pruebas de estrés con decisiones simultáneas concurrentes para validar `LockService`.
  4. Probar escenarios de solicitudes duplicadas para verificar el motor de idempotencia.
  5. Probar procesos paralelos con compuertas de bifurcación y convergencia AND/OR.
  6. Validar condiciones de enrutamiento basadas en reglas de negocio y montos.
  7. Probar temporizadores, vencimientos de SLA y escalamiento jerárquico automático.
  8. Probar delegaciones temporales de aprobación por ausencia.
  9. Probar comunicación autenticada entre microservicios de diferentes cuentas mediante HMAC.
  10. Probar revocación de credenciales y aislamiento de servicios no autorizados.
  11. Probar simulación de servicios caídos o desconectados.
  12. Validar colas de reintentos con retroceso exponencial.
  13. Probar recuperación y reanudación de trabajos extensos interrumpidos.
  14. Verificar la integridad de la cadena criptográfica de hash en el historial de auditoría.
  15. Probar compatibilidad hacia atrás entre diferentes versiones publicadas de un mismo workflow.
  16. Probar resolución dinámica de fuentes de datos mediante `resolveSpreadsheetSource`.
  17. Asegurar no regresión de todas las funcionalidades y suites previas (Fases 9, 10, 11, 15, 16, 17, 18, 19, 20, 21, 22).
- **Comportamiento Esperado:**
  Las nuevas implementaciones deberán contar con pruebas reproducibles que permitan comprobar que las capacidades existentes continúan funcionando y que las nuevas no introducen regresiones en el ecosistema.
- **Criterios de Aceptación:**
  - [ ] Ejecutar la suite completa y verificar resultados 100% reproducibles y exitosos.
  - [ ] Comprobar que los casos multicuenta se ejecutan en cuentas y servicios de prueba independientes.
  - [ ] Verificar que los escenarios de concurrencia e idempotencia se cubren y pasan satisfactoriamente.
  - [ ] Comprobar que cualquier regresión en funcionalidades previas bloquea la aprobación de la entrega.
  - [ ] Generar un reporte estructurado de resultados por subcapacidad y cobertura de pruebas.
  - [ ] Todas las pruebas de regresión previas (53/53) se mantienen aprobadas al 100%.
- **Estado:** [ ] Pendiente

---
## FASE 24 — INFORMES, INDICADORES Y ANÁLISIS INSTITUCIONAL
---

---

## TAREAS NUEVAS DERIVADAS DE LA AUDITORÍA DE TAREAS MARCADAS COMO COMPLETADAS (NG_beta)

Las siguientes tareas se anexan sin alterar el histórico ni los estados de las 83 entradas originales marcadas como completadas. El estado [X] original se conserva hasta que cada criterio sea revalidado; estas tareas nuevas registran los incumplimientos encontrados.

### [AUD-NG-001] Corregir la integración del token de sesión entre login y llamadas API
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-001
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** js/auth.js, js/api.js, backend/user-service/Code.gs, backend/academic-service/Code.gs, backend/accounting-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs
- **Dependencias Expuestas:** loginUser, currentUser, fetchApi, generateSessionToken, verifySessionToken
- **Descripción del Alcance:** Conservar el token devuelto por loginUser en la sesión de usuario y transmitirlo en todas las llamadas protegidas. Definir un contrato único de token entre frontend y servicios y evitar que las operaciones protegidas dependan de credenciales que el cliente no conserva.
- **Criterios de Aceptación:** El inicio de sesión almacena la credencial; fetchApi la envía sin permitir que el payload sobrescriba identidad verificada; una operación protegida válida funciona y una llamada sin token es rechazada.
- **Ampliación C1.86 / TAREA-F4-P2-02:** USER/loginUser devuelve el token en `result.sessionToken` y `result.data.sessionToken`; sin embargo, js/auth.js (138-160) construye y persiste `currentUser` sin copiar `result.data.sessionToken`. js/api.js (40-57) solo añade `requesterUserId` y `requesterRole`; no transmite `sessionToken` en el cuerpo. Se confirma que el defecto de persistencia/transmisión sigue presente. No crear hallazgo duplicado.
- **Estado:** [ ] Pendiente

### [AUD-NG-002] Eliminar operaciones sensibles de las listas de acciones públicas y aplicar autorización contextual
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-002
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs
- **Dependencias Expuestas:** PUBLIC_ACTIONS, validateRolePermission, getStudentTasks, getAllTasks, getAllStudentProjects, getDriveStorageQuotaMetricsReport, getStudentExams, getAllExams, saveAdmissionDraft, getAdmissionDraft
- **Descripción del Alcance:** Retirar de PUBLIC_ACTIONS las operaciones que acceden o modifican datos institucionales o personales. Obtener el usuario objetivo exclusivamente de claims verificados. Comprobar permisos de rol, relación familiar, grupo, ámbito y propiedad del borrador antes de devolver o modificar registros. Las rutas públicas de admisión deben usar una capacidad opaca de alta entropía vinculada al borrador, no el correo como prueba de identidad. La revocación de sesiones de USER se mantiene en AUD-NG-159.
- **Criterios de Aceptación:** Las consultas y escrituras sensibles sin token/capacidad válida fallan; manipular userId, grado o sección no permite consultar registros ajenos; los borradores no pueden leerse ni sobrescribirse con solo conocer emailResponsable; cada rol obtiene solo los datos autorizados y los intentos indebidos quedan auditados.
- **Ampliación C1.72:** ACADEMIC conserva saveAdmissionDraft/getAdmissionDraft en PUBLIC_ACTIONS; ambos seleccionan por draftKey o emailResponsable y getAdmissionDraft devuelve draftData sin demostrar propiedad. USER logoutUser/revokeUserSession ya está cubierto por AUD-NG-159 y TAREA-F4-P0-03; no forma parte de AUD-NG-002. Esta precisión corrige la clasificación duplicada de C1.72.
- **Estado:** [ ] Pendiente

### [AUD-NG-003] Exigir expiración válida y obligatoria en todos los tokens de sesión
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-003
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs, backend/academic-service/Code.gs, backend/accounting-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs
- **Dependencias Expuestas:** generateSessionToken, verifySessionToken, claims.exp
- **Descripción del Alcance:** Rechazar tokens sin exp, con exp no numérico, vencido o con estructura de claims incompleta. Aplicar la misma validación en todos los servicios que aceptan tokens.
- **Criterios de Aceptación:** Tokens sin expiración, con expiración inválida o vencida son rechazados en todos los microservicios; los tokens válidos emitidos por loginUser siguen funcionando.
- **Ampliación C1.72:** La misma condición if (claims.exp && now > claims.exp) está presente en verifySessionToken de ACADEMIC y ACCOUNTING, además de USER, TASK y EXAM. El archivo de la tarea se amplía para cubrir los cinco servicios.
- **Estado:** [ ] Pendiente

### [AUD-NG-004] Sustituir la derivación predecible del secreto HMAC por configuración segura
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-004
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs, backend/academic-service/Code.gs, backend/accounting-service/Code.gs
- **Dependencias Expuestas:** AUTH_TOKEN_SECRET, Script Properties, computeHmacSignature, generateSessionToken, verifySessionToken
- **Descripción del Alcance:** Eliminar el fallback derivado de SPREADSHEET_ID y exigir un secreto aleatorio de alta entropía configurado fuera del código. Definir distribución segura, rotación y compatibilidad coordinada entre servicios.
- **Criterios de Aceptación:** Si falta el secreto, el servicio falla de forma cerrada; ningún servicio deriva secretos de identificadores públicos; la rotación invalida o migra credenciales según procedimiento documentado.
- **Estado:** [ ] Pendiente

### [AUD-NG-005] Garantizar revocación inmediata y coherente del estado de cuenta en todos los servicios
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
