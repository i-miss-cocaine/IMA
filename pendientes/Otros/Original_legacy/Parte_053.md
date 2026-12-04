- **Hallazgo de origen:** AUD-NG-237 / H5-H6; amplía AUD-NG-001 y AUD-NG-169.
- **Severidad:** Alto.
- **Objetivo:** que cada usuario vea y modifique solo lo autorizado.
- **Acción ejecutable:** propagar token/identidad verificada según AUD-NG-001; aplicar filtros de ámbito en servidor; mostrar/ocultar acciones por permiso y volver a validar toda mutación en backend.
- **Archivos/módulos afectados:** js/api.js; js/teacher.js; backend/academic-service/Code.gs.
- **Dependencias y riesgos:** RBAC/ABAC, delegaciones, asignaciones docentes y privacidad institucional.
- **Alcance:** matriz y sus acciones; no crear una autenticación paralela.
- **Criterios de aceptación:** pruebas por rol/ámbito; usuario sin permiso no ejecuta mutaciones aunque invoque el endpoint directamente; docente no consulta períodos/grupos ajenos.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-524 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-02.md -->
### [ ] [TASK-524] Invalidar correctamente la caché tras mutaciones de horarios
- **Hallazgo de origen:** AUD-NG-237 / H7.
- **Severidad:** Alto.
- **Objetivo:** que guardar, modificar, cancelar o publicar refleje datos actuales en todas las vistas.
- **Acción ejecutable:** unificar generación de cacheKey e invalidación; invocar invalidación desde todas las mutaciones; corregir claves incompletas o versionar la caché; evitar que el cliente dependa de un bypass global no configurado.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js.
- **Dependencias y riesgos:** CacheService, consultas por año/docente/oferta/aula y publicación de versiones.
- **Alcance:** caché de horarios y vistas derivadas; no purgar cachés ajenas al módulo.
- **Criterios de aceptación:** tras mutación, cada perspectiva devuelve inmediatamente el estado persistido; no se sirve resultado obsoleto por 600 segundos; pruebas cubren distintas combinaciones de filtros.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-525 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-02.md -->
### [ ] [TASK-525] Crear pruebas de matriz, permisos, rendimiento y exportación
- **Hallazgo de origen:** AUD-NG-237 / H8-H9.
- **Severidad:** Alto.
- **Objetivo:** demostrar los criterios CA-F7-09..CA-F7-16.
- **Acción ejecutable:** añadir fixtures y pruebas de perspectivas, filtros combinados, ocupación por intervalo, cancelación, actualización, permisos, caché, grandes volúmenes, responsive y exportación/impresión.
- **Archivos/módulos afectados:** tests/regression/academic-grading-suite.js; tests/regression; teacher-dashboard.html; js/teacher.js; backend/academic-service/Code.gs.
- **Dependencias y riesgos:** entorno aislado, mocks de Apps Script, identidad/roles y dataset de horarios.
- **Alcance:** regresión funcional y de rendimiento de F7-IMP-02; no afirmar pruebas E2E si no se ejecutan en navegador.
- **Criterios de aceptación:** CA-F7-09..16 tienen pruebas verificables; se mide render con dataset grande; permisos se prueban por rol; exportación reproduce filtros; no se usan datos productivos.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, ejecución y revisión.

---

<!-- ID: TASK-528 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-03.md -->
### [ ] [TASK-528] Implementar vista previa comparativa sin efectos secundarios
- **Hallazgo de origen:** AUD-NG-238 / H5-H6.
- **Severidad:** Alto.
- **Objetivo:** comparar escenarios sin alterar horarios ni catálogos oficiales.
- **Acción ejecutable:** construir DTO de propuesta con cambios anteriores/nuevos, entidades afectadas, carga y ocupación; impedir escrituras de siembra durante consultas; añadir comparación y descarte explícito.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js; teacher-dashboard.html.
- **Dependencias y riesgos:** catálogo SedesAulas, CacheService, escenarios y permisos.
- **Alcance:** solo vista previa/descartar; no aplicar cambios oficiales.
- **Criterios de aceptación:** consulta no escribe en HorariosClase/SedesAulas ni otros catálogos; cada opción muestra impacto; descartar no cambia datos oficiales; se puede comparar al menos dos propuestas.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-531 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-03.md -->
### [ ] [TASK-531] Crear regresión conductual para CA-F7-17..CA-F7-23
- **Hallazgo de origen:** AUD-NG-238 / H8.
- **Severidad:** Alto.
- **Objetivo:** verificar propuestas, selección, revalidación, descarte y recuperación.
- **Acción ejecutable:** crear fixtures para conflictos simultáneos de docente/aula/sección/recurso; probar alternativas válidas/no válidas, sin solución, cambios concurrentes, aplicación, duplicados y rollback.
- **Archivos/módulos afectados:** tests/regression/academic-grading-suite.js; tests/regression; backend/academic-service/Code.gs; teacher-dashboard.html; js/teacher.js.
- **Dependencias y riesgos:** entorno aislado, mocks de Apps Script, identidad/roles y datos temporales.
- **Alcance:** pruebas funcionales del asistente F7-IMP-03; no declarar E2E si no se ejecuta en navegador.
- **Criterios de aceptación:** cada CA-F7-17..23 tiene prueba verificable; un conflicto con varios participantes identifica todos; una alternativa inválida no se aplica; fallo no deja cambios; descarte conserva el estado.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, ejecución y revisión.

