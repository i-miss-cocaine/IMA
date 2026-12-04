  7. Gestionar secretos fuera del código fuente y del navegador (`PropertiesService`).
  8. Incorporar rotación de claves sin interrumpir innecesariamente la comunicación.
  9. Permitir revocar credenciales de un servicio sin afectar a los demás.
  10. Establecer permisos por operación, no solamente por servicio.
  11. Separar consultas, modificaciones, operaciones administrativas y acciones sensibles.
  12. Mantener compatibilidad de versiones del protocolo.
  13. Evitar que una respuesta autenticada se interprete automáticamente como una autorización para modificar cualquier recurso.
  14. Validar el contenido y la estructura de cada solicitud y respuesta.
- **Comportamiento Esperado:**
  Un servicio debe poder comunicarse con otro servicio perteneciente a una cuenta diferente, siempre que exista una autorización explícita.
  Un servicio no debe poder suplantar a otro ni utilizar sus credenciales para acceder a operaciones ajenas.
- **Criterios de Aceptación:**
  - [X] Comunicación autenticada entre dos cuentas diferentes con verificación de firma HMAC.
  - [X] Rechazar solicitudes sin firma o con firma incorrecta.
  - [X] Rechazar solicitudes expiradas por tiempo de vigencia.
  - [X] Rechazar repetición de solicitudes (protección anti-replay).
  - [X] Ejecutar rotación de credenciales sin interrupción de servicio.
  - [X] Revocación individual de un servicio específico.
  - [X] Rechazar intento de ejecutar una operación no autorizada.
  - [X] Inspeccionar el frontend para comprobar que no contiene secretos ni claves de servicio.
  - [X] Verificar que los errores no exponen claves ni tokens en texto plano.
- **Nota de auditoría C1.29 / FASE2-01:** Aunque los criterios de esta tarea figuran [X], el código revisado no demuestra comunicación autenticada entre despliegues. `createInterServiceEnvelope`/`verifyInterServiceEnvelope` aparecen como definiciones aisladas, no como llamadas; los doPost de los servicios despachan tras validación de usuario/rol sin verificar sobres interservicio. La ruta USER→TASK envía JSON sin sobre HMAC. Los follow-ups pendientes son AUD-NG-083, AUD-NG-084 y AUD-NG-086; no considerar acreditados los checks de integración, rotación y revocación hasta pruebas E2E entre proyectos independientes.
- **Estado:** [X] Completada

---
---
### [TASK-049] [X] [F23-Task06] [P0] [Auditoría Criptográfica - Protección de Decisiones Históricas y Auditoría Anti-Manipulación]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `RevisionesDecisionesTramite`, `F23-Task01`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-003, F23-012, F23-028.
- **Problema Detectado:**
  El historial de decisiones está implementado y verificado funcionalmente, pero los registros no disponen de garantías suficientes frente a modificaciones posteriores no autorizadas.
- **Requisitos Funcionales:**
  1. Conservar los registros históricos de decisiones.
  2. Evitar modificaciones y eliminaciones silenciosas de eventos anteriores.
  3. Incorporar un mecanismo de integridad criptográfica.
  4. Evaluar el encadenamiento de hashes entre eventos consecutivos (`hashPrevio`, `hashActual`).
  5. Registrar identificador del evento, proceso, actor, operación, fecha y datos relevantes.
  6. Permitir verificar la integridad de una secuencia histórica mediante una función de auditoría.
  7. Registrar intentos de modificación o eliminación no autorizada.
  8. Mantener separados los registros de auditoría y los datos operativos modificables.
  9. Permitir registrar correcciones mediante nuevos eventos vinculados, sin reescribir silenciosamente el historial.
  10. Restringir las operaciones administrativas sobre los registros históricos.
- **Comportamiento Esperado:**
  Si una decisión histórica cambia de manera no autorizada, la verificación de integridad debe detectar la alteración.
  Las correcciones legítimas deben quedar documentadas como nuevos eventos vinculados al registro original.
- **Criterios de Aceptación:**
  - [X] Crear una secuencia de decisiones encadenadas por hash.
  - [X] Verificar la integridad matemática de la secuencia histórica.
  - [X] Modificar un registro histórico de prueba y comprobar que la auditoría detecta la alteración.
  - [X] Registrar una corrección autorizada como nuevo evento vinculado.
  - [X] Comprobar que la secuencia histórica conserva todos los eventos originales.
  - [X] Intentar eliminar registros mediante una cuenta sin privilegios y verificar su bloqueo.
- **Estado:** [X] Completada

---
---
### [X] [TASK-050] [F24-Task01] [P0] [Catálogo de Informes - Catálogo Centralizado de Informes Institucionales con Permisos por Perfil]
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
### [X] [TASK-051] [F24-Task02] [P0] [Indicadores Centrales - Diccionario Semántico Centralizado de Indicadores Institucionales]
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
