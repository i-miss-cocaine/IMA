  - Un tutor solo puede consultar a los estudiantes vinculados a su perfil y autorizados para esa consulta.
  - Los permisos se aplican de igual manera a las operaciones individuales, masivas y de exportación.
  - Los intentos no autorizados se rechazan sin modificar los datos.
  - Los cambios en las relaciones académicas actualizan los permisos efectivos de manera coherente.
- **Estado:** Pendiente

---

<!-- ID: F9-TASK09 | Fuentes: completadas.md -->
### [ ] [F9-TASK09] Completar las pruebas automatizadas de regresión de la Fase 9
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task14 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Calidad funcional e integridad académica)
- **Archivos Involucrados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** F9-Task01 a F9-Task13, según las capacidades cubiertas por cada prueba
- **Descripción del Alcance:**
  Establecer pruebas reproducibles y automatizadas para verificar el correcto funcionamiento de los cálculos, cierres, rectificaciones, exportaciones SACE y seguridad.

  Requisitos Funcionales:
  1. Establecer pruebas reproducibles para los métodos de cálculo, las ponderaciones, las escalas, las recuperaciones y los estados de aprobación.
  2. Crear casos de prueba para notas mínimas, máximas, decimales, valores inválidos, actividades pendientes y estudiantes exentos.
  3. Verificar que las modificaciones de una calificación se reflejen correctamente en los promedios, los boletines y los historiales.
  4. Comprobar las restricciones de edición en períodos cerrados y años históricos.
  5. Probar los flujos de aprobación, publicación, rectificación y reapertura.
  6. Probar la generación de archivos SACE con las plantillas reales existentes en el repositorio.
  7. Verificar que las plantillas originales mantengan su estructura después de generar los archivos completados.
  8. Comprobar el aislamiento entre estudiantes, tutores, docentes, asignaturas y secciones.
  9. Simular fallos de conexión, reintentos, guardados concurrentes y errores durante la generación de archivos.
  10. Probar la generación de reportes con estudiantes trasladados, matrículas inactivas, asignaturas exentas y registros históricos.
  11. Verificar la accesibilidad de las operaciones principales con teclado y pantallas pequeñas.
  12. Incorporar pruebas de regresión para evitar que una corrección en el cálculo, la exportación o la publicación afecte las funciones existentes.
- **Criterios de Aceptación:**
  - Los casos de prueba tienen resultados esperados explícitos y reproducibles.
  - Los cálculos coinciden con los resultados de referencia.
  - Las operaciones no autorizadas se rechazan.
  - Las rectificaciones mantienen la trazabilidad histórica.
  - Los archivos generados respetan las plantillas utilizadas en las pruebas.
  - Los fallos simulados no provocan pérdida silenciosa de calificaciones.
  - Las modificaciones posteriores no reintroducen defectos en los flujos previamente verificados.
- **Estado:** Pendiente

---

<!-- ID: F16-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK02] Desarrollar la gestión de docentes por área académica independiente y comités pedagógicos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Crítica (Estructura académica institucional y conformación de academias)
- **Componentes Afectados:** `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, hoja `DocentesAreasAcademicas`.
- **Descripción:** Implementar la hoja y endpoints `assignTeacherToAcademicArea` y `getTeachersByAcademicArea`, permitiendo vincular docentes a una o varias áreas académicas (Matemáticas, Informática, Ciencias, etc.) de forma institucional, designando docentes titulares y coordinadores sin depender de que tengan una oferta de clases asignada en el período lectivo vigente.
- **Criterios de Aceptación:** Se puede asignar un docente a múltiples áreas; se pueden consultar todos los docentes de un área; los docentes desvinculados pasan automáticamente a estado inactivo en el área sin borrar asignaciones históricas.
- **Hallazgo de origen:** C.2, F.2, G.1, tabla E/F16-04, backlog H.1 y continuidad J.
- **Severidad:** Crítica. **Objetivo:** registrar la pertenencia institucional de docentes a una o varias áreas con independencia de su carga lectiva.
- **Acción ejecutable:** crear `DocentesAreasAcademicas` y endpoints `assignTeacherToAcademicArea` / `getTeachersByAcademicArea`; admitir áreas múltiples, titularidad/coordinación, vigencia, estado y consulta para comités; inactivar al desvincular al empleado sin borrar historial.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, hoja `DocentesAreasAcademicas` y pantallas de coordinación/RR. HH.
- **Dependencias/riesgos:** `AreasCurricularesExtensiones`, identidad laboral, permisos y asignaciones docentes; riesgo de confundir pertenencia a un área con asignación de una clase.
- **Alcance:** pertenencia docente-área y comités; no sustituir `AsignacionesDocentes` ni la oferta académica.
- **Criterios de aceptación:** un docente pertenece a varias áreas sin sección activa; consultas devuelven miembros vigentes; titular/coordinador identificado; desvinculación inactiva la relación conservando historia; accesos respetan ámbito.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** AUD-NG-018 cubre historial de asignaciones docentes y es dependencia, pero no equivale a la entidad de pertenencia institucional docente-área.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F16-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK03] Ejecutar un offboarding atómico con revocación de accesos en cascada
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Crítica (Seguridad de accesos, prevención de fugas de información e integridad)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`.
- **Descripción:** Refactorizar `updateEmployeeLaborStatus` para que, al marcar a un empleado como `Retirado` o `Desvinculado`, ejecute una operación atómica que: 1) cierre el expediente laboral con fecha de salida y motivo; 2) invalide sus adscripciones en `HistorialAdscripciones`; 3) desactive su cuenta de usuario en `Usuarios` revocando tokens activos; 4) finalice sus asignaciones docentes activas en `AsignacionesDocentes`; y 5) genere la constancia de finiquito y liquidación laboral conforme a ley.
- **Criterios de Aceptación:** La desvinculación inhabilita de inmediato el acceso a la plataforma; se preservan todos los contratos, asistencias y calificaciones históricas; se genera un registro de auditoría `EMPLOYEE_OFFBOARDED_CASCADED`.

