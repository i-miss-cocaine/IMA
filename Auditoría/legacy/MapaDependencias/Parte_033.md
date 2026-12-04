### ACCOUNTING
| Acción | Consumidor/callsite | Dispatcher (línea) | Handler (línea) | Hojas literales | Persistencia/efectos observados |
|---|---|---:|---|---|---|
| `assignAssetCustody` | js/accounting.js:604 | 772 | assignAssetCustody (9885) | ActivosPatrimoniales,AsignacionesActivos | LockService,SpreadsheetApp,getOrCreateSheet,getDataRange,setValue,appendRow |
| `confirmTransferReceipt` | js/accounting.js:2032 | 693 | confirmTransferReceipt (13286) | TransferenciasInventario | LockService,SpreadsheetApp,getOrCreateSheet,getDataRange,setValue |
| `deliverMaterialRequisition` | js/accounting.js:472 | 697 | deliverMaterialRequisition (13503) | MaterialesSolicitudes | SpreadsheetApp,getOrCreateSheet,getDataRange,setValue |
| `getAdmissionFinancialStatus` | js/student.js:353 | 639 | getAdmissionFinancialStatus (2339) | CargosEstudiante,ComprobantesPago | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getAssetDisposals` | js/accounting.js:811 | 704 | getAssetDisposals (13840) | BajasBienes | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getAssetItems` | js/accounting.js:537 | 771 | getAssetItems (9847) | ActivosPatrimoniales | SpreadsheetApp,getOrCreateSheet,getDataRange,setValues |
| `getBibliographicWorks` | js/accounting.js:1422 | 759 | getBibliographicWorks (9063) | BibliotecaCatalogoObras,BibliotecaEjemplares | SpreadsheetApp,getOrCreateSheet,getDataRange,setValues |
| `getDigitalResources` | js/accounting.js:1728 | 769 | getDigitalResources (9749) | RecursosDigitalesBiblioteca | SpreadsheetApp,getOrCreateSheet,getDataRange,setValues |
| `getInventoryKardex` | js/accounting.js:188 | 675 | getInventoryKardex (6164) | InventariosKardex | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getInventoryTransfers` | js/accounting.js:1944 | 694 | getInventoryTransfers (13405) | TransferenciasInventario | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getLibraryIncidents` | js/accounting.js:1668 | 767 | getLibraryIncidents (9659) | BibliotecaIncidencias | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getLibraryLoans` | js/accounting.js:1534 | 763 | getLibraryLoans (9429) | BibliotecaPrestamos | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getLibraryReservations` | js/accounting.js:1610 | 765 | getLibraryReservations (9550) | BibliotecaReservas | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getMaintenanceOrders` | js/accounting.js:703 | 702 | getMaintenanceOrders (13758) | MantenimientoOrdenes | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getMaterialRequisitions` | js/accounting.js:425 | 696 | getMaterialRequisitions (13475) | MaterialesSolicitudes | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getOvertimeRequests` | js/teacher.js:7827 | 670 | getOvertimeRequests (13035) | AprobacionHorasExtras | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getWarehouseLocations` | js/accounting.js:347 | 691 | getWarehouseLocations (13109) | AlmacenesUbicaciones | SpreadsheetApp,getOrCreateSheet,getDataRange,setValues |
| `manageAssetItem` | js/accounting.js:591 | 770 | manageAssetItem (9793) | ActivosPatrimoniales | SpreadsheetApp,getOrCreateSheet,getDataRange,setValues,appendRow |
| `manageLibraryBook` | js/accounting.js:1483 | 760 | manageLibraryBook (9150) | BibliotecaEjemplares,BibliotecaCatalogoObras | SpreadsheetApp,getOrCreateSheet,getDataRange,setValues,appendRow |
| `manageMaintenanceOrder` | js/accounting.js:751 | 701 | manageMaintenanceOrder (13667) | MantenimientoOrdenes,TransporteVehiculos | SpreadsheetApp,getOrCreateSheet,getDataRange,setValue,appendRow |
| `manageWarehouseLocation` | js/accounting.js:395 | 690 | manageWarehouseLocation (13072) | AlmacenesUbicaciones | SpreadsheetApp,getOrCreateSheet,getDataRange,setValue,appendRow |
| `processLibraryLoan` | js/accounting.js:1496<br>js/accounting.js:1583 | 762 | processLibraryLoan (9296) | BibliotecaEjemplares,BibliotecaPrestamos | LockService,SpreadsheetApp,getOrCreateSheet,getDataRange,setValue,appendRow |
| `recordInventoryMovement` | js/accounting.js:285 | 674 | recordInventoryMovement (6050) | InventariosKardex | LockService,SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow |
| `registerAssetDisposal` | js/accounting.js:861 | 703 | registerAssetDisposal (13790) | BajasBienes,ActivosPatrimoniales | SpreadsheetApp,getOrCreateSheet,appendRow,getDataRange,setValue |
| `reserveLibraryBook` | js/accounting.js:1508 | 764 | reserveLibraryBook (9461) | BibliotecaEjemplares,BibliotecaReservas | LockService,SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow |
| `returnAssetCustody` | js/accounting.js:624 | 773 | returnAssetCustody (9961) | ActivosPatrimoniales,AsignacionesActivos | LockService,SpreadsheetApp,getOrCreateSheet,getDataRange,setValue |
| `reviewOvertimeRequest` | js/teacher.js:7861 | 669 | reviewOvertimeRequest (12988) | AprobacionHorasExtras | SpreadsheetApp,getOrCreateSheet,getDataRange,setValue |
| `transferInventoryStock` | js/accounting.js:2007 | 692 | transferInventoryStock (13140) | InventariosKardex,TransferenciasInventario | LockService,SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow |

### 3. Consumidores adicionales y llamadas no incluidas en los cuatro controladores principales
- js/auth.js: USER getGameStats, mergeGuestData, loginUser, registerUser (dos callsites); js/config.js: ACADEMIC getAcademicConfig/getInstitutionalCatalog; js/developer.js: USER getStructuredLogs; js/exam.js: EXAM getExamQuestions/submitExam y USER recordAnalytics; js/games-adapter.js y js/quizpro.js: USER recordAnalytics/saveGameResult/getGlobalTop/getGameStats; js/index-ui.js: USER getNews; js/results.js: EXAM getExamResult.
- js/ui-common.js SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67: 19 callsites; 18 USER (updateUserProfile, getUserSettings, getProviderIntegrations, sendChannelNotificationTest, saveUserSettings, saveVisualPaletteProposal, approveVisualPaletteProposal, getActiveVisualPalette, submitProblemTicket, getProblemTickets [dos], replyProblemTicket, updateTicketStatus [dos], acceptLegalDocument, searchGlobalOmnibox, getUserDynamicDashboardConfig) y 1 ACCOUNTING getPolicyAcceptances (línea 4301). Estos 19 callsites están incluidos en el total 262.
- dashboard-recursos-humanos.html SHA 406bedbae5a5bb3b5c03e4ea7aaa95ed68aea8ee: 25 callsites ACCOUNTING; createEmployeeRecord:993; manageInterviewSchedule:1028; calculatePayrollPeriod:1062; managePerformancePeriod:1136; managePerformanceCriteria:1169; managePerformanceEvaluation:1212; manageTrainingCourse:1309; manageTrainingEnrollment:1348; manageProfessionalDevelopmentPlan:1386; manageLaborIncident:1476; manageDisciplinaryMeasure:1517; manageStaffingNeeds:1603; manageWorkShiftAndSubstitution:1687/1726; getPerformanceEvaluations:1848; getEmployeeTrainingHistory:1921; getLaborIncidentsHistory:1994; getStaffingNeedsPlanning:2049; getWorkShiftsAndSubstitutionsHistory:2101; getEmployeeSelfServicePortal:2160; runHRIntegrationAndRegressionTests:2250; verifyLaborAndTaxInformation:2297; getEmployeeRecords:2363; getEmployeeContractAlerts:2393; getLeaveVacationRequests:2400.

