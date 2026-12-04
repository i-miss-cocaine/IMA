# PLAN-IMA-001 — Requisitos funcionales universales por unidad

**Tarea global:** TASK-695 · PM-02 · P0 · Diseño documental. **Arquitectura base:** TASK-694.  
**IDs locales:** UNI-U01…UNI-U24; no son IDs globales.  
**Objetivo:** especificar una plataforma configurable/multiinstitucional desde primera infancia hasta educación superior y operación institucional. Reutilizar/ampliar tareas existentes; crear nuevas solo después de auditoría técnica.

## Opiniones de usuarios: señales y respuestas de diseño

Las opiniones consultadas son cualitativas, no estadísticas representativas:
- SIS/K–12: demasiados clics, interfaces lentas, sincronización SIS/LMS frágil, discrepancias de notas y aplicaciones duplicadas. Respuesta: fuente oficial por dato, sync idempotente, historial de cálculo, conciliación y regresión por período. [PowerSchool](https://www.reddit.com/r/AskTeachers/comments/1l805ln/), [cambio de SMS](https://www.reddit.com/r/Teachers/comments/1nhrpbb), [notas](https://www.reddit.com/r/Teachers/comments/1q6to3s/), [aplicaciones](https://www.reddit.com/r/Teachers/comments/1vxfwad/).
- Superior: costo de SIS y esfuerzo de migración; portales lentos en selección de cursos. Respuesta: exportación completa, migración reversible, pruebas de carga y avance curricular explicable. [SIS/costo](https://www.reddit.com/r/highereducation/comments/1x5nspu/), [selección](https://www.reddit.com/r/uoguelph/comments/1uqal5j/).
- LMS: navegación confusa, clics excesivos, gradebook difícil, vista docente/estudiante discordante y problemas de entregas/notificaciones. Respuesta: plantillas, vista espejo, preview, bitácora de entregas, recuperación y accesibilidad. [Brightspace](https://www.reddit.com/r/Professors/comments/1vedo1p/), [gradebook](https://www.reddit.com/r/Professors/comments/1r9ydoc/), [Moodle](https://www.reddit.com/r/Professors/comments/1wuavm2/), [Canvas](https://www.reddit.com/r/rmit/comments/1wvd47q/).
- Primera infancia: presión por fotos y documentación, mensajes constantes y papeleo externo (vacunas/licencias/sustituciones). Respuesta: captura diferida/lotes, plantillas y horarios de comunicación. [brightwheel](https://www.reddit.com/r/ECEProfessionals/comments/1d6s113/), [papelería](https://www.reddit.com/r/ECEProfessionals/comments/1tynuot/), [Procare](https://www.reddit.com/r/ECEProfessionals/comments/12qmtl1/).
- Transporte/horarios: rutas imposibles y planificación manual costosa. Respuesta: restricciones duras/blandas, buffers, explicación de conflictos y aprobación humana. [rutas](https://www.reddit.com/r/SchoolBusDrivers/comments/1vl599i/), [ruteo](https://www.reddit.com/r/SchoolBusDrivers/comments/1wwe927/), [horarios](https://www.reddit.com/r/Teachers/comments/1kel0sd/).
- Biblioteca/trámites: migración de ILS por soporte, formularios rígidos y carga administrativa. Respuesta: exportación completa, validación, campos condicionales y “No aplica”. [ILS](https://www.reddit.com/r/librarians/comments/1octn7k/), [carga docente](https://www.reddit.com/r/Teachers/comments/1iovuj1), [comunicación](https://www.reddit.com/r/Teachers/comments/1vtndy9/).

No hubo muestra suficiente para generalizar opiniones sobre ERP/contabilidad, RR. HH. o analítica. Se requiere entrevista institucional antes de priorizar UX en esos dominios.

## Paquetes, requisitos y criterios de aceptación

### Requisito transversal obligatorio — Autenticación de inicio de sesión y continuidad de sesión
**Alcance:** aplica a login, identidad, sesiones, roles, permisos, responsabilidades, middleware, guards, API y todos los servicios que participen en tareas de seguridad o rendimiento de autenticación.

**Requisito de experiencia:** validar las credenciales (incluida la contraseña) en el inicio de sesión. Una vez autenticado, establecer el contexto de identidad, roles, privilegios y responsabilidades del usuario para la sesión. Durante las actividades normales no volver a solicitar la contraseña, no repetir autenticación completa ni ejecutar en cada operación verificaciones completas de sesión/claims (por ejemplo, volver a validar integralmente el token), ni consultas redundantes para reconstruir/verificar la identidad, el rol, la matriz de privilegios o las responsabilidades cuando el contexto de sesión ya está disponible. El contexto confiable establecido al iniciar sesión debe reutilizarse durante la sesión mediante el mecanismo eficiente de continuidad que adopte la arquitectura (por ejemplo, contexto de sesión en caché del servidor con expiración y revocación gestionadas). Una consulta ligera para recuperar ese contexto no debe volver a calcular roles/permisos ni reautenticar al usuario. Las operaciones deben evitar latencia, llamadas innecesarias y bloqueos de UX.

**Límites de seguridad que se conservan:** este requisito no autoriza aceptar identidad/rol/permisos enviados libremente por el cliente, omitir la integridad del contexto de sesión, permitir acceso entre instituciones o recursos ajenos, ni ignorar expiración, cierre de sesión o revocación efectiva. Los controles de integridad y autorización necesarios deben implementarse de forma ligera y reutilizando el contexto establecido; las comprobaciones adicionales deben limitarse a cambios de contexto, operaciones sensibles o eventos que invaliden la sesión, no repetirse indiscriminadamente en cada actividad.

**Criterios obligatorios para futuras tareas de seguridad:**
- separar autenticación de credenciales (inicio de sesión) de reutilización del contexto durante la sesión;
- no revalidar contraseña ni ejecutar verificación completa de sesión/claims, identidad o reconstrucción de roles/permisos/responsabilidades en cada acción ordinaria; recuperar el contexto de sesión confiable ya establecido;
- evitar consultas repetidas a hojas/servicios, llamadas remotas y cálculos completos de permisos cuando los datos necesarios ya estén en el contexto vigente;
- mantener protección contra suplantación, manipulación del cliente, IDOR y cruces de tenant/ámbito mediante contexto confiable y controles proporcionales;
- invalidar o actualizar el contexto cuando exista logout, expiración, revocación, suspensión o cambio efectivo de privilegios, sin convertir ese manejo en verificaciones redundantes por operación;
- incluir pruebas de rendimiento/contrato que demuestren reutilización del contexto y ausencia de autenticaciones/consultas redundantes, además de las pruebas de seguridad pertinentes.

**Carácter:** obligatorio y transversal. Toda futura modificación de autenticación/autorización/sesiones debe revisar y cumplir este requisito. No se interpreta como autorización para eliminar los controles de seguridad necesarios.
 
### UNI-U01 — Tenants, instituciones y sedes
**Requisitos:** tenant como frontera de seguridad; instituciones/sedes subordinadas; grupos opcionales; estado, país, zona horaria, módulos y contexto explícito en sesión/API.  
**Aceptación:** dos tenants aislados; toda lectura/escritura/búsqueda/archivo/export/job exige tenant; IDs manipulados no cruzan datos; suspensión bloquea operaciones sin borrar historia.  
**Dependencias/tareas:** TASK-694, TASK-153, F29-TASK17, F37-TASK10. **Brecha candidata:** registro y aislamiento runtime no cubiertos por migración de roles solamente.

### UNI-U02 — Organización institucional
**Requisitos:** tipos configurables; árboles y relaciones matriciales separados; membresías vigentes; jerarquía versionada; herencia explícita.  
**Aceptación:** soporta estructuras distintas; ciclos rechazados; relaciones funcionales no conceden permisos; cambios no reasignan owners históricos.  
**Dependencias/tareas:** U01; TASK-506/171/668, F16-TASK01, T153-S01/S02. Ampliar.

### UNI-U03 — Admisiones
**Requisitos:** aspirantes, solicitudes, documentos/consentimiento, entrevistas, estados, cupos, listas de espera, deduplicación y conversión a estudiante.  
**Aceptación:** transiciones inválidas rechazadas; reintentos no duplican; decisiones/listas auditadas; cupos atómicos; conversión idempotente a expediente/matrícula.  
**Dependencias/tareas:** U01/U05/U06/U20; TAREA-F5-002/005/007/008/010/011/012/013, F35-TASK03, TASK-086, AUD-NG-129. Reutilizar/ampliar.

### UNI-U04 — Primera infancia
**Requisitos:** salas/grupos, edades, capacidad, ratios niño-personal por jurisdicción, turnos, check-in/out, autorizados, salud/alergias/vacunas, incidentes, comidas/descanso y reportes diarios.  
**Aceptación:** capacidad/ratio bloqueados salvo excepción auditada; recogida solo por autorizados vigentes; salud limitada por rol; captura por lotes/diferida sin obligación de foto; cierre concilia menores.  
**Dependencias/tareas:** U01/U05/U13/U14/U16/U20. **Brecha:** TASK-029/032 tratan transporte, no cuidado infantil.

### UNI-U05 — Expediente y trayectoria longitudinal
**Requisitos:** persona/rol aprendiz, expediente por institución, matrículas por programa/período, transferencias, documentos, historial y procedencia; deduplicación asistida.  
**Aceptación:** transferencia conserva referencias; no fusionar por nombre; origen/actor/fecha por dato; rectificaciones preservan historia; acceso valida owner y ámbito.  
**Dependencias/tareas:** U01/U03/U06/U07/U13/U20; TASK-153/071, F9-TASK07, F29-TASK17, TAREA-F6-019/020/024, TASK-406. Ampliar sin saltar bloqueo TASK-153.

### UNI-U06 — Calendario y núcleo académico
**Requisitos:** calendarios independientes; años/períodos/niveles/grados/programas; planes versionados; curso/asignatura, oferta, sección y vigencia.  
**Aceptación:** calendarios simultáneos/interperíodo; cambios curriculares no reescriben cohortes; curso/oferta/sección separados; matrícula valida fechas, cupos y prerrequisitos.  
**Dependencias/tareas:** U01/U02; AUD-NG-164, TASK-005, TAREA-08, TASK-517/390/613/614, AUD-NG-129. Ampliar.

### UNI-U07 — Formación técnica/superior y credenciales
**Requisitos:** programas, planes, créditos/horas configurables, módulos, competencias, resultados, prerrequisitos, equivalencias, prácticas, tesis y graduación.  
**Aceptación:** créditos/horas no hardcodeados; avance usa versión del plan de cohorte; equivalencias aprobadas/trazables; auditoría explica pendientes; credenciales verificables.  
**Dependencias/tareas:** U05/U06/U11/U20; AUD-NG-164, F9-TASK12, TASK-613/614/195. **Brecha:** degree audit y credenciales superiores.

### UNI-U08 — Horarios y recursos
**Requisitos:** disponibilidad docente/laboral, aulas/capacidad/equipamiento, grupos, sesiones, restricciones, buffers, preferencias, sustituciones y simulación.  
**Aceptación:** backend bloquea colisiones duras; explica restricciones imposibles; vista previa antes/después; confirmación previa; revalida matrícula y conserva historia.  
**Dependencias/tareas:** U02/U06/U07; TAREA-F7-IMP-01/02/04/06/07, TASK-173/533/534/555/605/617/521/522/527. Reutilizar.

### UNI-U09 — Asistencia
**Requisitos:** estados configurables; registro individual/masivo/offline; justificación/autorización; corrección auditada; alertas; sync con expediente/transporte/bienestar.  
**Aceptación:** reintentos no duplican; correcciones conservan autor/motivo/valor previo; docente ve su ámbito; ausencia no es nota cero; conflictos sync visibles.  
**Dependencias/tareas:** U05/U06/U08/U13; F10-TASK03/04/05/06, TASK-105, AUD-NG-122, F34-TASK01, TASK-263, F10-TASK16. Ampliar por perfil.

### UNI-U10 — LMS
**Requisitos:** cursos/secciones, contenidos, actividades, entregas/versiones, foros, rúbricas, feedback, multimedia, progreso, accesibilidad y OneRoster/LTI.  
**Aceptación:** vista estudiante coincide con publicación docente; entrega conserva versión/fecha/evidencia; recuperación no pierde trabajo; notas no duplican SIS; navegación accesible por teclado/lector.  
**Dependencias:** U05/U06/U08/U11/U22. **Brecha:** TASK-131 y recursos docentes no equivalen a LMS completo.

### UNI-U11 — Evaluación y calificaciones
**Requisitos:** esquemas versionados, categorías/pesos, evaluaciones, rúbricas, moderación, recuperación, actas, publicación, rectificación y sync.  
**Aceptación:** cálculo reproducible; pesos incompletos no publican; escalas nuevas no mutan actas cerradas; rectificación conserva autor/motivo/valor previo; regresión por período/vista.  
**Dependencias/tareas:** U06/U07/U10; F9-TASK03/04/05/06/10/12, AUD-NG-165/166/167, TASK-216/217/071/552/553. Reutilizar.

### UNI-U12 — Bienestar y orientación
**Requisitos:** expediente sensible separado; consentimiento/base legal; acceso por caso; asignación/vigencia profesional; notas confidenciales; retención/escalamiento.  
**Aceptación:** solo personal asignado/autorizado accede; auditoría sin contenido sensible en logs; revocación efectiva; agregados no reidentifican casos.  
**Dependencias/tareas:** U01/U05/U13/U20; F10-TASK01/07/08/09/10/13, F11-TASK01/06/07, AUD-NG-383. Reutilizar; AUD-NG-383 abierto.

### UNI-U13 — Familias y tutores
**Requisitos:** tutor legal, responsable financiero, emergencia, autorizado de recogida y contacto como relaciones separadas; vigencia, custodia/consentimiento, restricciones y portal multiestudiante.  
**Aceptación:** revocación elimina acceso; adulto ve estudiantes/campos autorizados; no inferir tutoría por apellidos; custodia compartida soportada; cambios auditados.  
**Dependencias/tareas:** U01/U05/U04/U14; TAREA-F5-012/018, TASK-032/030. Ampliar relaciones universales.

### UNI-U14 — Comunicación
**Requisitos:** eventos, plantillas, destinatarios por relación vigente, canales, acuses, preferencias, quiet hours, digest, urgencias y límites de frecuencia.  
**Aceptación:** reintentos no duplican; estado por destinatario/canal; avisos no críticos respetan horario; emergencias con política especial; docente no queda disponible 24/7.  
**Dependencias/tareas:** U01/U13/U20; F11-TASK03/04, F10-TASK12/13, F34-TASK02/06, TASK-108/199/227/316, TASK-163/194. Reutilizar.

### UNI-U15 — Finanzas del estudiante
**Requisitos:** tarifas versionadas, cargos por período/concepto, becas/exoneraciones vigentes, abonos, reembolsos, conciliación y cuenta por estudiante/contrato.  
**Aceptación:** cobros idempotentes; saldo desde movimientos confirmados; beca solo período válido; reversión trazable; históricos no mutan sin autorización.  
**Dependencias/tareas:** U03/U05/U06/U17; TASK-002/084/086/129/159/161/167/200, F11-TASK15, F29-TASK02, F30-TASK03, TASK-088. Reutilizar.

### UNI-U16 — Recursos humanos
**Requisitos:** candidato, expediente, contratos, cargos, áreas, jornada, asignaciones, sustituciones, asistencia laboral, nómina y offboarding.  
**Aceptación:** vigencias/contratos validados; responsabilidades no elevan privilegios; salida revoca acceso/cierra asignaciones sin borrar historia; conflictos detectados.  
**Dependencias/tareas:** U01/U02/U08; TASK-004/006/169/172/173/367, F16-TASK01/02/03/06/07/10, TASK-490. Reutilizar.

