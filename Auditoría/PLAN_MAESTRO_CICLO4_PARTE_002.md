<!-- Migración literal de Auditoría/legacy/tareas_auditoria_legacy_Parte_001.txt al Plan Maestro Ciclo 4. Contenido fuente preservado. -->

# Plan Maestro IMA — tareas migradas de hallazgos, parte 002

**Fuente:** Auditoría/legacy/tareas_auditoria_legacy_Parte_001.txt · **Estado:** histórico; tareas sujetas a revalidación Ciclo 4.

<!-- Registro tareas original; parte 001/007; offsets Unicode [0,16491); contenido original contiguo. -->

El propósito de este documento es llevar el registro de las tareas derivadas de los hallazgos identificados durante la auditoría pre implementación.


===============================================================================
## TASK-637 — Ficha de trazabilidad y extensión por auditoría
- **ID:** TASK-637 (ID existente; no se crea duplicado).
- **Informe/hallazgo de origen:** `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK02.md`, AUD-NG-281; ampliación actual AUD-NG-344, AUD-NG-345 y AUD-NG-346.
- **Requisito original:** `pendientes/Contabilidad/Pendientes.md`.
- **Severidad/prioridad:** ALTO / P1.
- **Objetivo:** inventariar íntegramente los archivos versionados y preservar trazabilidad del snapshot.
- **Acción ejecutada:** generar catálogo desde Git tree completo con ruta, tipo, tamaño, SHA, área, propósito y condición de uso; ajustar cobertura a 999 blobs actuales; aclarar ruta canónica del mapa.
- **Archivos afectados:** `docs/architecture/repository-inventory.md`; `pendientes/Contabilidad/Pendientes.md`; `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md`.
- **Dependencias:** Git tree completo, documentación vigente e `index.html`; satisfechas.
- **Alcance/exclusiones:** documentación e inventario; sin mover archivos ni modificar código fuente ni punto de entrada.
- **Criterios de aceptación:** 999 rutas únicas; 999 tamaños y SHA; tipo/área/propósito/condición documentados; árbol no truncado; sin rutas inventadas; `index.html` sin cambios.
- **Estado:** Completada.
- **Evidencia de cierre:** tree `b0042a7edd424ebf8efab7bcd1aace3641f08b23`; inventario blob `41f8e122eb7171c9f59a0552c9ad13ac4c90f9b0`; HEAD de partida `39c3d62136a23f58b284d2fee2291698fd114a42`; verificación estructural 999/999.

===============================================================================
## TASK-683 — Desambiguar duplicación histórica de PLAN-IMA-004
- **ID:** TASK-683 (nuevo; comprobado sin colisión en el plan, los siete backlogs y el mapa de dependencias).
- **Informe/hallazgo de origen:** `Auditoría/AUDITORIA_PLAN-IMA-004_C1.282.md`, AUD-NG-343.
- **Requisito original:** `METODOLOGIA_DESARROLLO.md`, sección 3.2; `changueslogs.txt` (registro append-only).
- **Severidad/prioridad:** MEDIO / P2.
- **Objetivo:** desambiguar las dos entradas repetidas de PLAN-IMA-004 sin borrar ni sobrescribir historial.
- **Acción ejecutable:** agregar una nota correctiva al final de `changueslogs.txt` que identifique ambas entradas, explique que describen el mismo cambio y señale la referencia canónica; conservar intactas las dos entradas.
- **Archivos afectados:** `changueslogs.txt`; informe de auditoría de origen.
- **Dependencias:** ninguna.
- **Alcance/exclusiones:** solo trazabilidad documental; no editar entradas anteriores, no reescribir commits, no modificar código.
- **Criterios de aceptación:** nota añadida al final; ambas entradas históricas permanecen byte por byte; referencia canónica identificada; diff y SHA verificados.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.


===============================================================================
## TASK-637 — Seguimiento de reauditoría C1.283
- **ID:** TASK-637 (extensión del ID existente; no duplicar).
- **Origen:** informe `Auditoría/AUDITORIA_TASK-637_C1.283.md`; hallazgo AUD-NG-347.
- **Requisito:** `pendientes/Contabilidad/Pendientes.md`.
- **Severidad/prioridad:** MEDIO / P2 como hallazgo de continuidad; tarea madre ALTO / P1.
- **Objetivo:** mantener el inventario completo después de agregar informes y artefactos versionados durante la iteración.
- **Acción:** incorporar el delta de dos informes C1.282 y el informe C1.283; regenerar snapshot con 1.002 rutas únicas.
- **Archivos afectados:** `docs/architecture/repository-inventory.md`; backlog Contabilidad; Plan Maestro; bitácoras y checkpoint.
- **Dependencias:** tree Git completo y blob del informe C1.283; satisfechas.
- **Alcance/exclusiones:** inventario documental; no modificar código ni punto de entrada.
- **Criterios de aceptación:** 1.002 rutas únicas; tamaño y SHA para cada entrada no autorreferencial; SHA del inventario verificado externamente; tree final no truncado.
- **Estado:** Completada tras C1.283.
- **Evidencia:** tree C1.282 `e052e8781270a0a23aedd2d90177b601d8df063a`; informe C1.283 blob `af96fa04c573dbacdb6c3637aeed35dea9462cad`.