- **Hallazgo de origen:** C.1, F.3, G.1, tabla E/F16-20, backlog H.1 y continuidad J.
- **Severidad:** Crítica. **Objetivo:** impedir que una persona desvinculada conserve cuentas, sesiones, adscripciones o asignaciones activas.
- **Acción ejecutable:** consolidar `updateEmployeeLaborStatus` en un flujo transaccional/idempotente que cierre expediente con fecha/motivo, invalide adscripciones, desactive cuenta y tokens, termine asignaciones docentes y sustituciones, genere finiquito/liquidación conforme a reglas aplicables y registre `EMPLOYEE_OFFBOARDED_CASCADED`.
- **Archivos/módulos:** servicios accounting, user y academic; `ExpedientesLaborales`, `HistorialAdscripciones`, `Usuarios`, `AsignacionesDocentes` y sustituciones.
- **Dependencias/riesgos:** identidad/sesiones, historial laboral, asignaciones académicas, contratos y liquidación; riesgo crítico de accesos residuales o cierres parciales.
- **Alcance:** desvinculación y revocación coordinada; preservar contratos, asistencias, calificaciones e historia.
- **Criterios de aceptación:** cuenta inhabilitada inmediatamente; relaciones activas cerradas; fallos no dejan estado parcial irrecuperable; historial íntegro; evento auditable emitido una sola vez.
- **Prioridad:** P0 en H.1; tabla E asigna P1 (discrepancia).
- **Estado:** Pendiente.
- **Reconciliación:** C1.82 vincula offboarding con TASK-006/AUD-NG-017. Reconciliar alcance y ampliar la tarea existente si corresponde; no duplicar implementación.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F29-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK03] Proteger la inalterabilidad de calificaciones históricas migradas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** BR-29-03; F29-06; secciones C.6, E y G.
- **Severidad:** Crítica / P0. **Objetivo:** conservar notas oficiales de ciclos cerrados sin que los motores actuales las recalculen o sobrescriban.
- **Acción ejecutable:** identificar y versionar cada nota migrada; registrar sistema/periodo de origen, fórmula histórica, valor original y evidencia; establecer estado de solo lectura para ciclos cerrados; separar rectificaciones autorizadas de recálculos automáticos.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `backend/exam-service/Code.gs`, `CalificacionesEstudiantes`, `RecuperacionesEstudiante`, libro de calificaciones y `AuditoriaMigraciones`.
- **Dependencias/riesgos:** F29-Task01, F29-Task13 y AUD-NG-167 (fuente y ciclo institucional de calificaciones); riesgo de pérdida de integridad académica o alteración retroactiva de promedios.
- **Alcance:** notas históricas migradas y ciclos cerrados; no impedir rectificaciones legales con flujo separado, autorizado y trazable.
- **Criterios de aceptación:** cada nota tiene origen y snapshot; triggers/cálculos excluyen notas protegidas; rectificación requiere actor autorizado, motivo y nueva versión; conciliación conserva valor original; pruebas de recálculo, importación repetida, cierre y rectificación.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe reconoce preservación parcial, pero la matriz H exige proteger la integridad histórica.

