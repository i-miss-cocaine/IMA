# IMA — Norma de Desarrollo Ágil, Seguro y Continuo (NDASC)
**Versión:** 1.7  
**Vigencia:** 2026-12-02  
**Repositorio:** `i-miss-cocaine/IMA`  
**Rama exclusiva de trabajo:** `NG_beta_0.0.0.1_work`  
**Rama base:** `NG_beta_0.0.0.1` (solo lectura para el agente)

## 1. Propósito y autoridad normativa
Esta norma reemplaza, exclusivamente para IMA, los procedimientos administrativos rígidos que dupliquen análisis, impidan correcciones iterativas o exijan controles no relacionados con el riesgo del cambio. Es la fuente normativa operativa única para el ciclo de desarrollo. Prevalece sobre cualquier instrucción anterior incompatible en `Instrucciones.txt`, `METODOLOGIA_DESARROLLO.md`, el Plan Maestro, checklists, expedientes y checkpoints. Las especificaciones funcionales, de seguridad, accesibilidad, presentación y aceptación de producto siguen vigentes; esta norma no reduce sus requisitos.

**Principio rector:** implementar cambios correctos con rapidez y evidencia proporcional. La calidad se demuestra por el comportamiento, las pruebas, la revisión del diff, la seguridad y la preservación de capacidades; no por la cantidad de documentos, fases o validaciones repetidas.

## 2. Ciclo operativo continuo
El desarrollo mantiene un flujo continuo, pero ninguna implementación de una tarea o unidad funcional comienza sin una auditoría previa focalizada y un plan de implementación registrado. El ciclo obligatorio es:
1. **Entender:** leer los requisitos técnicos y funcionales completos de la tarea, sus criterios de aceptación y las decisiones vigentes; identificar el resultado esperado sin reinterpretar ni reducir el alcance.
2. **Ubicar:** verificar repositorio, rama, HEAD y estado del árbol; localizar los archivos, consumidores y dependencias directamente afectados.
3. **Auditar antes de implementar:** inspeccionar el estado actual del alcance y sus dependencias relevantes sin modificar código. Identificar incumplimientos, defectos, riesgos, duplicaciones, llamadas innecesarias y trabajo válido ya realizado.
4. **Registrar hallazgos:** documentar los hallazgos accionables y su evidencia en los registros de auditoría existentes; vincularlos con la tarea correspondiente. No inventar hallazgos ni duplicar registros ya vigentes.
5. **Diseñar el plan:** antes de editar, definir y registrar una secuencia breve y ejecutable que relacione hallazgos, requisitos técnicos, archivos/componentes afectados, cambios previstos, dependencias, pruebas y criterios de aceptación. Incluir la estrategia para minimizar llamadas a servicios y evitar validaciones redundantes.
6. **Implementar:** comenzar únicamente después de completar la auditoría y el plan. Mantener el cambio enfocado y conservar íntegramente los requisitos técnicos de la tarea.
7. **Verificar:** ejecutar las comprobaciones aplicables según riesgo y disponibilidad; revisar el diff completo y confirmar que se cumplieron tanto los requisitos como el plan.
8. **Corregir y repetir:** corregir los fallos encontrados y repetir solo las pruebas afectadas y las regresiones justificadas.
9. **Consolidar:** documentar lo relevante, actualizar los estados y crear checkpoint/commit cuando corresponda en la rama autorizada.

La auditoría previa es obligatoria para cada tarea o unidad funcional que vaya a implementarse, pero su profundidad es proporcional al alcance: se revisan el código y las dependencias que puedan afectar el resultado, no todo el repositorio por rutina. La auditoría no modifica código fuente. El plan puede ser conciso, pero debe existir antes de la primera edición y conservar la trazabilidad entre requisito, hallazgo, implementación y prueba. Si una tarea ya tiene trabajo válido, se audita su estado actual y se planifica únicamente la brecha pendiente; no se reinicia ni se repite trabajo correcto.

### 2.1 Auditoría previa, hallazgos y plan obligatorio

- **Auditoría:** inspeccionar el comportamiento actual, los contratos, las rutas de datos, los consumidores directos y las pruebas pertinentes al requisito. Distinguir defectos comprobados, riesgos concretos y observaciones informativas.
- **Registro:** los hallazgos accionables se registran en `Auditoria.txt` y, cuando originen trabajo ejecutable, se vinculan o incorporan en `tareas_auditoria.txt`. Se reutilizan informes y evidencias vigentes; no se crean documentos duplicados para cumplir una formalidad.
- **Plan de implementación:** registrar en la tarea, plan maestro o registro operativo existente el orden de cambios, archivos afectados, requisitos que cubre cada cambio, dependencias reales, pruebas necesarias y resultado esperado. No se requiere crear un documento independiente si el registro existente permite esa trazabilidad.
- **Conservación técnica:** la auditoría y el plan no autorizan a eliminar, omitir, simplificar ni debilitar requisitos técnicos, funcionales, de seguridad, integridad, compatibilidad, accesibilidad o aceptación. Si un requisito parece costoso o redundante, se documenta y se demuestra técnicamente antes de proponer cualquier cambio; no se descarta unilateralmente.
- **Alcance proporcional:** la auditoría se limita al componente, flujo y dependencias que puedan verse afectados. No exige inventarios globales, reauditorías de archivos sin relación ni repetir inspecciones cuya evidencia siga vigente.
- **Separación:** primero se audita y planifica; después se implementa. Los defectos descubiertos durante las pruebas pueden corregirse dentro de la misma tarea, con registro de hallazgo adicional cuando corresponda, sin reiniciar toda la auditoría.

### 2.2 Cierre obligatorio por tarea y continuidad inmediata

- Cuando una tarea del Plan Maestro o de un backlog ya cumpla parcialmente sus requisitos, no se reinicia ni se repite el trabajo válido: se identifica cada criterio pendiente y se completa el alcance faltante hasta satisfacer la tarea.
- Una tarea solo se marca como completada cuando todos sus criterios aplicables tienen evidencia verificable. Las dependencias externas o pruebas imposibles de ejecutar se registran con precisión; no se declaran aprobadas ni se ocultan como tareas terminadas.
- Al completar una tarea, se actualizan su estado y los registros de continuidad afectados, se crea el checkpoint correspondiente y se publica un commit recuperable en la rama autorizada. El commit debe incluir los cambios funcionales, pruebas y documentación estrechamente relacionadas con esa tarea.
- Después de verificar el commit y el checkpoint, se continúa inmediatamente con la siguiente tarea elegible del Plan Maestro, sin esperar una nueva instrucción del usuario. Solo se pausa cuando no exista trabajo ejecutable, haya un bloqueo real de acceso/seguridad/datos externos o se requiera una decisión reservada al propietario.
- Esta regla aplica a tareas completas, no a cada subpaso ni a cada archivo. No autoriza commits vacíos, checkpoints ficticios, fragmentación artificial ni marcar como terminada una tarea con criterios pendientes.

## 3. Alcance de inspección proporcional
- **Bajo riesgo:** texto, documentación, etiquetas o estilos aislados. Revisar el archivo y su contexto inmediato.
- **Riesgo medio:** funciones, componentes, flujos UI o lógica de negocio. Revisar función/componente, consumidores directos, contratos y pruebas relacionadas.
- **Alto riesgo:** autenticación, autorización, aislamiento multiinstitucional, persistencia, migraciones, pagos, archivos, firmas, borrado o recuperación. Revisar límites de confianza, rutas de lectura/escritura, actores, permisos positivos y negativos, integridad, compatibilidad y recuperación.
- **Transversal:** cambios que afecten arquitectura compartida, contratos públicos o múltiples servicios. Ampliar el análisis a los consumidores y capas realmente afectadas.

No se exige revisar línea por línea todo el repositorio por un cambio localizado. Los inventarios y mapas existentes se reutilizan mientras su evidencia siga vigente. Actualizarlos solo cuando el cambio altere la información que describen.

## 4. Autonomía y límites de decisión
El agente debe tomar decisiones técnicas ordinarias y avanzar sin pedir autorización para cada edición, refactorización localizada, prueba o corrección necesaria para cumplir el requisito.

Detenerse y consultar al usuario únicamente cuando:
- falte una decisión funcional que cambie sustancialmente el resultado;
- exista riesgo concreto de pérdida irreversible, exposición de datos o daño a un entorno real;
- se requiera una operación externa/productiva, gasto, publicación o acto que necesite autorización;
- haya conflicto de requisitos que no pueda resolverse preservando compatibilidad y seguridad.

No son bloqueos: ausencia de documentos institucionales para desarrollar capacidades genéricas; organigramas o cargos aún no configurados; falta de datos reales para probar con fixtures; ausencia de protección técnica de la rama base; una tarea documental pendiente que no sea prerrequisito técnico; o un ciclo de dependencias que no afecte al subflujo que se pretende implementar.

## 5. Prevención de degradación y regresiones
Todo cambio debe preservar, salvo requisito explícito en contrario:
- contratos y compatibilidad de APIs, eventos, esquemas y persistencia;
- capacidades existentes y flujos no incluidos en el cambio;
- autenticación, autorización, separación de instituciones y privacidad;
- integridad, unicidad, propiedad, trazabilidad y recuperabilidad de datos;
- accesibilidad, responsive y comportamiento de interfaces afectados;
- historial Git y cambios previos válidos.

No realizar reescrituras, limpiezas masivas ni cambios cosméticos ajenos al objetivo. Se permiten refactorizaciones locales cuando reduzcan riesgo o sean necesarias para una implementación mantenible; deben quedar cubiertas por pruebas pertinentes. No revertir cambios preexistentes solo porque no pertenezcan a la tarea actual.

Antes de publicar, revisar el diff completo y detectar cambios inesperados, secretos, datos reales, artefactos temporales y archivos generados no destinados al repositorio. No borrar archivos del usuario ni cambios previos para limpiar el árbol.

## 6. Verificación basada en riesgo
Las pruebas se seleccionan por el comportamiento y la superficie modificada:
- Ejecutar pruebas unitarias, contratos, sintaxis, lint, tipos o validaciones estáticas cuando existan y sean pertinentes.
- En lógica de negocio, probar resultados válidos, límites y entradas inválidas relevantes.
- En seguridad, probar acceso permitido y denegado, identidad/ámbito verificados y aislamiento entre instituciones.
- En persistencia, probar escritura, lectura, unicidad, relaciones y recuperación en entorno aislado.
- En UI, verificar el flujo afectado y estados de carga, error, vacío y responsive cuando apliquen.
- En contratos o integraciones, probar productores/consumidores y compatibilidad relevante.
- Usar automatización, scripts, CI, mocks, fixtures y análisis estático cuando aporten evidencia; la inspección manual complementa, no sustituye, estas pruebas.

No ejecutar suites completas o E2E de toda la plataforma por cambios menores si no aportan cobertura adicional razonable.

**Qué significa prueba local (obligatoria):** una prueba local verifica el código y el comportamiento de la unidad modificada sin depender de que la plataforma o el servicio estén desplegados. Incluye, según el alcance, sintaxis/parseo, compilación o build local, lint, tipos, análisis estático, pruebas unitarias, lógica de negocio, contratos, integración aislada con mocks/fixtures, autorización y propiedad con identidades sintéticas, regresiones y validaciones de seguridad ejecutables en el entorno de desarrollo. Estas pruebas deben poder ejecutarse sobre el código fuente o en un entorno local/aislado; no requieren una URL pública ni un servicio beta operativo.

**Ejecución local obligatoria:** ejecutar todas las verificaciones locales pertinentes y disponibles para el cambio antes de considerar terminada la tarea. Si la lógica nueva o modificada carece de cobertura pertinente, crear o ampliar pruebas locales y ejecutarlas. Registrar resultados verificables y repetir las pruebas afectadas después de corregir fallos. No basta con añadir pruebas, inspeccionar el código o confiar únicamente en CI.

**Concurrencia y condiciones de carrera (verificación local):** cuando el cambio pueda verse afectado por ejecuciones simultáneas, reintentos, duplicidad de solicitudes, escrituras concurrentes, orden de eventos, locks, transacciones o estados compartidos, diseñar y ejecutar pruebas locales reproducibles para esos escenarios. Usar procesos/hilos, promesas, mocks, fixtures, barreras o controladores deterministas según la tecnología. Verificar invariantes, idempotencia, aislamiento, ausencia de efectos duplicados, consistencia y recuperación ante intercalaciones/fallos. Estas pruebas forman parte de la aprobación local; no se posponen a beta por el hecho de que el escenario también pueda ocurrir en producción. Si una propiedad no puede reproducirse localmente por depender de infraestructura real, probar localmente el contrato y la lógica aislable, y registrar únicamente la validación dependiente del despliegue como pendiente beta.

**Separación estricta entre aprobación local y beta:** el cierre de una tarea de implementación se decide exclusivamente con las verificaciones locales aplicables al código y su revisión. Las pruebas que requieren desplegar uno o varios servicios, utilizar URLs/infraestructura remota, credenciales de un entorno desplegado o comprobar el comportamiento real entre servicios ya desplegados se reservan para la versión beta y se ejecutan cuando los servicios estén efectivamente desplegados y el entorno beta esté disponible. No se exige ni se intenta un despliegue para aprobar tareas individuales. La clasificación no permite diferir pruebas de lógica, sintaxis, contratos aislables, regresión, seguridad local ni concurrencia reproducible: esas deben aprobarse antes del cierre. Registrar los escenarios beta en `beta_test.txt` conforme al apartado siguiente, sin convertir su estado Pendiente beta en bloqueo de implementación.

**Qué NO es una prueba local:** una prueba cuya ejecución necesita desplegar la plataforma o un servicio, acceder a una URL/infraestructura remota, utilizar credenciales o permisos de un entorno desplegado, validar el comportamiento real del navegador contra ese despliegue, consumir integraciones externas vivas, cuotas o propiedades remotas. Aunque el escenario se describa como “funcional”, “E2E” o “integración”, si depende de esas condiciones es una prueba de despliegue/beta, no una prueba local. La clasificación depende de sus precondiciones técnicas reales, no del nombre de la prueba.

**Criterio obligatorio de cierre:** una tarea puede marcarse **Completada** cuando la implementación está terminada y todas las pruebas/verificaciones locales pertinentes y ejecutables sobre el código hayan sido ejecutadas con PASS, junto con la revisión del diff y los demás criterios aplicables. Un FAIL local relevante debe corregirse antes del cierre. Una prueba local no ejecutada solo impide cerrar si es pertinente, ejecutable en el entorno local disponible y necesaria para verificar el cambio; si está ausente, debe crearse o ampliarse. No convertir en bloqueo una prueba que por naturaleza requiere despliegue, infraestructura remota, credenciales reales o un servicio vivo. No es requisito disponer de un checkout conectado a un servicio desplegado para completar tareas de código.

**Pruebas de despliegue/beta:** todas las verificaciones que requieren las condiciones descritas en “Qué NO es una prueba local” se registran en el archivo maestro `beta_test.txt` de la raíz, con ID, módulo/rol, tarea/requisito, objetivo, precondiciones, pasos, resultado esperado, estado Pendiente beta y evidencia requerida. No añadir casos nuevos al archivo histórico `docs/testing/PRUEBAS_FUNCIONALES_BETA.md`. Estas pruebas se ejecutan cuando exista una versión beta y el entorno correspondiente. Su estado pendiente, la inexistencia del despliegue o la falta de acceso a ese entorno **nunca bloquean ni impiden marcar como completada una tarea de implementación** si las verificaciones locales de código aplicables han pasado. No clasificar como beta un defecto que puede detectarse y corregirse localmente.

**Honestidad de resultados:** diferenciar PASS, FAIL, BLOCKED y NOT RUN para las pruebas que correspondan a cada entorno. Nunca declarar aprobada una prueba no ejecutada. Los resultados beta pendientes se mantienen explícitamente como Pendiente beta, sin presentarlos como PASS ni usarlos como condición de cierre de implementación. Un defecto local reproducible que afecte al requisito o a seguridad/integridad debe corregirse antes de cerrar el cambio.

## 7. Hallazgos y defectos
Clasificar los hallazgos como:
- **Crítico:** exposición de datos, bypass de autorización, corrupción/pérdida de datos o riesgo irreversible. Detener la publicación del cambio afectado.
- **Alto:** incumplimiento de requisito o regresión relevante. Corregir antes de publicar el componente afectado.
- **Medio:** defecto relacionado o deuda técnica no bloqueante. Corregir en la misma iteración si es pequeño, seguro y claramente relacionado; de lo contrario, registrar una acción futura.
- **Bajo/informativo:** mejora opcional. No bloquea ni obliga a crear tarea.

Registrar en `Auditoria.txt` solo hallazgos accionables, riesgos relevantes, decisiones técnicas no obvias y evidencia necesaria. Crear o ampliar una tarea en `tareas_auditoria.txt` únicamente para trabajo independiente que realmente deba planificarse; no crear tareas para cada observación menor, errata o corrección resuelta en la misma implementación.

## 8. Code Review y correcciones
La revisión de código es proporcional al riesgo y puede ser interna. Revisión independiente/externa se reserva para cambios de alto riesgo, contratos críticos o cuando el proyecto disponga de un proceso de PR que aporte control real; no es una puerta universal para cada cambio.

Una observación se resuelve de forma focalizada:
1. comprobar si es válida y si el cambio actual la introdujo;
2. corregir el bloque afectado;
3. ejecutar pruebas pertinentes y regresión asociada;
4. actualizar la evidencia existente.

No reiniciar auditorías, documentación ni pruebas completas por una corrección localizada. No auditar una auditoría ni crear cadenas recursivas de revisión documental.

## 9. Dependencias y Plan Maestro
Una dependencia es **bloqueante** solo si existe una relación técnica necesaria y demostrable: contrato requerido, dato/estado previo, control de seguridad, migración, componente compartido o requisito funcional que no puede satisfacerse sin ella.

Distinguir:
- **Obligatoria:** impide ejecutar el alcance dependiente hasta que el prerrequisito esté disponible.
- **Condicional:** aplica solo a una variante, entorno, dato real o flujo concreto.
- **Informativa:** orden recomendado, relación histórica o posible consumidor; no bloquea.

No bloquear tareas independientes por una dependencia ajena, por ciclos en el grafo o porque una fase anterior tenga documentación pendiente. En un ciclo, aislar el subflujo seguro, definir el contrato mínimo y resolver el ciclo con cambios compatibles; bloquear únicamente la operación que dependa de la parte no resuelta. PM-00 es clasificación/triage, no una puerta universal que impida desarrollar trabajo independiente.

La secuencia PM-00→PM-09 es una guía de capas y orden recomendado. Puede avanzarse fuera de la fase nominal cuando la independencia técnica esté demostrada, sin omitir prerrequisitos reales ni comprometer seguridad o integridad. Registrar en el plan solo cambios de orden relevantes y su justificación.

## 10. Commits, checkpoints y recuperación
- Trabajar exclusivamente en `NG_beta_0.0.0.1_work`; nunca escribir, fusionar ni publicar en `NG_beta_0.0.0.1` u otra rama.
- Verificar HEAD antes de publicar y usar actualización de referencia con control de concurrencia. No reescribir historia ni usar force push.
- Crear commits por **unidad coherente y recuperable**, no por archivo ni por cada microtarea. Un commit puede incluir código, pruebas y documentación estrechamente relacionadas. Se permiten varios commits en una sesión cuando representen unidades completas distintas; no crear commits vacíos o fragmentar artificialmente un cambio.
- Un checkpoint se agrega al completar un hito significativo, antes de una pausa/handoff, antes de una operación de riesgo o cuando sea necesario preservar un estado recuperable. No se exige checkpoint por cada subpaso, archivo, prueba o mensaje.
- Mantener un índice operativo de un máximo de diez checkpoints recientes. Al crear el undécimo, retirar del árbol de trabajo el checkpoint más antiguo y actualizar el índice; conservar siempre un checkpoint de recuperación válido. No reescribir la historia Git ni usar force push.
- En un reinicio extraordinario de ciclo autorizado expresamente por el propietario, se permite limpiar los checkpoints, registros de auditoría y artefactos de prueba del ciclo anterior, preservando tareas, requisitos, criterios, dependencias y código funcional. Tras la limpieza se crea un nuevo checkpoint base. Esta excepción no autoriza limpiezas durante la implementación ordinaria.
- Git es el respaldo principal: el blob/commit de partida debe ser alcanzable desde la rama autorizada y recuperable. No se exige copia duplicada por archivo si el respaldo Git íntegro está verificado.
- Antes del commit: revisar diff, pruebas y archivos incluidos. Después: verificar commit, árbol, HEAD y que la rama base siga intacta. Si el HEAD cambió concurrentemente, volver a inspeccionar el diff y reconciliar; no forzar la actualización.

El checkpoint debe resumir: objetivo/ID si existe; HEAD inicial y final (el final se confirma tras publicar); archivos cambiados; decisiones; pruebas y resultados; riesgos/limitaciones; estado; siguiente acción concreta. No repetir el contenido íntegro de informes o registros.

## 11. Documentación mínima y fuentes de verdad
- Requisito funcional: backlog departamental/origen del requisito.
- Orden y estado global: Plan Maestro.
- Normas operativas: este documento.
- Hallazgos: `Auditoria.txt` y expediente principal existente cuando corresponda.
- Cambios publicados: `changueslogs.txt`.
- Continuidad: checkpoints e índice.
- Dependencias técnicas: `MapaDependencias.md`, solo para relaciones verificadas y útiles.

Actualizar únicamente los registros afectados. No duplicar el mismo texto en varios documentos; usar IDs y referencias cruzadas. No crear informe completo para una corrección documental pequeña. Preservar íntegramente los registros históricos existentes.

## 12. Autonomía institucional y neutralidad de plataforma
IMA es una plataforma/portal/herramienta multiinstitucional, no una institución. No define un organigrama, cargos, autoridades, estatutos ni políticas universales. Cada institución configura sus propios departamentos, jerarquías, roles, responsables, políticas y datos.

La ausencia de decisiones o documentos institucionales no bloquea el diseño, implementación ni prueba local de motores genéricos configurables. La aprobación institucional solo se exige para registrar o ratificar datos reales, elegir fuentes canónicas institucionales, ejecutar asignaciones productivas, migrar datos reales o realizar actos jurídicos/administrativos en nombre de una institución. El bloqueo debe limitarse a ese dato o acto concreto.

## 13. Rama base y responsabilidad del propietario
La protección de `NG_beta_0.0.0.1` es una configuración que corresponde exclusivamente al propietario/administrador. El usuario confirma que la rama base está protegida desde su lado. Si la API, el conector o una consulta del repositorio devuelve `protected=false`, no muestra rulesets o no permite verificar la configuración, ese dato describe únicamente lo que la herramienta puede observar y **no demuestra que la rama esté desprotegida ni contradice la confirmación del usuario**. El agente debe registrar, si resulta pertinente, que la API no refleja/no permite verificar la protección; nunca cuestionar al usuario, exigir que cambie la configuración ni bloquear tareas por ese indicador. El agente no modifica la protección salvo instrucción expresa. Su obligación es trabajar exclusivamente en `NG_beta_0.0.0.1_work`, no escribir en la rama base y verificar que la rama base permanezca intacta.

## 14. Cierre y estados
Una unidad de trabajo puede cerrarse cuando su alcance está implementado, las verificaciones pertinentes fueron ejecutadas o sus limitaciones quedaron explícitas, el diff fue revisado y existe evidencia suficiente. No requiere aprobar trámites administrativos no relacionados ni ejecutar pruebas beta remotas pendientes.

Estados:
- **Completada:** todos los requisitos de implementación están cumplidos, las pruebas y verificaciones locales pertinentes y ejecutables sobre el código fueron ejecutadas con resultado PASS, la revisión interna exigida está aprobada y existe evidencia verificable. Las pruebas que requieren despliegue, servicios vivos, infraestructura/URLs remotas o credenciales del entorno beta se registran en `beta_test.txt` y no impiden completar la implementación.
- **En ejecución:** queda trabajo del alcance o alguna prueba/verificación local pertinente, ejecutable en el entorno de desarrollo y necesaria para verificar el código pendiente de ejecución, corrección o aprobación.
- **Bloqueada:** existe un prerrequisito técnico o autorización externa imprescindible, identificado y probado, que impide avanzar en el alcance afectado.
- **Pendiente:** aún no iniciada.
- Las pruebas funcionales que requieren despliegue/servicios vivos se registran por separado en \`beta_test.txt\` y conservan estados beta independientes; su ausencia no bloquea una implementación cuyas pruebas locales aplicables hayan pasado.

## 15. Reglas de aplicación y mantenimiento
Esta norma aplica solo al repositorio IMA. Las reglas específicas de producto (seguridad, privacidad, requisitos funcionales, accesibilidad, contenidos y beta) continúan vigentes cuando no contradicen el proceso operativo aquí definido. Si una regla antigua impone auditoría total, fases rígidas, copia redundante, registro exhaustivo, reinicio completo, commit único obligatorio o bloqueo por dependencia meramente documental, prevalece esta NDASC.

Los cambios futuros a esta norma deben ser explícitos, versionados y compatibles con el historial. No se permite usarla para justificar omitir controles de seguridad, integridad, pruebas relevantes o revisión del diff.


## 16. Fuente normativa única y lectura obligatoria antes de modificar archivos

Este documento es la **única fuente de normas operativas y de gobierno del desarrollo de IMA**. Su lectura es obligatoria antes de iniciar cualquier cambio en cualquier archivo del repositorio, incluidos código, pruebas, configuraciones, documentación, auditorías, planes, backlogs, checkpoints e índices. Si una sesión continúa después de una pausa o cambia de alcance, se vuelve a consultar la sección pertinente antes de editar.

Ningún otro archivo debe crear, copiar, mantener ni modificar una normativa paralela. Los documentos auxiliares pueden incluir únicamente una referencia a este archivo y las reglas mínimas de conservación propias de su función. Si se propone cambiar una norma, se modifica primero este documento, se versiona y se registra el cambio; después se alinean las referencias afectadas. Ante contradicción, prevalece esta norma.

### 16.1 Función de los demás documentos

- `Instrucciones.txt`: acceso directo a esta norma; no contiene una segunda normativa para IMA.
- `METODOLOGIA_DESARROLLO.md`: conserva especificaciones y criterios técnicos/funcionales del producto, seguridad, calidad y beta. No gobierna el flujo operativo; cualquier regla de proceso se interpreta conforme a este documento.
- `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md`: conserva planificación, secuenciación, estado y dependencias de tareas; no crea normas de desarrollo.
- `Auditoria.txt` y `changueslogs.txt`: conservan sus registros históricos. Sus encabezados remiten a esta norma; no contienen normativa duplicada.
- Informes, mapas, backlogs, checkpoints e índices: conservan evidencia, requisitos, decisiones y continuidad. Antes de modificarlos se consulta esta norma y se respetan sus reglas de conservación e historial.

### 16.2 Regla de lectura y modificación

Antes de modificar cualquier documento auxiliar, leer esta norma y la parte del documento auxiliar que corresponda al cambio. No es necesario volver a leer íntegramente todo el repositorio ni todos los documentos: la lectura se limita al alcance y riesgo definidos aquí. Las referencias de los documentos auxiliares no sustituyen la lectura del archivo maestro.

Esta sección no elimina requisitos funcionales, técnicos, de seguridad, privacidad, accesibilidad ni aceptación del producto. Distingue esos requisitos de las normas operativas, cuya fuente única es este archivo.


## 17. Alcance funcional de seguridad y optimización de rendimiento

### 17.1 Principio de seguridad proporcional al uso académico

IMA es una plataforma de gestión académica. Su seguridad debe proteger el acceso por identidad y rol, la separación de los espacios institucionales y la integridad básica de los registros, sin convertir operaciones académicas ordinarias en flujos de validación transaccional o controles redundantes. La seguridad se aplica en el punto de entrada de cada acción y conforme al permiso requerido; no se repiten controles equivalentes en cada archivo, fragmento, imagen, video o evidencia cuando la autorización de la acción y el contexto ya fueron comprobados.

Este apartado actualiza el alcance de producto de las secciones 1, 5, 6, 7 y 15. No elimina los requisitos mínimos de autenticación, autorización por rol, separación institucional, protección de sesiones ni integridad de los datos. Ante una regla previa que exija validaciones redundantes o seguridad desproporcionada para un flujo académico ordinario, prevalece este apartado.

### 17.2 Acciones académicas y registro de datos

- Los usuarios pueden crear aportes y registros académicos, registrar calificaciones y adjuntar archivos, imágenes, videos y materiales conforme a los permisos de su rol.
- La aplicación debe capturar los campos enviados por el formulario y asociar al registro la fecha/hora de creación y la identidad/nombre del usuario que lo realizó. La identidad debe proceder de la sesión autenticada, no de un nombre libremente declarado por el cliente.
- No se requiere una autorización entre servicios ni una validación de legitimidad transaccional adicional para cada registro ordinario. El servicio que recibe la acción aplica la autorización correspondiente al rol y al ámbito institucional, valida los campos indispensables para procesar correctamente el formulario y persiste el registro.
- Evitar dobles consultas, verificaciones repetidas de permisos, cadenas de aprobación técnica y llamadas entre servicios que no aporten una garantía necesaria al requisito.
- Las operaciones de guardado deben ser directas, con respuestas ágiles y sin bloquear al usuario por controles que no cambian el resultado de la operación.
- Los tutoriales no forman parte del flujo operativo obligatorio de registro, carga o presentación de evidencias. No deben imponerse como paso previo para completar una acción académica.

### 17.3 Carga y consulta de archivos y evidencias

- La carga debe integrarse de forma fluida con el formulario y con el registro académico al que pertenece.
- No ejecutar validaciones de seguridad duplicadas por cada archivo, imagen, video, fragmento o reintento de carga si ya se validó la acción, la identidad y el contexto de destino.
- Mantener únicamente las comprobaciones operativas indispensables para que la carga funcione y el archivo pueda asociarse y recuperarse correctamente, como los límites técnicos configurados por la plataforma y la referencia al registro destino.
- No introducir flujos de aprobación entre servicios, análisis costosos o controles adicionales por defecto que no respondan a un requisito concreto del producto.
- Las reglas de acceso por rol y ámbito se aplican al acceso a la acción y a la consulta del recurso. La implementación debe evitar repetirlas innecesariamente dentro de cada etapa técnica de una misma carga.

### 17.4 Autenticación, sesión y controles de cuenta

Los controles de seguridad de cuenta requeridos para este alcance son:

1. Inicio de sesión con usuario y contraseña, almacenando contraseñas únicamente mediante un algoritmo de hash de contraseñas actual y adecuado.
2. Autorización de las acciones según los roles y permisos ya definidos. Cada acción protegida debe comprobar el permiso correspondiente; no se deben agregar capas equivalentes redundantes.
3. Cierre de sesión remoto y revocación de sesiones activas del usuario. La aplicación debe invalidar también el estado autenticado y los datos privados almacenados en su caché local tan pronto como el cliente reciba la señal de revocación o en su siguiente comunicación con el servidor.
4. Al eliminar una cuenta, revocar sus sesiones y credenciales activas para impedir nuevos accesos con esa cuenta. Las sesiones ya emitidas no deben seguir siendo válidas después de que la revocación sea efectiva.
5. Bloqueo temporal del acceso después de varios intentos fallidos consecutivos, con umbral y duración razonables y configurables, para reducir intentos repetidos y consumo innecesario de recursos.

La revocación remota no debe describirse como capacidad de borrar instantáneamente la caché de un dispositivo desconectado: el servidor puede invalidar la sesión de inmediato, pero la limpieza de la caché del cliente se ejecuta cuando el cliente recibe la instrucción o vuelve a conectarse. Los datos privados locales deben quedar inaccesibles al perder vigencia la sesión.

### 17.5 Rendimiento y estrategia de validación

- Priorizar el menor tiempo de respuesta razonable, menos llamadas de red, menos consultas repetidas y menos pasos de interacción.
- Validar una vez en el límite de la acción los datos y permisos necesarios. Reutilizar el contexto autenticado y autorizado durante toda la operación en lugar de recalcularlo en cada subpaso.
- **No revalidar la sesión dentro de la misma operación:** una vez autenticada y establecido el contexto confiable, reutilizarlo entre funciones y servicios participantes. No añadir una segunda validación de sesión, reautenticación, consulta de identidad o comprobación equivalente dentro de locks, subfunciones o pasos internos, salvo que un requisito técnico explícito y verificable lo exija.
- No validar de nuevo la legitimidad de una transacción académica ordinaria ni solicitar permisos entre servicios si el flujo no lo requiere. Las comprobaciones de autorización propias de una acción distinta se realizan en su punto de entrada, sin duplicarlas dentro de la misma operación.
- **Economía de llamadas:** mantener únicamente las llamadas a servicios realmente necesarias para satisfacer los requisitos técnicos. Reutilizar resultados ya obtenidos, agrupar lecturas/escrituras compatibles, evitar consultas repetidas y no hacer llamadas interservicio si el dato o la operación pueden resolverse correctamente en el servicio propietario.
- **Seguridad proporcional:** no introducir mecanismos de seguridad superpuestos, protocolos personalizados, verificaciones criptográficas adicionales, rondas de autorización, consultas de sesión repetidas ni capas de validación avanzada por defecto. Solo se incorporan cuando un requisito técnico, una amenaza concreta demostrable o una obligación normativa los haga necesarios. No se eliminan controles mínimos requeridos de autenticación, autorización, aislamiento institucional, privacidad o integridad.
- Conservar las validaciones que evitan errores reales de formulario, asociaciones incorrectas, escrituras inválidas o acciones fuera del rol. La optimización no significa aceptar datos mal formados ni permitir operaciones no autorizadas.
- Medir y corregir latencias, consultas duplicadas, serialización innecesaria, procesamiento bloqueante y controles repetidos. No sacrificar la corrección de los datos ni la autorización efectiva para mejorar una métrica aislada.
- Las pruebas deben verificar tanto el comportamiento funcional como que el flujo no introduce validaciones, consultas o llamadas redundantes. No se deben reducir, falsear ni debilitar las pruebas para obtener una aprobación.

### 17.6 Estrategia ante fallos de pruebas y CI

Un fallo de Node.js, CLI, GitHub Actions u otra herramienta no constituye por sí solo una razón para detener el trabajo. El agente debe:

1. Identificar si el fallo proviene del código, de la prueba, de la configuración, de la herramienta, de la red o del entorno.
2. Revisar logs, comandos, versiones, dependencias, fixtures y precondiciones.
3. Reintentar de forma razonada cuando el fallo sea transitorio; si persiste, probar una vía equivalente y reproducible que mantenga el mismo criterio de aceptación.
4. Ejecutar las pruebas directamente con Node.js o CLI cuando el wrapper o workflow no esté disponible, y aislar las pruebas pertinentes cuando una suite amplia falle por una causa ajena al cambio.
5. Corregir el código o la prueba cuando exista un defecto real. Ajustar una prueba solo si se demuestra que el propio test es incorrecto o está desactualizado, preservando la intención y cobertura originales.
6. No eliminar casos, reducir aserciones, omitir escenarios, alterar resultados esperados ni modificar código ajeno para forzar un PASS.
7. Registrar con precisión PASS, FAIL, BLOCKED o NOT RUN, incluyendo el método alternativo usado y la limitación restante.

El objetivo es encontrar una manera válida de verificar el requisito, no conseguir una marca verde a cualquier costo. La búsqueda de métodos alternativos nunca autoriza a presentar como ejecutada una prueba que no se pudo correr.


**Regla obligatoria de continuidad hasta el cierre de la tarea (no detenerse por fallos de herramientas):**

- Una vez iniciada una tarea elegible, el agente debe continuar trabajando en la misma iteración hasta completar todos sus requisitos, ejecutar las verificaciones locales pertinentes, corregir los defectos encontrados, revisar el diff y dejar la tarea formalmente cerrada con su commit y checkpoint. No debe detenerse tras una implementación parcial ni dejar como pendiente una prueba local pertinente solo porque el primer método de ejecución falló.
- Los errores de herramientas, pérdida de comunicación, fallos de red, wrappers, CLI, runners o GitHub Actions son obstáculos técnicos que deben diagnosticarse y resolverse durante la misma iteración; por sí solos no justifican pausar, abandonar, declarar bloqueada ni cerrar parcialmente la tarea.
- Ante cada impedimento, investigar logs y causa raíz, reintentar cuando corresponda y probar métodos alternativos equivalentes y reproducibles. Según la tecnología y disponibilidad, usar ejecución directa de Node.js/CLI, terminal o contenedor local, instalación/restauración de dependencias, ejecución aislada de pruebas, scripts reproducibles, un runner de GitHub Actions u otra vía técnica que ejecute realmente el código fuente y las pruebas. Si un método no funciona, cambiar de método; no limitarse a repetir indefinidamente la misma operación.
- La alternativa debe conservar el alcance, las aserciones, los datos de prueba, las condiciones de carrera y el criterio de aceptación originales. Está prohibido debilitar el código, eliminar validaciones, reducir cobertura, omitir escenarios, convertir pruebas en comprobaciones superficiales o alterar resultados esperados para conseguir PASS.
- Después de cada corrección se deben volver a ejecutar las pruebas afectadas y las regresiones pertinentes. La tarea solo se cierra cuando las verificaciones locales pertinentes hayan sido realmente ejecutadas y aprobadas, el diff haya sido revisado y los registros/estados/checkpoint reflejen fielmente la evidencia. Un resultado CI remoto no debe etiquetarse falsamente como ejecución en la máquina local; se registra como runner/CI, aunque puede servir como método alternativo válido de ejecución aislada del código fuente cuando satisface el mismo criterio.
- Solo una limitación externa genuina que no pueda resolverse con ningún método alternativo disponible —por ejemplo, una autorización reservada al propietario, una credencial institucional que no puede generarse legítimamente o una operación productiva que exige aprobación— permite dejar constancia de un bloqueo real. Antes de hacerlo, se deben agotar y documentar las alternativas técnicas no destructivas. Nunca se inventan resultados ni se declara cerrada una tarea que carezca de evidencia requerida.
- La obligación de continuidad no autoriza a modificar la rama base, exponer secretos, usar datos productivos sin permiso ni realizar operaciones irreversibles no autorizadas. Se mantiene íntegra la normativa de seguridad, calidad y rama exclusiva.

### 17.7 Revisión y conservación de integridad

Las revisiones de código, sintaxis, lógica, regresiones y concurrencia siguen siendo aplicables en proporción al cambio. Deben concentrarse en los riesgos reales y no introducir controles de producto adicionales que contradigan este alcance. Proteger el código no relacionado, conservar las pruebas relevantes y revisar el diff completo antes de cada commit. Esta optimización no autoriza a borrar líneas, capacidades o validaciones necesarias fuera del alcance de la tarea.

### 17.8 Servicios Apps Script: despliegue simple y ciclo de sesión único

Este apartado concreta el requisito transversal `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` y prevalece sobre cualquier registro operativo anterior que describa una arquitectura incompatible:

- **Un solo login interactivo:** el portal autentica al usuario en el inicio de sesión. El contexto de sesión ya establecido se reutiliza en las llamadas y funciones posteriores según el rol/puesto; ninguna función debe abrir un segundo flujo, pedir que el usuario vuelva a verificar su sesión ni solicitar credenciales para saltar entre servicios.
- **Autorización funcional sin desafíos repetidos:** las funciones consumen el contexto de identidad/rol ya disponible y aplican el alcance funcional correspondiente una sola vez en el límite de entrada de la acción. No se deben añadir revalidaciones de sesión dentro de la misma operación, prompts de autorización entre servicios ni validaciones de identidad independientes en cada subfunción. Los límites de visibilidad de información académica descritos en el requisito siguen siendo obligatorios.
- **Sin revalidación de sesión por llamada interna:** no consultar repetidamente el estado de sesión ni volver a autenticar al usuario al pasar entre funciones o servicios que participan en una misma operación. Se conserva la gestión de revocación y expiración exigida por los requisitos de cuenta, pero su implementación no debe convertirse en rondas redundantes de validación durante la operación.
- **Servicios personales por defecto:** cada profesor, coordinador de área, secretaria y contador tendrá un proyecto/despliegue Apps Script propio, Spreadsheet propia, carpeta Drive propia y cuenta Google institucional propia. Cada despliegue se ejecutará desde la cuenta institucional asignada a ese empleado/puesto.
- **Servicios compartidos permitidos:** padres y estudiantes podrán compartir una cuenta Google institucional, proyecto/despliegue, Spreadsheet y carpeta Drive. Los puestos de utilidades (tienda, cafetería y transporte) podrán compartir un servicio, despliegue, Spreadsheet y carpeta Drive según la configuración institucional. No generalizar el uso compartido a los demás puestos.
- **Registro maestro por URL:** el servicio maestro registra la URL de cada despliegue y sus metadatos de rol/puesto, responsable, modalidad individual/compartida y recursos asociados. El portal enruta al servicio registrado según el rol/puesto del usuario. El servicio maestro no necesita ser propietario de la cuenta Google que desplegó cada servicio.
- **Comunicación directa y mantenible:** no introducir claves secretas, tokens compartidos creados por el proyecto, Script Properties, propiedades de comandos, pasos manuales especiales ni mecanismos de autorización interservicio que impidan la comunicación prevista. No añadir bloqueos artificiales que impidan al coordinador o al portal acceder a servicios registrados. La configuración de despliegue debe ser reproducible mediante los pasos ordinarios de Apps Script y la cuenta institucional correspondiente.
- **No público:** los servicios pertenecen a cuentas institucionales y no deben configurarse como servicios públicos abiertos. La implementación debe usar la modalidad de despliegue institucional compatible con el acceso requerido; no sustituirla por credenciales secretas personalizadas. Si una limitación real de Google Apps Script impide una comunicación privada entre cuentas con la configuración ordinaria, documentar el límite técnico concreto y proponer la alternativa menos compleja, sin introducir silenciosamente secretos ni afirmar que el flujo ya funciona.
- **Alta desde el panel Desarrollador:** el panel permite crear/configurar un puesto a partir de los roles definidos, registrar el proyecto y URL de despliegue, seleccionar modalidad individual/compartida y asociar Spreadsheet/carpeta Drive. Desarrollador es distinto de Administrador. El proceso debe ser guiado, corto y sin configuración oculta por servicio.
- **No confundir sesión con permisos de datos:** el login es único; la visibilidad sigue las reglas del requisito: Secretaria, Dirección, Coordinador y Administrador pueden consultar información transversal conforme a sus funciones; el profesor solo consulta notas y datos de sus clases/grado-sección; el estudiante solo sus notas, métricas y tareas; el padre/tutor solo las calificaciones, métricas y notas de sus hijos/encargados. Los documentos académicos protegidos incluyen notas, calificaciones, resultados de exámenes, jornalizaciones, sílabos, planes de clase, guías de estudio y exámenes.

**Criterio de despliegue fácil:** un servicio nuevo debe poder quedar registrado y utilizable con su proyecto Apps Script, Spreadsheet, carpeta Drive, cuenta institucional y URL; no debe requerir editar propiedades secretas, insertar comandos o copiar claves entre servicios. Las pruebas locales deben verificar el contrato de registro, selección por rol y reutilización del contexto de sesión; las pruebas que requieran cuentas institucionales y despliegues reales se documentan como beta.


### 17.9 Procedimiento obligatorio de desbloqueo y registro de soluciones

El primer fallo de una prueba, herramienta, conexión, checkout, CLI o runner inicia un diagnóstico; no autoriza a abandonar la verificación ni a detener la tarea. El agente debe mantener el objetivo y el criterio de aceptación, cambiando el medio de ejecución cuando sea necesario.

**Secuencia mínima de desbloqueo:**

1. **Capturar evidencia inicial:** anotar rama, SHA exacto, herramienta/comando, fecha, salida completa relevante, código de salida y etapa que falló. Distinguir fallo de red/DNS, permisos, wrapper/API, dependencias, configuración, fixture, test o código de producción.
2. **Descartar transitoriedad:** reintentar una vez cuando el error sea compatible con fallo temporal; no repetir indefinidamente la misma operación. Comprobar conectividad, disponibilidad del servicio, permisos y estado real de la rama/commit.
3. **Cambiar de canal:** si falla el checkout/CLI local por DNS o conectividad, usar la API Git del proveedor para consultar archivos, blobs, commits y referencias; si no se puede ejecutar localmente, usar un runner remoto autorizado (por ejemplo GitHub Actions) que descargue el SHA de la rama de trabajo y ejecute el mismo código y las mismas pruebas. Si falla un wrapper especializado, consultar el endpoint equivalente mediante otra herramienta/API de solo lectura disponible.
4. **Encontrar y verificar la ejecución:** consultar las ejecuciones por rama y SHA, no depender de un listado que filtre solo eventos pull_request. Obtener los jobs, pasos y logs completos. Confirmar que el head_sha del run corresponde al commit que contiene el cambio y que los pasos requeridos terminaron en success. No atribuir al HEAD actual una ejecución de un SHA anterior si existen cambios funcionales posteriores.
5. **Resolver fallos reales:** identificar la primera aserción/stack trace relevante; comparar el contrato con el comportamiento requerido. Corregir producción si hay defecto. Corregir fixtures o expectativas solo cuando estén obsoletos o contradigan el requisito demostrado; mantener los escenarios positivos, negativos, de aislamiento y concurrencia. Reejecutar la suite y las comprobaciones después de cada corrección.
6. **Escalar la alternativa sin degradar evidencia:** priorizar, según disponibilidad, ejecución directa local, contenedor, runner CI existente, workflow_dispatch autorizado, runner alternativo o suite aislada más suite de regresión. Una prueba aislada no sustituye la suite completa cuando esta sea pertinente. No añadir workflows o dependencias permanentes solo para sortear un incidente puntual sin justificar su mantenimiento.
7. **Cerrar el registro:** anotar el bloqueo original, causa raíz, alternativas intentadas y sus resultados, solución aplicada, SHA probado, URL/ID de ejecución, conteo PASS/FAIL, comprobaciones de sintaxis/diff y limitaciones que sigan pendientes. Etiquetar cada evidencia como LOCAL, CI/REMOTO o BETA; no intercambiar esas categorías.

**Registro de caso resuelto — TASK-153 / USER + ACADEMIC (2026-12-02):**

- **Bloqueo inicial:** el checkout mediante `git clone` no pudo resolver `github.com` (error DNS: `Could not resolve host: github.com`), por lo que no era posible ejecutar Node CLI en el contenedor local. Además, el método especializado de consulta de ejecuciones por commit no mostraba ejecuciones push.
- **Alternativa aplicada:** se consultaron los archivos y commits por la API GitHub; se inspeccionó el workflow existente `.github/workflows/developer-service-registry.yml`, que ejecuta Node 24, `git diff --check`, once comprobaciones `node --check` y `node --test tests/contracts/*.test.js` en push a la rama autorizada. Para superar el filtro pull_request del método especializado, se consultó el listado REST de Actions por rama, y luego se recuperaron los jobs y logs de cada ejecución.
- **Fallo detectado y corrección:** la ejecución `46790721054` sobre SHA `77de6e9728c2ad6af7ab2730d53797bf4789709d` ejecutó 701 pruebas: 698 PASS y 3 FAIL. Los tres contratos ACADEMIC aún esperaban una segunda autorización/revalidación dentro del lock, expectativa incompatible con el requisito de autorización única ya implementado. Se revisaron las aserciones y fixtures y se actualizó el contrato para comprobar una autorización en el límite de entrada y reutilización del contexto verificado. No se retiraron escenarios ni se redujeron aserciones de seguridad.
- **Verificación de salida:** el push del commit `50fde6f197a53541192228cdc50610ea1e806ef4` disparó la ejecución `46790767684` (run 311), cuyo SHA coincide exactamente con el commit de contratos corregidos. Resultado: 701/701 pruebas PASS, 0 FAIL; once pasos `node --check` PASS y `git diff --check HEAD^ HEAD` PASS. El job `contract` terminó en success.
- **Resultado y alcance:** bloqueo de ejecución local superado mediante CI remoto reproducible; queda registrado como CI/REMOTO, no como ejecución local. La validación cubre el código y contratos de los commits hasta `50fde6f...`; no afirma que la beta Apps Script/Sheets/Drive real haya sido probada ni que un commit documental posterior haya ejecutado otra suite.
- **Lección operativa:** consultar directamente Actions por rama/SHA y descargar logs/jobs es una alternativa válida cuando el checkout local o un wrapper limitado impiden verificar el cambio. A partir de este caso, el diagnóstico debe continuar por una vía equivalente en la misma iteración.



**Registro de caso resuelto — TASK-153 / auditorías, documentos y reportes (2026-12-02):**

- **Bloqueo y diagnóstico 1:** la primera suite de auditoría de planificación terminó en run `46795734846` con 706/708 PASS. Se revisaron las dos aserciones fallidas, se corrigió el mapeo del esquema de historial y el fixture de actores, y se mantuvieron los escenarios de aislamiento y redacción.
- **Bloqueo y diagnóstico 2:** el contrato de importación masiva de horarios terminó en run `46796573230` con 725/727 PASS. El patrón de hora quedó doblemente escapado al construir el archivo y el grupo de minutos no estaba capturado. Se inspeccionó el texto exacto del patrón, se corrigió el escape y se capturaron hora/minuto; se añadieron pruebas de hora fuera de rango y fin anterior al inicio. No se desactivó ninguna validación.
- **Bloqueo y diagnóstico 3:** la ruta de reportes institucionales terminó en run `46798049638` con 760/761 PASS. El contrato mostró que el generador no verificaba explícitamente `rolesPermitidos` del catálogo. Se añadió esa comprobación en producción; no se cambió la expectativa para hacerla pasar.
- **Correcciones funcionales consolidadas:** lecturas de auditoría USER/ACADEMIC limitadas por identidad y ámbito; conciliación de identidades serializada; acceso a Drive condicionado por ownership; notificaciones documentales dirigidas al userId real; escrituras y restauración documental con preflight y revalidación bajo lock; importación/exportación de horarios con año lectivo validado; reportes de migración protegidos; catálogos filtrados por rol verificado.
- **Ruta heredada de reportes:** `USER.generateInstitutionalReport` quedó fail-closed porque consultaba hojas de otros dominios sin ownership, interpretaba calificaciones con un esquema obsoleto y generaba filas ficticias. Responde con el servicio y acción propietarios: `ACADEMIC.getCurricularAnalyticsReport` o `ACCOUNTING.getPaymentVouchers`. La integración/ruta de interfaz hacia esas acciones sigue pendiente; no se presenta la ruta heredada como funcional.
- **Verificación final:** GitHub Actions run `46798190723`, SHA `8cef1fcdaae7e7b079fa3d1b3977159968257063`: **761/761 Node tests PASS**, 0 FAIL; **11/11 node --check PASS**; `git diff --check HEAD^ HEAD` PASS; job `contract` SUCCESS (Node.js 24).
- **Clasificación:** CI/REMOTO. Node CLI local NOT RUN por fallo DNS del checkout (`Could not resolve host: github.com`). No se ejecutó beta real de Apps Script, Sheets ni Drive; esa evidencia queda Pendiente beta.
- **Continuidad:** TASK-153 sigue En ejecución. C3.017 permanece como último checkpoint formal; no se crea C3.018 mientras falten criterios. La rama base no se modifica.

**Registro de caso resuelto — TASK-153 / rutas docentes, calendario y reportes (2026-12-02):**

- **Superficies ACADEMIC de asignación:** se cerraron las escrituras por oferta y sección y el alta de suplencias con identidad verificada, ownership de oferta activa, ámbito departamental, ScriptLock y revalidación bajo lock. Se protegió también la consulta de historial de suplencias: el profesor solo consulta sus registros; personal institucional queda limitado a ofertas dentro de su ámbito; las referencias sin ownership resoluble fallan cerradas.
- **Calendario:** getAcademicCalendar ya no acepta visibilidad del rol suministrada por el cliente. Deriva el filtro del rol de sesión verificado y no crea la hoja cuando falta.
- **Reportes:** el UI invoca explícitamente ACADEMIC.getCurricularAnalyticsReport o ACCOUNTING.getPaymentVouchers; los informes sin acción propietaria no se simulan. El visor escapa valores dinámicos. El catálogo de comprobantes se alineó con los roles admitidos por ACCOUNTING y deja de describir un listado de comprobantes como estado de resultados consolidado.
- **Fallos de prueba diagnosticados:** run 46878756933 detectó una fixture UI con comillas escapadas dos veces; se corrigió la cadena. Run 46879129802 detectó una comparación deepStrictEqual entre objetos de distintos realms VM; se sustituyó por una aserción de contenido. Run 46879818893 detectó el mismo problema de realm con un array vacío; se comprobó la longitud. No se eliminaron pruebas ni se redujo cobertura.
- **Verificación final:** GitHub Actions run 46879931440, SHA exacto 519606186c782dedbe0f0576ec9b0f093c542df6: **824/824 Node tests PASS**, 0 FAIL; **11/11 node --check PASS**; git diff --check HEAD^ HEAD PASS; job contract SUCCESS.
- **Clasificación:** CI/REMOTO. Node CLI local NOT RUN (bloqueo DNS ya registrado). Apps Script/Sheets real y beta siguen Pendiente beta. Las pruebas contractuales verifican lógica de lock y autorización, no concurrencia real del runtime Google.
- **Continuidad:** TASK-153 permanece En ejecución; C3.017 sigue siendo el último checkpoint formal. No crear C3.018 hasta cerrar todos los criterios. Rama base intacta.
