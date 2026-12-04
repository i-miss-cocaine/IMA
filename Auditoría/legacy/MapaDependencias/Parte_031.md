### TASK
| Acción | Consumidor/callsite | Dispatcher (línea) | Handler (línea) | Hojas literales | Persistencia/efectos observados |
|---|---|---:|---|---|---|
| `closeAcademicYear` | js/teacher.js:2915 | 412 | closeAcademicYear (524) | Tareas,Entregas,Log_Cierres | SpreadsheetApp,getSheetOrThrow,getSheetByName,getOrCreateSheet,getDataRange,DriveApp,setTrashed,deleteRow,appendRow |
| `createPost` | js/teacher.js:1962 | 416 | createPost (1563) | PublicacionesAnuncios | SpreadsheetApp,getOrCreateSheet,appendRow |
| `createStudyMaterial` | js/teacher.js:1978 | 420 | createStudyMaterial (1665) | MaterialesEducativos | SpreadsheetApp,getOrCreateSheet,appendRow |
| `createTask` | js/teacher.js:4740 | 385 | createTask (447) | Tareas | SpreadsheetApp,getSheetOrThrow,appendRow |
| `deleteFile` | js/student.js:2057<br>js/student.js:2504 | 396 | deleteFile (1049) | helper/dinámica | DriveApp,setTrashed |
| `getAllStudentProjects` | js/teacher.js:4827 | 410 | getAllStudentProjects (1407) | helper/dinámica | DriveApp |
| `getAllTasks` | js/teacher.js:3015<br>js/teacher.js:3315<br>js/teacher.js:3627<br>js/teacher.js:4594 | 402 | getAllTasks (1177) | Tareas | SpreadsheetApp,getSheetOrThrow,getDataRange |
| `getPosts` | js/student.js:769 | 415 | getPosts (1526) | PublicacionesAnuncios | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getStudentTasks` | js/student.js:1228 | 392 | getStudentTasks (613) | Tareas,Entregas | SpreadsheetApp,getSheetOrThrow,getDataRange |
| `getStudyMaterials` | js/student.js:807 | 419 | getStudyMaterials (1632) | MaterialesEducativos | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getSubmissionDocumentPreviewUrl` | js/teacher.js:1207 | 386 | getSubmissionDocumentPreviewUrl (2367) | helper/dinámica | DriveApp |
| `getTeacherActivity` | js/teacher.js:3017<br>js/teacher.js:3525<br>js/teacher.js:3610<br>js/teacher.js:4596 | 401 | getTeacherActivity (1119) | Usuarios,Tareas,Entregas | SpreadsheetApp,getSheetOrThrow,getDataRange |
| `loadProject` | js/teacher.js:4870 | 409 | loadProject (1371) | pseudocode | SpreadsheetApp,getSheetOrThrow,getDataRange,DriveApp |
| `submitAssignment` | js/student.js:2572 | 397 | submitAssignment (892) | Entregas,EntregasVersiones,Tareas | SpreadsheetApp,getSheetOrThrow,getOrCreateSheet,appendRow,getDataRange,setValues |
| `uploadFile` | js/student.js:2361<br>js/student.js:2388 | 393 | uploadFile (704) | Usuarios,Tareas | SpreadsheetApp,getSheetOrThrow,getDataRange,DriveApp,createFile |

### EXAM
| Acción | Consumidor/callsite | Dispatcher (línea) | Handler (línea) | Hojas literales | Persistencia/efectos observados |
|---|---|---:|---|---|---|
| `closePeriodGradebook` | js/teacher.js:5417 | 385 | closePeriodGradebook (1832) | CierresPeriodos | SpreadsheetApp,getOrCreateSheet,appendRow |
| `createExam` | js/teacher.js:4789 | 361 | createExam (506) | Examenes,PreguntasExamen | SpreadsheetApp,getSheetOrThrow,appendRow,setValues |
| `getAllExams` | js/teacher.js:3016<br>js/teacher.js:3316<br>js/teacher.js:3628<br>js/teacher.js:4595 | 365 | getAllExams (609) | Examenes | SpreadsheetApp,getSheetOrThrow,getDataRange |
| `getExamGradeDistributionAnalytics` | js/teacher.js:4388 | 396 | getExamGradeDistributionAnalytics (733) | Examenes,EntregasExamen | SpreadsheetApp,getSheetOrThrow,getDataRange |
| `getGradebookData` | js/teacher.js:5237 | 373 | getGradebookData (1458) | Usuarios,CalificacionesEstudiantes,RecuperacionesEstudiante,CierresPeriodos | SpreadsheetApp,getSheetOrThrow,getDataRange,getOrCreateSheet |
| `getStudentAcademicReport` | js/student.js:2992 | 391 | getStudentAcademicReport (2043) | Matriculas,CalificacionesEstudiantes,RecuperacionesEstudiante | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getStudentExams` | js/student.js:1241 | 368 | getStudentExams (1057) | Examenes,EntregasExamen | SpreadsheetApp,getSheetOrThrow,getDataRange |
| `getTeacherExamActivity` | js/teacher.js:3018<br>js/teacher.js:3618<br>js/teacher.js:4597 | 366 | getTeacherExamActivity (1176) | Usuarios,Examenes,EntregasExamen | SpreadsheetApp,getSheetOrThrow,getDataRange |
| `saveGradebookGrades` | js/teacher.js:5385 | 374 | saveGradebookGrades (1533) | CierresPeriodos,CalificacionesEstudiantes | SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow,setValues |
| `saveStudentRecovery` | js/teacher.js:5343 | 383 | saveStudentRecovery (1722) | CierresPeriodos,RecuperacionesEstudiante | SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow |
| `simulateExamReschedule` | js/teacher.js:1778 | 395 | simulateExamReschedule (910) | Examenes | SpreadsheetApp,getSheetOrThrow,getDataRange |

### ACADEMIC
| Acción | Consumidor/callsite | Dispatcher (línea) | Handler (línea) | Hojas literales | Persistencia/efectos observados |
|---|---|---:|---|---|---|
| `addCaseFollowUpNote` | js/teacher.js:5855 | 925 | addCaseFollowUpNote (8649) | CasosSeguimiento | SpreadsheetApp,getOrCreateSheet,getDataRange,setValue |
| `addToWaitlist` | js/secretary.js:1579 | 853 | addToWaitlist (1750) | SolicitudesAdmision,ListaEsperaAdmision | SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow,setValue |
| `applyScheduleTemplate` | js/teacher.js:1371 | 760 | applyScheduleTemplate (14000) | helper/dinámica | SpreadsheetApp,getSheetByName,getDataRange,insertSheet,appendRow |
| `assignDepartmentHead` | js/teacher.js:2499 | 779 | assignDepartmentHead (7398) | DepartamentosAcademicos | SpreadsheetApp,getOrCreateSheet,appendRow,getDataRange,setValue |
| `bulkApplyAttendanceStatus` | js/teacher.js:2066 | 913 | bulkApplyAttendanceStatus (8339) | RegistrosAsistencia | LockService,SpreadsheetApp,getOrCreateSheet,appendRow,getDataRange,setValues |
| `checkEnrollmentCapacity` | js/secretary.js:1412 | 883 | checkEnrollmentCapacity (11147) | OfertaAcademica,Matriculas,SolicitudesAdmision | LockService,SpreadsheetApp,getOrCreateSheet,getDataRange |
| `compareScheduleVersions` | js/teacher.js:1661 | 816 | compareScheduleVersions (7145) | VersionesHorarios,HorariosClase | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `configureAcademicJornada` | js/teacher.js:7678 | 831 | configureAcademicJornada (4717) | JornadasAcademicas | SpreadsheetApp,getOrCreateSheet,getDataRange,setValue,appendRow |
| `configureSchoolYear` | js/teacher.js:7586 | 829 | configureSchoolYear (2861) | AnosLectivos | SpreadsheetApp,getOrCreateSheet,getDataRange,setValue,appendRow |
| `convertAdmissionToStudent` | js/secretary.js:283 | 861 | convertAdmissionToStudent (2156) | SolicitudesAdmision,ExpedientesEstudiantes,Usuarios,RelacionesFamiliares,InvitacionesVinculacion,DocumentosEstudiante,MovimientosEstudiante | LockService,SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow,setValue |
| `createAcademicOffer` | js/teacher.js:723<br>js/teacher.js:1928 | 740 | createAcademicOffer (6180) | OfertaAcademica | SpreadsheetApp,getOrCreateSheet,appendRow,CacheService |
| `createAdmissionRequest` | js/student.js:3179 | 842 | createAdmissionRequest (984) | SolicitudesAdmision,BorradoresAdmision | LockService,SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow,setValue |
| `createCalendarEvent` | js/secretary.js:622 | 797 | createCalendarEvent (6651) | MantenimientoAulas,CalendarioAcademico | SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow |
| `createClassSchedule` | js/teacher.js:738<br>js/teacher.js:769<br>js/teacher.js:1888 | 799 | createClassSchedule (6900) | HorariosClase,BandejaNotificaciones | LockService,SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow,setValues |
| `createSessionException` | js/teacher.js:1728 | 814 | createSessionException (2692) | ExcepcionesSesiones | SpreadsheetApp,getOrCreateSheet,appendRow |
| `createSystemBackup` | js/teacher.js:2769 | 706 | createSystemBackup (12274) | helper/dinámica | SpreadsheetApp,getDataRange,createFile |
| `createTeacherSubstitution` | js/teacher.js:2114<br>js/teacher.js:2131 | 748 | createTeacherSubstitution (6501) | HorariosClase,AsignacionesDocentes | SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow |
| `createTeacherSupervision` | js/teacher.js:5933 | 949 | createTeacherSupervision (5078) | SupervisionesDocentes | SpreadsheetApp,getOrCreateSheet,appendRow |
| `deleteClassSchedule` | js/teacher.js:687 | 800 | deleteClassSchedule (6992) | HorariosClase | SpreadsheetApp,getOrCreateSheet,getDataRange,setValue |
| `executeCurricularMigration` | js/teacher.js:2248 | 784 | executeCurricularMigration (3130) | HistorialAcademico,CalificacionesEstudiantes | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `exportBulkClassSchedules` | js/teacher.js:874 | 819 | exportBulkClassSchedules (3403) | HorariosClase | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `findDuplicateStudents` | js/teacher.js:8304 | 866 | findDuplicateStudents (10107) | SolicitudesAdmision,ExpedientesEstudiantes | SpreadsheetApp,getOrCreateSheet,getDataRange,getSheetByName |
| `generateAutoSchedules` | js/teacher.js:1870 | 743 | generateAutoSchedules (6335) | OfertaAcademica,AsignacionesDocentes,SedesAulas,HorariosClase | SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow |
| `generateMigrationReport` | js/teacher.js:2886 | 703 | generateMigrationReport (12793) | MigrationLogs | getOrCreateSheet,SpreadsheetApp,appendRow |
| `getAcademicConfig` | js/teacher.js:368<br>js/teacher.js:3629 | 694 | getAcademicConfig (12518) | ConfiguracionAcademica | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getAcademicHistory` | js/student.js:1151 | 696 | getAcademicHistory (12718) | helper/dinámica | SpreadsheetApp,getSheetByName,getDataRange |
| `getAcademicOffers` | js/teacher.js:716<br>js/teacher.js:1921 | 739 | getAcademicOffers (6132) | OfertaAcademica | CacheService,SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getAcademicPlanningAuditLogs` | js/teacher.js:1403 | 763 | getAcademicPlanningAuditLogs (13837) | HistorialCambiosEntidad | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getAdmissionAnalyticsReport` | js/teacher.js:18 | 859 | getAdmissionAnalyticsReport (11693) | SolicitudesAdmision | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getAdmissionEvaluations` | js/secretary.js:1466 | 852 | getAdmissionEvaluations (1724) | EvaluacionesAdmision | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getAdmissionInterviews` | js/secretary.js:367 | 849 | getAdmissionInterviews (1645) | EntrevistasAdmision | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getAdmissionRequests` | js/secretary.js:16 | 843 | getAdmissionRequests (1113) | SolicitudesAdmision | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getAttendanceFollowupCases` | js/teacher.js:5784 | 923 | getAttendanceFollowupCases (8815) | CasosSeguimiento | SpreadsheetApp,getSheetByName,getDataRange,getOrCreateSheet |
| `getAttendanceIncidents` | js/teacher.js:5557 | 920 | getAttendanceIncidents (8695) | IncidenciasAsistencia | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getClassroomResources` | js/teacher.js:2534<br>js/secretary.js:670 | 801 | getClassroomResources (7694) | SedesAulas,MantenimientoAulas | SpreadsheetApp,getOrCreateSheet,getDataRange,appendRow |
| `getClassSchedules` | js/teacher.js:672 | 798 | getClassSchedules (6718) | HorariosClase | CacheService,SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getCoordinatorOverview` | js/secretary.js:535 | 741 | getCoordinatorOverview (6301) | OfertaAcademica,AsignacionesDocentes,HorariosClase | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getCurricularAnalyticsReport` | js/teacher.js:2294<br>js/secretary.js:821 | 780 | getCurricularAnalyticsReport (2927) | CalificacionesEstudiantes | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getCurricularConstraints` | js/teacher.js:1525 | 773 | getCurricularConstraints (13509) | TipoRestriccion | SpreadsheetApp,getSheetByName,insertSheet,appendRow,getDataRange |
| `getCurricularEquivalences` | js/teacher.js:2217 | 783 | getCurricularEquivalences (3093) | CatalogoAsignaturas | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getDailyAttendance` | js/teacher.js:5502 | 916 | getDailyAttendance (8526) | RegistrosAsistencia | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getDepartmentAcademicPlanning` | js/teacher.js:2461<br>js/secretary.js:780 | 750 | getDepartmentAcademicPlanning (7424) | DepartamentosAcademicos,OfertasAcademicas,AsignacionesDocentes | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getMergePreviewComparison` | js/secretary.js:912 | 868 | getMergePreviewComparison (10334) | helper/dinámica | — |
| `getPlanningQualityAndOccupancyReport` | js/teacher.js:1088 | 818 | getPlanningQualityAndOccupancyReport (3525) | HorariosClase,SedesAulas | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getPublicAdmissionStatus` | js/student.js:278<br>js/student.js:3189 | 846 | getPublicAdmissionStatus (1510) | SolicitudesAdmision | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getReusableResourceCatalog` | js/teacher.js:2344 | 781 | getReusableResourceCatalog (2989) | RecursosEducativosReutilizables,ProyectosInterdisciplinarios | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getScheduleConflictResolutionAlternatives` | js/teacher.js:807 | 805 | getScheduleConflictResolutionAlternatives (8085) | helper/dinámica | SpreadsheetApp |
| `getScheduleTemplates` | js/teacher.js:1309 | 754 | getScheduleTemplates (13961) | helper/dinámica | SpreadsheetApp,getSheetByName,getDataRange |
| `getScheduleVersions` | js/teacher.js:1607 | 815 | getScheduleVersions (7119) | VersionesHorarios | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getSectionCapacityAnalyticsReport` | js/teacher.js:1447 | 770 | getSectionCapacityAnalyticsReport (13657) | helper/dinámica | SpreadsheetApp,getSheetByName,getDataRange |
| `getStudentAttendanceSummary` | js/student.js:1051 | 940 | getStudentAttendanceSummary (9759) | RegistrosAsistencia | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getStudentDocuments` | js/teacher.js:8181<br>js/secretary.js:304 | 876 | getStudentDocuments (10829) | DocumentosEstudiante,HistorialVersionesDocumentos | SpreadsheetApp,getOrCreateSheet,getDataRange,DriveApp |
| `getStudentEnrollmentHistory` | js/student.js:143 | 705 | getStudentEnrollmentHistory (12877) | Matriculas,CargosEstudiante | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getStudentFile` | js/teacher.js:7884 | 862 | getStudentFile (2510) | ExpedientesEstudiantes,Matriculas,RelacionesEstudianteTutor,ResponsablesTutores,DocumentosEstudiante,MovimientosEstudiante | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getStudentFileAdministrativeReports` | js/secretary.js:853<br>js/secretary.js:871 | 870 | getStudentFileAdministrativeReports (10431) | ExpedientesEstudiantes,Matriculas,MovimientosEstudiante,DocumentosEstudiante,HistorialCambiosEntidad | SpreadsheetApp,getOrCreateSheet,getDataRange,getSheetByName,appendRow |
| `getStudentGuardians` | js/teacher.js:8078 | 872 | getStudentGuardians (10553) | RelacionesEstudianteTutor,ResponsablesTutores | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getStudentSchedule` | js/student.js:891 | 804 | getStudentSchedule (7986) | Matriculas,HorariosClase,OfertaAcademica,CatalogoAsignaturas,AsignacionesDocentes | SpreadsheetApp,getOrCreateSheet,getDataRange,getSheetByName |
| `getStudentTimeline` | js/teacher.js:8267 | 865 | getStudentTimeline (9964) | HistorialCambiosEntidad,FusionesExpedientes | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getTeacherSupervisions` | js/teacher.js:5883 | 950 | getTeacherSupervisions (5108) | SupervisionesDocentes | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getWaitlist` | js/secretary.js:1528 | 854 | getWaitlist (1813) | ListaEsperaAdmision,SolicitudesAdmision | SpreadsheetApp,getOrCreateSheet,getDataRange |
| `getWhatsAppLink` | js/student.js:1566<br>js/student.js:2610<br>js/teacher.js:3945 | 700 | getWhatsAppLink (12768) | Clases | getOrCreateSheet,SpreadsheetApp,getDataRange |