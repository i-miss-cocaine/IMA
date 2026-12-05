# Investigación comparativa de plataformas — IMA — Parte 2
**Fecha de corte:** 2026-12-05 · **Complementa:** PLATAFORMAS_REFERENCIA_FUNCIONAL.md v1.0.
**Regla:** describir funcionamiento, no copiar código/activos. Separar datos oficiales, opiniones y vacíos de evidencia.

## 1. Califik (2G Software) — referencia local prioritaria

### Funcionamiento técnico declarado
- Sistema integrado para centros educativos: matrícula/perfiles, calificaciones, disciplina, asistencia, cuentas por cobrar, tesorería, integración bancaria, portal de padres, mensajería masiva y reportes.
- Roles declarados: administradores, tesoreros, secretarios, profesores y padres; permisos configurables por rol y múltiples usuarios por rol.
- Portal de padres para captura de datos/matrícula en línea; app móvil para consultar notas, tareas/acumulados, pagos, disciplina y notificaciones.
- Gradebook con columnas de tareas/exámenes, captura en una pantalla y copia de estructura entre clases.
- Exportación Excel; integración con SACE mediante archivos; cobros con estado de cuenta, deudas, solventes, reportes por nivel/sección y recordatorios masivos.
- Caja/tesorería, integración bancaria mediante web services (el proveedor menciona Banpaís y Banco de Occidente), pagos en línea y facturación SAR con CAI, rango autorizado y fecha límite.
- Amazon SES para correo masivo; hosting AWS y bitácora de eventos declarados por el proveedor.
- El proveedor afirma personalización por institución y experiencia de 18+ años/centros de más de 1,500 estudiantes; son afirmaciones comerciales, no benchmarks independientes.
- **Vacío técnico:** no se encontró documentación pública de API, OAuth, webhooks, esquema de datos, SLA, RPO/RTO ni exportación completa. No asumir API abierta ni integración automática.

### Opiniones y problemas
- El sitio oficial publica testimonios de docentes, administradores, directores y asistentes pedagógicos; el portafolio de 2G lista centros hondureños usuarios. Son testimonios seleccionados por el proveedor, no reseñas independientes ni muestra estadística.
- No se encontró una fuente independiente suficiente de reseñas públicas verificadas para cuantificar satisfacción o problemas recurrentes. No inventar quejas ni concluir que no existen.
- **Investigación pendiente:** entrevistar administrador/director, docente, tesorero/secretaría y padre que usen Califik; documentar tareas, pasos, errores, tiempos, reportes, soporte y sugerencias con consentimiento.

### Respuesta del proveedor y decisión IMA
- Mitigaciones declaradas: personalización, integración bancaria por convenio/web services, mensajería SES, exportación Excel e integración SACE. No se encontró evidencia pública sobre resolución de conflictos de sincronización, duplicados o recuperación.
- Califik es la referencia local más cercana para módulos académicos y contables integrados. Separar perfil/matrícula, asistencia, disciplina, evaluación, gradebook, cobros, caja, tesorería, facturación SAR, banco, reportes y comunicación; mantener ownership y trazabilidad.
- Captura de notas en una pantalla debe validar asignación, período, estudiante, escala, peso, estado y concurrencia.
- Integración SACE: preview, mapeo, errores por fila, idempotencia y reconciliación; no modificar datos externos sin confirmación.
- Separar pago, depósito, movimiento bancario, factura y saldo. Solicitar al proveedor documentación técnica antes de afirmar paridad o compatibilidad.

Fuentes:
- https://califik.com/
- https://www.sistemas2g.com/site/clientes.php
- https://lasalle-hn.com/portfolio/califik/

## 2. SACE — sistema nacional de Honduras
- SEDUC describe SACE como herramienta para automatizar y estandarizar administración de centros, registro, matrícula, evaluación y promoción; los centros de pre-básica, básica y media, oficiales y no gubernamentales, deben registrarse y administrarse mediante la plataforma.
- Es una referencia regulatoria/operativa local, no solo un competidor LMS. IMA debe mantener trazabilidad de exportaciones/importaciones y compatibilidad con formatos oficiales vigentes.
- No inferir endpoints ni API pública a partir del portal; verificar convenio/documentación oficial antes de integrar.

Fuentes:
- https://www.se.gob.hn/usinieh-detalle-sistemas/1/
- https://sace.se.gob.hn/

## 3. Canvas LMS — LMS con API pública
### Funcionamiento técnico
- API REST HTTPS/JSON, OAuth2, IDs enteros de 64 bits o string; recursos Courses, Enrollments, Assignments, Submissions, Gradebook, Analytics, Files, Notifications, Roles y permisos.
- Scopes por endpoint/recurso; Submissions separa entrega, calificación, comentarios, rúbrica e historial; Analytics incluye actividad y datos de asignaciones.
- Documenta paginación, throttling, importación SIS, webhooks/eventos y API policy.
### Opiniones y problemas
- Capterra recoge elogios por organizar cursos, tareas, notas y comunicación en un lugar; calendario, notificaciones y acceso móvil.
- Quejas: navegación inconsistente según configuración del curso, encontrar archivos/tareas antiguas, exceso de notificaciones y diferencias móvil/escritorio.
### Respuesta/decisión IMA
- Preferencias de notificación, calendario, app móvil y configuración por curso ayudan a controlar el flujo, pero no garantizan una configuración intuitiva.
- IMA: defaults simples, búsqueda histórica, filtros por curso/período/estado, preferencias y vistas coherentes móvil/web; medir tiempo para encontrar tareas y avisos redundantes.

Fuentes:
- https://oauth.instructure.com/doc/api/index.html
- https://canvas.instructure.com/doc/api/submissions.html
- https://www.capterra.com/p/127214/CANVAS/reviews/

## 4. PowerSchool SIS — gestión de información estudiantil
- SIS K-12 para información estudiantil, matrícula, asistencia, calificaciones, reportes, comunicación familiar e integración con aplicaciones. Capterra consultado: 4.3/5, 143 reseñas (ficha PowerSchool SIS; cifra y fecha pueden variar).
- Elogios: datos centralizados, acceso a notas/asistencia/actividades, reportes configurables e integración.
- Fricciones: migración/rollover anual poco intuitivos; capacitación inicial insuficiente o costosa; pérdida/inconsistencia al trasladar estudiantes entre escuelas; gradebook lento/confuso; operaciones irreversibles sin confirmación suficiente; recuperación de cuentas familiares difícil.
- Respuesta: capacitación, webinars, tutoriales, soporte e integraciones; reseñas muestran experiencia mixta.
- Decisión IMA: rollover transaccional con preview/rollback; traslado conserva ID e historial; operaciones destructivas requieren confirmación explícita; gradebook admite captura masiva y validación por lote.

Fuente:
- https://www.capterra.com/p/154883/PowerSchool-Student-Information-System/reviews/

## 5. Zoho Books y Sage Accounting — referencias contables
### Zoho Books
- Capterra consultado: 4.4/5, 682 reseñas. Elogios: facilidad, onboarding rápido, automatización y control financiero.
- Quejas: soporte lento/poco resolutivo, sincronización bancaria tardía/incompleta, glitches, importaciones por lote de alto volumen y personalización limitada de reportes.
- NerdWallet recoge que algunos bloqueos pueden activarse por frecuencia de llamadas API; el proveedor explicó que la restricción es temporal. No asumir que esto elimina la fricción.
### Sage Accounting
- Comparativa Capterra: 4.1/5, 653 reseñas; aparecen facturación, contabilidad, nómina y pagos. En esa comparación, valor y soporte quedan por debajo de Zoho; no generalizar a todos los planes/países.
### Decisión IMA
- Importaciones bancarias idempotentes y reconciliables; mostrar última sincronización, cuentas soportadas y transacciones faltantes.
- Lotes con preview, validación por fila, resumen de errores y reanudación sin duplicados.
- Reportes con filtros/columnas configurables sin alterar el libro contable.
- API rate limiting con backoff y mensajes claros; no bloquear cuentas por uso legítimo sin recuperación transparente.

Fuentes:
- https://www.capterra.com/p/163115/Zoho-Books/
- https://www.capterra.com/p/163115/Zoho-Books/reviews/
- https://www.nerdwallet.com/business/software/reviews/zoho-books
- https://www.capterra.com/compare/163115-168740/Zoho-Books-vs-Sage-One-UK

## 6. Evidencia y limitaciones
- Califik: solo evidencia pública del proveedor/testimonios; entrevistas de usuarios y documentación técnica pendientes.
- SACE: validar formatos/versiones oficiales antes de construir integración.
- Canvas/PowerSchool: reseñas Capterra; separar opiniones por rol cuando la fuente lo permita.
- QuickBooks/Zoho/Sage: planes, impuestos y APIs varían por país; no extrapolar funciones de EE. UU./Reino Unido a Honduras sin confirmar.
- La investigación por tarea debe adjuntar país/plan/versión, flujo, permisos, estados, fallos, opiniones y respuesta del proveedor.
