  Requerimientos Funcionales Detallados:
  1. Validaciones previas indispensables:
     - Validar la existencia disponible en el almacén y ubicación de origen antes de autorizar cualquier movimiento.
     - Comprobar que: el artículo exista en el catálogo, el almacén de origen esté activo, el almacén de destino esté activo, la ubicación de origen corresponda al almacén indicado, la cantidad solicitada sea estrictamente mayor a cero, exista suficiente stock disponible no reservado, el artículo y su unidad de medida sean compatibles con la operación, y que origen y destino no sean idénticos.
  2. Identificador único y correlación documental:
     - Generar un identificador único de transferencia (`TRF-...`) que relacione los movimientos de salida del origen y entrada al destino.
  3. Ciclo de vida y estados de transferencia:
     - `Borrador`, `PendienteAprobacion`, `EnTransito`, `RecibidaTotal`, `RecibidaParcial`, `Rechazada`, `Cancelada`.
     - Para transferencias que requieran confirmación de recepción física, las existencias deben colocarse en estado `EnTransito` y no figurar como disponibles en el destino hasta la confirmación de recepción por el custodio receptor.
  4. Discrepancias en recepción y atomicidad:
     - Permitir registrar diferencias justificadas entre la cantidad despachada y la cantidad efectivamente recibida.
     - Control transaccional y reversión lógica de operaciones fallidas para impedir movimientos huérfanos.
     - Control de concurrencia para evitar transferencias simultáneas que superen las existencias locales disponibles.
- **Comportamiento Esperado:**
  Una transferencia de 10 unidades desde una bodega con 8 unidades disponibles debe ser rechazada inmediatamente antes de registrar cualquier movimiento. Una transferencia válida conserva la trazabilidad desde el despacho en origen hasta la recepción conforme en destino.
- **Criterios de Aceptación:**
  - Se valida el saldo específico de la ubicación de origen antes de operar.
  - No se producen salidas parciales ni saldos negativos por errores de validación.
  - Se registran correctamente las existencias en tránsito entre dependencias.
  - Se confirma la recepción física y se documentan discrepancias.
  - Salida y entrada comparten identificador de transferencia y trazabilidad.
  - No existen movimientos huérfanos bajo fallos o interrupciones de red.
  - Se garantiza integridad y bloqueo transaccional bajo solicitudes concurrentes.
- **Estado:** [X] Completado

---

## TAREAS DE ALTA PRIORIDAD (P1 - CAPACIDADES CONTABLES, DEPRECIACIÓN, CATÁLOGO MAESTRO, MANTENIMIENTO PREVENTIVO Y VALORACIÓN)

