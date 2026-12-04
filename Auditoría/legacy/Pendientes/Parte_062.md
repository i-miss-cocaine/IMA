- **Criterios de Aceptación:**
  - [ ] El usuario completa el flujo guiado de principio a fin sin requerir conocimientos técnicos de base de datos.
  - [ ] No es posible saltar etapas obligatorias sin cumplir sus condiciones de validación.
  - [ ] Regresar a una etapa anterior no borra las correspondencias ni configuraciones confirmadas.
  - [ ] Los errores identifican con claridad la fila y columna con instrucciones precisas de solución.
  - [ ] La interfaz funciona de forma fluida y accesible tanto en ordenadores de escritorio como en teléfonos móviles.
- **Dependencias:** Integración completa de las etapas anteriores (F35-Task01 a F35-Task13).
- **Estado:** [ ] Pendiente

---

## FASE 35 (PARTE B): REGISTRO CENTRAL DE IDENTIFICADORES Y REGLAS DE NUMERACIÓN

---
---
### [TASK-324] [F35-ID-Task06] [P1] Motor de reconstrucción, auditoría y corrección de secuencias
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Recuperación ante desastres y auditoría de integridad)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`recalculateSequenceCounters`, `auditSequenceIntegrity`)
  - Hoja de Cálculo: `SecuenciasIDs`, `AuditoriaSecuencias`
- **Subcapacidades Relacionadas:** F35-ID-11, F35-ID-15, F35-ID-17.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_REGISTRO_CENTRAL_IDENTIFICADORES_NUMERACION.md` / Sección E, G y Matriz CAR-ID-17.
- **Problema Detectado y Riesgos:**
  Al restaurar un respaldo antiguo de la hoja de cálculo o tras limpiezas de datos, el contador en `SecuenciasIDs` puede quedar por debajo del mayor identificador realmente emitido. El sistema comenzaría a generar números ya utilizados, provocando colisiones masivas en nuevas altas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Auditoría activa y detección de inconsistencias:*
     - Implementar `auditSequenceIntegrity(payload)` que compare el `UltimoNumero` registrado en `SecuenciasIDs` contra el máximo valor numérico real extraído de las tablas de datos (`Estudiantes`, `MatriculasEstudiantes`, etc.).
     - Alertar de inmediato si el contador almacenado es inferior al mayor emitido (`CONTADOR_DESFASADO_RIESGO_COLISION`).
  2. *Reconstrucción automática segura:*
     - Implementar `recalculateSequenceCounters(payload)` accesible únicamente para Administrador/Director que ajuste `UltimoNumero = max(numerosRealesEmitidos)`, garantizando que la siguiente emisión sea estrictamente superior a todos los códigos existentes.
     - Prohibir terminantemente que la reconstrucción cree registros intermedios o altere registros existentes.
- **Criterios de Aceptación:**
  - [ ] Si se detecta un contador inferior al mayor ID de la base, el sistema emite una alerta bloqueante.
  - [ ] La función de reconstrucción sitúa el contador por encima de todos los identificadores válidos existentes.
  - [ ] La operación de recálculo queda registrada en bitácora con usuario, fecha y valores anterior/nuevo.
- **Dependencias:** F35-ID-Task01, F35-ID-Task02.
- **Estado:** [ ] Pendiente

---
---
### [TASK-325] [F35-ID-Task07] [P1] Consola administrativa de gestión de series, versionado y control de permisos
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 7 (Gobernanza administrativa y control de acceso)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getSequenceDefinitions`, `updateSequenceDefinition`)
  - `teacher-dashboard.html`, `dashboard-direccion.html`, `js/config.js`
  - Hoja de Cálculo: `DefinicionesNumeracion`, `AuditoriaSecuencias`
