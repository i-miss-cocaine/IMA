  - [ ] Una interrupción abrupta de la ejecución no pierde la tarea en cola.
  - [ ] Una tarea con resultado incierto se verifica antes de repetirse.
  - [ ] Las operaciones secundarias fallidas no invalidan una operación principal ya completada con éxito.
  - [ ] El panel administrativo muestra los estados y resultados reales de la cola y permite reintentos seguros.
- **Estado:** [ ] Pendiente

---
---
### [TASK-066] P0 — PRIORIDAD CRÍTICA

---
### [TASK-067] [F28-T01] [P0] Aislamiento Multiusuario, Contexto Institucional y Protección Criptográfica de Borradores Locales
- **Tipo:** Corrección de Seguridad e Integridad de Datos.
- **Componentes Afectados:**
  - `js/ui-common.js` (funciones de auto-guardado en `auditAndFixAccessibility` y gestión de borradores)
  - `js/teacher.js`, `js/student.js`, `js/accounting.js`
  - Almacenamiento local del navegador (`localStorage` / `IndexedDB`)
  - Módulos de autenticación y cierre de sesión (`logoutUser`, refresco de sesión)
- **Subcapacidades Relacionadas:** B01, B02, B03, B04, S04.
- **Estado de Partida:** Implementada parcialmente (Vulnerabilidad B03 detectada: claves planas `draft_${inp.id}` sin identificar usuario ni contexto).
- **Dependencias:** Mecanismo de autenticación, identificación de usuarios (`authUserId`), contexto institucional (`institucionId`), motor de almacenamiento local/IndexedDB.
- **Problema Detectado y Riesgos:**
  El sistema de guardado automático utiliza actualmente claves planas con la estructura `draft_${inp.id}` en `localStorage`. Esto no identifica al propietario del borrador. Cuando diferentes usuarios (docentes, secretaría, estudiantes o administradores) utilizan el mismo navegador o dispositivo físico institucional compartido (ej. tablets de aula, terminales de sala de profesores), un usuario subsiguiente podría visualizar, restaurar indebidamente o sobrescribir información confidencial ingresada por el usuario anterior (ej. calificaciones preliminares, actas disciplinarias o reportes de orientación estudiantil), provocando fuga grave de información y contaminación cruzada de datos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Identificación inequívoca del propietario y contexto institucional:*
     - Formatear obligatoriamente las claves de borrador con estructura modular y única:
       `draft_${institucionId}_${authUserId}_${formId}_${recordId}_${inp.id}` (o esquema objeto indexado equivalente en IndexedDB store `local_drafts`).
     - Parámetros obligatorios de aislamiento: ID del usuario autenticado (`authUserId`), ID de la institución/contexto institucional (`institucionId`), identificador del formulario (`formId`), identificador del registro en creación/edición (`recordId`), e identificador de sesión/pestaña si aplica.
     - Prohibición estricta: No utilizar jamás nombres visibles, alias o correos electrónicos como sustitutos del identificador interno único del usuario.
     - Si no existe una sesión autenticada válida, deshabilitar por completo la persistencia de borradores en disco local.
  2. *Estructura de almacenamiento y metadatos completos del borrador:*
     - Cada borrador debe almacenar una entidad con metadatos exhaustivos:
       - `propietarioId`: Identificador del usuario propietario.
       - `institucionId`: Contexto institucional activo.
       - `formId`: Identificador del formulario origen.
       - `recordId`: Registro relacionado (o `'new'` para altas).
       - `timestampCreacion`: Marca temporal ISO de creación inicial.
       - `timestampModificacion`: Marca temporal ISO de última modificación.
       - `versionBorrador`: Número secuencial de versión del borrador local.
       - `estadoGuardado`: `'guardando'`, `'guardado'`, `'error'`.
       - `estadoSincronizacion`: `'local'`, `'sincronizado'`, `'conflicto'`.
       - `campos`: Mapa asociativo de valores `{ [inputId]: valor }`.
     - Evitar colisiones entre formularios diferentes o instancias múltiples.
  3. *Recuperación selectiva y validación contextual:*
     - Al cargar un formulario, buscar y restaurar exclusivamente borradores cuyos metadatos coincidan exactamente con el `authUserId` y el `institucionId` de la sesión activa.
     - Ignorar e impedir la lectura de datos pertenecientes a otros usuarios o contextos.
     - Validación de vigencia: Comprobar que el usuario conserve permisos activos para acceder al registro y evitar restaurar borradores correspondientes a registros que ya fueron confirmados en el servidor, consolidados o eliminados.
     - Presentar diálogo de restauración controlada: Permitir al usuario identificar borradores recuperables (con fecha y hora legible) o descartarlos limpiamente.
  4. *Gestión ante cambio de usuario y cierre de sesión:*
     - Al cerrar sesión (`logoutUser`) o por expiración de token de sesión:
       - **Opción Configurable en Plataforma:** Política de conservación de borradores locales configurable a nivel de sistema o perfil de usuario:
         a) *Modo Estricto / Dispositivo Compartido:* Purga inmediata y segura de todos los borradores locales asociados al `authUserId` que cierra sesión.
         b) *Modo Dispositivo Personal / Privado:* Conservación cifrada de borradores asociados al usuario, manteniéndolos estrictamente aislados y bloqueados para cualquier otra cuenta que inicie sesión en el navegador.
       - Si existen operaciones pendientes no sincronizadas en cola (`sync_queue`), advertir explícitamente al usuario antes del cierre para evitar pérdida de trabajo y ofrecer opción de forzar sincronización.
       - Evitar que una transición de cuenta durante eventos de escritura en segundo plano asigne datos al usuario entrante.
  5. *Protección y cifrado de información sensible:*
     - Prohibición absoluta de almacenar contraseñas, tokens de autenticación (JWT/Bearer), datos bancarios confidenciales o credenciales en borradores locales.
     - Implementar ofuscación/cifrado ligero del lado del cliente (ej. Web Crypto API con clave derivada de sesión) para campos marcados como confidenciales (`data-sensitive="true"`).
     - Entender que el cifrado en cliente no sustituye la autorización y validación del servidor.
     - Suprimir volcado de valores de borradores en registros de consola de depuración (`console.log`).
  6. *Indicador visual de estado de borrador:*
     - Mostrar etiqueta o tooltip discreto en la barra de herramientas o pie de formulario indicando: "Borrador guardado localmente para tu usuario" junto a la marca temporal formateada y estado de persistencia.
- **Criterios de Aceptación:**
  - [ ] Dos cuentas de usuario diferentes que utilicen el mismo equipo/navegador no comparten ni pueden visualizar los borradores del otro.
  - [ ] Dos formularios diferentes del mismo usuario conservan borradores aislados e independientes sin colisiones.
  - [ ] Dos registros diferentes dentro de una misma entidad no mezclan información de recuperación.
  - [ ] Al cambiar de usuario, la interfaz no presenta datos ni campos pre-rellenados de la sesión previa.
  - [ ] Los borradores pendientes legítimos no se eliminan silenciosamente sin confirmación o sin política de conservación documentada.
  - [ ] La manipulación manual de identificadores en el almacenamiento local del navegador (`localStorage`/`IndexedDB`) no permite vulnerar la seguridad ni restaurar datos sin sesión activa coincidente.
  - [ ] La restauración de un borrador no altera de forma automática los registros oficiales en la base de datos hasta que el usuario envíe formalmente el formulario.
  - [ ] Se verifica el comportamiento correcto en escenarios de pestañas múltiples y sesiones concurrentes.
  - [ ] Se mantiene total compatibilidad retroactiva con los formularios que ya invocan `auditAndFixAccessibility`.
- **Estado:** [ ] Pendiente

---
---
### [TASK-068] [F29-Task01] [P0] Sistema Centralizado de Correspondencia de Identificadores y Resolución de Identidades
- **Orden de Ejecución:** 1
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `resolveCrossReferenceIdentifier`)
  - `backend/user-service/Code.gs` (`resolveUserByLegacyId`, `auditAndReconcileIdentityInconsistencies`)
  - Hoja de cálculo maestra: Nueva hoja `CorrespondenciaIdentificadores`
  - Base de datos en IndexedDB / Caché de identidades
- **Subcapacidades Relacionadas:** F29-01, F29-05, F29-09, F29-11.
- **Estado de Partida:** Defectuosa.
- **Dependencias Principales:** Ninguna (Base para las demás tareas).
- **Problema Detectado y Riesgos:**
  La plataforma importa identificadores de manera plana y no conserva una relación persistente entre los identificadores originales de los sistemas anteriores y los identificadores internos actuales. Esto permite que una misma persona o entidad termine registrada varias veces cuando se importa desde fuentes diferentes o se repite una migración. También existe riesgo de colisión cuando dos estudiantes comparten nombre completo, cuando una fuente no contiene RNE o cuando los sistemas anteriores utilizan códigos internos distintos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructura persistente `CorrespondenciaIdentificadores`:*
     - Columnas mínimas obligatorias:
       `[idMapeo, sistemaOrigen, tipoEntidad, idOriginalLegado, idNuevoPlataforma, institucionId, hashRegistroOrigen, fechaMigracion, versionMapeo, estadoCorrespondencia, metodoCoincidencia, nivelConfianza, migradoPor]`
     - Tipo de entidad admitido: estudiante, responsable, empleado, usuario, curso, asignatura, matrícula, cuenta, documento u otra entidad admitida.
     - Restricción única compuesta: `(sistemaOrigen, tipoEntidad, idOriginalLegado, institucionId)`.
  2. *Resolución bidireccional y referencias múltiples:*
     - Permitir que un mismo registro interno tenga varias referencias externas cuando proceda (ej. un alumno con código interno de secretaría `ALU-2018-045` y RNE de SACE `0801200512345`), sin crear registros duplicados.
     - Funciones: `resolveInternalIdFromLegacy` y `resolveLegacyIdFromInternal`.
     - Permitir búsquedas por identificador original, identificador actual, sistema de origen y entidad.
  3. *Motor de detección de coincidencias y homologación:*
     - Reconocer coincidencias exactas mediante identificadores confiables (RNE, identidad nacional o códigos únicos de origen).
     - Incorporar mecanismo de detección de posibles coincidencias cuando no existan identificadores confiables (nombres normalizados, fecha de nacimiento, responsables, historial de matrícula).
     - Clasificación rigurosa de coincidencias:
       a) Coincidencia confirmada.
       b) Coincidencia probable pendiente de revisión.
       c) Coincidencia insuficiente.
       d) Posible duplicado.
  4. *Políticas de homónimos y revisión humana obligatoria:*
     - Prohibición estricta: No fusionar automáticamente personas únicamente por compartir nombre, apellido u otros datos no exclusivos. Dos estudiantes homónimos con RNE o fecha de nacimiento diferentes permanecen como personas independientes.
     - Interfaz accesible para Secretaría o Administrador autorizado para revisar, confirmar, descartar o vincular coincidencias ambiguas.
     - Conservar el historial completo de decisiones de vinculación y las identidades originales.
  5. *Idempotencia en reimportaciones:*
     - Al reimportar, reconocer correspondencias existentes y actualizar o completar el registro relacionado sin duplicarlo.
- **Criterios de Aceptación:**
  - [ ] Una reimportación del mismo archivo o registro no genera duplicados.
  - [ ] Un registro institucional puede conservar múltiples identificadores de origen vinculados.
  - [ ] Dos estudiantes homónimos con RNE diferentes permanecen como personas independientes.
  - [ ] Los registros sin identificador confiable pueden someterse a revisión de coincidencias.
  - [ ] Las coincidencias ambiguas no se fusionan automáticamente.
  - [ ] Las decisiones de vinculación pueden consultarse y auditarse en bitácora.
  - [ ] Las relaciones académicas, familiares y administrativas permanecen asociadas al identificador interno correcto.
  - [ ] Se demuestra la resolución de identidades provenientes de, al menos, dos fuentes diferentes.
- **Estado:** [ ] Pendiente

---
---
### [TASK-069] [F29-Task02] [P0] Motor de Validación Integral y Control de Calidad de Datos
- **Orden de Ejecución:** 2
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `validateStagedImportBatch`)
  - `backend/academic-service/Code.gs`
  - Hoja: `AuditoriaMigracionesDetalle`
  - `js/teacher.js`, `js/accounting.js` (UI de previsualización de errores)
- **Subcapacidades Relacionadas:** F29-02, F29-04, F29-11.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Principales:** [F29-Task01].
- **Problema Detectado y Riesgos:**
  La validación actual comprueba principalmente la presencia de identificadores y algunos requisitos estructurales básicos. No detecta de manera suficiente duplicados existentes en base institucional, inconsistencias entre entidades, valores fuera de rango (ej. notas > 100), relaciones inválidas ni incompatibilidades con las reglas académicas y administrativas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  Implementar tres niveles complementarios de validación antes de persistir cualquier registro:
  1. *Nivel A: Validación Estructural:*
     - Formato esperado (CSV, XLSX, JSON). Columnas obligatorias presentes, encabezados duplicados, nombres ambiguos.
     - Identificar filas vacías, registros incompletos, columnas inesperadas, tipos de datos, longitudes, rangos y caracteres ilegibles/codificación UTF-8.
     - Fechas imposibles, números mal formados y valores monetarios inválidos en Lempiras.
  2. *Nivel B: Validación de Identidad:*
     - Identificadores repetidos dentro del archivo. Comparación contra registros existentes en base institucional.
     - Consulta a `CorrespondenciaIdentificadores` para reconocer registros ya migrados. Detección de homónimos y conflictos entre fuentes.
     - Evitar sobreescrituras silenciosas de datos institucionales válidos.
  3. *Nivel C: Validación Relacional y de Reglas de Negocio:*
     - Matrículas asociadas a estudiantes existentes; compatibilidad de grado, curso, sección, modalidad y ciclo académico.
     - Asignaturas correspondientes al nivel y grado; calificaciones respetando la escala y reglas del período de origen.
     - Pagos asociados a estudiantes, responsables o cargos existentes; documentos vinculados a expediente real.
     - Relaciones de empleados, cargos, departamentos y nómina; consistencia de fechas (matrícula, traslado, retiro, promoción).
     - Detección de relaciones circulares, huérfanas o contradictorias.
  4. *Clasificación y exportación de incidencias:*
     - Clasificar incidencias por severidad: `ERROR_BLOQUEANTE`, `ADVERTENCIA_CORREGIBLE`, `DIFERENCIA_ACEPTABLE`.
     - Mostrar registro, campo, valor recibido y regla incumplida; sugerir correcciones seguras.
     - Exportar el detalle completo de incidencias para corrección externa y posterior reimportación.
- **Criterios de Aceptación:**
  - [ ] Detecta identificadores duplicados dentro del archivo y contra la base institucional.
  - [ ] Detecta calificaciones fuera de la escala correspondiente (0-100 o escala de origen).
  - [ ] Detecta asignaturas incompatibles con el grado o ciclo.
  - [ ] Detecta matrículas, pagos y documentos con referencias inexistentes.
  - [ ] Diferencia errores bloqueantes de advertencias.
  - [ ] Permite consultar y exportar el detalle completo de incidencias en CSV/Excel.
  - [ ] Una fila inválida no se incorpora silenciosamente a los registros definitivos.
  - [ ] Las reglas pueden aplicarse a distintas fuentes sin duplicar código.
- **Estado:** [ ] Pendiente

---
---
### [TASK-070] [F29-Task04] [P0] Área de Preparación de Datos (Staging) y Aislamiento de Importaciones
- **Orden de Ejecución:** 4