---
---
### [TASK-022] [X] [F19-Task20] Implementar suite automatizada de pruebas y regresión integral de inventario y activos
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección G (P0), Sección F y Plan de Trabajo F19-20
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Aseguramiento continuo de integridad en recursos físicos, bodegas multialmacén y balances contables)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Todas las tareas de la Fase 19 (`F19-Task01` a `F19-Task19`), suites de pruebas del ecosistema institucional
- **Descripción del Alcance:**
  Implementar la suite integral automatizada `runPhase19InventoryAndAssetsRegressionSuite` que valide de manera continua el ciclo completo de inventarios multialmacén, transferencias, catálogo maestro, asignaciones y devoluciones de activos, planes preventivos, repuestos de mantenimiento, cálculo de depreciaciones, valoración económica y asientos contables por partida doble.
  Requerimientos Funcionales Detallados:
  1. Batería obligatoria de pruebas de aceptación (PT19-01 a PT19-20):
     * PT19-01: Entrada en dos almacenes -> Existencias calculadas independientemente sin mezclar saldos.
     * PT19-02: Salida superior al disponible en la bodega -> Operación bloqueada con excepción descriptiva.
     * PT19-03: Transferencia sin stock suficiente en origen -> Rechazo inmediato sin movimientos huérfanos.
     * PT19-04: Transferencia válida -> Salida en origen, entrada en destino y correlación documental idéntica.
     * PT19-05: Devolución de activo en buen estado -> Custodia cerrada y activo en estado `available`.
     * PT19-06: Devolución con daño físico -> Activo en estado `maintenance` y generación de orden técnica.
     * PT19-07: Depreciación mensual lineal -> Cálculo exacto y asiento contable balanceado por partida doble.
     * PT19-08: Intento de depreciación duplicada para el mismo período -> Bloqueo automático.
     * PT19-09: Consumo departamental de materiales -> Gasto imputado al centro de costo correspondiente.
     * PT19-10: Transferencia interna entre bodegas -> Movimiento de stock sin reconocimiento erróneo de gasto.
     * PT19-11: Despacho de lote vencido -> Bloqueo automático del consumo.
     * PT19-12: Despacho automático FEFO -> Selección prioritaria del lote con caducidad más cercana.
     * PT19-13: Consulta por código QR de activo -> Retorno exacto del expediente patrimonial y custodio.
     * PT19-14: Mantenimiento preventivo completado -> Proyección automática de la siguiente fecha del ciclo.
     * PT19-15: Repuestos utilizados en mantenimiento -> Descuento atómico y exacto en el Kardex.
     * PT19-16: Baja patrimonial de activo -> Expediente histórico preservado y asiento contable de baja asentado.
     * PT19-17: Conteo físico con discrepancia -> Conciliación y generación de ajuste trazable.
     * PT19-18: Solicitudes simultáneas concurrentes -> Control mediante `LockService` sin sobreasignación ni saldos negativos.
     * PT19-19: Matriz de permisos RBAC -> Operaciones administrativas bloqueadas para roles sin privilegios.
     * PT19-20: Reporte de inventario valorizado -> Conciliación monetaria matemática con el libro mayor.
  2. No regresión del ecosistema:
     - Garantizar que la ejecución de la suite no altere registros de producción ni las 53 pruebas de regresión previas de las Fases 9, 10, 11, 15, 16, 17 y 18.
- **Criterios de Aceptación:**
  - El 100% de las 20 pruebas transversales (PT19-01 a PT19-20) se ejecutan con resultado satisfactorio (`PASS`).
  - No existen desbalances contables (`totalDebe === totalHaber` en todos los asientos generados).
  - No se generan saldos negativos de inventario bajo ninguna circunstancia.
  - La suite de regresión previa (53/53 pruebas) se mantiene aprobada al 100%.
- **Estado:** [X] Completado

---

# PENDIENTES - FASE 20: BIBLIOTECA INSTITUCIONAL Y RECURSOS EDUCATIVOS

## TAREAS CRÍTICAS (P0 - INTEGRIDAD DEL CATÁLOGO, CIRCULACIÓN, PREVENCIÓN DE ERRORES 500 Y CONCURRENCIA)

---
---
### [TASK-023] [X] [F20-Task01] Implementación de funciones backend faltantes para biblioteca
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E (Defecto 1), Sección G y Plan de Trabajo P0
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Funciones cableadas en enrutador doPost y ROLE_PERMISSIONS pero no declaradas, originando errores fatales de ejecución ReferenceError)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `reserveLibraryBook`, `getLibraryReservations`, `recordLibraryIncident`, `getLibraryIncidents`, `manageDigitalResource`, `getDigitalResources`)
  - `BibliotecaReservas`
  - `BibliotecaIncidencias`
  - `RecursosDigitalesBiblioteca`
- **Dependencias Expuestas:** `BibliotecaReservas`, `BibliotecaIncidencias`, `RecursosDigitalesBiblioteca`, `ROLE_PERMISSIONS`
- **Descripción del Alcance:**
  Los endpoints `reserveLibraryBook`, `getLibraryReservations`, `recordLibraryIncident`, `getLibraryIncidents`, `manageDigitalResource` y `getDigitalResources` están registrados en `ROLE_PERMISSIONS` y en el despachador `doPost` de `Code.gs`, pero no tienen ninguna implementación JavaScript en el backend. Cuando el frontend invoca cualquiera de estas acciones, el servidor arroja un error crítico de función no declarada.
  Requerimientos Funcionales Detallados:
  1. Implementación de Reservas y Listas de Espera:
     - `reserveLibraryBook`: registrar solicitudes de reserva en `BibliotecaReservas` (`ReservaID`, `EjemplarID`, `UserId`, `FechaSolicitud`, `FechaExpiracion`, `EstadoReserva`, `Observaciones`). Validar que el ejemplar se encuentre actualmente en préstamo y que el usuario no tenga ya una reserva activa para la misma obra.
     - `getLibraryReservations`: consultar y filtrar reservas por `userId`, `ejemplarId` o `estadoReserva` (`Pendiente`, `Asignada`, `Completada`, `Cancelada`, `Expirada`).
  2. Implementación de Incidencias y Daños Bibliotecarios:
     - `recordLibraryIncident`: registrar reportes de deterioro, pérdida o páginas rotas en `BibliotecaIncidencias` (`IncidenciaID`, `PrestamoID`, `EjemplarID`, `UserId`, `TipoIncidencia`, `Descripcion`, `Estado`, `Resolucion`, `Observaciones`). Si la incidencia es grave o pérdida, actualizar el estado del ejemplar a `damaged` o `lost` en `BibliotecaEjemplares`.
     - `getLibraryIncidents`: consultar y filtrar incidencias por ejemplar, usuario o estado.
  3. Implementación de Recursos Educativos Digitales:
     - `manageDigitalResource`: registrar o actualizar materiales en `RecursosDigitalesBiblioteca` (`RecursoID`, `Titulo`, `AutorColaboradores`, `Categoria`, `FormatoUrl`, `NivelPermisosJSON`, `Estado`, `Observaciones`). Validar formato y URL autorizada.
     - `getDigitalResources`: consultar recursos filtrando por categoría y nivel de permisos del usuario.
- **Criterios de Aceptación:**
  - Invocar desde el frontend o mediante API cualquiera de las 6 funciones y recibir una respuesta exitosa (`status: "success"`) con persistencia en su respectiva hoja.
  - Al reservar un libro prestado, se genera la reserva con fecha de expiración y orden de lista de espera.
  - Al reportar una incidencia de extravío, el libro deja de figurar como disponible en el catálogo.
  - La consulta de recursos digitales devuelve los materiales activos respetando los permisos del rol.
- **Estado:** [X] Completado

---
---
### [TASK-024] [X] [F20-Task02] Conexión y activación del módulo de Biblioteca en la interfaz institucional
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E (Defecto 2), Sección G y Plan de Trabajo P0
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Código de frontend huérfano, falta de navegación en dashboards y operatividad de la interfaz)
- **Archivos Involucrados:**
  - `dashboard-contabilidad.html`
  - `dashboard-director.html`
  - `js/accounting.js` (`switchTab`, `renderBibliotecaModule`)
- **Dependencias Expuestas:** `js/accounting.js`, `dashboard-contabilidad.html`, `F20-Task01`
- **Descripción del Alcance:**
  La función `renderBibliotecaModule` está completamente codificada en `js/accounting.js` (con 5 subpestañas: Catálogo & Ejemplares, Préstamos, Reservas, Incidencias, Recursos Digitales), pero no existe el caso `else if (tab === 'biblioteca')` en la función `switchTab` de navegación ni existe un botón en `dashboard-contabilidad.html` para acceder a ella, dejando el módulo inaccesible para los operadores escolares.
  Requerimientos Funcionales Detallados:
  1. Habilitación de la pestaña en `dashboard-contabilidad.html`:
     - Agregar el botón de acceso visual "Biblioteca" con icono representativo (`fas fa-book-reader`) en la barra de navegación de módulos de contabilidad/administración.
  2. Enrutamiento en `switchTab`:
     - Incorporar en `window.switchTab` el bloque para ejecutar `renderBibliotecaModule(container)` cuando `tab === 'biblioteca'`.
  3. Conexión de subpestañas operativas:
     - Asegurar la interacción fluida entre las subpestañas (`libros`, `prestamos`, `reservas`, `incidencias`, `digitales`) con carga reactiva de datos del backend.
- **Criterios de Aceptación:**
  - Al hacer clic en el botón "Biblioteca" del dashboard, se despliega la interfaz del módulo sin errores de consola.
  - Se puede navegar entre las 5 subpestañas y cada una carga sus datos correspondientes desde Google Sheets.
  - Los formularios de registro y modales de préstamo operan de forma interactiva y notifican al usuario.
- **Estado:** [X] Completado

---
---
### [TASK-025] [X] [F20-Task03] Normalización relacional del catálogo: separación entre Obras y Ejemplares
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E (Defecto 3), Sección C y Plan de Trabajo P0
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Normalización de datos bibliográficos, modelo FRBR/RDA y prevención de duplicidad de obras)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`manageLibraryBook`, `getLibraryBooks`, nuevas funciones `manageBibliographicWork`, `getBibliographicWorks`)
  - Hoja `BibliotecaCatalogoObras`
  - `BibliotecaEjemplares`
  - `js/accounting.js`
- **Dependencias Expuestas:** `BibliotecaEjemplares`, `BibliotecaPrestamos`, `F20-Task01`
- **Descripción del Alcance:**
  La hoja `BibliotecaEjemplares` almacena en una sola fila el título, autor, ISBN y categoría junto con el identificador del ejemplar físico (`EjemplarID`). Si la biblioteca adquiere 10 copias de un mismo libro, se deben duplicar 10 veces todos los metadatos bibliográficos, provocando inconsistencias ante correcciones editoriales.
  Requerimientos Funcionales Detallados:
  1. Hoja maestra `BibliotecaCatalogoObras`:
     - Almacenar los metadatos bibliográficos de la obra: `ObraID`, `IsbnCodigo`, `Titulo`, `Subtitulo`, `AutoresJSON`, `Editorial`, `EdicionAno`, `Idioma`, `Categoria`, `MateriaAcademica`, `NivelEducativo`, `PortadaUrl`, `Descripcion`, `PalabrasClave`, `EstadoObra`.
  2. Reestructuración de `BibliotecaEjemplares`:
     - Almacenar las copias físicas individuales vinculadas a la obra: `EjemplarID`, `ObraID`, `CodigoBarrasQR`, `UbicacionFisica` (Edificio/Estante/Nivel), `CondicionFisica` (`Nuevo`, `Bueno`, `Deteriorado`), `EstadoDisponibilidad` (`available`, `on_loan`, `reserved`, `maintenance`, `lost`, `disposed`), `Observaciones`.
  3. Consultas consolidadas:
     - Al consultar una obra, mostrar la ficha bibliográfica única con el desglose de cuántos ejemplares existen en total, cuántos están disponibles en estantería y cuántos están prestados o en mantenimiento.
- **Criterios de Aceptación:**
  - Se puede registrar una obra bibliográfica una sola vez y asociarle múltiples ejemplares físicos independientes.
  - Modificar los datos de la obra (ej. corregir nombre de la editorial) actualiza la ficha global sin tocar los registros de préstamos de sus ejemplares.
  - Cada ejemplar físico mantiene su propio estado de disponibilidad y ubicación física aislada.
- **Estado:** [X] Completada

---
---
### [TASK-026] [X] [F20-Task04] Control de políticas de circulación, límites de préstamo y bloqueo por mora
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E (Defecto 4), Sección C y Plan de Trabajo P0
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Políticas institucionales de circulación, límites por rol escolar y prevención de retención indebida de libros)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`processLibraryLoan`, `getLibraryLoans`)
  - `BibliotecaPrestamos`
  - Hoja `BibliotecaPoliticasCirculacion`
- **Dependencias Expuestas:** `BibliotecaPrestamos`, `BibliotecaEjemplares`, `ROLE_PERMISSIONS`
- **Descripción del Alcance:**
  `processLibraryLoan` aplica una fecha fija de devolución a 7 días sin importar el perfil del usuario, y no valida cuántos libros tiene prestados actualmente, permitiendo que un alumno retire cantidades excesivas de material sin devolver los anteriores.
  Requerimientos Funcionales Detallados:
  1. Políticas de circulación configurables por rol:
