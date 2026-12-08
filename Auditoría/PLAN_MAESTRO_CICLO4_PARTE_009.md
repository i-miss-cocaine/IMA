# Plan Maestro IMA — Ciclo 4, parte activa 009
**Fecha:** 2026-12-05 · **Fuente:** hallazgos migrados del registro histórico C1.282–C1.930 · **Norma:** NDASC 1.11.

Este registro normaliza tareas nuevas detectadas en el archivo de hallazgos. Sus estados históricos no constituyen cierre Ciclo 4. Antes de implementar cada tarea se debe entender el requisito original, investigar referencias funcionales/técnicas, ejecutar una única auditoría integrada del código actual, registrar plan aquí, implementar y verificar. No crear auditorías repetidas.

## TASK-683 — Desambiguar duplicación histórica de PLAN-IMA-004
- **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN · **Prioridad:** P2 · **Fase:** PM-00/PM-02 documental.
- **Origen:** AUD-NG-343 / C1.282. **Requisito original:** METODOLOGIA_DESARROLLO.md §3.2 y changueslogs.txt.
- **Objetivo:** desambiguar dos entradas históricas de PLAN-IMA-004 sin borrar ni sobrescribir historial.
- **Requisitos:** identificar ambas entradas, explicar si describen el mismo cambio, fijar una referencia canónica y agregar nota correctiva append-only; no reescribir entradas previas ni commits.
- **Aceptación:** nota al final; ambas entradas previas permanecen íntegras; referencia canónica identificada; diff/SHA verificados.

## TASK-684 — Corregir estado de publicación del checkpoint C1.286
- **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN · **Prioridad:** P2 · **Fase:** PM-00 documental.
- **Origen:** AUD-NG-349 / C1.287. **Requisito:** índice de checkpoints.
- **Histórico:** se reportó actualización de C1.286 a Publicado con SHA a77e9a6dc373a66e243d6287743139cea67e4c26 y alta de C1.287.
- **Objetivo:** verificar que el índice vigente conserva el estado real y la referencia exacta de ambos checkpoints; no asumir que el cambio histórico sigue siendo correcto en HEAD actual.
- **Aceptación:** C1.286/C1.287 comparados con Git y archivos; estado y SHA actuales correctos; historial previo conservado.

## TASK-685 — Proteger consultas y operaciones de evaluación por estudiante
- **Estado Ciclo 4:** IMPLEMENTACIÓN EN RAMA · **BETA PENDIENTE** · **Prioridad:** P1 · **Fase:** PM-01/PM-08.
- **Origen:** AUD-NG-356, AUD-NG-371, AUD-NG-372 y AUD-NG-373.
- **Archivos:** backend/exam-service/Code.gs, js/student.js, js/teacher.js y contratos EXAM.
- **Objetivo:** impedir consultas anónimas/IDOR y acceso o modificación de exámenes, entregas, notas, recuperaciones, comentarios y reportes fuera del ámbito efectivo.
- **Requisitos:** token/claims verificados; no aceptar userId/profesorId/authRole del cliente como autoridad; estudiante self-scope; tutor relación vigente; docente asignación vigente de grupo/asignatura/período; examen asociado a asignación; cierres/reaperturas/rectificaciones con permiso explícito; respuestas sin datos de terceros.
- **Aceptación:** pruebas positivas/negativas por rol y relación; IDs alterados o ámbitos omitidos se deniegan; lecturas y mutaciones protegidas; autorización y ownership antes de leer/escribir; concurrencia e integridad de calificaciones verificadas.

- **Seguimiento vigente:** `Auditoría/PLAN_MAESTRO_CICLO4_PARTE_117.md`; roles familiares, ownership del estudiante, roster docente y asignación activa implementados en EXAM. No cerrar hasta pruebas beta y contrato focalizado.
## TASK-686 — Proteger borradores del portal de admisión
- **Estado Ciclo 4:** IMPLEMENTACIÓN EN RAMA · **BETA PENDIENTE** · **Prioridad:** P1 · **Fase:** PM-01/PM-02.
- **Origen:** AUD-NG-357.
- **Archivos:** backend/academic-service/Code.gs, admision.html y BorradoresAdmision.
- **Objetivo:** impedir lectura, sobrescritura o suplantación de borradores por email/identificación.
- **Requisitos:** capacidad/secreto aleatorio de alta entropía vinculado al borrador y con expiración; firma/propiedad verificada en lectura/escritura; límites y auditoría; separar clave pública de seguimiento del ID interno.
- **Aceptación:** email/DNI/draftKey público no autorizan; capacidad inválida/revocada/expirada falla; solo titular autorizado recupera/actualiza; reintentos/concurrencia no pisan ni duplican borradores.