---

<!-- ID: F29-TASK16 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK16] Ejecutar smoke tests e integridad posterior a cada migración
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F29-13; sección C.13 y H.
- **Severidad:** Crítica / P0. **Objetivo:** verificar que el destino permanece funcional y coherente después de cada lote, piloto y cutover.
- **Acción ejecutable:** ampliar `AUD-NG-161` con suites conductuales específicas de migración: conteos, relaciones, permisos, cálculos, documentos, saldos, calificaciones, asistencia y flujos de lectura; generar evidencia por entidad y bloquear promoción ante fallos.
- **Archivos/módulos:** `tests/regression`, servicios Academic/Accounting/User/Developer, `AuditoriaMigraciones` y pipeline de migración.
- **Dependencias/riesgos:** F29-Task01..Task15 y AUD-NG-161; riesgo de pruebas estructurales que no detecten corrupción semántica.
- **Alcance:** validación posterior aislada; no ejecutar escrituras ni notificaciones productivas durante pruebas.
- **Criterios de aceptación:** fixtures conocidos; verificaciones por rol y entidad; relaciones y totales conciliados; no hay registros huérfanos; smoke tests tras lote/piloto/cutover; fallos bloquean Go; evidencia reproducible con versión de suite.
- **Prioridad:** P0. **Estado:** Pendiente (ampliación de AUD-NG-161).
- **Evidencia de cierre:** pendiente; la matriz H considera que la suite general requiere pruebas específicas posteriores a migración.

---

<!-- ID: F30-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK02] Implementar motor de integridad referencial cruzada y detección de registros huérfanos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F30-02; relaciones entre Usuarios, ExpedientesEstudiantes, MatriculasEstudiantes, CargosEstudiante, RelacionesFamiliares y AsignacionesDocentes.
- **Severidad:** Crítica / P0. **Objetivo:** detectar y prevenir relaciones inválidas o huérfanas en el almacenamiento basado en hojas.
- **Acción ejecutable:** crear catálogo declarativo de entidades, claves y relaciones; implementar validación previa a escritura, escaneo periódico de integridad y reporte de huérfanos; impedir borrados/archivados que rompan relaciones o exigir operación controlada.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, servicios User/Academic/Accounting, catálogos maestros y hojas de entidades relacionadas.
- **Dependencias/riesgos:** F29-Task01 (correspondencia de IDs), AUD-NG-036 (relación familiar), AUD-NG-158 (ámbito docente) y AUD-NG-164 (catálogo curricular); riesgo de reparación automática incorrecta.
- **Alcance:** integridad lógica en Sheets; no asumir que Google Sheets ofrece llaves foráneas ni reparar automáticamente relaciones ambiguas.
- **Criterios de aceptación:** esquema de relaciones versionado; validación server-side; escaneo informa entidad/clave/origen; borrado lógico conserva referencias; reparaciones requieren regla determinista o aprobación; pruebas de huérfanos, colisiones y relaciones interinstitucionales.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe señala ausencia de integridad referencial forzada y riesgo de huérfanos por archivo/eliminación.

---

<!-- ID: F31-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK04] Ampliar catálogo de variables con secciones y tablas repetibles
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F31-23 y brecha F.3; plan G.4.
- **Severidad:** Crítica / P0. **Objetivo:** generar tablas de longitud variable (asignaturas, calificaciones, conceptos de cobro) dentro de plantillas.
- **Acción ejecutable:** ampliar el motor de plantillas con bloques iterables tipados (por ejemplo `{{#each asignaturas}}...`) y contexto limitado; validar listas, campos permitidos, anidamiento y límites de filas; escapar contenido por contexto.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `generateSchoolDocument`, `PlantillasEscolares`, `populatePropSourceTags` y renderizador HTML/PDF.
- **Dependencias/riesgos:** F31-Task01, F24-Task02 (diccionario de indicadores cuando se use), seguridad de plantillas; riesgo de inyección HTML o expansión excesiva de documentos.
- **Alcance:** repetición de datos autorizados; no permitir evaluación de expresiones o acceso libre a objetos internos.
- **Criterios de aceptación:** sintaxis declarativa y versionada; variables permitidas; escape contextual; límites de iteraciones/tamaño; listas vacías manejadas; pruebas de tablas con 0/1/múltiples filas, datos maliciosos y anidamiento no permitido.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el catálogo actual contiene variables escalares y carece de iteradores para colecciones.

---

