## Brechas candidatas y decisión

U01: runtime tenant (brecha confirmada por auditoría C1.406; AUD-NG-384/TASK-696; Bloqueada por dependencias PM-01); U04: cuidado infantil (nueva tarea tras auditoría); U07: créditos/degree audit/credenciales superiores (auditar); U10: LMS completo (auditar); U22: adaptadores OneRoster/Edu-API/LTI (auditar). U13: ampliar relaciones familiares. Para U04/U07/U10/U22 no se declara ausencia por una búsqueda textual.


### Resultado de auditoría técnica UNI-U01 — C1.406
- **Expediente principal:** `Auditoría/AUDITORIA_UNI-U01_TENANT_RUNTIME_C1.406.md`; hallazgo AUD-NG-384, CRÍTICO/P0; tarea derivada TASK-696.
- **Resultado:** no se demuestra un registro/guard runtime de tenants. Los tokens inspeccionados no contienen tenantId; el cliente no propaga contexto tenant; `IMA_INSTITUTION_ID` es global; los entrypoints revisados no aplican un guard tenant transversal; el resolver financiero no filtra por tenant y conserva fallback global.
- **No equivalencia:** F29-TASK17 (migración de roles) y F37-TASK10 (pruebas interdepartamentales con sedes/departamentos) siguen pendientes y no satisfacen el requisito de dos tenants.
- **Estado:** TASK-696 registrada, Bloqueada por TASK-153/T153-S01, F29-TASK17 y F37-TASK10. No iniciar implementación ni migración hasta resolver las puertas PM-00/PM-01.
- **Limitación:** revisión estática focalizada; no se afirma fuga real ni se declaran pruebas dinámicas ejecutadas.

## Requisitos transversales y puertas

1. Tenant/institución y procedencia en entidades aplicables; no inferir relaciones.
2. Autorización server-side y fail-closed en lecturas, escrituras, búsquedas, archivos, exports, jobs y webhooks.
3. Auditoría sin secretos ni contenido confidencial.
4. Idempotencia, concurrencia, versionado, paginación y recuperación por lotes.
5. WCAG 2.2 AA como objetivo sujeto a pruebas, no conformidad declarada.
6. Protección/minimización/retención de datos sensibles según jurisdicción.
7. APIs versionadas/adaptadores; integración no define semántica interna.
8. Localización por institución; Honduras es perfil jurisdiccional.
9. Pruebas negativas multi-tenant, roles, vigencia, owner, archivo, revocación y huérfanos.
10. Perfiles configurables sin forks ni permisos implícitos.

- Gate A: resolver PM-00/PM-01 y TASK-153/T153-S01; no alterar ownership/scopes sin fuente institucional aprobada.
- Gate B: auditar código, esquemas, APIs, pantallas, pruebas, datos y consumidores; clasificar Existente/Parcial/Ausente/No verificable.
- Gate C: U01/U02/U23 antes de multiinstitución; U05/U06 antes de admisión/matrícula; U07/U10/U11 antes de perfiles avanzados; U22 antes de sync externo; U24 antes de migración/piloto.
- Gate D: una unidad por iteración/commit; pruebas unitarias, contrato, integración, seguridad, regresión y evidencia funcional.
- Gate E: piloto sandbox, datos sintéticos, consentimiento, rollback, responsables y salida medible.

**Resultado:** TASK-695 completa diseño/reconciliación documental inicial. No es implementación ni certificación. Las 24 unidades permanecen sin implementar.