===============================================================================
## TASK-637 — Extensión de auditoría e inventario C1.287
- **ID:** TASK-637 (extensión del ID existente; no duplicar).
- **Informe/hallazgo de origen:** `Auditoría/AUDITORIA_TASK-637_C1.287.md`, AUD-NG-348.
- **Requisito original:** `pendientes/Contabilidad/Pendientes.md`, bloque TASK-637.
- **Severidad/prioridad:** ALTO / P1.
- **Objetivo:** mantener el inventario sincronizado con el HEAD real y todos los artefactos versionados.
- **Acción ejecutable:** reconciliar el Git tree completo, actualizar tamaños/SHA, incorporar rutas omitidas y el informe generado en la iteración.
- **Archivos afectados:** `docs/architecture/repository-inventory.md`; backlog Contabilidad; informe y registros de auditoría.
- **Dependencias:** tree Git recursivo, documentación vigente e `index.html`; satisfechas.
- **Alcance/exclusiones:** documentación e inventario; no mover ni alterar código fuente, no renombrar `index.html`, no adelantar TASK-638.
- **Criterios de aceptación:** 1.011 rutas únicas; metadatos exactos para cada ruta no autorreferencial; tamaño exacto y SHA externo del inventario; tree no truncado; `index.html` intacto; sin rutas inventadas.
- **Estado:** Implementación validada; pendiente de revisión/aprobación del usuario.
- **Evidencia:** tree base `bdce474c52cfc4d85614dcdf6960189748f85ccc` con 1.010 blobs; informe C1.287 incluido en el commit; validación post-commit registrada en el reporte de cierre.

===============================================================================
## TASK-684 — Corregir estado de publicación del checkpoint C1.286
- **ID:** TASK-684 (nuevo; ausencia comprobada en los siete backlogs, Plan Maestro y MapaDependencias).
- **Informe/hallazgo de origen:** `Auditoría/AUDITORIA_TASK-637_C1.287.md`, AUD-NG-349.
- **Requisito original:** `METODOLOGIA_DESARROLLO.md`, sección 20.3; `Auditoría/INDICE_CHECKPOINTS.md`.
- **Severidad/prioridad:** MEDIO / P2.
- **Objetivo:** reflejar el estado real de publicación de C1.286.
- **Acción ejecutada:** actualizar la fila C1.286 a Publicado y registrar el SHA `a77e9a6dc373a66e243d6287743139cea67e4c26`; agregar C1.287 como último checkpoint.
- **Archivos afectados:** `Auditoría/INDICE_CHECKPOINTS.md`.
- **Dependencias:** HEAD verificado y commit C1.286; satisfechas.
- **Alcance/exclusiones:** trazabilidad documental; no alterar el cuerpo histórico de C1.286 ni reescribir commits.
- **Criterios de aceptación:** C1.286 figura como Publicado con SHA correcto; C1.287 figura como checkpoint actual con ubicación y sesión; historial anterior conservado.
- **Estado:** Resuelta en C1.287.
- **Evidencia:** índice actualizado y verificado en el commit de esta iteración.



