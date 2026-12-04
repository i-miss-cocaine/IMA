## 11. Referencias normativas y técnicas

### 11.1 Honduras — referencias para revisión jurídica

- **Ley Fundamental de Educación, Decreto 262-2011** y reglamentación derivada: marco educativo nacional. Fuente institucional: https://www.se.gob.hn/se-leyes/ y TSC: https://www.tsc.gob.hn/biblioteca/index.php/leyes/438-ley-fundamental-de-educacion
- **Reglamento General de la Ley Fundamental de Educación, Acuerdo 1358-SE-2014:** https://www.se.gob.hn/media/files/leyes/REGLAMENTO_GENERAL_DE_LA_LEY_FUNDAMENTAL_DE_EDUCACION_1.pdf
- **Código de la Niñez y la Adolescencia**, texto consultado en CEDIJ/Poder Judicial; revisar reformas vigentes antes de aprobar políticas. El artículo 5 recoge el interés superior de la niñez y el artículo 85 establece confidencialidad de asuntos relacionados con niñez: https://www.poderjudicial.gob.hn/Cedij/Cdigos/C%C3%B3digo%20de%20la%20Ni%C3%B1ez%20y%20la%20Adolescencia%20%28Actualizado%20al%20Nuevo%20Codigo%20Penal%29.pdf
- **Ley de Transparencia y Acceso a la Información Pública** y reformas, en particular las disposiciones sobre datos personales/confidenciales cuando resulten aplicables al sujeto obligado y tratamiento concreto: https://portalunico.iaip.gob.hn/1/63/ y https://api.iaip.gob.hn/ver_archivo/OTkwMTMx
- **Constitución de la República:** derechos a intimidad y garantía de hábeas data, según la interpretación y aplicación que corresponda. La política de privacidad de SEFIN resume el marco citado: https://www.sefin.gob.hn/politica-de-privacidad/

**Precaución jurídica:** la aplicabilidad de cada norma depende de la naturaleza jurídica de la institución, el tipo de servicio, el dato tratado, contratos y reformas vigentes. Este documento no afirma que toda ley dirigida a instituciones públicas aplique automáticamente a una institución privada. Solicitar revisión de asesoría legal hondureña antes de aprobar el reglamento. Verificar además el estado vigente de cualquier proyecto de ley de protección de datos personales antes de emitir una afirmación jurídica.

### 11.2 Estándares y guías técnicas

- Ed-Fi Education Organization Domain: https://docs.ed-fi.org/reference/data-exchange/data-standard/model-reference/education-organization-domain/
- Canvas account/subaccount hierarchy: https://community.instructure.com/en/kb/articles/661404-what-is-the-hierarchical-structure-for-canvas-accounts
- Moodle Role contexts: https://docs.moodle.org/403/en/Role_contexts
- 1EdTech OneRoster: https://www.1edtech.org/standards/oneroster
- NIST SP 800-162, Attribute Based Access Control: https://csrc.nist.gov/pubs/sp/800/162/upd2/final
- NIST SP 800-205, Attribute Considerations: https://csrc.nist.gov/pubs/sp/800/205/final
- OWASP Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

Los estándares técnicos guían diseño e interoperabilidad; no reemplazan la aprobación institucional ni una revisión legal local.

## 12. Decisiones institucionales pendientes

| Decisión | Responsable que debe designarse | Evidencia requerida | Estado |
|---|---|---|---|
| Organigrama oficial y cadena de mando | Órgano de Gobierno | Organigrama/acta vigente | Pendiente |
| Funciones reales y cargos acumulables | Dirección General / RR. HH. | Manual de puestos y delegaciones | Pendiente |
| Fuente canónica de unidades | Autoridad institucional + dueño del dato | Resolución y catálogo validado | Bloqueado por T153-S01 |
| Propietario/custodio por clase de expediente | Dueño funcional de cada dominio | Matriz aprobada | Pendiente |
| Política de clasificación/retención | Dirección + asesoría legal + dueños de datos | Reglamento y tabla de retención | Pendiente |
| RACI y umbrales de aprobación | Dirección General | Delegaciones y matriz firmada | Pendiente |
| Marco jurídico aplicable a institución concreta | Asesoría legal | Dictamen actualizado | Pendiente |

## 13. Estado y límites de esta versión

- Es una propuesta documental de organigrama, responsabilidades y normativa interna.
- No prueba que la estructura propuesta coincida con la organización real de New Generation Bilingual School and Institute.
- No aprueba una fuente canónica de departamentos; T153-S01 permanece Bloqueada hasta decisión institucional verificable.
- No crea roles, usuarios, unidades, permisos, políticas runtime, tablas, migraciones ni cambios de datos.
- No cambia código, esquemas, integraciones, configuración, registros productivos o backlogs fuente.
- No ejecuta pruebas de producto, autorización, Apps Script, Sheets/Drive ni E2E.
- La matriz de acceso es orientativa y no debe copiarse a producción sin resolver propietarios, autoridad y contratos.
- La siguiente etapa correcta es validar el organigrama y manual de funciones con la autoridad institucional; después, completar T153-S01 y sus dependencias conforme al Plan Maestro.

**Aprobación requerida:** órgano de gobierno/representante legal de la institución, Dirección General, responsables funcionales y asesoría legal.  
**Fin del documento.**


## 14. N-23. Asignación institucional basada exclusivamente en roles configurados en plataforma

**Regla obligatoria de diseño:** IMA no debe registrar nombres personales como titulares estáticos de cargos, responsables de expedientes, propietarios operativos, custodios, aprobadores ni autoridades dentro del organigrama funcional, las matrices de responsabilidad o las reglas de acceso. La responsabilidad y autoridad se definen mediante **roles institucionales y funciones configurables desde la plataforma**.

### N-23.1 Modelo de asignación
- La institución configura en IMA su catálogo de roles funcionales (por ejemplo: Dirección General, Responsable de Registro Académico, Custodio de Expediente, Aprobador de Certificaciones, Responsable de Protección, Dueño del Dominio Financiero).
- La institución configura qué rol tiene cada responsabilidad, autoridad, alcance, capacidad y límite de aprobación por tipo de antecedente, expediente, documento, proceso y unidad.
- La institución asigna y retira membresías de usuarios a esos roles desde la interfaz administrativa autorizada de IMA. No se codifican titulares ni nombres de personas en código fuente, plantillas, políticas, organigramas, workflows ni metadatos de documentos.
- El motor resuelve dinámicamente quién puede actuar consultando la identidad autenticada, las asignaciones vigentes, la unidad/tenant, la vigencia temporal y el ámbito del recurso.
- Si una persona deja el puesto, basta revocar o expirar su asignación y asignar el rol al nuevo ocupante desde la plataforma; la autoridad funcional del rol no se reescribe en cada expediente ni documento.
- Una misma persona puede ocupar varios roles si la institución lo autoriza; cada asignación es independiente y no fusiona ámbitos o capacidades automáticamente.

### N-23.2 Autoridad sobre antecedentes y documentos
- Cada tipo de antecedente y documento debe tener configurados: rol propietario funcional, rol custodio, roles que pueden crear, consultar, corregir, aprobar, firmar, certificar, descargar, exportar, compartir, archivar y eliminar; clasificación, alcance, retención y flujo de aprobación.
- La autoridad sobre un expediente no se deriva del nombre de quien lo creó, de quien lo escaneó, de quien lo subió, de quien aparece mencionado en él ni del departamento que lo consulta habitualmente.
- La propiedad institucional del dato y la custodia operativa son asignaciones de roles separadas. El custodio no puede modificar la política de propiedad ni conceder permisos globales salvo capacidad explícita.
- Las aprobaciones se dirigen a un rol configurado; la plataforma determina al usuario elegible en el momento de la aprobación y verifica su membresía y segregación de funciones.
- Las delegaciones se configuran como asignaciones temporales de rol/autoridad con alcance, motivo, otorgante autorizado, fecha de inicio, vencimiento y revocación. No se aceptan delegaciones abiertas o permanentes sin política aprobada.
- Si el rol requerido no tiene un ocupante vigente, la operación se bloquea o se envía al flujo formal de sustitución; nunca se asigna por inferencia a cualquier usuario o administrador.

### N-23.3 Separación entre rol y persona
- **La configuración de responsabilidad es por rol, no por nombre personal.** El organigrama funcional representa puestos/roles y relaciones de autoridad; no nombres de empleados o estudiantes.
- La identidad individual sigue siendo necesaria para autenticar sesiones y atribuir acciones en bitácoras protegidas. Esa identidad técnica/de auditoría no convierte a la persona en titular permanente del rol ni sustituye la asignación configurable. El acceso a datos identificativos de auditoría se restringe por finalidad y política.
- En documentos y vistas de negocio se muestra el cargo/rol que aprobó o actuó cuando la política así lo determine; la evidencia interna de auditoría conserva la identidad autenticada del actor, el rol efectivo, el alcance, la fecha y la decisión. No se debe eliminar la trazabilidad individual de acciones por el hecho de que la autoridad se modele por rol.
- No se debe usar el nombre personal como clave primaria, código de rol, regla de autorización, condición de workflow ni sustituto de un identificador institucional estable.

### N-23.4 Configuración y controles de plataforma
La plataforma debe ofrecer, como mínimo:
1. Catálogo configurable de roles, capacidades, responsabilidades y ámbitos.
2. Asignación y revocación de membresías por institución y unidad, con fechas de vigencia.
3. Matriz configurable rol × recurso/tipo documental × operación × alcance.
4. Flujos de aprobación dirigidos a roles, con resolución dinámica del ocupante.
5. Sustitución temporal, delegación y suplencia con expiración y trazabilidad.
6. Validación de incompatibilidades y segregación de funciones antes de guardar una asignación.
7. Historial de versiones de configuración, quién la cambió, motivo, aprobación y vigencia.
8. Revisión periódica de roles sin ocupante, asignaciones huérfanas, privilegios incompatibles y roles excesivos.
9. Denegación por defecto cuando no exista una asignación vigente o haya ambigüedad.
10. Interfaces administrativas con autorización específica; no permitir que un usuario se asigne a sí mismo autoridad superior ni que un administrador técnico se nombre dueño funcional por conveniencia.

### N-23.5 Criterios de aceptación
- Cambiar al ocupante de un rol desde la plataforma transfiere futuras facultades sin modificar documentos históricos.
- Un documento conserva el rol de autoridad que lo aprobó y la evidencia del actor que ejecutó la aprobación.
- Revocar la membresía elimina el acceso futuro y no borra la autoría histórica.
- Un usuario sin rol vigente no obtiene acceso aunque conozca el ID o URL del antecedente.
- Una persona con varios roles solo obtiene la combinación de capacidades autorizada para el contexto concreto.
- No existen nombres personales incrustados en políticas, reglas, código, matrices o plantillas de asignación.
- Una delegación expirada no puede aprobar ni firmar; una delegación activa solo opera dentro del alcance autorizado.
- Si no hay ocupante elegible para el rol aprobador, el proceso queda pendiente y genera una ruta de resolución, no una aprobación automática.

**Estado:** regla de diseño registrada en esta propuesta. Requiere ratificación institucional y descomposición en requisitos técnicos/pruebas antes de implementación. No crea ni modifica asignaciones, roles, usuarios, documentos o permisos reales.


### N-24. Autoridad institucional superior y representación legal

1. Se incorpora por encima de Dirección el rol funcional **Titular Institucional / Representante Legal (TIRL)**, separado de cualquier rol de desarrollo, soporte o administración técnica de IMA.
2. El TIRL representa la máxima responsabilidad institucional en el modelo propuesto. Su facultad de representación legal solo se considera activa cuando exista nombramiento, poder, estatuto, acta o instrumento jurídico válido que la acredite para la entidad correspondiente. La plataforma registra el tipo de instrumento, alcance, vigencia y evidencia; no presume representación por el mero nombre del rol.
3. El TIRL puede ejercer las facultades ordinarias de Dirección cuando la institución así lo configure y formalice, o asumir temporalmente sus funciones mediante una modalidad explícita de **Dirección en funciones**, con ámbito, motivo, fecha de inicio/fin y trazabilidad.
4. La capacidad de actuar como Dirección no elimina la distinción entre autoridad superior, representación legal y gestión diaria. Las operaciones incompatibles o que requieran doble control mantienen segregación; el TIRL no puede autoaprobar una operación que la política reserve a un segundo rol independiente.
5. Las facultades del TIRL se definen por capacidades configurables: aprobar políticas y estructura institucional, designar roles funcionales mediante la plataforma, ratificar delegaciones, supervisar cumplimiento y representar a la institución dentro de los límites jurídicos acreditados.
6. El TIRL no recibe privilegios de desarrollador, acceso a secretos técnicos, ni administración de infraestructura por defecto. El desarrollador no obtiene autoridad institucional, custodia documental ni representación legal por razón de su función técnica.
7. La asignación de ocupante del TIRL se realiza por rol y membresía configurables, nunca por nombre personal incrustado en reglas. La identidad del actor y evidencia del nombramiento se conserva en registros protegidos.
8. Si la entidad tiene órgano colegiado, propietario, patronato, junta directiva u otra autoridad estatutaria superior, la relación de competencias debe reflejarse y aprobarse conforme a sus instrumentos constitutivos; el rol TIRL no desplaza competencias legalmente reservadas a ese órgano.

**Estado:** propuesta de gobierno institucional; requiere validación de estatutos, personalidad jurídica, instrumento de nombramiento y asesoría legal hondureña antes de activar facultades.
