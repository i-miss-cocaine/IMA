# Plan Maestro IMA — Ciclo 4, parte activa 078
**Tarea matriz:** C4-002 / TASK-153 · **Criterios:** 2, 3 y 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Asegurar identidad firmada y revalidación bajo lock en revisión de justificantes, administración de formularios institucionales y recepción física.

## Implementación
- `reviewAbsenceJustification`, `saveInstitutionalForm` y `registerPhysicalFormReception` usan `getVerifiedUserActionContext_` en entrada y revalidan identidad/rol antes de los efectos bajo lock.
- La revisión de justificantes comprueba ownership del expediente y permisos documentales; la recepción física vuelve a validar formulario, estudiante, versión y permiso de carga después de adquirir el lock.
- La administración de formularios exige ámbito institucional y conserva la validación de versión/estado.

## Límites
- Esta parte documenta el hardening de identidad y scope ya registrado en P39; el aislamiento persistente de formularios por `InstitutionID` permanece como tarea elegible separada y no se declara resuelto aquí.
- BLOCKED: beta manual de roles, formularios publicados/no publicados, recepción física, revocación durante lock y rollback de adjuntos.
- NOT RUN: suites generales Node.js/CLI/GitHub Actions conforme a NDASC 1.12 §2.3.
- TASK-153 permanece EN EJECUCIÓN.
