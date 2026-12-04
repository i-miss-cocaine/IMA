- Mostrar en cada resultado los filtros realmente aplicados y la población incluida/excluida para que el usuario pueda verificar el alcance.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Catálogo de informes (`F24-Task01`), diccionario de indicadores (`F24-Task02`), configuración académica e institucional existente.
- **Capacidades Relacionadas:** F24-003, F24-004.
- **Problema Detectado:**
  Los filtros actuales admiten fechas y años lectivos, pero necesitan validaciones más estrictas. Los filtros estructurales tampoco cuentan con una relación dependiente suficientemente completa entre grados y secciones.
- **Requisitos Funcionales:**
  1. Normalizar los parámetros temporales de los informes:
     - Fecha inicial (`fechaInicio`).
     - Fecha final (`fechaFin`).
     - Año lectivo (`anoLectivo`).
     - Período académico (`periodo`).
     - Período fiscal (`ejercicioFiscal`).
     - Intervalo personalizado.
  2. Validar rangos invertidos (`fechaInicio > fechaFin`), fechas inválidas y períodos incompatibles.
  3. Diferenciar períodos académicos, calendarios y fiscales sin solapamientos indebidos.
  4. Permitir filtros por:
     - Departamento.
     - Nivel educativo.
     - Grado.
     - Sección.
     - Asignatura.
     - Docente.
     - Estudiante.
     - Estado del registro.
     - Categorías financieras.
     - Otros criterios compatibles con cada informe.
  5. Implementar filtros dependientes en cascada:
     - Al seleccionar un nivel educativo, mostrar los grados correspondientes.
     - Al seleccionar un grado, mostrar únicamente sus secciones válidas.
     - Al seleccionar una sección, limitar los docentes y asignaturas a las relaciones correspondientes, cuando aplique.
  6. Permitir seleccionar varios valores (multiselect) cuando el informe lo admita.
  7. Incorporar una opción para limpiar filtros individuales y restablecer todos los filtros predeterminados.
  8. Conservar los filtros al navegar desde un panel hacia un informe detallado.
  9. Impedir que los filtros permitan consultar información fuera del ámbito autorizado del usuario.
- **Cambios Necesarios:**
  - Normalizar la validación de fechas y períodos en los servicios que reciben parámetros de consulta.
  - Incorporar las relaciones dependientes en los controles de selección de la interfaz gráfica.
  - Adaptar las consultas para utilizar los identificadores institucionales y no depender únicamente de nombres visibles.
  - Unificar el tratamiento de filtros entre los informes académicos, financieros y administrativos.
- **Comportamiento Esperado:**
  Los filtros deben funcionar como un conjunto coherente. Seleccionar un grado limitará las secciones disponibles y la consulta resultante. Cambiar el período actualizará todos los valores dependientes del informe.
  Los filtros no deben modificar ni ampliar los permisos del usuario.
- **Criterios de Aceptación:**
  - [ ] Un rango de fechas invertido se rechaza con un mensaje de validación claro.
  - [ ] Los períodos fiscales cruzados se procesan correctamente según las reglas del informe.
  - [ ] Al cambiar el grado, las secciones disponibles en la interfaz se actualizan automáticamente.
  - [ ] Una sección no perteneciente al grado seleccionado no puede enviarse como filtro válido.
  - [ ] Los filtros combinados devuelven únicamente los registros que cumplen todas las condiciones.
  - [ ] Los filtros no aplicables a un informe no se muestran en pantalla.
  - [ ] Los cambios de filtros actualizan los resultados y no conservan cifras de consultas anteriores.
  - [ ] Los usuarios no pueden ampliar su ámbito de consulta modificando los identificadores enviados al servidor.
- **Estado:** [ ] Pendiente

- Incorporar programa e idioma de enseñanza como dimensiones cuando existan en el modelo curricular; mantener área, asignatura, grado, sección, año lectivo y período/parcial.
- Aplicar los filtros en backend a los registros relacionados, no limitarse a devolver los parámetros como etiquetas. Rechazar combinaciones incompatibles y filtros sin relación válida.
- Los informes deben usar el mismo universo de estudiantes y período al comparar grado, sección, programa o idioma. No mezclar años lectivos ni períodos distintos.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2713-2770; clave TASK-053; asignación única: Otros -->

---

<!-- ID: TASK-053 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-053] [P0] [Arquitectura Distribuida - Estandarización de Consultas entre Servicios y Fuentes Distribuidas]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Diccionario semántico (`F24-Task02`), filtros normalizados (`F24-Task03`), catálogo de fuentes existente y servicios de los diferentes módulos.
- **Capacidades Relacionadas:** F24-024, F24-025, F24-008.
- **Problema Detectado:**
  La resolución de fuentes de datos está parcialmente normalizada en el servicio financiero, pero no existe una estrategia universal para los informes que consultan datos distribuidos entre diferentes servicios y hojas de cálculo. Esto puede provocar diferencias, duplicaciones, resultados incompletos o dificultades para identificar el origen de la información.
