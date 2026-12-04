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
  - [ ] Los registros relacionados se vinculan mediante identificadores válidos sin pérdida de referencias.
  - [ ] Una misma operación no se contabiliza dos veces al consultar múltiples particiones.
  - [ ] Las fuentes no disponibles generan un estado identificable de advertencia.
  - [ ] Los informes parciales no se presentan como completos sin indicar fuentes faltantes.
  - [ ] Los datos históricos utilizan la partición correspondiente al ciclo analizado.
  - [ ] Los permisos se verifican también en las consultas distribuidas a través de HMAC.
  - [ ] Los resultados consolidados coinciden con los resultados de referencia calculados sobre los registros fuente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-054] [F24-Task21] [P0] [Validación y Regresión - Validación Integral y Pruebas de Regresión de Informes e Indicadores]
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

---
## FASE 25 — INTEGRACIONES EXTERNAS Y COMPATIBILIDAD INSTITUCIONAL
---
### [TASK-055] P0 — PRIORIDAD CRÍTICA

---
### [TASK-056] [F25-Task01] [P0] [Catálogo de Integraciones - Catálogo Unificado de Integraciones Externas]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - Hojas `IntegracionesPasarelas`, `CatalogoSpreadsheets`, `CatalogoIntegracionesExternas`
- **Estado de Partida:** Implementación parcial.
- **Dependencias Expuestas:** Ninguna obligatoria para crear el catálogo. La incorporación de cada conector depende de su registro y configuración existentes.
- **Capacidades Relacionadas:** F25-001, F25-016, F25-018.
- **Problema que Resuelve:**
  La configuración de integraciones se encuentra distribuida en diferentes registros y servicios. No existe una vista centralizada que permita conocer todas las conexiones externas, sus responsables, permisos, dependencias, estado operativo y últimas ejecuciones.
- **Requisitos Funcionales:**
  1. Crear un catálogo unificado denominado `CatalogoIntegracionesExternas` que consolide las integraciones existentes sin duplicar sus configuraciones ni trasladar innecesariamente sus responsabilidades funcionales.
  2. Registrar para cada integración, como mínimo:
     - Identificador único de integración (`integracionId`).
     - Nombre visible y descripción funcional.
     - Categoría: archivos, hojas de cálculo, SACE, correo, calendario, pasarela de pago, API u otros conectores.
     - Proveedor o sistema externo.
     - Servicio interno que utiliza la integración.
     - Responsable funcional y responsable técnico.
     - Dirección del intercambio: entrada, salida o bidireccional.
     - Operaciones admitidas: consultar, importar, exportar, actualizar, sincronizar o recibir notificaciones.
     - Permisos requeridos (RBAC).
     - Dependencias internas y externas.
     - Referencia a la configuración específica del conector.
     - Versión del conector y del contrato aplicable.
     - Fecha de registro y última modificación.
     - Última conexión y última operación satisfactoria.
     - Estado de configuración y estado operativo.
     - Resultado de la última ejecución.
     - Indicador de disponibilidad de credenciales.
     - Documentación o instrucciones de configuración.
  3. Distinguir claramente estos estados de integración:
     - `No configurada`
     - `Pendiente de autorización`
     - `Configurada`
     - `Conectada`
     - `Activa`
     - `Suspendida`
     - `Desconectada`
     - `Con errores`
     - `Deshabilitada`
  4. No considerar una integración operativa únicamente porque exista un registro de configuración.
- **Administración y Permisos:**
  - Administrador del Sistema: administrar todas las integraciones.
  - Contabilidad: gestionar las conexiones financieras que tenga autorizadas.
  - Dirección: consultar el estado general y las operaciones institucionales.
  - Responsables técnicos: administrar las conexiones que tengan asignadas.
  - Otros perfiles: utilizar únicamente las operaciones habilitadas para su rol.
  - La autorización debe comprobarse en el servidor, no únicamente ocultando opciones en la interfaz.
- **Cambios Necesarios:**
  1. Crear el registro centralizado de integraciones en hoja `CatalogoIntegracionesExternas`.
  2. Incorporar las integraciones existentes de pasarelas, Google Sheets, correo y SACE mediante referencias a sus configuraciones actuales.
  3. Relacionar los registros del catálogo con los conectores y contratos correspondientes.
  4. Implementar consultas centralizadas del estado (`getIntegrationsCatalog`).
  5. Incorporar una interfaz administrativa para consultar, filtrar y administrar integraciones.
  6. Permitir activar, suspender o deshabilitar una integración sin eliminar su historial.
  7. Registrar cambios de responsables, permisos y configuración.
  8. Evitar que el catálogo mantenga copias independientes de credenciales o configuraciones que ya tienen un almacenamiento propio.
- **Comportamiento Esperado:**
  Al ingresar al área de integraciones, los usuarios autorizados deben poder consultar todas las conexiones disponibles y conocer cuáles funcionan, cuáles requieren autorización y cuáles presentan errores.
  Al seleccionar una integración, deben poder consultar sus operaciones, dependencias, responsables, historial y estado de conexión.
- **Criterios de Aceptación:**
  - [ ] Todas las integraciones identificadas en la auditoría aparecen en el catálogo.
  - [ ] Cada integración tiene un identificador único e inequívoco.
  - [ ] Las configuraciones existentes siguen funcionando después de incorporarse al catálogo.
  - [ ] El catálogo permite diferenciar configuración, autorización, conexión y operación satisfactoria.
  - [ ] Una integración deshabilitada no puede ejecutar operaciones ni peticiones.
  - [ ] Los cambios administrativos quedan registrados en auditoría.
  - [ ] Un usuario sin privilegios no puede modificar integraciones (rechazo 403 Forbidden).
  - [ ] La suspensión de una integración no elimina su configuración ni su historial.
  - [ ] Los errores de conexión se reflejan en el estado operativo sin exponer secretos.
  - [ ] No existen registros duplicados que representen la misma integración.
- **Estado:** [ ] Pendiente

---
---
### [TASK-057] [F25-Task02] [P0] [Mapeo de Columnas - Persistencia y Administración de Perfiles de Mapeo de Importación]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - Hojas `AuditoriaMigraciones`, `PerfilesMapeoColumnas`
  - `js/ui-common.js`
- **Estado de Partida:** Implementación parcial.
- **Dependencias Expuestas:** F25-002 y F25-005. Reutiliza el importador (`importDataWithColumnMapping`) y la vista previa (`validateImportPreview`).
- **Capacidades Relacionadas:** F25-003, F25-002, F25-005.
- **Problema que Resuelve:**
  Actualmente, el mapeo de columnas se proporciona mediante un objeto JSON en cada operación. Aunque permite importar información con diferentes estructuras, obliga a configurar nuevamente las correspondencias para las importaciones recurrentes. Esto dificulta reutilizar configuraciones entre ciclos académicos, procesos de matrícula, migraciones y actualizaciones de expedientes.
- **Requisitos Funcionales:**
  1. Crear una estructura persistente denominada `PerfilesMapeoColumnas`.
  2. Registrar en cada perfil:
     - Identificador único (`perfilMapeoId`).
     - Nombre descriptivo.
     - Descripción funcional.
