<!-- Plan Maestro original; parte 059/071; offsets Unicode [947182,963846); contenido original contiguo. -->

### C1.754 — TASK-105 — ciclo canónico de justificaciones y sincronización de asistencia
- Se completó el ciclo USER→ACADEMIC con identificador estable, fechas múltiples, resolución de sesiones exactas, adjuntos con integridad, revisión administrativa y proyección coherente.
- Se implementaron aprobaciones totales/parciales, configuración institucional, modo de conformidad previa docente con hash, idempotencia, bloqueo, recuperación/reconciliación y revocación reversible.
- Se integró el portal familiar para rangos de fechas, bandeja de Secretaría para revisión total/parcial/rechazo y visualización docente de todas las fechas.
- Department Scope Contract run 43742077374 SUCCESS (Node.js 24, contratos de justificación canónica/ABAC y sintaxis Apps Script/JS/clients); Identity Mapping run 43742077382 SUCCESS.
- TASK-105 completada en código/revisión/CI; BETA-FUNC-103 pendiente de validación real en Apps Script/Sheets/Drive beta.
- **Siguiente P0 por orden del Plan Maestro:** TASK-106 — integridad criptográfica, versionado y protección contra sustitución de evidencias documentales.


## Seguimiento operativo — C1.798
- **AUD-NG-078:** endurecimiento del registro central DEVELOPER implementado y verificado por contrato Node.js 24/GitHub Actions (run 44083437083 SUCCESS). Se rechazan metadatos placeholder, permisos duplicados/wildcard, cabeceras malformadas y migraciones con filas inválidas; BETA-FUNC-118 queda Pendiente beta.
- **CI transversal:** Department Scope run 44083424646 falla en Phase22 document management después de 79 pasos PASS; el fallo no pertenece a AUD-NG-078 y no se modificó ese módulo.
- **Siguiente subalcance elegible:** AUD-NG-080 — historial de cambios de servicios con actor verificado y persistencia consistente; revisar el dispatcher, el contexto de sesión y la serialización bajo LockService.


## Seguimiento operativo — C1.799
- **AUD-NG-080:** historial de altas/cambios DEVELOPER implementado con actor de sesión firmada, escritores privados, LockService y compensación; contrato Node.js 24 run 44084385150 SUCCESS. BETA-FUNC-119 pendiente de concurrencia y persistencia reales.
- **CI transversal:** Department Scope run 44084206213 falla en Phase22 document management; 82 pasos anteriores PASS. No se modificó el módulo ajeno.
- **Siguiente tarea P0 elegible:** AUD-NG-082 — el fallback payload.authRole permite declarar un rol desde el cliente; exigir sesión firmada y derivar rol exclusivamente de claims verificados.


## Seguimiento operativo — C1.800
- **AUD-NG-082:** autenticación estricta de doPost implementada; todas las acciones no-ping requieren sesión firmada y los roles provienen únicamente de claims verificados. Node 24 run 44084689689 SUCCESS. BETA-FUNC-120 pendiente de deployment real.
- **CI transversal:** Department Scope run 44084661252 falla en Phase22 document management; 82 pasos anteriores PASS. No se modificó el módulo ajeno.
- **Siguiente tarea elegible:** AUD-NG-084 — gestión segura de secretos por servicio con rotación y revocación; revisar getAuthTokenSecret y customSecret antes de conectar los flujos HMAC.


### Seguimiento — C1.801 / AUD-NG-084 en curso
- Se registra como requisito transversal obligatorio en PLAN-IMA-001 la autenticación de credenciales al iniciar sesión y la reutilización eficiente del contexto confiable durante la sesión, sin verificaciones completas ni reconstrucción de roles/permisos por cada actividad ordinaria. Debe aplicarse en todas las futuras tareas de seguridad.
- AUD-NG-084: endurecimiento del secreto HMAC dedicado y orden seguro HMAC→replay lock en USER; contrato nuevo y fixtures consumidores actualizados. CI de HEAD 392738ad aún pendiente; no cerrar hasta obtener evidencia de pruebas.


### Seguimiento — C1.803 / AUD-NG-084 continúa En ejecución
- **Pruebas:** GitHub Actions run 44090439362 en Node 24.22.2 terminó SUCCESS con 42/42 pasos, 0 fallos y 0 omitidos. Incluye el contrato de catálogo HMAC/anti-replay y la regresión de secretos HMAC de sesión en USER, DEVELOPER, ACADEMIC, TASK y EXAM.
- **Estrategia:** ante fallos se inspeccionaron logs y se corrigieron fixtures/filtros para ejecutar la condición real; no se redujo cobertura ni se alteró código funcional para forzar PASS. CLI local no ejecutado por fallo DNS del checkout; se usó Node CLI real en runner Actions.
- **Compatibilidad pendiente:** ACCOUNTING y ACADEMIC mantienen flujos de migración con IMA_MIGRATION_HMAC_SECRET/customSecret explícito, mientras USER ya valida catálogo y versión por servicio. Completar revisión y armonización de rotación/revocación entre emisores y receptores antes de integrar tráfico.
- **Estado:** Pendiente.



## Seguimiento — C1.804 / AUD-NG-084: replay guard ACADEMIC
- **Hallazgo confirmado:** `backend/academic-service/Code.gs` reservaba `requestId` en CacheService antes de validar la firma HMAC y no serializaba atómicamente la consulta/reserva. Una firma inválida podía consumir el identificador y las solicitudes concurrentes podían superar la comprobación.
- **Corrección focalizada:** ahora ACADEMIC calcula y valida HMAC antes de tocar el estado anti-replay; luego realiza check-and-reserve bajo `LockService.getScriptLock()`, con fallo cerrado si no obtiene el bloqueo y liberación en `finally`.
- **Prueba añadida:** `tests/security/academic-interservice-replay-guard.test.js` cubre firma inválida sin consumo de requestId, aceptación posterior de solicitud legítima con el mismo ID, rechazo de replay, contención de lock y reintento sin consumo.
- **CI:** Accounting Import Preflight run **44094505790** sobre commit `0cefb7d23b10dfc01f9df40283f4d926bcdfee85`, Node.js 24.22.2, **43/43 pasos SUCCESS**, incluido el nuevo contrato ACADEMIC. No se redujeron pruebas ni se modificó el código para ocultar fallos.
- **Hallazgo independiente de CI:** Department Scope continúa fallando en Phase 22 por `missing function configureSchoolDocumentTemplate` en `tests/regression/phase22-document-management-suite-contract.test.js`; el mismo fallo aparece en el run previo 44087396968 (commit 392738ad), por lo que es preexistente y ajeno al cambio HMAC. Se deja visible, sin modificar funciones ni pruebas no relacionadas.
- **Compatibilidad aún pendiente:** ACCOUNTING firma con `IMA_MIGRATION_HMAC_SECRET` explícito y ACADEMIC verifica con la misma propiedad explícita; no se comprobó un catálogo versionado/revocación coordinada en ambos extremos. USER sí valida catálogo, versión y fingerprint. La configuración real de Script Properties y deployments no está disponible para inspección desde este repositorio.
- **CLI local:** NOT RUN; no se afirma una ejecución local. Node CLI real ejecutado en el runner GitHub Actions.
- **Estado:** Pendiente.


## Seguimiento operativo — C1.807 / AUD-NG-084
- AUD-NG-084 completada en código y CI: provisioning privado/editor-only en los cuatro servicios, catálogo versionado, rotación solapada, idempotencia, rollback, revocación fail-closed y contrato de matriz 4×4.
- Accounting Import Preflight run 44116081329 sobre HEAD 927384b088af1a60fb1e155000a1a1ed2ef614fc — Node.js 24, SUCCESS. CLI local NOT RUN por indisponibilidad DNS de github.com.
- BETA-FUNC-121 sigue Pendiente beta para comprobar Script Properties/deployments reales; no bloquea la implementación.
- Siguiente tarea elegible: AUD-NG-086 — autorización interservicio por emisor, receptor, acción y versión del protocolo.


# Mandato obligatorio de producto — simplicidad y rendimiento académico (C1.808)

**Vigencia:** 2026-11-17
**Aplicación:** plataforma de gestión académica, especialmente creación/edición de registros, aportes, notas, materiales y adjuntos (archivos, imágenes y videos). Este mandato actualiza prioridades funcionales y de rendimiento; no modifica `Normas_Desarollo.md`, que continúa siendo la única norma operativa.

## Objetivo

Priorizar operaciones académicas fluidas, rápidas y directas. Reducir al mínimo las llamadas de red, las ejecuciones de Apps Script y las validaciones repetidas que no aporten una protección necesaria ni cambien el resultado funcional.