===============================================================================
## TASK-678 — Ampliación por AUD-NG-350 / C1.289
- **ID:** TASK-678 (ampliación del ID existente; no crear duplicado).
- **Informe/hallazgo:** `Auditoría/AUDITORIA_TASK-638_C1.289.md`, AUD-NG-350.
- **Requisito de origen:** F8-Task15 / TAREA-MOD-05; mapa de dependencias y documentación arquitectónica.
- **Severidad/prioridad:** ALTO / P1.
- **Objetivo:** convertir el mapa histórico en una matriz canónica y verificable por archivo, reconciliada con el inventario vigente.
- **Acción ejecutable:** registrar por cada dependencia origen/destino exactos, tipo (script/link/import/asset/API/evento/persistencia/ruta), consumidor/proveedor, evidencia y rango, sensibilidad de mayúsculas/ruta relativa y estado (estática, dinámica confirmada o inferida). Relacionar cada acción frontend con endpoint, dispatcher, handler y persistencia; distinguir endpoints declarados de deployments comprobados.
- **Archivos afectados:** `Auditoría/MapaDependencias.md`, documentación de arquitectura, fuentes HTML/JS/CSS/GS/JSON consultadas y pruebas de cobertura.
- **Dependencias:** TASK-637 completada; tree Git recursivo e inventario de 1.013 rutas; contratos/dispatchers por servicio. TASK-674, TASK-665, TASK-662 y TASK-671 se coordinan por sus alcances existentes.
- **Alcance/exclusiones:** documentación y verificación de trazas; no mover archivos, cambiar rutas, endpoints, contratos ni código durante la auditoría.
- **Criterios de aceptación:** cobertura de todas las dependencias explícitas del inventario; origen/destino exactos; rutas relativas y sensibilidad a mayúsculas verificadas; referencias dinámicas clasificadas y sustentadas; cada acción API ligada a dispatcher/handler; consumidores y proveedores identificados; endpoints no comprobados no se declaran operativos; diff y revisión documental aprobados.
- **Estado:** En ejecución como ampliación de TASK-678; matriz parcial en C1.289.
- **Evidencia:** informe C1.289 y sección homónima de `Auditoría/MapaDependencias.md`; faltan los grupos de HTML/HTM restantes y la traza exhaustiva de JS/CSS/GS/JSON/recursos.


===============================================================================
## TASK-674 / TASK-678 — Ampliación por AUD-NG-351 / C1.290
- **Hallazgo:** AUD-NG-351 MEDIO/P2; informe `Auditoría/AUDITORIA_TASK-638_C1.290.md`.
- **Evidencia:** `developer-dashboard.html` línea 9 referencia `css/custom.css`; tree recursivo de 1.080 entradas no contiene `css/custom.css` ni archivo `custom.css`. `js/developer.js` sí existe.
- **TASK-674:** ampliar validación para resolver cada ruta local desde su contexto real (página standalone o fragmento inyectado), detectar destinos ausentes y sensibilidad a mayúsculas/minúsculas.
- **TASK-678:** agregar matriz de 26 páginas y traza de juegos por index-ui.js:358–456; registrar la hoja ausente y los huecos no confirmados de Cafetería/Tienda.
- **Criterios verificables:** toda ruta local explícita tiene destino existente o excepción documentada; fragmentos resuelven rutas con el documento anfitrión real; ausencia no se confunde con referencia de fragmento; prueba estática no certifica ejecución.
- No se crean IDs nuevos ni duplicados. Estado: ampliación documentada; auditoría global pendiente.


===============================================================================
## TASK-674 / TASK-678 — Ampliación por AUD-NG-352 y AUD-NG-353 / C1.291
- **AUD-NG-352 MEDIO/P2:** `II_BTP_A/Ofimatica_I/hojas_calculo.html:378` apunta a `imagenes/ordenamiento-y-filtrado.png`; solo existe `imagenes/ordenamiento-y-filtrado.PNG` (y copia bajo Ofimatica_I/imagenes con la misma extensión en mayúsculas).
- **AUD-NG-353 MEDIO/P2:** `pseudocode.html:10–11` declara `IMA-Logo.png` en raíz para favicon/apple-touch-icon; el destino no existe. No sustituir automáticamente por otro logo sin validar la identidad visual prevista.
- **TASK-674:** agregar reglas de detección de diferencias de caso/extensión y destinos PWA ausentes, manteniendo resolución desde el documento anfitrión de fragmentos.
- **TASK-678:** documentar cobertura HTML/HTM 101/101 y los tres hallazgos de ruta AUD-NG-351/352/353 con SHA, línea, destino resuelto e impacto.
- **Criterios de aceptación:** toda referencia local explícita tiene destino exacto o excepción contextual demostrada; rutas con diferencia de mayúsculas/minúsculas se reportan; los iconos PWA se verifican; las plantillas dinámicas no se clasifican como archivos estáticos sin resolver.
- Sin nuevos IDs de tarea. TASK-638 continúa abierta hasta cerrar las capas JS/CSS/GS/JSON y contratos.


