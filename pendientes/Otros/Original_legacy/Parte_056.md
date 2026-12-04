- **Alcance:** validar tipo, formato, unicidad y estado de cada ID; comprobar que todo módulo tenga contrato/servicio/acciones/capacidades coherentes; resolver los cuatro IDs huérfanos de la responsabilidad estudiantil; rechazar referencias desconocidas sin guardar parcialmente.
- **Aceptación:** todas las referencias de responsabilidades existen en los catálogos; todos los módulos publicables tienen contrato operativo; una referencia inválida devuelve error y no modifica datos; pruebas cubren IDs desconocidos, inactivos y duplicados.
- **Estado:** Pendiente.

---

<!-- ID: TASK-664 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK08.md -->
### [ ] [TASK-664] Completar historial auditable de roles, responsabilidades y asignaciones
- **Hallazgo:** AUD-NG-310.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo:** registrar historial íntegro e inmutable de creación, actualización, asignación, revocación, activación y desactivación.
- **Archivos/componentes:** USER Code.gs, DEVELOPER Code.gs, registro de cambios y esquema de auditoría.
- **Dependencias:** TASK-663 y sistema de eventos/auditoría.
- **Alcance:** guardar actor derivado de token verificado, fecha, entidad/ID, acción, motivo, estado anterior y posterior completos, roles, capacidades, módulos y ámbitos; preservar versiones históricas al desactivar; auditar cambios de estado antes de retornar.
- **Aceptación:** cada operación deja un evento consultable; el snapshot anterior y nuevo contiene todos los campos relevantes; una desactivación conserva el ID y el historial; no se confía en actor/rol suministrado libremente por el cliente.
- **Estado:** Pendiente.

---

<!-- ID: TASK-665 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK08.md -->
### [ ] [TASK-665] Añadir regresión funcional para el catálogo y las relaciones
- **Hallazgo:** AUD-NG-307 a AUD-NG-311.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo:** probar comportamiento real y no solo presencia de nombres/cadenas.
- **Archivos/componentes:** tests/regression/modular-dashboard-suite.js, suite Developer, USER Code.gs y catálogo.
- **Dependencias:** TASK-661 a TASK-664.
- **Alcance:** pruebas de consistencia cross-service/frontend; referencias inválidas; capacidad compartida con permisos/ámbitos independientes; revocación aislada; catálogo vacío y desactivación total; snapshots de auditoría; fallo de persistencia.
- **Aceptación:** pruebas fallan ante cualquiera de las regresiones descritas; no consideran suficiente un status success de una función que no persiste; el resultado global es error si falla un caso; incluir evidencia de ejecución real en entorno de prueba.
- **Estado:** Pendiente.

---

<!-- ID: TASK-669 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK09.md -->
### [ ] [TASK-669] Corregir filtros frontend para fallar cerrados y reflejar ámbitos efectivos
- **Hallazgo:** AUD-NG-315.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo:** evitar que listados o filtros presenten registros sin clasificación válida o dependan de configuración manipulable del navegador.
- **Archivos/componentes:** js/ui-common.js; pantallas de listados, filtros, búsquedas y dashboards.
- **Dependencias:** TASK-636, TASK-666 y TASK-668.
- **Alcance:** hacer que un atributo ausente/desconocido no pase el filtro; normalizar identificadores; obtener la configuración desde endpoint autenticado; no usar localStorage como fuente de permisos; mantener la validación backend como autoridad y presentar estados de error sin fallback permisivo.
- **Criterios de aceptación:** registros sin el atributo requerido quedan excluidos; alterar currentUser o userScopeConfig no amplía resultados; filtros por cada tipo de ámbito coinciden con la autorización backend; errores de carga no muestran datos sin filtrar.

---

<!-- ID: TASK-671 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK11.md -->
### [ ] [TASK-671] Implementar adaptadores ejecutables y contratos completos para módulos dinámicos
- **Hallazgo de origen:** AUD-NG-321; dependencias AUD-NG-320 y AUD-NG-323.
- **Prioridad:** P1.
- **Objetivo:** conectar cada módulo autorizado con operaciones backend reales y existentes, mediante contratos validados y sin duplicar repositorios ni fuentes de datos.
- **Acción ejecutable:** implementar executor/adaptadores; validar targetService/readAction/writeAction contra dispatchers y permisos del backend; completar el contrato para todos los moduleId que puedan ser asignados; corregir EXAM/gradeSubmission o el servicio responsable; validar parámetros/capacidades; generar navegación/acciones reales; verificar endpoints de despliegue y el registro de servicios antes de declarar ACTIVE.
- **Archivos/módulos afectados:** js/config.js; js/api.js; js/ui-common.js; app/html/dashboards/dynamic-dashboard.html; backend USER/ACADEMIC/TASK/EXAM/ACCOUNTING; pruebas de regresión.
- **Dependencias:** TASK-488, TASK-501, TASK-636, TASK-662, TASK-663 y TASK-670.
- **Criterios de aceptación:** todos los módulos asignables tienen contrato único y válido; cada operación existe en el dispatcher indicado; el executor invoca la operación existente; las tarjetas tienen navegación/acciones funcionales; las capacidades se verifican en backend; ningún módulo crea una fuente de datos paralela; los endpoints se validan antes de habilitar un servicio.
- **Estado:** Pendiente.