## Flujo obligatorio de una operación académica

1. El usuario inicia sesión con su contraseña almacenada mediante el hash vigente.
2. La aplicación conserva el contexto de sesión y rol de forma eficiente.
3. Al ejecutar una acción, el servicio que realiza esa acción comprueba una sola vez la sesión y el permiso del rol correspondiente en el límite de entrada.
4. El mismo contexto ya verificado se reutiliza durante esa ejecución. El servicio procesa el formulario y los adjuntos requeridos, registra los datos, fecha y usuario responsable, y devuelve el resultado.
5. No se solicita a otro servicio que vuelva a autorizar la misma operación.

## Prohibiciones de sobrecarga

Para los flujos académicos ordinarios no se debe:
- Realizar llamadas de red separadas para adquirir y liberar autorizaciones o leases.
- Revalidar la sesión al adquirir una autorización después de haberla validado para la misma acción.
- Encadenar llamadas Apps Script a otro servicio únicamente para comprobar permisos o legitimar una operación ya autorizada.
- Repetir autorización, validación transaccional, firma, anti-replay, auditoría criptográfica o controles equivalentes por cada archivo, imagen, video o evidencia adjunta.
- Introducir validaciones redundantes de formulario/archivo que no cambien el resultado ni sean necesarias para procesar o almacenar correctamente el contenido.
- Incluir tutoriales como paso obligatorio o parte del flujo académico.

Las llamadas que sean indispensables para transferir o almacenar el archivo pueden mantenerse por necesidad funcional; no deben convertirse en llamadas adicionales de autorización ni en cadenas de validación entre servicios.

## Controles que sí permanecen

- Autenticación de usuario mediante contraseña con el hash vigente.
- Comprobación del permiso del rol para cada acción, realizada una vez en el servicio que la ejecuta.
- Gestión de sesión, cierre remoto y limpieza remota de caché.
- Invalidación de sesión al eliminar una cuenta, impidiendo nuevos accesos con esa cuenta.
- Bloqueo temporal tras varios intentos fallidos de inicio de sesión.
- Validaciones mínimas del formulario y del archivo que sean necesarias para completar la operación, evitar datos imposibles o cumplir los límites reales del almacenamiento. No duplicarlas ni repetirlas en servicios secundarios.

Este mandato no autoriza confiar en un rol declarado por el cliente ni omitir el control de acceso de una acción. La optimización consiste en validar en el punto correcto una sola vez y reutilizar el contexto verificado.

## Criterios de aceptación y pruebas

- Una operación académica ordinaria no ejecuta una llamada de adquisición y otra de liberación de autorización.
- La misma operación no provoca una segunda llamada Apps Script cuyo único propósito sea revalidar sesión, rol o autorización.
- Adjuntar varios archivos no multiplica las llamadas de autorización ni dispara verificaciones de seguridad por archivo.
- El registro guarda los campos del formulario, fecha y usuario responsable; los adjuntos quedan asociados al registro.
- Un usuario con rol permitido puede completar el flujo sin pasos tutoriales ni esperas de validación redundante; un rol no permitido sigue sin poder ejecutar la acción.
- Las pruebas miden llamadas Apps Script/API y latencia antes/después con fixtures locales; se prueban acceso permitido/denegado, sesión expirada y eliminación de cuenta sin añadir validaciones redundantes al camino exitoso.

## Tratamiento del trabajo de seguridad interservicio existente

AUD-NG-084 queda como trabajo histórico ya integrado, no como requisito para cada operación académica. No ampliar su provisioning, rotación, firma o catálogo para envolver CRUD académico o subida de adjuntos. AUD-NG-086 queda descartada para flujos académicos ordinarios. Antes de borrar o desactivar componentes existentes, identificar todos sus consumidores; conservar únicamente los usos funcionales que sigan siendo necesarios para otros módulos y retirar solo lo que se demuestre innecesario. No convertir una limpieza documental en una reescritura masiva.

## Próxima tarea elegible

Realizar un inventario focalizado de los caminos académicos de creación de registros, notas y adjuntos: localizar llamadas de adquisición/liberación, revalidaciones de sesión, llamadas encadenadas de autorización y validaciones repetidas. Medir llamadas y latencia con pruebas locales. Eliminar únicamente las sobrecargas demostradas, manteniendo el control de rol en el punto de entrada y los cinco controles de seguridad enumerados arriba.