### 4. Wrappers dinámicos, delegación y contratos sin ruta
- js/api.js fetchApi(service, action, payload) es el transporte común; los parámetros service/action pueden ser dinámicos. checkAllMicroservicesHealth usa ping contra SERVICE_REGISTRY; logStructuredEvent usa service variable con action recordStructuredLog; createBackup elige USER o ACADEMIC y envía createSpreadsheetBackup.
- Contratos de desarrollador activos: js/developer.js llama getBackupsList (api.js:299), createBackup/createSpreadsheetBackup (api.js:289–295), restoreSpreadsheetBackup (api.js:302–306), runSystemMaintenance (api.js:309–311) y exportSchoolYearArchive (api.js:334–341). Los dispatchers actuales no exponen esos nombres; ACADEMIC sí tiene createSystemBackup/listSystemBackups/restoreSystemBackup, pero no son alias demostrados de createSpreadsheetBackup/getBackupsList/restoreSpreadsheetBackup. No se declara equivalencia funcional.
- Otros wrappers ACADEMIC sin dispatcher/handler comprobado: createOrUpdateStudyGuide, getStudyGuides, toggleStudyGuideStatus y recordStudentAttendance; no se encontraron consumidores directos en los controladores inspeccionados. getStudentAttendanceSummary sí tiene handler y dispatcher. exportSchoolYearArchive sí tiene consumidor en js/developer.js:523, pero carece de ruta ACADEMIC.
- recordStructuredLog es un wrapper genérico sin dispatcher identificado y sin caller frontend activo localizado; queda catalogado como wrapper huérfano/no verificado, no como endpoint operativo.
- USER recibe initiateResumableUpload, getUploadProgress, cancelUploadSession, readLegacyDocument y getMultiPartFolderFiles y los delega a TASK mediante delegateToTaskService. TASK dispone de handlers de carga/lectura; la delegación usa JSON plano por UrlFetchApp, no envelope firmado; TASK no verifica InterServiceEnvelope. Conservar AUD-NG-083/AUD-NG-174; no duplicar.
- ACADEMIC getInstitutionalReportCatalog se despacha a getAcademicInstitutionalReportCatalog (handler existente). En cambio generateInstitutionalReport se despacha a una función inexistente en ACADEMIC; existe una función homónima en USER, pero no hay delegación documentada desde ACADEMIC.

### 5. Dispatchers sin handler y hallazgos vinculados
- AUD-NG-359 / TASK-688: USER despacha purgeSecurityCaches, dispatchSecurityEvent, processSecurityEventQueue y getSecurityEventsQueue sin definiciones locales; ACADEMIC despacha generateInstitutionalReport sin handler local; TASK despacha generateAcademicArchiveZip sin handler. En USER, dispatchSecurityEvent también es invocado por manageAccountState después de persistir, por lo que el fallo puede producir respuesta de error tras mutación. TASK-688 conserva ID y alcance, se amplía con la lista confirmada.
- AUD-NG-358 / TASK-687: ampliar el contrato sin dispatcher para incluir createSpreadsheetBackup (USER/ACADEMIC), getBackupsList, restoreSpreadsheetBackup y runSystemMaintenance (USER), exportSchoolYearArchive, createOrUpdateStudyGuide, getStudyGuides, toggleStudyGuideStatus y recordStudentAttendance (ACADEMIC). Distinguir wrappers con consumidor activo de wrappers declarados sin consumidor; no implementar ni retirar durante TASK-638.
- Hallazgos de autorización y persistencia AUD-NG-368..373 permanecen en TASK-636/TASK-685; esta matriz no los duplica ni intenta corregirlos. Se mantienen AUD-NG-356/357/358/359 y AUD-NG-001/002/083/174/323/354/355 según sus expedientes.

### 6. Endpoints, configuración y evidencia externa
- SERVICE_URLS declara URLs con forma de deployment para USER, ACADEMIC, TASK y EXAM; ACCOUNTING y DEVELOPER conservan valores placeholder. La configuración es evidencia de texto versionado, no prueba de deployment, autorización, Script Properties ni disponibilidad. DEVELOPER no tiene llamadas fetchApi literales detectadas.
- USER, ACADEMIC y ACCOUNTING tienen respuesta ping inline en doPost; TASK/EXAM exponen doGet de salud, pero no se presume que el health-check genérico por POST sea equivalente para todos los servicios. El health check que omite ACCOUNTING permanece vinculado a AUD-NG-323.
- No se accedió a consolas Apps Script, Script Properties, permisos Drive, despliegues ni datos productivos. No se declara funcional ningún endpoint por el mero hecho de existir URL/case/handler. El mapa etiqueta como «estático», «delegado», «sin dispatcher», «handler ausente», «placeholder» o «deployment no verificado» según corresponda.

