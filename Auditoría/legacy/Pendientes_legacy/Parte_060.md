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
- **Criterios de Aceptación:**
  - [ ] El usuario completa el flujo guiado de principio a fin sin requerir conocimientos técnicos de base de datos.
  - [ ] No es posible saltar etapas obligatorias sin cumplir sus condiciones de validación.
  - [ ] Regresar a una etapa anterior no borra las correspondencias ni configuraciones confirmadas.
  - [ ] Los errores identifican con claridad la fila y columna con instrucciones precisas de solución.
  - [ ] La interfaz funciona de forma fluida y accesible tanto en ordenadores de escritorio como en teléfonos móviles.
- **Dependencias:** Integración completa de las etapas anteriores (F35-Task01 a F35-Task13).
- **Estado:** [ ] Pendiente

---

## FASE 35 (PARTE B): REGISTRO CENTRAL DE IDENTIFICADORES Y REGLAS DE NUMERACIÓN

---
---
### [TASK-324] [F35-ID-Task06] [P1] Motor de reconstrucción, auditoría y corrección de secuencias
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Recuperación ante desastres y auditoría de integridad)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`recalculateSequenceCounters`, `auditSequenceIntegrity`)
  - Hoja de Cálculo: `SecuenciasIDs`, `AuditoriaSecuencias`
- **Subcapacidades Relacionadas:** F35-ID-11, F35-ID-15, F35-ID-17.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_REGISTRO_CENTRAL_IDENTIFICADORES_NUMERACION.md` / Sección E, G y Matriz CAR-ID-17.
- **Problema Detectado y Riesgos:**
  Al restaurar un respaldo antiguo de la hoja de cálculo o tras limpiezas de datos, el contador en `SecuenciasIDs` puede quedar por debajo del mayor identificador realmente emitido. El sistema comenzaría a generar números ya utilizados, provocando colisiones masivas en nuevas altas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Auditoría activa y detección de inconsistencias:*
     - Implementar `auditSequenceIntegrity(payload)` que compare el `UltimoNumero` registrado en `SecuenciasIDs` contra el máximo valor numérico real extraído de las tablas de datos (`Estudiantes`, `MatriculasEstudiantes`, etc.).
     - Alertar de inmediato si el contador almacenado es inferior al mayor emitido (`CONTADOR_DESFASADO_RIESGO_COLISION`).
  2. *Reconstrucción automática segura:*
     - Implementar `recalculateSequenceCounters(payload)` accesible únicamente para Administrador/Director que ajuste `UltimoNumero = max(numerosRealesEmitidos)`, garantizando que la siguiente emisión sea estrictamente superior a todos los códigos existentes.
     - Prohibir terminantemente que la reconstrucción cree registros intermedios o altere registros existentes.
- **Criterios de Aceptación:**
  - [ ] Si se detecta un contador inferior al mayor ID de la base, el sistema emite una alerta bloqueante.
  - [ ] La función de reconstrucción sitúa el contador por encima de todos los identificadores válidos existentes.
  - [ ] La operación de recálculo queda registrada en bitácora con usuario, fecha y valores anterior/nuevo.
- **Dependencias:** F35-ID-Task01, F35-ID-Task02.
- **Estado:** [ ] Pendiente

---
---
### [TASK-325] [F35-ID-Task07] [P1] Consola administrativa de gestión de series, versionado y control de permisos
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 7 (Gobernanza administrativa y control de acceso)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getSequenceDefinitions`, `updateSequenceDefinition`)
  - `teacher-dashboard.html`, `dashboard-direccion.html`, `js/config.js`
  - Hoja de Cálculo: `DefinicionesNumeracion`, `AuditoriaSecuencias`
- **Subcapacidades Relacionadas:** F35-ID-11, F35-ID-13, F35-ID-14, F35-ID-18.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_REGISTRO_CENTRAL_IDENTIFICADORES_NUMERACION.md` / Sección E, G y Matriz CAR-ID-13, CAR-ID-15, CAR-ID-18.
- **Problema Detectado y Riesgos:**
  La administración de secuencias se realiza mediante edición directa de celdas en Google Sheets por parte de técnicos. No existe una interfaz con permisos segregados donde Dirección o Secretaría puedan consultar el último número emitido, ver el estado de las series o solicitar un cambio de prefijo con aprobación auditada.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Consola de supervisión y control de series:*
     - Proveer interfaz en el panel de Dirección y Configuración para visualizar:
       * Tipo de entidad y ámbito institucional.
       * Formato oficial activo y patrón generado.
       * Último número emitido y siguiente código previsto.
       * Total de registros que utilizan la definición.
       * Historial de cambios con usuario, fecha y justificación.
  2. *Segregación de permisos y versionado:*
     - Exigir roles `Director` o `Administrador` para modificar o crear definiciones de numeración.
     - Prohibir eliminar definiciones que ya cuenten con registros asociados; permitir únicamente marcar como `Inactiva` o `Sustituida`.
     - Exigir confirmación reforzada (con ingreso de contraseña o token) si se intenta adelantar o modificar manualmente un contador.
- **Criterios de Aceptación:**
  - [ ] Solo usuarios autorizados pueden consultar y administrar la configuración de numeración.
  - [ ] Los usuarios ordinarios no tienen acceso a modificar contadores ni formatos.
  - [ ] Todo cambio en una definición queda asentado en bitácora con trazabilidad completa.
  - [ ] No es posible eliminar una serie que tenga identificadores emitidos en uso.
- **Dependencias:** F35-ID-Task02, F35-ID-Task06.
- **Estado:** [ ] Pendiente

---

## FASE 37: AISLAMIENTO DE DATOS Y ASIGNACIÓN POR DEPARTAMENTO

---
---
### [TASK-326] [F37-Task06] [P1] Diagnóstico de coherencia departamental y detección de registros desalineados
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Supervisión proactiva e integridad interdepartamental)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`diagnoseCrossDepartmentalCoherence`)
  - `backend/developer-service/Code.gs`
  - Hoja de Cálculo: `AuditoriaCoherenciaDepartamental`
- **Subcapacidades Relacionadas:** F37-11, F37-12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-12), Matriz CAR-F37-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe una herramienta que permita detectar sistemáticamente registros guardados en destinos incorrectos, relaciones huérfanas o inconsistencias entre el departamento propietario de una entidad y su ubicación real. La detección depende de hallazgos manuales fortuitos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Motor automatizado de diagnóstico de coherencia:*
     - Implementar `diagnoseCrossDepartmentalCoherence(payload)` que compare las asignaciones declaradas con la ubicación real de los registros:
       * Registros ubicados en un departamento o módulo diferente al propietario.
       * Registros almacenados en destinos no registrados o inactivos.
       * Entidades duplicadas entre fuentes supuestamente independientes.
       * Registros sin identificadores institucionales válidos.
