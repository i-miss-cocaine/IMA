- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 23 (Trazabilidad visual y prevención de fugas de pantalla)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`generateWatermarkedDocumentCopy`)
  - `js/teacher.js`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** F40-26.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-26) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los documentos descargados o visualizados no incorporan marcas identificatorias. Si un archivo es divulgado mediante captura o impresión, no es posible vincularlo a la sesión que lo obtuvo.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Marcas de agua dinámicas sobre copias derivadas:*
     - Configurar marcas de agua para categorías sensibles con: Identificador/nombre del usuario, Fecha y hora de generación, Identificador de sesión no secreto, Leyenda institucional (ej. "Copia de consulta"), ID parcial del documento.
     - Diferenciar: Visualización protegida, Descarga de copia marcada, y Descarga de original autorizada.
  2. *Preservación del original:*
     - La marca de agua se aplica exclusivamente sobre una copia derivada, sin alterar el binario original ni su hash SHA-256.
     - Evitar cubrir información esencial del documento.
     - Registrar qué usuario generó la copia, fecha y versión.
     - Permitir desactivar la marca en documentos donde interfiera con su validez oficial.
- **Criterios de Aceptación:**
  - [ ] Consultar un documento restringido muestra la marca de agua con los datos del usuario activo.
  - [ ] Descargar una copia marcada registra el evento en auditoría.
  - [ ] El hash del archivo original permanece intacto e inalterado.
  - [ ] La marca de agua no oculta información esencial ni impide la lectura.
- **Dependencias:** F40-Task04, F40-Task06, F40-Task02.
- **Estado:** [ ] Pendiente

---

## FASE 41: PRUEBAS INTEGRALES Y ACEPTACIÓN DE LA DIGITALIZACIÓN

---
---
### [TASK-459] [F41-Task10] [P2] Validación previa avanzada y simulación de impacto de importaciones
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 9 (Simulación de consecuencias y control de celdas vacías)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`simulateImportImpactPreview`)
  - `js/teacher.js`, `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** F41-01, F41-02.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-01), E (E2E-41-02) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La previsualización actual se limita a revisar encabezados y correspondencias básicas, pero no permite simular las consecuencias que la importación tendrá sobre la base de datos antes de escribir. Celdas vacías en el archivo importado pueden borrar silenciosamente información preexistente en registros actualizados.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Clasificación predictiva de filas antes de confirmar:*
     - Comparar registros del archivo contra la base de datos clasificando cada fila en: `Nueva (INSERT)`, `Actualización (UPDATE)`, `Sin cambios`, `Duplicada en archivo`, `Incompatible`, `Conflicto de integridad`.
     - Mostrar comparativa lado a lado: valor actual vs valor propuesto para campos modificados.
  2. *Política de tratamiento de celdas vacías:*
     - Identificar campos vacíos que sobreescribirían datos existentes.
     - Permitir configurar la regla: `IGNORAR_VACIOS_CONSERVAR_ACTUAL` (predeterminada) vs `SOBREESCRIBIR_VACIAR_CAMPO` (solo con autorización expresa).
  3. *Exclusión selectiva y resumen de impacto:*
     - Permitir al usuario desmarcar o excluir filas específicas antes de ejecutar la importación.
     - Advertir si la importación intenta alterar identificadores críticos o relaciones activas.
     - Mostrar resumen consolidado del impacto antes de solicitar confirmación final.
- **Criterios de Aceptación:**
  - [ ] Ningún cambio se asienta en la base de datos hasta que el usuario confirme la simulación.
  - [ ] Campos vacíos en el archivo no borran información existente a menos que se autorice explícitamente.
  - [ ] Filas conflictivas pueden excluirse individualmente manteniendo el resto de la importación.
  - [ ] El resumen de la simulación coincide con el resultado final de la operación.
- **Dependencias:** F41-Task07, F41-Task01, F41-Task02.
- **Estado:** [ ] Pendiente

---
---
### [TASK-460] [F41-Task09] [P2] Centro de control y diagnóstico de importaciones masivas
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 10 (Consola de monitoreo, estadísticas y gestión de errores)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`getImportDiagnosticsDashboardData`)
  - `dashboard-direccion.html`, `js/config.js`
  - Hoja de Cálculo: `AuditoriaMigraciones`
- **Subcapacidades Relacionadas:** F41-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-10), E (E2E-41-12) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las importaciones se registran en `AuditoriaMigraciones`, pero no existe una consola centralizada que permita a Secretaría y Dirección consultar el historial de lotes, tasas de error por departamento, descargar registros rechazados o supervisar reversiones sin inspeccionar manualmente las hojas de cálculo.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Consola unificada de historial y métricas:*
     - Mostrar listado de importaciones con: archivo, usuario, fecha, departamento, total filas, exitosas, fallidas y estado (`completada`, `parcial`, `fallida`, `revertida`).
     - Filtros por estado, tipo de importación, usuario y periodo.
     - Métricas de duración, rendimiento y tasa de rechazos.
  2. *Diagnóstico granular y descarga de errores:*
     - Inspeccionar el detalle fila por fila de cualquier lote identificando causa exacta del error.
     - Permitir descargar un archivo Excel con las filas rechazadas y el motivo de error para su rápida corrección.
     - Mostrar botones de acción contextuales: `Reanudar lote`, `Revertir lote` o `Descargar errores`, habilitados únicamente cuando la operación sea aplicable y segura.
- **Criterios de Aceptación:**
  - [ ] Usuarios autorizados pueden consultar sus lotes de importación con filtros multicriterio.
  - [ ] Los administradores visualizan el historial institucional consolidado respetando roles.
  - [ ] Permite descargar las filas fallidas con el mensaje de error correspondiente.
  - [ ] Las acciones de reanudación y reversión solo están disponibles cuando el lote cumple las condiciones técnicas.
- **Dependencias:** F41-Task01, F41-Task02, F41-Task07.
- **Estado:** [ ] Pendiente

---
---
### [TASK-461] [F41-Task11] [P2] Catálogo institucional y administración de plantillas y formularios
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 11 (Gobernanza del catálogo de plantillas y ciclo de vida de versiones)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`manageSchoolDocumentTemplateCatalog`)
  - `backend/user-service/Code.gs` (`manageInstitutionalFormCatalog`)
  - Hojas de Cálculo: `PlantillasEscolares`, `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** F41-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-04) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La creación de formularios dinámicos y plantillas CUV carece de una consola de gobernanza centralizada para catalogar formatos por trámite o departamento, controlar versiones activas y evitar que la actualización de una plantilla altere retroactivamente documentos emitidos en periodos anteriores.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Catálogo centralizado y taxonomía:*
     - Organizar plantillas y formularios por trámite, departamento responsable y tipo documental.
     - Asignar responsables, vigencias y niveles de confidencialidad.
     - Permitir duplicar plantillas existentes para acelerar la creación de nuevas variantes.
  2. *Control de versiones y preservación histórica:*
     - Mantener versionado formal (`1.0`, `1.1`, `2.0`).
     - Permitir activar, suspender o archivar plantillas.
     - Una plantilla actualizada genera una nueva versión; los documentos emitidos previamente conservan su vínculo inmutable con la versión exacta de plantilla con la que fueron generados.
     - Plantillas inactivas dejan de estar disponibles para nuevas emisiones pero sus documentos históricos permanecen consultables y verificables mediante CUV.
     - Permitir compartir plantillas específicas entre departamentos bajo autorización formal.
- **Criterios de Aceptación:**
  - [ ] El catálogo permite organizar y filtrar plantillas por departamento y trámite.
  - [ ] Actualizar una plantilla crea una nueva versión sin alterar los documentos generados con versiones previas.
  - [ ] Todo documento oficial emitido identifica con precisión la versión de plantilla utilizada.
  - [ ] Plantillas desactivadas son excluidas de nuevos trámites pero mantienen vigentes sus documentos emitidos.
- **Dependencias:** F41-Task06, F41-Task08 y sistema de documentos institucionales.
- **Estado:** [ ] Pendiente

---
---

# BLOQUE P3: TAREAS COMPLEMENTARIAS Y OPTIMIZACIÓN
*Prioridad:* P3 (Baja prioridad / Optimizaciones complementarias)
*Total de tareas en este bloque:* 12 tareas.
*Alcance del Bloque:* Optimizaciones avanzadas de interfaz, marcas de agua dinámicas y portales de proveedores.

---
### [TASK-462] [ ] [F18-Task17] Implementar portal de proveedores para operaciones externas
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (F18-A01) y Sección G (P3)
- **Prioridad:** P3
- **Severidad/Clasificación:** Baja (Capacidad complementaria de autoservicio para proveedores externos)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `ProveedoresActivos`
  - `OrdenesCompra`
  - `CuentasPorPagarGastos`
- **Dependencias Expuestas:** `ProveedoresActivos`, `OrdenesCompra`, Control de acceso externo
- **Descripción del Alcance:**
  Habilitar un espacio web restringido para proveedores formalmente registrados donde puedan consultar las órdenes de compra emitidas a su nombre, confirmar o rechazar pedidos, adjuntar facturas digitales y verificar el estado de sus pagos.
  Requerimientos Funcionales Detallados:
  1. Acceso seguro y aislamiento de datos:
     - Crear credenciales de acceso restringido para proveedores validados.
     - Garantizar aislamiento estricto ABAC: un proveedor solo puede ver sus propias órdenes y facturas.
     - Permitir al proveedor cargar sus facturas en PDF y comprobantes de entrega, las cuales ingresan a la bandeja de revisión institucional sin contabilizarse automáticamente.
     - Permitir revocar el acceso externo en cualquier momento sin alterar el historial comercial.
- **Criterios de Aceptación:**
  - Un proveedor autenticado solo visualiza las órdenes de compra emitidas a su empresa.
  - Se bloquea cualquier intento de acceder a información de otros proveedores.
  - Las facturas cargadas por el proveedor quedan en estado `PendienteRevision` para validación interna.
- **Estado:** [ ] Pendiente

---
---
### [TASK-463] [ ] [F18-Task18] Incorporar procesos competitivos y licitaciones para adquisiciones de mayor cuantía
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (F18-A04) y Sección G (P3)
- **Prioridad:** P3
- **Severidad/Clasificación:** Baja (Capacidad complementaria para proyectos mayores de infraestructura o equipamiento)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `SolicitudesCompra`
  - `CotizacionesCompra`
  - Hoja `ProcesosLicitacion`
- **Dependencias Expuestas:** `SolicitudesCompra`, `CotizacionesCompra`, `F18-Task05`
- **Descripción del Alcance:**
  Para proyectos de alta cuantía (ej. construcción de pabellón, renovación completa de laboratorios), implementar un módulo de licitaciones públicas o privadas con bases técnicas, cronograma de apertura de pliegos y evaluación formal por comité evaluador.
  Requerimientos Funcionales Detallados:
  1. Convocatoria y evaluación por comités:
     - Publicar pliego de condiciones, requisitos técnicos y fechas límite de postulación.
     - Registrar apertura de pliegos de ofertas con separación de evaluación técnica y económica.
     - Emitir acta formal de adjudicación con ponderaciones y firmas del comité directivo.
- **Criterios de Aceptación:**
  - Se puede estructurar un proceso de licitación con fechas y requisitos obligatorios.
  - Se ponderan ofertas técnicas y económicas de acuerdo con las bases registradas.
  - La adjudicación genera automáticamente la orden de compra y el contrato correspondiente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-464] [ ] [F18-Task19] Incorporar captura asistida de datos de facturas mediante OCR
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (F18-A05) y Sección G (P3)
- **Prioridad:** P3
- **Severidad/Clasificación:** Baja (Capacidad complementaria de productividad en digitalización)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `CuentasPorPagarGastos`
  - Servicios de procesamiento de imágenes / Drive
- **Dependencias Expuestas:** `CuentasPorPagarGastos`, `F18-Task02`
- **Descripción del Alcance:**
  Evaluar la incorporación de un motor de reconocimiento óptico de caracteres (OCR) para precargar automáticamente datos de facturas físicas escaneadas o PDFs de proveedores (número de factura, RTN, subtotal, ISV, total), facilitando la captura manual y reduciendo errores tipográficos antes del Three-Way Matching.
  Requerimientos Funcionales Detallados:
  1. Extracción y revisión supervisada:
     - Cargar PDF o foto de la factura y extraer datos fiscales clave.
     - Presentar los datos extraídos en un formulario de revisión humana para su validación previa.
     - Prohibir taxativamente que un documento procesado por OCR se apruebe o contabilice automáticamente sin la confirmación de un operador contable autorizado.
- **Criterios de Aceptación:**
  - Se extraen de forma asistida los datos de facturas nítidas en PDF.
  - Los campos dudosos se resaltan para verificación manual obligatoria.
  - Ninguna factura se asienta en contabilidad sin la aprobación explícita del usuario.
- **Estado:** [ ] Pendiente

---

## TAREAS DE ASEGURAMIENTO Y CALIDAD (P0 - SUITE INTEGRAL DE REGRESIÓN DE COMPRAS)

---
---
### [TASK-465] [ ] [F19-Task15] Panel de control gerencial de inventarios, activos y mantenimiento
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E y Plan de Trabajo F19-15
- **Prioridad:** P3
- **Severidad/Clasificación:** Baja (Analítica gerencial, toma de decisiones estratégicas, indicadores en tiempo real y reportería ejecutiva)
- **Archivos Involucrados:**
  - `js/accounting.js`
  - `dashboard-contabilidad.html`
  - `backend/accounting-service/Code.gs` (nueva función `getInventoryAssetsExecutiveDashboard`)
  - `InventariosKardex`
  - `ActivosPatrimoniales`
  - `MantenimientoOrdenes`
- **Dependencias Expuestas:** `F19-Task04`, `F19-Task07`, `F19-Task08`, `F19-Task13`
- **Descripción del Alcance:**
  La interfaz ofrece listados tabulares operativos pero carece de un panel consolidado de control directivo con métricas gráficas e indicadores financieros del patrimonio y suministros institucionales.
  Requerimientos Funcionales Detallados:
  1. Indicadores ejecutivos consolidados:
