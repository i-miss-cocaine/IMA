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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2903-2991; clave TASK-057; asignación única: Otros -->

---

<!-- ID: TASK-057 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-057] [P0] [Mapeo de Columnas - Persistencia y Administración de Perfiles de Mapeo de Importación]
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2992-3062; clave TASK-058; asignación única: Otros -->

---

<!-- ID: TASK-058 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-058] [P0] [Validación de Datos - Detección Avanzada de Duplicados e Integridad Referencial]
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3139-3194; clave TASK-061; asignación única: Otros -->

---

<!-- ID: TASK-059 | Fuentes: Pendientes.md -->
### [ ] [TASK-059] P0 — PRIORIDAD CRÍTICA


---