---

<!-- ID: TASK-672 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK11.md -->
### [ ] [TASK-672] Aislar fallos de módulos y registrar errores de integración con contexto
- **Hallazgo de origen:** AUD-NG-322 y AUD-NG-324.
- **Prioridad:** P1.
- **Objetivo:** asegurar que un módulo degradado no impida usar otros módulos y que un error no se presente como una respuesta exitosa vacía.
- **Acción ejecutable:** implementar estados y cargas independientes por módulo; usar ejecución concurrente con aislamiento de resultados (por ejemplo Promise.allSettled o equivalente); distinguir error, vacío, denegación y fallback; evitar que fetchApi convierta indiscriminadamente errores de get en status success; registrar servicio, módulo, acción, código, correlación y causa sin secretos; incorporar health check ACCOUNTING; añadir pruebas conductuales de fallo individual, varios fallos, recuperación, navegación y contrato.
- **Archivos/módulos afectados:** js/api.js; js/ui-common.js; js/config.js; backend/developer-service/Code.gs; tests/regression/modular-dashboard-suite.js y nuevas pruebas de integración.
- **Dependencias:** TASK-488, TASK-665, TASK-662, TASK-664 y TASK-671.
- **Criterios de aceptación:** fallo de un módulo no bloquea los módulos sanos; el estado de error nunca se representa como éxito vacío; errores se registran con contexto técnico y sanitización; health check incluye los cinco servicios de negocio; pruebas demuestran fallos aislados y navegación disponible.
- **Estado:** Pendiente.

---

<!-- ID: TASK-673 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK13.md -->
### [ ] [TASK-673] Completar la migración física del frontend a app/ y reconciliar el punto de entrada
- Origen: AUD-NG-329 y AUD-NG-332.
- Prioridad: P1.
- Objetivo: mover o encapsular de forma controlada páginas, scripts, CSS y recursos estáticos bajo app/html, app/js, app/css y app/assets, conservando el punto de entrada público.
- Acción ejecutable: inventariar todos los consumidores; migrar páginas y recursos por etapas; actualizar rutas relativas, links, imports y MODULE_ROUTING_DICTIONARY; mantener compatibilidad de rutas durante la migración; actualizar README, repository-inventory y routing-and-paths; definir explícitamente si index.html es el nombre canónico o si index.htm debe existir como alias compatible.
- Criterios: los archivos fuente del frontend están agrupados en app/; no hay referencias rotas; index.html/index.htm canónico se carga en hosting; recursos, dashboards, PWA y enlaces existentes funcionan; no quedan copias divergentes de la misma fuente.

---

<!-- ID: TASK-674 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK13.md -->
### [ ] [TASK-674] Sustituir el validador declarativo por verificación real del árbol Git y pruebas de estructura
- Origen: AUD-NG-330 y AUD-NG-332.
- Prioridad: P1.
- Objetivo: hacer que validateModularFolderStructure compruebe rutas reales de un manifiesto confiable obtenido del árbol Git/deployment, no una lista hardcodeada ni flags del cliente.
- Acción ejecutable: obtener el manifiesto real; comprobar existencia, tipo, mayúsculas/minúsculas y ubicación de cada carpeta/archivo; validar punto de entrada real; calcular el riesgo de exposición mediante reglas verificables; rechazar rutas traversal; hacer que validateStagedMigrationProgress consuma el resultado real.
- Criterios: si falta app/js, app/css, app/assets o el punto de entrada configurado, el validador devuelve error; no puede marcar Stage 3 como completada por defaults; los resultados se reproducen desde el árbol de la rama; tests negativos comprueban carpetas ausentes, archivos movidos, nombres erróneos y manifiestos falsificados.

---

<!-- ID: TASK-676 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK14.md -->
### [ ] [TASK-676] Descomponer developer-service Code.gs en módulos funcionales con adaptadores compatibles
- Origen: AUD-NG-333.
- Prioridad: P1.
- Objetivo: separar autenticación/transporte, registro de servicios, contratos/configuración, validación, regresión/diagnóstico y operaciones en módulos coherentes.
- Acción ejecutable: inventariar todas las funciones y consumidores; definir módulos destino; extraer por etapas; conservar doGet/doPost y los nombres públicos mediante wrappers/adaptadores; centralizar utilidades; actualizar monolith-decomposition-plan.md, repository-inventory.md y mapa de dependencias; retirar código antiguo solo tras probar ausencia de consumidores.
- Criterios: responsabilidades separadas; no hay copias divergentes; todas las acciones públicas resuelven a una implementación; consumidores existentes continúan funcionando; adaptadores cubren firmas legacy; pruebas de regresión pasan antes/después de cada extracción.

---

