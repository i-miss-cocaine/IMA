- **Problema:** la prueba de lock es secuencial y no prueba concurrencia real ni coherencia entre módulos.
- **Corrección:** ejecutar operaciones paralelas controladas; probar publicación/cancelación y deduplicación; integrar asistencia/portales; separar suites unitarias, integración y E2E; registrar runId y resultados parciales.
- **Aceptación:** sin carreras/duplicados/estados parciales; vistas coinciden con almacenamiento; reporte identifica PASS/FAIL/BLOCKED incluso ante excepción; sin datos productivos.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-641 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK03.md -->
### [ ] [TASK-641] Reparar y verificar el precache del Service Worker
- **Hallazgo de origen:** AUD-NG-285.
- **Severidad:** Alto.
- **Objetivo:** garantizar que todos los recursos precargados existen y que la instalación del Service Worker termina correctamente.
- **Acción ejecutable:** alinear la ruta CSS con el archivo real o definir el asset correcto; revisar cada elemento de `ASSETS` individualmente y verificar el ciclo install/activate/offline en navegador.
- **Archivos/módulos afectados:** `sw.js`, `css/style.css`, `manifest.json` y recursos enumerados en `ASSETS`.
- **Dependencias y riesgos:** caché offline, actualización de versión de caché y disponibilidad de recursos críticos.
- **Alcance:** precache y ciclo de vida del Service Worker; no reescribir la estrategia de caché fuera de lo necesario.
- **Criterios de aceptación:** cada URL de `ASSETS` responde correctamente; `cache.addAll` completa; el Service Worker instala, activa y sirve recursos offline sin errores de consola.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-642 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK03.md -->
### [ ] [TASK-642] Resolver dependencias JSON del flujo de migración
- **Hallazgo de origen:** AUD-NG-286.
- **Severidad:** Alto.
- **Objetivo:** hacer que la migración utilice una fuente de datos y estadísticas disponible, versionada o generada de forma reproducible.
- **Acción ejecutable:** identificar el proceso legítimo que genera `migrated_questions.json` y `migration_stats.json`; documentar y asegurar sus rutas o sustituir la dependencia por una fuente explícita. Validar que la ausencia de estadísticas no deje al usuario con un resultado ambiguo después de escrituras exitosas.
- **Archivos/módulos afectados:** `js/teacher.js`, `teacher-dashboard.html`, proceso de generación de JSON y servicio ACADEMIC.
- **Dependencias y riesgos:** guardado de preguntas, duplicados en reintentos, reporte de migración y mensajes de estado.
- **Alcance:** resolución de entrada/estadísticas y consistencia del flujo; no ejecutar migraciones sobre datos productivos durante la corrección.
- **Criterios de aceptación:** fuente y ruta disponibles; migración completa con reporte; errores anteriores a escrituras claramente separados de errores posteriores; reintento seguro y verificable.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-644 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK03.md -->
### [ ] [TASK-644] Verificar manualmente las rutas en el entorno de producción
- **Hallazgo de origen:** AUD-NG-288.
- **Severidad:** Alto.
- **Objetivo:** aportar evidencia empírica para CA-MOD-107 y CA-MOD-108.
- **Acción ejecutable:** ejecutar una revisión manual por página y flujo dinámico en el despliegue real; inspeccionar solicitudes HTTP, consola, carga de scripts/CSS/assets, navegación, imports y endpoints; registrar URL probada, resultado y evidencia reproducible. No sustituir la inspección manual exigida por la metodología con escáneres automáticos.
- **Archivos/módulos afectados:** páginas HTML, `js/`, `css/`, `imagenes/`, `app/html/dashboards/`, `sw.js`, configuración de servicios y `docs/architecture/routing-and-paths.md`.
- **Dependencias y riesgos:** acceso al entorno desplegado, permisos, servicios GAS y configuración de hosting.
- **Alcance:** verificación de rutas y dependencias; no realizar cambios de código durante la auditoría.
- **Criterios de aceptación:** todas las páginas/flows incluidos en el alcance tienen registro de verificación; no hay 404 ni errores de carga; Service Worker instala; módulos dinámicos y endpoints resuelven; cualquier excepción queda documentada y bloquea la aprobación.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-646 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK04.md -->
### [ ] [TASK-646] Alinear verificación de sesiones con revocación y estado de cuenta
- Hallazgo: AUD-NG-290. Severidad: Alto.
- Objetivo: rechazar sesiones expiradas, revocadas o de cuentas inactivas.
- Acción: incorporar comprobaciones de revoked_user_, revoked_session_, estado de cuenta y claims requeridos; revisar ausencia de exp.
- Archivos: backend/developer-service/Code.gs; suite de regresión.
- Dependencias/riesgos: CacheService, propiedades de sesión y hoja Usuarios.
- Alcance: tokens DEVELOPER con fixtures aislados.
- Aceptación: pruebas de token expirado, usuario/sesión revocados, cuenta inactiva, firma incorrecta y claims incompletos; token válido pasa.
- Prioridad: P1. Estado: Pendiente.

---

<!-- ID: TASK-649 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK04.md -->
### [ ] [TASK-649] Probar dashboards, navegación, recursos y endpoints
- Hallazgos: AUD-NG-292/296. Severidad: Alto.
- Objetivo: validar carga integral por rol y dependencias frontend/backend.
- Acción: pruebas de renderizado, navegación, scripts/CSS/assets/imports y endpoints en integración aislada; verificar aislamiento ante fallos de módulos.
- Archivos: suite, js/config.js, js/api.js, js/auth.js, dynamic-dashboard.html y servicios backend.
- Dependencias/riesgos: navegador, URLs de prueba, auth y CORS.
- Alcance: integración de pruebas, sin despliegue productivo.
- Aceptación: cada rol ve solo módulos permitidos; sin errores de recursos; endpoints cumplen contratos; fallos aislados no rompen otros módulos.
- Prioridad: P1. Estado: Pendiente.

---

<!-- ID: TASK-650 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK04.md -->
### [ ] [TASK-650] Corregir y fortalecer la suite Node
- Hallazgo: AUD-NG-294. Severidad: Medio.
- Objetivo: validar comportamiento y rutas reales, no solo cadenas.
- Acción: corregir la ruta del mapa a AUDITORIAS/MapaDependencias.md; sustituir comprobaciones textuales por pruebas ejecutables; integrar harness backend con mocks.
- Archivos: tests/regression/modular-dashboard-suite.js y fixtures.
- Dependencias/riesgos: compatibilidad Node y APIs GAS simuladas.
- Alcance: harness aislado, sin servicios productivos.
- Aceptación: rutas correctas; casos ejecutan comportamiento; fallos producen FAIL; prueba negativa demuestra que el harness detecta una regresión.
- Prioridad: P1. Estado: Pendiente.

---

<!-- ID: TASK-652 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK05.md -->
### [ ] [TASK-652] Establecer y verificar una línea base reproducible
- **Hallazgo:** AUD-NG-297.
- **Severidad:** ALTO/P1.
- **Objetivo:** disponer de un punto inicial verificable antes de cualquier migración.
- **Acción:** confirmar estado limpio; crear o recuperar una referencia de versión válida; registrar commit, tree SHA, inventario de archivos, checksums y snapshot de esquema; hacer que el verificador compare esos artefactos y falle si faltan.
- **Archivos/módulos:** docs/architecture/staged-migration-procedure.md; backend/developer-service/Code.gs; documentación de versión y artefactos de baseline.
- **Dependencias/riesgos:** Git, despliegues GAS, esquemas Sheets y permisos de acceso; no crear ni sobrescribir etiquetas sin validar su historia.
- **Alcance:** preparación y verificación de baseline, sin modificar datos productivos.
- **Criterios de aceptación:** referencia de baseline existente y resoluble; commit/tree SHA y checksums registrados; repositorio limpio al capturar; cambios posteriores comparables y prueba negativa cuando falte un artefacto.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-653 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK05.md -->
### [ ] [TASK-653] Implementar verificación real y secuencial de cada etapa
- **Hallazgo:** AUD-NG-298.
- **Severidad:** ALTO/P1.
- **Objetivo:** que cada etapa se considere completada solo con evidencia de su resultado real.
- **Acción:** sustituir catálogos estáticos por comprobaciones de archivos/árbol/rutas/contratos efectivos; registrar artefactos y resultado por etapa; bloquear etapas siguientes ante estados FAIL/BLOCKED; distinguir no ejecutada de aprobada.
- **Archivos/módulos:** backend/developer-service/Code.gs; docs/architecture/staged-migration-procedure.md; tests/regression/modular-dashboard-suite.js y fixtures aislados.
- **Dependencias/riesgos:** acceso de lectura al repositorio, fixtures y entorno de integración; evitar llamadas destructivas a servicios productivos.
- **Alcance:** verificación de las cinco etapas existentes y de sus evidencias, sin declarar ejecución productiva desde pruebas simuladas.
- **Criterios de aceptación:** cada etapa tiene resultado reproducible y evidencia; las verificaciones fallan cuando falta un archivo/recurso; una etapa posterior no puede aprobarse si una anterior está pendiente; las pruebas distinguen PASS, FAIL y BLOCKED.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-655 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK05.md -->
### [ ] [TASK-655] Completar la etapa de módulos compartidos y la trazabilidad por hito
- **Hallazgo:** AUD-NG-300.
- **Severidad:** ALTO/P1.
- **Objetivo:** alinear el plan con todas las fases exigidas y demostrar aislamiento y trazabilidad.
- **Acción:** incorporar explícitamente la etapa de módulos compartidos; separar cambios estructurales de funcionales; registrar por etapa commit/diff, archivos, dependencias, pruebas, resultado, responsable lógico y artefactos; enlazar el gate de regresión y rollback con la evidencia de cada etapa.
- **Archivos/módulos:** docs/architecture/staged-migration-procedure.md; backend/developer-service/Code.gs; AUDITORIAS/MapaDependencias.md; tests/regression/modular-dashboard-suite.js.
- **Dependencias/riesgos:** tareas TASK-650 y TASK-651 de la auditoría F8-Task04; no duplicar su alcance, sino ampliarlas para cubrir las etapas y la propagación de estados.
- **Alcance:** documentación y trazabilidad del proceso; la implementación de pruebas conductuales queda coordinada con TASK-650/TASK-651.
- **Criterios de aceptación:** todas las fases requeridas están enumeradas; cada fase tiene entrada/salida y gate; los cambios funcionales no se mezclan silenciosamente con cambios estructurales; cada resultado es reproducible y trazable a commit/artefactos.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-656 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK06.md -->
### [ ] [TASK-656] Implementar medición autoritativa y fail-closed de cuota Drive
- **Hallazgo:** AUD-NG-301.
- **Severidad:** ALTO/P1.
- **Objetivo:** obtener bytes totales, utilizados y disponibles desde una fuente real y validar su integridad antes de informar NORMAL.
- **Acción:** configurar y verificar explícitamente la fuente oficial de cuota; eliminar el límite arbitrario de 100 archivos como sustituto de la cuota; diferenciar cero real, dato ausente y error; devolver estado UNKNOWN/ERROR si la medición no es confiable; no permitir que el sistema interprete errores como disponibilidad.
- **Archivos/módulos:** backend/task-service/Code.gs; configuración Apps Script versionada y documentación operativa.
- **Dependencias:** permisos Drive, servicio avanzado y modelo de almacenamiento de la cuenta.
- **Alcance:** medición de cuota y validación de datos; no crear aún alertas ni tareas programadas.
- **Criterios de aceptación:** pruebas de cuota real, cuota cero, campos ausentes, API no habilitada, excepción y respuesta parcial; ninguna falla de consulta puede devolver NORMAL; métricas con unidad y fecha.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-657 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK06.md -->
### [ ] [TASK-657] Programar supervisión periódica y conservar tendencia histórica
- **Hallazgo:** AUD-NG-302.
- **Severidad:** ALTO/P1.
- **Objetivo:** detectar preventivamente el crecimiento de almacenamiento sin depender de una consulta manual.
- **Acción:** crear un trigger de tiempo documentado y gestionado de forma idempotente; guardar muestras con fecha, bytes usados/totales/libres, porcentaje, fuente y estado; calcular variación por período y tendencia; registrar fallos de ejecución.
- **Archivos/módulos:** backend/task-service/Code.gs; appsscript.json y documentación de despliegue/operación, una vez incorporados al repositorio.
- **Dependencias:** TASK-656, cuotas de ejecución Apps Script y permisos de almacenamiento.
- **Alcance:** supervisión automática e historial; sin modificar archivos académicos.
- **Criterios de aceptación:** trigger verificable; no duplicación de triggers; muestras persistidas; tendencia reproducible; error de lectura registrado sin falso NORMAL; prueba aislada con datos simulados.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-658 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK06.md -->
### [ ] [TASK-658] Configurar umbrales y entregar alertas administrativas auditables
- **Hallazgo:** AUD-NG-303.
- **Severidad:** ALTO/P1.
- **Objetivo:** permitir que administración configure límites y reciba alertas confiables.
- **Acción:** mover umbrales a configuración validada; distinguir NORMAL, ADVERTENCIA, RIESGO_ELEVADO, CRITICO y ERROR_CONFIRMADO; emitir notificación por canal administrativo definido; registrar transición, fecha, valor, umbral, destinatario y resultado de envío; evitar spam con deduplicación/escalamiento.
- **Archivos/módulos:** backend/task-service/Code.gs; panel administrativo/configuración y mecanismo de notificaciones.
- **Dependencias:** TASK-656 y TASK-657.
- **Alcance:** configuración, entrega de alertas y auditoría; no eliminar automáticamente contenido.
- **Criterios de aceptación:** umbrales configurables y validados; simulación en 80/90/95 o valores configurados genera el estado correcto; destinatarios reciben la alerta; fallos de notificación se registran; cada estado queda persistido.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-661 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK08.md -->
### [ ] [TASK-661] Crear fuente única y persistente de capacidades y módulos
- **Hallazgo:** AUD-NG-307.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo:** reemplazar los arreglos duplicados por un catálogo maestro versionado y persistente.
- **Archivos/componentes:** USER Code.gs, DEVELOPER Code.gs, js/config.js, servicios consumidores.
- **Dependencias:** autenticación/roles; contratos de módulos; almacenamiento institucional.
- **Alcance:** definir IDs estables, operaciones, servicios, estados y versiones; mantener una única fuente autoritativa; exponer lecturas autorizadas; sincronizar o eliminar copias locales; distinguir catálogo vacío/error de valores de fallback.
- **Aceptación:** ambos servicios y el frontend obtienen el mismo catálogo; actualizar una entrada se refleja en todos los consumidores; no hay listas duplicadas como fuentes autoritativas; errores/ausencia no devuelven un catálogo alternativo con status success.
- **Estado:** Pendiente.

---

<!-- ID: TASK-662 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK08.md -->
### [ ] [TASK-662] Validar integridad referencial de módulos, capacidades y contratos
- **Hallazgo:** AUD-NG-308.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo:** impedir que una responsabilidad se guarde con módulos/capacidades inexistentes o inactivos.
- **Archivos/componentes:** USER Code.gs, js/config.js, contratos de módulos y pruebas.
- **Dependencias:** TASK-661.
