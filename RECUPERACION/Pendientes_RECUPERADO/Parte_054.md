  - [ ] La conmutación entre canales no genera envíos duplicados ni pérdida de mensajes en cola.
  - [ ] Los administradores pueden pausar, inspeccionar y reanudar la cola de notificaciones.
- **Estado:** [ ] Pendiente

---
---
### [TASK-282] [F30-Task08] [P1] Delegación Temporal de Responsabilidades y Sustituciones Administrativas
- **Orden de Ejecución:** 12
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`createTemporaryRoleDelegation`, `getActiveRoleDelegations`, `revokeRoleDelegation`, `verifyActionDelegationPermission`)
  - Hoja: `DelegacionesResponsabilidad`
- **Subcapacidades Relacionadas:** F30-07.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-07).
- **Problema Detectado y Riesgos:**
  Las ausencias o vacaciones de directores, administradores y coordinadores paralizan autorizaciones clave (compras mayores a L 50,000, revisión de actas de notas, planificaciones pedagógicas). No existe un mecanismo formal para delegar temporalmente atribuciones específicas sin otorgar cuentas compartidas o privilegios permanentes.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructura formal de la delegación temporal:*
     - Parámetros: usuario delegante (`titularUserId`), usuario receptor (`delegadoUserId`), conjunto explícito de facultades delegadas, área institucional, fecha/hora inicio, fecha/hora fin, motivo formal y autorizador jerárquico.
     - Delegar facultades puntuales sin conceder la totalidad de privilegios del delegante.
     - Bloquear delegaciones circulares o cadenas no autorizadas de delegación.
  2. *Vigencia automática y trazabilidad de doble identidad:*
     - Revocación automática inmediata al cumplirse la fecha/hora de término.
     - Opción de revocación anticipada bajo demanda por el titular o Dirección.
     - Registro explícito en auditoría de la doble identidad: quién ejecutó la acción en representación de qué titular.
     - Respetar reglas de aprobación mancomunada existentes en transacciones financieras de alto impacto.
- **Criterios de Aceptación:**
  - [ ] El usuario delegado puede ejecutar exclusivamente las facultades autorizadas durante la ventana de vigencia.
  - [ ] Una delegación vencida o revocada es rechazada de forma inmediata por el backend.
  - [ ] Los eventos de auditoría registran con claridad al delegante y al ejecutor delegado.
  - [ ] No es posible delegar permisos superiores a los que ostenta legítimamente el delegante.
- **Estado:** [ ] Pendiente

---
---
### [TASK-283] [F30-Task09] [P1] Tablas de Agregación Precalculadas y Optimización de Consultas Consolidadas
- **Orden de Ejecución:** 13
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`refreshAggregatedMetricsTables`, `getAggregatedDashboardData`)
  - `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`
  - Hojas: `TablasAgregadasAcademicas`, `TablasAgregadasFinancieras`, `TablasAgregadasOperativas`
- **Subcapacidades Relacionadas:** F30-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-09).
- **Problema Detectado y Riesgos:**
  Al superar las 10,000 filas en tablas transaccionales de calificaciones, asistencia o movimientos contables, las consultas consolidadas experimentan latencias de más de 3 segundos, arriesgando timeouts y afectando la experiencia en dashboards de gestión directiva.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructuras de agregación precalculadas:*
     - Consolidar indicadores clave por ciclo, grado, sección y departamento: matrícula acumulada, porcentaje de asistencia, rendimiento y reprobación, balance de caja, cuentas por cobrar, ejecución presupuestaria e inventario.
     - Mantener vinculación transparente entre el dato consolidado y las tablas transaccionales de origen.
  2. *Estrategias de actualización y consistencia:*
     - Actualización incremental por eventos, sincronización programada nocturna y reconstrucción completa bajo demanda.
     - Registrar fecha y hora de última agregación (`ultimaActualizacionTimestamp`); reflejar visualmente en pantalla si la información es en tiempo real o corresponde a un corte programado.
     - Mecanismos de detección de discrepancias entre los totales agregados y las transacciones fuente.
     - Optimización de paginación y lecturas por lotes en memoria.
     - Prohibir que los dashboards ejecuten cálculos independientes: deben consumir resultados oficiales de los motores centrales.
- **Criterios de Aceptación:**
  - [ ] Se documenta una reducción medible en los tiempos de respuesta de dashboards a menos de 1 segundo.
  - [ ] Los valores agregados coinciden al 100% con los datos transaccionales de origen.
  - [ ] Una modificación relevante actualiza o invalida los agregados correspondientes.
  - [ ] La reconstrucción de tablas agregadas no altera ni duplica transacciones históricas.
  - [ ] Pruebas ejecutadas con éxito sobre volúmenes representativos mayores a 10,000 filas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-284] [F30-Task18] [P1] Telemetría Sistemática de Rendimiento, Estabilidad y Capacidad Institucional
- **Orden de Ejecución:** 14
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`recordServicePerformanceMetric`, `getServicePerformanceTrendsReport`)
  - Hoja: `MetricasRendimientoServicios`
- **Subcapacidades Relacionadas:** F30-09, F30-15.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-09) y Sección F.
- **Problema Detectado y Riesgos:**
  Aunque existen optimizaciones en Google Apps Script, no se dispone de telemetría sistemática y continua para medir la evolución del rendimiento con el crecimiento del volumen de datos y la concurrencia simultánea, dificultando la detección proactiva de cuellos de botella.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Captura estructurada de telemetría por endpoint:*
     - Registrar por llamada: servicio, acción, tiempo de respuesta (latencia de red percibida), tiempo de ejecución en Apps Script, tasa de errores, reintentos, tiempo de espera en bloqueos (`LockService`), filas procesadas, tamaño del payload y consumo estimado de cuotas.
  2. *Indicadores de rendimiento en operaciones clave:*
     - Consultas individuales, reportes consolidados, matrículas masivas, cierre de actas de notas, generación de nóminas, conciliación bancaria y emisión de boletas.
     - Definir objetivos de rendimiento (SLO) basados en mediciones reales y no en estimaciones arbitrarias.
  3. *Tendencias históricas y comparación entre versiones:*
     - Reportes comparativos de rendimiento antes y después de cada despliegue de versión.
     - Identificación de degradaciones progresivas de tiempo de respuesta para alimentar el backlog de optimización técnica.
- **Criterios de Aceptación:**
  - [ ] Las operaciones críticas generan telemetría sistemática sin penalizar los tiempos de ejecución.
  - [ ] Se identifican con precisión las consultas con mayor latencia y cuellos de botella por concurrencia.
  - [ ] Es posible comparar el rendimiento cuantitativo entre distintas versiones del software.
  - [ ] Los umbrales y objetivos de rendimiento se encuentran debidamente documentados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-285] [F30-Task19] [P1] Actualización Controlada de Dashboards Ejecutivos e Indicadores Institucionales
- **Orden de Ejecución:** 15
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `dashboards/dashboard-direccion.html`, `js/ui-common.js`
  - `backend/user-service/Code.gs`, `backend/developer-service/Code.gs`
- **Subcapacidades Relacionadas:** F30-10, F30-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-10).
- **Problema Detectado y Riesgos:**
  Los tableros ejecutivos directivos dependen de refrescos bajo demanda manuales, arriesgando la toma de decisiones basada en información obsoleta. Asimismo, existe el riesgo de que distintos paneles calculen indicadores equivalentes con fórmulas o criterios dispares.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Gobernanza y cálculo unificado de indicadores:*
     - Definir por indicador: fuente oficial única, fórmula matemática estandarizada, frecuencia de corte, responsable y grado de precisión.
     - Prohibir terminantemente que vistas cliente realicen cálculos matemáticos dispares sobre métricas compartidas.
  2. *Actualización y visualización contextual:*
     - Diferenciar claramente datos en tiempo real de agregaciones periódicas o saldos históricos cerrados.
     - Mostrar en la interfaz: fecha y hora de corte del dato (`FechaCorte`), estado de actualización y alertas visuales si la información se encuentra desfasada.
     - Filtros multicriterio: período lectivo, nivel educativo, grado, sección, departamento y centro de costo.
     - Desglose jerárquico (drill-down) desde la cifra consolidada hacia los registros individuales respetando los permisos RBAC.
     - Exportación de reportes asegurando que los archivos generados coincidan exactamente con las cifras en pantalla.
- **Criterios de Aceptación:**
  - [ ] Los indicadores institucionales provienen de fuentes oficiales estandarizadas.
  - [ ] Los paneles de control de distintos roles muestran valores idénticos bajo los mismos criterios y fecha de corte.
  - [ ] Se indica con total claridad la antigüedad y momento de última sincronización de los datos.
  - [ ] Las exportaciones reflejan fielmente las cifras visualizadas en la interfaz directiva.
- **Estado:** [ ] Pendiente

---
---
### [TASK-286] [F30-Task20] [P1] Reconciliación Automatizada de Operaciones y Resultados entre Módulos
- **Orden de Ejecución:** 16
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`reconcileCrossModuleTransactions`, `resolveTransactionDiscrepancy`)
  - `backend/academic-service/Code.gs`
  - Hoja: `ConciliacionesIntermodulares`, `DiscrepanciasDetectadas`
- **Subcapacidades Relacionadas:** F30-01, F30-02, F30-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-01) y Sección G.
- **Problema Detectado y Riesgos:**
  A pesar de las validaciones relacionales, pueden suscitarse operaciones incompletas que no generaron un error fatal visible en su momento (ej. matrícula creada sin cargo inicial por interrupción de red, o pago asentado sin póliza contable asociada), requiriendo un motor periódico de reconciliación cruzada.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Rutina de reconciliación automatizada intermodular:*
     - Matrículas vs Expedientes y Cargos Arancelarios Iniciales.
     - Pagos vs Cargos Estudiantiles, Comprobantes Fiscales y Asientos de Caja/Bancos.
     - Anulaciones de Pago vs Contrasientos y Saldos en Estado de Cuenta.
     - Compras vs Órdenes, Recepciones, Kardex de Inventario y Cuentas por Pagar.
     - Planillas Salariales vs Marcajes de Asistencia, Deducciones Laborales y Pólizas Contables.
     - Calificaciones Publicadas vs Actas de Notas Cerradas y Boletines Oficiales.
     - Multas/Consumos de Servicios Complementarios vs Cargos Financieros Efectivos.
  2. *Clasificación de discrepancias y resolución asistida:*
     - Detectar: efectos no generados, efectos duplicados, importes divergentes, estados contradictorios o ausencia de documentos de respaldo.
     - Clasificar entre: discrepancia en tránsito normal vs error confirmado de inconsistencia.
     - Asignar discrepancias a responsables departamentales para corrección controlada a través de las interfaces oficiales.
     - Prohibir modificaciones destructivas automáticas sobre datos históricos cuya causa no haya sido certificada.
- **Criterios de Aceptación:**
  - [ ] El motor de conciliación detecta operaciones incompletas o asientos duplicados entre módulos.
  - [ ] Se emite informe de discrepancias con punteros directos a los registros involucrados.
  - [ ] Las acciones correctivas quedan debidamente auditadas y verificadas en la siguiente pasada del motor.
  - [ ] Se generan indicadores cuantitativos de operaciones conciliadas vs discrepantes.
- **Estado:** [ ] Pendiente

---
---
### [TASK-287] BLOQUE 2. FORMULARIOS DIGITALES Y AUTOMATIZACIÓN — PRIORIDAD P1

---
### [TASK-288] [F31-T07] [P1] Constructor Visual Universal de Formularios Digitales
- **Orden de Ejecución:** 7
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`saveInstitutionalFormSchema`, `getFormSchemaWithFields`)
  - `js/ui-common.js` (Constructor visual arrastrar y soltar)
  - Hoja: `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** F31-04, F31-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-04) y Backlog de Implementación F31-T07.
- **Problema o Carencia:**
  La plataforma permite almacenar definiciones de formularios y procesar solicitudes, pero la configuración basada en estructuras JSON no ofrece a los responsables institucionales una experiencia suficientemente accesible para diseñar y mantener formularios complejos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Constructor visual interactivo:*
     - Crear formularios desde cero o duplicar formularios existentes mediante interfaz visual de arrastrar y soltar.
     - Reordenar campos y secciones, agruparlos por categorías y crear formularios multipágina.
     - Configurar títulos, instrucciones y descripciones por sección.
     - Previsualizar el formulario en vistas de escritorio y móvil durante el diseño.
     - Guardar borradores sin publicarlos, duplicar, versionar y archivar formularios.
  2. *Catálogo completo de tipos de campos:*
     - Texto corto y texto multilínea, número entero y decimal.
     - Fecha, hora, fecha y hora combinadas, correo electrónico y teléfono.
     - Listas desplegables, selección múltiple, botones de opción (radio) y casillas de verificación (checkboxes).
     - Campos de dirección, firma manuscrita digitalizada, adjuntos de archivos y campos calculados.
     - Campos ocultos controlados por el sistema, separadores y textos informativos.
     - Selectores alimentados dinámicamente por catálogos institucionales autorizados (grados, secciones, materias).
  3. *Propiedades y configuración de campos:*
     - Etiqueta visible, descripción y texto de ayuda (placeholder), valor predeterminado.
     - Obligatoriedad (requerido/opcional), longitud mínima y máxima, límites numéricos y formato/patrón regex de validación con mensaje de error personalizado.
     - Identificador estable del campo para conservar compatibilidad entre versiones.
     - Configuración de adjuntos por tipos MIME y tamaño máximo permitido.
  4. *Vinculación con plantillas documentales:*
     - Asociar un formulario con una o varias plantillas autorizadas.
     - Mapear las respuestas del formulario a las variables dinámicas de la plantilla.
     - Permitir formularios que solo recopilen información sin emitir documentos, así como formularios que generen automáticamente un documento oficial tras su aprobación.
- **Criterios de Aceptación:**
  - [ ] Se pueden crear formularios complejos con todos los tipos de campos implementados sin escribir JSON manual.
  - [ ] Se pueden reorganizar campos y páginas conservando sus propiedades al guardar y reabrir.
  - [ ] Las respuestas se almacenan con identificadores estables y no se alteran al editar versiones posteriores.
  - [ ] Los formularios publicados se pueden diligenciar desde los perfiles autorizados y generan el documento correspondiente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-289] [F31-T08] [P1] Motor Centralizado de Reglas Condicionales y Formularios Dinámicos
- **Orden de Ejecución:** 8
- **Prioridad:** P1 (Alta)