- **Seguimiento vigente:** `Auditoría/PLAN_MAESTRO_CICLO4_PARTE_118.md`; capacidad privada de 256 bits, expiración/revocación, referencia pública separada, límites/auditoría y control de revisiones implementados. No cerrar hasta beta y contrato Node.
## TASK-687 — Reconciliar contratos API activos sin dispatcher
- **Estado Ciclo 4:** IMPLEMENTACIÓN RECONCILIADA EN RAMA · **BETA MANUAL PENDIENTE** · **Prioridad:** P2 · **Fase:** PM-03.
- **Origen:** AUD-NG-358.
- **Archivos:** js/api.js, js/developer.js, USER/ACADEMIC y SERVICE_URLS.
- **Objetivo:** que cada wrapper usado por el panel llegue a acción/handler real y autorizado.
- **Requisitos:** reconciliar getBackupsList, restoreSpreadsheetBackup, runSystemMaintenance y exportSchoolYearArchive; implementar en el servicio propietario o retirar/reenrutar el wrapper según contrato vigente; actor derivado de sesión; permisos mínimos; errores reales sin mocks como éxito.
- **Aceptación:** inventario wrapper→dispatcher→handler→persistencia; cada acción autorizada; respuestas/errores documentados; pruebas por rol.
- **Reconciliación verificada en la rama NG_beta_0.0.0.1_work (HEAD de entrada 78038a28):**
  - `getBackupsList` → `SERVICE_URLS.ACADEMIC` → `listSystemBackups` (dispatcher ACADEMIC) → `listSystemBackups(payload)` → carpeta Drive institucional `New Generation/Respaldos`; se devuelven metadatos reales y estado de validación SHA-256.
  - `restoreSpreadsheetBackup` no tiene wrapper activo. El flujo vigente es `restoreBackup` → `restoreSystemBackup` (dispatcher ACADEMIC) → `executeSelectiveRestoreWithIntegrity`; exige vista previa vinculada al archivo, confirmación explícita, autorización de Administrador, verificación de integridad y respaldo previo.
  - `runSystemMaintenance` no tiene wrapper activo. El flujo vigente es `runMaintenance` → respaldo preventivo ACADEMIC → `executeDataRetentionPolicyCheck` (dispatcher USER); el servicio exige actor de sesión verificada, rol Administrador, confirmación y checksum del respaldo.
  - `exportSchoolYearArchive` se mantiene retirado: no hay wrapper ni botón activo; la interfaz declara que la exportación ZIP no está disponible y no fabrica enlaces ni resultados.
  - `SERVICE_URLS` conserva endpoints configurados USER y ACADEMIC. Los handlers propietarios realizan autorización en servidor; los errores del servicio se propagan sin sustituirse por éxito simulado.
- **Cambio de esta iteración:** se añade una aserción contractual focalizada en `tests/contracts/developer-ops-wrappers.contract.test.js` para fijar el mapeo activo y la ausencia de aliases retirados. No se altera código funcional porque las rutas seguras ya existen.
- **Verificación:** inspección estática de wrapper→dispatcher→handler→persistencia, guardas de rol/sesión, confirmación, checksum y locks; fuente contractual revisada. **NOT RUN:** ejecución Node/CLI y suites GitHub Actions, conforme a NDASC 1.12 §2.3. **BLOCKED:** prueba manual con Apps Script/Sheets y cuentas por rol; requiere despliegue/credenciales.
- **Estado:** implementación reconciliada en rama; TASK-687 permanece abierta hasta completar escenarios beta manuales por rol y confirmar el comportamiento de despliegues USER/ACADEMIC.

## TASK-688 — Completar o retirar handlers referenciados por dispatchers
- **Estado Ciclo 4:** IMPLEMENTACIÓN EN RAMA · **BETA PENDIENTE** · **Prioridad:** P1 · **Fase:** PM-03/PM-08.
- **Origen:** AUD-NG-359.
- **Archivos:** backend/user-service/Code.gs, academic-service/Code.gs y task-service/Code.gs.
- **Objetivo:** evitar ReferenceError y estados parcialmente persistidos.
- **Requisitos:** resolver purgeSecurityCaches, dispatchSecurityEvent, processSecurityEventQueue, getSecurityEventsQueue, generateInstitutionalReport, generateAcademicArchiveZip y manageAccountState; mutaciones y eventos atómicos o reanudables; no responder fallo total si el estado ya cambió sin compensación.
- **Aceptación:** ningún dispatcher referencia handler inexistente; autorización/persistencia definidas; fallos pre/post persistencia probados; eventos reintentables sin duplicados.

