- **Alcance:** perfil reusable de importación; no crear un segundo repositorio incompatible con `PerfilesMapeoColumnas` de Fase 25.
- **Criterios de aceptación:** perfil versionado por origen/entidad; mapping validado; compatibilidad de encabezados; usuario autorizado puede guardar/duplicar/retirar; previsualización obligatoria; pruebas de perfil obsoleto, cambio de columnas y ámbito.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de F25-Task02).
- **Evidencia de cierre:** pendiente; no existe tabla ni interfaz para guardar perfiles por proveedor/formato.

---

<!-- ID: F35-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK07] Generar CSV descargable de errores y filas observadas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F35-13; CAR-F35-13.
- **Severidad:** Alta / P1. **Objetivo:** entregar al usuario un reporte accionable de cada fila rechazada y su causa.
- **Acción ejecutable:** generar CSV UTF-8 con número de fila, columna, valor sanitizado, código de error, descripción y acción recomendada; permitir descargar solo registros autorizados y limitar exposición de PII.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `AuditoriaMigraciones`, `validateImportPreview`, UI de resultados.
- **Dependencias/riesgos:** F35-Task04, F35-Task15/16 y F29-Task18; riesgo de exportar datos sensibles o truncar errores por límite fijo de 20.
- **Alcance:** reporte de errores/resultados; no exportar credenciales, datos financieros completos o payloads sin sanitizar.
- **Criterios de aceptación:** CSV completo/paginado; UTF-8 y escape correcto; error asociado a fila/columna; sin límite arbitrario de 20; permisos verificados; totales coinciden con preview; pruebas de caracteres especiales, PII y lotes grandes.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; errores se almacenan en JSON con máximo 20 y no existe descarga CSV.

---

<!-- ID: F38-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md -->
### [ ] [F38-TASK07] Ampliar guías especializadas para procesos administrativos y financieros
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F38-12; CAR-F38-12.
- **Severidad:** Alta / P1. **Objetivo:** orientar tareas complejas que requieren secuencias y controles específicos.
- **Acción ejecutable:** crear guías para conciliación bancaria, importador Excel/CSV, emisión de documentos CUV, cierre de año lectivo y procesos administrativos; vincularlas a controles/contexto de cada módulo.
- **Archivos/módulos:** `js/ui-common.js`, catálogo de guías `getHelpGuidesCatalog`, dashboards Contabilidad/Dirección/Docencia y documentación operativa.
- **Dependencias/riesgos:** F30-Task12 (manuales), F35-Task09 (asistente importador), F31-Task01/07 (documentos); riesgo de guías obsoletas o instrucciones incompatibles con permisos.
- **Alcance:** guías paso a paso; no sustituir manuales completos ni habilitar acciones fuera del rol.
- **Criterios de aceptación:** guías por rol/módulo; pasos probados por responsable; versión/fecha; links contextuales; errores frecuentes y recuperación; pruebas con usuarios representativos y cambios de interfaz.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existe guía para diseñador de plantillas, pero faltan conciliación bancaria, cierre de año e importaciones masivas.

---

<!-- ID: F39-TASK20 | Fuentes: AUDITORIAS/AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md -->
### [ ] [F39-TASK20] Detectar documentos similares con revisión humana
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** P12 y CAR-F39-04/CAR-F39-14; ausencia de comparación de similitud documental.
- **Severidad:** Media / P1. **Objetivo:** detectar copias renombradas, versiones parecidas o documentos casi duplicados sin confundirlos con duplicados exactos.
- **Acción ejecutable:** complementar SHA-256 con comparación de metadatos y similitud de texto/estructura; generar candidatos con score y evidencia; requerir decisión humana para fusionar, marcar versión o mantener ambos.
- **Archivos/módulos:** servicio de integridad documental, `InventarioDocumentalLegado`, `DocumentosEstudiante`, índice de búsqueda.
- **Dependencias/riesgos:** F39-Task02/04/19, OCR y F29-Task11; riesgo de falsos positivos en documentos oficiales similares.
- **Alcance:** detección de similitud asistida; no eliminar ni fusionar documentos automáticamente.
- **Criterios de aceptación:** score configurable y explicable; hash exacto separado de similitud aproximada; revisión humana obligatoria; historial de decisión; pruebas de copias renombradas, versiones oficiales, formularios similares y escaneos de distinta calidad.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; P12 confirma que no existe comparación de documentos similares.

---

<!-- ID: F40-TASK24 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK24] Revisar y revocar permisos heredados u obsoletos automáticamente
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F40-18; accesos residuales tras egreso o desvinculación laboral.
- **Severidad:** Alta / P1. **Objetivo:** retirar accesos que ya no corresponden a la relación laboral, académica o familiar vigente.
- **Acción ejecutable:** programar revisión de ACL por recurso y ámbito; comparar con estado de usuario/relación; proponer revocación de permisos directos/heredados y registrar excepciones aprobadas.
- **Archivos/módulos:** servicios User/Developer, Google Drive ACL, `ROLE_PERMISSIONS`, `Usuarios`, matrículas, contratos y relaciones familiares.
- **Dependencias/riesgos:** TASK-502/AUD-NG-222 (ABAC), F29-Task17 (roles/privacidad), F40-Task01/06; riesgo de revocar acceso legítimo por datos de RRHH/egreso desactualizados.
- **Alcance:** auditoría y revocación controlada; no revocar Shared Drive/propiedad sin validar custodio y política.
- **Criterios de aceptación:** barrido programado; fuentes de estado canónicas; permisos residuales reportados; revocación con aprobación según categoría; excepciones con vencimiento; pruebas de empleado egresado, estudiante graduado, tutor y permiso heredado.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F40-18 se encuentra ausente y no hay barrido automatizado de ACL residuales.

---

<!-- ID: F41-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md -->
### [ ] [F41-TASK05] Servicio OCR con corrección humana asistida
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F41-05; CAR-F41-06; E2E-41-06.
- **Severidad:** Alta. **Objetivo:** extraer texto de documentos escaneados y validar/corregir resultados antes de persistirlos.
- **Acción ejecutable:** integrar OCR para español; procesar PDF escaneado e imágenes; devolver texto, coordenadas y confianza por campo; crear interfaz comparativa que marque baja confianza y exija revisión humana.
- **Archivos/módulos:** servicio OCR/adaptador backend, almacenamiento temporal, frontend de digitalización y flujo de formularios.
- **Dependencias/riesgos:** definir proveedor, costo, privacidad, retención y límites; riesgo de errores OCR y exposición de datos sensibles.
- **Alcance:** extracción asistida con revisión humana obligatoria; no persistir como dato validado automáticamente.
- **Criterios de aceptación:** PDF escaneado produce texto/campos con confianza; valores dudosos resaltados; corrección humana registrada; confirmación requerida antes de persistir; pruebas con baja resolución, inclinación, tablas y caracteres españoles.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se localizaron funciones OCR y E2E-41-06 quedó bloqueada.

---

<!-- ID: TAREA-F5-013 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-013] Integrar los cobros de admisión, los pagos y las becas con el expediente del aspirante
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P1-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.13, Brecha P1-01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs` (l. 3330-3420), `js/student.js`
- **Dependencias Expuestas:** Hojas `CargosEstudiante`, `ComprobantesPago`, `SolicitudesDescuentoBeca`
- **Descripción del Alcance:**
  1. Configurar conceptos financieros específicos para admisiones en `ConfiguracionFinanciera`: "Derecho de Admisión", "Examen de Ingreso", "Reserva de Plaza".
  2. Permitir definir montos, fechas de vencimiento, exenciones y reglas de cobro por nivel académico.
  3. Vincular los cargos de admisión a la `solicitudId` del aspirante antes de la asignación de un `userId` de estudiante.
  4. Diferenciar en la contabilidad los ingresos por trámites de admisión de las colegiaturas y matrículas ordinarias.
  5. Permitir consultar el estado financiero de la admisión: `Pendiente`, `Pagado`, `En_Revision`, `Exento`, `Anulado`.
  6. Reutilizar el módulo de carga de comprobantes de pago (`submitJointFamilyPayment`) permitiendo adjuntar transferencias para cobros de admisión.
  7. Permitir la revisión y validación de comprobantes por el departamento de Contabilidad. La carga del recibo no constituye confirmación de pago automática.
  8. Prevenir cargos duplicados mediante claves de idempotencia en la generación de cobros.
  9. Registro contable auditado de todas las transacciones financieras de admisión.
  10. Permitir otorgar becas de admisión o exenciones de pago con aprobación registrada de Dirección.
  11. Habilitar la postulación a becas familiares (`submitFamilyScholarshipApplication`) durante el proceso de admisión.
  12. Transferir el historial de pagos de admisión al expediente contable definitivo del estudiante tras la conversión a matrícula.
  13. Desglosar claramente los cobros por aspirante en el resumen consolidado de la familia.
  14. Bloquear la confirmación de la admisión si existen cargos obligatorios de admisión en estado pendiente o rechazado.
- **Criterios de Aceptación:**
  - [ ] Cargos de admisión se generan automáticamente asociados a la `solicitudId`.
  - [ ] No se duplican cargos al consultar o reintentar peticiones.
  - [ ] Comprobantes de pago subidos quedan en estado `En_Revision` hasta la aprobación contable.
  - [ ] La aprobación del pago actualiza el saldo del aspirante y habilita la siguiente fase del trámite.
  - [ ] Exenciones financieras requieren autorización auditada y motivo justificado.
  - [ ] La conversión a matrícula migra el historial de pagos de admisión sin duplicar cobros.
  - [ ] El resumen familiar distingue los cobros de admisión de los cargos de estudiantes matriculados.
  - [ ] Operaciones financieras fallidas devuelven errores claros sin marcar los cargos como pagados.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-018 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-018] Completar la experiencia multiestudiante y el resumen familiar consolidado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P1-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.9, Brecha P1-01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/student.js` (l. 182-350), `backend/user-service/Code.gs` (l. 3261-3320)
- **Dependencias Expuestas:** `getGuardianStudents`, `getFamilyConsolidatedSummary`, `consolidateStudentDashboardSummary`
- **Descripción del Alcance:**
  1. Optimizar el selector multiestudiante (`initFamilyStudentSwitcher`) y el resumen consolidado (`getFamilyConsolidatedSummary`).
  2. Garantizar una estricta separación de contexto al conmutar entre estudiantes vinculados, refrescando completamente calificaciones, tareas, asistencias, avisos y saldos contables.
  3. En la vista consolidada familiar, distinguir explícitamente entre:
     - Saldo confirmado L 0.00 (Solvente).
     - Información pendiente o no cargada por el docente.
     - Fallo de conexión o respuesta del servidor.
     - Falta de permisos de consulta para el tutor.
  4. Garantizar que el cálculo de saldos consolidados sume correctamente los cargos pendientes de todos los hijos autorizados sin duplicar pagos en revisión.
  5. Mantener desglosados los cobros de admisión de los cargos de colegiatura y matrícula.
  6. Aplicar la matriz de permisos individuales por relación (Tutor Académico vs Tutor Financiero).
  7. Permitir la realización de pagos conjuntos multihijo (`submitJointFamilyPayment`) desglosando los montos aplicados a cada estudiante con comprobante único.
  8. Asegurar que un error de red en la consulta de un estudiante no altere ni ponga a cero los datos de los demás hijos.
  9. Si se revoca la relación familiar de un estudiante, removerlo inmediatamente del selector y de los totales consolidados.
- **Criterios de Aceptación:**
  - [ ] Al seleccionar otro estudiante, todo el panel refresca su información académica y contable sin mezclar datos del estudiante anterior.
  - [ ] Un saldo de L 0.00 se diferencia visualmente de un error de carga del servidor.
  - [ ] El pago conjunto multihijo registra la transacción contable desglosando los abonos para cada estudiante.
  - [ ] Tutores sin permisos financieros no pueden ver ni operar los saldos consolidados de la familia.
  - [ ] La revocación de un vínculo actualiza en tiempo real el selector multiestudiante.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-005 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-005.md ; completadas.md -->
### [ ] [TAREA-F6-005] Crear los microservicios administrativos y financieros con separación por responsabilidades
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
| Requisito | Dictamen | Motivo |
|---|---|---|
| R1 Dirección/Secretaría comparten microservicio y Spreadsheet cuando corresponda, con Drive y permisos separados | Parcial | academic-service y roles existen; carpetas creadas sin ACL ni política efectiva. |
| R2 microservicio financiero con módulos internos | Parcial | existe ACCOUNTING con funciones de varios dominios, pero un único archivo/dispatcher y almacenamiento compartido. |
| R3 vínculo cobro-factura-recibo sin duplicación | No cumple | createAdmissionCharge incompleta; processPaymentReceipt ausente; receipt PDF no se genera; referencias no verificadas. |
| R4 jerarquía Drive automática | Parcial | initializer crea subcarpetas, pero uploads no las usan y no se configuran permisos. |
| R5 múltiples roles desde una cuenta | No cumple | token y enforcement consumen un único role; helper multirol solo devuelve payload. |
| R6 Secretaría cobra y factura en ventanilla | No acreditado | ROLE_PERMISSIONS contable no incluye Secretaría; no hay prueba de matriz dinámica. |
| R7 auditar contexto de cada transacción | No cumple | pagos no guardan actor/rol/contexto verificado. |
