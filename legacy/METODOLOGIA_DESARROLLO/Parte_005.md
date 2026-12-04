# 14. REGLA ABSOLUTA
SI NO SE AUDITA, NO SE MODIFICA.
SI NO SE DOCUMENTA, NO EXISTE.
SI NO SE PUEDE TRAZAR, NO SE APRUEBA.
SI NO PASA CODE REVIEW, NO SE CIERRA.
EL INCUMPLIMIENTO DE CUALQUIER PASO DEL PRESENTE COMPENDIO INVALIDA EL PROCESO COMPLETO Y REINICIA LAS ACCIONES DESDE LA FASE DE AUDITORÍA INICIAL.


# 15. CONTROL DE COMMITS CONSOLIDADOS (REGLA OBLIGATORIA)

1. **Un solo commit por iteración completa:** cada iteración de trabajo debe quedar registrada en exactamente un commit final que agrupe todos los archivos modificados como consecuencia de esa iteración.
2. **Agrupación completa:** antes de crear el commit se deben identificar, preparar y revisar todos los cambios relacionados, incluidos código, pruebas, changueslogs.txt, informes y checkpoints, respetando las restricciones particulares de cada archivo y fase.
3. **PROHIBIDOS los commits atómicos:** nunca crear commits independientes por archivo, documento, carpeta, subtarea o avance intermedio. No publicar un commit para «guardar» una parte mientras se sigue editando.
4. **La organización por tareas/lotes no fragmenta la publicación:** pueden documentarse tareas y subtareas por separado, pero todos los cambios de la misma iteración se reúnen en un único commit. No crear un commit por cada tarea si forman parte de la misma iteración. Solo se permiten commits separados cuando el usuario lo autorice expresamente.
5. **Cierre antes de confirmar:** revisar el diff completo; verificar que no falten archivos, que no se incluyan modificaciones ajenas y que se preserven todos los registros históricos. El checkpoint obligatorio debe estar incluido en ese mismo commit.
6. **Integridad y trazabilidad:** el mensaje del commit debe identificar la iteración y su propósito. El commit debe ser descendiente del HEAD verificado de la rama de trabajo autorizada. No reescribir historia ni usar force push, salvo excepción expresa, específica y documentada del usuario para consolidar una misma iteración que haya quedado fragmentada por commits parciales. La excepción se limita a la rama de trabajo autorizada, exige conservar todos los cambios y commits independientes ajenos a esa iteración, registrar los HEAD de origen y destino, usar control de concurrencia al actualizar la referencia y verificar que la rama base permanezca intacta. La autorización no se extiende a otras tareas, ramas ni operaciones.
7. **Bloqueos o fallos:** si no es posible incluir/publicar todos los cambios en un único commit, detenerse sin crear commits parciales. Documentar el bloqueo en el checkpoint preparado y reportarlo. No dividir el trabajo para eludir límites/cuotas.
8. **Verificación posterior:** confirmar el SHA final, el árbol, la lista de archivos y el HEAD de la rama después de publicar. Verificar también que la rama base permanezca sin cambios. No crear un segundo commit solo para añadir el SHA del commit que contiene el propio checkpoint; ese SHA se confirma externamente y se informa en el reporte.
9. **Alcance:** esta regla aplica a auditorías, documentación, desarrollo, correcciones, verificaciones y cualquier otra tarea de IMA. No autoriza modificar archivos prohibidos ni omitir fases, revisiones, aprobaciones, respaldos o controles establecidos en las demás reglas.

Esta sección reemplaza cualquier interpretación anterior de «un commit por tarea» que genere más de un commit para una misma iteración. No deroga las demás restricciones de alcance, seguridad, revisión ni preservación histórica.

# 16. CHECKPOINTS OBLIGATORIOS Y CONTROL DE CONTINUIDAD

1. **Checkpoint como condición de cierre:** toda iteración debe terminar con un checkpoint actualizado en el archivo de contexto existente. También es obligatorio antes de cualquier pausa planificada, interrupción, transferencia a otro agente/chat, cierre de sublote o detención por bloqueo. No se puede declarar terminada una iteración sin él.
2. **Checkpoint como condición de inicio:** antes de comenzar, el agente debe leer el último checkpoint y comprobarlo contra el estado real de GitHub. Si el checkpoint está ausente, incompleto, contradictorio o apunta a una rama/HEAD distinto, primero debe resolver la discrepancia y documentarla; no continuar a ciegas.
3. **Acumulación e inmutabilidad:** cada checkpoint se agrega como nueva entrada cronológica. Está prohibido borrar, sustituir, resumir o reordenar checkpoints/registros previos, o crear un segundo archivo de contexto con otra extensión.
4. **Datos obligatorios:** incluir repositorio, archivo de contexto exacto, rama base, rama de trabajo, HEAD de partida verificado, último commit conocido, último ID/tarea/lote completado, elemento en curso y estado, siguiente elemento exacto, archivos y funciones/secciones/rangos inspeccionados, propósito de la inspección, hallazgos respaldados, requisitos pendientes, SHAs de respaldo, pruebas ejecutadas/no ejecutadas, archivos modificados/no modificados, restricciones/bloqueos y próxima acción concreta.
5. **Punto de reanudación reproducible:** especificar qué archivo abrir, qué función/segmento revisar, qué criterio se estaba contrastando, qué resultado se obtuvo y qué consulta concreta sigue. No usar frases vagas como «continuar auditoría».
6. **Cierre Git:** preparar el checkpoint junto con los demás cambios antes del commit único de la iteración. Tras publicar, verificar que ese commit contiene el checkpoint. Como el SHA de un commit no puede incluirse dentro del contenido que determina su propio SHA, registrar dentro del checkpoint el HEAD de partida y la indicación «commit de cierre: el commit que contiene este checkpoint»; consultar el HEAD de la rama después de publicar y comunicar el SHA final en el reporte y/o PR. No crear un segundo commit para añadirlo.
7. **Bloqueo:** si no es posible preparar o publicar el checkpoint dentro del commit único, detenerse sin commits parciales. El estado no se considera cerrado; informar qué quedó preparado y qué impidió publicarlo.
8. **Auditoría de continuidad al reanudar:** verificar rama/HEAD de ambas ramas, leer contexto/metodología/plan/informes citados, comprobar cambios posteriores que puedan invalidar evidencia y continuar desde el siguiente elemento pendiente sin repetir trabajo concluido salvo que haya una razón documentada.


9. **Identificador de sesión de chat/auditoría:** cada checkpoint debe incluir un ID de sesión único, el checkpoint inicial de esa sesión y su estado (abierta o cerrada). ChatGPT no expone un identificador técnico estable de conversación; por tanto, se utilizará un identificador operativo generado para la auditoría, con formato `IMA-AUDIT-YYYYMMDD-HHMMZ` (añadir sufijo si se necesita evitar colisión). Este ID no debe presentarse como ID nativo de ChatGPT. Todos los checkpoints intermedios y el checkpoint final de una misma conversación conservarán el mismo ID. El último checkpoint de la conversación indicará explícitamente el checkpoint de inicio, el checkpoint de cierre, la hora UTC de cierre y el estado «sesión cerrada». Una conversación posterior recibirá un ID nuevo.


# 17. CONTROL DE PUBLICACIÓN EN GITHUB

1. **Atribución basada en evidencia:** distinguir entre bloqueo previo al despacho por la capa de seguridad/ejecución, error del conector y respuesta HTTP de GitHub. Solo atribuir un rechazo a GitHub cuando exista respuesta verificable con estado y mensaje. Si la operación se detiene antes del despacho, registrar «bloqueo previo al despacho; causa interna no expuesta».
2. **Registro técnico:** documentar operación, etapa alcanzada (blob, tree, commit o actualización de referencia), rama, HEAD esperado, tamaño aproximado del contenido, fecha/hora, mensaje literal y código HTTP o request ID cuando estén disponibles. Nunca incluir credenciales, tokens ni secretos.
3. **Clasificación del resultado:** interpretar los códigos HTTP únicamente cuando estén presentes en la respuesta: 401/403 para autenticación o permisos; 404 para repositorio/ruta/referencia; 409 para conflicto de estado; 422 para validación de la solicitud o del árbol; 429 para límite de solicitudes; 5xx para fallo del servicio. Un mensaje genérico no permite asignar una causa específica.
4. **Publicación controlada:** consultar HEAD y árbol completos de la rama autorizada; preparar todos los objetos y entradas; construir el árbol nuevo sobre el árbol completo verificado; crear un único commit cuyo padre sea el HEAD consultado; actualizar la referencia con control de concurrencia; volver a consultar la rama y verificar SHA, árbol y archivos incluidos.
5. **Concurrencia:** si el HEAD cambia antes de actualizar la referencia, detener la publicación, comparar el estado vigente con el conjunto preparado y obtener una nueva base verificada antes de continuar. Nunca sobrescribir cambios concurrentes ni utilizar una actualización forzada no autorizada.
6. **Bloqueo previo al despacho:** cuando la capa de seguridad impida la operación antes de llegar a GitHub, detener la publicación. No sustituir la operación bloqueada por escrituras parciales, rutas alternativas ni cambios de rama. Registrar el bloqueo en el checkpoint y solicitar una vía autorizada.
7. **Condición de cierre:** si no es posible publicar en un único commit todos los cambios y el checkpoint obligatorio, no publicar una parte. Mantener la iteración abierta, documentar el estado preparado y comunicar la operación que quedó bloqueada.
8. **Alcance:** esta sección complementa las reglas de commits y checkpoints de las secciones 15 y 16. La rama base permanece protegida y no se modifica durante este procedimiento.