---

<!-- ID: TASK-537 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-04.md -->
### [ ] [TASK-537] Conectar UI, autenticación y regresión del ciclo de escenarios
- **Hallazgo de origen:** AUD-NG-239 / H8-H9; amplía AUD-NG-001/AUD-NG-237.
- **Severidad:** Alto.
- **Objetivo:** habilitar generación, recuperación, comparación, confirmación y publicación desde la interfaz real.
- **Acción ejecutable:** incorporar controles/modal en teacher-dashboard; conectar botones y rutas autenticadas; corregir propiedades del resumen; crear pruebas de CA-F7-24..31 y concurrencia.
- **Archivos/módulos afectados:** teacher-dashboard.html; js/teacher.js; js/api.js; backend/academic-service/Code.gs; tests/regression.
- **Dependencias y riesgos:** sesión/RBAC, matriz F7-IMP-02, escenario aislado y publicación.
- **Alcance:** interfaz y pruebas del flujo completo; no duplicar la autenticación canónica.
- **Criterios de aceptación:** UI conectada; conteos coinciden con respuesta; usuario compara antes de confirmar; acciones privadas autenticadas; pruebas de generación, reanudación, descarte, publicación, rollback y doble ejecución.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, ejecución y revisión.

---

<!-- ID: TASK-541 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-05.md -->
### [ ] [TASK-541] Registrar preferencias docentes autorizadas e integrarlas a la planificación
- **Hallazgo de origen:** AUD-NG-240 / H6; amplía AUD-NG-239.
- **Severidad:** Alto.
- **Objetivo:** distinguir preferencias flexibles de disponibilidad y restricciones obligatorias.
- **Acción ejecutable:** definir preferencias por docente, día/franja, prioridad, vigencia y autorización; conectarlas al generador/optimizador como criterio flexible, sin permitir que prevalezcan sobre restricciones obligatorias.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js; teacher-dashboard.html.
- **Dependencias y riesgos:** generador de escenarios F7-IMP-04, HorariosLaborales, RBAC y políticas institucionales.
- **Criterios de aceptación:** preferencias persistidas y consultables; el optimizador las aplica como preferencias y reporta cuándo no puede satisfacerlas; nunca vulnera límites obligatorios.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-543 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-05.md -->
### [ ] [TASK-543] Hacer trazables los excesos y actualizar la vista tras cambios
- **Hallazgo de origen:** AUD-NG-240 / H3-H7.
- **Severidad:** Alto.
- **Objetivo:** explicar la carga aplicada y las asignaciones que originan cada exceso.
- **Acción ejecutable:** devolver contribución por bloque/día, política y versión usadas, diferencias antes/después y causas del exceso; invalidar/refrescar la consulta después de crear, editar, cancelar o sustituir horarios.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js; teacher-dashboard.html.
- **Dependencias y riesgos:** TASK-538..TASK-542, caché de horarios y VersionesHorarios.
- **Criterios de aceptación:** cada exceso señala bloques y regla; la carga mostrada coincide con el estado vigente después de cada mutación; la consulta es reproducible por año/período.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-544 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-05.md -->
### [ ] [TASK-544] Crear regresión conductual para CA-F7-32..CA-F7-38
- **Hallazgo de origen:** AUD-NG-240 / H8.
- **Severidad:** Alto.
- **Objetivo:** verificar cálculos, políticas, preferencias y persistencia con escenarios reproducibles.
- **Acción ejecutable:** añadir fixtures aislados para políticas explícitas/ausentes, contratos y jornadas, años/períodos, estados de horarios, frecuencia, descansos, actividades adicionales, preferencias compatibles/incompatibles, exceso explicado y actualización tras modificación.
- **Archivos/módulos afectados:** tests/regression/academic-grading-suite.js; backend/academic-service/Code.gs.
- **Dependencias y riesgos:** APIs Apps Script, esquema de hojas, permisos y aislamiento de datos de prueba.
- **Criterios de aceptación:** cada CA-F7-32..38 tiene casos positivos/negativos; se validan valores y estado persistido; ninguna prueba modifica datos productivos; se documenta ejecución real.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-545 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-06.md -->
### [ ] [TASK-545] Normalizar el esquema persistente de espacios y mantenimiento
- **Hallazgo de origen:** AUD-NG-241 / H2.
- **Severidad:** Alta.
- **Objetivo:** disponer de esquemas explícitos y compatibles para sedes, espacios, equipamiento y mantenimiento.
- **Acción concreta:** definir encabezados completos y versionados para SedesAulas y MantenimientoAulas; migrar la columna de equipamiento sin desplazar datos; evitar que una lectura cree registros ficticios; preservar la primera fila de datos y validar la estructura antes de leer/escribir.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; hojas SedesAulas y MantenimientoAulas.
- **Dependencias:** getOrCreateSheet, getClassroomResources, saveClassroomResource, saveClassroomMaintenance y datos existentes.
- **Alcance técnico:** migración no destructiva, lectura sin efectos secundarios, identificadores estables y compatibilidad temporal con registros previos.
- **Criterios de aceptación:** una hoja nueva recibe todos sus encabezados; no se insertan aulas ficticias al consultar; el primer mantenimiento se lee correctamente; equipamiento dispone de campo explícito; los datos previos se conservan.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-551 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-06.md -->
### [ ] [TASK-551] Crear regresión conductual para CA-F7-39..CA-F7-44
- **Hallazgo de origen:** AUD-NG-241 / H9.
- **Severidad:** Alta.
- **Objetivo:** verificar el ciclo completo de espacios, equipamiento, mantenimiento, capacidad y ocupación.
- **Acción concreta:** añadir fixtures aislados para esquema/encabezados, primera fila, intervalos activos/futuros/vencidos, transiciones de estado, requisitos de equipo, recursos exclusivos/compartidos, conteo de matrícula, capacidad, historial, alternativas, permisos y renderizado seguro.
- **Archivos/módulos afectados:** tests/regression/academic-grading-suite.js; backend/academic-service/Code.gs; teacher-dashboard.html; js/teacher.js.
- **Dependencias:** TASK-545..TASK-550; APIs Apps Script y fixtures de hojas.
- **Alcance técnico:** pruebas positivas/negativas sin datos productivos, resultados esperados explícitos y evidencia de ejecución real.
- **Criterios de aceptación:** cada CA-F7-39..44 dispone de pruebas conductuales; se detectan regresiones de primera fila, intervalos, capacidad y recursos; las pruebas no alteran datos productivos; la ejecución queda documentada.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-559 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-07.md -->
### [ ] [TASK-559] Añadir regresión conductual integral para CA-F7-45..CA-F7-50
- **Hallazgo de origen:** AUD-NG-242 / H1-H8.
- **Severidad:** Alta.
- **Objetivo:** demostrar comportamiento real del motor y del ciclo de reprogramación.
- **Acción ejecutable:** incorporar fixtures aislados para límites configurados/ausentes, separación, grupos homónimos, estados, tipo evaluativo, calendario no lectivo, docentes, aulas, recursos, estudiantes afectados, simulación, confirmación, idempotencia, referencias históricas, propagación, permisos y errores parciales.
- **Archivos/módulos afectados:** tests/regression/academic-grading-suite.js; backend/exam-service/Code.gs; backend/academic-service/Code.gs; backend/developer-service/Code.gs; teacher-dashboard.html; js/teacher.js.
- **Dependencias y riesgos:** TASK-552..TASK-558; aislamiento de Apps Script/Sheets y no usar datos productivos.
- **Alcance:** pruebas unitarias/integración/E2E según entorno; no limitarse a buscar nombres de funciones o cadenas estáticas.
- **Criterios de aceptación:** cada CA-F7-45..50 tiene casos positivos/negativos; se verifican persistencia, recarga, no duplicación y referencias históricas; la suite falla ante regresiones reales; se registra el resultado y el entorno exacto.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: TASK-606 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-15.md -->
### [ ] [TASK-606] Hacer obligatorio el versionado optimista en la edición de horarios y recursos
- **Hallazgo de origen:** AUD-NG-250, secciones 3.2 y 3.5.
- **Severidad:** Alto.
- **Objetivo:** impedir que una edición basada en datos obsoletos sobrescriba cambios confirmados por otro usuario.
- **Acción ejecutable:** devolver `lastUpdated` o una revisión monotónica en las consultas; exigir la versión esperada en cada actualización; comparar y escribir bajo el bloqueo; incrementar la versión al guardar; aplicar el mismo contrato a recursos de aula; devolver un error estructurado `STALE_VERSION` con entidad/ID y permitir recargar/reconciliar en la UI.
- **Archivos/módulos afectados:** `backend/academic-service/Code.gs`, `js/teacher.js`, componentes de consulta/edición de horarios y recursos en `teacher-dashboard.html`, pruebas.
- **Dependencias y riesgos:** TASK-605, TASK-587, `getClassSchedules`, `createClassSchedule`, `saveClassroomResource`, `saveTeacherWorkLoadPreferences` y el contrato de API. La versión debe conservar compatibilidad de lectura histórica sin aceptar escrituras sin token.
- **Alcance:** control de versiones de horarios y recursos incluidos en TAREA-F7-IMP-15; no introducir una migración de almacenamiento no justificada.
- **Criterios de aceptación:** una actualización sin versión esperada se rechaza; una versión coincidente se acepta; una versión obsoleta se rechaza con código y entidad identificables; el token cambia después de guardar; dos ediciones simultáneas no sobrescriben silenciosamente; la UI ofrece recargar y reconciliar.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

