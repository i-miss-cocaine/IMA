     - Solicitar revisión manual cuando no exista una regla segura.
     - Registrar la decisión en bitácora.
     - La eliminación externa no debe borrar automáticamente un expediente interno; aplicar políticas de baja histórica y conservación.
  6. Ejecución y recuperación:
     - Permitir sincronización manual y programada autorizada.
     - Registrar el último punto sincronizado (timestamp/token).
     - Detectar cambios incrementales desde la última ejecución sin reprocesar registros sin cambios.
     - Permitir reanudar operaciones interrumpidas.
- **Cambios Necesarios:**
  1. Definir identificadores externos persistentes en los esquemas de datos.
  2. Incorporar hoja `SincronizacionFuentesLogs` para seguimiento de sincronizaciones.
  3. Implementar función de comparación y detección de diferencias (`reconcileExternalSourceData`).
  4. Incorporar reglas de autoridad por fuente y campo.
  5. Implementar resolución de conflictos con cola de revisión manual.
  6. Integrar los resultados con `AuditoriaMigraciones`.
  7. Incorporar consultas de diferencias pendientes en la interfaz administrativa.
  8. Incorporar mecanismos de sincronización incremental cuando el servicio externo los soporte.
- **Comportamiento Esperado:**
  La plataforma debe poder determinar qué información cambió, dónde cambió y qué acción corresponde ejecutar.
  No debe sobrescribir datos internos de manera indiscriminada ni asumir que la información externa siempre es más reciente o más confiable.
- **Criterios de Aceptación:**
  - [ ] Sincronizar registros nuevos desde una fuente externa de forma fluida.
  - [ ] Detectar modificaciones externas e incorporarlas según reglas de autoridad.
  - [ ] Detectar modificaciones internas y no sobrescribirlas por error.
  - [ ] Probar cambios simultáneos en ambos sistemas y verificar detección de conflicto.
  - [ ] Verificar que los conflictos se resuelven según las reglas de autoridad configuradas.
  - [ ] Probar registros eliminados externamente y verificar que se marcan para baja sin borrado físico.
  - [ ] Comprobar que una sincronización repetida no genera registros duplicados.
  - [ ] Interrumpir una sincronización y comprobar que puede reanudarse desde el último punto.
  - [ ] Verificar que cada cambio conserva su fuente, fecha y usuario en auditoría.
  - [ ] Comprobar que los registros pendientes de revisión se identifican y presentan en panel.
  - [ ] Verificar que todas las operaciones quedan registradas en la bitácora.
  - [ ] Comprobar que las fuentes sin permisos de escritura no reciben actualizaciones indebidas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-248] [F26-Task03] [P1] [Formularios Dinámicos - Ampliar los Formularios Institucionales con un Constructor Visual de Campos Dinámicos]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - Hojas `FormulariosInstitucionales`, `RespuestasFormularios`
  - `js/ui-common.js`
- **Subcapacidad Relacionada:** F26-007.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** `FormulariosInstitucionales`, almacenamiento de registros, roles y permisos, catálogos existentes y motor de precedencia.
- **Problema Detectado:**
  Existe una estructura `FormulariosInstitucionales` con esquemas JSON de campos, pero falta una herramienta visual para crear y administrar campos personalizados sin modificar directamente el código. La plataforma necesita convertir la definición de formularios en una capacidad administrable, con validaciones, reglas condicionales, reutilización y control de permisos.
- **Requisitos Funcionales:**
  1. Constructor visual de campos:
     - Interfaz para crear, editar, ordenar y configurar campos personalizados.
     - Agregar campos, editar etiquetas y descripciones, seleccionar tipos de datos, definir obligatoriedad, establecer valores predeterminados y límites.
     - Ordenar campos mediante controles visuales y agrupar por secciones temáticas.
     - Previsualizar el formulario interactivo en tiempo real.
     - Guardar borradores y publicar versiones oficiales.
     - Desactivar campos sin destruir información histórica previamente capturada.
     - Trabajar sobre el esquema JSON existente sin crear un motor paralelo.
  2. Tipos de campos soportados:
     - Texto corto, texto extenso, número entero, número decimal, fecha, fecha y hora, casilla de selección (checkbox), lista desplegable (select), selección múltiple, referencia a catálogo institucional, referencia a entidad interna y archivo adjunto.
     - Controles específicos por tipo: longitud mín/máx en texto, límites numéricos y precisión, rangos de fecha, formatos de archivo y tamaño máximo en megabytes.
  3. Campos condicionales declarativos:
     - Reglas de visibilidad y obligatoriedad dependientes del valor de otros campos (ej. mostrar campo adicional según categoría seleccionada).
     - Almacenar condiciones como reglas declarativas controladas (JSON), no como JavaScript ejecutable arbitrario.
  4. Validación estricta en frontend y backend:
     - Toda validación relevante debe ejecutarse también en el servidor (`doPost`).
     - Verificar pertenencia del campo al formulario, tipo de dato, permisos de usuario, opciones autorizadas del catálogo, límites y cumplimiento de condiciones de obligatoriedad.
  5. Versionado y compatibilidad histórica:
     - Generar versiones controladas (`v1.0`, `v1.1`, `v2.0`).
     - Los registros históricos conservan la versión exacta con la que fueron llenados.
     - Desactivar un campo no borra las respuestas históricas asociadas.
  6. Ámbitos y permisos:
     - Formularios institucionales y formularios específicos por departamento respetando la jerarquía de `F26-Task01`.
     - Control de acceso RBAC sobre campos con información confidencial o restringida.
