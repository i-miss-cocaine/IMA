# Plan Maestro IMA — Ciclo 4, parte activa 063
**Tarea matriz:** C4-002 / TASK-153 · Criterio 3 (admisiones vinculadas a tutor) · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## TASK-153 — vínculo único de cuenta tutora en listado de aspirantes de admisión

### Investigación comparativa
- Google Workspace Directory API documenta búsquedas de usuarios mediante atributos específicos y consultas estructuradas; el resultado depende del atributo consultado, no de coincidencias parciales sobre nombres. Referencia: https://developers.google.com/workspace/admin/directory/v1/guides/search-users
- Google Cloud IAM recomienda asignar permisos específicos a identidades y aplicar mínimo privilegio; el rol nominal no sustituye la comprobación de identidad/permiso. Referencia: https://docs.cloud.google.com/iam/docs/using-iam-securely
- Decisión para IMA: el email de contacto solo puede servir como vínculo de aspirantes cuando corresponde a una única cuenta tutora activa. Si el dato no identifica inequívocamente al titular, se falla cerrado.

### Hallazgo confirmado
`getGuardianApplicants` buscaba solicitudes por igualdad exacta del email de la cuenta tutora, pero no verificaba que ese email perteneciera a una sola cuenta activa. Dos cuentas distintas con el mismo email podían consultar las mismas solicitudes. Tampoco se revalidaba el estado/rol actual de la cuenta ni la unicidad de los IDs de solicitud coincidentes.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- Se exige identidad verificada, rol Padre/Tutor/Responsable y permiso dinámico `getGuardianApplicants`.
- La cuenta `Usuarios` debe existir exactamente una vez, conservar el mismo rol verificado y estar activa.
- El email debe ser único entre las cuentas activas. Si está compartido/duplicado, retorna `GUARDIAN_EMAIL_AMBIGUOUS` sin exponer solicitudes.
- Las solicitudes se buscan por igualdad exacta del email de contacto.
- Cada solicitud coincidente debe tener ID no vacío y único en toda la hoja de admisiones, no solo entre filas del mismo email; una duplicidad global produce `GUARDIAN_ADMISSION_OWNERSHIP_AMBIGUOUS`.
- Se conservan los campos de salida existentes para no romper el contrato de interfaz.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Identidad tutora vigente | No se revalidaba cuenta/rol/estado | Identidad, rol y cuenta activa comprobados | Commit `0a088ef3d7d052a5177a7fada7b7c8153bb51a98` |
| Email no ambiguo | Varias cuentas podían compartir email | Recuento de cuentas activas por email | Diff del commit |
| Solicitud inequívoca | IDs duplicados podían duplicar/mezclar registros | ID obligatorio y único entre coincidencias | Diff del commit |
| Permiso explícito | Handler solo comprobaba nombre de rol | Gate dinámico getGuardianApplicants | Diff del commit |
| Coincidencia exacta | Riesgo de asociación parcial | Se conserva igualdad exacta normalizada de email | Diff del commit |

Commit funcional adicional para unicidad global de SolicitudID: `5fc1b6f95168c45c1c7e49e4ba158536656d1369`.

### Verificación y límites
- Revisión manual del diff: comprobadas las condiciones de identidad, estado activo, email único y solicitud única.
- **BLOCKED:** prueba manual beta con cuentas de tutor y solicitudes reales no disponible en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- Escenarios manuales pendientes: email único; email compartido por dos cuentas activas; cuenta inactiva; ID de solicitud duplicado; email parecido pero no exacto.

### Estado
Criterio 3 continúa parcialmente abierto. Este listado queda protegido contra ambigüedad de email/cuenta; falta validar en beta y revisar otros listados de admisión. TASK-153 no se cierra.