# Addendum de reevaluación — C1.809 / mandato académico C1.808

**Estado vigente:** las subcapacidades enumeradas abajo pasan de «Completada» histórica a **Revisión requerida**. Esta marca suspende su aceptación bajo los criterios anteriores, no borra su implementación ni sus pruebas. Los checkpoints históricos se conservan íntegros; este addendum es la fuente vigente para el estado después de C1.808.

## Alcance que se reabre

| Tarea / evidencia histórica | Estado vigente | Motivo de reevaluación |
|---|---|---|
| TASK-153 / AUD-NG-386: C1.458–C1.461 y C1.471 | Revisión requerida | Revisar revalidaciones de identidad, rol, ámbito y ownership dentro de la misma operación académica; conservar las reglas de negocio y la comprobación de rol única en el punto de entrada. |
| TASK-153 / AUD-NG-386: C1.481, C1.482, C1.484, C1.488, C1.490–C1.492 | Revisión requerida | Las rutas de lectura de exámenes/libro/recuperaciones vuelven a ejecutar RBAC/identidad/contexto dentro de wrappers tras el control de entrada. Retirar solo duplicados de autorización; conservar la consulta y los filtros funcionales necesarios. |
| TASK-153 / AUD-NG-386: C1.498–C1.505, C1.509–C1.510 | Revisión requerida | Las mutaciones de notas, recuperaciones, cierre, revisión, reapertura, rectificación y entregas incorporan controles repetidos y/o revalidación de autorización. Reutilizar el contexto autorizado de la acción. |
| TASK-153 / AUD-NG-386: C1.514, C1.520, C1.522–C1.528, C1.533–C1.547, C1.551, C1.555, C1.557, C1.560, C1.562, C1.564, C1.566, C1.568, C1.570, C1.571, C1.579 | Revisión requerida | Los contratos verifican pérdida/revocación de identidad o RBAC durante una misma ejecución y esperan una segunda autorización. Actualizar código y expectativas al modelo de validación única en el límite de entrada. |
| F34-TASK03 / C1.752 | Revisión requerida | El ABAC contextual docente para justificaciones debe alinearse con los privilegios por rol ya definidos y no añadir controles por archivo/evidencia. |
| F34-TASK04 / C1.753; TASK-105 / C1.754 (solo subflujo de evidencia); TASK-106 / C1.755 | Revisión requerida | Revisar hash, integridad y verificaciones por adjunto; conservar únicamente lo indispensable para guardar/recuperar correctamente el contenido y los requisitos funcionales explícitos. |
| TASK-134 / C1.779 | Revisión requerida | C1.812 retiró la revalidación de identidad/rol después del lock y simplificó la carga/lectura, asociando actor, fecha y expediente. Mantener revisión beta real de Drive/Sheets y confirmar que no reaparezcan controles por adjunto. |
| TASK-142 / C1.780 y C1.782 | Revisión requerida | C1.811/C1.812 retiraron el token/stream de un solo uso y el endpoint SHA-256 por documento; el acceso directo conserva RBAC y ámbito funcional. Falta validar la integración UI/Drive real y las superficies documentales restantes, sin reintroducir controles por adjunto. |
| AUD-NG-158 / C1.781 | Revisión requerida | C1.813 simplifica uploadFile y materiales docentes, conserva las asignaciones de aula/tarea y autoría como reglas funcionales, y retira validaciones de contenido por archivo. createTask/updateTask y los flujos de notas/calificaciones siguen pendientes; eliminar solo RBAC/identidad repetidos y permisos dinámicos adicionales, conservando actor, fecha y usuario. |

## Trabajo que no se reabre automáticamente

- Los locks que protegen escrituras concurrentes, evitan filas/versiones duplicadas o permiten rollback no son, por sí mismos, una segunda autorización. Se conservan mientras sean necesarios para la integridad de los datos.
- AUD-NG-084 y C1.804 conservan su alcance de credenciales y anti-replay para sobres de migración/interservicio; no se extienden a CRUD académico ordinario ni a adjuntos.
- TASK-060/C1.796 conserva las consultas interservicio de configuración que recuperan datos funcionales; no son una llamada cuyo único propósito sea volver a autorizar la misma acción.
- AUD-NG-086 continúa descartada para flujos académicos ordinarios.

## Criterio de cierre de la reevaluación