### 7. Dictamen TASK-638 frente a criterios originales
- Cada clase de dependencia explícita solicitada (HTML script/link, CSS, recursos, JS, JSON, Apps Script, rutas, llamadas, contratos, consumidores/proveedores, persistencia y servicios externos) tiene inventario previo y/o matriz actualizada con origen y destino identificables.
- Rutas dinámicas y wrappers se documentan con su destino exacto o se marcan expresamente sin dispatcher/no verificados; las referencias relativas y sensibles a mayúsculas se mantienen en las tablas de inventario C1.289–C1.293. Ninguna URL declarativa se presenta como deployment probado.
- Hallazgos accionables se vinculan a tareas existentes TASK-636, TASK-685, TASK-687 y TASK-688; no se crearon IDs duplicados. Las anomalías documentales se registran como limitaciones, no como auditorías recursivas.
- **Dictamen:** se satisface el alcance de documentación y trazabilidad estática de TASK-638. Puede pasar a Completada como tarea de inventario/documentación; ello no cierra TASK-636/685/687/688, no corrige defectos de producto y no certifica despliegues ni pruebas runtime/beta.
- Pruebas ejecutadas: lectura estática de callsites, dispatchers, handlers, helpers, hojas/Drive, rutas, wrappers, árbol e inventario; verificación de SHA de los servicios/controladores indicados. No ejecutadas: Node, navegador, HTTP, Apps Script, Drive/Sheets productivos, pruebas multiusuario, integración/E2E y verificación de deployments/Script Properties.
===============================================================================


## C1.302 — Propiedad de símbolos, redefiniciones y ciclos (TASK-639)

### Cobertura
Se inspeccionaron estáticamente los 24 archivos JS y los 6 Code.gs del inventario C1.301. El inventario de dependencias de HTML/script y los dispatchers de C1.301 se reutilizan como evidencia vigente; no se repitió TASK-638.

### Frontend — símbolos compartidos y propietarios
| Símbolo | Propietarios observados | Consumidor/colisión | Resultado |
|---|---|---|---|
| openClassroomManagerModal | js/secretary.js:657; js/teacher.js:2521 | ambos módulos asignan window.*; dashboards con ambos scripts quedan con la última asignación | colisión confirmada |
| openAcademicLoadPlanningModal | js/secretary.js:766; js/teacher.js:2436 | dashboards Secretaría/Dirección | colisión confirmada |
| refreshAcademicPlanningData | js/secretary.js:774; js/teacher.js:2455 | dashboard-secretaria.html:540; dashboard-direccion.html:397 | colisión confirmada |
| openAcademicAnalyticsModal | js/secretary.js:808; js/teacher.js:2279 | consumidor HTML directo no localizado en dashboards muestreados | colisión confirmada; consumidor adicional no verificado |
| GamesAdapter | fallback js/config.js; implementación js/games-adapter.js | index.html carga config antes del adaptador principal | fallback intencional, no hallazgo |

### Backend — redefiniciones globales confirmadas
| Servicio/archivo | Símbolo | Líneas | Consumidor |
|---|---|---:|---|
| TASK | normalizeString | 9, 1209 | handlers TASK |
| TASK | uploadChunk | 795, 1967 | doPost:394 |
| ACCOUNTING | manageTransportRoute | 15699, 16744 | doPost:775 |
| USER | getIdempotencyPayloadSignature | 209, 1299 | checkAndRegisterIdempotencyKey / doPost |
| USER | getNews | 3116, 5574 | doPost:1408 |
| USER | getInstitutionalAnnouncements | 3817, 5684 | doPost:1435 |
| USER | createInstitutionalAnnouncement | 3848, 5784 | doPost:1436 |
| USER | submitAnnouncementReceiptConfirmation | 3873, 5901 | doPost:1437 |
| USER | getAnnouncementReadReport | 3895, 5934 | doPost:1438 |

No se cuentan como colisiones globales parseSafeDate y recordTest, porque las declaraciones detectadas están anidadas en funciones/suites distintas.

### Helpers repetidos entre servicios aislados
Se registran como contratos compartidos con propietario por proyecto: normalizeString, getOrCreateSheet, logStructuredEvent, computeHmacSignature, getAuthTokenSecret, verifySessionToken, validateContextualAccess, validateRolePermission, getDynamicPermissionsForRole, hasActiveDelegationForAction, getIdempotencyPayloadSignature, checkAndRegisterIdempotencyKey, saveIdempotentResult, createInterServiceEnvelope y verifyInterServiceEnvelope. No hay colisión de runtime entre deployments independientes; existe riesgo de deriva contractual. Hallazgo AUD-NG-376 / TASK-693.