- **Subcapacidades Relacionadas:** F35-ID-11, F35-ID-13, F35-ID-14, F35-ID-18.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_REGISTRO_CENTRAL_IDENTIFICADORES_NUMERACION.md` / Sección E, G y Matriz CAR-ID-13, CAR-ID-15, CAR-ID-18.
- **Problema Detectado y Riesgos:**
  La administración de secuencias se realiza mediante edición directa de celdas en Google Sheets por parte de técnicos. No existe una interfaz con permisos segregados donde Dirección o Secretaría puedan consultar el último número emitido, ver el estado de las series o solicitar un cambio de prefijo con aprobación auditada.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Consola de supervisión y control de series:*
     - Proveer interfaz en el panel de Dirección y Configuración para visualizar:
       * Tipo de entidad y ámbito institucional.
       * Formato oficial activo y patrón generado.
       * Último número emitido y siguiente código previsto.
       * Total de registros que utilizan la definición.
       * Historial de cambios con usuario, fecha y justificación.
  2. *Segregación de permisos y versionado:*
     - Exigir roles `Director` o `Administrador` para modificar o crear definiciones de numeración.
     - Prohibir eliminar definiciones que ya cuenten con registros asociados; permitir únicamente marcar como `Inactiva` o `Sustituida`.
     - Exigir confirmación reforzada (con ingreso de contraseña o token) si se intenta adelantar o modificar manualmente un contador.
- **Criterios de Aceptación:**
  - [ ] Solo usuarios autorizados pueden consultar y administrar la configuración de numeración.
  - [ ] Los usuarios ordinarios no tienen acceso a modificar contadores ni formatos.
  - [ ] Todo cambio en una definición queda asentado en bitácora con trazabilidad completa.
  - [ ] No es posible eliminar una serie que tenga identificadores emitidos en uso.
- **Dependencias:** F35-ID-Task02, F35-ID-Task06.
- **Estado:** [ ] Pendiente

---

## FASE 37: AISLAMIENTO DE DATOS Y ASIGNACIÓN POR DEPARTAMENTO

---
---
### [TASK-326] [F37-Task06] [P1] Diagnóstico de coherencia departamental y detección de registros desalineados
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Supervisión proactiva e integridad interdepartamental)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`diagnoseCrossDepartmentalCoherence`)
  - `backend/developer-service/Code.gs`
  - Hoja de Cálculo: `AuditoriaCoherenciaDepartamental`
- **Subcapacidades Relacionadas:** F37-11, F37-12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-12), Matriz CAR-F37-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe una herramienta que permita detectar sistemáticamente registros guardados en destinos incorrectos, relaciones huérfanas o inconsistencias entre el departamento propietario de una entidad y su ubicación real. La detección depende de hallazgos manuales fortuitos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Motor automatizado de diagnóstico de coherencia:*
     - Implementar `diagnoseCrossDepartmentalCoherence(payload)` que compare las asignaciones declaradas con la ubicación real de los registros:
       * Registros ubicados en un departamento o módulo diferente al propietario.
       * Registros almacenados en destinos no registrados o inactivos.
       * Entidades duplicadas entre fuentes supuestamente independientes.
       * Registros sin identificadores institucionales válidos.
       * Referencias foráneas a entidades inexistentes o en ámbitos institucionales incorrectos.
       * Operaciones de importación cuyo estado no coincida con los datos persistidos.
     - Ejecutar filtros por departamento, módulo, entidad, sede y año lectivo.
  2. *Reporte estructurado y no destructivo:*
     - El diagnóstico debe ser estrictamente no destructivo (solo lectura); encontrar anomalías no debe modificar ni borrar registros automáticamente.
     - Diferenciar errores confirmados de posibles inconsistencias sujetas a revisión.
     - Mostrar totales por categoría, nivel de gravedad y detalle del registro afectado.
- **Criterios de Aceptación:**
  - [ ] Un registro de prueba en un destino incompatible es identificado de inmediato por el diagnóstico.
  - [ ] Referencias huérfanas a matrículas o estudiantes inexistentes se detectan y catalogan.
  - [ ] Ejecutar el diagnóstico no modifica ninguna celda de negocio ni expone datos confidenciales ajenos al rol.
  - [ ] Las excepciones autorizadas e identificadores históricos no se marcan falsamente como errores.
- **Dependencias:** F37-Task01, F37-Task04, F37-Task05.
- **Estado:** [ ] Pendiente

---
---
### [TASK-327] [F37-Task07] [P1] Consola administrativa de destinos, fuentes y relaciones interdepartamentales
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 7 (Gobernanza y administración de fuentes en panel de control)
- **Componentes Afectados:**
  - `dashboard-direccion.html`, `js/config.js`
  - `backend/accounting-service/Code.gs` (`getSpreadsheetCatalog`, `registerSpreadsheetSource`, `saveDepartmentalRelationship`)
  - Hoja de Cálculo: `CatalogoSpreadsheets`, `CatalogoRelacionesInterdepartamentales`, `CatalogoProyeccionesCompartidas`
- **Subcapacidades Relacionadas:** F37-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-11), Matriz CAR-F37-11 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma dispone de `CatalogoSpreadsheets`, pero no de una consola unificada para administrar qué departamentos pueden utilizar qué entidades, qué campos pueden compartir y qué relaciones están autorizadas. La gestión se realiza mediante llamadas directas o edición manual de celdas por personal técnico.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Consola de administración integral en panel directivo:*
     - Proveer interfaz en el dashboard de Dirección y Configuración para:
       * *Departamentos y Módulos:* Visualizar áreas registradas, estado y entidades propietarias.
       * *Destinos y Fuentes:* Supervisar hojas registradas en `CatalogoSpreadsheets`, año lectivo, sede y estado activo/inactivo.
       * *Relaciones Interdepartamentales:* Consultar y configurar qué departamentos pueden relacionar entidades ajenas y con qué propósito.
       * *Proyecciones de Datos:* Seleccionar los campos autorizados que puede recibir cada departamento consumidor.
  2. *Gobernanza y seguridad de configuración:*
     - Restringir la administración exclusivamente a roles directivos autorizados.
     - Advertir sobre dependencias operativas activas antes de desactivar una fuente o relación utilizada.
     - Registrar en bitácora cada modificación con usuario, fecha, valor anterior y nuevo.
- **Criterios de Aceptación:**
  - [ ] La consola muestra con claridad las fuentes, relaciones y proyecciones configuradas.
  - [ ] Registrar un nuevo destino válido lo deja disponible de inmediato sin alterar los existentes.
  - [ ] Desactivar un destino bloquea nuevas escrituras sin borrar los registros históricos.
  - [ ] Modificar una proyección aplica de inmediato la nueva máscara de atributos en consultas posteriores.
  - [ ] Los usuarios sin permisos administrativos no pueden acceder ni modificar las configuraciones.
- **Dependencias:** F37-Task01, F37-Task03, F37-Task04.
- **Estado:** [ ] Pendiente

---
---
### [TASK-328] [F37-Task08] [P1] Reasignación asistida y recuperación de registros almacenados en destinos incorrectos
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 8 (Saneamiento asistido y reconciliación de datos mal ubicados)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`reconcileMisalignedRecord`, `executeAssistedReassignment`)
  - `backend/developer-service/Code.gs`
  - Hoja de Cálculo: `RegistroEventos`, `AuditoriaCoherenciaDepartamental`
- **Subcapacidades Relacionadas:** F37-12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-12), Matriz CAR-F37-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe una herramienta para corregir de forma controlada registros que hayan terminado en una hoja o fuente incorrecta. Aunque el diagnóstico detecte el problema, se carece de un procedimiento seguro para transferir esos registros sin perder identificadores, relaciones financieras o referencias académicas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Procedimiento de reasignación asistida:*
     - A partir de los hallazgos del diagnóstico (F37-Task06), permitir seleccionar registros mal ubicados y mostrar: ubicación actual, departamento propietario, destino correcto, ID institucional y relaciones dependientes.
     - Validar el destino mediante el mecanismo de enrutamiento central y verificar que el usuario tenga autorización.
     - Comprobar que el registro no exista ya en el destino receptor (evitar fusiones arbitrarias en caso de conflicto).
     - Conservar exactamente el identificador institucional inmutable y las relaciones con matrículas y pagos.
  2. *Previsualización y atomicidad:*
     - Exigir previsualización antes de confirmar la reasignación, permitiendo cancelar sin efectos.
     - Operación idempotente: si se interrumpe, permitir reanudación sin duplicar registros.
     - Auditar en `RegistroEventos` el movimiento con ubicación previa, nueva, responsable y justificación.
- **Criterios de Aceptación:**
  - [ ] Seleccionar un registro mal ubicado muestra su destino actual y el esperado con sus dependencias.
  - [ ] La reasignación traslada el registro a la hoja correcta conservando intacto su identificador institucional.
  - [ ] Las relaciones con pagos o matrículas permanecen válidas y consultables tras el traslado.
  - [ ] Si existe colisión o duplicado en el destino, la operación se detiene y solicita resolución explícita.
  - [ ] Toda reasignación asistida queda registrada con trazabilidad completa en la bitácora central.
- **Dependencias:** F37-Task01, F37-Task04, F37-Task05, F37-Task06.
- **Estado:** [ ] Pendiente

---

## FASE 38: AYUDA CONTEXTUAL, METADATOS Y APRENDIZAJE DE LA INTERFAZ

---
---
### [TASK-329] [F38-Task03] [P1] Versionado, traducciones y compatibilidad de metadatos
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 5 (Internacionalización, versionado y compatibilidad evolutiva)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getUIMetadataCatalog`)
  - `js/ui-common.js`, `js/config.js`
  - Hoja de Cálculo: `MetadatosInterfaz`
- **Subcapacidades Relacionadas:** F38-06, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-06) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe versionado de textos de ayuda ni soporte estructurado de idiomas. Las descripciones están cableadas en español sin estrategia para actualizar instrucciones sin perder compatibilidad con las preferencias de los usuarios ni para admitir futuras traducciones institucionales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Versionado semántico de contenidos:*
     - Asociar a cada metadato un número de versión (`versionContenido`) y tipo de cambio: corrección editorial (ortografía, redacción) vs. cambio sustancial (nueva regla, formato modificado, consecuencia crítica).
     - Una modificación editorial no debe reiniciar los consejos de primera visita ya descartados por los usuarios.
     - Un cambio sustancial debe permitir emitir una alerta u orientación específica dirigida exclusivamente a la función modificada.
  2. *Arquitectura de idiomas y reserva controlada:*
     - Separar las claves estables de los textos por idioma (`es_HN`, `en_US`, etc.).
     - Mantener el español como idioma predeterminado y de reserva (*fallback*).
     - Si falta una traducción en un idioma solicitado, resolver automáticamente en el idioma de reserva sin mostrar claves técnicas vacías.
- **Criterios de Aceptación:**
  - [ ] Un metadato puede disponer de descripciones en más de un idioma bajo la misma clave funcional.
  - [ ] La ausencia de una traducción utiliza el idioma de reserva definido sin dejar la ayuda vacía.
