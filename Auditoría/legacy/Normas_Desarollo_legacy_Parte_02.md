<!-- Archivo legado dividido del Normas_Desarollo.md anterior. Parte 2/4; contenido original preservado íntegramente. -->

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

