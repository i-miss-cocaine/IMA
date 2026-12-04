# Backlog consolidado — Docente

**Estado operativo del Plan Maestro (ciclo 3):** los estados vigentes son los consignados en cada tarea. Las tareas solo podrán cambiar de estado tras su implementación y verificación conforme al Plan Maestro; la evidencia histórica se conserva.

**Fuentes integradas:** informes de auditoría de `AUDITORIAS/`, `Pendientes.md`, `completadas.md` y los archivos departamentales preexistentes. Los registros con el mismo identificador se reúnen en una sola tarea.

**Integridad:** se conservan los requisitos originales sin resumen ni paráfrasis. Se eliminan líneas exactamente repetidas tras normalizar espacios/capitalización. Los títulos alternativos se conservan como referencia. Las fuentes originales se mantienen sin alteración para trazabilidad.

---

<!-- ID: AUD-NG-217 | Fuentes: Pendientes.md -->

> **Ciclo 3:** requisito transversal `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` aplicable a cada tarea de este backlog. Los estados vigentes se actualizan conforme a la implementación y verificación; la evidencia histórica se conserva.
### [ ] [AUD-NG-217] Restringir perfiles, vínculos familiares y trámites al ámbito docente autenticado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-217 (TAREA-F4-P0-02, C1.73).
- **Severidad/Clasificación:** Crítico · P0 · Seguridad · IDOR · Protección de datos personales.
- **Archivos Involucrados:** backend/user-service/Code.gs.
- **Dependencias Expuestas:** ROLE_PERMISSIONS["Profesor"], validateContextualAccess, getUserInfo, getGuardianStudents, getAdministrativeRequests, submitAdministrativeRequest, getMyAssignedSections, getMyTeachingAssignments, AsignacionesDocentes, RelacionesFamiliares.
- **Descripción del Alcance:** El rol Profesor tiene permiso para getUserInfo, getGuardianStudents, getAdministrativeRequests y submitAdministrativeRequest. validateContextualAccess en USER solo aplica controles específicos a Estudiante/Alumno y Padre/Tutor/Responsable; no valida asignaciones docentes. Los handlers aceptan userId, targetUserId o userIdResponsable del payload sin comprobar que el estudiante pertenezca a las secciones/asignaturas activas del profesor. Esto permite consultar perfiles (correo, teléfono, personaId), obtener estudiantes vinculados a cualquier tutor y leer/crear trámites en nombre de usuarios ajenos.
- **Criterios de Aceptación:** El servidor deriva el ámbito del profesor desde asignaciones activas; getUserInfo solo devuelve perfiles dentro del ámbito autorizado; getGuardianStudents solo permite consultar tutores de estudiantes asignados; getAdministrativeRequests solo devuelve solicitudes propias o de estudiantes asignados; submitAdministrativeRequest deriva el solicitante desde claims y valida el estudiante objetivo; manipular IDs no amplía el acceso; se prueban casos de profesor asignado/no asignado, otro profesor, otro tutor y otro estudiante.
- **Estado:** [ ] Pendiente

---

<!-- ID: F9-TASK01 | Fuentes: completadas.md -->
### [ ] [F9-TASK01] Verificar y fortalecer la compatibilidad de las plantillas oficiales de calificaciones de SACE
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task01 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Exportación académica, compatibilidad institucional y automatización de calificaciones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - `js/secretary.js` / `js/teacher.js`
  - Plantillas oficiales de SACE en el repositorio
- **Dependencias Expuestas:** Registros oficiales de estudiantes, matrículas, asignaciones docentes, calificaciones consolidadas, período académico y plantillas existentes en el repositorio
- **Descripción del Alcance:**
  La plataforma debe aprovechar las plantillas existentes en el repositorio para completar los archivos oficiales descargados por los docentes, conservando su estructura y evitando que tengan que copiar y pegar manualmente las calificaciones.

  Requisitos Funcionales:
  1. Localizar e identificar las plantillas de hojas de cálculo relacionadas con el registro y la carga de calificaciones en SACE que ya existen en el repositorio. Identificar sus formatos, hojas, columnas, encabezados, celdas editables, fórmulas, validaciones, rangos, celdas combinadas y demás elementos relevantes.
  2. Determinar cuáles de esas plantillas corresponden a cada tipo de registro académico, asignatura, grado, sección, período o nivel educativo. No asumir que todas utilizan una estructura idéntica.
  3. Permitir que el docente utilice el archivo descargado desde SACE como documento de entrada, sin tener que convertirlo a un formato interno ni reconstruir su estructura.
  4. Incorporar las calificaciones correspondientes a los estudiantes y las asignaturas que coincidan con los registros institucionales.
  5. Organizar la generación de archivos por asignatura, sección y docente, respetando los criterios de agrupación y los campos que exija cada plantilla.
  6. Mantener los identificadores oficiales de estudiantes y los demás campos requeridos por SACE. No sustituirlos por identificadores internos de la plataforma cuando el archivo requiera los oficiales.
  7. Conservar los encabezados, las hojas, el orden de las columnas, las fórmulas, las validaciones, los formatos de celda y los demás elementos estructurales necesarios para que SACE acepte el archivo.
  8. Modificar únicamente los campos destinados a recibir información académica. No sobrescribir fórmulas ni celdas protegidas, ni eliminar información que deba conservarse.
  9. Relacionar las calificaciones con el estudiante correcto mediante identificadores fiables. No depender exclusivamente del nombre del estudiante, porque puede haber nombres iguales, diferencias ortográficas o variaciones en los apellidos.
  10. Cuando existan diferencias entre los registros institucionales y el archivo descargado, identificarlas y presentar un informe de inconsistencias en lugar de asignar notas por aproximación.
  11. Si falta una calificación, distinguir entre una nota pendiente, una ausencia, una exención y una calificación numérica de cero, según las reglas académicas aplicables. No convertir automáticamente un dato ausente en cero.
  12. Generar un archivo independiente para cada combinación de asignatura, sección y docente que corresponda al proceso de carga, evitando mezclar estudiantes, materias o grupos diferentes.
  13. Permitir que el docente descargue cada archivo generado y lo revise antes de subirlo a SACE.
  14. Conservar la plantilla original descargada como fuente de referencia y producir una copia completada, sin modificar el archivo de entrada.
  15. Proporcionar mensajes de error específicos cuando no se pueda identificar la plantilla, reconocer sus encabezados, relacionar estudiantes o determinar las columnas que deben completarse.
  16. Comparar el funcionamiento esperado con la experiencia de generación de archivos de calificaciones utilizada en Califik, tomando como referencia la automatización del llenado de plantillas y la separación de archivos por contexto académico, sin asumir que ambas plataformas utilizan idénticos formatos internos.
- **Criterios de Aceptación:**
  - Al proporcionar una plantilla válida descargada desde SACE, la plataforma identifica su estructura y determina qué campos puede completar.
  - Las calificaciones se asignan a los estudiantes correctos, incluso cuando existen nombres similares.
  - El archivo generado conserva la estructura original y únicamente modifica los campos autorizados.
  - Los archivos se separan correctamente por asignatura, sección y docente.
  - Los registros incompletos, duplicados o incompatibles se informan sin producir asignaciones silenciosamente incorrectas.
  - Las notas pendientes no se convierten automáticamente en ceros.
  - El archivo generado puede abrirse en el programa de hojas de cálculo compatible con su formato sin errores estructurales.
  - Una comparación entre el archivo original y el generado permite comprobar que los encabezados, las hojas, las fórmulas y los campos no editables se han conservado.
  - Se comprueba la compatibilidad con las plantillas disponibles en el repositorio, incluyendo las variantes existentes.
  - Cuando no se dispone de una plantilla representativa o de un procedimiento de validación oficial, esa limitación se documenta y no se declara demostrada la aceptación del archivo por SACE.
- **Estado:** Pendiente

---

<!-- ID: F9-TASK02 | Fuentes: completadas.md -->
### [ ] [F9-TASK02] Fortalecer la validación y el diagnóstico de archivos SACE antes de generar las calificaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task02 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Validación de datos e integridad de exportaciones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `js/secretary.js` / `js/teacher.js`
- **Dependencias Expuestas:** F9-Task01, registros de matrícula y estudiantes, estructura de las plantillas disponibles y reglas de validación académica
- **Descripción del Alcance:**
  Garantizar que la generación de archivos identifique errores antes de producir documentos que puedan contener calificaciones incorrectas o resultar incompatibles con el formato esperado.

  Requisitos Funcionales:
  1. Validar la estructura de cada archivo antes de procesarlo, incluyendo las hojas requeridas, encabezados, columnas obligatorias, identificadores y campos destinados a recibir calificaciones.
  2. Detectar archivos vacíos, corruptos, incompletos, modificados o correspondientes a una estructura que la plataforma no reconoce.
  3. Validar que el archivo corresponda al período académico, grado, sección, asignatura y contexto institucional seleccionados, cuando esos datos estén presentes.
  4. Detectar estudiantes duplicados, identificadores inexistentes, matrículas inactivas, estudiantes faltantes y registros que no correspondan al grupo seleccionado.
  5. Comparar los datos del archivo con los registros institucionales sin asumir que el orden de las filas permanece constante.
  6. Identificar columnas con nombres similares, encabezados modificados y campos obligatorios ausentes. No completar automáticamente columnas ambiguas.
  7. Comprobar que cada calificación cumpla el rango y el tipo de dato requerido por el campo de destino.
  8. Diferenciar errores bloqueantes, advertencias y diferencias informativas.
  9. Mostrar un resumen previo a la generación con el número de estudiantes identificados, notas que se incorporarán, registros omitidos, advertencias y errores bloqueantes.
  10. Permitir corregir los problemas identificados y repetir la validación sin necesidad de reiniciar todo el proceso.
  11. Generar un informe descargable de inconsistencias que identifique el registro afectado y describa la corrección necesaria.
  12. Evitar que los errores parciales se oculten detrás de un mensaje genérico de exportación exitosa.
- **Criterios de Aceptación:**
  - Un archivo válido se procesa sin alterar su estructura.
  - Un archivo con columnas obligatorias ausentes no se completa silenciosamente.
  - Los identificadores duplicados o desconocidos se detectan antes de incorporar calificaciones.
  - Los registros incompatibles quedan identificados individualmente.
  - Los errores bloqueantes impiden generar el archivo definitivo.
  - Las advertencias no bloqueantes se muestran antes de confirmar la operación.
  - El informe de validación permite identificar cada problema sin consultar manualmente el código.
  - La validación puede repetirse después de corregir el archivo y produce resultados coherentes con los cambios realizados.
- **Estado:** Pendiente

---

<!-- ID: F9-TASK03 | Fuentes: completadas.md -->
### [ ] [F9-TASK03] Consolidar la administración de escalas, ponderaciones y métodos de cálculo académico
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task03 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Configuración académica y motor de cálculo)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - `js/config.js`
- **Dependencias Expuestas:** Configuración académica institucional, asignaturas, niveles, períodos, competencias y motor de cálculo existente
- **Descripción del Alcance:**
  Garantizar que las reglas sean configurables, consistentes entre materias y períodos, y compatibles con las distintas modalidades educativas sin introducir valores fijos que puedan resultar incorrectos en otros contextos.

  Requisitos Funcionales:
  1. Permitir configurar métodos de evaluación por nivel educativo, grado, asignatura y período académico, según corresponda.
  2. Admitir, como mínimo: promedio aritmético, promedio ponderado por categorías, cálculo proporcional por puntos obtenidos respecto a puntos posibles, escalas numéricas, escalas cualitativas, evaluación por competencias e indicadores de logro.
  3. Permitir configurar pesos por categoría y validar que la suma corresponda al total requerido por el método seleccionado.
  4. Permitir que las ponderaciones se distribuyan entre categorías y actividades sin duplicar accidentalmente su contribución al resultado final.
  5. Definir expresamente cómo se tratan las actividades pendientes, las exenciones, las ausencias justificadas y no justificadas, las actividades no calificadas y las calificaciones recuperadas.
  6. Evitar que una actividad pendiente se interprete automáticamente como cero, salvo que una regla institucional explícita y aplicable determine ese comportamiento.
  7. Configurar las escalas de calificación con límites, equivalencias, estados de aprobación y reglas de redondeo.
  8. Evitar que los umbrales de aprobación o las equivalencias institucionales se apliquen universalmente cuando deban variar según el nivel, la modalidad o la normativa aplicable.
  9. Mantener versiones de las reglas utilizadas en cada período, de modo que los cambios de configuración no modifiquen retroactivamente los resultados históricos.
  10. Proporcionar una vista previa que muestre cómo cambia el resultado de un estudiante de prueba al modificar las ponderaciones o el método de cálculo.
  11. Permitir reutilizar configuraciones entre materias o grupos compatibles, conservando la posibilidad de ajustarlas de forma independiente.
  12. Presentar el desglose del cálculo para que el docente y los responsables autorizados puedan comprender cómo se obtuvo la nota final.
- **Criterios de Aceptación:**
  - Dos configuraciones independientes pueden utilizar categorías con nombres iguales sin compartir accidentalmente sus ponderaciones.
  - Una ponderación inválida impide activar la configuración o genera un estado explícito que impide calcular resultados oficiales.
  - El mismo conjunto de datos y la misma versión de reglas producen el mismo resultado.
  - Las notas pendientes y las exenciones se procesan según las reglas configuradas.
  - Cambiar una configuración no modifica silenciosamente las calificaciones históricas.
  - Los resultados de la vista previa coinciden con los del cálculo definitivo.
  - Las escalas numéricas y cualitativas se representan correctamente en el libro de calificaciones y en los reportes.
