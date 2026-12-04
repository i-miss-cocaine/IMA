  - [ ] Verificar que los cambios estructurales generan una nueva versión secuencial del perfil.
  - [ ] Comprobar que las importaciones anteriores conservan la versión de perfil utilizada.
  - [ ] Verificar que los usuarios no pueden modificar perfiles fuera de sus permisos autorizados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-058] [F25-Task03] [P0] [Validación de Datos - Detección Avanzada de Duplicados e Integridad Referencial]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - Hojas `AuditoriaMigraciones`, `Matriculas`, `ExpedientesEstudiantes`, `Usuarios`
- **Estado de Partida:** Implementación parcial.
- **Dependencias Expuestas:** F25-002, F25-003 y F25-005. Reutiliza el importador y la vista previa.
- **Capacidades Relacionadas:** F25-004, F25-002, F25-005.
- **Problema que Resuelve:**
  La validación actual comprueba la presencia de un identificador obligatorio, pero no ofrece una detección suficientemente completa de colisiones por identidad, correo y otras referencias. Una importación puede contener estudiantes ya registrados, registros repetidos dentro del propio archivo o referencias a entidades académicas inexistentes.
- **Requisitos Funcionales:**
  1. Ampliar el proceso de validación previa para identificar coincidencias y conflictos antes de escribir información.
  2. Criterios de identificación según entidad:
     - Para estudiantes: identificador institucional, número de identidad (DNI), identificador externo, correo electrónico y combinaciones de campos.
     - Para docentes y usuarios: identificador institucional/laboral, correo electrónico, identificador externo y claves únicas.
     - No utilizar únicamente nombres y apellidos para fusionar registros.
  3. Clasificación estricta de coincidencias:
     - `Nuevo`
     - `Coincidencia exacta con un registro existente`
     - `Posible duplicado`
     - `Duplicado dentro del archivo`
     - `Conflicto entre identificadores`
     - `Registro incompleto`
     - `Registro con referencias inválidas`
     - `Registro apto para actualización`
  4. Mostrar qué campos produjeron la coincidencia en la vista previa.
  5. Políticas de tratamiento configurables por tipo de importación:
     - Crear únicamente registros nuevos.
     - Omitir registros existentes.
     - Actualizar campos autorizados.
     - Reemplazar campos seleccionados.
     - Enviar coincidencias ambiguas a revisión manual.
     - Rechazar registros que presenten conflictos.
     - No sobrescribir datos existentes por campos vacíos en el archivo importado.
  6. Validación de integridad referencial:
     - Grado académico existente y activo.
     - Sección perteneciente al grado indicado.
     - Período lectivo válido.
     - Asignatura perteneciente a la estructura curricular correspondiente.
     - Docente registrado y habilitado.
     - Responsable vinculado al expediente correcto.
     - Identificar referencias no resueltas antes de confirmar la importación.
- **Cambios Necesarios:**
  1. Ampliar la validación previa (`validateImportPreview`) para detectar colisiones en registros internos.
  2. Incorporar búsqueda de colisiones por identificadores, DNI y correo electrónico.
  3. Normalizar valores antes de compararlos (eliminación de guiones, espacios, mayúsculas).
  4. Implementar reglas de coincidencia por entidad.
  5. Incorporar políticas de creación, omisión y actualización.
  6. Incorporar validaciones de referencias académicas y administrativas.
  7. Integrar los resultados con la vista previa tabular.
  8. Registrar las coincidencias y decisiones en `AuditoriaMigraciones`.
- **Comportamiento Esperado:**
  La vista previa debe informar cuántos registros son nuevos, cuántos coinciden con registros existentes, cuántos presentan posibles duplicados y cuántos contienen referencias inválidas.
  Los casos ambiguos deben requerir una decisión explícita. El sistema no debe fusionar automáticamente expedientes cuando no exista certeza suficiente.
- **Criterios de Aceptación:**
  - [ ] Importar un registro nuevo y comprobar que se clasifica correctamente como nuevo.
  - [ ] Importar nuevamente el mismo registro y comprobar que no se duplica en el sistema.
  - [ ] Probar dos registros con el mismo nombre y diferentes identificadores sin fusionarlos.
  - [ ] Probar dos registros con el mismo identificador y nombres diferentes detectando conflicto.
  - [ ] Probar coincidencias por correo electrónico.
  - [ ] Probar identificadores con espacios, guiones y diferencias de formato verificando normalización.
  - [ ] Detectar duplicados que ocurran dentro del mismo archivo cargado.
  - [ ] Probar referencias a grados, secciones y asignaturas inexistentes y comprobar bloqueo.
  - [ ] Comprobar que las coincidencias ambiguas requieren revisión manual obligatoria.
  - [ ] Verificar que los campos vacíos no eliminan información existente sin una regla expresa.
  - [ ] Comprobar que un registro rechazado no modifica el expediente original.
  - [ ] Verificar que todas las decisiones quedan registradas en `AuditoriaMigraciones`.
- **Estado:** [ ] Pendiente

---
---
### [TASK-059] P0 — PRIORIDAD CRÍTICA

---
### [TASK-060] [F26-Task01] [P0] [Gobernanza Jerárquica - Motor Central de Configuración Jerárquica y Herencia Departamental]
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
- **Estado:** [ ] Pendiente

---
---
### [TASK-061] [F26-Task02] [P0] [Localización Regional - Centralizar el Formateo Regional de Moneda, Fechas, Horas y Números]
- **Componentes Afectados:**
  - `js/config.js`
  - `js/ui-common.js`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Subcapacidad Relacionada:** F26-001.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** `ConfiguracionSistema`, motor de precedencia de `F26-Task01`, frontend común, servicios académicos y financieros, exportaciones y calendarios.
- **Problema Detectado:**
  La plataforma almacena parámetros regionales, incluyendo zona horaria y moneda, pero algunos componentes del frontend siguen construyendo formatos manualmente. Se identificó el uso de concatenaciones como `"L. " + monto`. Esto produce diferencias de presentación, errores de interpretación numérica y posibles inconsistencias entre tablas, formularios, documentos, reportes y operaciones financieras.
- **Requisitos Funcionales:**
  1. Formateador regional único y universal:
     - Implementar una capa común de formato en frontend (`RegionalFormatter`) que consulte la configuración institucional efectiva y permita formatear: moneda, números enteros, decimales, porcentajes, fechas, horas, instantes combinados y duraciones.
     - Configurar: código de moneda (HNL), símbolo monetario (`L.`), separador decimal (punto o coma según configuración), separador de miles, cantidad de decimales (2 por defecto en finanzas), formato de fecha (`DD/MM/YYYY`), formato de hora (12h/24h), idioma regional (`es-HN`) y zona horaria (`America/Tegucigalpa`, GMT-6).
     - Utilizar mecanismos regionales estándar (`Intl.NumberFormat`, `Intl.DateTimeFormat`) evitando concatenaciones manuales ad-hoc.
  2. Moneda institucional estandarizada:
     - Distinguir entre código ISO (`HNL`), símbolo de presentación (`L.`), precisión decimal y formato visual.
     - El símbolo no debe sustituir al código de moneda en los datos internos; los cálculos deben operar sobre valores numéricos (`float`) puros.
  3. Interpretación controlada de números (parsing seguro):
     - Interpretar entradas ambiguas de usuarios (`1,250.50` vs `1.250,50`) según la configuración regional activa.
     - Solicitar corrección explícita ante entradas numéricas que no puedan resolverse de forma segura.
  4. Fechas y horas:
     - Utilizar la zona horaria institucional como referencia común.
     - Distinguir fechas sin hora (fechas de nacimiento, fechas de matrícula) de marcas temporales con instante (timestamps de auditoría en UTC).
     - Evitar conversiones que desplacen un día por diferencias de huso horario en fechas sin hora.
  5. Integración con hojas de cálculo y exportaciones:
     - No confundir valores numéricos con cadenas formateadas en Google Sheets; persistir tipos nativos y asignar formatos de celda.
     - Evitar que una exportación a CSV/XLSX convierta importes en texto por añadir símbolos monetarios manualmente.
- **Cambios Necesarios:**
  - Crear el módulo `RegionalFormatter` en `js/ui-common.js` o `js/config.js`.
  - Eliminar progresivamente las concatenaciones manuales de símbolos monetarios (`"L. " + monto`) en `accounting.js`, `reports.js`, `teacher.js` y `student.js`.
  - Sustituir formateadores locales incompatibles.
  - Conectar la capa de formato con la configuración institucional y su resolución jerárquica.
  - Adaptar tablas, tarjetas, formularios, documentos, reportes y componentes financieros.
  - Incorporar funciones de interpretación y validación de entradas numéricas en formularios.
  - Revisar las conversiones de fechas entre frontend, backend y hojas de cálculo.
- **Comportamiento Esperado:**
  Los mismos valores deben mostrarse de forma coherente en toda la plataforma. Cambiar el formato regional debe modificar la presentación, sin alterar cantidades, fechas ni datos históricos.
- **Criterios de Aceptación:**
  - [ ] Mostrar un mismo importe en diferentes módulos y comprobar que utiliza exactamente el mismo formato.
  - [ ] Cambiar la moneda institucional y comprobar la actualización coherente de los componentes correspondientes.
  - [ ] Comprobar que el valor numérico original en base de datos no cambia al modificar el formato visual.
  - [ ] Introducir números con coma y punto y verificar su interpretación correcta según la configuración regional.
