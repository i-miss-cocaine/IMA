- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-01), Matriz CAR-F34-01 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existe una bandeja departamental mediante `getDepartmentalWorkInbox`, pero no una vista personal unificada que consolide todos los documentos asignados nominalmente a un usuario independientemente del departamento de procedencia. Tampoco existen indicadores para detectar solicitudes próximas a vencer o atrasadas respecto a los tiempos máximos de respuesta (SLA), generando cuellos de botella no detectados.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Bandeja personal unificada:*
     - Implementar `getUserWorkInbox(payload)` que reúna todas las tareas y solicitudes asignadas directamente a la persona (`userId`), segregando:
       * Tareas asignadas nominalmente al usuario como responsable principal.
       * Solicitudes asignadas al departamento (pendientes de toma de responsabilidad).
       * Trámites en los que participa como revisor colegiado.
       * Documentos donde solo debe registrar toma de conocimiento.
       * Historial de solicitudes que ya atendió.
  2. *Motor de cálculo de SLA y tiempos de atención:*
     - Auto-crear la hoja `ConfiguracionSLA` (`TipoTramite`, `Departamento`, `Prioridad`, `PlazoMaximoHoras`, `HorasAlertaVencimiento`).
     - Calcular en tiempo real: tiempo transcurrido desde la recepción, tiempo desde la última asignación, tiempo restante antes de vencer el SLA y tiempo de retraso.
     - Categorizar visualmente: `En Plazo`, `Próximo a Vencer` (alerta ámbar), `Vencido` (alerta roja), `Suspendido por Causa Justificada` y `Resuelto`.
     - Permitir suspender justificadamente el cómputo de SLA cuando el trámite esté en espera de información externa requerida al solicitante.
     - Indicadores agregados para Dirección que identifiquen acumulación de solicitudes por departamento o funcionario.
  3. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `CONSIDERAR_DIAS_HABILES_EN_SLA`: Valores `DIAS_HABILES_EXCLUIR_FINES_Y_FERIADOS` vs. `DIAS_CALENDARIO_CORRIDOS`.
- **Criterios de Aceptación:**
  - [ ] Un funcionario consulta en su bandeja personal todos los documentos asignados a su persona provenientes de distintos departamentos.
  - [ ] Los documentos departamentales no asignados nominalmente se distinguen claramente de las tareas personales.
  - [ ] El tiempo restante de atención se calcula con exactitud según la prioridad y el SLA configurado.
  - [ ] Las solicitudes vencidas se identifican con alerta visual destacada y notifican al supervisor si aplica escalamiento.
  - [ ] Suspender una solicitud por requerimiento de subsanación detiene correctamente el cómputo del SLA.
  - [ ] La Dirección puede consultar métricas consolidadas de tiempos de respuesta por departamento.
- **Dependencias:** F34-Task05 (asignaciones estructuradas), sistema de notificaciones y permisos.

- **Ampliación C1.57 / T-UX-16 (2026-11-06):**
  - **AUD-NG-204 (CRÍTICO/P0):** getDepartmentalWorkInbox (backend/user-service/Code.gs:3916-3939) recibe departamento/authRole del payload; si departamento normalizado es direccion o administrador incluye todas las filas. RBAC acredita permiso de acción, pero no restringe registros a la unidad efectiva del usuario.
  - getUserWorkInbox, declarado como componente de esta tarea, no existe en la versión inspeccionada de backend/user-service/Code.gs. TASK-221 debe consolidar tareas y aprobaciones; TASK-318 debe aportar asignaciones personales, solicitudes departamentales pendientes de toma, historial y métricas SLA.
  - **Criterios adicionales:** cambiar el departamento del payload no amplía resultados; identidad/departamento se derivan de sesión y asignación vigente; las tareas personales y departamentales se distinguen; la bandeja unificada consume solo fuentes autorizadas.

- **Estado:** [ ] Pendiente

---
---
### [TASK-319] [F35-Task10] [P1] Perfiles de mapeo reutilizables y configuraciones por origen de datos
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 10 (Eficiencia en cargas recurrentes de fuentes estándar)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`saveImportMappingProfile`, `getImportMappingProfiles`, `deleteImportMappingProfile`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `PerfilesMapeoImportacion`
- **Subcapacidades Relacionadas:** F35-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-14) y Matriz CAR-F35-14.
- **Problema Detectado y Riesgos:**
  No existe un mecanismo para guardar correspondencias y configuraciones. Los usuarios deben configurar repetitivamente las mismas columnas cada vez que reciben archivos periódicos de un banco, proveedor, departamento o fuente oficial (ej. SACE), aumentando la carga operativa y los errores por fatiga.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura persistente de perfiles de mapeo:*
     - Auto-crear la hoja `PerfilesMapeoImportacion` (`PerfilId`, `NombrePerfil`, `EntidadDestino`, `Modulo`, `MapeoColumnasJSON`, `ConfiguracionRegionalJSON`, `ReglasTransformacionJSON`, `Delimitador`, `Codificacion`, `CreadoPor`, `AmbitoUso`, `FechaModificacion`).
     - Permitir almacenar: nombre descriptivo, entidad, correspondencias confirmadas, tipos de datos, configuración regional, delimitador y reglas de duplicados.
  2. *Reutilización automática y detección de variaciones:*
     - Reconocer un perfil por la combinación de entidad, encabezados y estructura del archivo.
     - Aplicar automáticamente las correspondencias guardadas cuando el archivo entrante sea compatible.
     - Detectar cambios en columnas y solicitar confirmación únicamente para los campos modificados, sin invalidar todo el perfil.
     - Permitir perfiles personales y perfiles compartidos institucionalmente con control de permisos.
- **Criterios de Aceptación:**
  - [ ] Un usuario puede guardar un perfil de correspondencias confirmado.
  - [ ] Un archivo recurrente con estructura compatible recupera sus correspondencias automáticamente.
  - [ ] Los cambios en encabezados no provocan asignaciones erróneas y solicitan confirmación puntual.
  - [ ] Los permisos regulan quién puede crear, editar o eliminar perfiles compartidos.
- **Dependencias:** F35-Task02, F35-Task03.
- **Estado:** [ ] Pendiente

---
---
### [TASK-320] [F35-Task11] [P1] Procesamiento por bloques, control de volumen y recuperación de ejecuciones
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 11 (Escalabilidad y resiliencia ante cuotas de infraestructura GAS)
- **Componentes Afectados:**
  - `js/teacher.js`, `backend/accounting-service/Code.gs` (`processImportChunk`, `importDataWithColumnMapping`)
  - `AuditoriaMigraciones`
- **Subcapacidades Relacionadas:** F35-18, F35-19.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-18) y Matriz CAR-F35-18.
- **Problema Detectado y Riesgos:**
  El importador envía todo el contenido en una única solicitud JSON masiva. Archivos de más de 500 filas pueden agotar memoria o exceder el tiempo máximo de ejecución de Google Apps Script (360 segundos), provocando interrupciones abruptas y dejando lotes en estados inconsistentes.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Segmentación en bloques secuenciales (Chunking):*
     - Implementar procesamiento por bloques para archivos de gran volumen.
     - Utilizar inicialmente bloques de hasta 200 filas como referencia de diseño, ajustables según rendimiento del entorno.
     - Mantener un identificador de ejecución compartido por todos los bloques, registrando total de bloques, número de bloque actual y estado.
  2. *Idempotencia de bloque y reanudación controlada:*
     - Aplicar claves de idempotencia a nivel de bloque para evitar reprocesar lotes ya confirmados.
     - Permitir reanudar una ejecución interrumpida desde el último bloque consistente sin reiniciar desde cero.
     - Proporcionar barra de progreso visual fluida con porcentaje y tiempo estimado.
     - Definir limpieza automática de procesos abandonados y archivos temporales.
- **Criterios de Aceptación:**
  - [ ] Un archivo de más de 500 filas se procesa en bloques secuenciales sin exceder los límites de tiempo de GAS.
  - [ ] Una interrupción no duplica los registros de bloques completados previamente.
  - [ ] La ejecución puede reanudarse desde el último bloque confirmado.
  - [ ] El historial refleja con exactitud el estado y resultado de cada bloque.
- **Dependencias:** F35-Task07.
- **Estado:** [ ] Pendiente

---
---
### [TASK-321] [F35-Task12] [P1] Conservación del archivo original y evidencia documental de importaciones
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 12 (Auditoría forense y custodia documental en Drive)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`backupImportSourceFile`, `getImportSourceFile`)
  - Google Drive institucional (`Drive/Auditoria/Importaciones/`)
  - Hoja de Cálculo: `AuditoriaMigraciones`
- **Subcapacidades Relacionadas:** F35-19.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-19) y Matriz CAR-F35-19.
- **Problema Detectado y Riesgos:**
  No se conserva el archivo binario original en Google Drive. Ante auditorías contables, reclamos de padres o discrepancias de matrícula, la plataforma no puede comprobar cuál fue el contenido original suministrado, impidiendo deslindar responsabilidades.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Custodia segura en Google Drive y hash SHA-256:*
     - Almacenar una copia del archivo original recibido en una carpeta protegida y privada de Google Drive vinculada a la importación.
     - Registrar: nombre original, tipo MIME, tamaño en bytes, fecha/hora ISO, usuario responsable, ID del archivo en Drive y hash criptográfico SHA-256 del binario original.
     - Calcular el hash antes de cualquier transformación o normalización.
     - Prohibir terminantemente el acceso público al archivo almacenado; restringir su consulta y descarga exclusivamente a usuarios con rol auditor o administrador.
  2. *Políticas de retención y verificación:*
     - Permitir descargar el archivo original desde el historial y comprobar que coincide con el hash SHA-256 registrado.
     - Establecer políticas de retención y registrar formalmente cualquier eliminación autorizada.
- **Criterios de Aceptación:**
  - [ ] Cada importación ejecutada conserva el binario original en Google Drive vinculado a su `ejecucionId`.
  - [ ] El hash SHA-256 permite comprobar la integridad inalterada del archivo original.
  - [ ] Un usuario sin permisos no puede acceder al archivo respaldado.
  - [ ] La copia original se conserva de forma totalmente independiente de los datos normalizados.
- **Dependencias:** F35-Task07.
- **Estado:** [ ] Pendiente

---
---
### [TASK-322] [F35-Task13] [P1] Catálogo dinámico de entidades importables y reglas específicas por módulo
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 13 (Extensibilidad modular sin duplicación de código)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`registerImportableEntity`, `getImportableEntitiesCatalog`)
  - `#excel-target-module` en `teacher-dashboard.html`
  - Hoja de Cálculo: `CatalogoEntidadesImportables`
- **Subcapacidades Relacionadas:** F35-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-20) y Matriz CAR-F35-20.
- **Problema Detectado y Riesgos:**
  El selector de módulos contempla opciones estáticas (Docentes, Secretaría, Contabilidad), pero el backend carece de esquemas dinámicos para definir nuevas entidades importables. Incorporar una nueva entidad requiere programar funciones desde cero, arriesgando duplicación de lógica y brechas de seguridad.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Catálogo centralizado de entidades importables:*
     - Establecer una arquitectura basada en catálogo donde cada entidad importable define:
       * Nombre descriptivo y módulo propietario.
       * Entidad de destino y tabla/hoja receptora.
       * Campos disponibles, obligatorios y tipos de datos.
       * Reglas de validación, identificadores y relaciones obligatorias.
       * Operaciones permitidas (Crear, Actualizar, Omitir).
       * Permisos requeridos según `ROLE_PERMISSIONS`.
       * Condiciones y reglas de reversión segura.
  2. *Reutilización transversal del motor de importación:*
     - Permitir incorporar nuevas entidades (ej. biblioteca, inventario, transporte, notas de aula) aprovechando el mismo flujo de carga, correspondencia, simulación, ejecución e historial, especificando únicamente el esquema de la entidad.
     - Respetar los permisos y validaciones del módulo propietario como autoridad sobre las operaciones.
     - Evitar escrituras en hojas que no estén habilitadas explícitamente en el catálogo.
- **Criterios de Aceptación:**
  - [ ] La interfaz muestra dinámicamente las entidades importables según los permisos del usuario activo.
  - [ ] Cada entidad aplica sus propios campos y validaciones particulares de forma aislada.
  - [ ] Incorporar un nuevo tipo de importación no exige duplicar el asistente ni el motor de procesamiento.
  - [ ] No es posible escribir en entidades no autorizadas mediante manipulación de parámetros.
- **Dependencias:** F35-Task04, F35-Task05.
- **Estado:** [ ] Pendiente

---
---
### [TASK-323] [F35-Task14] [P1] Asistente guiado de importación y mejora integral de la experiencia de usuario
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 14 (Experiencia interactiva guiada y diseño responsivo móvil)
- **Componentes Afectados:**
  - `#modal-excel-importer` en `teacher-dashboard.html`
  - `js/teacher.js`
- **Subcapacidades Relacionadas:** F35-17.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-17), Matriz CAR-F35-17 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El modal actual es estático, presenta resúmenes crudos de texto y carece de un flujo guiado. Los usuarios no tienen claridad sobre en qué etapa se encuentran, cómo corregir errores o qué impacto real tendrán las operaciones en la base de datos, además de sufrir desbordamiento visual en dispositivos móviles.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Asistente estructurado en 4 etapas:*
     - Reestructurar el modal `#modal-excel-importer` en un asistente interactivo con barra de avance:
       * *Etapa 1. Archivo y Origen:* Selección de archivo, selector de hoja XLSX, delimitador/codificación CSV, delimitación de encabezados desplazados y muestra previa de filas.
       * *Etapa 2. Correspondencias:* Tabla visual de mapeo interactivo con sugerencias semánticas, ejemplos de celdas, nivel de confianza, exclusión de columnas y alerta de obligatorios pendientes.
       * *Etapa 3. Validación y Simulación:* Matriz de efectos cuantificados (Crear, Actualizar, Omitir, Errores), filtros por categoría, comparador de valores anteriores vs nuevos y opciones de corrección.
       * *Etapa 4. Ejecución y Resultados:* Confirmación explícita con resumen final, barra de progreso en tiempo real, estadísticas finales y descarga inmediata de informe de errores CSV.
  2. *Navegación contextual y diseño adaptable:*
     - Permitir regresar a etapas anteriores conservando íntegras las configuraciones y mapeos ya definidos.
     - Indicador visual claro del estado: Validando, Simulando, Importando o Procesando Resultados.
     - Adaptar tablas y controles a dispositivos móviles y pantallas menores a 768px sustituyendo filas anchas por tarjetas responsivas táctiles.
     - Prohibir que los botones de confirmación se habiliten si existen errores bloqueantes sin resolver.