- **Seguimiento vigente:** `Auditoría/PLAN_MAESTRO_CICLO4_PARTE_116.md`; outbox y handlers de seguridad implementados, pruebas beta pendientes.
## TASK-689 — Estabilizar IDs y disponibilidad de bancos QuizPro
- **Estado Ciclo 4:** IMPLEMENTACIÓN EN RAMA · **BETA MANUAL PENDIENTE** · **Prioridad:** P2 · **Fase:** PM-05/PM-08.
- **Origen:** AUD-NG-360.
- **Archivos:** js/config.js, js/quizpro.js, js/Banco_Preguntas y fuentes editoriales.
- **Objetivo:** identidad persistente de preguntas y niveles sin contenido accidental.
- **Requisitos:** asignar ID estable/único a las 791 preguntas sin ID; retirar fallback aleatorio para datos persistidos; rechazar/diagnosticar ID ausente; resolver siete bancos vacíos; validar grado/asignatura/nivel y esquema antes de publicar.
- **Aceptación:** IDs estables entre cargas/reinicios; seen_questions/reinforcement y analytics conservan referencias; bancos vacíos no seleccionables salvo alternativa aprobada; sin bucles de recarga.
- **Implementación:** 24 bancos JSON: 17 poblados (1,151 reactivos) y 7 vacíos. Se añadieron 791 IDs deterministas y se conservaron 360 existentes; se normalizaron 132 grados a 11 según `js/data.js` y se clasificaron 20 reactivos sin tipo como `opcion_multiple`. Las rutas de Ofimática I e Informática Aplicada I se corrigieron.
- **Integridad:** se detectaron 86 respuestas/opciones inconsistentes (85 verdadero/falso con opción `Verdade` y 1 opción múltiple `floa`); se conservan y el validador las excluye, sin corrección editorial inventada. Los siete bancos vacíos siguen `[]` y quedan deshabilitados.
- **Código:** eliminados IDs aleatorios; validación estricta de ID/metadatos/esquema y coherencia respuesta-opciones; carga con snapshot de criterios, guardas contra doble carga y respuestas asíncronas obsoletas; no hay reload en bancos sin reactivos válidos.
- **Evidencia:** prueba fuente `tests/contracts/quizpro-bank-identity.contract.test.js`; inspección manual de JSON y unicidad por grupos 499/499 y 652/652. Node/CLI/Actions NOT RUN conforme a NDASC 1.12 §2.3; beta manual BLOCKED por falta de despliegue/entorno. IDs aleatorios históricos no se pueden migrar determinísticamente; no se borraron datos locales.
- **Commits:** `5baaf317eeee957800c21d80cc48dc42f34a971c`, `9f56b20a8902794df1c5ba02a8a6d4d29110d790`, `7f856c8244d5ba39cea58f3f3d298050400c774c`. TASK-689 permanece abierta hasta beta manual.

## TASK-690 — Eliminar secreto predecible en recuperación de contraseña
- **Estado Ciclo 4:** CÓDIGO FAIL-CLOSED VERIFICADO · **SCRIPT PROPERTY DE DESPLIEGUE NO VERIFICABLE** · **Prioridad:** P0 · **Fase:** PM-01.
- **Origen:** AUD-NG-361; el hallazgo era condicionado a ausencia de Script Property.
- **Archivos:** backend/user-service/Code.gs, Script Properties, requestPasswordRecovery/resetPassword.
- **Objetivo:** impedir fabricar tokens con IMA-PORTAL-DEVELOPMENT-KEY-UNSECURE.
- **Requisitos:** verificar primero configuración real; eliminar fallback hardcodeado si existe; exigir secreto aleatorio externo; fallar cerrado si falta; rotación/revocación de tokens antiguos; uso único/JTI y registro de revocación.
- **Aceptación:** sin secreto no se emiten/aceptan tokens; no hay secretos en repo/logs/frontend; token falsificado/alterado/reutilizado/expirado se rechaza; token legítimo solo se usa una vez; rotación probada.
- **Revisión de código en rama:** `getPasswordResetSecret_` lee exclusivamente `PASSWORD_RESET_HMAC_SECRET` de Script Properties y lanza `PASSWORD_RESET_SECRET_NOT_CONFIGURED` si falta o tiene menos de 64 caracteres. No se encontró `IMA-PORTAL-DEVELOPMENT-KEY-UNSECURE` en USER service; no hay fallback de secreto.
- `requestPasswordRecovery` valida secreto antes de cache/Sheet/Mail y retorna respuesta genérica si falta; `resetPassword` falla con `RESET_TOKEN_INVALID` antes de decodificar token. Código incluye HMAC-SHA-256, expiración 1h, JTI UUID, ledger durable, revocación de tokens ISSUED anteriores, single-use bajo ScriptLock y rotación de versión de seguridad.
- No existen `.clasp.json`, `appsscript.json` ni valores de Script Properties en el repositorio; no hay acceso al proyecto Apps Script desplegado en esta sesión. Por tanto, no se puede confirmar el valor/entropía real de la propiedad. La condición de ausencia de fallback en código está descartada, pero la condición de despliegue queda BLOCKED; TASK-690 no se cierra.
- Añadido `tests/contracts/password-recovery-secret.contract.test.js` para preservar el contrato fail-closed, firma, expiración, JTI, revocación, single-use y ausencia de secreto en frontend. NOT RUN.
- **Commits:** `070bebeee823781418d7cd2d7260a6641aa2b8f1` (contrato estático). **Verificación:** PASS inspección estática de USER service y frontend; NOT RUN Node/CLI/Actions conforme a NDASC 1.12 §2.3; BLOCKED comprobación de Script Properties reales y pruebas de tokens en despliegue.

## TASK-691 — Consolidar redefiniciones globales en microservicios
- **Estado Ciclo 4:** PENDIENTE · **Prioridad:** P2 · **Fase:** PM-02.
- **Origen:** AUD-NG-374. **Requisito:** pendientes/Dirección/Pendientes.md.
- **Objetivo:** eliminar redefiniciones globales conflictivas en microservicios preservando validaciones vigentes.
- **Dependencias:** controles PM-01 relacionados con TASK-636/TASK-685.
- **Aceptación:** inventario de símbolos globales; una definición canónica por contrato; consumidores actualizados; pruebas de carga/orden y regresión.

## TASK-692 — Establecer propiedad única de handlers globales en dashboards
- **Estado Ciclo 4:** IMPLEMENTACIÓN EN RAMA · **BETA MANUAL PENDIENTE** · **Prioridad:** P2 · **Fase:** PM-02/PM-07.
- **Origen:** AUD-NG-375. **Requisito:** pendientes/Dirección/Pendientes.md.
- **Objetivo:** asignar propiedad única de handlers globales en dashboards sin cambiar el orden de carga como workaround.
- **Dependencias:** contratos y modularización UI.
- **Aceptación:** mapa handler→módulo propietario; sin duplicados/colisiones; consumidores explícitos; pruebas de carga y navegación.
- **Implementación:** cuatro overrides globales retirados de Teacher; Secretaría queda como propietaria única de analítica, planificación y aulas. Se consolidaron sus listeners, se añadieron guardas anti-duplicado y tokens anti-respuesta obsoleta. Mapa de propietarios y prueba contractual añadidos; beta pendiente. Commit: `8f73b29e44c9a3a43a2791f184a3180e558ee7be`.

## TASK-693 — Formalizar contratos de helpers compartidos y guardas estáticas
- **Estado Ciclo 4:** PENDIENTE · **Prioridad:** P2 · **Fase:** PM-02/PM-08.
- **Origen:** AUD-NG-376. **Requisito:** pendientes/Dirección/Pendientes.md.
- **Objetivo:** contratos explícitos para helpers compartidos y guardas estáticas.
- **Dependencias:** TASK-691, TASK-692 y contratos de identidad/sesión PM-01.
- **Aceptación:** entradas/salidas/errores/invariantes documentados; guards fail-closed; consumidores alineados; pruebas estáticas y contractuales.

## TASK-696 — Aislamiento multi-tenant transversal
- **Estado Ciclo 4:** BLOQUEADA; no elegible hasta resolver dependencias · **Prioridad:** P0 · **Fase:** PM-02.
- **Origen:** AUD-NG-384 / UNI-U01.
- **Objetivo:** asegurar aislamiento institucional multi-tenant en identidad, sesión, API, servicios, guardas y enrutamiento.
- **Requisitos:** registro de tenants, membresía verificada, tenant claim/session/API, guard transversal, enrutamiento fail-closed y pruebas con dos tenants sintéticos; no afirmar fuga real no demostrada.
- **Dependencias bloqueantes:** TASK-153/T153-S01, F29-TASK17 y F37-TASK10. TASK-694/TASK-695 son antecedentes de diseño, no se duplican.
- **Aceptación:** cada solicitud queda vinculada a tenant verificado; IDs de otro tenant denegados en todos los servicios/operaciones; sin fallback global; pruebas cruzadas de lectura/escritura/exportación y concurrencia.

## Reconciliación de IDs repetidos dentro del registro migrado
- TASK-637, TASK-636, TASK-638, TASK-678, TASK-153 y TASK-502 aparecen muchas veces como seguimientos/extensiones; se mantienen como una sola tarea por ID, con cronología y criterios acumulados, no como tareas nuevas.
- TASK-685 aparece como definición inicial y ampliaciones AUD-NG-371/372/373; se unifica en el único bloque TASK-685 anterior.
- TASK-683 y TASK-684 son IDs distintos y conservan objetivos separados.
- TASK-694/TASK-695 se mencionan como diseño completado dentro del hallazgo TASK-696, sin definición ejecutable independiente; no crear duplicados.
- La deduplicación semántica contra las siete listas departamentales y el Plan Maestro histórico continúa en C4-003; esta lista no declara cerrada esa conciliación.

## AUD-NG-230 — Automatizar, persistir y verificar la revisión periódica de privilegios y cuentas
- **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN · **Prioridad:** P2 · **Área:** Otros/Seguridad.
- **Origen:** pendientes/Otros/Original_legacy/Parte_077.md (stub) y Parte_078.md (definición completa), C1.90 / TAREA-F4-P3-01.
- **Objetivo:** automatizar la revisión periódica de privilegios/cuentas y conservar evidencia verificable.
- **Requisitos:** definir frecuencia, propietario, zona horaria y activador temporal; prevenir ejecuciones duplicadas; persistir informe con periodo, versión de política, métricas, detalle permitido, ejecución y resultado; entregar a responsables autorizados y registrar recepción/revisión/decisiones; consultar delegaciones con contexto autenticado y filtro correcto estado Activa; errores parciales explícitos y reintentos seguros.
- **Aceptación:** pruebas de permisos, cuentas privilegiadas/sin login/inactivas, delegaciones Activa/Revocada/Expirada, ejecución duplicada, fallo de entrega y persistencia. No considerar el log como sustituto del informe.
- **Duplicado unificado:** Parte 077 solo contenía el encabezado/origen; Parte 078 contenía la definición completa. Se conserva un único ID y la procedencia de ambos.

## AUD-NG-231 — Hacer fail-safe y trazable la auto-reconciliación de identidades
- **Estado Ciclo 4:** PENDIENTE · **Prioridad:** P1 · **Área:** Otros/Integridad/Seguridad.
- **Origen:** pendientes/Otros/Original_legacy/Parte_078.md, C1.92 / TAREA-F4-P3-03.
- **Objetivo:** evitar revocaciones/desactivaciones destructivas cuando la hoja maestra Usuarios está ausente/vacía y hacer la reconciliación segura, concurrente y auditable.
- **Requisitos técnicos:** abortar sin mutaciones si Usuarios no existe, no tiene esquema válido, está vacía o cae bajo umbral de seguridad; modo diagnóstico por defecto; mutar solo con autoFix === true booleano; lock/compare-and-set y finally; prevalidar candidatos; fallos parciales explícitos y recuperación; delegaciones por ruta de dominio que invalide cache y registre motivo/actor/fecha; adscripciones con actor/motivo/fecha de cierre; evidencia por fila con ID, referencia, estado anterior/nuevo, motivo, actor, timestamp y resultado; validar userId, delegante/delegado, deptId y cargoId contra catálogos/estados.
- **Aceptación:** pruebas hoja ausente/vacía/solo encabezado, autoFix false/"false"/true, fila huérfana, fallo intermedio, concurrencia, cache activa y auditoría por fila.
- **Relaciones:** AUD-NG-219 ciclo de vida/cache de delegaciones; AUD-NG-161 pruebas conductuales; AUD-NG-229 read-modify-write perfiles; AUD-NG-005 propagación de estado. No ampliar este alcance a esos otros controles.
- **Duplicado unificado:** las dos definiciones en Parte 078 son textualmente idénticas; queda una sola tarea canónica.

### Duplicados confirmados en Otros — resultado parcial
- AUD-NG-230: 2 encabezados en partes 077/078; uno era stub, se fusionó con la definición completa.
- AUD-NG-231: 2 encabezados idénticos dentro de Parte 078; se conserva una sola definición.
- Estos IDs quedan pendientes de comparación cruzada con las 71 partes del Plan Maestro y las otras seis áreas antes de declarar la deduplicación global cerrada.