===============================================================================
## TASK-674 / TASK-678 — Ampliación por AUD-NG-354 y AUD-NG-355 / C1.292
- **AUD-NG-354 MEDIO/P2:** `sw.js:13` incluye `./css/styles.css` en ASSETS; no existe; la ruta presente es `css/style.css`. `cache.addAll(ASSETS)` en instalación y el registro en `ui-common.js:19` hacen que la dependencia sea crítica para el Service Worker.
- **AUD-NG-355 MEDIO/P2:** `checkMicroserviceHealth` pasa `timeout:6000` en `js/api.js:209`, pero `fetchApi` aborta fijo a 60.000 ms en línea 36 y no consume options.timeout.
- **TASK-674:** extender análisis estático para validar lista ASSETS del Service Worker y todos los destinos cacheados.
- **TASK-678:** integrar grafo de 24 JS, globals, servicios, persistencia, los dos hallazgos y la dirección correcta de PresentationEngine/ui-common.
- **Criterios verificables:** todo asset de precarga existe y el install completa en prueba; los timeouts del llamador y transporte coinciden; el grafo identifica proveedor/consumidor y evidencia. No cerrar sin prueba runtime posterior.
- No crear IDs duplicados; TASK-638 continúa En ejecución.


===============================================================================
## TASK-678 — Ampliación C1.293 / TASK-638
- Se integra la primera pasada de CSS 6/6, GS 6/6 estructural y JSON 27/27.
- Matriz de dispatchers: USER 182, ACADEMIC 241, TASK 44, EXAM 38, ACCOUNTING 240 y DEVELOPER 39 casos.
- Se documentan AUD-NG-356..361 y las ampliaciones de AUD-NG-002, AUD-NG-082 y AUD-NG-084.
- Se mantiene el alcance documental de TASK-678; no modificar código ni endpoints durante la auditoría. TASK-638 continúa En ejecución hasta completar el grafo handler → autorización contextual → persistencia y verificar deployments.

===============================================================================
## TASK-685 — Proteger consultas de evaluaciones por estudiante
- **Hallazgo:** AUD-NG-356, ALTO/P1.
- **Objetivo:** impedir consultas anónimas o por IDOR de exámenes, entregas, calificaciones y comentarios.
- **Archivos:** backend/exam-service/Code.gs; js/student.js; js/teacher.js; contratos EXAM.
- **Acción:** retirar getStudentExams/getAllExams de PUBLIC_ACTIONS salvo DTO público mínimo aprobado; exigir token válido; derivar estudiante de claims; verificar relación tutor/estudiante y ámbito docente; no aceptar userId libre del cliente.
- **Criterios:** una petición sin token se rechaza; cambiar userId no permite consultar otro expediente; estudiantes/tutores solo acceden a relaciones vigentes; docentes solo a grupos asignados; las respuestas no filtran notas/comentarios de terceros; pruebas positivas y negativas por rol.
- **Estado:** Pendiente.

===============================================================================
## TASK-686 — Proteger borradores del portal de admisión
- **Hallazgo:** AUD-NG-357, ALTO/P1.
- **Objetivo:** evitar lectura, sobrescritura o suplantación de borradores mediante email/identificación.
- **Archivos:** backend/academic-service/Code.gs; admision.html; BorradoresAdmision.
- **Acción:** eliminar la autorización basada únicamente en draftKey/email; generar secreto de recuperación/capacidad aleatoria, de alta entropía, vinculada al borrador y con expiración; validar firma/propiedad en lectura y escritura; limitar y auditar cambios; separar la clave pública de seguimiento del identificador interno.
- **Criterios:** conocer un email/DNI no permite leer ni sobrescribir; solo el titular con capacidad válida recupera/actualiza; una capacidad revocada/expirada falla; las respuestas no exponen borradores ajenos; concurrencia y reintentos no duplican ni pisan borradores.
- **Estado:** Pendiente.

===============================================================================
## TASK-687 — Reconciliar contratos API activos sin dispatcher
- **Hallazgo:** AUD-NG-358, MEDIO/P2.
- **Objetivo:** garantizar que cada wrapper usado por el panel de desarrollador llegue a una acción real y autorizada.
- **Archivos:** js/api.js; js/developer.js; backend/user-service/Code.gs; backend/academic-service/Code.gs; SERVICE_URLS y contratos de servicio.
- **Acción:** implementar y autorizar getBackupsList, restoreSpreadsheetBackup y runSystemMaintenance en USER, y exportSchoolYearArchive en el servicio propietario; o retirar/reenrutar wrappers si el contrato vigente está en otro servicio. Revisar también los wrappers declarados sin consumidor identificado antes de mantenerlos como API pública.
- **Criterios:** cada wrapper activo coincide exactamente con dispatcher y handler; actor/rol se deriva de sesión; permisos mínimos; respuesta y errores documentados; panel de desarrollador muestra error real y no mocks como éxito; pruebas por acción y rol.
- **Estado:** Pendiente.

