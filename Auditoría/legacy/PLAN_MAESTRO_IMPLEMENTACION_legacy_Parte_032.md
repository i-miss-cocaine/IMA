<!-- Plan Maestro original; parte 032/071; offsets Unicode [509833,526779); contenido original contiguo. -->

1. **Organización institucional:** tenant/institución y, si corresponde, sedes/centros. Constituye el límite superior de pertenencia y aislamiento.
2. **Unidad organizativa:** departamento/unidad con tipo explícito (académico, administrativo, servicio u otro autorizado), código, nombre, estado, vigencia y relación jerárquica.
3. **Relación organizativa:** jerarquía padre-hijo y relaciones matriciales/funcionales separadas. Una relación funcional o de colaboración no debe crear herencia de permisos.
4. **Adscripción/membresía:** relación temporal entre usuario y unidad, con rol/capacidad, alcance, vigencia, estado, actor aprobador y revocación. Una persona puede tener varias adscripciones; ninguna implica automáticamente acceso a todas ellas.
5. **Propiedad/custodia del recurso:** separar el propietario institucional/de negocio, la unidad responsable de custodia/gestión y el ámbito desde el que se permite operar. No asumir que todo expediente estudiantil pertenece por naturaleza a un único departamento: la autoridad debe decidir si la propiedad es institucional y la custodia departamental, o si el tipo concreto de recurso sí tiene propietario departamental exclusivo.
6. **Referencia compartida:** acceso excepcional a recurso/campos/operaciones específicos, con finalidad, autorizador, destinatario, vigencia y revocación. Compartir una referencia no transfiere la propiedad.
7. **Fuente y procedencia:** cada unidad y relación debe poder indicar sistema fuente, identificador externo, versión/fecha efectiva, actor de aprobación y evidencia documental.

Como modelo conceptual, la identidad de unidad debe ser inmutable y distinta del nombre visible. El código externo debe llevar namespace/organización emisora y no sustituir automáticamente la clave interna. El estado y la vigencia deben conservar historia; no se borran unidades que ya tengan relaciones o recursos históricos. La jerarquía debe impedir ciclos; las relaciones matriciales se modelan por separado. La herencia de permisos debe ser explícita, direccional y comprobable.

**No se aprueba todavía** el nombre de una tabla, el UUID, el catálogo concreto, el árbol organizativo ni la semántica de propiedad. Son decisiones posteriores a la evidencia institucional y a la comparación de los datos reales.

### 10.81.4 Alternativas que debe resolver la decisión institucional

| Alternativa | Cuándo sería válida | Evidencia necesaria | Riesgo si se adopta sin evidencia |
|---|---|---|---|
| **A. CatalogoDepartamentos como autoridad** | Si el órgano competente confirma que contiene todas las unidades relevantes, claves oficiales, estados, jerarquía y gobierno de cambios. | Acto/organigrama aprobado; propietario y steward; reglas de alta/cambio/baja; mapeo de consumidores; validación de cobertura. | Convertir un catálogo de USER sin lectores observados en fuente maestra por mera ubicación técnica. |
| **B. DepartamentosAcademicos como autoridad** | Solo si su mandato cubre realmente los departamentos académicos y administrativos requeridos por TASK-153, o si el alcance se limita formalmente al dominio académico. | Aprobación de autoridad; alcance documentado; prueba de cobertura; responsables de actualización; compatibilidad de identificadores. | Extender un catálogo académico de planificación a RR. HH., Secretaría, Contabilidad y propiedad documental sin mandato. |
| **C. Mantener ambos como dominios distintos con relación explícita** | Si los catálogos describen conceptos diferentes pero relacionados (p. ej. unidad académica frente a unidad administrativa). | Tipos/definiciones institucionales; crosswalk aprobado; cardinalidad y vigencia; reglas para unidades sin equivalencia. | Falsas equivalencias, relaciones ambiguas o permisos heredados incorrectamente si el crosswalk no está gobernado. |
| **D. Crear un registro canónico de unidades organizativas** | Si ninguno de los catálogos existentes es autoridad suficiente y la institución aprueba un registro común con dominios tipados y fuentes subordinadas. | Decisión formal, responsable de datos, modelo aprobado, política de sincronización y plan de transición. | Crear una tercera fuente paralela y agravar la fragmentación. |

**Recomendación técnica provisional:** preferir una fuente institucional gobernada por dominio, con identificadores estables y crosswalk explícito; conservar separados los conceptos académicos y administrativos cuando la institución confirme que son distintos. Una única fuente lógica no obliga a fusionar conceptos ni a concentrarlos en una sola tabla física. No se elige A, B, C o D hasta recibir la decisión documentada.

### 10.81.5 Plan de ejecución detallado de T153-S01

| Etapa | Actividad | Evidencia/entregable | Puerta de salida |
|---|---|---|---|
| **S01-0 — Mandato y autoridad** | Identificar órgano aprobador, dueño del dato, steward operativo y custodios de los catálogos; solicitar organigrama, reglamento/manual vigente y acto de aprobación. | Decisión/ADR institucional firmada, fuente normativa y responsables identificados. | Sin autoridad verificable, permanecer Bloqueada; no escoger catálogo por inferencia. |
| **S01-1 — Inventario técnico de solo lectura** | Reutilizar C1.403 y FASE2-T04; inspeccionar esquemas/headers, inicializadores, CRUD, lectores, consumidores, sincronizaciones, cachés y referencias de ambos catálogos. No leer/modificar filas productivas sin autorización específica. | Matriz por catálogo: ruta, servicio, tabla/hoja, campos, ID, estado, jerarquía, escritores, lectores, consumidores, SHA y evidencia. | Cobertura suficiente para afirmar qué existe y qué no; lagunas declaradas. |
| **S01-2 — Semántica y clasificación** | Clasificar unidades por tipo y ámbito; diferenciar centro/sede, departamento académico, unidad administrativa, servicio y módulo. Identificar si existe estructura de árbol, matriz o ambas. | Glosario institucional y matriz de conceptos/relaciones con ejemplos autorizados. | Definiciones no ambiguas y aprobadas por dueño funcional. |
| **S01-3 — Identidad y ciclo de vida** | Proponer/validar clave estable; códigos externos con namespace; estados y transiciones; vigencia; cierre/reactivación; renombre; fusión/división; unidad sin padre; preservación histórica. | Contrato de identidad, estado, jerarquía, vigencia e historial. | Reglas aprobadas y sin colisión/ambigüedad conocida. |
| **S01-4 — Crosswalk y autoridad** | Comparar catálogo por catálogo; clasificar cada registro como coincidencia exacta, equivalencia aprobada, relación 1:N/N:1, sin correspondencia o conflicto. Determinar autoridad por dominio y precedencia. | Matriz de correspondencia con evidencia, responsable y resolución de excepciones. | Toda relación tiene origen y aprobación; los conflictos no se resuelven automáticamente. |
| **S01-5 — Gobierno y contratos** | Definir quién crea, aprueba, modifica, desactiva y consulta; reglas de publicación; versión; consumidores; API/contrato; validación de estado y ámbito; cache invalidation. Reutilizar TASK-046/TASK-062/AUD-NG-175/AUD-NG-158. | RACI, contrato lógico, política de fuente de verdad y matriz de consumidores. | Fuente, escritor autorizado y contrato de lectura claramente definidos. |
| **S01-6 — Perfil de calidad sin mutación** | Con autorización, ejecutar conciliación de solo lectura sobre datos reales; medir IDs duplicados, códigos repetidos por namespace, referencias huérfanas, estados inválidos, ciclos, vigencias superpuestas y registros sin correspondencia. | Informe de calidad con conteos, muestras anonimizadas, excepciones y SHA del snapshot. | 100% de registros clasificados o excepciones con dueño/plan; ningún cambio automático. |
| **S01-7 — Decisión y traspaso** | Presentar opciones, impactos y riesgos; registrar la decisión aprobada; actualizar el mapa/contrato y preparar el alcance de T153-S02/S03 sin implementarlos prematuramente. | ADR/acta de decisión, modelo lógico aprobado, crosswalk y plan de transición. | Criterios originales de T153-S01 satisfechos; desbloqueo explícito de la siguiente subtarea por dependencias. |

### 10.81.6 Criterios verificables de cierre de T153-S01

T153-S01 solo puede declararse completada cuando exista evidencia de:

- Autoridad institucional formal y responsable del dato.
- Fuente canónica identificada por dominio y alcance; si hay varios dominios, precedencia y crosswalk explícitos.
- Claves estables e inmutables diferenciadas de nombre/código visible.
- Semántica de activo/inactivo, vigencia, cierre, reactivación y preservación histórica.
- Jerarquía organizativa aprobada, sin ciclos, y relaciones matriciales separadas.
- Inventario de escritores, lectores y consumidores con contratos compatibles.
- Correspondencia de registros clasificada; conflictos y huérfanos identificados, sin asignación automática.
- Política de cambios, auditoría, sincronización, caché y responsable de aprobación.
- Decisión explícita sobre propietario institucional frente a custodio departamental para cada clase de recurso, sin adelantar el esquema de T153-S03.
- Code Review documental y trazabilidad al requisito original; no se requiere modificar código si el entregable de S01 es exclusivamente de autoridad/modelado.

**Pruebas que corresponden al diseño/contrato:** unicidad de clave; estabilidad ante renombre; rechazo de ID/código no válido; referencias inactivas; parent inexistente; ciclos; vigencia temporal; equivalencia ambigua; unidades sin crosswalk; usuario con múltiples adscripciones; herencia no autorizada. Son criterios planificados, no pruebas ejecutadas en C1.410.

### 10.81.7 Decisiones institucionales y límites de aplicación

IMA no puede ni debe decidir por una institución usuaria quién aprueba su organigrama, cuál catálogo refleja su estructura real, qué unidades se superponen, quién es dueño/steward de cada dominio ni qué relaciones jerárquicas conceden autoridad. Esas decisiones pertenecen a cada institución y se configuran en su propio espacio institucional.

**La ausencia de decisiones o documentos institucionales NO bloquea requisitos funcionales ni el desarrollo genérico de IMA.** Sin organigrama aprobado ni documentos de una institución usuaria, la plataforma puede especificar, auditar, implementar y probar localmente con datos sintéticos:
- Modelos configurables de institución/tenant, unidades, departamentos, tipos organizativos, jerarquías y relaciones no jerárquicas.
- Catálogos configurables/versionados, claves estables, estados y vigencias, sin imponer valores universales.
- Roles, capacidades, ámbitos, membresías, responsabilidades, propiedad/custodia de recursos, delegaciones y reglas de autorización.
- Contratos, validaciones, aislamiento multiinstitución, auditoría, administración y flujos para que cada institución gestione su configuración.
- Adaptadores, interfaces y mecanismos para seleccionar fuentes institucionales, conciliar catálogos y registrar aprobaciones cuando cada institución los configure.

La aprobación institucional y la autorización específica de datos reales se exigen únicamente para actos que dependen de esa institución: elegir su fuente canónica, declarar su organigrama real, ratificar titulares/competencias, cargar o migrar sus datos, asignar propietarios/membresías/permisos productivos o ejecutar actos jurídicos en su nombre. No se deben crear valores reales por inferencia.

Por tanto:
- **T153-S01 conserva un bloqueo acotado** a seleccionar/ratificar la fuente canónica y reconciliar datos institucionales reales. No bloquea el diseño ni la implementación del motor genérico configurable ni tareas independientes ejecutables con datos sintéticos.
- No se selecciona A/B/C/D como fuente canónica real por intuición; sí se pueden diseñar contratos y mecanismos neutrales que soporten cualquiera de las opciones.
- No se fusionan catálogos reales, no se alteran `DepartamentoID`, no se asignan owners reales ni se migran datos productivos sin autorización. Estas restricciones no impiden construir y probar capacidades genéricas equivalentes.
- T153-S02…S08 y TASK-696 deben reevaluarse individualmente mediante §6.1 y sus requisitos originales. Una dependencia institucional solo bloquea el componente o acto que requiera datos/decisiones reales; no se presume que bloquee toda tarea por compartir el tema «departamentos» o «roles». No se elimina ni cambia una dependencia explícita sin el procedimiento formal de resolución.
- F29-TASK05↔F29-TASK17 conserva su ciclo PM-00; esta regla arquitectónica no lo resuelve.

**Estado C1.410, reinterpretado por esta regla transversal:** la investigación no cierra T153-S01 ni autoriza asignaciones o migraciones reales; tampoco justifica bloquear el desarrollo genérico de IMA.


## 10.82. PM-01 — regla obligatoria de asignación de autoridad por roles configurables (C1.411)

### 10.82.1 Decisión de diseño incorporada
Se registra a solicitud del usuario una regla transversal: **toda asignación de responsabilidad y autoridad sobre antecedentes, expedientes, documentos y procesos se define por roles funcionales configurables desde la plataforma; no por nombres personales estáticos**. El organigrama funcional representa roles/puestos y relaciones, nunca titulares nominales.

La plataforma debe permitir configurar catálogo de roles/capacidades, ámbito institucional y departamental, membresías con vigencia, matriz de operaciones por clase de recurso, responsables funcionales, custodios, aprobadores, firmantes, suplencias y delegaciones temporales. Los workflows se dirigen al rol; el motor resuelve el ocupante vigente al momento de la acción.

### 10.82.2 Distinción crítica de identidad y responsabilidad
La regla no elimina autenticación ni trazabilidad individual. IMA debe conservar en auditoría protegida la identidad autenticada del actor y el rol/ámbito efectivo bajo el que actuó, mientras que las reglas de autoridad y la configuración institucional no se codifican por nombre personal. La identidad histórica de quien actuó no es una asignación permanente ni debe convertirse en clave de autorización.

### 10.82.3 Requisitos funcionales mínimos
1. CRUD administrativo autorizado de roles y capacidades, con versionado.
2. Asignación/revocación de usuarios a roles por tenant/unidad y periodo efectivo.
3. Matriz rol × tipo de antecedente/documento × operación × ámbito.
4. Resolución dinámica de ocupante para aprobaciones, firmas, certificaciones y custodia.
5. Delegación/suplencia temporal, con motivo, otorgante, alcance, vencimiento y revocación.
6. Segregación de funciones y prohibición de autoasignación de autoridad superior.
7. Denegación por defecto cuando falta ocupante, membresía, ámbito o política.
8. Historial inmutable/auditable de cambios de configuración y de acciones ejecutadas.

### 10.82.4 Pruebas requeridas antes de implementación
- Sustitución de ocupante sin reescritura de antecedentes/documentos históricos.
- Revocación y expiración de asignación, incluyendo sesiones/tokens conforme al control de identidad.
- Aprobación atribuida al rol y al actor autenticado real.
- Bloqueo por ausencia de ocupante elegible.
- Rechazo de autoasignación y combinaciones incompatibles.
- No escalamiento horizontal/vertical entre unidades ni tenants.
- Búsqueda, lectura, descarga, exportación, firma y endpoints directos respetan la matriz.
- Ausencia de nombres personales hardcodeados en reglas, código, plantillas o workflows.

### 10.82.5 Dependencias y límites
La falta de aprobación del organigrama o de un catálogo departamental real no es una dependencia para definir ni implementar la matriz genérica de autorización. El motor configurable, sus contratos, reglas, interfaces administrativas y pruebas con fixtures/datos sintéticos pueden desarrollarse conforme a los requisitos de IMA sin documentos de una institución usuaria.

La aprobación institucional se exige solo al configurar en producción valores reales: unidades, cargos, jerarquías, responsables, propietarios/custodios, membresías, permisos y delegaciones; también al elegir fuentes canónicas o realizar migraciones/actos institucionales. La ausencia de esos valores debe manejarse mediante configuración pendiente y denegación segura de operaciones que requieran una asignación real, no mediante el bloqueo del desarrollo de la plataforma.

No se crean asignaciones productivas por inferencia. Los componentes genéricos pueden implementarse y probarse con datos sintéticos. Las dependencias concretas se verifican tarea por tarea mediante §6.1; no se extiende una dependencia de configuración institucional al motor genérico completo.

**Resultado C1.411, precisado:** la regla de responsabilidad/autoridad por roles configurables es un requisito funcional de IMA; la configuración real corresponde a cada institución. La ratificación institucional no es condición para desarrollar el mecanismo genérico.


### 10.83 PM-01 — Motor configurable de roles, responsabilidades y autoridad (C1.412; precisión arquitectónica C1.413)

