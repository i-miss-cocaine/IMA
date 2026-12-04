La versión histórica de este bloque en commit `40c9e15f85224f716d0ddfa597b72e1142ed0191` (blob `bd6b1e573e3eda36e34af2a8c83f0483673026a0`) tenía encabezado `[X]` y campo interno `[ ] Pendiente`. En el backlog canónico vigente al HEAD previo `b055ecf685ad7a6a2d18bd11323767dd772bbe76` (blob `0f82e33a8c62a4bb31b9b1280d10d0838f213c94`) el encabezado y el estado interno ya coinciden: `[ ]` / `[ ] Pendiente`. Se verificaron ocho criterios de aceptación sin marcar. Por tanto, TASK-050 permanece **Pendiente**; la marca histórica no acredita implementación ni cierre. Esta nota es aditiva, preserva el historial y no modifica requisitos ni estado. AUD-NG-091 a AUD-NG-096 continúan vinculadas.

---

<!-- ID: TASK-051 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-17.md ; Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-051] [P0] [Indicadores Centrales - Diccionario Semántico Centralizado de Indicadores Institucionales]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- Resolver la inconsistencia de estado registrada en el propio artefacto (encabezado [ ] frente a estado interno Pendiente) mediante revisión explícita y evidencia; no cambiar el estado por esta normalización documental.
- Definir para cada indicador fórmula, unidad, población, granularidad, periodicidad, fuente primaria, filtros válidos, tratamiento de pendientes/ausentes y versión de la definición.
- Definir indicadores de rendimiento y acompañamiento sin ambigüedad: promedio, distribución, reprobación, tareas pendientes, asistencia, alertas activas y estudiantes únicos.
- Evitar que dos servicios calculen el mismo indicador con fórmulas o escalas distintas; las consultas y exportaciones deben consumir el diccionario versionado.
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

- La función getCurricularAnalyticsReport no consulta un diccionario semántico ni una definición versionada; sus etiquetas area/asignatura/grado/programa/periodo se devuelven sin filtrar datos.
- Registrar indicadores académicos con fuente y fórmula verificables: promedio publicado, distribución por bandas, aprobación/reprobación y riesgo académico.
- Declarar dimensiones válidas y relaciones de unión: EvaluacionID, UserID, matrícula, oferta/asignatura, área, programa, idioma de enseñanza, grado, sección, año lectivo y período.
- Reconciliar la inconsistencia actual: el encabezado TASK-051 está marcado [ ], pero su campo Estado interno dice [ ] Pendiente. No cambiar el estado automáticamente ni borrar el registro; resolverlo mediante revisión explícita.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3066-3138; clave TASK-060; asignación única: Dirección -->

---

<!-- ID: TASK-060 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-060] [P0] [Gobernanza Jerárquica - Motor Central de Configuración Jerárquica y Herencia Departamental]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - Hojas `ConfiguracionSistema`, `ConfiguracionDepartamental`, `ConfiguracionRoles`
  - `js/ui-common.js`
- **Subcapacidades Relacionadas:** F26-002, F26-010.
- **Estado de Partida:** Implementada parcialmente / Requiere mejoras.
- **Dependencias Expuestas:** Estructuras de usuarios, roles, departamentos, `ConfiguracionSistema`, permisos server-side y servicios consumidores de configuración.
- **Problema Detectado:**
  La plataforma permite administrar configuraciones globales y preferencias individuales, pero no dispone de un nivel departamental formal. Las unidades administrativas no pueden establecer parámetros propios de manera segura y existe riesgo de sobrescribir configuraciones globales. La solución actual necesita evolucionar de una estructura binaria a un sistema de configuración jerárquica que permita administrar valores institucionales, excepciones departamentales y preferencias personales sin generar contradicciones.
- **Requisitos Funcionales:**
  1. Jerarquía de resolución de configuración en 4 niveles:
     - Nivel 1. Global: valores predeterminados del sistema.
     - Nivel 2. Institucional: valores definidos para la institución.
     - Nivel 3. Departamental: excepciones o parámetros propios de una unidad/departamento.
     - Nivel 4. Personal: preferencias individuales permitidas.
     - La precedencia debe resolverse según el tipo de parámetro. No todos los valores deben admitir sobrescritura en todos los niveles.
  2. Políticas de alcance declarativas por parámetro:
     - `Global obligatorio`: no admite sobrescritura en ningún nivel inferior.
     - `Institucional`: se establece para toda la institución.
     - `Heredable`: permite excepciones departamentales controladas.
     - `Personalizable`: admite preferencias individuales de usuario.
     - `Restringido`: requiere autorización especial para cualquier modificación.
  3. Herencia y sobrescritura:
     - Si no existe un valor departamental, utilizar el valor institucional.
     - Si existe una excepción departamental autorizada, utilizarla dentro de su ámbito.
     - Si se elimina la excepción, recuperar automáticamente el valor heredado.
     - Si cambia el valor institucional, actualizar los departamentos que lo heredan.
     - Conservar las excepciones explícitas que deban mantenerse.
     - Identificar visualmente si un valor es heredado, sobrescrito o definido localmente.
     - Permitir restablecer un valor heredado sin tener que copiar manualmente el valor institucional.
  4. Catálogo de parámetros y metadatos:
     - Identificador estable (`configId`), clave, tipo de dato, valor predeterminado, ámbitos permitidos, bandera de herencia, bandera de sobrescritura, roles autorizados, restricciones de modificación, dependencias, versión, estado, fecha y responsable de actualización.
     - No crear una segunda fuente de verdad para parámetros que ya estén almacenados en `ConfiguracionSistema`, `ConfiguracionAcademica` u otras estructuras especializadas.
  5. Administración departamental:
     - Permitir que los responsables autorizados consulten y administren las configuraciones de su unidad.
     - Mostrar valor efectivo, valor institucional de origen, estado de herencia, excepciones existentes, responsable y fecha de actualización.
     - Una unidad no debe poder modificar configuraciones de otra unidad ni cambiar parámetros institucionales no habilitados para su ámbito.
  6. Resolución de conflictos:
     - Aplicar la política de precedencia definida para el parámetro.
     - Rechazar sobrescrituras prohibidas.
     - Informar qué valor prevalece y por qué.
     - Evitar que una excepción departamental modifique configuraciones globales.
     - Registrar las modificaciones y los conflictos relevantes en bitácora de auditoría.