<!-- ID: TASK-677 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK14.md -->
### [ ] [TASK-677] Implementar verificación real de contratos y colisiones globales con pruebas conductuales
- Origen: AUD-NG-334 y AUD-NG-335.
- Prioridad: P1.
- Objetivo: verificar declaraciones reales, firmas y ámbito de cada proyecto/servicio.
- Acción ejecutable: construir manifiesto confiable de funciones públicas por servicio; comparar contra dispatchers y firmas; detectar nombres duplicados dentro del mismo ámbito global; tratar nombres iguales en servicios separados como válidos; comprobar adaptadores y consumidores; hacer que la suite ejecute el validador.
- Criterios: función declarada y ruta de dispatcher existen; firma compatible; duplicado real en un mismo proyecto falla; ping repetido en servicios distintos no se marca como colisión; función declarada en catálogo pero ausente falla; cambio de firma sin adaptador falla; pruebas positivas/negativas reproducibles.

---

<!-- ID: TASK-678 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK15.md -->
### [ ] [TASK-678] Construir un mapa arquitectónico canónico, completo y verificable
- Origen: AUD-NG-336 y AUD-NG-337.
- Prioridad: P1.
- Objetivo: documentar el grafo real de dependencias directas/indirectas entre HTML, JS, CSS, servicios, endpoints, contratos y fuentes de datos.
- Acción ejecutable: elegir una ruta canónica para MapaDependencias.md; separar el grafo vigente de la bitácora histórica; inventariar cada página/controlador/estilo/asset; documentar dependencias y consumidores; mapear cada acción a servicio/dispatcher/permiso y tablas; documentar el orden de carga por página y el orden de inicialización; vincular cada entrada a la versión/commit inspeccionado; actualizar repository-inventory, routing-and-paths y spreadsheets-schema.
- Criterios: cada dependencia tiene origen/destino verificable; no hay rutas inexistentes; cada página lista scripts/CSS y orden; cada operación lista servicio/acción/contrato y datos; las fuentes de datos tienen consumidores identificados; el mapa puede reproducirse desde el árbol y se valida en CI.

---

<!-- ID: TASK-679 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK16.md -->
### [ ] [TASK-679] Definir propiedad de escritura y fuente de verdad por entidad maestra
- Origen: AUD-NG-340; también AUD-NG-339.
- Severidad/Prioridad: ALTO/P1. Estado: Pendiente.
- Objetivo/acción: asignar propietario único de escritura por entidad (Persona, Usuario, Expediente, Matrícula, Historial); hacer que servicios consumidores consulten/modifiquen por contratos autenticados del servicio propietario; eliminar escrituras cruzadas en academic-service; definir autoridad/sincronización entre Personas y Usuarios; publicar vistas/proyecciones derivadas sin copias maestras.
- Archivos/módulos: backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/developer-service/Code.gs; js/api.js.
- Dependencias: contratos API, IDs estables, permisos por servicio, estrategia de migración.
- Aceptación: cada entidad tiene un único escritor; llamadas cruzadas usan endpoint/contrato; no hay mutaciones directas fuera del propietario; atributos repetidos tienen política de autoridad/sincronización probada; vistas de solo lectura reconstruibles.
- Amplía: F8-Task16 y F8-Task23 (CA-ARQ-101/102/115).

---

<!-- ID: TASK-682 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK16.md -->
### [ ] [TASK-682] Soportar múltiples roles simultáneos y ámbitos independientes por rol
- Origen: AUD-NG-341.
- Severidad/Prioridad: ALTO/P1. Estado: Pendiente.
- Objetivo/acción: modelar claims de sesión con roles/asignaciones vigentes; resolver permisos efectivos como unión restringida por ámbito/delegación; cambiar clave de upsert para incluir roleId+scopeType y preservar historial/vigencia; invalidar caché al cambiar roles/ámbitos; cubrir cambios de rol y revocación.
- Archivos/módulos: backend/user-service/Code.gs; backend/developer-service/Code.gs; js/api.js y dashboards por rol.
- Dependencias: catálogo de roles/responsabilidades, matriz de permisos, asignaciones de ámbito y auditoría.
- Aceptación: un usuario puede tener dos o más roles vigentes en una sesión; cada acción se autoriza con rol/ámbito correcto; asignar segundo rol no sobrescribe primero; revocar/expirar uno no elimina los demás; pruebas positivas/negativas de conflicto de permisos.
- Nueva tarea: no se encontró equivalente; no duplica F8-Task19 porque resuelve sesión/RBAC end-to-end.

---

<!-- ID: AUD-NG-001 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-001] Corregir la integración del token de sesión entre login y llamadas API
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-001
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** js/auth.js, js/api.js, backend/user-service/Code.gs, backend/academic-service/Code.gs, backend/accounting-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs
- **Dependencias Expuestas:** loginUser, currentUser, fetchApi, generateSessionToken, verifySessionToken
- **Descripción del Alcance:** Conservar el token devuelto por loginUser en la sesión de usuario y transmitirlo en todas las llamadas protegidas. Definir un contrato único de token entre frontend y servicios y evitar que las operaciones protegidas dependan de credenciales que el cliente no conserva.
- **Criterios de Aceptación:** El inicio de sesión almacena la credencial; fetchApi la envía sin permitir que el payload sobrescriba identidad verificada; una operación protegida válida funciona y una llamada sin token es rechazada.
