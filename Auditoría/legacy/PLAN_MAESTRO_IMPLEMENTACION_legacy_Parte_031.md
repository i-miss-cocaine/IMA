<!-- Plan Maestro original; parte 031/071; offsets Unicode [494396,509833); contenido original contiguo. -->

### Subplan UNI-S01…UNI-S10
| Orden | Unidad | Dependencias | Entregable | Criterio |
|---:|---|---|---|---|
| 1 | UNI-S01 Tenant/institución | PM-01; TASK-153 | Modelo, aislamiento, lifecycle, provisioning | Sin acceso cruzado por IDs/endpoints/búsquedas/exportaciones |
| 2 | UNI-S02 Organización | S01; TASK-506/171/668 | Tipos, nodos, relaciones, membresías | Tipos configurables, ciclos rechazados, sin cascada implícita |
| 3 | UNI-S03 Núcleo P-20W | S01/S02; AUD-NG-164/TASK-005 | Calendarios, niveles, programas, planes, cursos, secciones | Sin estructura única obligatoria |
| 4 | UNI-S04 Trayectoria | S01/S03; TASK-153/F29-TASK17 | Persona, estudiante, tutores, matrículas, transferencias | Historia y procedencia preservadas |
| 5 | UNI-S05 Autorización/ownership | S01–S04; TASK-153/TASK-060/F8-TASK09/TASK-668 | RBAC/ABAC, propiedad, clasificación, delegación | Ownership y ámbito en endpoints, búsquedas y archivos |
| 6 | UNI-S06 Configuración | S01/S02; TASK-060/F26-TASK01 | Catálogo, políticas, resolver, versiones | Herencia determinista; seguridad no sobrescribible |
| 7 | UNI-S07 Currículo/evaluación | S03/S04; AUD-NG-164 | Escalas, rúbricas, competencias, créditos/horas | Unidades configurables e historia preservada |
| 8 | UNI-S08 Perfiles | S03/S06/S07 | Plantillas EarlyYears/K12/TVET/HigherEducation/AdultLearning | Combinables, sin forks ni permisos automáticos |
| 9 | UNI-S09 Interoperabilidad | S03/S04/S07; FASE2-T04 | Adaptadores y mappings | Idempotencia, conciliación, sin duplicados |
| 10 | UNI-S10 Gobierno/migración | S01–S09; F29 | Privacidad, retención, accesibilidad, staging, rollback | Pruebas multi-tenant/perfil y migración reversible |

**Puertas:** TASK-153/PM-01 antes de ownership/scopes; S01 precede a todas; S02 antes de fijar relaciones; S03 antes de módulos académicos; S04/S05 antes de migrar expedientes; S06 antes de overrides productivos; S07/S08 antes de perfiles; S09 antes de sincronización externa; S10 antes de pilotos.

Se reutilizan TASK-153, TASK-060, F26-TASK01, TASK-506, TASK-171, TASK-668, AUD-NG-164, TASK-005, F8-TASK09, FASE2-T04 y F29-TASK17. No se duplican IDs ni se cambia su estado.

**Estado:** Pendiente.


## 10.78 TASK-695 — PLAN-IMA-001: descomposición funcional universal de 24 unidades

- **Tipo:** diseño funcional y planificación PM-02; no implementación.
- **Objetivo:** convertir TASK-694 en paquetes UNI-U01…UNI-U24 con requisitos, criterios verificables, dependencias, riesgos, evidencia de usuarios y relación con tareas globales existentes.
- **Entregable:** Auditoría/PLAN-IMA-001_UNIDADES_FUNCIONALES.md; vínculo desde el informe universal.
- **Regla de IDs:** UNI-U01…UNI-U24 son claves locales, no IDs globales. Se reutilizan/amplían tareas existentes; no se crean 24 tareas duplicadas. Brechas U01/U04/U07/U10/U22 requieren auditoría técnica antes de generar IDs nuevos.
- **Criterios de aceptación:** 24 unidades con objetivo, requisitos, dependencias y criterios observables; tareas equivalentes vinculadas; brechas candidatas, no ausencias demostradas; opiniones de usuario traducidas en estrategias; límites de evidencia explícitos; PM-01/fail-closed preservados.
- **Dependencias:** TASK-694; TASK-153; TASK-060/F26-TASK01; TASK-506/TASK-171/TASK-668; AUD-NG-164/TASK-005; FASE2-T04; F29-TASK17 y tareas departamentales del subplan.
- **Puertas:** TASK-153/T153-S01 no se omite; U01/U02/U23 preceden a multiinstitución/configuración; U05/U06 a admisión/matrícula; U22 a sincronización externa; U24 a migración/piloto.
- **Límites:** sin cambios de código/datos/esquemas/permisos/configuración/despliegue; sin pruebas de producto.
- **Estado:** Pendiente.


## 10.79 AUD-NG-384 / TASK-696 — auditoría técnica y brecha runtime UNI-U01

- **Origen:** TASK-695 / PLAN-IMA-001, unidad UNI-U01; expediente principal `Auditoría/AUDITORIA_UNI-U01_TENANT_RUNTIME_C1.406.md`.
- **Resultado:** brecha CRÍTICA/P0 confirmada en la frontera transversal: los tokens no incluyen tenant verificable; la API no establece contexto tenant; los entrypoints inspeccionados aplican RBAC pero no un guard tenant común; el resolver financiero usa dominio/año y fallback global.
- **No equivalencia:** F29-TASK17 cubre migración de roles/relaciones; F37-TASK10 cubre regresión interdepartamental con sedes/departamentos. Ninguna sustituye registro y aislamiento runtime de tenants.
- **Tarea:** TASK-696 registrada en Dirección, PM-02/P0, con requisitos y criterios de aceptación derivados de UNI-U01. Estado Bloqueada; no elegible mientras TASK-153/T153-S01, F29-TASK17 y F37-TASK10 no estén satisfechas.
- **Límites:** auditoría estática focalizada; sin prueba de fuga real, dos tenants runtime, Apps Script, Sheets/Drive productivos ni pruebas dinámicas. No se modificó código ni datos.
- **Continuidad:** C1.406; PM-01 conserva precedencia. No iniciar ownership ni migración mientras TASK-153 siga bloqueada.


## 10.80 PM-00 — triage de dependencia circular F29 (C1.408)

- **Hallazgo documental/metodológico:** la aplicación del algoritmo de selección §6.1 revela un ciclo explícito entre dos tareas PM-01/P0 cuyos requisitos originales se mantienen en backlogs distintos.
- **F29-TASK05:** `pendientes/Otros/Pendientes.md`, bloque F29-TASK05; declara dependencias AUD-NG-001, AUD-NG-127 y F29-TASK17.
- **F29-TASK17:** `pendientes/Dirección/Pendientes.md`, bloque F29-TASK17; declara dependencias F29-Task05/13 y AUD-NG-001/002/036/105/106/108/128/130/136/158.
- **Ciclo confirmado:** F29-TASK05 → F29-TASK17 → F29-TASK05. Ambos permanecen Pendientes y no son elegibles hasta resolver la precedencia. No eliminar ni reinterpretar unilateralmente ninguna dependencia original.
- **Acción PM-00:** obtener decisión del responsable funcional sobre el orden correcto o la condición de desbloqueo; documentar la decisión y actualizar de forma aditiva el mapa y extractos del Plan. No crear IDs duplicados ni implementar parcialmente ninguna de las dos tareas.
- **Continuidad prioritaria:** TASK-153/T153-S01 sigue siendo el trabajo activo PM-01/P0 y continúa Bloqueado por ausencia de decisión institucional aprobada sobre autoridad del catálogo departamental, relación entre modelos, claves/jerarquía/estados y propietario por recurso. No inferir ownership ni migrar datos.
- **Selección:** detenida por el ciclo que requiere triage PM-00 y por el bloqueo externo de T153-S01. No se selecciona ni se inicia una tarea sustituta en esta iteración. Reejecutar §6.1 tras resolver ambos impedimentos.
- **Evidencia:** C1.407/HEAD `ced7d9b6fe3a2249efe564473d0f93dce0bddbd2`; blobs originales de ambos backlogs leídos; F29-TASK05 recuperada desde blob `24347c3776521c930391f89e0430910554bf233b` del HEAD actual. No se crea un informe de auditoría adicional.


## 10.81 PM-01 — investigación comparativa y plan de decisión T153-S01 (C1.410)

**Alcance:** ampliación documental del subplan existente T153-S01. No crea subtarea, ID global, hallazgo ni expediente de auditoría adicional. No sustituye los requisitos completos de `pendientes/Dirección/Pendientes.md`, TASK-153, FASE 37, FASE 41, FASE2-T04 ni el diseño TASK-695/PLAN-IMA-001.

### 10.81.1 Dictamen de continuidad y evidencia IMA reutilizada

La investigación externa complementa —no invalida ni repite— la evidencia vigente:

1. **FASE 41 / F41-08 / E2E-41-09:** aislamiento departamental implementado parcialmente; E2E-41-09 falló porque una consulta directa alterando el ID podía devolver datos generales de otro ámbito. El riesgo se clasifica P0 en el expediente existente.
2. **FASE 37:** existe `CatalogoSpreadsheets` para resolver fuentes físicas por dominio/año, pero no es un catálogo de unidades organizativas ni acredita propiedad de recursos. La auditoría detectó destino de importación controlado por cliente, catálogo formal de relaciones interdepartamentales ausente y brechas de compartición mínima.
3. **FASE2-T04 / AUD-NG-175:** se identificaron catálogos locales y backend inconsistentes, sincronización parcial, ausencia de propietario/autoridad documentados, validación no integrada en mutaciones, fallback local silencioso y falta de historial suficiente. Reutilizar AUD-NG-175, TASK-046, TASK-062 y AUD-NG-158; no crear duplicados.
4. **AUD-NG-226 / TASK-506:** ya cubre unicidad, integridad referencial, relación entre catálogos administrativos/académicos y atomicidad de adscripciones. TASK-506 permanece PM-02/P1; T153-S01 no debe adelantar su implementación ni duplicarla.
5. **C1.403:** USER crea `CatalogoDepartamentos` sin relación/lector observado en la revisión; ACADEMIC usa `DepartamentosAcademicos` para planificación; ACCOUNTING lo consulta al resolver expedientes laborales. No se demostró autoridad institucional, crosswalk formal ni propietario departamental de recursos estudiantiles. No se inspeccionaron filas productivas ni se migraron datos.

**Conclusión interna:** la presencia de un catálogo en un servicio, su uso más frecuente o el nombre de la tabla no demuestran autoridad institucional. La decisión requiere una fuente organizativa aprobada por la institución y un responsable de datos explícitamente designado.

### 10.81.2 Investigación externa: plataformas educativas y estándares

| Referencia | Modelo/patrón documentado | Aplicación al diseño IMA | Límite de la referencia |
|---|---|---|---|
| **Ed-Fi Data Standard 6 — Education Organization** | Distingue organizaciones educativas y jerarquías (p. ej. agencia, distrito, centro) y modela `OrganizationDepartment` como unidad organizativa subordinada a una organización educativa. | Separar institución/centro y unidad/departamento; permitir tipos organizativos y relaciones explícitas; evitar que «departamento académico» sea automáticamente equivalente a «departamento administrativo». | Estándar de intercambio/modelado educativo, no determina quién tiene autoridad dentro de IMA ni prescribe su esquema físico. |
| **Canvas LMS — account/subaccount hierarchy** | Admite cuentas/subcuentas que pueden reflejar la estructura SIS; los administradores se asignan a subcuentas con permisos acotados; la herencia de permisos desciende en la jerarquía, no asciende. Una persona puede tener roles diferentes en subcuentas distintas. | Usar el contexto organizativo como ámbito de administración; permitir múltiples adscripciones contextualizadas; no convertir un rol de una unidad en privilegio global. | La jerarquía de cuentas de Canvas es un patrón LMS, no una fuente institucional de departamentos ni una política de propiedad de expedientes. |
| **Moodle — roles y contextos** | Roles se asignan en contextos (sistema, categoría, curso, módulo); el contexto inferior puede heredar desde el superior, no concede por sí mismo permisos laterales o ascendentes; una persona puede tener roles distintos por contexto. | Separar identidad, rol y ámbito; explicitar reglas de herencia; probar permisos en el contexto concreto y evitar la unión automática de todos los roles. | Moodle define permisos de capacidades/contextos LMS; no define ownership departamental de recursos institucionales. |
| **1EdTech OneRoster 1.2** | Estandariza intercambio de usuarios, cursos, clases, organizaciones, matrículas y calificaciones entre SIS/LMS mediante CSV/REST. | Diseñar adaptadores/crosswalk para interoperabilidad; mantener identificadores de origen y procedencia; validar la sincronización sin ceder autoridad a un consumidor LMS. | OneRoster es un estándar de intercambio; no es motor de autorización ni decide el catálogo maestro institucional. |
| **NIST SP 800-162 / SP 800-205** | ABAC evalúa atributos del sujeto, objeto/recurso, operación y condiciones del entorno; requiere atributos definidos y gobernados de forma consistente. | Política de acceso compuesta con usuario verificado, membresía vigente, rol/capacidad, unidad propietaria, acción, estado del recurso, institución y vigencia. | Guía técnica de control de acceso; no asigna valores ni autoridad a atributos internos de IMA. |
| **OWASP Authorization Cheat Sheet** | Recomienda denegar por defecto y validar permisos en cada solicitud, sin confiar en la interfaz o el origen de la llamada. | Reforzar backend fail-closed para consultas, búsquedas, descargas, firmas, exportaciones, importaciones y mutaciones; evitar bypasses por endpoint. | Guía de seguridad de aplicaciones; no sustituye el gobierno institucional de datos. |
| **SACE / USINIEH — Honduras** | SACE se describe como sistema de administración de centros educativos para registro, matrícula, evaluación y promoción; USINIEH publica sistemas, documentos normativos y referencias organizativas. El portal de Secretaría de Educación publica estructura/organigrama institucional. | Usar como referencia contextual hondureña para distinguir nivel central, direcciones departamentales/municipales/distritales y centros educativos; considerar perfiles jurisdiccionales e interoperabilidad. | No asumir que la jerarquía pública de la Secretaría de Educación equivale a la estructura interna de IMA. La designación de SACE como fuente oficial de producción estadística no demuestra que SACE sea el catálogo de propiedad departamental de una institución particular. |
| **FERPA (EE. UU.) — legitimate educational interest** | El acceso a expedientes educativos por personal institucional se limita a quienes tengan interés educativo legítimo y se deben usar métodos razonables para limitar acceso. | Como principio comparativo de minimización y necesidad funcional, exigir justificación de función/operación y limitar campos y expedientes. | Norma estadounidense; no se presenta como legislación aplicable a IMA/Honduras. Debe prevalecer la normativa hondureña e institucional que corresponda. |

**Fuentes oficiales consultadas (10 de noviembre de 2026):**
- Ed-Fi Education Organization Domain: https://docs.ed-fi.org/reference/data-exchange/data-standard/model-reference/education-organization-domain/
- Ed-Fi Education Organization Overview: https://docs.ed-fi.org/reference/data-exchange/data-standard/4/model-reference/education-organization-domain/overview/
- Canvas — estructura de cuentas y subcuentas: https://community.instructure.com/en/kb/articles/661404-what-is-the-hierarchical-structure-for-canvas-accounts
- Moodle — Role contexts: https://docs.moodle.org/403/en/Role_contexts
- 1EdTech OneRoster: https://www.1edtech.org/standards/oneroster
- NIST SP 800-162: https://csrc.nist.gov/pubs/sp/800/162/upd2/final
- NIST SP 800-205: https://csrc.nist.gov/pubs/sp/800/205/final
- OWASP Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- SACE Honduras: https://sace.se.gob.hn/
- USINIEH / perfil y normativa: https://www.se.gob.hn/perfil-usinieh/
- Secretaría de Educación — estructura institucional: https://www.se.gob.hn/se-detalle-institucional/
- Acuerdo Ejecutivo 1358-SE-2014, Reglamento General de la Ley Fundamental de Educación: https://www.coned.gob.hn/wp-content/uploads/2023/07/Acuerdo-No.-1358-SE-2014-Reglamento-General-de-la-LFE.pdf
- Secretaría de Educación — leyes y reglamentos del sistema educativo: https://www.se.gob.hn/se-leyes/
- FERPA — métodos razonables para limitar acceso por interés educativo legítimo: https://studentprivacy.ed.gov/faq/what-must-educational-agencies-or-institutions-do-ensure-only-school-officials-legitimate

### 10.81.3 Síntesis arquitectónica propuesta (no es aún un esquema aprobado)

La solución debe distinguir conceptos que hoy pueden estar mezclados:

