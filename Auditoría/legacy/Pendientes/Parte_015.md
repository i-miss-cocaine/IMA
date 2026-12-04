     - Tipo de importación (Matrícula, Calificaciones, Expedientes, Pagos).
     - Entidad interna de destino.
     - Formato de archivo compatible (CSV, XLSX).
     - Fuente de datos, cuando corresponda.
     - Configuración de columnas (JSON estructurado).
     - Campo interno asociado a cada columna externa.
     - Reglas de transformación aplicables.
     - Formatos de fecha y números esperados.
     - Campos obligatorios.
     - Valores predeterminados permitidos.
     - Reglas de normalización.
     - Identificador primario utilizado para reconocer registros.
     - Política de actualización de registros existentes.
     - Versión del perfil.
     - Responsable y permisos de utilización.
     - Fecha de creación y modificación.
     - Estado: activo, inactivo u obsoleto.
  3. Configuración individual de correspondencias:
     - Identidad → Identificador del estudiante (Normalización de espacios y separadores).
     - Nombres → Nombres (Texto).
     - Apellidos → Apellidos (Texto).
     - Fecha Nacimiento → Fecha de nacimiento (Conversión de formato).
     - Grado → Grado académico (Resolución contra catálogo institucional).
     - Sección → Sección académica (Resolución según grado).
     - Correo → Correo electrónico (Validación de formato).
  4. Transformaciones controladas admitidas:
     - Eliminar espacios innecesarios (trim).
     - Normalizar mayúsculas y minúsculas.
     - Convertir fechas a formato ISO.
     - Normalizar identificadores oficiales.
     - Convertir valores equivalentes.
     - Resolver valores externos contra catálogos internos.
     - Aplicar valores predeterminados cuando la regla lo permita.
     - No permitir transformaciones que alteren silenciosamente identificadores o información sensible.
  5. Reutilización y administración:
     - Permitir guardar un perfil desde el proceso de importación.
     - Permitir seleccionar un perfil guardado antes de cargar un archivo.
     - Permitir modificar correspondencias antes de confirmar.
     - Permitir duplicar un perfil para crear variantes.
     - Permitir desactivar perfiles obsoletos sin borrar historiales.
     - Permitir perfiles privados y compartidos por rol.
     - Detectar diferencias en encabezados y solicitar ajustes cuando no sea seguro aplicarlo.
  6. Compatibilidad de versiones:
     - El perfil debe conservar su versión y las estructuras internas para las que fue diseñado.
     - Si cambian los campos internos, marcar perfiles incompatibles y solicitar migración sin aplicarlos automáticamente.
- **Cambios Necesarios:**
  1. Crear hoja `PerfilesMapeoColumnas`.
  2. Implementar funciones en backend (`saveMappingProfile`, `getMappingProfiles`, `deleteMappingProfile`).
  3. Integrar la selección de perfiles en el flujo existente de importación en frontend.
  4. Incorporar detección automática de encabezados y sugerencias de correspondencia.
  5. Integrar las reglas de transformación con `validateImportPreview`.
  6. Registrar el perfil y su versión en `AuditoriaMigraciones`.
  7. Incorporar controles de permisos y propiedad sobre los perfiles.
- **Comportamiento Esperado:**
  Un usuario autorizado debe poder configurar una importación una sola vez, guardar el mapeo y reutilizarlo posteriormente.
  Cuando se cargue un archivo compatible, el sistema debe recuperar las correspondencias y mostrar una vista previa. Si detecta columnas nuevas, ausentes o incompatibles, debe advertirlo antes de permitir la confirmación.
- **Criterios de Aceptación:**
  - [ ] Crear y guardar un perfil de mapeo con todas sus reglas.
  - [ ] Cerrar el proceso y recuperar el perfil posteriormente desde el catálogo.
  - [ ] Aplicar el perfil a un archivo con la misma estructura y verificar carga exitosa.
  - [ ] Comprobar que las correspondencias se recuperan correctamente.
  - [ ] Probar un archivo con columnas en distinto orden y verificar mapeo exacto por nombre.
  - [ ] Probar un archivo con encabezados modificados y verificar advertencias.
  - [ ] Comprobar que las columnas obligatorias sin correspondencia bloquean la importación.
  - [ ] Verificar que las transformaciones se aplican antes de la validación definitiva.
  - [ ] Comprobar que un perfil incompatible no se utiliza silenciosamente.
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
