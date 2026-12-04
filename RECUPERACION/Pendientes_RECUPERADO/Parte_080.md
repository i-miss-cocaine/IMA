  Al radicar un trámite en ventanilla física, el solicitante requiere un comprobante institucional descargable o imprimible que certifique la entrega de documentos, la fecha y el funcionario receptor, permitiendo seguimiento mediante código QR.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Generación automática de constancia de radicación en PDF:*
     - Emitir comprobante al registrar una recepción física con: membrete institucional, identificador de radicación, número de solicitud, titular, persona que entrega, fecha/hora, funcionario receptor, relación de documentos entregados y observaciones.
     - Soporte para recepciones parciales: señalar claramente qué documentos se recibieron y cuáles quedan pendientes.
     - Generación de constancias complementarias vinculadas a la radicación inicial.
  2. *Código QR de seguimiento en línea:*
     - Incrustar código QR que conduzca a la página oficial de verificación de estado del trámite sin exponer datos sensibles no autenticados.
     - Permitir reimprimir la constancia manteniendo el identificador y fecha de emisión original.
- **Criterios de Aceptación:**
  - [ ] Al radicar documentos en ventanilla se emite de inmediato la constancia PDF con código QR.
  - [ ] El código QR permite a la familia consultar el estado del trámite escaneándolo con su teléfono.
  - [ ] Las recepciones parciales identifican con total claridad los documentos pendientes de entrega.
  - [ ] La constancia queda indexada en el expediente institucional del estudiante.
- **Estado:** [ ] Pendiente

---
---
### [TASK-452] [F33-Task08] [P2] Paquetes de Trámites Agrupados y Solicitudes Recurrentes Anuales
- **Orden de Ejecución:** 10
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`createBundleFormRequest`, `getBundleRequestProgress`)
  - `js/student.js`
  - Hoja: `PaquetesTramites`
- **Subcapacidades Relacionadas:** F33-01, F33-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-01) y Plan de Implementación F33-Task08.
- **Problema Detectado y Riesgos:**
  En temporadas de matrícula o inicio de año escolar, los padres deben buscar y llenar múltiples trámites independientes (matrícula, ficha médica, transporte, salidas autorizadas), generando fatiga de captura y solicitudes incompletas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Paquetes de trámites encadenados (Bundles):*
     - Agrupar varios formularios relacionados bajo un solo proceso guiado con barra de progreso consolidada.
     - Reutilización de datos compartidos: los datos generales ingresados en el primer formulario se propagan automáticamente a los demás del paquete sin duplicar captura.
     - Mantener expedientes individuales e independientes para cada formulario del paquete, respetando sus propios flujos de revisión.
  2. *Solicitudes recurrentes y campañas anuales:*
     - Generar paquetes de actualización periódica anual con precarga de datos del año anterior para confirmación o modificación de variaciones.
     - Asignar paquetes masivamente a grupos de estudiantes por grado o sección con monitoreo directivo de avance global.
- **Criterios de Aceptación:**
  - [ ] Las familias pueden completar un paquete de trámites agrupados en un solo recorrido fluido.
  - [ ] Los datos generales se comparten entre los formularios del paquete evitando capturas redundantes.
  - [ ] Cada trámite conserva su propio expediente y trazabilidad de aprobación individual.
  - [ ] La institución puede supervisar el porcentaje de avance global de la campaña por grado o sección.
- **Estado:** [ ] Pendiente

---

## FASE 34: BANDEJAS DE ENTRADA Y SALIDA, REVISIÓN Y FIRMAS

---
---
### [TASK-453] [F34-Task10] [P2] Filtros multicriterio, búsqueda avanzada, paginación y ordenamiento reactivo
- **Prioridad:** P2 (Media / Mejora)
- **Orden de Ejecución:** 10 (Usabilidad y escalabilidad de consultas documentales)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getAdministrativeRequestsAdvancedFilter`, `getDepartmentalWorkInbox`)
  - `js/student.js`, `js/accounting.js`
- **Subcapacidades Relacionadas:** F34-03, F34-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-03), Matriz CAR-F34-09 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las consultas actuales poseen filtros básicos en memoria del cliente por usuario o estudiante. A medida que el volumen histórico de solicitudes crece (cientos o miles por año), transferir todos los registros al navegador causa lentitud, desbordamiento de memoria y carece de búsquedas por rangos de fechas, estado, departamento y prioridad combinadas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Motor de filtrado multicriterio en servidor:*
     - Incorporar filtros combinables en backend: por estudiante, empleado, departamento, remitente, destinatario, responsable asignado, tipo de trámite, rango de fechas, estado, prioridad y texto libre en asunto/descripción.
     - Permitir ordenamiento reactivo por: fecha de recepción, antigüedad, fecha de vencimiento SLA, prioridad y estado.
  2. *Paginación eficiente y estados visuales:*
     - Implementar paginación en servidor (`limite`, `offset`) para consultar grandes volúmenes sin sobrecargar el cliente.
     - Mantener los criterios de búsqueda al navegar entre páginas.
     - Botón de limpieza rápida de filtros y recuperación de la vista por defecto.
     - Estados visuales claros: cargando, sin coincidencias encontradas y error de consulta.
     - Garantizar que los filtros respeten las restricciones de autorización sin exponer datos de otros departamentos.
- **Criterios de Aceptación:**
  - [ ] Filtrar por estudiante y rango de fechas y comprobar que los resultados coinciden con exactitud.
  - [ ] Combinar simultáneamente estado, departamento y prioridad en una sola consulta.
  - [ ] Ordenar por antigüedad y verificar que los resultados respetan el orden seleccionado.
  - [ ] Navegar entre páginas y comprobar que los filtros se mantienen inalterados.
  - [ ] Limpiar los filtros y comprobar el restablecimiento de los resultados iniciales.
  - [ ] Comprobar que grandes volúmenes de datos se paginan eficientemente sin degradar el rendimiento del navegador.
- **Dependencias:** F34-Task08, servicios de consulta de bandejas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-454] [F34-Task11] [P2] Interfaz responsiva y experiencia móvil para bandejas documentales
- **Prioridad:** P2 (Media / Mejora)
- **Orden de Ejecución:** 11 (Accesibilidad táctil y movilidad en teléfonos)
- **Componentes Afectados:**
  - `js/student.js`, `js/teacher.js`, `js/accounting.js`
  - `student-dashboard.html`, `teacher-dashboard.html`, `dashboard-recursos-humanos.html`
- **Subcapacidades Relacionadas:** F34-01, F34-03, F34-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección E, Matriz CAR-F34-10 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las tablas de solicitudes institucionales presentan numerosas columnas que provocan desbordamiento horizontal en pantallas de teléfonos móviles. Padres, docentes y directivos que acceden desde smartphones encuentran dificultades para leer observaciones completas o presionar botones de acción táctiles, desincentivando la resolución ágil de trámites.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Diseño responsivo basado en tarjetas táctiles:*
     - Adaptar las bandejas personales, departamentales y de salida: sustituir tablas extensas por tarjetas responsivas compactas en pantallas menores a 768px.
     - Cada tarjeta móvil debe sintetizar: identificador, estudiante o empleado, tipo de documento, estado con insignia de color, prioridad, fecha y responsable actual.
     - Botones de acción táctiles con dimensiones accesibles (mínimo 44x44px): Abrir, Revisar, Observar, Aprobar, Firmar e Historial.
  2. *Visor móvil de adjuntos y accesibilidad visual:*
     - Adaptar el visor de imágenes y documentos PDF para visualización fluida y zoom en pantallas pequeñas.
     - Identificar prioridades y estados mediante combinaciones de íconos, texto y color para asegurar accesibilidad a usuarios con daltonismo.
     - Preservar íntegra la funcionalidad completa en escritorios de pantalla ancha.
- **Criterios de Aceptación:**
  - [ ] Acceder a las bandejas desde teléfonos móviles y comprobar que no existe desbordamiento horizontal.
  - [ ] Visualizar los trámites en tarjetas responsivas con información clara y legible.
  - [ ] Abrir documentos adjuntos y verificar su correcta visualización en pantallas táctiles.
  - [ ] Ejecutar aprobaciones, observaciones y firmas directamente desde dispositivos móviles.
  - [ ] Los filtros y controles permanecen plenamente accesibles y operables de forma táctil.
- **Dependencias:** F34-Task10, componentes visuales de bandejas.
- **Estado:** [ ] Pendiente

---

## FASE 35: IMPORTADOR INTELIGENTE DE EXCEL, CSV Y HOJAS DE CÁLCULO

---
---
### [TASK-455] [F38-Task11] [P2] Herramienta de diagnóstico y control de calidad del catálogo de ayudas
- **Prioridad:** P2 (Media / Mejora)
- **Orden de Ejecución:** 11 (Mantenimiento, integridad y calidad del catálogo de metadatos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`diagnoseUIMetadataQuality`)
  - `dashboard-direccion.html`, `js/config.js`
  - Hoja de Cálculo: `AuditoriaCalidadMetadatos`
- **Subcapacidades Relacionadas:** F38-05, F38-06, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección 8 (Mejoras Adicionales 8.3, 8.5) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  A medida que la plataforma incorpora nuevos módulos y formularios, pueden acumularse campos sin metadatos, claves duplicadas, descripciones obsoletas o contradicciones entre los textos de ayuda y las validaciones reales del backend.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Motor automatizado de diagnóstico de metadatos:*
     - Implementar `diagnoseUIMetadataQuality(payload)` en backend que analice `MetadatosInterfaz`:
       * Campos y controles relevantes sin metadatos asignados.
       * Claves duplicadas o referencias a elementos inexistentes en la interfaz.
       * Descripciones vacías, ejemplos que no cumplen las restricciones declaradas o textos técnicos incomprensibles.
       * Metadatos huérfanos que ya no son consumidos por ningún formulario activo.
  2. *Vista previa y control administrativo:*
     - Permitir a los administradores filtrar por módulo y previsualizar cómo se renderizan los tooltips y textos de ayuda antes de publicarlos oficialmente.
- **Criterios de Aceptación:**
  - [ ] El diagnóstico detecta claves duplicadas, inexistentes o incompletas en el catálogo.
  - [ ] Permite previsualizar el renderizado visual de los metadatos sin alterar registros de negocio.
  - [ ] La herramienta genera un reporte consolidado con indicadores de cobertura de ayuda por módulo.
- **Dependencias:** F38-Task02, F38-Task03.
- **Estado:** [ ] Pendiente

---

## FASE 39: DIGITALIZACIÓN ASISTIDA Y TRANSICIÓN DESDE ARCHIVOS TRADICIONALES

---
---
### [TASK-456] [F39-Task18] [P2] Implementación de políticas institucionales de conservación y disposición documental
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 18 (Gobernanza de archivo, retención y disposición final)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`applyDocumentRetentionPolicies`, `archiveExpiredDocuments`)
  - `backend/accounting-service/Code.gs`
  - Hoja de Cálculo: `PoliticasRetencionDocumental`, `InventarioDocumentalLegado`
- **Subcapacidades Relacionadas:** 3.10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección 4 (4.4), Matriz CAR-F39-10 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los documentos se acumulan indefinidamente en Drive sin políticas de retención, archivo pasivo o disposición final, dificultando búsquedas históricas y arriesgando incumplimientos de plazos legales de conservación de expedientes escolares.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Políticas de retención y ciclo de vida documental:*
     - Auto-crear la hoja `PoliticasRetencionDocumental` (`PoliticaId`, `Departamento`, `TipoDocumental`, `Categoria`, `PlazoConservacionAnos`, `RequiereOriginalPermanente`, `NivelConfidencialidad`, `ProcedimientoDisposicion`).
     - Estados del ciclo de vida: `Activo`, `Historico`, `En_Conservacion`, `Restringido`, `Pendiente_Disposicion`, `Archivado_Permanente`.
     - Establecer cuáles documentos deben conservarse permanentemente en su formato original y cuáles pueden pasar a archivo pasivo.
  2. *Disposición controlada y auditoría:*
     - Identificar documentos que han cumplido su periodo de retención legal sin eliminarlos automáticamente; exigir autorización formal de Dirección antes de cualquier disposición o archivado definitivo.
- **Criterios de Aceptación:**
  - [ ] Permite configurar periodos de retención legal según departamento y tipo documental.
  - [ ] Identifica documentos que han alcanzado su plazo de retención para revisión directiva.
  - [ ] Bloquea eliminaciones no autorizadas de documentos bajo custodia histórica obligatoria.
  - [ ] Registra en bitácora toda acción de cambio de estado de conservación o disposición final.
- **Dependencias:** F39-Task01, F39-Task05, F39-Task10.
- **Estado:** [ ] Pendiente

---

## FASE 40: SEGURIDAD DOCUMENTAL, TRAZABILIDAD Y CONSERVACIÓN

---
---
### [TASK-457] [F40-Task22] [P2] Implementar clasificación documental automática asistida (F40-19)
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 22 (Clasificación inteligente con validación humana obligatoria)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`suggestDocumentClassification`)
  - `js/teacher.js`, `js/secretary.js`
- **Subcapacidades Relacionadas:** F40-25.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-25) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La clasificación manual provoca omisiones o asignaciones erróneas de sensibilidad, dejando documentos delicados (médicos o disciplinarios) sin la protección correspondiente.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Análisis asistido de contenido:*
     - Analizar metadatos, nombre de archivo, estructura y texto OCR para sugerir: Tipo documental, Categoría, Nivel de sensibilidad, Departamento responsable, Expediente relacionado.
     - Detectar palabras clave e indicadores de contenido médico, financiero, laboral, disciplinario o de identidad.
     - Mostrar sugerencia con nivel de confianza y fundamentos visuales.
  2. *Revisión humana y principio conservador:*
     - Diferenciar sugerencia de clasificación oficial confirmada.
     - Opciones del usuario: Aceptar, Modificar, Rechazar o Solicitar revisión.
     - Una sugerencia automática nunca puede rebajar el nivel de protección de un documento.
     - Ante incertidumbre, asignar clasificación conservadora (`Restringido`) o remitir a revisión.
     - Registrar en auditoría la sugerencia, confianza y decisión humana final.
- **Criterios de Aceptación:**
  - [ ] Contratos laborales sugieren automáticamente categoría laboral y sensibilidad confidencial.
  - [ ] Comprobantes sugieren categoría financiera.
  - [ ] Documentos ambiguos se envían a revisión humana sin rebajar su protección.
  - [ ] Se registra la sugerencia y la decisión del usuario en la bitácora.
- **Dependencias:** F40-Task02, extracción de texto/OCR.
- **Estado:** [ ] Pendiente

---
---
### [TASK-458] [F40-Task23] [P2] Incorporar marcas de agua dinámicas y control de copias visualizadas (F40-20)