- **Cambios Necesarios:**
  - Ampliar el modelo de configuración existente para representar los cuatro ámbitos (`GLOBAL`, `INSTITUCIONAL`, `DEPARTAMENTAL`, `PERSONAL`).
  - Incorporar relaciones entre institución, departamentos y usuarios en hoja `ConfiguracionDepartamental`.
  - Implementar un mecanismo central de lectura y resolución jerárquica de configuraciones (`resolveHierarchicalConfiguration`).
  - Integrar las operaciones de lectura y escritura de `saveSystemConfiguration` con el nuevo mecanismo.
  - Adaptar las configuraciones especializadas que deban admitir herencia.
  - Incorporar controles server-side para verificar ámbito, rol y permisos.
  - Ampliar la interfaz administrativa para visualizar valores heredados y excepciones.
  - Mantener compatibilidad con las configuraciones actuales durante la transición.
- **Comportamiento Esperado:**
  Una configuración institucional se establece una vez y se aplica a todas las unidades que la heredan. Un departamento puede establecer una excepción cuando el parámetro lo permita. Los usuarios pueden personalizar sus preferencias individuales sin alterar la configuración de su departamento ni de la institución.
- **Criterios de Aceptación:**
  - [ ] Crear una configuración institucional y comprobar que se aplica a los departamentos sin excepciones.
  - [ ] Crear una excepción departamental y comprobar que solo afecta a esa unidad específica.
  - [ ] Restablecer la herencia y comprobar que se recupera automáticamente el valor institucional.
  - [ ] Cambiar el valor institucional y comprobar que se actualizan las unidades que heredan.
  - [ ] Comprobar que las excepciones explícitas se conservan cuando corresponda.
  - [ ] Intentar modificar una configuración global con un usuario sin permisos y comprobar que el servidor rechaza la operación (403).
  - [ ] Intentar modificar una unidad ajena y comprobar que la operación se bloquea.
  - [ ] Intentar sobrescribir un parámetro global obligatorio desde un departamento y comprobar que se rechaza.
  - [ ] Comprobar que las preferencias personales no alteran configuraciones compartidas.
  - [ ] Verificar que las configuraciones antiguas siguen resolviéndose correctamente después de la transición.
  - [ ] Comprobar que no existen dos valores efectivos contradictorios para un mismo parámetro y ámbito.
- **Estado:** Pendiente.
- **Evidencia de cierre:** commits 62352f7e792c8a13cefdeb6bb0ac3147f890742c (integración ACADEMIC/ACCOUNTING y UI), 91e5ba07166c95cfc8bf8e401433896ce374ce60 (administración jerárquica UI y contrato Node), 08de23d093549b8c2d51d34b2d421c8828aa0ed0 (validación estricta del endpoint USER desde ACADEMIC). Hierarchical Configuration Contract run 44078085385 SUCCESS; Department Reference Consumers run 44078085217 SUCCESS; UI Accessibility and Metadata run 44077873551 SUCCESS.
- **Cierre técnico:** USER sigue siendo autoridad única para catálogo, resolución y escrituras; ACADEMIC y ACCOUNTING delegan únicamente lectura a USER, validan la sesión firmada y reenvían solo token y campos permitidos. Se rechazan acciones de escritura desde los wrappers consumidores. Ambos servicios validan endpoint Apps Script de USER; ACADEMIC se endureció para aceptar exclusivamente el endpoint oficial https://script.google.com/macros/s/<deployment>/exec. La UI expone catálogo, valor efectivo, origen, estado de herencia, política y ámbitos permitidos; permite editar el ámbito permitido y restablecer herencia, con verificación final server-side. El ID departamental ingresado en UI no otorga acceso: USER verifica membresía y ámbito.
- **Preservación de fuentes de verdad:** ConfiguracionAcademica, facturación de matrícula, nómina y otras estructuras especializadas permanecen en sus módulos. No se copiaron sus registros al catálogo central ni se creó una segunda fuente de verdad; los wrappers de ACADEMIC/ACCOUNTING ofrecen resolución central cuando una funcionalidad decide consumir un parámetro jerárquico.
- **Verificaciones:** Node.js 24 en GitHub Actions: sintaxis USER, DEVELOPER, ACADEMIC, ACCOUNTING, UI y contratos PASS; contrato jerárquico USER PASS; contrato de UI PASS (10 aserciones de parser y comprobaciones de integración); contrato de consumidores ACADEMIC/ACCOUNTING PASS (18 verificaciones entre ambos servicios). Los tests cubren token firmado, minimización del payload interservicio, endpoint no confiable HTTP/HTTPS, respuesta inválida, error de transporte, acciones no permitidas y rutas de lectura.
