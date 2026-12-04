  - [ ] Desvincular un empleado identifica y lista todos sus permisos documentales asociados.
  - [ ] Cambios de rol recalculan y restringen accesos que ya no correspondan a sus nuevas funciones.
  - [ ] Permisos temporales finalizados dejan de dar acceso automáticamente.
  - [ ] La revocación de accesos no altera la trazabilidad histórica ni elimina documentos creados por el usuario.
- **Dependencias:** F40-Task01, F40-Task03.
- **Estado:** [ ] Pendiente

---
---
### [TASK-347] [F40-Task17] [P1] Incorporar detección de actividad documental anómala y alertas de seguridad (F40-15)
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 17 (Monitoreo de seguridad y detección de exfiltración)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`detectAnomalousDocumentActivity`, `dispatchSecurityAlerts`)
  - `backend/academic-service/Code.gs`
  - Hoja de Cálculo: `AlertasSeguridadDocumental`
- **Subcapacidades Relacionadas:** F40-19.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-19) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No se generan alertas ante ráfagas de descargas masivas, consultas reiteradas a expedientes no asignados o intentos continuos de acceso denegado, dificultando la detección oportuna de incidentes de seguridad.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Evaluación heurística de patrones sobre la bitácora:*
     - Analizar `LogsSistema` y evaluar umbrales configurables por rol y periodo.
     - Detectar: Ráfagas de descargas masivas, Consultas repetitivas a expedientes de terceros, Intentos reiterados de acceso denegado, Descarga concentrada de categorías sensibles, Actividad fuera de horarios o ubicaciones habituales, Uso reiterado de enlaces vencidos/revocados.
  2. *Gestión de alertas e incidentes:*
     - Clasificar alertas por severidad (`INFO`, `WARN`, `CRITICAL`) con lista de eventos vinculados.
     - Asignar alerta a un oficial de seguridad o directivo para su investigación.
     - Opciones: Revisar, Cerrar, Escalar o Confirmar como actividad legítima justificada.
     - Medidas preventivas configurables: exigir reautenticación o suspender token temporalmente ante riesgos extremos.
- **Criterios de Aceptación:**
  - [ ] Superar el umbral configurado de descargas por minuto genera alerta de seguridad.
  - [ ] Intentos reiterados de acceso denegado disparan alerta con eventos relacionados.
  - [ ] Operaciones normales dentro de los umbrales no producen falsos positivos.
  - [ ] La investigación de la alerta conserva la resolución, responsable y fecha de cierre.
- **Dependencias:** F40-Task08.
- **Estado:** [ ] Pendiente

---
---
### [TASK-348] [F40-Task18] [P1] Ampliar las alertas de vencimiento documental y conservación (F40-16)
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 18 (Alertas de vencimiento y revisión de retención)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`checkAndNotifyExpiringStudentDocuments`, `checkDocumentRetentionExpirations`)
  - `backend/accounting-service/Code.gs` (`checkExpiringEmployeeDocuments`)
  - Hoja de Cálculo: `AlertasVencimientoDocumental`
- **Subcapacidades Relacionadas:** F40-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-20) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las alertas de vencimiento actuales se limitan a carnés o identidades de alumnos. No cubren contratos laborales, poderes de representación, pólizas ni fechas derivadas del calendario de retención documental.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Ampliación de categorías y fechas objeto de monitoreo:*
     - Monitorear: Vencimiento de documentos oficiales, Vencimiento de autorizaciones/poderes, Fecha de revisión periódica, Fin de vigencia de plantillas CUV, Fecha de cierre de expediente, Inicio o fin de plazos de retención legal.
     - Configurar anticipación de alertas por tipo documental (ej. 30, 60 o 90 días antes).
  2. *Enrutamiento inteligente de alertas:*
     - Notificar a responsables según categoría y departamento.
     - Evitar notificaciones repetitivas sin cambio de estado.
     - Opciones: Marcar como atendida, Pospuesta o No aplicable con justificación.
     - Integración con Legal Hold: documentos con retención legal nunca deben sugerirse para disposición por simple vencimiento.
- **Criterios de Aceptación:**
  - [ ] Contratos laborales próximos a vencer notifican a Recursos Humanos con la anticipación configurada.
  - [ ] Documentos de identidad estudiantil mantienen sus notificaciones vigentes.
  - [ ] Revisiones de retención documental se programan y notifican oportunamente.
  - [ ] Documentos con retención legal activa son excluidos de sugerencias de destrucción.
- **Dependencias:** F40-Task11.
- **Estado:** [ ] Pendiente

---
---
### [TASK-349] [F40-Task19] [P1] Crear un panel de integridad, seguridad y salud documental (F40-17)
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 19 (Tablero directivo de monitoreo de seguridad documental)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`getDocumentSecurityDashboardData`)
  - `dashboard-direccion.html`, `js/config.js`
- **Subcapacidades Relacionadas:** F40-22.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-22) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe un panel visual para que la Dirección identifique discrepancias de hash, archivos huérfanos, accesos inseguros o fallos de respaldo, forzando auditorías manuales complejas sobre múltiples hojas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Métricas e indicadores consolidados de salud documental:*
     - Indicadores en tiempo real: Total de documentos registrados, Archivos físicos localizados en Drive, Archivos huérfanos, Registros sin archivo físico, Discrepancias de hash SHA-256, Documentos sin clasificación de sensibilidad, Permisos/enlaces públicos inseguros, Documentos bajo Legal Hold, Documentos próximos a vencer, Documentos pendientes de disposición, Respaldos exitosos/fallidos, Restauraciones ejecutadas.
  2. *Navegación y filtros operativos:*
     - Filtros por departamento, categoría, periodo y estado.
     - Mostrar fecha de última conciliación y respaldo.
     - Navegación directa hacia el detalle de cada incidencia según el rol del usuario.
     - Exportación de métricas e incidencias autorizadas.
     - Prohibir la exposición de enlaces directos o URLs públicas en el panel.
- **Criterios de Aceptación:**
  - [ ] El panel refleja inmediatamente los resultados de las conciliaciones de integridad.
  - [ ] Documentos alterados aparecen clasificados como incidencias de integridad.
  - [ ] Filtrar por departamento restringe la información a las atribuciones del usuario.
  - [ ] El panel no expone URLs directas a archivos privados ni contenidos sensibles sin autorización.
- **Dependencias:** F40-Task06, F40-Task08, F40-Task15, F40-Task13.
- **Estado:** [ ] Pendiente

---
---
### [TASK-350] [F40-Task20] [P1] Generar reportes de auditoría exportables, verificables y protegidos (F40-18)
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 20 (Evidencias de fiscalización externa e interna)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`exportVerifiableAuditReport`)
  - `backend/academic-service/Code.gs`
  - Hoja de Cálculo: `ReportesAuditoriaEmitidos`
- **Subcapacidades Relacionadas:** F40-24.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-24) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  `getAuditReport` entrega datos JSON crudos en pantalla, pero no genera reportes documentales firmados e inmutables que sirvan como evidencia formal para comités de fiscalización o revisiones externas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Generación de reportes multicriterio:*
     - Filtros por: Usuario, Documento, Expediente, Departamento, Categoría, Periodo, Operación, Incidente de seguridad.
     - Contenido: Eventos, resultados, responsables, versiones y referencias.
     - Diferenciar hechos registrados de alertas u observaciones del auditor.
     - Incluir fecha/hora de emisión, solicitante, filtros aplicados y alcance.
  2. *Sellado e inmutabilidad del reporte:*
     - Salidas en formatos legibles (PDF) y estructurados (CSV/JSON).
     - Incorporar hash SHA-256 del reporte exportado y manifiesto autenticado con HMAC institucional.
     - Respetar permisos del solicitante: no incluir datos que el auditor no esté autorizado a ver.
     - Registrar la emisión y descarga del reporte en la bitácora.
     - Permitir verificar retrospectivamente que el reporte exportado no ha sido adulterado.
- **Criterios de Aceptación:**
  - [ ] Generar un reporte por documento o periodo produce un archivo sellado con hash SHA-256.
  - [ ] Intentos de incluir documentos fuera del alcance del auditor son excluidos.
  - [ ] Modificar el PDF o CSV exportado hace fallar la verificación de autenticidad del reporte.
  - [ ] La emisión del reporte queda registrada en `ReportesAuditoriaEmitidos` con su firma.
- **Dependencias:** F40-Task06, F40-Task09, F40-Task08.
- **Estado:** [ ] Pendiente

---
---
### [TASK-351] [F40-Task21] [P1] Fortalecer la verificación de documentos oficiales mediante CUV e integridad del archivo (F40-23)
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 21 (Autenticación documental integral con hash y correlativo)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`generateSchoolDocument`, `verifySchoolDocumentByCUV`)
  - Hoja de Cálculo: `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F40-07, F40-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-07, F40-09), D (E2E-01) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El CUV valida metadatos pero no comprueba que el PDF presentado sea exactamente el binario emitido. Si alguien sustituye el PDF en Drive con el mismo nombre y correlativo, la consulta CUV puede dar falso positivo de autenticidad.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Asociación de huella SHA-256 al registro CUV:*
     - Conservar la relación probada: Plantilla, Versión, Entidad, Correlativo anual, CUV y Documento emitido.
     - Asociar obligatoriamente el hash SHA-256 del PDF final generado en la columna correspondiente de `DocumentosEscolaresEmitidos`.
  2. *Verificación binaria pública y estados ampliados:*
     - Permitir que la verificación CUV acepte opcionalmente el archivo para cotejar su hash actual.
     - Estados de respuesta: CUV válido y archivo íntegro, CUV válido pero archivo no disponible, CUV válido pero hash discrepante, CUV inexistente o inválido, Documento revocado o anulado formalmente.
     - No exponer datos personales innecesarios en la consulta pública ni dar acceso a expedientes vinculados.
     - Preservar intactos los registros históricos originales al emitir correcciones.
- **Criterios de Aceptación:**
  - [ ] Generar un documento oficial asocia el correlativo anual, CUV y el hash SHA-256 del PDF.
  - [ ] Cotejar el CUV y el archivo original devuelve resultado válido e íntegro.
  - [ ] Modificar el PDF manteniendo el CUV devuelve alerta de hash discrepante.
  - [ ] Documentos anulados reflejan claramente su condición de no vigencia.
- **Dependencias:** F40-Task06, F40-Task10.
- **Estado:** [ ] Pendiente

---
---
### [TASK-352] [F41-Task07] [P1] Normalización inteligente de encabezados y correspondencia de columnas
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 5 (Flexibilidad en la ingesta tabular y soporte multihoja)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `importDataWithColumnMapping`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `CatalogoSinonimosEncabezados`
- **Subcapacidades Relacionadas:** F41-01.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-01), E (E2E-41-01) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El importador depende de un diccionario simple y es sensible a posiciones o nombres fijos. Variaciones menores de acentos, mayúsculas, espacios o sinónimos comunes exigen mapeo manual repetitivo. Además, no se gestionan archivos con múltiples hojas ni encabezados desplazados tras filas introductorias.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Normalización ortográfica y sintáctica:*
     - Normalizar encabezados convirtiendo a minúsculas, eliminando tildes, espacios redundantes, guiones y signos de puntuación.
  2. *Diccionario institucional de equivalencias y similitud textual:*
     - Mantener catálogo de equivalencias (`CatalogoSinonimosEncabezados`) para vocabulario de Secretaría, Contabilidad y RRHH (`identidad` = `dni`, `identificacion`, `cedula`, `codigo_estudiante`).
     - Utilizar similitud difusa (Fuzzy Matching) para sugerir mapeos con grado de confianza visible.
     - Diferenciar coincidencias exactas, normalizadas y sugeridas; no asignar automáticamente columnas ambiguas ni asignar dos columnas al mismo campo destino.
  3. *Soporte multihoja y detección de filas de encabezado:*
     - Detectar todas las hojas del libro Excel y permitir seleccionar cuál importar con vista previa independiente.
     - Detectar la fila real de encabezados aunque existan títulos o filas introductorias vacías.
     - Permitir fijar manualmente la fila de encabezados si la detección automática es dudosa.
     - Identificar hojas vacías sin interrumpir el procesamiento de hojas válidas.
  4. *Plantillas de correspondencia reutilizables y previsualización:*
     - Guardar mapeos aprobados como plantillas de importación versionadas para reutilización futura.
     - Previsualización clara: columna original, campo destino, tipo de coincidencia, validación y muestra de datos.
     - Permitir transformaciones controladas antes de importar (normalización de fechas, limpieza de espacios, conversión numérica) sin modificar el archivo fuente.
- **Criterios de Aceptación:**
  - [ ] Encabezados con diferencias de acentos, mayúsculas o espacios se reconocen automáticamente.
  - [ ] Sinónimos institucionales aprobados se mapean sin intervención manual repetitiva.
  - [ ] Columnas desconocidas o ambiguas requieren confirmación y no sobreescriben campos destino.
  - [ ] Permite seleccionar e importar hojas específicas de libros Excel con múltiples hojas.
  - [ ] Archivos con filas introductorias antes de los encabezados se procesan correctamente.
  - [ ] La previsualización refleja exactamente los datos y transformaciones que se aplicarán.
- **Dependencias:** F41-Task02, validación de esquemas de importación.
- **Estado:** [ ] Pendiente

---
---
### [TASK-353] [F41-Task05] [P1] Motor OCR para documentos escaneados con corrección asistida
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Reconocimiento óptico de caracteres y validación humana)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`processDocumentOCR`, `saveVerifiedOCRData`)
  - `backend/accounting-service/Code.gs`
  - `js/teacher.js`, `teacher-dashboard.html`
  - Almacenamiento: Google Drive institucional
- **Subcapacidades Relacionadas:** F41-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-05), E (E2E-41-06) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
