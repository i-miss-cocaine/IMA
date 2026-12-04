  - **Avance C1.863 (2026-11-19):** se eliminó trabajo redundante en el pipeline del XLS candidato: el orquestador reutiliza el resultado de inspect para inspectTemplate, realiza mapRowsToTemplate una sola vez y llama directamente a fill, evitando la segunda inspección/mapeo que hacía prepareCandidateExport. La inspección posterior del XLS generado se conserva para verificar cada celda de salida. Se añadió un contrato que comprueba conteos de operaciones (inspectTemplate=1, mapRows=1, fill=1, prepareCandidateExport=0) y que la salida es idéntica. También se ajustó inspectTemplate(input, parsedInput) para aceptar el parse ya obtenido sin romper llamadas existentes.
    - **Pruebas ejecutadas en este entorno V8 compatible:** sace-export-orchestrator-contract PASS con tres plantillas XLS reales del repositorio y 22 filas por plantilla; sace-data-provider-contract PASS; sace-template-binary-patch PASS para las tres plantillas; sace-candidate-production-isolation PASS; sintaxis/parsing de los cuatro archivos JavaScript modificados o críticos PASS. Estas ejecuciones no son Node.js ni GitHub Actions; no se atribuye un nuevo resultado CI a estos commits. La Action 44572519619 es evidencia previa, no de esta revisión.
    - **Archivos:** js/sace-template.js, js/sace-export-orchestrator.js, tests/security/sace-export-orchestrator-contract.test.js.
    - **Commits:** d84797e5e7e89a012393bc14a6715694285e03b0, 6e7e655bb251ef561d64d4b0e59a59e1eac3681c, 24a810bcf1d5d212077d9c6caff80e8d4dbf9515.
    - **Límite:** la optimización reduce operaciones duplicadas, pero no se registró benchmark de tiempo/memoria. El XLS continúa CANDIDATE; no se habilita producción ni se resuelven las validaciones beta/fuente oficial pendientes.
  - **Avance C1.864 (2026-11-19):** se unificó el conteo de inasistencias de ambos parciales en countAbsencesForPeriods. Antes se recorrían dos veces las sesiones y los registros completos; ahora cada colección se recorre una sola vez, se indexan los registros de las sesiones de ambos periodos y se calculan los conteos por parcial reutilizando ese índice. Se conservan las validaciones de sesión cerrada/fecha de cierre, periodo, grado/sección/asignatura/docente, duplicados, roster, registros faltantes, justificación canónica y modos COUNT/EXCLUDE. Se añadió una prueba que instrumenta forEach y exige exactamente una pasada de sesiones y una de registros.
    - **Pruebas V8 compatibles sobre el estado actual:** sace-data-provider-contract PASS; sace-export-orchestrator-contract PASS con las tres plantillas y 22 filas; sace-candidate-production-isolation PASS; parsing de los módulos y contratos JS PASS. No se ejecutó Node.js ni GitHub Actions en esta revisión.
    - **Commits de implementación/prueba:** b7bf4459a3030538a528b1a4484b37fdd48e030f, f84b6e0a9ead7abbcd682d18d5d6a47d339dad1e, c096563037abd4b9a4f90d8b777e0324ccb1c549, 3556f5d788d8c54aa1575d9f586962f21a488456.
    - **Límite:** no se registró benchmark de tiempo/memoria; se demuestra la reducción de dos recorridos a uno por colección. AUD-NG-167 sigue En progreso y el XLS no sale del estado CANDIDATE.
  - **Avance C1.865 (2026-11-19):** se corrigió el alcance de la validación de sesiones en countAbsencesForPeriods: primero se determina si la sesión pertenece al rango de uno de los dos parciales y al grado/sección/asignatura/docente solicitado; solo entonces se exige estado cerrado y fecha de cierre válida. Así, sesiones de otras clases o fuera de ambos periodos ya no bloquean indebidamente el candidato, mientras que todas las sesiones seleccionadas mantienen las comprobaciones obligatorias. El comportamiento conserva el recorrido único de sesiones y registros.
    - **Verificación V8 compatible del HEAD 509a666790d588e89d04710dfe9ebdfefc7a1234:** sace-data-provider-contract PASS y sace-export-orchestrator-contract PASS con las tres plantillas candidatas y 22 filas cada una. No se ejecutó Node.js ni GitHub Actions.
    - **Commit:** 509a666790d588e89d04710dfe9ebdfefc7a1234. El commit se encontró ya publicado en la rama al reconciliar el HEAD; se inspeccionó su cambio y se reejecutaron los contratos afectados.
    - **Límite:** no acredita plantilla SACE oficial ni prueba de carga desplegada. AUD-NG-167 permanece En progreso.
  - **Pendiente actualizado:** la lista de alumnos, identidad, libros contextuales y asistencia ya se obtienen mediante snapshots server-side autenticados; falta probar el despliegue real (BETA-EXAM-107/110/111/113), completar la validación de plantilla y mapeos oficiales (BETA-EXAM-106/108), confirmar la regla de ausencias (BETA-EXAM-112) y resolver código de centro/jornada según fuentes disponibles. El mapeo académico↔plantilla se admite solo como entrada explícita no acreditada; sin fuente oficial, la salida permanece CANDIDATE. Los XLS siguen CANDIDATE; no habilitar carga ni exportación productiva. **Estado:** Pendiente.

Hallazgo nuevo: AUD-NG-167. Progreso de auditoría: 18/183; 165 pendientes. Siguiente acción: completar BETA-EXAM-105/106; TAREA-13 continúa no elegible mientras AUD-NG-167 permanezca abierto.

---

<!-- ID: AUD-NG-168 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-168] Unificar el modelo de asignaciones docentes, carga horaria y planificación de horarios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen:** Auditoría de completadas.md / TAREA-13.
- **Severidad:** Alto (P1).
- **Archivos:** backend/academic-service/Code.gs; js/teacher.js; teacher-dashboard.html.
- **Problema:** las funciones de ofertas usan OfertaAcademica mientras la planificación departamental usa OfertasAcademicas; HorariosClase se escribe con una estructura que getClassSchedules interpreta con índices distintos; sustituciones consultan columnas equivocadas y usan estados Activa/Activo inconsistentes; carga, conflictos y ocupación ignoran año/periodo o incluyen estados no vigentes; asignación por área no está integrada en la interfaz; el mapa departamental representa un único docente por oferta.
- **Criterios:** fuente canónica de ofertas; relación docente-área-asignatura-oferta-grupo-año/periodo; asignaciones compartidas y sustituciones con vigencia; esquema único de horarios; filtros por año/periodo y estado; detección de conflictos verificable; carga calculada solo con bloques vigentes; reportes departamentales/vacantes basados en relaciones canónicas.
- **Tareas relacionadas (no duplicadas):** AUD-NG-164 (catálogo curricular y ofertas), AUD-NG-158 (ABAC docente y actor verificado).
- **Estado:** [ ] Pendiente

Hallazgo nuevo: AUD-NG-168. Progreso de auditoría: 19/183; 164 pendientes. Siguiente tarea: TAREA-14.

---

<!-- ID: AUD-NG-172 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-172] Implementar migración curricular transaccional con prevalidación y rollback verificable
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- Severidad: Alto (P1).
- Origen: Auditoría TAREA-19 de completadas.md; backend/academic-service/Code.gs, js/teacher.js y teacher-dashboard.html.
- Problema: getCurricularEquivalences ignora PlanesEstudio/PlanAsignaturas y asigna cada asignatura a sí misma como MapeadoExacto, sin comparar plan origen/destino ni revisión. executeCurricularMigration no utiliza equivalenciasMap, no modifica registros, no detecta duplicados/huérfanos, no compara antes/después y aun así devuelve success en modo REAL. No existe rollback curricular ni snapshot de las tablas/boletines afectados. El controlador UI no tiene modal en teacher-dashboard.html.
- Alcance: consultar planes y relaciones reales; generar mapeos exactos/probables/ambiguos/no encontrados con revisión manual; prevalidar IDs/códigos, relaciones huérfanas, duplicados, matrículas, calificaciones y boletines; producir informe y snapshot verificable antes de cualquier escritura; ejecutar cambios aprobados de forma idempotente y con registro de migración; comparar antes/después; revertir al estado exacto con conservación de operaciones posteriores; UI de administración con confirmación y permisos server-side.
- Criterios: ninguna equivalencia ambigua se aplica automáticamente; todo registro queda vinculado al destino o explícitamente pendiente; los códigos de estudiante, notas históricas y boletines emitidos permanecen íntegros; duplicados/huérfanos se detectan antes de ejecutar; el reporte contiene totales, diferencias y checksum; modo REAL no puede responder éxito si no aplicó cambios; rollback restaura el snapshot y conserva delta posterior; pruebas con fixtures cubren migración, interrupción y reversión.
- Relacionadas: AUD-NG-164 (catálogo y planes), AUD-NG-167 (calificaciones históricas), TASK-078 (rollback general y delta post-corte), AUD-NG-158 (RBAC/actor verificado).
- Estado: [ ] Pendiente

---

<!-- ID: F9-TASK10 | Fuentes: completadas.md -->
### [ ] [F9-TASK10] Ampliar el libro de calificaciones para mejorar el registro individual y masivo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task05 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Portal docente y administración de calificaciones)
- **Archivos Involucrados:**
  - `teacher-dashboard.html`
  - `js/teacher.js`
  - `backend/exam-service/Code.gs`
- **Dependencias Expuestas:** F9-Task03, permisos docentes, matrícula, servicio de calificaciones y mecanismos de persistencia
- **Descripción del Alcance:**
  Asegurar que el registro sea eficiente, claro y resistente a errores, especialmente cuando el docente administra varios grupos, numerosas actividades o cantidades elevadas de estudiantes.

  Requisitos Funcionales:
  1. Mostrar el grupo, asignatura, sección, período y docente correspondientes al libro abierto.
  2. Permitir consultar las calificaciones por estudiante, actividad, categoría y período.
  3. Facilitar la navegación entre celdas mediante teclado, sin exigir el uso constante del ratón.
  4. Permitir registrar notas y observaciones individualmente y en lotes.
  5. Admitir la importación de calificaciones desde archivos tabulares cuando se disponga de una estructura reconocible y validable.
  6. Permitir aplicar una calificación a un conjunto seleccionado de estudiantes, con confirmación previa y sin sobrescribir datos accidentalmente.
  7. Diferenciar visualmente las notas guardadas, los borradores, las actividades pendientes y los errores de validación.
  8. Mostrar el estado de guardado de cada lote y permitir identificar qué registros se guardaron y cuáles fallaron.
  9. Evitar duplicados cuando se repita una petición de guardado o el docente vuelva a intentar una operación tras una desconexión.
  10. Detectar modificaciones simultáneas y advertir cuando otro usuario haya cambiado los mismos datos.
  11. Advertir antes de abandonar una página con cambios pendientes y recuperar los borradores cuando sea posible.
  12. Permitir copiar configuraciones de evaluación entre grupos compatibles sin copiar calificaciones personales ni información que corresponda a otros estudiantes.
  13. Ofrecer filtros por estado de calificación, actividad y estudiante, además de una búsqueda rápida.
  14. Mantener la interfaz utilizable en dispositivos móviles y en pantallas pequeñas.
- **Criterios de Aceptación:**
  - Un docente solo puede consultar y editar los grupos y asignaturas que tiene autorizados.
  - Un lote con errores informa los registros afectados sin ocultar el resultado de los demás.
  - Repetir una operación no duplica calificaciones.
  - Una actualización concurrente no sobrescribe silenciosamente una modificación ajena.
  - Las modificaciones no guardadas se advierten antes de abandonar el libro.
  - El registro de grupos numerosos mantiene tiempos de respuesta aceptables y no produce guardados incompletos silenciosos.
  - La interfaz permite completar el flujo de registro desde teclado y dispositivos móviles.
- **Estado:** Pendiente

---

<!-- ID: F9-TASK12 | Fuentes: completadas.md -->
### [ ] [F9-TASK12] Ampliar la evaluación por competencias, rúbricas e indicadores de logro
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task09 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Evaluación formativa y seguimiento del aprendizaje)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - `js/config.js`
- **Dependencias Expuestas:** F9-Task03, sistema de rúbricas, catálogo de competencias y permisos
- **Descripción del Alcance:**
  Garantizar que estas capacidades permitan evaluar competencias e indicadores de logro de manera consistente, sin reducir obligatoriamente todos los resultados a una nota numérica.

  Requisitos Funcionales:
  1. Permitir configurar competencias, indicadores de logro y niveles de desempeño por nivel educativo, grado y asignatura.
  2. Asociar las actividades y rúbricas con las competencias que evalúan.
  3. Permitir definir criterios de evaluación con descripciones, niveles de desempeño y puntuaciones opcionales.
  4. Admitir escalas cualitativas y numéricas, con equivalencias configurables cuando sean necesarias.
  5. Permitir registrar observaciones específicas por estudiante y criterio evaluado.
  6. Mostrar el nivel alcanzado en cada competencia y los indicadores que todavía no han sido evaluados.
  7. Diferenciar entre una competencia no evaluada y una competencia evaluada cuyo resultado sea insuficiente.
  8. Permitir consolidar resultados de varias actividades sin duplicar la contribución de una misma competencia.
  9. Mantener la relación entre cada resultado y la rúbrica, la versión de los criterios y la actividad utilizada.
  10. Permitir reutilizar rúbricas en asignaturas o grupos compatibles sin compartir accidentalmente resultados individuales.
  11. Presentar al docente un resumen de las competencias que requieren atención y de los criterios con resultados insuficientes.
  12. Mostrar a estudiantes y tutores únicamente los resultados y observaciones que tengan autorización para consultar.
- **Criterios de Aceptación:**
  - Cada resultado puede relacionarse con una competencia y un criterio de evaluación.
  - Las escalas cualitativas se conservan sin conversiones numéricas obligatorias.
  - Las competencias pendientes se distinguen de las evaluadas.
  - Las rúbricas reutilizadas mantienen su configuración sin mezclar las notas de diferentes grupos.
  - Las consolidaciones coinciden con las reglas configuradas.
  - Los resultados se muestran únicamente a los perfiles autorizados.
- **Estado:** Pendiente

---

<!-- ID: F9-TASK13 | Fuentes: completadas.md -->
### [ ] [F9-TASK13] Optimizar la exportación académica y los formatos de intercambio
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task11 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Exportaciones, interoperabilidad y reportes descargables)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `js/secretary.js` / `js/teacher.js`
- **Dependencias Expuestas:** F9-Task01, F9-Task02, F9-Task04 y F9-Task10
- **Descripción del Alcance:**
  Proporcionar opciones de exportación para análisis interno en formatos adicionales (XLSX, CSV) sin alterar ni sustituir el formato oficial requerido por SACE.

  Requisitos Funcionales:
