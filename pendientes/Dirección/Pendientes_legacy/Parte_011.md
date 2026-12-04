- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`, `generatePayrollReceiptPDF`, `getStaffPayrollReceipt`, `BoletasPago`, `PlanillasNomenclatura`.
- **Dependencias/riesgos:** correo institucional, firma/aprobación de planilla, privacidad salarial y trazabilidad; riesgo de enviar boletas a destinatarios incorrectos.
- **Alcance:** distribución masiva de boletas ya autorizadas; no exponer salarios en mensajes ni permitir envío antes del cierre.
- **Criterios de aceptación:** cada boleta corresponde a empleado/planilla; solo planillas cerradas se envían; correo validado por expediente; registro de recepción/estado y reintento idempotente; controles ABAC preservados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe solo acredita descarga/consulta individual, no envío masivo ni registro de recepción.

---

<!-- ID: F19-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK07] Contabilizar automáticamente el consumo de materiales por departamento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones C.2.17, D, E/F19-17 y H P1; ampliación relacionada con AUD-NG-142.
- **Severidad:** Alta. **Objetivo:** reflejar el gasto de materiales en el centro de costo que recibe el suministro.
- **Acción ejecutable:** al entregar una requisición aprobada, registrar salida del almacén físico correcto y generar asiento de gasto por departamento/centro de costo con referencia a la requisición y movimiento de Kardex.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `deliverMaterialRequisition`, `recordInventoryMovement`, `MaterialesSolicitudes`, `InventariosKardex`, `AsientosContables`.
- **Dependencias/riesgos:** aprobación de requisición, almacén responsable, centro de costo y partida doble; riesgo de consumo no autorizado o doble contabilización.
- **Alcance:** contabilización de salidas por entrega; no contabilizar solicitudes rechazadas ni duplicar asientos en reintentos.
- **Criterios de aceptación:** solo requisiciones aprobadas pueden entregarse; descuento del almacén físico de origen; salida y asiento atómicos/idempotentes; centro de costo correcto; débito/crédito balanceado; entrega queda auditada.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Reconciliación:** AUD-NG-142 añade que `deliverMaterialRequisition` no valida aprobación, no usa lock y descuenta desde departamento como ubicación. Estas validaciones se incorporan al alcance; no se declara resuelto por el asiento contable propuesto.
- **Evidencia de cierre:** pendiente; el informe indica que las salidas no generan asiento automático.

---

<!-- ID: F21-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK10] Registrar y escalar incidencias y emergencias de transporte
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones A.1.8, C.1.12, D/F21-16..F21-18 y H P1.
- **Severidad:** Alta. **Objetivo:** documentar averías, accidentes y emergencias y notificar a los responsables.
- **Acción ejecutable:** crear flujo de incidencias con viaje, vehículo, estudiantes afectados, categoría, gravedad, ubicación, evidencia, responsable y estados; escalar a Dirección y familias según severidad.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, nueva entidad `TransporteIncidencias`, `TransporteViajes`, servicio multicanal y dashboards.
- **Dependencias/riesgos:** identidad, viaje activo, contactos de emergencia y F21-Task02; riesgo de retraso de respuesta o divulgación excesiva.
- **Alcance:** registro/escalamiento; no sustituir protocolos externos de emergencia ni prometer atención automática.
- **Criterios de aceptación:** incidencia ligada a viaje/vehículo; gravedad y responsable obligatorios; notificación según matriz; seguimiento/cierre auditado; información visible solo a roles autorizados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara inexistente el módulo de incidencias.

---

<!-- ID: F22-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md -->
### [ ] [F22-TASK05] Crear explorador documental institucional unificado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones C.1, D/F22-01..F22-03, E y H P1.
- **Severidad:** Alta. **Objetivo:** consultar documentos de estudiantes y empleados desde una vista centralizada.
- **Acción ejecutable:** crear explorador con búsqueda/filtros por titular, expediente, categoría, departamento, fecha, tipo y estado; recuperar metadatos de documentos emitidos, laborales y trámites desde sus fuentes sin duplicar archivos.
- **Archivos/módulos:** dashboard de Dirección/Secretaría, `js/teacher.js`, `js/accounting.js`, `DocumentosEscolaresEmitidos`, `DocumentosLaborales`, `SolicitudesTramites`, Google Drive.
- **Dependencias/riesgos:** F22-Task01, permisos RBAC/ABAC, enlaces privados y paginación; riesgo de exposición entre expedientes.
- **Alcance:** índice y visualización unificados; no copiar documentos ni abrir enlaces públicos.
- **Criterios de aceptación:** búsqueda transversal con paginación; acceso por titular/rol/departamento; descarga privada; filtros reproducibles; metadatos consistentes; eventos de consulta/descarga auditados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica repositorio disperso y ausencia de explorador.

---

<!-- ID: F22-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md -->
### [ ] [F22-TASK08] Generar documentos oficiales por lotes con CUV y correlativos independientes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones D/F22-37 y H P1.
- **Severidad:** Alta. **Objetivo:** emitir constancias/diplomas masivamente sin colisiones ni mezcla de expedientes.
- **Acción ejecutable:** permitir selección autorizada por grado/sección/grupo; generar cada documento con datos del titular, plantilla/version, correlativo anual y CUV único; aislar errores por registro y ofrecer reporte de lote.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `generateSchoolDocument`, `PlantillasEscolares`, `DocumentosEscolaresEmitidos`, `dashboard-director.html`.
- **Dependencias/riesgos:** F22-Task02, plantillas, identidad y correlativos; riesgo de documentos cruzados o CUV duplicados.
- **Alcance:** emisión batch; no firmar automáticamente ni omitir revisión/autoridad.
- **Criterios de aceptación:** lote conserva trazabilidad individual; cada documento tiene CUV/correlativo único; errores no contaminan otros registros; permisos restringen lotes; reporte de éxito/fallo descargable.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz identifica generación por lotes como ausente.

---

<!-- ID: F23-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK03] Crear bandeja unificada de trabajo con asignación por rol/departamento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F23-004 y F23-022; H (getUnifiedWorkInbox); AUD-NG-205.
- **Severidad:** Alta. **Objetivo:** reunir trámites, autorizaciones, compras y justificaciones asignadas en una vista segura.
- **Acción ejecutable:** implementar `getUnifiedWorkInbox` con esquema canónico de origen, responsable, rol/departamento, estado, vencimiento, SLA y enlaces; conectar frontend; incluir asignación round-robin/carga cuando la política lo permita.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `js/api.js`, dashboards por rol, `SolicitudesTramites`, `SolicitudesAutorizacion` y bandeja unificada.
- **Dependencias/riesgos:** F23-Task01/F23-Task10, RBAC/ABAC y contratos de productores; riesgo de tareas omitidas, duplicadas o visibles a departamentos ajenos.
- **Alcance:** agregación y asignación; no duplicar bandejas existentes.
- **Criterios de aceptación:** esquema estable/versionado; productores definidos agregados; responsable/departamento verificados; filtros/paginación; contadores conciliados; lectura/acciones persistentes; round-robin respeta carga y turno.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Reconciliación:** AUD-NG-205 indica helper frontend desconectado y ausencia de `getUserWorkInbox`. TASK-221/TASK-318 son relacionados; reutilizar si cubren el contrato, sin declarar cobertura completa sin agregador real.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F23-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK04] Implementar motor de reglas condicionales y compuertas AND/OR
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F23-005 y F23-021; sección C y H.
- **Severidad:** Alta. **Objetivo:** enrutar trámites según reglas institucionales sin permitir que el cliente elija la siguiente etapa.
- **Acción ejecutable:** definir lenguaje de expresiones seguro; evaluar monto, categoría, urgencia y departamento; soportar compuertas AND/OR y fork/join; versionar reglas junto al flujo.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `saveApprovalWorkflow`, `processWorkflowDecision`, `FlujosAprobacion`, `PasosEtapasJSON`.
- **Dependencias/riesgos:** F23-Task01 y esquema/versionado; riesgo de ejecución arbitraria o saltos de aprobación.
- **Alcance:** reglas definidas por Administrador; no evaluar JavaScript libre.
- **Criterios de aceptación:** expresiones validan sintaxis/tipos; variables permitidas por lista; reglas reproducibles; fork/join correcto; rutas no elegibles rechazadas; cambios versionados y auditados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe describe transición lineal/manual y ausencia del motor.

---

<!-- ID: F24-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_24_INFORMES_INDICADORES_ANALISIS_INSTITUCIONAL.md -->
### [ ] [F24-TASK06] Validar filtros temporales, fiscales y estructura institucional en todos los informes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F24-003/F24-004, E y G; relación con TASK-052.
- **Severidad:** Alta. **Objetivo:** asegurar que períodos y dimensiones institucionales aplican de forma consistente en backend y UI.
- **Acción ejecutable:** validar rangos invertidos, límites y cruce de ejercicios fiscales; implementar cascada grado-sección y filtros de departamento/área; unificar contrato de filtros entre catálogo, generador, exportador y DataMart.
- **Archivos/módulos:** `generateInstitutionalReport`, `getCurricularAnalyticsReport`, `getComparativeFinancialSummary`, `js/ui-common.js`, formularios de filtros.
- **Dependencias/riesgos:** F24-Task01/02/03/04 y calendarios académicos/fiscales; riesgo de reportes con muestras parciales o períodos inconsistentes.
- **Alcance:** validación y aplicación real de filtros; no mostrar controles que el generador ignora.
- **Criterios de aceptación:** fechas inicio/fin válidas; cruce fiscal explícito; grado limita secciones; dimensiones y filtros se aplican a la fuente antes del cálculo; mismo filtro produce mismo resultado en UI/CSV/XLSX; filtros no autorizados se rechazan.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Reconciliación:** TASK-052 es referencia posterior para filtros/dimensiones; no se considera cerrada sin pruebas por informe y conciliación de resultados.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F24-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_24_INFORMES_INDICADORES_ANALISIS_INSTITUCIONAL.md -->
### [ ] [F24-TASK07] Unificar dashboards por rol e informes personalizados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F24-007/F24-009/F24-020/F24-A06/F24-A07 y J.
- **Severidad:** Alta. **Objetivo:** presentar indicadores relevantes por responsabilidad institucional y permitir configuraciones personales autorizadas.
- **Acción ejecutable:** consolidar dashboards globales para Dirección, Coordinación, Contabilidad, Secretaría y Docentes; agregar constructor de informes personalizados con selección de columnas/agrupaciones; validar cada métrica y columna contra catálogo y permisos.
- **Archivos/módulos:** `dynamic-dashboard.html`, `js/ui-common.js`, `js/accounting.js`, `js/teacher.js`, servicios analíticos.
- **Dependencias/riesgos:** F24-Task01/02/06 y RBAC/ABAC; riesgo de mostrar indicadores fuera del ámbito del usuario.
- **Alcance:** paneles y personalización; no permitir fórmulas libres ni acceso transversal no autorizado.
- **Criterios de aceptación:** dashboard por rol con fuentes verificadas; Docente solo ve sus grupos/asignaturas; widgets configurables con lista permitida; filtros conservan ámbito; diseño responsivo; configuración versionada.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe describe endpoints y UI parcial, pero no unificación global ni constructor personalizado.

---

<!-- ID: F26-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_26_CONFIGURACION_INSTITUCIONAL_PERSONALIZACION.md -->
### [ ] [F26-TASK06] Persistir y recuperar vistas personalizadas de informes por usuario y ámbito
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F26-008; sección C.7 e I (próximo paso: vistas guardadas).
- **Severidad:** Media / P1. **Objetivo:** permitir guardar configuraciones de informes y dashboards para reutilizarlas con permisos y filtros consistentes.
- **Acción ejecutable:** ampliar `F24-Task07` (dashboards e informes personalizados) con persistencia de vistas: propietario, institución/departamento, informe, columnas, agrupaciones, filtros, orden, versión y fecha; permitir guardar, duplicar, editar, activar y eliminar; validar permisos al guardar y al recuperar.
- **Archivos/módulos:** `js/ui-common.js` (`modal-dashboard-settings`); `dynamic-dashboard.html`; servicios User/Academic/Accounting y catálogo de informes; nueva estructura `VistasInformesUsuario`.
- **Dependencias/riesgos:** F26-Task01, F24-Task07, F24-Task01 (catálogo/permisos) y F24-Task06 (filtros); riesgo de compartir vistas entre cuentas o persistir filtros que concedan acceso adicional.
- **Alcance:** ampliación de F24-Task07, no crear un segundo constructor de informes; la vista guardada nunca sustituye autorización del generador ni ámbito del usuario actual.
- **Criterios de aceptación:** vistas persistidas por usuario/ámbito; recuperación respeta permisos vigentes; filtros se revalidan en backend; compartir requiere permiso explícito; versiones y propietario trazables; pruebas de aislamiento multiusuario, filtros, borrado y compatibilidad de informes.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de F24-Task07).
