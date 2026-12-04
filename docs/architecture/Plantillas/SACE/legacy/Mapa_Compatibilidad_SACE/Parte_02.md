## 7. Proveedor candidato de datos académicos y asistencia — C1.831

Se añadió `js/sace-data-provider.js` como módulo puro de preparación de datos, sin conexión a servicios ni UI. Su contrato recibe dos instantáneas del endpoint contextual `getGradebookData` (una por cada periodo designado), una tabla de identidad documental, sesiones de clase y registros de asistencia. Devuelve filas candidatas compatibles con el ensamblador `prepareCandidateExport`.

Condiciones que aplica:

- Los dos libros deben pertenecer al mismo año, institución, grado, sección y asignatura; cada periodo se identifica explícitamente por `PeriodoID` y rango de fechas, sin deducir el parcial SACE por el orden del catálogo.
- Los dos periodos deben estar cerrados y cada alumno debe tener resumen `calculated` con nota final numérica de 0 a 100. Los estados provisionales, pendientes, sin nota y notas fuera de rango bloquean el armado.
- Los padrones de ambos periodos deben coincidir por `UserID` y nombre. Identidad y tipo documental se exigen desde un directorio institucional suministrado por separado; no se derivan del XLS candidato ni de datos libres del cliente.
- La asistencia se vincula a sesiones por fecha de la sesión, grado, sección, `AsignaturaID` y docente autenticado. Cada alumno debe tener exactamente un registro por sesión de clase seleccionada. Faltantes, duplicados o registros de estudiantes ajenos al padrón bloquean el resultado.
- Se cuentan los estados explícitos AUSENTE/AUSENCIA/FALTA/INASISTENCIA/ABSENT. Tardanza no se cuenta como inasistencia. Las ausencias justificadas se cuentan provisionalmente porque la regla oficial SACE no se ha confirmado; este comportamiento no es una declaración normativa.
- La columna RECUPERACIÓN se mantiene vacía. Si el libro contextual contiene registros de recuperación, el proveedor bloquea el resultado hasta verificar cómo debe expresarse esa información en la plantilla oficial.

**Hallazgo de fuente:** `getBatchAttendanceRecords` no basta como fuente para este propósito: filtra por la fecha de registro (`FechaRegistro`) y devuelve registros sin los metadatos de la sesión que permiten comprobar fecha de clase, asignatura, sección y docente. `getClassAttendance` devuelve registros por sesión, pero no incorpora el join con `SesionesAsistencia`. El proveedor, por tanto, requiere que el backend construya una instantánea server-side que una ambas hojas y aplique el contexto autenticado; no se debe pasar al módulo un conjunto arbitrario enviado por el navegador.

**Límite:** el módulo permanece en estado CANDIDATE. No está llamado por backend, API ni UI; no lee Sheets directamente, no habilita descarga y no declara compatibilidad SACE. Los datos de identidad y el contexto docente deben proceder de fuentes institucionales verificadas. El mapeo PeriodoID→parcial, la regla de ausencias justificadas y la recuperación siguen sujetos a validación con plantilla/procedimiento SACE real.


## 8. Instantánea server-side autenticada de asistencia — C1.833

Se añadió la acción de solo lectura `getSaceAttendanceSnapshot` en Academic-Service, disponible explícitamente para el rol `Profesor` y resuelta por el contexto de autorización de entrada ya existente. La función reutiliza la identidad de sesión verificada del servicio, deriva `teacherUserId` de ella y exige que coincida con `SesionesAsistencia.DocenteUserId`. Usa `claims.institutionId` como contexto institucional y, si existe `IMA_INSTITUTION_ID` en propiedades del servicio, exige coincidencia.

El endpoint recibe únicamente el contexto académico solicitado (año, grado, sección, asignatura, dos `PeriodoID` y la lista de `UserID` obtenida del libro de calificaciones). Antes de devolver datos:
- verifica año y periodos únicos, pertenecientes al año solicitado, cerrados, con fechas válidas y rangos no solapados;
- resuelve el nombre oficial de la asignatura desde `CatalogoAsignaturas`;
- valida cada alumno contra una matrícula activa en el mismo grado/sección/año en Academic-Service;
- solicita identificación y `TipoIdentificacion` a USER-Service mediante el envelope HMAC interservicio existente (`ACADEMIC→USER`), con sesión de docente verificada y lista de IDs acotada; USER-Service valida cuenta/rol/persona activos y devuelve solo identidad, tipo documental y nombre;
- obtiene las sesiones por fecha de clase y contexto exacto de grado, sección, asignatura y docente, excluyendo sesiones no cerradas/finalizadas y canceladas;
- une `RegistrosAsistencia` con las sesiones seleccionadas y devuelve únicamente registros del padrón solicitado.

La lista de estudiantes del cliente no se considera prueba de matrícula: cada ID debe tener inscripción activa coincidente en el año/grado/sección. La consulta a USER-Service se autentica con el envelope ACADEMIC→USER y vuelve a validar la sesión del docente, institución y estado de las cuentas/personas. El endpoint no lee una hoja Personas local en Academic-Service ni acepta identidad del docente/institución desde campos libres del cliente.

**Límite de esquema:** se amplió el esquema canónico de `Personas` con `TipoIdentificacion`, opcional y de valor institucional explícito. `createPerson` lo acepta y migra de forma aditiva hojas antiguas; el escritor de migración conserva el campo y deja vacío el valor de las personas históricas que no lo tenían. USER-Service devuelve `documentType` desde ese campo; Academic-Service lo transporta y mantiene `documentMarker: ""`. El tipo general de identificación no se equipara automáticamente al marcador/código de la plantilla SACE. El proveedor exige un marcador no vacío y por ello sigue bloqueando la exportación hasta verificar la equivalencia con la plantilla oficial. No se infiere del formato de la identidad.

**Límite de política:** el snapshot conserva `justificado` por registro, pero el significado de una ausencia justificada para la plantilla SACE no se resuelve en este endpoint. La especificación de asistencia de IMA define la ausencia injustificada como estado Ausente sin justificación aprobada; la regla SACE debe confirmarse antes de cambiar el cómputo del proveedor.

**Estado:** endpoint de lectura candidato, sin activación UI ni exportación productiva. Los contratos locales prueban autenticación/rol, institución, periodo, matrícula, filtro de sesiones, envelope ACADEMIC→USER y validación del directorio de identidad. La llamada real al servicio desplegado y la provisión del credential registry quedan registradas como beta.


## 9. Composición del snapshot autenticado con el proveedor candidato — C1.835

Se añadió `buildCandidateStudentsFromSnapshot(input)` a `js/sace-data-provider.js`. El wrapper consume la respuesta `getSaceAttendanceSnapshot` del Academic-Service junto con los dos snapshots del libro contextual provenientes de Exam-Service. Los dos IDs de periodo deben indicarse explícitamente como `partial1PeriodId` y `partial2PeriodId`; el wrapper no infiere el orden ni la equivalencia de parciales.

La composición usa el contexto, los periodos, el directorio de identidad y las sesiones/registros devueltos por el endpoint. Conserva las limitaciones de la fuente en la respuesta. Si el snapshot es inválido, falta `documentTypeMappings`, no se encuentran los periodos, falta `documentType` o no hay correspondencia para el tipo registrado, el armado se rechaza. El wrapper aplica la correspondencia explícita al `documentMarker` antes de invocar el proveedor; si el snapshot ya trae un marcador distinto, también rechaza el conflicto. No hay mapeos por defecto.

El contrato local amplía `sace-data-provider-contract.test.js` para probar la ruta snapshot→proveedor, la conservación de limitaciones, el bloqueo por marcador vacío, periodos duplicados y snapshots incompletos.

**Límite:** es una composición entre contratos locales, no una llamada HTTP entre servicios ni una integración desplegada. No se añadió UI ni se habilitó descarga/producción. El tipo documental debe venir del campo institucional verificado y la equivalencia a marcador SACE debe suministrarse explícitamente y confirmarse con la plantilla oficial. Los valores de las pruebas son sintéticos y no representan códigos oficiales.


## 10. Tipo documental canónico de Persona — C1.836

El servicio USER añade `Personas.TipoIdentificacion` como atributo opcional del registro canónico de identidad. El campo se puede registrar explícitamente en `createPerson`, se valida como texto de hasta 40 caracteres y se conserva vacío cuando no hay dato verificado. La migración de una hoja anterior agrega la columna al final; no asigna tipos a registros históricos ni cambia la identificación existente. El escritor de migración de Personas reconoce el esquema anterior y lo amplía de forma compatible, preservando valores existentes.

Academic-Service devuelve `documentType` separado de `documentMarker`. La plantilla SACE usa un marcador/código que no debe asumirse idéntico al tipo documental general. El endpoint devuelve `documentMarker` vacío. `buildCandidateStudentsFromSnapshot` puede aplicar un mapeo explícito `documentTypeMappings`, pero no trae valores predeterminados ni declara que el mapeo sea oficial. Sin mapeo para cada tipo, el armado se rechaza. No se habilita una exportación parcial.


## 11. Correspondencia explícita TipoIdentificacion→marcador SACE — C1.837

El wrapper `buildCandidateStudentsFromSnapshot` ahora requiere `documentTypeMappings`, una lista explícita de pares `{ documentType, documentMarker }`. Normaliza el tipo para detectar duplicados de escritura/acentos, exige tipo y marcador no vacíos, rechaza tipos sin correspondencia y conflictos con cualquier marcador ya presente en el snapshot. El marcador resultante se entrega al matching de la plantilla, que aún debe confirmar igualdad por identidad y marcador.

No se agregan equivalencias predeterminadas. Los pares usados en pruebas son datos sintéticos y no constituyen una afirmación sobre los códigos oficiales SACE. La configuración real requiere inspeccionar una plantilla docente autorizada y confirmar su diccionario/campo. La salida sigue siendo CANDIDATE y no se habilita la descarga.


