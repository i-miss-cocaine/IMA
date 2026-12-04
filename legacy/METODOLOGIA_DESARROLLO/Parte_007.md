# 19. CONTINUIDAD, AUDITORÍA DE LA TAREA ANTERIOR Y RECUPERACIÓN DE INTERRUPCIONES

Esta sección es obligatoria al iniciar cada tarea, al cambiar de agente/chat y después de cualquier interrupción, pérdida de contexto, archivo truncado, contenido ilegible o escritura incompleta. Complementa las fases 0–7; no las sustituye.

## 19.1 Fase previa obligatoria: continuidad y verificación del último checkpoint

Antes de editar cualquier archivo, el agente debe:

1. Leer el último checkpoint de `Auditoría/Contexto_personal.txt` de principio a fin y registrar su ID, sesión, tarea anterior, estado declarado, fase PM, HEAD de partida, commit de cierre y siguiente acción exacta.
2. Consultar la rama autorizada `NG_beta_0.0.0.1_work`, obtener su HEAD y árbol actuales y compararlos con el checkpoint. Verificar también que la rama base protegida no haya sido modificada por la iteración.
3. Comprobar si el commit indicado existe, si es ancestro del HEAD actual y qué archivos contiene. No asumir que un checkpoint equivale a una publicación confirmada.
4. Reconstruir el estado real de la tarea anterior: Pendiente, En ejecución, Bloqueada o Completada. Contrastar el backlog departamental, el plan maestro, `tareas_auditoria.txt`, el informe de auditoría, el diff/commit y las pruebas registradas.
5. Si el HEAD, rama, commit, archivos o estado contradicen el checkpoint, detener el trabajo normal y entrar al protocolo de recuperación de 19.4. No iniciar la siguiente tarea hasta resolver o documentar formalmente el bloqueo.

## 19.2 Auditoría de la tarea anterior antes de iniciar la siguiente

En cada nueva iteración se auditará la tarea que el checkpoint identifica como la última ejecutada, incluso si fue declarada Completada:

1. Recuperar el ID exacto de la tarea anterior y abrir su requisito íntegro en el archivo departamental indicado por `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md`, sección 9. Consultar además el plan, sus dependencias, el informe de auditoría de origen cuando exista, la ficha de `tareas_auditoria.txt` si la tarea fue derivada de auditoría y el checkpoint de cierre.
2. Verificar que los cambios reales del commit correspondan al alcance, archivos, criterios de aceptación y exclusiones del requisito. Comprobar comportamiento, persistencia, permisos, regresión, pruebas y Code Review exigibles.
3. Si la tarea anterior estaba En ejecución o quedó interrumpida, identificar qué partes sí llegaron al HEAD publicado y cuáles quedaron sin aplicar. No dar por ejecutado ningún cambio que solo figure en notas o en el contexto del agente.
4. Registrar los resultados de esta auditoría en un informe nuevo o en el informe de seguimiento que corresponda, sin sobrescribir evidencia anterior. Asentar los hallazgos en `Auditoria.txt`.
5. La tarea anterior conserva Completada si todos sus requisitos de implementación están satisfechos y existe evidencia de autoauditoría y Code Review interno. No se reabre únicamente porque las pruebas beta estén pendientes. Si se descubre un incumplimiento real de implementación, reabrirla o bloquearla; no avanzar si el defecto afecta prerrequisitos.

Si no existe tarea anterior (inicio real del proyecto), dejar constancia explícita de «sin tarea previa que auditar» y continuar con la auditoría preimplementación de la tarea seleccionada.

## 19.2.1 Algoritmo excepcional: corrección de hallazgos de la auditoría de la tarea anterior y dos commits controlados

Esta regla resuelve el caso en que la auditoría obligatoria de la tarea anterior descubre que su cierre no cumple un requisito. Tiene prioridad específica sobre la regla general de commit único, pero únicamente bajo las condiciones siguientes.

**Activación — deben cumplirse todas estas condiciones:**
- El hallazgo fue detectado durante la auditoría de la tarea inmediatamente anterior, exigida por 19.2; no basta un hallazgo de la auditoría de la tarea objetivo ni una incidencia descubierta durante la implementación.
- Existe evidencia verificable de incumplimiento, defecto, omisión o riesgo que requiere una corrección ejecutable. Una observación no accionable, una sugerencia opcional o una mejora sin incumplimiento no activa esta excepción.
- El hallazgo se registra en el informe de auditoría y en `Auditoria.txt`; si es accionable, tiene una tarea identificada en `tareas_auditoria.txt` o se vincula justificadamente a la tarea anterior existente, sin duplicar IDs.
- La tarea anterior se reabre o se marca Bloqueada según el impacto. No se puede declarar satisfecha una dependencia que aún incumple sus criterios.

**Algoritmo obligatorio:**

1. **Congelar la tarea objetivo:** no implementar ni mezclar cambios de la tarea actual. Registrar su ID como «pendiente de inicio» en el checkpoint de corrección. Mantener intactos sus requisitos y su orden en el Plan Maestro.
2. **Delimitar la corrección:** vincular cada hallazgo con su evidencia, requisito incumplido, causa raíz, archivos afectados, criterio de aceptación y tarea correctiva (nueva o ampliación de la tarea anterior). La corrección se limita a cerrar esos hallazgos; no se aprovecha para introducir cambios de la tarea objetivo.
3. **Preparar el bloque A:** actualizar el informe de auditoría, `Auditoria.txt`, `tareas_auditoria.txt` y el estado del backlog/Plan Maestro cuando corresponda; implementar exclusivamente la corrección de la tarea anterior; ejecutar pruebas, autoauditoría y Code Review. Mantener el registro histórico acumulativo y anexar el changelog.
4. **Primer checkpoint y primer commit (A):** anexar al contexto un checkpoint propio de esta sesión que identifique la tarea anterior, hallazgos y sus IDs, corrección aplicada, pruebas, archivos, HEAD de partida, tarea actual congelada y acción siguiente. Publicar un primer commit que contenga únicamente la corrección de la tarea anterior y sus artefactos de auditoría/seguimiento/checkpoint. No incluir cambios funcionales ni requisitos de la tarea actual.
5. **Verificar el commit A antes de continuar:** consultar el SHA real del commit y el HEAD de la rama; comprobar árbol, diff, archivos y checkpoint; confirmar que la rama base permanece intacta. Si falla cualquier verificación, detenerse y no iniciar la tarea actual. Registrar el bloqueo sin crear un tercer commit.
6. **Reanudar la tarea actual desde el nuevo HEAD:** actualizar el punto de partida con el SHA verificado del commit A. Reauditar la corrección y confirmar que el hallazgo quedó resuelto y que las dependencias están satisfechas. Después realizar la auditoría preimplementación completa de la tarea objetivo y seguir las fases 0–7.
7. **Segundo checkpoint y segundo commit (B):** anexar un segundo checkpoint, independiente y consecutivo, que identifique el commit A y su verificación, la tarea actual, sus requisitos, implementación, pruebas y Code Review. Publicar el segundo commit con todos los cambios de la tarea actual y sus artefactos. No incorporar correcciones pendientes de la tarea anterior que debieron quedar en A.
8. **Verificar el commit B y cerrar:** comprobar SHA/HEAD, árbol, diff, ambos checkpoints, archivos y rama base. La tarea actual se declara Completada cuando sus requisitos de implementación, autoauditoría y Code Review interno estén satisfechos. Las pruebas beta pendientes se registran aparte y no son requisito para cerrar la implementación. Reportar ambos SHAs y la relación causal A → B.

**Límites inviolables de la excepción:**
- Se permiten exactamente dos commits: A para la corrección de la tarea anterior y B para la tarea actual. Nunca un tercero como parte de esta excepción.
- Cada commit incluye su propio checkpoint de cierre; el checkpoint A indica que la tarea actual aún no se ha ejecutado y el checkpoint B documenta su cierre.
- El commit A debe estar publicado y verificado antes de comenzar la implementación de la tarea actual. El commit B toma A como ancestro directo en la rama de trabajo.
- Si aparecen nuevos hallazgos sobre la tarea anterior después de A, se detiene el flujo; no se encadenan commits adicionales bajo esta excepción. Se documenta el bloqueo y se solicita una decisión sobre una nueva iteración correctiva.
- Si la corrección no puede completarse y validarse, no se publica un commit parcial ni se inicia la tarea actual.
- La excepción no aplica a hallazgos de la auditoría de la tarea objetivo, a cambios de conveniencia, a división por tamaño/cuota, ni a interrupciones de herramientas.
- Si la auditoría de la tarea anterior no produce hallazgos accionables, se continúa con la regla normal de un único commit para la tarea actual.


## 19.3 Auditoría de la tarea que se va a ejecutar y conversión de hallazgos

Después de auditar la tarea anterior:

1. Seleccionar la siguiente tarea elegible aplicando el plan maestro y la sección 6.1.
2. Abrir el requisito completo desde la ruta exacta de la sección 9; leer todos sus criterios, dependencias, exclusiones, orden local, evidencias y referencias. Consultar `Auditoría/MapaDependencias.md` y el código real relacionado.
3. Ejecutar la Fase 0 de auditoría preimplementación sobre la tarea objetivo y sus dependencias. Si falta su informe, realizar la auditoría; nunca saltarla.
4. Registrar los hallazgos y evidencias en `Auditoria.txt` y en el informe de auditoría correspondiente.
5. En la **Fase 2**, convertir todo hallazgo accionable en una tarea ejecutable en `tareas_auditoria.txt`, siguiendo la sección 3.4 y 3.11. Incluir ID, ruta del requisito de origen, hallazgo, acción concreta, dependencias, criterios de aceptación y prioridad. El informe conserva referencias cruzadas por ID. La tarea de producto objetivo conserva su estado y trazabilidad en el backlog departamental y el Plan Maestro; `tareas_auditoria.txt` registra tareas derivadas de hallazgos y no duplica automáticamente todas las tareas de producto.
6. Determinar si los hallazgos nuevos bloquean, amplían o anteceden a la tarea objetivo. Si generan una corrección necesaria para la tarea anterior o una dependencia obligatoria, ejecutar primero esa tarea derivada según el orden maestro; no continuar con la tarea objetivo hasta resolver el bloqueo.
7. Solo cuando la tarea anterior esté validada, la tarea objetivo esté auditada, sus requisitos estén claros y sus dependencias estén satisfechas, continuar a respaldo, implementación y fases 3–7.

Por tanto, la Fase 2 no es una aprobación informal ni una nota libre: es el paso obligatorio de convertir hallazgos de la auditoría previa en tareas rastreables antes de programar.

## 19.4 Protocolo de recuperación ante interrupción, corrupción o trabajo parcial

Se considera incidente de continuidad cualquiera de estos casos: archivo vacío/truncado/incompleto; formato o codificación alterados; contenido duplicado o parcialmente sobrescrito; checkpoint incompleto; agente interrumpido durante una escritura; commit/árbol preparado pero no publicado; discrepancia entre archivo, SHA, checkpoint y HEAD; o tarea marcada como completada sin evidencia.

**A. Detención y preservación**
1. Detener inmediatamente nuevas escrituras, formateos, renombrados, restauraciones automáticas y commits.
2. No borrar, sobrescribir, truncar, regenerar ni «reparar» el archivo afectado a ciegas.
3. Capturar ruta, tamaño, codificación, SHA/blob actual, HEAD, commit padre, fecha y mensaje/error disponible. Preservar una copia byte a byte fuera de la ruta afectada; no incluir secretos en el respaldo ni en el reporte. Si no es técnicamente posible crearla localmente, aplicar §3.14.1 y registrar el blob original publicado, su SHA, commit alcanzable y comando exacto de recuperación. La imposibilidad de crear una copia local no bloquea por sí sola la edición cuando el respaldo Git histórico esté íntegro y verificado; la ausencia de ambos sí obliga a detenerse.
4. Registrar si la interrupción ocurrió antes de crear blob, al crear blob, al crear árbol, al crear commit, al actualizar la referencia o después de publicar. Un blob/árbol sin referencia no significa que la rama haya cambiado.

**B. Determinación de la última versión íntegra**
1. Comparar el archivo con el blob del HEAD verificado de la rama de trabajo.
2. Si ese blob está dañado, inspeccionar el historial de commits y localizar el último blob conocido como íntegro, apoyándose en checkpoint, SHA de respaldo y evidencia de contenido completo.
3. Comparar también respaldos temporales y commits previos; no asumir que «el commit anterior» es correcto sin validar contenido y criterios.
4. Distinguir entre: (i) corrupción solo local/no publicada; (ii) objeto creado pero rama no actualizada; (iii) corrupción ya publicada en un commit; (iv) cambio concurrente de HEAD.
5. Si no puede determinarse con certeza la versión íntegra, mantener el archivo en cuarentena lógica, marcar la tarea Bloqueada y solicitar revisión; no inventar contenido ni reconstruirlo a partir de fragmentos.

**C. Restauración controlada**
1. Restaurar únicamente desde un blob/commit cuya integridad y contenido hayan sido verificados contra el último checkpoint válido y el requisito original.
2. Mantener evidencia del contenido corrupto y de la versión restaurada fuera del archivo activo; documentar ambos SHAs y el motivo de selección.
3. Comparar el archivo restaurado byte a byte o mediante SHA con la fuente validada; comprobar codificación, delimitadores, estructura, número de registros y referencias internas.
4. Si la restauración exige modificar contenido, reconstruir registros o conciliar cambios concurrentes, crear una tarea ejecutable en `tareas_auditoria.txt` y un informe de auditoría; no mezclar una reparación incierta con otra tarea funcional.
5. No usar force push, reset destructivo, limpieza de archivos ni reescritura de historia para ocultar el incidente. Publicar la restauración en un commit consolidado, con checkpoint, control de concurrencia y verificación posterior.

**D. Reanudación**
1. Actualizar el checkpoint con incidente, estado, archivo/ruta, SHAs corrupto y válido, commit/HEAD, tareas afectadas, acciones ejecutadas y pendientes.
2. Reauditar la tarea interrumpida desde su requisito completo; identificar cambios parciales, duplicados, efectos secundarios y pruebas faltantes.
3. Registrar hallazgos en `Auditoria.txt` y tareas de corrección en `tareas_auditoria.txt`.
4. Reanudar desde la primera acción no completada y demostrablemente segura; no repetir operaciones no idempotentes sin comprobar antes si su efecto ya ocurrió.
5. Solo cerrar la implementación cuando pase nuevamente autoauditoría, verificaciones técnicas internas aplicables, Code Review y actualización documental. Las pruebas beta pendientes se mantienen en el plan beta y no impiden cerrar una implementación terminada. La interrupción no convierte una tarea parcial en Completada.

## 19.5 Regla de no propagación de errores

Una implementación no terminada, no auditada internamente, corrupta o sin Code Review aprobado no puede servir como prerrequisito satisfecho. Una implementación Completada y verificada internamente sí puede satisfacer dependencias aunque las pruebas funcionales integrales estén pendientes de beta, salvo que la dependencia exija expresamente certificación funcional previa. La secuencia normal es: checkpoint verificado → auditoría anterior → hallazgos/tareas derivadas → auditoría objetivo → respaldo → implementación → verificaciones internas → autoauditoría → Code Review → estado Completada → commit único con checkpoint; las pruebas beta se administran por separado. Si la auditoría de la tarea anterior activa todas las condiciones de 19.2.1, la secuencia excepcional es: auditoría anterior → corrección aislada → pruebas/Code Review → commit A + checkpoint A → verificación de A → auditoría objetivo → implementación → pruebas/Code Review → commit B + checkpoint B.




## 19.6 Protocolo de auditoría única, trazabilidad y control de recursividad

**Objetivo:** evitar auditorías duplicadas, ciclos de revisión de informes y demoras que no aportan evidencia nueva. Aplica a todas las tareas y fases del Plan Maestro.

1. **Expediente principal único por tarea:** antes de crear un informe, consultar el registro de auditoría, el índice de informes y los hallazgos existentes. La primera auditoría completa establece el expediente principal. Las verificaciones posteriores se agregan como revisiones fechadas en ese expediente o registro vinculado; no se crea otro informe completo por rutina.
2. **Comprobar vigencia:** registrar SHA/commit auditado, alcance, criterios cubiertos, limitaciones y hallazgos abiertos. Reutilizar la evidencia mientras no existan cambios posteriores que invaliden sus conclusiones. No repetir trabajo ya demostrado y vigente.
3. **Distinguir actividades:** (a) auditoría de implementación frente a requisitos; (b) verificación focalizada de un hallazgo corregido; (c) control documental del informe/registro; y (d) incidencia metodológica. Una errata, formato, referencia rota o ajuste de checkpoint se corrige documentalmente; no reabre por sí solo la auditoría funcional.
4. **Verificación focalizada:** al corregir un hallazgo, comprobar el comportamiento, requisito, componente y dependencias afectados, además de regresiones justificadas. Registrar evidencia, resultado, SHA y estado en el expediente principal. No repetir secciones no afectadas que continúen vigentes.
5. **Reauditoría completa excepcional:** solo cuando haya cambios sustanciales de código/arquitectura; requisitos modificados; dependencia que invalide conclusiones; evidencia nueva contradictoria; o auditoría original incompleta/sin criterios obligatorios. Declarar motivo, evidencia nueva, alcance y relación con el expediente anterior. Si el cambio es parcial, limitar la revisión a ese alcance.
6. **Clasificación sin recursividad:** clasificar hallazgos como defecto de implementación dentro de la tarea, defecto relacionado que requiere tarea derivada, defecto documental o incidencia metodológica. Solo los defectos accionables de producto generan/actualizan tareas ejecutables. Buscar duplicados y ampliar el ID existente cuando corresponda. Las incidencias metodológicas actualizan normas/contexto; no generan automáticamente auditorías sobre auditorías.
7. **Prohibición de auditoría recursiva:** no iniciar una auditoría cuyo único objeto sea auditar el informe anterior, revisar la redacción/formato de otra auditoría o auditar el cumplimiento formal de otra auditoría. Resolver esos controles mediante una lista de comprobación documental acotada y corrección directa del registro. Una revisión de calidad no crea otra cadena de auditorías.
8. **Puerta de salida:** una auditoría termina cuando su alcance está evaluado y sus limitaciones y hallazgos están registrados/clasificados. No mantener una tarea en auditoría por observaciones documentales/metodológicas que no impidan determinar el cumplimiento de la implementación. Hallazgos independientes solo bloquean cuando exista dependencia técnica o de seguridad demostrable.
9. **Ficha mínima:** tarea; expediente principal; SHA/commit auditado; fecha; alcance y criterios cubiertos; hallazgos abiertos/cerrados; verificaciones focalizadas con evidencia; motivo de cualquier reauditoría completa; estado y siguiente acción. Antes de iniciar, consultar esta ficha y declarar qué trabajo vigente no debe repetirse.
10. **Decisión obligatoria:** si no existe evidencia nueva, cambio relevante, criterio pendiente ni cobertura incompleta, no repetir la auditoría: continuar con el hallazgo pendiente, la siguiente tarea elegible o la implementación correspondiente según el Plan Maestro.

