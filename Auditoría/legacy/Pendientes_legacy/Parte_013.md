  - [ ] Registrar una corrección autorizada como nuevo evento vinculado.
  - [ ] Comprobar que la secuencia histórica conserva todos los eventos originales.
  - [ ] Intentar eliminar registros mediante una cuenta sin privilegios y verificar su bloqueo.
- **Estado:** [ ] Pendiente

---
---
### [TASK-050] [F24-Task01] [P0] [Catálogo de Informes - Catálogo Centralizado de Informes Institucionales con Permisos por Perfil]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Diccionario de indicadores (`F24-Task02`), control de permisos existente y servicios de generación actuales.
- **Capacidades Relacionadas:** F24-001, F24-002, F24-010.
- **Problema Detectado:**
  Los informes institucionales están implementados mediante funciones independientes. No existe un catálogo centralizado que permita conocer qué informes están disponibles, qué información contienen, qué parámetros aceptan y qué perfiles pueden consultarlos.
- **Requisitos Funcionales:**
  1. Crear un catálogo institucional único que consolide los informes existentes de las áreas académica, financiera, administrativa y operativa.
  2. Registrar para cada informe:
     - Identificador único.
     - Nombre visible.
     - Descripción funcional.
     - Categoría y área responsable.
     - Fuente o servicio de datos.
     - Parámetros y filtros disponibles.
     - Indicadores incluidos.
     - Formatos de exportación admitidos.
     - Perfiles y permisos requeridos.
     - Estado de disponibilidad.
  3. Incorporar los informes existentes, incluidos:
     - Informe financiero y cobranza (`REP-CONT-01`).
     - Rendimiento académico por grado y sección (`REP-ACAD-01`).
     - Informes administrativos de expedientes y movimientos (`getStudentFileAdministrativeReports`).
     - Informe consolidado de asistencia y convivencia (`generateConsolidatedAttendanceAndCoexistenceReport`).
     - Informe de capacidad y ocupación de secciones (`getSectionCapacityAnalyticsReport`).
     - Comparativo financiero multianual (`getComparativeFinancialSummary`).
  4. Permitir que el catálogo se amplíe cuando se incorporen nuevos informes, sin tener que reconstruir la interfaz global.
  5. Diferenciar informes institucionales predeterminados, informes personalizados y aquellos disponibles únicamente para determinados departamentos.
  6. Incorporar búsqueda por nombre, categoría, descripción y área.
  7. Evitar registros duplicados y permitir desactivar informes obsoletos sin eliminar su historial de utilización.
  8. Proporcionar a la interfaz únicamente los informes que el usuario tenga autorización para consultar.
- **Cambios Necesarios:**
  - Incorporar un servicio centralizado de consulta del catálogo (`getInstitutionalReportsCatalog`).
  - Integrar las definiciones de los informes actualmente dispersos.
  - Incorporar metadatos y permisos por informe en matriz central.
  - Adaptar el acceso desde la interfaz global para que utilice el catálogo en lugar de mantener listas independientes.
  - Conservar los servicios de generación existentes y conectarlos mediante sus identificadores y parámetros correspondientes.
- **Comportamiento Esperado:**
  Al ingresar al apartado de informes, cada usuario encontrará un catálogo organizado según sus permisos y responsabilidades. Al seleccionar un informe, la interfaz conocerá qué filtros debe presentar, qué servicio debe consultar y qué formatos están disponibles.
  La incorporación de un nuevo informe no deberá requerir duplicar la lógica de navegación, autorización y presentación.
- **Criterios de Aceptación:**
  - [ ] El catálogo incluye todos los informes existentes identificados en la auditoría.
  - [ ] Los informes aparecen clasificados en las categorías correspondientes.
  - [ ] Cada informe devuelve sus metadatos completos y permisos requeridos.
  - [ ] Los usuarios sin autorización no reciben ni visualizan informes restringidos.
  - [ ] Un acceso directo a un informe no autorizado es rechazado también en el servidor (403 Forbidden).
  - [ ] Desactivar un informe impide nuevas consultas, pero conserva sus registros históricos de utilización.
  - [ ] Agregar un informe nuevo al catálogo permite visualizarlo sin modificar manualmente cada panel.
  - [ ] Los informes existentes siguen generando exactamente los mismos resultados después de integrarse al catálogo.
- **Estado:** [ ] Pendiente