- **Requisitos Funcionales:**
  1. Estandarizar la identificación de fuentes de datos de los informes institucionales.
  2. Permitir identificar para cada fuente:
     - Servicio responsable.
     - Identificador de origen (`fuenteId`).
     - Institución o ámbito al que pertenece.
     - Período o partición anual.
     - Versión del esquema.
     - Fecha de actualización.
     - Estado de disponibilidad (`active`, `degraded`, `disabled`).
  3. Normalizar las relaciones entre:
     - Estudiantes.
     - Usuarios.
     - Matrículas.
     - Grados y secciones.
     - Períodos académicos.
     - Operaciones financieras.
     - Departamentos.
     - Responsables.
  4. Evitar contabilizar dos veces una misma operación por encontrarse en fuentes diferentes.
  5. Identificar registros incompletos, duplicados o incompatibles.
  6. Permitir combinar fuentes cuando exista una relación válida entre ellas.
  7. Diferenciar los resultados completos de los parciales cuando una partición no esté disponible.
  8. Identificar qué fuentes participaron en la generación de cada informe.
  9. Mantener el aislamiento de permisos en las consultas distribuidas.
  10. Incorporar mecanismos de control cuando una fuente no responda o devuelva información desactualizada.
- **Cambios Necesarios:**
  - Extender la resolución de fuentes existente (`resolveSpreadsheetSource`) hacia los servicios que participan en informes institucionales.
  - Normalizar los identificadores y metadatos de las fuentes en catálogo central.
  - Incorporar validaciones de integridad referencial entre registros vinculados.
  - Adaptar las consultas consolidadas para que registren el origen de cada conjunto de datos.
  - Incorporar estados de disponibilidad y actualización en el informe resultante.
- **Comportamiento Esperado:**
  Un informe consolidado debe conocer qué fuentes utilizó y si todas respondieron correctamente.
  Si una fuente no está disponible, el sistema no debe presentar un resultado parcial como si fuera completo. Debe identificar la limitación y permitir distinguir los datos disponibles de los pendientes.
- **Criterios de Aceptación:**
  - [ ] Los informes identifican explícitamente sus fuentes de datos en la respuesta.
  - [ ] Los registros relacionados se vinculan mediante identificadores válidos sin pérdida de referencias.
  - [ ] Una misma operación no se contabiliza dos veces al consultar múltiples particiones.
  - [ ] Las fuentes no disponibles generan un estado identificable de advertencia.
  - [ ] Los informes parciales no se presentan como completos sin indicar fuentes faltantes.
  - [ ] Los datos históricos utilizan la partición correspondiente al ciclo analizado.
  - [ ] Los permisos se verifican también en las consultas distribuidas a través de HMAC.
  - [ ] Los resultados consolidados coinciden con los resultados de referencia calculados sobre los registros fuente.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2771-2820; clave TASK-054; asignación única: Otros -->

---

<!-- ID: TASK-054 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-17.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-054] [P0] [Validación y Regresión - Validación Integral y Pruebas de Regresión de Informes e Indicadores]
- Añadir pruebas ejecutables con fixtures que validen filtros, agrupaciones, tendencias, comparativas homogéneas y exclusión de borradores/no publicadas.
- Verificar casos sin datos, notas pendientes/exentas, escalas distintas, matrículas vencidas y asignaciones curriculares incompatibles.
- Probar alertas con datos persistidos de asistencia, notas y entregas; incluir deduplicación, cambio de periodo/año y transiciones de estado.
- Comparar resultados entre endpoint, pantalla y exportación para asegurar que todos usan la misma fuente y cálculo.
- Probar autorización de Director, Coordinador y Profesor en sus respectivos ámbitos, incluidos intentos de consultar grupos/asignaturas ajenos.
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Todas las tareas anteriores de la Fase 24 (`F24-Task01` a `F24-Task20`).
- **Capacidades Relacionadas:** F24-001 a F24-025 y F24-A01 a F24-A08.
- **Problema Detectado:**
  La auditoría declara completas y verificadas varias capacidades fundamentales. Las nuevas implementaciones deben conservar sus resultados y evitar que la centralización, las agregaciones o las exportaciones alteren las reglas ya comprobadas.
- **Requisitos Funcionales:**
  1. Mantener inalterables los resultados de los informes y servicios analíticos existentes:
     - Informe financiero y cobranza confirmada (`REP-CONT-01`).
     - Rendimiento académico por grado y sección (`REP-ACAD-01`).
     - Indicadores curriculares de notas publicadas (`getCurricularAnalyticsReport`).
     - Resumen financiero de caja y bancos (`getFinancialSummary`).
     - Comparativo financiero multianual por cuentas (`getComparativeFinancialSummary`).
     - Proyección de flujo de caja semestral (`getCashFlowSixMonthProjection`).
     - Indicadores de ejecución y disponibilidad presupuestaria (`checkBudgetAvailability`, `getBudgetExecutionReport`).
  2. Conservar las exclusiones financieras estrictas: no contabilizar jamás operaciones pendientes, canceladas o rechazadas como ingresos efectivos.
  3. Conservar las reglas académicas estrictas: no contabilizar jamás borradores o notas no publicadas en promedios y reportes oficiales.
  4. Mantener los controles de permisos y aislamiento de ámbito por rol (RBAC/ABAC) existentes.
  5. Mantener la marca temporal ISO de generación en todos los reportes generados.
  6. Mantener los eventos de trazabilidad y auditoría estructurada (`REPORT_GENERATED`, `REPORT_FAILED`).
  7. Conservar el esquema de particiones históricas mediante `CatalogoSpreadsheets`.
  8. Comprobar la equivalencia matemática absoluta entre los cálculos originales y los centralizados en el diccionario semántico.
  9. Comprobar la equivalencia de resultados entre las consultas directas en tiempo real y las consultas sobre el DataMart de agregaciones.
  10. Verificar que los cuadros de mando, informes tabulares y exportaciones descargables produzcan resultados completamente consistentes entre sí.
- **Cambios Necesarios:**
  - Ampliar la suite de regresión del sistema (`runPhase24ReportsAndAnalyticsRegressionSuite`).
  - Incorporar conjuntos de datos de prueba de referencia con resultados matemáticos precalculados.
  - Añadir pruebas automatizadas para el catálogo central y el diccionario semántico.
  - Añadir pruebas de estrés y reconstrucción histórica en el DataMart.
  - Incorporar pruebas de integridad y neutralización de fórmulas en exportadores CSV/XLSX.
  - Incorporar pruebas de rechazo de accesos no autorizados en informes y paneles.
  - Verificar continuamente que los cambios no introduzcan regresiones sobre las 53 pruebas de regresión preexistentes.
- **Comportamiento Esperado:**
  Las nuevas implementaciones deberán contar con pruebas reproducibles que permitan comprobar que las capacidades existentes continúan funcionando y que las nuevas no introducen regresiones en el ecosistema analítico.
- **Criterios de Aceptación:**
  - [ ] La suite de regresión existente mantiene el 100% de sus 53 pruebas aprobadas.
  - [ ] Los informes financieros conservan sus exclusiones estrictas de transacciones no confirmadas.
  - [ ] Los informes académicos conservan sus reglas de exclusión de calificaciones en borrador.
  - [ ] Los indicadores del diccionario semántico centralizado producen resultados idénticos a los cálculos originales.
  - [ ] Los datos agregados del DataMart coinciden exactamente con los cálculos sobre registros transaccionales fuente.
  - [ ] Los archivos exportados coinciden en un 100% con los datos consultados en pantalla.
  - [ ] Los accesos directos o no autorizados continúan siendo rechazados con código de seguridad.
  - [ ] Las particiones históricas conservan íntegros sus resultados ante cambios en ciclos actuales.
  - [ ] Todos los eventos de generación y fallos continúan registrándose en la bitácora de auditoría.
  - [ ] Cualquier inconsistencia o regresión detectada bloquea la entrega hasta su resolución.
- **Estado:** [ ] Pendiente

- Añadir pruebas conductuales de getCurricularAnalyticsReport: fuente correcta, filtros combinados, agrupación por dimensiones, distribución, promedios, tendencias por parcial y comparación de resultados contra cálculos de referencia.
- Comprobar que borradores, notas no publicadas y evaluaciones pendientes no entren en promedios oficiales; distinguirlos de entregas ausentes y de calificaciones válidas iguales a cero.
- Probar el contrato de CalificacionesEstudiantes (ID, EvaluacionID, UserID, NotaObtenida, PuntajePonderado, EsBorrador, EsPublicada, Observaciones, FechaRegistro) contra cada consumidor. Ningún informe puede interpretar EsPublicada como nota ni EvaluationID como nombre de alumno.
- Comprobar que REP-ACAD-01 aplica anoLectivo/grado/seccion/periodo, que no devuelve alumnos ficticios cuando no hay datos y que REP-ACAD-02 genera el informe de riesgo que declara.
- Probar roles Director, Coordinador, Profesor y Subdirector; acceso autorizado al informe y rechazo 403 fuera del ámbito. La UI no debe llamar una acción que RBAC rechaza.
- Verificar exportación frente a la misma consulta tabular, filtros, totales, período y metadatos; no aceptar includes() como prueba.
- Reprobar F11-Task08 con datos reales aislados: materias reprobadas y tareas pendientes deben salir de registros persistidos, no de mockFailingSubjects/mockMissingTasks del payload.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2826-2902; clave TASK-056; asignación única: Otros -->

---

<!-- ID: TASK-055 | Fuentes: Pendientes.md -->
### [ ] [TASK-055] P0 — PRIORIDAD CRÍTICA


---

<!-- ID: TASK-056 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-056] [P0] [Catálogo de Integraciones - Catálogo Unificado de Integraciones Externas]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - Hojas `IntegracionesPasarelas`, `CatalogoSpreadsheets`, `CatalogoIntegracionesExternas`
- **Estado de Partida:** Implementación parcial.