- **Cambios Necesarios:**
  - Ampliar la administración de `FormulariosInstitucionales` en backend (`saveFormDefinition`, `getFormDefinitions`).
  - Implementar el constructor visual en la interfaz administrativa.
  - Incorporar validaciones declarativas server-side en el envío de respuestas (`submitInstitutionalFormRequest`).
  - Adaptar el renderizador de formularios para generar controles según el esquema dinámico.
  - Añadir versionado de esquemas y relacionar respuestas con la versión del formulario.
  - Integrar permisos por rol y ámbito en el catálogo de formularios.
- **Comportamiento Esperado:**
  Un administrador o responsable autorizado puede agregar un campo desde la interfaz, publicarlo y utilizarlo en el formulario correspondiente. Los datos se guardan, consultan y validan sin necesidad de modificar código para cada nuevo campo.
- **Criterios de Aceptación:**
  - [ ] Crear un formulario y agregar campos de diferentes tipos de datos desde la interfaz.
  - [ ] Modificar etiquetas, descripciones y obligatoriedad con vista previa en tiempo real.
  - [ ] Previsualizar el formulario antes de publicarlo.
  - [ ] Guardar un registro utilizando campos personalizados y verificar persistencia íntegra.
  - [ ] Consultar posteriormente los valores guardados comprobando fidelidad de datos.
  - [ ] Enviar datos inválidos directamente al backend y comprobar que se rechazan con mensaje de error específico.
  - [ ] Comprobar que las reglas condicionales se aplican tanto en cliente como en servidor.
  - [ ] Cambiar una versión del formulario y verificar que los registros históricos conservan su estructura.
  - [ ] Desactivar un campo y comprobar que no se pierden los datos históricos existentes.
  - [ ] Intentar utilizar un campo desde otro formulario y comprobar que el servidor valida su pertenencia.
  - [ ] Intentar modificar un formulario sin permisos y comprobar que la operación se bloquea.
  - [ ] Comprobar que los campos personalizados no alteran formularios institucionales ajenos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-249] [F26-Task04] [P1] [Reportes Personalizados - Implementar Persistencia de Vistas y Configuraciones Personalizadas de Reportes]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - Hoja `VistasPersonalizadasReportes`
  - `js/ui-common.js`
- **Subcapacidad Relacionada:** F26-008.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** Reportes institucionales existentes, permisos, catálogos de campos y almacenamiento de preferencias.
- **Problema Detectado:**
  Existen definiciones de reportes institucionales, pero falta persistencia de vistas personalizadas por usuario. Los usuarios necesitan conservar sus configuraciones de consulta sin tener que reconstruir filtros, columnas, ordenamientos y agrupaciones cada vez que acceden a un reporte.
- **Requisitos Funcionales:**
  1. Configuración de vistas analíticas:
     - Permitir personalizar reportes mediante: selección de columnas visibles, orden de columnas, filtros aplicados, ordenamiento ascendente/descendente, agrupaciones por categorías, totales y subtotales, períodos de consulta, criterios de búsqueda y opciones de exportación.
  2. Guardado y reutilización:
     - Guardar vistas personalizadas con nombre descriptivo y notas.
     - Modificar, duplicar, establecer como predeterminada (`defaultView`) o eliminar vistas propias.
     - Recuperar la configuración predeterminada institucional con un clic.
     - Compartir vistas con usuarios o roles autorizados.
     - Diferenciar formalmente: vistas personales, vistas compartidas departamentales y plantillas institucionales oficiales.
  3. Permisos y seguridad estricta:
     - Una vista guardada no debe ampliar jamás los permisos del usuario.
     - El servidor debe validar en cada ejecución: acceso al reporte, acceso a cada campo incluido, ámbito del usuario (grado/sección/departamento) y permisos de exportación.
     - Si un usuario pierde acceso a un campo utilizado en una vista guardada, advertir y omitir el campo sin exponer datos restringidos.
  4. Compatibilidad ante modificaciones de esquema:
     - Si un campo del reporte original cambia o se elimina, no ejecutar consultas fallidas silenciosas; advertir al usuario y permitir adaptar la vista guardada.
  5. Rendimiento y presentación:
     - Aplicar filtros y ordenamientos en servidor; mantener paginación y mostrar estados de carga sin bloquear la interfaz.
- **Cambios Necesarios:**
  - Crear hoja `VistasPersonalizadasReportes` en backend.
  - Implementar endpoints en backend (`saveReportView`, `getReportViews`, `deleteReportView`).
  - Asociar vistas con `userId`, `rol` y ámbito departamental.
  - Integrar validaciones de permisos sobre campos guardados en las consultas de reportes.
  - Adaptar el visor modal de reportes (`modal-report-viewer`) para permitir seleccionar y guardar vistas.
- **Comportamiento Esperado:**
  Un usuario autorizado puede personalizar un reporte, guardar la vista y volver a ejecutarla posteriormente. La configuración permanece disponible sin modificar el reporte institucional original ni ampliar los permisos del usuario.
- **Criterios de Aceptación:**
  - [ ] Crear una vista con columnas, filtros y ordenamientos personalizados.
  - [ ] Guardarla y volver a cargarla posteriormente desde la lista de vistas guardadas.
  - [ ] Ejecutar nuevamente el reporte y comprobar que conserva todos los criterios configurados.
  - [ ] Modificar una vista sin afectar otras vistas guardadas ni el reporte institucional original.
  - [ ] Duplicar y eliminar una vista verificando la correcta actualización del catálogo.
  - [ ] Comprobar que las vistas personales no son visibles para usuarios no autorizados.
  - [ ] Compartir una vista y comprobar que los destinatarios conservan sus propias restricciones de datos (RBAC).
  - [ ] Retirar el permiso de un campo y verificar que una vista que lo utiliza no expone información confidencial.
  - [ ] Modificar el esquema de un reporte y comprobar que las vistas incompatibles muestran una advertencia amigable.
  - [ ] Ejecutar reportes con muchos registros y comprobar que se aplican filtros y paginación correctamente.
  - [ ] Exportar una vista personalizada y comprobar que el resultado coincide exactamente con los filtros y columnas seleccionados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-250] P1 — PRIORIDAD ALTA

---
### [TASK-251] [F27-Task03] [P1] [Recuperación Granular - Centro de Restauración Granular por Hojas, Entidades y Conjuntos Relacionados]
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - Hojas de respaldo JSON en Drive, `RegistroEventos`, `HistorialRestauraciones`
- **Subcapacidades Relacionadas:** F27-003, F27-004.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** Motor de respaldos, checksum SHA-256 y protección histórica de calificaciones (`preserveHistoricGrades`).
- **Problema que Resuelve:**
  El motor de respaldos y restauración ya permite crear copias JSON, calcular checksum SHA-256, consultar respaldos y ejecutar restauraciones protegidas mediante confirmación obligatoria `RESTORE-CONFIRMED`. También incorpora protección que conserva calificaciones oficiales. Sin embargo, la restauración opera sobre el conjunto completo de hojas del respaldo y no permite seleccionar de manera controlada una tabla o un grupo de entidades específico (`targetSheets`), limitando la recuperación puntual ante corrupciones aisladas sin sobrescribir información reciente de otras áreas.
- **Requisitos Funcionales:**
  1. Selección granular de restauración por parámetro `targetSheets`:
     - Permitir restaurar todas las hojas, una hoja específica (ej. `targetSheets: ["AsignacionesDocentes"]`), varias hojas seleccionadas o un conjunto lógico de entidades relacionadas.
     - Validar que los nombres de hoja existan en el respaldo y en la estructura actual.
     - Una selección vacía no debe interpretarse jamás como restauración total.
  2. Catálogo y previsualización de elementos recuperables:
     - Consultar contenido del respaldo: nombre de hoja, cantidad de filas, encabezados, versión, checksum y dependencias.
     - Vista previa antes de confirmar mostrando registros a recuperar, registros a conservar, posibles conflictos y diferencias de estructura.
  3. Estrategias de restauración configurables:
     - Reemplazo controlado (sustituir contenido de la hoja autorizada).
     - Fusión (`merge`) basada en identificadores estables sin depender de posición de filas.
     - Recuperación de registros eliminados.
  4. Análisis y advertencia de dependencias entre hojas:
     - Identificar dependencias relacionales (ej. Asignaciones relacionadas con Docentes y Asignaturas; Matrículas con Estudiantes).
     - Advertir si una restauración aislada dejará referencias huérfanas antes de confirmar.
  5. Preservación innegociable de calificaciones históricas oficiales:
     - Mantener `preserveHistoricGrades: true` sobre `CalificacionesEstudiantes` y `RecuperacionesEstudiante`, fusionando notas vivas con el respaldo para no perder calificaciones asentadas con posterioridad.
  6. Integridad criptográfica previa:
     - Validar checksum SHA-256 del archivo JSON antes de procesar; rechazar copias corruptas o adulteradas.
  7. Respaldo de seguridad previo obligatorio:
     - Antes de modificar datos, generar automáticamente una copia de seguridad de las hojas que serán afectadas; si falla la creación de la copia previa, abortar la restauración.
  8. Recuperación ante restauraciones interrumpidas y auditoría:
     - Registrar avance por hoja para permitir reanudar o revertir mediante el respaldo previo.
     - Registrar en `HistorialRestauraciones`: usuario, fecha, archivo respaldo, hojas restauradas, estrategia, registros recuperados/preservados y confirmación administrativa.
- **Cambios Necesarios:**
  - Ampliar `restoreSystemBackup` en `academic-service` para recibir y procesar `targetSheets` y `restoreStrategy`.
