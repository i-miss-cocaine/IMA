# Plan Maestro IMA — Ciclo 4, parte activa 065
**Tarea matriz:** C4-002 / TASK-153 · Criterio 3 — cotejo transversal de lecturas/listados · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance revisado
Se revisaron los handlers y helpers productivos de ACADEMIC, TASK, EXAM y ACCOUNTING asociados a los contratos:
- `academic-admission-list-scope`
- `task-service-delegated-student-scope`
- `exam-grade-distribution-student-ownership`
- `accounting-operational-read-scope`

### Hallazgos y decisión técnica
No se encontró una brecha nueva que justificara modificar estos cuatro flujos en esta pasada. Se preservan las implementaciones existentes y se evita introducir cambios de código sin un hallazgo comprobado.

**ACADEMIC**
- `getAdmissionRequests` valida permiso, identidad y ámbito; excluye IDs vacíos/duplicados; para membresía departamental filtra mediante ResourceOwnership y audita denegaciones; vuelve a verificar ownership al mapear la respuesta.
- `getAdmissionInterviews`, `getAdmissionEvaluations` y `getAdmissionAnalyticsReport` usan `getAcademicAdmissionScopeContext_` y `getAuthorizedAdmissionRequestIds_`; los registros secundarios solo se agregan si su `SolicitudID` pertenece al conjunto autorizado.
- `getAdmissionDraft` y `getPublicAdmissionStatus` requieren token opaco de alta entropía, validan hash y unicidad; no usan DNI/email/ID secuencial como credencial.

**TASK**
- `getStudentTasks` resuelve el estudiante desde identidad propia, relación familiar activa con `permisoAcademico`, o ámbito de personal verificado.
- Cada tarea requiere ID único, ownership activo dentro de institución/departamento y coincidencia de grado/sección; el profesor además requiere aula autorizada.
- Entregas y créditos extra requieren vínculo tarea/entrega original único; `getTaskServiceSubmissionAccess_` revalida actor, entrega, tarea y estudiante propietario.

**EXAM**
- `getExamGradeDistributionAnalytics` entra por `withAuthorizedExamRead_`, que aplica permiso, identidad y ámbito.
- El examen debe ser único y tener ownership activo; el roster autorizado exige usuario único, expediente único, ownership único y departamento dentro del scope.
- La analítica y psicometría solo incorporan entregas de estudiantes presentes en ese roster autorizado.

**ACCOUNTING**
- `getAdvancedDashboardAnalytics` valida permiso antes de abrir datos, obtiene ámbito departamental y agrega solo empleados con expediente/user únicos y ownership activo de `EXPEDIENTE_LABORAL`; permisos, asistencia y contratos se filtran por esos identificadores.
- `getMaterialRequisitions` valida permiso y ámbito, resuelve referencias de departamento y omite registros sin departamento válido o fuera del scope.
- `getInventoryReplenishmentSuggestions` exige permiso y ámbito institucional antes de consultar el conjunto global de inventario.

### Mapa requisito → evidencia
| Requisito | Implementación verificada por lectura de código | Resultado |
|---|---|---|
| Listados de admisión por ownership | ACADEMIC scope + ResourceOwnership + IDs únicos | Sin cambio requerido en esta pasada |
| Estudiantes delegados solo con permiso familiar | TASK relación activa + permisoAcademico + ownership | Sin cambio requerido en esta pasada |
| Distribución de notas por roster autorizado | EXAM roster por ownership/scope y filtros psicométricos | Sin cambio requerido en esta pasada |
| Lecturas operativas contables por departamento | ACCOUNTING permiso + scope + ownership empleado | Sin cambio requerido en esta pasada |

### Verificación y límites
- Revisión manual de los cuerpos de funciones y helpers indicada arriba.
- **BLOCKED:** pruebas manuales beta con datasets reales y usuarios de varios departamentos no disponibles.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- Esta revisión de código no se registra como prueba funcional PASS y no sustituye la cobertura completa por router.

### Estado
Criterio 3 sigue abierto por la brecha de cobertura de datasets completos a través de todos los routers y la validación manual beta. No se modifica código en estos cuatro flujos por no haberse encontrado una brecha concreta. TASK-153 no se cierra.