---
---
### [TASK-051] [F24-Task02] [P0] [Indicadores Centrales - Diccionario Semántico Centralizado de Indicadores Institucionales]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Catálogo de informes (`F24-Task01`), servicios académicos, financieros y administrativos existentes.
- **Capacidades Relacionadas:** F24-005, F24-006, F24-007, F24-008.
- **Problema Detectado:**
  Las fórmulas de los indicadores están distribuidas entre distintos servicios. Esto permite que un mismo concepto pueda calcularse de forma diferente en un panel, un informe o una consulta de otro módulo. La plataforma necesita una definición institucional única para cada indicador.
- **Requisitos Funcionales:**
  1. Crear un registro centralizado de indicadores (`DiccionarioIndicadoresInstitucionales`) que permita definir:
     - Identificador único.
     - Nombre y descripción.
     - Área: académica, financiera, administrativa u operativa.
     - Finalidad.
     - Fórmula o regla de cálculo.
     - Unidad de medida.
     - Fuente de datos.
     - Campos requeridos.
     - Estados incluidos y excluidos.
     - Filtros compatibles.
     - Dimensiones de agrupación.
     - Frecuencia de actualización.
     - Responsable funcional.
     - Versión de la definición.
     - Fecha de vigencia.
  2. Incorporar las definiciones de los indicadores existentes, sin alterar sus fórmulas verificadas.
  3. Normalizar los indicadores académicos:
     - Matrícula activa y retirada.
     - Promedios.
     - Aprobación y reprobación.
     - Distribución de calificaciones.
     - Ausentismo.
     - Ocupación de secciones.
     - Riesgo académico.
  4. Normalizar los indicadores financieros:
     - Ingresos confirmados.
     - Egresos devengados.
     - Balance neto.
     - Cartera recuperada.
     - Morosidad.
     - Flujo de caja.
     - Ejecución presupuestaria.
  5. Incorporar los indicadores administrativos y operativos:
     - Personal activo.
     - Asistencia del personal.
     - Solicitudes pendientes.
     - Trámites resueltos.
     - Tiempo de resolución.
  6. Permitir que los indicadores se consulten desde diferentes informes y paneles sin volver a implementar sus fórmulas.
  7. Permitir nuevas versiones de una definición cuando cambien las reglas institucionales.
  8. Conservar la definición histórica aplicada a períodos anteriores.
  9. Distinguir entre indicadores que admiten cálculo en tiempo real y aquellos que utilizan información agregada.
  10. Incorporar descripciones comprensibles para que los usuarios conozcan qué representa cada indicador y cómo se interpreta.
- **Cambios Necesarios:**
  - Crear el registro centralizado de definiciones en tabla o esquema persistente.
  - Identificar y vincular las fórmulas actuales con sus indicadores correspondientes.
  - Sustituir gradualmente los cálculos duplicados por consultas a las definiciones normalizadas.
  - Mantener adaptadores para los servicios que ya generan resultados válidos.
  - Incorporar control de versiones y vigencia de las definiciones.
- **Comportamiento Esperado:**
  Un indicador debe tener una sola definición institucional. Los diferentes módulos podrán consumirlo, pero no deberán implementar versiones independientes de su fórmula.
  Por ejemplo, el porcentaje de aprobación mostrado en el panel de dirección deberá coincidir con el del informe académico cuando ambos utilicen el mismo período, universo de estudiantes y filtros.
- **Criterios de Aceptación:**
  - [ ] Cada indicador tiene un identificador y una definición verificable.
  - [ ] Las fórmulas existentes se documentan y se comparan con sus resultados actuales antes de migrarlas.
  - [ ] Los paneles y los informes que utilizan el mismo indicador producen resultados matemáticamente equivalentes.
  - [ ] Los cambios de fórmula generan una nueva versión secuencial.
  - [ ] Los informes históricos conservan la versión utilizada originalmente.
  - [ ] Las definiciones identifican las exclusiones y reglas de cálculo.
  - [ ] Un indicador no puede publicarse si carece de fuente, fórmula o unidad cuando estas sean necesarias.
  - [ ] Las fórmulas financieras mantienen la exclusión estricta de operaciones pendientes, canceladas o rechazadas.
  - [ ] Los indicadores académicos mantienen las reglas de publicación y evaluación existentes (excluyendo borradores).
- **Estado:** [ ] Pendiente

---
---
### [TASK-052] [F24-Task03] [P0] [Filtros y Dimensiones - Normalización de Filtros Temporales y Estructura Institucional]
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

---
---
### [TASK-053] [F24-Task04] [P0] [Arquitectura Distribuida - Estandarización de Consultas entre Servicios y Fuentes Distribuidas]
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
