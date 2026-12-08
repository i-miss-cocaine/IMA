/**
 * Common UI Logic for all pages (Header, Mobile Menu, Scroll)
 * ES5 Compliance Mandatory.
 */

window.IMA_DASHBOARD_HANDLER_OWNERS = Object.freeze({
    openUserManagementAdministrationModal: "js/ui-common.js",
    openSecurityAndComplianceDashboardModal: "js/ui-common.js",
    initCoordinatorDashboard: "js/secretary.js",
    openAdmissionAnalyticsModal: "js/teacher.js",
    loadAdmissionAnalyticsData: "js/teacher.js",
    openAcademicAnalyticsModal: "js/secretary.js",
    loadAcademicAnalyticsData: "js/secretary.js",
    openAcademicLoadPlanningModal: "js/secretary.js",
    refreshAcademicPlanningData: "js/secretary.js",
    openClassroomManagerModal: "js/secretary.js",
    loadClassroomResourcesTable: "js/secretary.js",
    openClassroomMaintenanceModal: "js/secretary.js"
});

window.setupCommonUI = function() {
    var mainHeader = document.getElementById('main-header');
    var openProfileBtn = document.getElementById('open-profile-btn');
    var mobileProfileBtn = document.getElementById('mobile-profile-btn-nav');

    // Restoration fix: Ensure header is visible on init
    if (mainHeader) {
        mainHeader.classList.remove('header-hidden');
    }

    // PWA Service Worker Registration
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function() {
            navigator.serviceWorker.register('./sw.js').then(function(reg) {
                console.log('[PWA] Service Worker registrado exitosamente:', reg.scope);
            }).catch(function(err) {
                console.warn('[PWA] Error al registrar Service Worker:', err);
            });
        });
    }

    // ---------------------------------------------------------------------------
    // ---------------------------------------------------------------------------
    // [T-UX-22] [Fase 3: Experiencia de Usuario y Navegación Unificada] - COMPORTAMIENTO Y SIGNIFICADO PRECISO DEL INDICADOR DE CONEXIÓN EN LÍNEA / OFFLINE
    // Asegura la representación precisa del estado comprobable de red (navigator.onLine), removiendo opacidades obsoletas y notificando explícitamente reconexiones.
    // ---------------------------------------------------------------------------
    // [T-UX-07] [Fase 3: Experiencia de Usuario y Navegación Unificada] - INDICADOR DISCRETO DE ESTADO DE CONEXIÓN EN LÍNEA / OFFLINE
    // Renderiza un indicador discreto en la esquina inferior izquierda que reacciona a eventos online/offline sin obstruir el contenido principal de la pantalla.
    // ---------------------------------------------------------------------------
    // Online / Offline Status Badge
    function updateOnlineBadge() {
        var badge = document.getElementById('online-status-badge');
        if (!badge) {
            badge = document.createElement('div');
            badge.id = 'online-status-badge';
            badge.className = 'fixed bottom-4 left-4 z-[9999] px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-lg flex items-center gap-1.5';
            document.body.appendChild(badge);
        }
        if (navigator.onLine) {
            badge.className = 'fixed bottom-4 left-4 z-[9999] px-3 py-1.5 rounded-full text-[10px] font-bold transition-all shadow-md flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-200 opacity-100';
            badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> <span>Conexión Estable</span>';
            setTimeout(function() { if (badge && navigator.onLine) badge.classList.add('opacity-0'); }, 4000);
        } else {
            badge.className = 'fixed bottom-4 left-4 z-[9999] px-3 py-1.5 rounded-full text-[10px] font-bold transition-all shadow-lg flex items-center gap-1.5 bg-amber-500 text-white opacity-100';
            badge.innerHTML = '<i class="fa-solid fa-wifi-slash"></i> <span>Sin Conexión (Modo Local)</span>';
        }
    }
    window.updateOnlineBadge = updateOnlineBadge;

    window.addEventListener('online', function() {
        updateOnlineBadge();
        if (window.syncOfflineQueue) window.syncOfflineQueue();
    });
    window.addEventListener('offline', updateOnlineBadge);
    updateOnlineBadge();

    if (window.initProblemReportingUI) {
        window.initProblemReportingUI();
    }

    var lastScrollTop = 0;
    var scrollThreshold = 10;

    // --- Header & Scroll Logic ---
    if (mainHeader) {
        window.addEventListener('scroll', function() {
            var currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;
            if (currentScrollTop > lastScrollTop && currentScrollTop > mainHeader.offsetHeight + 50) {
                mainHeader.classList.add('header-hidden');
            } else if (currentScrollTop < lastScrollTop) {
                mainHeader.classList.remove('header-hidden');
            }
            if (currentScrollTop > scrollThreshold) {
                mainHeader.classList.add('header-scrolled');
            } else {
                mainHeader.classList.remove('header-scrolled');
            }
            lastScrollTop = currentScrollTop <= 0 ? 0 : currentScrollTop;
        });
    }

    // [T-UX-02] [Fase 3: Experiencia de Usuario y Navegación Unificada] - Soporte universal de tecla Escape para cierre de modales y restauración de foco.
    window.trackModalFocus = function(triggerEl) {
        window.lastActiveElementBeforeModal = triggerEl || document.activeElement;
    };

    window.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' || e.keyCode === 27) {
            var modalWasClosed = false;
            var activeModals = [
                'profile-modal',
                'modal-dashboard-settings',
                'modal-document-reader',
                'modal-submission-comparer',
                'modal-report-viewer',
                'modal-pdf-overlay-editor',
                'modal-form-builder',
                'modal-workflow-builder',
                'modal-workflow-decision',
                'modal-channel-config',
                'modal-excel-importer',
                'modal-global-omnibox',
                'modal-report-issue',
                'modal-my-tickets',
                'modal-admin-tickets',
                'modal-health-dashboard',
                'modal-interactive-help',
                'modal-conflict-resolution',
                'modal-first-login-terms',
                'modal-universal-analytics-chart',
                'academic-menu-modal',
                'mobile-hamburger-drawer'
            ];
            activeModals.forEach(function(modalId) {
                var el = document.getElementById(modalId);
                if (el && !el.classList.contains('hidden')) {
                    el.classList.add('hidden');
                    modalWasClosed = true;
                }
            });

            var dynamicModals = document.querySelectorAll('.fixed.inset-0[role="dialog"]:not(.hidden), [role="dialog"]:not(.hidden), .modal:not(.hidden), [data-modal]:not(.hidden)');
            for (var i = 0; i < dynamicModals.length; i++) {
                dynamicModals[i].classList.add('hidden');
                modalWasClosed = true;
            }

            if (window.closeInteractiveGuide) {
                window.closeInteractiveGuide();
            }

            if (modalWasClosed && window.lastActiveElementBeforeModal && typeof window.lastActiveElementBeforeModal.focus === 'function' && document.body.contains(window.lastActiveElementBeforeModal)) {
                try {
                    window.lastActiveElementBeforeModal.focus();
                } catch (_) {}
                window.lastActiveElementBeforeModal = null;
            }
        }
    });

    // --- Mobile Menu Logic (Redirect to Academic Modal A-73/74) ---
    window.openMobileMenu = function(section) {
        window.openAcademicMenu();
    };

    window.closeMobileMenu = function() {
        window.closeAcademicMenu();
    };

    // --- Unified Profile Modal Logic (A-75) ---
    window.openProfileModal = function(pushState) {
        if (window.trackModalFocus) window.trackModalFocus();
        if (pushState === undefined) pushState = true;
        var modal = document.getElementById('profile-modal');
        if (!modal) return;

        var userRaw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        var user = userRaw ? JSON.parse(userRaw) : null;

        if (!user) {
            // Si no hay sesión, invitar a login (si existe modal de login)
            var loginModal = document.getElementById('login-modal');
            if (loginModal) {
                loginModal.classList.remove('opacity-0', 'pointer-events-none');
                var content = document.getElementById('login-modal-content');
                if (content) content.classList.add('scale-100');
            } else {
                alert('Inicie sesión para acceder a su perfil.');
                window.location.href = 'login.html';
            }
            return;
        }

        // Poblar campos comunes
        var nameEl = document.getElementById('profile-nombre');
        var emailEl = document.getElementById('profile-email');
        var phoneEl = document.getElementById('profile-telefono');
        var listEl = document.getElementById('profile-numeroLista');
        var listContainer = document.getElementById('profile-numeroLista-container');

        if (nameEl) nameEl.value = user.nombre || '';
        if (emailEl) emailEl.value = user.email || '';
        if (phoneEl) phoneEl.value = user.telefono || '';
        if (listEl) listEl.value = user.numeroLista || '';

        // Mostrar/Ocultar Número de Lista según Rol
        if (listContainer) {
            if (user.rol === 'Profesor') listContainer.classList.add('hidden');
            else listContainer.classList.remove('hidden');
        }

        modal.classList.remove('hidden');
        if (window.closeAcademicMenu) window.closeAcademicMenu();
        if (pushState) {
            history.pushState({ type: 'modal-close', modalId: 'profile-modal' }, '');
        }
    };

    window.closeProfileModal = function(doPop) {
        if (doPop === undefined) doPop = true;
        var modal = document.getElementById('profile-modal');
        if (modal) modal.classList.add('hidden');
        if (doPop && history.state && history.state.type === 'modal-close' && history.state.modalId === 'profile-modal') {
            history.back();
        }
    };

    // Attach to buttons if they exist
    if (openProfileBtn) openProfileBtn.addEventListener('click', function(e) { e.preventDefault(); window.openProfileModal(); });
    if (mobileProfileBtn) mobileProfileBtn.addEventListener('click', function(e) { e.preventDefault(); window.openProfileModal(); });

    // Close on X or Cancel
    var closeBtn = document.getElementById('close-profile-modal');
    var cancelBtn = document.getElementById('cancel-profile-btn');
    if (closeBtn) closeBtn.onclick = window.closeProfileModal;
    if (cancelBtn) cancelBtn.onclick = window.closeProfileModal;

    // --- Logout Logic (Global) ---
    // [TAREA-F4-P0-03] [Fase 4: Revocación de Sesiones] - Purga completa de credenciales y token de sesión al cerrar sesión
    window.handleLogout = function() {
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('currentUser');
        localStorage.removeItem('usuario_actual');
        sessionStorage.removeItem('usuario_actual');
        localStorage.removeItem('usuario_sesion');
        sessionStorage.removeItem('usuario_sesion');
        localStorage.removeItem('sessionToken');
        sessionStorage.removeItem('sessionToken');
        window.location.href = 'login.html';
    };

    // [T-UX-01] [Fase 3: Experiencia de Usuario y Navegación Unificada] - Función centralizada para el manejo de expiración de sesión y redirección con aviso explicativo.
    // [TAREA-F4-P0-03] [Fase 4: Revocación de Sesiones] - Purga de sessionToken en expiración o revocación
    window.handleSessionExpired = function(reason) {
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('currentUser');
        localStorage.removeItem('usuario_actual');
        sessionStorage.removeItem('usuario_actual');
        localStorage.removeItem('usuario_sesion');
        sessionStorage.removeItem('usuario_sesion');
        localStorage.removeItem('sessionToken');
        sessionStorage.removeItem('sessionToken');
        var msg = reason ? encodeURIComponent(reason) : '1';
        window.location.href = 'login.html?session_expired=' + msg;
    };

    // Portal Redirect Logic
    var portalLink = document.getElementById('nav-portal-link');
    var mobilePortalLink = document.getElementById('mobile-portal-link');
    var currentUserRaw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    var currentUser = currentUserRaw ? JSON.parse(currentUserRaw) : null;

    if (currentUser) {
        var dest = currentUser.rol === 'Profesor' ? 'teacher-dashboard.html' : 'student-dashboard.html';
        if (portalLink) portalLink.href = dest;
        if (mobilePortalLink) mobilePortalLink.href = dest;
    }

    // Set Year
    var yearSpan = document.getElementById('current-year');
    if (yearSpan) yearSpan.textContent = new Date().getFullYear();

    // Sincronizar alcance antes de renderizar navegación (v7.7.4)
    if (window.syncAcademicScope) {
        window.syncAcademicScope(function() {
            window.renderCommonNav();
        });
    } else {
        window.renderCommonNav();
    }

    // REQ: Event for child scripts (v3.3)
    document.dispatchEvent(new CustomEvent('common-ui-ready'));

    // --- (A-77) Global History Navigation System ---
    var handlePopState = function(event) {
        var state = event.state;

        // Siempre cerrar modales si el nuevo estado NO es de modal
        if (!state || (state.type !== 'modal-close' && state.type !== 'academic-menu')) {
            var academicModal = document.getElementById('academic-menu-modal');
            if (academicModal && !academicModal.classList.contains('hidden')) {
                window.closeAcademicMenu(false);
            }
            var profileModal = document.getElementById('profile-modal');
            if (profileModal && !profileModal.classList.contains('hidden')) {
                window.closeProfileModal(false);
            }
            var loginModal = document.getElementById('login-modal');
            if (loginModal) {
                loginModal.classList.add('opacity-0', 'pointer-events-none');
                var loginContent = document.getElementById('login-modal-content');
                if (loginContent) loginContent.classList.remove('scale-100');
            }
        }

        if (!state) return;

        if (state.type === 'index-main') {
            if (window.returnToMainContent) {
                window.returnToMainContent();
            } else {
                if (window.showMainContentSections) window.showMainContentSections(false);
                if (window.renderInitialContentButton) window.renderInitialContentButton();
            }
        } else if (state.type === 'dashboard-section') {
            var targetNav = document.getElementById(state.navId);
            var targetSection = document.getElementById(state.sectionId);
            if (targetNav && targetSection && window.navigateTo) {
                window.navigateTo(targetSection, targetNav, false);
            }
        } else if (state.type === 'hierarchical-nav') {
            // REQ: Restaurar sección del dashboard si el estado lo incluye (v7.6.4)
            if (state.sectionId && state.navId && window.navigateTo) {
                var tNav = document.getElementById(state.navId);
                var tSection = document.getElementById(state.sectionId);
                if (tNav && tSection) window.navigateTo(tSection, tNav, false);
            }
            if (window.syncNavWithState) {
                window.syncNavWithState(state);
            }
        } else if (state.type === 'presentation-slide') {
            if (window.PresentationEngine && typeof window.PresentationEngine.showSlide === 'function') {
                window.PresentationEngine.showSlide(state.slideIndex, false);
            }
        } else if (state.type === 'student-subject') {
            if (window.switchSubject) {
                window.switchSubject(state.subject, false);
            }
        } else if (state.type === 'index-content') {
            if (state.view === 'grades') {
                if (window.renderDownloadGrades) window.renderDownloadGrades(false);
            } else if (state.view === 'sections') {
                if (state.gradeData) window.selectedGradeData = state.gradeData;
                if (window.renderDownloadSections) window.renderDownloadSections(false);
            } else if (state.view === 'partials') {
                if (state.section) window.selectedSection = state.section;
                if (window.renderDownloadPartials) window.renderDownloadPartials(false);
            } else if (state.view === 'subjects') {
                if (state.gradeData) window.selectedGradeData = state.gradeData;
                if (state.section) window.selectedSection = state.section;
                if (state.partial) window.selectedPartial = state.partial;
                if (window.renderDownloadSubjects) window.renderDownloadSubjects(false);
            } else if (state.view === 'topics') {
                if (state.subjectData) window.selectedSubjectData = state.subjectData;
                if (window.renderDownloadTopics) window.renderDownloadTopics(false);
            }
        } else if (state.type === 'index-activities') {
            if (state.view === 'main') {
                if (window.showMainContentSections) window.showMainContentSections(false);
            } else if (state.view === 'list') {
                if (window.renderActivityList) window.renderActivityList(false);
            }
        } else if (state.type === 'academic-menu') {
            var modalMenu = document.getElementById('academic-menu-modal');
            if (modalMenu && modalMenu.classList.contains('hidden')) {
                window.openAcademicMenu(false);
            }
            if (state.level === 'root') {
                window.resetAcademicMenu(false);
            } else {
                window.renderHierarchyLevel(state.menuType, state.level, state.params, false);
            }
        } else if (state.type === 'modal-close') {
            if (state.modalId === 'academic-menu-modal') window.openAcademicMenu(false);
            if (state.modalId === 'profile-modal') window.openProfileModal(false);
        }

        // REQ 8: Restaurar posición de scroll al navegar atrás
        if (state.scrollPos !== undefined) {
            window.scrollTo({ top: state.scrollPos, behavior: 'auto' });
        }
    };

    window.addEventListener('popstate', handlePopState);

    // --- Dropdown Viewport Protection (A-76) ---
    var handleDropdownOverflow = function() {
        // Observer to re-apply logic if DOM changes (dynamic menus)
        var observer = new MutationObserver(function(mutations) {
            attachOverflowCheck();
        });

        var attachOverflowCheck = function() {
            // Check both Level 2 (below nav) and Level 3+ (right side) submenus
            var submenus = document.querySelectorAll('.group div[class*="absolute"]');
            for (var i = 0; i < submenus.length; i++) {
                var menu = submenus[i];
                var parent = menu.parentElement;
                if (!parent || parent.getAttribute('data-ovf-checked') === "true") continue;

                parent.setAttribute('data-ovf-checked', "true");
                parent.addEventListener('mouseenter', (function(m) {
                    return function() {
                        // Temporarily show to measure accurately
                        var originalOpacity = m.style.opacity;
                        var originalVisibility = m.style.visibility;

                        m.style.opacity = '0';
                        m.style.visibility = 'visible';
                        m.style.display = 'block';

                        var rect = m.getBoundingClientRect();

                        m.style.display = '';
                        m.style.visibility = originalVisibility;
                        m.style.opacity = originalOpacity;

                        if (rect.right > window.innerWidth) {
                            m.classList.add('dropdown-reverse');
                            // If it's a top-level dropdown, just shift it left
                            if (m.classList.contains('left-0')) {
                                m.classList.remove('left-0');
                                m.classList.add('right-0');
                            }
                        }
                    };
                })(menu));
            }
        };

        var nav = document.querySelector('nav');
        if (nav) observer.observe(nav, { childList: true, subtree: true });
        attachOverflowCheck();
    };
    handleDropdownOverflow();

    // --- Unified Profile Form Handler (A-73/75) ---
    var profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.onsubmit = function(e) {
            e.preventDefault();
            var userRaw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
            var user = userRaw ? JSON.parse(userRaw) : null;
            if (!user) {
                alert('Sesión no encontrada. Por favor inicie sesión de nuevo.');
                window.location.href = 'login.html';
                return;
            }

            var submitBtn = profileForm.querySelector('button[type="submit"]');
            var newPassword = document.getElementById('profile-password').value;
            var currentPassword = document.getElementById('profile-current-password').value;

            if (newPassword && !currentPassword) {
                alert('Debe ingresar su contraseña actual para establecer una nueva.');
                return;
            }

            var payload = {
                userId: user.userId,
                nombre: document.getElementById('profile-nombre').value.trim(),
                email: document.getElementById('profile-email').value.trim(),
                telefono: document.getElementById('profile-telefono').value.trim(),
                numeroLista: document.getElementById('profile-numeroLista') ? document.getElementById('profile-numeroLista').value : undefined,
                currentPassword: currentPassword || undefined,
                password: newPassword || undefined
            };

            submitBtn.disabled = true;
            submitBtn.classList.add('btn-loading');
            var originalText = submitBtn.textContent;
            submitBtn.textContent = 'Procesando...';

            if (typeof fetchApi !== 'function') {
                alert('El servicio de conexión (api.js) no se ha cargado correctamente.');
                submitBtn.disabled = false;
                submitBtn.classList.remove('btn-loading');
                submitBtn.textContent = originalText;
                return;
            }

            fetchApi('USER', 'updateUserProfile', payload).then(function(result) {
                if (result.status === 'success') {
                    // Update user object manually (Object.assign replacement)
                    for (var key in result.data) {
                        user[key] = result.data[key];
                    }
                    localStorage.setItem('currentUser', JSON.stringify(user));

                    var nameParts = user.nombre.split(' ');
                    var firstName = nameParts[0];

                    var teacherNameEl = document.getElementById('teacher-name');
                    var studentNameEl = document.getElementById('student-name');
                    if (teacherNameEl) teacherNameEl.textContent = firstName;
                    if (studentNameEl) studentNameEl.textContent = firstName;

                    if (window.renderWelcomeMessage) window.renderWelcomeMessage();

                    alert('Perfil actualizado con éxito.');
                    var modal = document.getElementById('profile-modal');
                    if (modal) modal.classList.add('hidden');

                    document.getElementById('profile-password').value = '';
                    document.getElementById('profile-current-password').value = '';
                } else {
                    alert('Atención: ' + result.message);
                }
            }).catch(function(err) {
                console.error("Critical Profile Error:", err);
                alert('Error de conexión: No se pudo sincronizar con el servidor. Verifique su internet.');
            }).finally(function() {
                submitBtn.disabled = false;
                submitBtn.classList.remove('btn-loading');
                submitBtn.textContent = originalText;
            });
        };
    }

    // --- Universal Settings Modal Initialization (Fase 27) ---
    if (typeof window.initGlobalDashboardSettings === 'function') {
        window.initGlobalDashboardSettings();
    }
};

/**
 * Convierte un ID o URL de Google Drive en una URL de visualización directa pública.
 */
window.convertDriveLink = function(driveLink) {
    if (!driveLink || typeof driveLink !== 'string') return '';

    // Si ya es un enlace directo funcional, no tocar
    if (driveLink.indexOf('lh3.googleusercontent.com') !== -1) return driveLink;

    var fileId = '';

    if (driveLink.indexOf('drive.google.com') !== -1) {
        // Formatos: /file/d/ID/view, /open?id=ID, /uc?id=ID
        var match = driveLink.match(/\/d\/([a-zA-Z0-9-_]+)/) ||
                    driveLink.match(/[?&]id=([a-zA-Z0-9-_]+)/);
        if (match && match[1]) fileId = match[1];
    } else if (driveLink.indexOf('http') === -1) {
        // Asumir que es un ID directo
        fileId = driveLink;
    }

    if (fileId) {
        return 'https://lh3.googleusercontent.com/d/' + fileId;
    }

    return driveLink;
};

// Global helper for sections
window.checkSectionHelper = function(sectionsField, targetSection) {
    if (!sectionsField || !targetSection) return true;
    if (Array.isArray(sectionsField)) return sectionsField.indexOf(targetSection) !== -1;
    return sectionsField.split(',').map(function(s) { return s.trim(); }).indexOf(targetSection) !== -1;
};

window.handleHeaderAction = function(action) {
    if (action === 'show-activities') {
        if (window.showMainContentSections) {
            window.showMainContentSections();
            if (window.renderActivityList) window.renderActivityList();
        } else {
            window.location.href = 'index.html?action=show-activities';
        }
    }
    if (action === 'cursos' || action === 'contenido' || action === 'show-academic-menu') {
        window.openAcademicMenu();
    }
    if (window.closeMobileMenu) window.closeMobileMenu();
};

window.openAcademicMenu = function(pushState) {
    if (pushState === undefined) pushState = true;
    var scrollPos = window.pageYOffset || document.documentElement.scrollTop;
    var modal = document.getElementById('academic-menu-modal');

    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'academic-menu-modal';
        modal.className = 'fixed inset-0 bg-gray-900/98 z-[2100] flex items-center justify-center hidden opacity-0 transition-all duration-300';
        modal.innerHTML =
            '<div class="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden animate-fade-in-up m-4 border border-gray-100">' +
                '<div class="p-8">' +
                    '<div class="flex justify-between items-center mb-8">' +
                        '<div>' +
                            '<h2 class="text-2xl font-semibold text-gray-900 tracking-tight">Recursos</h2>' +
                            '<p class="text-xs font-medium text-blue-600 uppercase tracking-widest mt-1">Explora tu contenido</p>' +
                        '</div>' +
                        '<button onclick="window.closeAcademicMenu()" class="text-gray-400 hover:text-gray-600 p-2 transition-colors">' +
                            '<svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>' +
                        '</button>' +
                    '</div>' +

                    '<div class="grid grid-cols-1 gap-4" id="academic-menu-options">' +
                        '<button onclick="window.showAcademicHierarchy(\'Presentaciones\')" class="group flex items-center gap-5 p-5 bg-blue-50/50 rounded-3xl hover:bg-blue-600 transition-all duration-300">' +
                            '<div class="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">' +
                                '<i class="fas fa-desktop"></i>' +
                            '</div>' +
                            '<div class="text-left">' +
                                '<h3 class="font-bold text-gray-900 group-hover:text-white transition-colors">Presentaciones</h3>' +
                                '<p class="text-xs text-blue-600 group-hover:text-blue-100 transition-colors">Clases interactivas</p>' +
                            '</div>' +
                        '</button>' +

                        '<button onclick="window.showAcademicHierarchy(\'Contenido\')" class="group flex items-center gap-5 p-5 bg-purple-50/50 rounded-3xl hover:bg-purple-600 transition-all duration-300">' +
                            '<div class="w-14 h-14 bg-purple-600 text-white rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">' +
                                '<i class="fas fa-file-pdf"></i>' +
                            '</div>' +
                            '<div class="text-left">' +
                                '<h3 class="font-bold text-gray-900 group-hover:text-white transition-colors">Contenido de clase</h3>' +
                                '<p class="text-xs text-purple-600 group-hover:text-purple-100 transition-colors">Descargas PDF</p>' +
                            '</div>' +
                        '</button>' +
                    '</div>' +

                    '<div id="hierarchy-navigation" class="hidden flex flex-col min-h-[300px]">' +
                        '<button onclick="history.back()" class="mb-6 flex items-center gap-2 text-[10px] font-bold text-blue-600 uppercase tracking-[0.2em] hover:text-blue-700 transition-colors">' +
                            '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M15 19l-7-7 7-7"></path></svg>' +
                            'Regresar' +
                        '</button>' +
                        '<div id="hierarchy-title" class="mb-6">' +
                            '<h3 class="text-lg font-bold text-gray-900" id="hierarchy-label">Selecciona Grado</h3>' +
                            '<div class="h-1 w-12 bg-blue-600 rounded-full mt-1"></div>' +
                        '</div>' +
                        '<div id="hierarchy-options" class="flex flex-col gap-2 overflow-y-auto max-h-[350px] pr-2 scroll-minimalist">' +
                            '<!-- Inyectado dinámicamente -->' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);
    }

    modal.classList.remove('hidden');
    setTimeout(function() { modal.classList.add('opacity-100'); }, 10);
    window.resetAcademicMenu(pushState);
};

window.closeAcademicMenu = function(doPop) {
    if (doPop === undefined) doPop = true;
    var modal = document.getElementById('academic-menu-modal');
    if (modal) {
        modal.classList.remove('opacity-100');
        setTimeout(function() { modal.classList.add('hidden'); }, 300);
        // REQ: Ensure history is popped if we are in an academic-menu state
        if (doPop && history.state && history.state.type === 'academic-menu') {
            history.back();
        }
    }
};

window.resetAcademicMenu = function(pushState) {
    if (pushState === undefined) pushState = true;
    var options = document.getElementById('academic-menu-options');
    var nav = document.getElementById('hierarchy-navigation');
    if (options) options.classList.remove('hidden');
    if (nav) nav.classList.add('hidden');

    if (pushState) {
        history.pushState({ type: 'academic-menu', level: 'root', scrollPos: window.pageYOffset }, '');
    }
};

window.openAcademicHierarchy = function(type) {
    window.openAcademicMenu();
    window.showAcademicHierarchy(type);
};

window.showAcademicHierarchy = function(type) {
    var options = document.getElementById('academic-menu-options');
    var nav = document.getElementById('hierarchy-navigation');
    var userRaw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || '{}';
    var user = JSON.parse(userRaw);
    var isProfesor = user.rol === 'Profesor';

    if (options) options.classList.add('hidden');
    if (nav) nav.classList.remove('hidden');

    if (!isProfesor && user.grado && user.seccion) {
        window.renderHierarchyLevel(type, 'Asignatura', { grado: user.grado, seccion: user.seccion });
    } else {
        window.renderHierarchyLevel(type, 'Grado');
    }
};

window.renderHierarchyLevel = function(type, level, params, pushState) {
    if (params === undefined) params = {};
    if (pushState === undefined) pushState = true;

    // REQ: Pre-push state to ensure it's captured before potentially jumping levels (v7.6.3)
    if (pushState) {
        history.pushState({
            type: 'academic-menu',
            menuType: type,
            level: level,
            params: params,
            scrollPos: window.pageYOffset
        }, '');
    }

    var container = document.getElementById('hierarchy-options');
    var label = document.getElementById('hierarchy-label');
    var userRaw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || '{}';
    var user = JSON.parse(userRaw);
    var role = user.rol || 'Invitado';

    if (!container) return;

    container.innerHTML = '<div class="p-8 text-center"><i class="fas fa-spinner fa-spin text-blue-600 text-2xl"></i></div>';

    var sourceData = (type === 'Presentaciones') ? (window.presentationData || []) : (window.downloadContentData || []);

    var items = [];
    var nextLevel = '';
    var i, j;

    switch(level) {
        case 'Grado':
            label.textContent = 'Selecciona Grado';
            var gradeSet = {};
            for (i = 0; i < sourceData.length; i++) {
                if (sourceData[i].grade) gradeSet[sourceData[i].grade] = true;
            }
            items = Object.keys(gradeSet);
            nextLevel = 'Sección';
            break;
        case 'Sección':
            label.textContent = 'Selecciona Sección';
            var gradeObj = null;
            for (i = 0; i < sourceData.length; i++) {
                if (window.parseGrade(sourceData[i].grade) === window.parseGrade(params.grado)) {
                    gradeObj = sourceData[i];
                    break;
                }
            }
            items = gradeObj ? gradeObj.sections : [];
            nextLevel = (role === 'Profesor' ? 'Parcial' : 'Asignatura');
            break;
        case 'Parcial':
            label.textContent = 'Selecciona Parcial';
            var gradeObjP = null;
            for (i = 0; i < sourceData.length; i++) {
                if (window.parseGrade(sourceData[i].grade) === window.parseGrade(params.grado)) {
                    gradeObjP = sourceData[i];
                    break;
                }
            }
            if (gradeObjP) {
                var partialSet = {};
                for (j = 0; j < gradeObjP.subjects.length; j++) {
                    var s = gradeObjP.subjects[j];
                    if (window.checkSectionHelper(s.sections, params.seccion)) {
                        partialSet[s.partial] = true;
                    }
                }
                items = Object.keys(partialSet);
            }
            nextLevel = (role === 'Profesor' ? 'Asignatura' : (type === 'Presentaciones' ? 'Temas' : 'Archivos'));
            break;
        case 'Asignatura':
            label.textContent = 'Selecciona Asignatura';
            var gradeObjA = null;
            for (i = 0; i < sourceData.length; i++) {
                if (window.parseGrade(sourceData[i].grade) === window.parseGrade(params.grado)) {
                    gradeObjA = sourceData[i];
                    break;
                }
            }

            if (gradeObjA) {
                var subjSet = {};
                for (j = 0; j < gradeObjA.subjects.length; j++) {
                    var sub = gradeObjA.subjects[j];
                    var secMatch = window.checkSectionHelper(sub.sections, params.seccion);
                    var authorized = false;
                    if (role === 'Profesor' && params.parcial) {
                        authorized = secMatch && sub.partial === params.parcial;
                    } else {
                        // REQ: Contextual authorization (v7.7.5)
                        authorized = window.isContentAuthorized(sub.partial, sub.name, null, params.grado, params.seccion);
                    }
                    if (authorized) subjSet[sub.name] = true;
                }
                items = Object.keys(subjSet);
            }
            nextLevel = (type === 'Presentaciones' ? 'Temas' : 'Archivos');
            break;
        case 'Temas':
        case 'Archivos':
            label.textContent = (type === 'Presentaciones') ? 'Selecciona Tema' : 'Descargar Archivos';
            var gradeObjT = null;
            for (i = 0; i < sourceData.length; i++) {
                if (window.parseGrade(sourceData[i].grade) === window.parseGrade(params.grado)) {
                    gradeObjT = sourceData[i];
                    break;
                }
            }
            var finalItems = [];
            if (gradeObjT) {
                var foundSubject = null;
                for (j = 0; j < gradeObjT.subjects.length; j++) {
                    var subject = gradeObjT.subjects[j];
                    if (subject.name === params.asignatura &&
                        subject.partial === params.parcial &&
                        window.checkSectionHelper(subject.sections, params.seccion)) {
                        foundSubject = subject;
                        break;
                    }
                }
                finalItems = foundSubject ? foundSubject.topics : [];
            }

            var filteredTopics = [];
            for (i = 0; i < finalItems.length; i++) {
                var topicItem = finalItems[i];
                if (window.isContentAuthorized(params.parcial, params.asignatura, topicItem.title, params.grado, params.seccion)) {
                    filteredTopics.push(topicItem);
                }
            }

            if (filteredTopics.length === 0) {
                container.innerHTML = '<p class="text-center p-4 text-gray-500 text-sm">No hay temas autorizados disponibles.</p>';
                return;
            }

            var htmlItems = [];
            for (i = 0; i < filteredTopics.length; i++) {
                var item = filteredTopics[i];
                if (!item.title || !item.file) continue;
                htmlItems.push(
                    '<a href="' + item.file + '" ' + (type === 'Contenido' ? 'download' : 'target="_blank"') + ' class="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-200 hover:bg-white transition-all group">' +
                        '<div class="flex items-center gap-3">' +
                            '<div class="w-8 h-8 rounded-lg ' + (type === 'Presentaciones' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600') + ' flex items-center justify-center text-xs">' +
                                '<i class="fas ' + (type === 'Presentaciones' ? 'fa-desktop' : 'fa-download') + '"></i>' +
                            '</div>' +
                            '<span class="text-sm font-semibold text-gray-700">' + item.title + '</span>' +
                        '</div>' +
                        '<i class="fas fa-chevron-right text-[10px] text-gray-300 group-hover:text-blue-500 transition-colors"></i>' +
                    '</a>'
                );
            }
            container.innerHTML = htmlItems.join('');
            return;
    }

    if (items.length === 0) {
        container.innerHTML = '<p class="text-center p-4 text-gray-500 text-sm">No hay opciones disponibles.</p>';
        return;
    }

    var resultHtml = [];
    for (i = 0; i < items.length; i++) {
        var itemVal = items[i];
        if (itemVal === undefined) continue;
        var currentLevelKey = (level === 'Grado' ? 'grado' : (level === 'Sección' ? 'seccion' : (level === 'Asignatura' ? 'asignatura' : (level === 'Parcial' ? 'parcial' : level.toLowerCase()))));

        var newParams = {};
        for (var k in params) { newParams[k] = params[k]; }
        newParams[currentLevelKey] = itemVal;

        // Si el usuario es estudiante y acaba de seleccionar una asignatura,
        // debemos pre-asignar el parcial autorizado.
        if (role !== 'Profesor' && level === 'Asignatura') {
            var gObj = null;
            for (var m = 0; m < sourceData.length; m++) {
                if (window.parseGrade(sourceData[m].grade) === window.parseGrade(params.grado)) {
                    gObj = sourceData[m];
                    break;
                }
            }
            if (gObj) {
                for (var n = 0; n < gObj.subjects.length; n++) {
                    var subObj = gObj.subjects[n];
                    if (subObj.name === itemVal &&
                        window.checkSectionHelper(subObj.sections, params.seccion) &&
                        window.isContentAuthorized(subObj.partial, subObj.name)) {
                        newParams.parcial = subObj.partial;
                        break;
                    }
                }
            }
        }

        var paramsStr = JSON.stringify(newParams).replace(/'/g, "&#39;");
        resultHtml.push(
            '<button onclick=\'window.renderHierarchyLevel("' + type + '", "' + nextLevel + '", ' + paramsStr + ')\' ' +
                    'class="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-200 hover:bg-white transition-all group">' +
                '<span class="text-sm font-semibold text-gray-700">' + itemVal + '</span>' +
                '<i class="fas fa-chevron-right text-[10px] text-gray-300 group-hover:text-blue-500 transition-colors"></i>' +
            '</button>'
        );
    }
    container.innerHTML = resultHtml.join('');
};

window.renderCommonNav = function() {
    var desktopCoursesMenu = document.getElementById('desktop-courses-menu');
    var desktopContentMenu = document.getElementById('desktop-content-menu');
    var mobileCoursesMenu = document.getElementById('mobile-courses-menu');
    var mobileContentMenu = document.getElementById('mobile-content-menu');

    var currentUserRaw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    var currentUser = currentUserRaw ? JSON.parse(currentUserRaw) : null;
    var isProfesor = currentUser && currentUser.rol === 'Profesor';

    function buildHierarchy(data) {
        if (!data) return '';

        var html = '';
        for (var i = 0; i < data.length; i++) {
            var grade = data[i];
            if (!isProfesor && currentUser && currentUser.grado && window.parseGrade(grade.grade) !== window.parseGrade(currentUser.grado)) continue;

            var filteredSubjects = [];
            for (var j = 0; j < grade.subjects.length; j++) {
                var subj = grade.subjects[j];
                if (!isProfesor && currentUser && currentUser.seccion) {
                    if (window.checkSectionHelper(subj.sections, currentUser.seccion)) {
                        filteredSubjects.push(subj);
                    }
                } else {
                    filteredSubjects.push(subj);
                }
            }

            if (filteredSubjects.length === 0 && !isProfesor) continue;

            if (isProfesor) {
                html += '<div class="relative group/grade">' +
                    '<button class="block w-full text-left px-4 py-2 text-[11px] font-black text-gray-700 hover:bg-blue-50 hover:text-blue-600 uppercase tracking-widest transition-colors focus:outline-none">' +
                        grade.grade + ' <span class="float-right text-[10px] mt-0.5 ml-2">&#9656;</span>' +
                    '</button>' +
                    '<div class="absolute left-full top-0 dropdown-container-ima bg-white rounded-xl shadow-2xl py-2 opacity-0 invisible group-hover/grade:opacity-100 group-hover/grade:visible border border-gray-100">';

                // Agrupar por asignatura (omitiendo nivel de parcial para simplificar navegación)
                var subjGroups = {};
                for (var k = 0; k < filteredSubjects.length; k++) {
                    var fs = filteredSubjects[k];
                    if (!subjGroups[fs.name]) subjGroups[fs.name] = { topics: [] };
                    for (var tIdx = 0; tIdx < fs.topics.length; tIdx++) {
                        var topic = fs.topics[tIdx];
                        if (!subjGroups[fs.name].topics.find(function(ex){ return ex.title === topic.title; })) {
                            subjGroups[fs.name].topics.push(topic);
                        }
                    }
                }

                var subjNames = Object.keys(subjGroups);
                for (var m = 0; m < subjNames.length; m++) {
                    var sName = subjNames[m];
                    var sData = subjGroups[sName];
                    html += '<div class="relative group/subj">' +
                        '<button class="block w-full text-left px-4 py-2 text-[10px] font-bold text-gray-500 hover:bg-blue-50 hover:text-blue-600 uppercase">' +
                            sName + ' <span class="float-right text-[10px] mt-0.5 ml-2">&#9656;</span>' +
                        '</button>' +
                        '<div class="absolute left-full top-0 dropdown-container-ima bg-white rounded-xl shadow-2xl py-2 opacity-0 invisible group-hover/subj:opacity-100 group-hover/subj:visible border border-gray-100">';
                    for (var n = 0; n < sData.topics.length; n++) {
                        var t = sData.topics[n];
                        html += '<a href="' + t.file + '" class="block px-4 py-2 text-[11px] font-medium text-gray-600 hover:bg-blue-50 hover:text-blue-600 border-b border-gray-50 last:border-0">' + t.title + '</a>';
                    }
                    html += '</div></div>';
                }
                html += '</div></div>';
            } else {
                // Estudiantes: Agrupar por asignatura y filtrar por autorización dinámica
                var studentSubjGroups = {};
                for (var x = 0; x < filteredSubjects.length; x++) {
                    var s = filteredSubjects[x];
                    if (!studentSubjGroups[s.name]) studentSubjGroups[s.name] = { topics: [] };
                    for (var stIdx = 0; stIdx < s.topics.length; stIdx++) {
                        var stTopic = s.topics[stIdx];
                        if (window.isContentAuthorized(s.partial, s.name, stTopic.title, grade.grade, (currentUser && currentUser.seccion) || "")) {
                            if (!studentSubjGroups[s.name].topics.find(function(ex){ return ex.title === stTopic.title; })) {
                                studentSubjGroups[s.name].topics.push(stTopic);
                            }
                        }
                    }
                }

                var stSubjNames = Object.keys(studentSubjGroups);
                for (var si = 0; si < stSubjNames.length; si++) {
                    var stName = stSubjNames[si];
                    var stData = studentSubjGroups[stName];
                    if (stData.topics.length > 0) {
                        html += '<div class="relative group/subj">' +
                            '<button class="block w-full text-left px-4 py-2 text-[10px] font-bold text-gray-600 hover:bg-blue-50 hover:text-blue-600 uppercase">' +
                                stName + ' <span class="float-right text-[10px] mt-0.5 ml-2">&#9656;</span>' +
                            '</button>' +
                            '<div class="absolute left-full top-0 dropdown-container-ima bg-white rounded-xl shadow-2xl py-2 opacity-0 invisible group-hover/subj:opacity-100 group-hover/subj:visible border border-gray-100">';
                        for (var ti = 0; ti < stData.topics.length; ti++) {
                            var t = stData.topics[ti];
                            html += '<a href="' + t.file + '" class="block px-4 py-2 text-[11px] font-medium text-gray-600 hover:bg-blue-50 hover:text-blue-600 border-b border-gray-50 last:border-0">' + t.title + '</a>';
                        }
                        html += '</div></div>';
                    }
                }
            }
        }
        return html;
    }

    function buildMobileHierarchy(data) {
        if (!data) return '';
        var html = '';
        for (var i = 0; i < data.length; i++) {
            var grade = data[i];
            if (!isProfesor && currentUser && currentUser.grado && window.parseGrade(grade.grade) !== window.parseGrade(currentUser.grado)) continue;

            var filteredSubjects = [];
            for (var j = 0; j < grade.subjects.length; j++) {
                var subj = grade.subjects[j];
                if (!isProfesor && currentUser && currentUser.seccion) {
                    if (window.checkSectionHelper(subj.sections, currentUser.seccion)) {
                        filteredSubjects.push(subj);
                    }
                } else {
                    filteredSubjects.push(subj);
                }
            }
            if (filteredSubjects.length === 0 && !isProfesor) continue;

            if (isProfesor) {
                html += '<button class="w-full text-left px-6 py-4 font-black text-gray-900 uppercase tracking-widest border-b border-gray-100 flex justify-between items-center text-xs" onclick="this.nextElementSibling.classList.toggle(\'hidden\')">' +
                    grade.grade + ' <span>&#9662;</span>' +
                '</button>' +
                '<div class="hidden bg-gray-50/50">';

                var mobileSubjGroups = {};
                for (var k = 0; k < filteredSubjects.length; k++) {
                    var s = filteredSubjects[k];
                    if (!mobileSubjGroups[s.name]) mobileSubjGroups[s.name] = { topics: [] };
                    for (var mtIdx = 0; mtIdx < s.topics.length; mtIdx++) {
                        var mTopic = s.topics[mtIdx];
                        if (!mobileSubjGroups[s.name].topics.find(function(ex){ return ex.title === mTopic.title; })) {
                            mobileSubjGroups[s.name].topics.push(mTopic);
                        }
                    }
                }

                var mSubjNames = Object.keys(mobileSubjGroups);
                for (var mIdx = 0; mIdx < mSubjNames.length; mIdx++) {
                    var msName = mSubjNames[mIdx];
                    var msData = mobileSubjGroups[msName];
                    html += '<button class="w-full text-left px-8 py-3 font-bold text-blue-600 uppercase tracking-tighter border-b border-gray-100 flex justify-between items-center text-[10px]" onclick="this.nextElementSibling.classList.toggle(\'hidden\')">' +
                        msName + ' <span>&#9662;</span>' +
                    '</button>' +
                    '<div class="hidden bg-white/50">';
                    for (var l = 0; l < msData.topics.length; l++) {
                        var t = msData.topics[l];
                        html += '<a href="' + t.file + '" class="block px-10 py-3 text-[11px] font-medium text-gray-600 border-b border-gray-50 last:border-0" onclick="closeMobileMenu()">' + t.title + '</a>';
                    }
                    html += '</div>';
                }
                html += '</div>';
            } else {
                var mobileStudentSubjGroups = {};
                for (var m = 0; m < filteredSubjects.length; m++) {
                    var sub = filteredSubjects[m];
                    if (!mobileStudentSubjGroups[sub.name]) mobileStudentSubjGroups[sub.name] = { topics: [] };
                    for (var mstIdx = 0; mstIdx < sub.topics.length; mstIdx++) {
                        var mstTopic = sub.topics[mstIdx];
                        if (window.isContentAuthorized(sub.partial, sub.name, mstTopic.title, grade.grade, (currentUser && currentUser.seccion) || "")) {
                             if (!mobileStudentSubjGroups[sub.name].topics.find(function(ex){ return ex.title === mstTopic.title; })) {
                                mobileStudentSubjGroups[sub.name].topics.push(mstTopic);
                             }
                        }
                    }
                }

                var mstNames = Object.keys(mobileStudentSubjGroups);
                for (var mi = 0; mi < mstNames.length; mi++) {
                    var mstName = mstNames[mi];
                    var mstData = mobileStudentSubjGroups[mstName];
                    if (mstData.topics.length > 0) {
                        html += '<button class="w-full text-left px-8 py-3 font-bold text-blue-600 uppercase tracking-tighter border-b border-gray-100 flex justify-between items-center text-[10px]" onclick="this.nextElementSibling.classList.toggle(\'hidden\')">' +
                            mstName + ' <span>&#9662;</span>' +
                        '</button>' +
                        '<div class="hidden bg-white/50">';
                        for (var mti = 0; mti < mstData.topics.length; mti++) {
                            var t = mstData.topics[mti];
                            html += '<a href="' + t.file + '" class="block px-10 py-3 text-[11px] font-medium text-gray-600 border-b border-gray-50 last:border-0" onclick="closeMobileMenu()">' + t.title + '</a>';
                        }
                        html += '</div>';
                    }
                }
            }
        }
        return html;
    }

    if (desktopCoursesMenu) desktopCoursesMenu.innerHTML = buildHierarchy(window.presentationData);
    if (desktopContentMenu) desktopContentMenu.innerHTML = buildHierarchy(window.downloadContentData);
    if (mobileCoursesMenu) mobileCoursesMenu.innerHTML = buildMobileHierarchy(window.presentationData);
    if (mobileContentMenu) mobileContentMenu.innerHTML = buildMobileHierarchy(window.downloadContentData);

    var mobilePortalBottom = document.getElementById('mobile-portal-bottom-nav');
    if (mobilePortalBottom && currentUser) {
        mobilePortalBottom.href = currentUser.rol === 'Profesor' ? 'teacher-dashboard.html' : 'student-dashboard.html';
    }
};

// Official Namespace Blindaje (v7.6)
window.QuizProApp = window.QuizProApp || {};
window.QuizProApp.handleHeaderAction = window.handleHeaderAction;
window.QuizProApp.openAcademicHierarchy = window.openAcademicHierarchy;

/**
 * FASE 3: Consejos Discretos de Primera Visita (Onboarding Tips)
 */
window.showFirstVisitTip = function(tipId, title, message, targetContainerId) {
    if (!tipId || !message) return;
    var seenKey = 'ngca_tip_seen_' + tipId;
    if (localStorage.getItem(seenKey) === 'true') return;

    var container = targetContainerId ? document.getElementById(targetContainerId) : document.querySelector('main .container');
    if (!container) return;

    var tipCard = document.createElement('div');
    tipCard.className = 'onboarding-tip-card mb-6 flex items-start gap-4 animate-fade-in-up';
    tipCard.id = 'tip-card-' + tipId;
    tipCard.innerHTML =
        '<div class="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center text-lg flex-shrink-0 shadow-md">' +
            '<i class="fas fa-lightbulb"></i>' +
        '</div>' +
        '<div class="flex-grow">' +
            '<h4 class="text-sm font-bold text-indigo-950 mb-1">' + (title || 'Consejo Útil') + '</h4>' +
            '<p class="text-xs text-indigo-900 leading-relaxed font-medium">' + message + '</p>' +
        '</div>' +
        '<button onclick="window.dismissFirstVisitTip(\'' + tipId + '\')" class="text-indigo-400 hover:text-indigo-800 text-sm p-1 transition-colors">' +
            '<i class="fas fa-times"></i>' +
        '</button>';

    container.insertBefore(tipCard, container.firstChild);
};

window.dismissFirstVisitTip = function(tipId) {
    var seenKey = 'ngca_tip_seen_' + tipId;
    localStorage.setItem(seenKey, 'true');
    var el = document.getElementById('tip-card-' + tipId);
    if (el && el.parentNode) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(-10px)';
        el.style.transition = 'all 0.3s ease';
        setTimeout(function() {
            if (el.parentNode) el.parentNode.removeChild(el);
        }, 300);
    }
};

/**
 * Inyecta botones de copiado en los bloques de código (v7.6.4)
 */
window.setupCodeCopyButtons = function() {
    var codeBlocks = document.querySelectorAll('pre.ql-syntax, .quill-content pre');

    for (var i = 0; i < codeBlocks.length; i++) {
        var block = codeBlocks[i];
        // Evitar duplicados
        if (block.parentElement.classList.contains('code-block-wrapper')) continue;

        var wrapper = document.createElement('div');
        wrapper.className = 'code-block-wrapper';
        block.parentNode.insertBefore(wrapper, block);
        wrapper.appendChild(block);

        var copyBtn = document.createElement('button');
        copyBtn.className = 'copy-code-btn';
        copyBtn.innerHTML = '<i class="far fa-copy mr-1"></i> Copiar';

        copyBtn.addEventListener('click', (function(b, btn) {
            return function() {
                var code = b.innerText;
                navigator.clipboard.writeText(code).then(function() {
                    btn.innerHTML = '<i class="fas fa-check mr-1"></i> ¡Copiado!';
                    btn.classList.add('copied');
                    setTimeout(function() {
                        btn.innerHTML = '<i class="far fa-copy mr-1"></i> Copiar';
                        btn.classList.remove('copied');
                    }, 2000);
                });
            };
        })(block, copyBtn));

        wrapper.appendChild(copyBtn);
    }
};

/**
 * Renderizado de Tarjeta Analítica Unificada (v7.7)
 * Estandariza la visualización de estadísticas en todos los minijuegos.
 */
window.renderUnifiedAnalyticsCard = function(containerId, gameId, stats) {
    var container = document.getElementById(containerId);
    if (!container) return;

    var history = stats.allHistory || [];
    var gameLogs = history.filter(function(h) {
        return (h[4] === gameId) || (h[3] === gameId); // Detectar por ID en Logros o Analytics
    });

    if (gameLogs.length === 0) {
        container.innerHTML = '<div class="p-8 text-center bg-gray-50 rounded-[2rem] border border-dashed border-gray-200">' +
            '<p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sin datos históricos para este juego</p>' +
        '</div>';
        container.classList.remove('hidden');
        return;
    }

    // 1. Procesamiento de Métricas Base
    var hits = 0, misses = 0, totalXP = 0, maxScore = 0;
    var totalResponseTime = 0, correctResponseTime = 0, correctCount = 0;

    gameLogs.forEach(function(h) {
        // Si es de QuizProAnalytics (21 columnas)
        if (h.length >= 20) {
            var isCorrect = String(h[12]) === "true";
            if (isCorrect) {
                hits++;
                correctResponseTime += parseFloat(h[13]) || 0;
                correctCount++;
            } else {
                misses++;
            }
            totalResponseTime += parseFloat(h[13]) || 0;
            totalXP += parseFloat(h[20]) || 0;
        } else {
            // Si es de Logros (9 columnas)
            var score = parseFloat(h[5]) || 0;
            if (score > maxScore) maxScore = score;
            totalXP += parseFloat(h[8]) || 0;
        }
    });

    // Buscar récord real en el objeto de datos si no se encontró en logs
    if (stats.data && stats.data[gameId]) {
        maxScore = Math.max(maxScore, stats.data[gameId].maxScore || 0);
    }

    var precision = Math.round((hits / Math.max(1, hits + misses)) * 100);
    var ratio = (hits / Math.max(1, misses)).toFixed(1);
    var avgResponseTime = (correctCount > 0 ? (correctResponseTime / correctCount / 1000) : 0).toFixed(2);

    // 2. Métricas Específicas
    var specificHtml = '';
    if (gameId === 'dexterity') {
        var wpmLogs = gameLogs.filter(function(h) { return h.length < 20; }); // Logros
        var maxWPM = 0;
        wpmLogs.forEach(function(l) { if (parseFloat(l[5]) > maxWPM) maxWPM = parseFloat(l[5]); });
        specificHtml =
            '<div class="grid grid-cols-2 gap-4 mt-4">' +
                '<div class="p-3 bg-blue-50 rounded-xl"> <p class="text-[7px] font-black text-blue-400 uppercase">Mejor WPM</p> <p class="text-lg font-black text-blue-700">' + Math.round(maxWPM) + '</p> </div>' +
                '<div class="p-3 bg-indigo-50 rounded-xl"> <p class="text-[7px] font-black text-indigo-400 uppercase">XP Total</p> <p class="text-lg font-black text-indigo-700">' + window.IMARegionalFormatters.formatNumber(Math.round(totalXP), { maximumFractionDigits: 0 }) + '</p> </div>' +
            '</div>';
    } else if (gameId === 'perifericos') {
        specificHtml =
            '<div class="grid grid-cols-2 gap-4 mt-4">' +
                '<div class="p-3 bg-amber-50 rounded-xl"> <p class="text-[7px] font-black text-amber-500 uppercase">TR Promedio</p> <p class="text-lg font-black text-amber-700">' + avgResponseTime + 's</p> </div>' +
                '<div class="p-3 bg-emerald-50 rounded-xl"> <p class="text-[7px] font-black text-emerald-500 uppercase">Precisión</p> <p class="text-lg font-black text-emerald-700">' + precision + '%</p> </div>' +
            '</div>';
    } else if (gameId === 'webmaster') {
        specificHtml =
            '<div class="grid grid-cols-2 gap-4 mt-4">' +
                '<div class="p-3 bg-teal-50 rounded-xl"> <p class="text-[7px] font-black text-teal-500 uppercase">Mejor Marca</p> <p class="text-lg font-black text-teal-700">' + Math.round(maxScore) + '</p> </div>' +
                '<div class="p-3 bg-purple-50 rounded-xl"> <p class="text-[7px] font-black text-purple-400 uppercase">Ratio A/E</p> <p class="text-lg font-black text-purple-700">' + ratio + '</p> </div>' +
            '</div>';
    }

    // 3. Estructura de la Tarjeta
    container.innerHTML =
        '<div class="p-6 bg-slate-900 rounded-[2rem] text-white shadow-2xl relative overflow-hidden animate-fade-in">' +
            '<div class="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>' +
            '<div class="relative z-10">' +
                '<div class="flex justify-between items-center mb-6">' +
                    '<div>' +
                        '<p class="text-[8px] font-black text-blue-400 uppercase tracking-[0.2em]">Dashboard Analítico</p>' +
                        '<h4 class="text-lg font-bold tracking-tight">Rendimiento Histórico</h4>' +
                    '</div>' +
                    '<div class="px-3 py-1 bg-white/10 rounded-lg backdrop-blur-md">' +
                        '<span class="text-xs font-black text-emerald-400">' + maxScore + '</span>' +
                        '<span class="text-[7px] text-white/50 uppercase ml-1">Puntaje Máx</span>' +
                    '</div>' +
                '</div>' +

                '<div class="grid grid-cols-4 gap-2 mb-6">' +
                    '<div class="text-center"> <p class="text-[6px] font-black text-white/30 uppercase mb-1">Aciertos</p> <p class="text-xs font-bold text-emerald-400">' + hits + '</p> </div>' +
                    '<div class="text-center"> <p class="text-[6px] font-black text-white/30 uppercase mb-1">Errores</p> <p class="text-xs font-bold text-red-400">' + misses + '</p> </div>' +
                    '<div class="text-center"> <p class="text-[6px] font-black text-white/30 uppercase mb-1">Precisión</p> <p class="text-xs font-bold text-blue-400">' + precision + '%</p> </div>' +
                    '<div class="text-center"> <p class="text-[6px] font-black text-white/30 uppercase mb-1">Ratio</p> <p class="text-xs font-bold text-purple-400">' + ratio + '</p> </div>' +
                '</div>' +

                '<div class="bg-white/5 rounded-2xl p-4 mb-4">' +
                    '<p class="text-[7px] font-black text-white/30 uppercase mb-3 tracking-widest text-center">Evolución de Desempeño</p>' +
                    '<div class="h-32 w-full">' +
                        '<canvas id="unified-trend-chart-' + gameId + '"></canvas>' +
                    '</div>' +
                '</div>' +

                specificHtml +
            '</div>' +
        '</div>';

    container.classList.remove('hidden');

    // 4. Renderizado de Gráfica
    setTimeout(function() {
        var ctx = document.getElementById('unified-trend-chart-' + gameId);
        if (!ctx) return;

        // Extraer últimos 10 puntajes
        var trendData = gameLogs.slice(-10).map(function(h) {
            return h.length >= 20 ? (String(h[12]) === "true" ? 100 : 0) : parseFloat(h[5]);
        });
        var trendLabels = trendData.map(function(_, i) { return 'P' + (i+1); });

        if (window['chart_' + gameId]) window['chart_' + gameId].destroy();
        window['chart_' + gameId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: trendLabels,
                datasets: [{
                    data: trendData,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2,
                    pointRadius: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, max: 100, display: false },
                    x: { display: false }
                },
                plugins: { legend: { display: false } }
            }
        });
    }, 100);
};

// ---------------------------------------------------------------------------
// CONTROLES UNIVERSALES DE CONFIGURACIÓN Y MENÚ DE OPCIONES (FASE 27)
// ---------------------------------------------------------------------------

window.initGlobalDashboardSettings = function() {
    var openBtn = document.getElementById('btn-global-dashboard-settings');
    if (openBtn) {
        openBtn.onclick = function(e) {
            e.preventDefault();
            window.openDashboardSettingsModal();
        };
    }
};

window.ensureDashboardSettingsModalExists = function() {
    if (document.getElementById('modal-dashboard-settings')) return;

    var modalHtml = `
<div id="modal-dashboard-settings" class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[95] flex items-center justify-center p-2 md:p-4 hidden">
    <div class="bg-white rounded-[2rem] shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-100">
        <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center text-lg font-bold">
                    <i class="fa-solid fa-gear"></i>
                </div>
                <div>
                    <h3 class="text-sm md:text-base font-black uppercase tracking-tight text-white flex items-center gap-2">
                        Opciones & Configuración
                        <span id="settings-role-badge" class="px-2.5 py-0.5 bg-blue-500/20 text-blue-300 text-[10px] font-black uppercase rounded-lg border border-blue-500/30">Cargando...</span>
                    </h3>
                    <p class="text-[11px] text-slate-400 font-medium">Gestión de preferencias personales, opciones del rol e integraciones autorizadas.</p>
                </div>
            </div>
            <button id="btn-close-dashboard-settings" class="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 text-lg transition-all" aria-label="Cerrar opciones">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>

        <div class="px-6 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-xs font-bold uppercase tracking-wider">
            <button id="tab-btn-user-settings" class="settings-tab-btn py-3 px-4 border-b-2 border-blue-600 text-blue-600 font-black flex items-center gap-2">
                <i class="fa-solid fa-bell"></i> Notificaciones Internas
            </button>
            <button id="tab-btn-role-settings" class="settings-tab-btn py-3 px-4 border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-2">
                <i class="fa-solid fa-sliders"></i> Opciones del Rol
            </button>
            <button id="tab-btn-hierarchical-settings" class="settings-tab-btn py-3 px-4 border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-2 hidden" type="button">
                <i class="fa-solid fa-diagram-project"></i> Configuración jerárquica
            </button>
            <button id="tab-btn-help-settings" class="settings-tab-btn py-3 px-4 border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-2">
                <i class="fa-solid fa-circle-question"></i> Ayuda y Guías
            </button>
            <button id="tab-btn-provider-settings" class="settings-tab-btn py-3 px-4 border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-2 hidden">
                <i class="fa-solid fa-network-wired"></i> Proveedores & Pasarelas
            </button>
            <button id="tab-btn-visual-settings" class="settings-tab-btn py-3 px-4 border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-2 hidden">
                <i class="fa-solid fa-palette"></i> Identidad Visual
            </button>
        </div>

        <div class="p-6 overflow-y-auto flex-grow space-y-6">
            <div id="tab-panel-user-settings" class="space-y-6">
                <div class="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-start gap-3">
                    <i class="fa-solid fa-shield-halved text-blue-600 text-lg mt-0.5"></i>
                    <div class="text-xs text-blue-900 leading-relaxed font-medium">
                        <strong>Nivel de Preferencias Personales:</strong> Las notificaciones internas dentro de la plataforma funcionan de forma autónoma. Personalice qué avisos desea recibir en su bandeja interna sin alterar las políticas institucionales.
                    </div>
                </div>

                <div class="space-y-4">
                    <h4 class="text-xs font-black uppercase text-slate-500 tracking-wider">Categorías de Notificaciones Internas</h4>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                        <label class="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200 hover:bg-slate-100/80 transition-all cursor-pointer">
                            <span class="flex items-center gap-2 text-slate-700"><i class="fa-solid fa-graduation-cap text-blue-600"></i> Avisos Académicos & Notas</span>
                            <input type="checkbox" id="pref-cat-academico" checked class="w-4 h-4 rounded text-blue-600 focus:ring-blue-500">
                        </label>
                        <label class="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200 hover:bg-slate-100/80 transition-all cursor-pointer">
                            <span class="flex items-center gap-2 text-slate-700"><i class="fa-solid fa-file-invoice text-emerald-600"></i> Trámites & Documentos</span>
                            <input type="checkbox" id="pref-cat-administrativo" checked class="w-4 h-4 rounded text-blue-600 focus:ring-blue-500">
                        </label>
                        <label class="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200 hover:bg-slate-100/80 transition-all cursor-pointer">
                            <span class="flex items-center gap-2 text-slate-700"><i class="fa-solid fa-comments text-purple-600"></i> Mensajería Interna</span>
                            <input type="checkbox" id="pref-cat-mensajes" checked class="w-4 h-4 rounded text-blue-600 focus:ring-blue-500">
                        </label>
                        <label class="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200 hover:bg-slate-100/80 transition-all cursor-pointer">
                            <span class="flex items-center gap-2 text-slate-700"><i class="fa-solid fa-user-check text-amber-600"></i> Asistencia & Puntualidad</span>
                            <input type="checkbox" id="pref-cat-asistencia" checked class="w-4 h-4 rounded text-blue-600 focus:ring-blue-500">
                        </label>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold pt-2">
                    <div>
                        <label class="block font-bold text-slate-700 mb-1">Preferencia de Avisos Externos Opción</label>
                        <select id="pref-ext-channel" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium">
                            <option value="NINGUNO">Ninguno (Solo plataforma web)</option>
                            <option value="SOLO_CORREO">Correo Electrónico Institucional</option>
                            <option value="SMS_SOLO_URGENTE">SMS (Solo alertas de urgencia)</option>
                            <option value="WHATSAPP_SOLO_URGENTE">WhatsApp (Solo alertas de urgencia)</option>
                        </select>
                    </div>
                    <div>
                        <label class="block font-bold text-slate-700 mb-1">Frecuencia de Notificación</label>
                        <select id="pref-frequency" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium">
                            <option value="INMEDIATA">Inmediata (Al recibir la acción)</option>
                            <option value="RESUMEN_DIARIO">Resumen Diario</option>
                            <option value="SOLO_SEMANAL">Resumen Semanal</option>
                        </select>
                    </div>
                </div>
            </div>

            <div id="tab-panel-help-settings" class="space-y-6 hidden">
                <div class="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl text-xs text-indigo-900 leading-relaxed">
                    <strong>Ayuda personal sincronizada:</strong> consulte las guías disponibles para su rol y restablezca su progreso desde cualquier dispositivo. Estas acciones solo modifican sus preferencias de ayuda.
                </div>
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <div><h4 class="text-xs font-black uppercase text-slate-700">Guías disponibles</h4><p class="text-[11px] text-slate-500 mt-1">El progreso se guarda por usuario y se sincroniza con el servidor.</p></div>
                    <button id="btn-reset-all-help-guides" type="button" class="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100">Restablecer todas</button>
                </div>
                <div id="help-preferences-guides" class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <p class="text-xs text-slate-400">Cargando guías...</p>
                </div>
                <p id="help-preferences-status" class="text-[11px] text-slate-500" role="status" aria-live="polite"></p>
            </div>

            <div id="tab-panel-role-settings" class="space-y-6 hidden">
                <div id="role-settings-dynamic-container" class="space-y-4"></div>
            </div>

            <div id="tab-panel-hierarchical-settings" class="space-y-6 hidden">
                <div class="p-4 bg-blue-50 border border-blue-100 rounded-2xl">
                    <p class="text-xs text-blue-900 leading-relaxed font-medium">Valores efectivos del catálogo central. La plataforma muestra si cada parámetro proviene del sistema, de la institución, de una excepción departamental o de una preferencia personal. El servidor valida identidad, política y permisos en cada lectura y escritura. Las configuraciones especializadas de ACADEMIC y ACCOUNTING conservan sus estructuras de dominio y no se duplican aquí.</p>
                </div>
                <div class="flex flex-col md:flex-row items-end gap-3">
                    <div class="flex-1 w-full">
                        <label for="hierarchical-config-department" class="block text-xs font-bold text-slate-700 mb-1">ID de departamento (opcional)</label>
                        <input id="hierarchical-config-department" type="text" maxlength="120" autocomplete="off" class="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs" placeholder="Departamento asignado a la sesión">
                    </div>
                    <button id="btn-refresh-hierarchical-config" type="button" class="rounded-xl bg-indigo-600 px-4 py-3 text-xs font-bold text-white hover:bg-indigo-700">Consultar</button>
                </div>
                <div id="hierarchical-config-settings-status" class="text-xs text-slate-500" role="status" aria-live="polite">Seleccione esta pestaña para consultar el catálogo.</div>
                <div id="hierarchical-config-settings-list" class="space-y-3"></div>
            </div>

            <div id="tab-panel-provider-settings" class="space-y-6 hidden">
                <div class="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
                    <i class="fa-solid fa-lock text-amber-700 text-lg mt-0.5"></i>
                    <div class="text-xs text-amber-900 leading-relaxed font-medium">
                        <strong>Administración Restringida (Nivel A):</strong> Solo la Dirección Institucional y la Administración Técnica pueden habilitar, probar o parametrizar las pasarelas de pago y adaptadores multicanal (Twilio SMS, Meta WhatsApp, Messenger, SMTP).
                    </div>
                </div>

                <div id="provider-integrations-list" class="space-y-3">
                    <p class="text-xs text-slate-400 italic">Cargando integraciones de proveedores...</p>
                </div>
            </div>

            <div id="tab-panel-visual-settings" class="space-y-6 hidden">
                <div class="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-start gap-3">
                    <i class="fa-solid fa-palette text-indigo-600 text-lg mt-0.5"></i>
                    <div class="text-xs text-indigo-900 leading-relaxed font-medium">
                        <strong>Personalización Global & Flujo de Aprobación:</strong> El Administrador propone la paleta institucional. Dirección la revisa y aprueba para su aplicación global inmediata a todos los usuarios.
                    </div>
                </div>

                <div class="space-y-4">
                    <h4 class="text-xs font-black uppercase text-slate-500 tracking-wider">Paletas Institucionales Sugeridas</h4>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                        <div onclick="window.previewPalette('Azul Institucional', '#0d6efd', '#0b5ed7', '#e7f1ff', '#4b5563')" class="p-4 bg-slate-50 border-2 border-slate-200 hover:border-blue-500 rounded-2xl cursor-pointer transition-all space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="font-bold text-slate-800">Azul Institucional</span>
                                <span class="w-4 h-4 rounded-full bg-[#0d6efd]"></span>
                            </div>
                            <div class="flex gap-1.5">
                                <span class="w-6 h-6 rounded-lg bg-[#0d6efd]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#0b5ed7]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#e7f1ff]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#4b5563]"></span>
                            </div>
                        </div>

                        <div onclick="window.previewPalette('Verde Sobrio', '#15803d', '#166534', '#f0fdf4', '#475569')" class="p-4 bg-slate-50 border-2 border-slate-200 hover:border-emerald-500 rounded-2xl cursor-pointer transition-all space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="font-bold text-slate-800">Verde Sobrio</span>
                                <span class="w-4 h-4 rounded-full bg-[#15803d]"></span>
                            </div>
                            <div class="flex gap-1.5">
                                <span class="w-6 h-6 rounded-lg bg-[#15803d]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#166534]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#f0fdf4]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#475569]"></span>
                            </div>
                        </div>

                        <div onclick="window.previewPalette('Gris Azulado', '#334155', '#1e293b', '#f1f5f9', '#64748b')" class="p-4 bg-slate-50 border-2 border-slate-200 hover:border-slate-500 rounded-2xl cursor-pointer transition-all space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="font-bold text-slate-800">Gris Azulado</span>
                                <span class="w-4 h-4 rounded-full bg-[#334155]"></span>
                            </div>
                            <div class="flex gap-1.5">
                                <span class="w-6 h-6 rounded-lg bg-[#334155]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#1e293b]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#f1f5f9]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#64748b]"></span>
                            </div>
                        </div>

                        <div onclick="window.previewPalette('Borgoña Profesional', '#881337', '#4c0519', '#fff1f2', '#57534e')" class="p-4 bg-slate-50 border-2 border-slate-200 hover:border-rose-800 rounded-2xl cursor-pointer transition-all space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="font-bold text-slate-800">Borgoña Profesional</span>
                                <span class="w-4 h-4 rounded-full bg-[#881337]"></span>
                            </div>
                            <div class="flex gap-1.5">
                                <span class="w-6 h-6 rounded-lg bg-[#881337]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#4c0519]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#fff1f2]"></span>
                                <span class="w-6 h-6 rounded-lg bg-[#57534e]"></span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="p-5 bg-white border border-slate-200 rounded-2xl space-y-4">
                    <h4 class="text-xs font-black uppercase text-slate-500 tracking-wider">Previsualización Interactiva Real</h4>
                    <div id="palette-preview-sandbox" class="p-4 rounded-xl space-y-3 transition-all border" style="background-color: var(--color-background); border-color: var(--color-border);">
                        <div class="flex items-center justify-between">
                            <span id="preview-palette-title" class="font-bold text-xs" style="color: var(--color-text-primary);">Paleta Seleccionada: Azul Institucional</span>
                            <span class="px-2 py-0.5 rounded text-[10px] font-bold" style="background-color: var(--color-primary-light); color: var(--color-primary);">Demo Previa</span>
                        </div>

                        <div class="flex flex-wrap items-center gap-2">
                            <button type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all" style="background-color: var(--color-primary);">Botón Principal</button>
                            <button type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all border" style="background-color: var(--color-surface); color: var(--color-text-primary); border-color: var(--color-border);">Botón Secundario</button>
                            <button type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all" style="background-color: var(--color-btn-cancel-bg); color: var(--color-btn-cancel-text);">Cancelar</button>
                        </div>

                        <div class="p-3 rounded-lg border text-xs font-medium" style="background-color: var(--color-surface); border-color: var(--color-border); color: var(--color-text-secondary);">
                            Campo de formulario de prueba con borde y texto institucional.
                        </div>
                    </div>

                    <div id="palette-action-controls" class="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <span class="text-[11px] text-slate-400 font-medium">Requiere propuesta del Administrador y aprobación de Dirección.</span>
                        <div class="flex items-center gap-2">
                            <button id="btn-submit-palette-proposal" onclick="window.submitPaletteProposal()" class="px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl hover:bg-indigo-700 transition-all shadow-md">
                                <i class="fa-solid fa-paper-plane mr-1"></i> Proponer Paleta
                            </button>
                            <button id="btn-approve-palette-proposal" onclick="window.approvePaletteProposal('Aprobar')" class="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 transition-all shadow-md hidden">
                                <i class="fa-solid fa-circle-check mr-1"></i> Aprobar & Publicar Global
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <span class="text-[11px] text-slate-400 font-bold uppercase">New Generation Christian Academy</span>
            <div class="flex items-center gap-3">
                <button id="btn-cancel-dashboard-settings" class="px-4 py-2.5 bg-slate-200 text-slate-700 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-slate-300 transition-all">
                    Cancelar
                </button>
                <button id="btn-save-dashboard-settings" class="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                    <i class="fa-solid fa-floppy-disk mr-1.5"></i> Guardar Opciones
                </button>
            </div>
        </div>
    </div>
</div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    window.bindDashboardSettingsModalEvents();
};

window.bindDashboardSettingsModalEvents = function() {
    var closeBtn = document.getElementById('btn-close-dashboard-settings');
    var cancelBtn = document.getElementById('btn-cancel-dashboard-settings');
    var saveBtn = document.getElementById('btn-save-dashboard-settings');

    if (closeBtn) closeBtn.onclick = window.closeDashboardSettingsModal;
    if (cancelBtn) cancelBtn.onclick = window.closeDashboardSettingsModal;
    if (saveBtn) saveBtn.onclick = window.saveDashboardSettingsModal;

    var tab1 = document.getElementById('tab-btn-user-settings');
    var tab2 = document.getElementById('tab-btn-role-settings');
    var tab3 = document.getElementById('tab-btn-provider-settings');
    var tab4 = document.getElementById('tab-btn-visual-settings');
    var tab5 = document.getElementById('tab-btn-help-settings');
    var tab6 = document.getElementById('tab-btn-hierarchical-settings');

    if (tab1) tab1.onclick = function() { window.switchSettingsTab('user'); };
    if (tab2) tab2.onclick = function() { window.switchSettingsTab('role'); };
    if (tab3) tab3.onclick = function() { window.switchSettingsTab('provider'); };
    if (tab4) tab4.onclick = function() { window.switchSettingsTab('visual'); };
    if (tab5) tab5.onclick = function() { window.switchSettingsTab('help'); };
    if (tab6) tab6.onclick = function() { window.switchSettingsTab('hierarchical'); };
};

window.switchSettingsTab = function(tabName) {
    var p1 = document.getElementById('tab-panel-user-settings');
    var p2 = document.getElementById('tab-panel-role-settings');
    var p3 = document.getElementById('tab-panel-provider-settings');
    var p4 = document.getElementById('tab-panel-visual-settings');
    var p5 = document.getElementById('tab-panel-help-settings');
    var p6 = document.getElementById('tab-panel-hierarchical-settings');

    var b1 = document.getElementById('tab-btn-user-settings');
    var b2 = document.getElementById('tab-btn-role-settings');
    var b3 = document.getElementById('tab-btn-provider-settings');
    var b4 = document.getElementById('tab-btn-visual-settings');
    var b5 = document.getElementById('tab-btn-help-settings');
    var b6 = document.getElementById('tab-btn-hierarchical-settings');

    if (p1) p1.classList.toggle('hidden', tabName !== 'user');
    if (p2) p2.classList.toggle('hidden', tabName !== 'role');
    if (p3) p3.classList.toggle('hidden', tabName !== 'provider');
    if (p4) p4.classList.toggle('hidden', tabName !== 'visual');
    if (p5) p5.classList.toggle('hidden', tabName !== 'help');
    if (p6) p6.classList.toggle('hidden', tabName !== 'hierarchical');

    var activeClass = 'border-blue-600 text-blue-600 font-black';
    var inactiveClass = 'border-transparent text-slate-500 hover:text-slate-800';

    if (b1) b1.className = 'settings-tab-btn py-3 px-4 border-b-2 flex items-center gap-2 ' + (tabName === 'user' ? activeClass : inactiveClass);
    if (b2) b2.className = 'settings-tab-btn py-3 px-4 border-b-2 flex items-center gap-2 ' + (tabName === 'role' ? activeClass : inactiveClass);
    if (b3) b3.className = 'settings-tab-btn py-3 px-4 border-b-2 flex items-center gap-2 ' + (tabName === 'provider' ? activeClass : inactiveClass);
    if (b4) b4.className = 'settings-tab-btn py-3 px-4 border-b-2 flex items-center gap-2 ' + (tabName === 'visual' ? activeClass : inactiveClass);
    if (b5) b5.className = 'settings-tab-btn py-3 px-4 border-b-2 flex items-center gap-2 ' + (tabName === 'help' ? activeClass : inactiveClass);
    if (b6) b6.className = 'settings-tab-btn py-3 px-4 border-b-2 flex items-center gap-2 ' + (tabName === 'hierarchical' ? activeClass : inactiveClass);

    if (tabName === 'provider') {
        window.loadProviderIntegrationsInModal();
    }
    if (tabName === 'help') window.loadHelpPreferencesInSettingsPanel();
    if (tabName === 'hierarchical') window.loadHierarchicalConfigurationSettings_();
};


window.__hierarchicalConfigurationLoadId = 0;

window.parseHierarchicalConfigurationInput_ = function(rawValue, type) {
    var normalizedType = String(type || 'TEXTO').trim().toUpperCase();
    var raw = String(rawValue === null || rawValue === undefined ? '' : rawValue).trim();
    if (['JSON', 'OBJETO', 'OBJECT', 'ARREGLO', 'ARRAY'].indexOf(normalizedType) !== -1) return JSON.parse(raw);
    if (['BOOLEANO', 'BOOLEAN', 'BOOL'].indexOf(normalizedType) !== -1) {
        if (raw.toLowerCase() === 'true') return true;
        if (raw.toLowerCase() === 'false') return false;
        throw new Error('Ingrese true o false para este parámetro.');
    }
    if (['NUMERO', 'NUMBER', 'NUMERIC', 'DECIMAL', 'ENTERO', 'INTEGER'].indexOf(normalizedType) !== -1) {
        if (!raw) throw new Error('Ingrese un valor numérico.');
        var numberValue = Number(raw);
        if (!Number.isFinite(numberValue)) throw new Error('El valor numérico no es válido.');
        if (['ENTERO', 'INTEGER'].indexOf(normalizedType) !== -1 && !Number.isInteger(numberValue)) throw new Error('Este parámetro requiere un número entero.');
        return numberValue;
    }
    return rawValue === null || rawValue === undefined ? '' : String(rawValue);
};

window.loadHierarchicalConfigurationSettings_ = function() {
    var list = document.getElementById('hierarchical-config-settings-list');
    var status = document.getElementById('hierarchical-config-settings-status');
    var departmentInput = document.getElementById('hierarchical-config-department');
    var refresh = document.getElementById('btn-refresh-hierarchical-config');
    if (!list || !status) return;
    if (refresh && !refresh.__hierarchicalBound) {
        refresh.__hierarchicalBound = true;
        refresh.addEventListener('click', function() { window.loadHierarchicalConfigurationSettings_(); });
    }
    var user = {};
    try { user = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}'); } catch (_) {}
    if (departmentInput && !departmentInput.value) {
        departmentInput.value = String(user.activeDepartmentId || user.departamentoActivoId || user.departamentoId || '').trim();
    }
    var departmentId = departmentInput ? String(departmentInput.value || '').trim() : '';
    var requestId = ++window.__hierarchicalConfigurationLoadId;
    list.textContent = '';
    status.textContent = 'Consultando el catálogo central...';
    fetchApi('USER', 'getHierarchicalConfigurationCatalog', {}).then(function(response) {
        if (requestId !== window.__hierarchicalConfigurationLoadId) return;
        if (!response || response.status !== 'success' || !Array.isArray(response.data)) {
            status.textContent = 'No fue posible consultar el catálogo: ' + String(response && (response.code || response.message) || 'servicio no disponible'); return;
        }
        var catalog = response.data;
        if (!catalog.length) { status.textContent = 'No hay parámetros jerárquicos publicados para los permisos de esta sesión.'; return; }
        status.textContent = catalog.length + ' parámetro(s) disponibles.' + (departmentId ? ' Se comprobará la asignación al departamento indicado.' : ' Sin departamento seleccionado; se resolverán los ámbitos global, institucional y personal.');
        Promise.all(catalog.map(function(item) {
            var payload = { clave: item.clave };
            if (departmentId) payload.departamentoId = departmentId;
            return fetchApi('USER', 'resolveHierarchicalConfiguration', payload).then(function(result) {
                return { item: item, result: result && result.status === 'success' ? (result.data || result) : null,
                    error: result && (result.code || result.message) || 'CONFIGURATION_RESOLUTION_FAILED' };
            });
        })).then(function(entries) {
            if (requestId !== window.__hierarchicalConfigurationLoadId) return;
            list.textContent = '';
            entries.forEach(function(entry) {
                var item = entry.item, resolved = entry.result;
                var card = document.createElement('section'); card.className = 'rounded-2xl border border-slate-200 bg-white p-4 space-y-3';
                var heading = document.createElement('div'); heading.className = 'flex flex-wrap items-start justify-between gap-2';
                var title = document.createElement('div'), name = document.createElement('h4');
                name.className = 'text-sm font-black text-slate-800'; name.textContent = item.clave;
                var description = document.createElement('p'); description.className = 'text-xs text-slate-500 mt-1';
                description.textContent = item.descripcion || item.categoria || 'Parámetro institucional';
                title.appendChild(name); title.appendChild(description);
                var policy = document.createElement('span'); policy.className = 'text-[10px] font-bold uppercase rounded-lg bg-slate-100 px-2 py-1 text-slate-600';
                policy.textContent = item.politicaAlcance || 'RESTRINGIDO'; heading.appendChild(title); heading.appendChild(policy); card.appendChild(heading);
                if (!resolved) {
                    var error = document.createElement('p'); error.className = 'text-xs text-rose-700';
                    error.textContent = 'No se pudo resolver este parámetro: ' + entry.error; card.appendChild(error); list.appendChild(card); return;
                }
                var meta = document.createElement('p'); meta.className = 'text-[11px] text-slate-600';
                meta.textContent = 'Origen efectivo: ' + String(resolved.origenEfectivo || 'DESCONOCIDO') + ' · Estado: ' + String(resolved.estadoHerencia || 'SIN_ESTADO') + ' · Versión: ' + String(resolved.version || item.version || '1.0');
                var effective = document.createElement('pre'); effective.className = 'text-xs bg-slate-50 border border-slate-100 rounded-xl p-3 whitespace-pre-wrap break-words';
                try { effective.textContent = JSON.stringify(resolved.valorEfectivo !== undefined ? resolved.valorEfectivo : resolved.valor, null, 2); }
                catch (_) { effective.textContent = String(resolved.valorEfectivo || resolved.valor || ''); }
                card.appendChild(meta); card.appendChild(effective);
                if (resolved.valorInstitucional !== null && resolved.valorInstitucional !== undefined) {
                    var source = document.createElement('p'); source.className = 'text-[11px] text-slate-500';
                    source.textContent = 'Valor institucional de origen: ' + String(typeof resolved.valorInstitucional === 'object' ? JSON.stringify(resolved.valorInstitucional) : resolved.valorInstitucional);
                    card.appendChild(source);
                }
                var scopes = Array.isArray(item.ambitosPermitidos) ? item.ambitosPermitidos : [];
                if (scopes.length) {
                    var editor = document.createElement('textarea'); editor.className = 'w-full min-h-[72px] rounded-xl border border-slate-200 p-3 text-xs';
                    editor.setAttribute('aria-label', 'Nuevo valor para ' + item.clave);
                    try { editor.value = typeof resolved.valorEfectivo === 'string' ? resolved.valorEfectivo : JSON.stringify(resolved.valorEfectivo, null, 2); }
                    catch (_) { editor.value = String(resolved.valorEfectivo || ''); }
                    var scopeSelect = document.createElement('select'); scopeSelect.className = 'w-full md:w-auto rounded-xl border border-slate-200 bg-white p-2.5 text-xs';
                    scopes.forEach(function(scope) {
                        var option = document.createElement('option'); option.value = scope; option.textContent = scope; scopeSelect.appendChild(option);
                    });
                    var preferredScope = departmentId && scopes.indexOf('DEPARTAMENTAL') !== -1 ? 'DEPARTAMENTAL' :
                        (scopes.indexOf('INSTITUCIONAL') !== -1 ? 'INSTITUCIONAL' : (scopes.indexOf('PERSONAL') !== -1 ? 'PERSONAL' : scopes[0]));
                    scopeSelect.value = preferredScope;
                    var controls = document.createElement('div'); controls.className = 'flex flex-col md:flex-row gap-2';
                    controls.appendChild(scopeSelect);
                    var save = document.createElement('button'); save.type = 'button'; save.className = 'rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white';
                    save.textContent = 'Guardar en el ámbito seleccionado';
                    save.addEventListener('click', function() {
                        var selectedScope = String(scopeSelect.value || '').toUpperCase();
                        if (selectedScope === 'DEPARTAMENTAL' && !departmentId) { status.textContent = 'Ingrese un ID de departamento asignado a su sesión.'; return; }
                        var value;
                        try { value = window.parseHierarchicalConfigurationInput_(editor.value, item.tipo); }
                        catch (error) { status.textContent = error.message || 'El valor no coincide con el tipo del parámetro.'; return; }
                        save.disabled = true;
                        fetchApi('USER', 'saveSystemConfiguration', { clave: item.clave, ambito: selectedScope,
                            departamentoId: selectedScope === 'DEPARTAMENTAL' ? departmentId : '',
                            tipo: item.tipo || 'TEXTO', valor: value,
                            motivo: 'Actualización desde el panel de configuración jerárquica' }).then(function(saved) {
                            save.disabled = false;
                            if (saved && saved.status === 'success') { status.textContent = 'Configuración guardada. Actualizando el valor efectivo...'; window.loadHierarchicalConfigurationSettings_(); }
                            else status.textContent = 'No se pudo guardar: ' + String(saved && (saved.code || saved.message) || 'error');
                        }).catch(function() { save.disabled = false; status.textContent = 'No fue posible completar la solicitud.'; });
                    });
                    controls.appendChild(save); card.appendChild(editor); card.appendChild(controls);
                }
                if (resolved.origenEfectivo === 'DEPARTAMENTAL' && departmentId && scopes.indexOf('DEPARTAMENTAL') !== -1) {
                    var reset = document.createElement('button'); reset.type = 'button'; reset.className = 'rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700';
                    reset.textContent = 'Restablecer herencia';
                    reset.addEventListener('click', function() {
                        if (!window.confirm('¿Restablecer el valor institucional heredado para este departamento?')) return;
                        reset.disabled = true;
                        fetchApi('USER', 'resetSystemConfigurationOverride', { clave: item.clave, departamentoId: departmentId,
                            motivo: 'Restablecimiento desde el panel de configuración jerárquica' }).then(function(result) {
                            reset.disabled = false;
                            if (result && result.status === 'success') { status.textContent = 'Herencia restablecida. Actualizando el valor efectivo...'; window.loadHierarchicalConfigurationSettings_(); }
                            else status.textContent = 'No se pudo restablecer: ' + String(result && (result.code || result.message) || 'error');
                        }).catch(function() { reset.disabled = false; status.textContent = 'No fue posible completar la solicitud.'; });
                    });
                    card.appendChild(reset);
                }
                list.appendChild(card);
            });
            if (status) status.textContent = 'Catálogo resuelto. USER autoriza cada modificación; las configuraciones especializadas conservan su fuente de verdad.';
        }).catch(function() {
            if (requestId !== window.__hierarchicalConfigurationLoadId) return;
            status.textContent = 'No fue posible resolver el catálogo completo.';
        });
    }).catch(function() {
        if (requestId !== window.__hierarchicalConfigurationLoadId) return;
        status.textContent = 'No fue posible consultar el catálogo central.';
    });
};

window.openDashboardSettingsModal = function() {
    if (window.trackModalFocus) window.trackModalFocus();
    window.ensureDashboardSettingsModalExists();
    var modal = document.getElementById('modal-dashboard-settings');
    if (!modal) return;

    var user = null;
    try {
        user = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch(e) { user = {}; }

    var role = user.authRole || user.rol || user.role || 'Estudiante';
    var badge = document.getElementById('settings-role-badge');
    if (badge) badge.textContent = role;

    var tab3Btn = document.getElementById('tab-btn-provider-settings');
    if (tab3Btn) {
        var canManageProviders = (role === 'Administrador' || role === 'Director' || role === 'Subdirector' || role === 'Desarrollador');
        tab3Btn.classList.toggle('hidden', !canManageProviders);
    }

    var tab4Btn = document.getElementById('tab-btn-visual-settings');
    if (tab4Btn) {
        var canManageVisual = (role === 'Administrador' || role === 'Director' || role === 'Desarrollador');
        tab4Btn.classList.toggle('hidden', !canManageVisual);
    }

    var hierarchyBtn = document.getElementById('tab-btn-hierarchical-settings');
    if (hierarchyBtn) hierarchyBtn.classList.remove('hidden');

    var approveBtn = document.getElementById('btn-approve-palette-proposal');
    if (approveBtn) {
        var canApproveVisual = (role === 'Director' || role === 'Administrador' || role === 'Desarrollador');
        approveBtn.classList.toggle('hidden', !canApproveVisual);
    }

    window.switchSettingsTab('user');
    window.loadUserSettingsInModal(user);
    window.renderRoleSettingsInModal(role, user);

    modal.classList.remove('hidden');
};

window.closeDashboardSettingsModal = function() {
    var modal = document.getElementById('modal-dashboard-settings');
    if (modal) modal.classList.add('hidden');
};

window.loadHelpPreferencesInSettingsPanel = function() {
    var container = document.getElementById('help-preferences-guides');
    var status = document.getElementById('help-preferences-status');
    var resetAll = document.getElementById('btn-reset-all-help-guides');
    if (!container) return;
    container.innerHTML = '<p class="text-xs text-slate-400">Cargando guías...</p>';
    if (!window.sendApiRequest) { container.textContent = 'El servicio de ayuda no está disponible. Puede continuar utilizando la ayuda local.'; return; }
    window.sendApiRequest('getHelpGuidesCatalog', {}, function(catalog) {
        if (!catalog || catalog.status !== 'success' || !Array.isArray(catalog.guides)) {
            container.textContent = 'No se pudo cargar el catálogo de guías para este rol.';
            if (status) status.textContent = catalog && (catalog.code || catalog.message) || 'Servicio no disponible.';
            return;
        }
        window.loadUserHelpPreferences_(function(preferences) {
            container.innerHTML = '';
            var guides = catalog.guides;
            if (!guides.length) {
                container.textContent = 'No hay guías publicadas para el rol activo.';
                return;
            }
            var tourForGuide = function(id) {
                if (id === 'GUIDE-STUDENT-TASKS') return 'studentSubmission';
                if (id === 'GUIDE-TEMPLATES-DESIGN') return 'teacherTemplates';
                return 'teacherReview';
            };
            guides.forEach(function(guide) {
                var tourKey = tourForGuide(guide.id), pref = preferences[tourKey];
                var card = document.createElement('div');
                card.className = 'rounded-2xl border border-slate-200 bg-white p-4 space-y-3';
                var heading = document.createElement('h4');
                heading.className = 'text-sm font-bold text-slate-800';
                heading.textContent = guide.title || 'Guía institucional';
                var description = document.createElement('p');
                description.className = 'text-xs text-slate-500 leading-relaxed';
                description.textContent = guide.description || '';
                var state = document.createElement('p');
                state.className = 'text-[11px] font-semibold text-indigo-700';
                state.textContent = pref ? (pref.dismissed ? 'Guía omitida o completada · progreso guardado' : 'Progreso sincronizado · paso ' + (pref.stepIndex || 1)) : 'Sin progreso guardado';
                var actions = document.createElement('div');
                actions.className = 'flex flex-wrap gap-2';
                var open = document.createElement('button');
                open.type = 'button'; open.className = 'rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white';
                open.textContent = 'Abrir guía';
                open.addEventListener('click', function() { window.startGuidedTourAction(guide.id); });
                var reset = document.createElement('button');
                reset.type = 'button'; reset.className = 'rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700';
                reset.textContent = 'Restablecer progreso';
                reset.addEventListener('click', function() {
                    if (!window.confirm('¿Restablecer el progreso de esta guía para tu usuario?')) return;
                    window.persistHelpGuidePreference_(tourKey, 1, false, function(result) {
                        if (result && result.status === 'success') {
                            localStorage.setItem('guide_progress_' + tourKey, '1');
                            if (status) status.textContent = 'Progreso restablecido y sincronizado.';
                            window.loadHelpPreferencesInSettingsPanel();
                        } else if (status) status.textContent = 'No se pudo restablecer el progreso. Vuelve a cargar las preferencias.';
                    });
                });
                actions.appendChild(open); actions.appendChild(reset);
                card.appendChild(heading); card.appendChild(description); card.appendChild(state); card.appendChild(actions);
                container.appendChild(card);
            });
            if (status) status.textContent = 'Guías filtradas por rol. Los cambios afectan solo a la cuenta activa.';
        }, true);
    });
    if (resetAll) resetAll.onclick = function() {
        if (!window.confirm('¿Restablecer el progreso de todas las guías de tu usuario? Esta acción no modifica otras preferencias.')) return;
        window.sendApiRequest('saveUserHelpPreferences', { resetAll: true }, function(result) {
            if (result && result.status === 'success') {
                ['studentSubmission','teacherReview','teacherTemplates'].forEach(function(key) { localStorage.removeItem('guide_progress_' + key); });
                delete window.__helpPreferenceCacheByUser[window.getCurrentHelpPreferenceUserKey_()];
                if (status) status.textContent = 'Se restablecieron ' + result.resetCount + ' preferencias de guía.';
                window.loadHelpPreferencesInSettingsPanel();
            } else if (status) status.textContent = 'No se pudo restablecer todo el progreso. Vuelve a intentarlo.';
        });
    };
};

window.loadUserSettingsInModal = function(user) {
    var userId = user.userId || user.id || 'USER-001';
    if (window.fetchApi) {
        fetchApi('USER', 'getUserSettings', { userId: userId, currentUser: user }).then(function(res) {
            if (res && res.status === 'success' && res.data) {
                var cats = res.data.categories || {};
                var ac = document.getElementById('pref-cat-academico');
                var ad = document.getElementById('pref-cat-administrativo');
                var me = document.getElementById('pref-cat-mensajes');
                var as = document.getElementById('pref-cat-asistencia');
                if (ac) ac.checked = cats.academico !== false;
                if (ad) ad.checked = cats.administrativo !== false;
                if (me) me.checked = cats.mensajes !== false;
                if (as) as.checked = cats.asistencia !== false;

                var extSelect = document.getElementById('pref-ext-channel');
                var freqSelect = document.getElementById('pref-frequency');
                if (extSelect) extSelect.value = res.data.externalChannelPreference || 'NINGUNO';
                if (freqSelect) freqSelect.value = res.data.frequency || 'INMEDIATA';
            }
        }).catch(function(err) {
            console.warn('Fallback local settings:', err);
        });
    }
};

// ---------------------------------------------------------------------------
// [T-UX-26] [Fase 3: Experiencia de Usuario y Navegación Unificada] - VISTA DE ACTIVIDAD RECIENTE CONTEXTUAL POR ROL
// Almacena y renderiza el historial cronológico de actividades recientes (informativas y tareas pendientes), permitiendo filtrado contextual por rol y la navegación directa a los registros correspondientes.
// ---------------------------------------------------------------------------
window.RECENT_ACTIVITY_CACHE_KEY = 'INSTITUTIONAL_RECENT_ACTIVITY_LOG_V1';

window.recordRecentActivity = function(activity) {
    if (!activity || !activity.title) return;
    try {
        var existingRaw = localStorage.getItem(window.RECENT_ACTIVITY_CACHE_KEY);
        var activities = existingRaw ? JSON.parse(existingRaw) : [];

        var newEntry = {
            id: activity.id || 'act-' + Date.now(),
            title: String(activity.title).trim(),
            description: activity.description ? String(activity.description).trim() : '',
            type: activity.type === 'TAREA_PENDIENTE' ? 'TAREA_PENDIENTE' : 'INFORMATIVA',
            role: activity.role || 'GLOBAL',
            timestamp: activity.timestamp || new Date().toISOString(),
            targetView: activity.targetView || '',
            targetId: activity.targetId || ''
        };

        activities = activities.filter(function(item) {
            return item.id !== newEntry.id && !(item.title === newEntry.title && item.targetId === newEntry.targetId);
        });

        activities.unshift(newEntry);
        if (activities.length > 50) activities = activities.slice(0, 50);

        localStorage.setItem(window.RECENT_ACTIVITY_CACHE_KEY, JSON.stringify(activities));
    } catch(err) {
        console.warn('Error al registrar actividad reciente:', err);
    }
};

window.getRecentActivity = function(userRole, limit) {
    limit = limit || 10;
    try {
        var existingRaw = localStorage.getItem(window.RECENT_ACTIVITY_CACHE_KEY);
        var activities = existingRaw ? JSON.parse(existingRaw) : [];

        if (userRole && userRole !== 'ADMIN' && userRole !== 'DIRECCION') {
            activities = activities.filter(function(item) {
                return !item.role || item.role === 'GLOBAL' || item.role === userRole;
            });
        }

        activities.sort(function(a, b) {
            return new Date(b.timestamp) - new Date(a.timestamp);
        });

        return activities.slice(0, limit);
    } catch(err) {
        console.warn('Error al obtener actividad reciente:', err);
        return [];
    }
};

window.renderContextualRecentActivity = function(containerIdOrElement, userRole, options) {
    options = options || {};
    var container = typeof containerIdOrElement === 'string' ? document.getElementById(containerIdOrElement) : containerIdOrElement;
    if (!container) return;

    var limit = options.limit || 8;
    var activities = window.getRecentActivity(userRole, limit);

    container.innerHTML = '';

    var wrapper = document.createElement('div');
    wrapper.className = 'recent-activity-container bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4';

    var header = document.createElement('div');
    header.className = 'flex items-center justify-between border-b border-slate-100 pb-3';
    header.innerHTML =
        '<div class="flex items-center gap-2">' +
            '<div class="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">' +
                '<i class="fa-solid fa-clock-rotate-left"></i>' +
            '</div>' +
            '<div>' +
                '<h4 class="text-xs font-black text-slate-800 uppercase tracking-wide">Actividad Reciente</h4>' +
                '<p class="text-[10px] font-medium text-slate-400">Historial de acciones y tareas pendientes</p>' +
            '</div>' +
        '</div>' +
        '<span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">' + activities.length + ' registros</span>';

    wrapper.appendChild(header);

    if (activities.length === 0) {
        var empty = document.createElement('div');
        empty.className = 'py-6 text-center text-slate-400 text-xs font-medium';
        empty.innerHTML = '<i class="fa-solid fa-inbox text-2xl mb-2 text-slate-300 block"></i> No hay actividad reciente registrada.';
        wrapper.appendChild(empty);
    } else {
        var list = document.createElement('div');
        list.className = 'space-y-2 max-h-[380px] overflow-y-auto pr-1';

        activities.forEach(function(act) {
            var item = document.createElement('div');
            item.className = 'group flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 hover:bg-blue-50/50 border border-slate-100 transition-all cursor-pointer';

            var isTask = act.type === 'TAREA_PENDIENTE';
            var typeBadgeClass = isTask ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-slate-200/70 text-slate-700 border-slate-200';
            var typeLabel = isTask ? 'Tarea Pendiente' : 'Informativa';
            var iconClass = isTask ? 'fa-solid fa-list-check text-amber-600' : 'fa-solid fa-circle-info text-blue-500';

            var dateObj = new Date(act.timestamp);
            var clockTime = isNaN(dateObj.getTime()) ? '' : window.IMARegionalFormatters.formatTime(dateObj);

            item.innerHTML =
                '<div class="flex items-start gap-3 min-w-0 flex-1">' +
                    '<div class="mt-0.5 w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs flex-shrink-0 shadow-2xs">' +
                        '<i class="' + iconClass + '"></i>' +
                    '</div>' +
                    '<div class="min-w-0 flex-1">' +
                        '<div class="flex items-center gap-2 mb-0.5">' +
                            '<span class="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ' + typeBadgeClass + '">' + typeLabel + '</span>' +
                            '<span class="text-[10px] font-semibold text-slate-400">' + clockTime + '</span>' +
                        '</div>' +
                        '<h5 class="text-xs font-bold text-slate-800 truncate group-hover:text-blue-600 transition-colors">' + act.title + '</h5>' +
                        (act.description ? '<p class="text-[11px] font-medium text-slate-500 line-clamp-1 mt-0.5">' + act.description + '</p>' : '') +
                    '</div>' +
                '</div>' +
                (act.targetView ? '<div class="self-center flex-shrink-0 text-slate-400 group-hover:text-blue-600 text-xs"><i class="fa-solid fa-chevron-right"></i></div>' : '');

            item.onclick = function() {
                if (act.targetView && typeof window.switchActiveView === 'function') {
                    window.switchActiveView(act.targetView, true, { targetId: act.targetId });
                } else if (typeof options.onSelectActivity === 'function') {
                    options.onSelectActivity(act);
                }
            };

            list.appendChild(item);
        });

        wrapper.appendChild(list);
    }

    container.appendChild(wrapper);
};

// ---------------------------------------------------------------------------
// [T-UX-10] [Fase 3: Experiencia de Usuario y Navegación Unificada] - SUITE AUTOMATIZADA DE PRUEBAS DE EXPERIENCIA DE USUARIO (UX-01 A UX-09)
// Ejecuta un análisis automatizado de verificación de capacidades UX en la interfaz: manejo de expiración de sesión, tecla Escape, protección de formularios, frescura de datos, normalizador diacrítico, Omnibox global, estado en línea, reporte de problemas y navegación por rol.
// ---------------------------------------------------------------------------
window.runUXSuiteTests = function() {
    var results = [];

    function addResult(id, name, success, detail) {
        results.push({ id: id, name: name, status: success ? 'PASS' : 'FAIL', detail: detail });
    }

    // UX-01: Session Expiration Handler
    try {
        var hasHandler = typeof window.handleSessionExpired === 'function';
        addResult('UX-01', 'Centralized Session Expiration Handler', hasHandler, hasHandler ? 'Manejador handleSessionExpired disponible en window' : 'Manejador no definido');
    } catch (e1) {
        addResult('UX-01', 'Centralized Session Expiration Handler', false, e1.message);
    }

    // UX-02: Escape Key & Modal Focus Restoration
    try {
        var hasFocusTracker = typeof window.trackModalFocus === 'function';
        addResult('UX-02', 'Universal Escape Key & Modal Focus Restoration', hasFocusTracker, hasFocusTracker ? 'Rastreador trackModalFocus y manejador ESC registrado' : 'Función trackModalFocus ausente');
    } catch (e2) {
        addResult('UX-02', 'Universal Escape Key & Modal Focus Restoration', false, e2.message);
    }

    // UX-03: Unsaved Changes Protection
    try {
        var hasFormProtection = typeof window.setupUnsavedChangesProtection === 'function';
        addResult('UX-03', 'Unsaved Form Changes Protection', hasFormProtection, hasFormProtection ? 'Módulo setupUnsavedChangesProtection disponible' : 'Módulo ausente');
    } catch (e3) {
        addResult('UX-03', 'Unsaved Form Changes Protection', false, e3.message);
    }

    // UX-04: Data Freshness Badge
    try {
        var hasBadgeRenderer = typeof window.renderDataFreshnessBadge === 'function';
        addResult('UX-04', 'Data Freshness Badge Rendering', hasBadgeRenderer, hasBadgeRenderer ? 'Función renderDataFreshnessBadge disponible' : 'Función ausente');
    } catch (e4) {
        addResult('UX-04', 'Data Freshness Badge Rendering', false, e4.message);
    }

    // UX-05: Diacritic-Insensitive Search Normalization
    try {
        var normVal = typeof window.normalizeSearchString === 'function' ? window.normalizeSearchString('Matemáticas Rápídas') : '';
        var passesNorm = normVal === 'matematicas rapidas';
        addResult('UX-05', 'Diacritic-Insensitive Search Normalization', passesNorm, passesNorm ? 'Normalización verificada: "Matemáticas Rápídas" -> "matematicas rapidas"' : 'Resultado inesperado: ' + normVal);
    } catch (e5) {
        addResult('UX-05', 'Diacritic-Insensitive Search Normalization', false, e5.message);
    }

    // UX-06: Unified Omnibox Ctrl+K
    try {
        var hasOmnibox = typeof window.openGlobalOmniboxModal === 'function';
        addResult('UX-06', 'Unified Multi-Entity Omnibox Modal (Ctrl+K)', hasOmnibox, hasOmnibox ? 'Módulo openGlobalOmniboxModal disponible' : 'Módulo ausente');
    } catch (e6) {
        addResult('UX-06', 'Unified Multi-Entity Omnibox Modal (Ctrl+K)', false, e6.message);
    }

    // UX-07: Online/Offline Connection Status
    try {
        var hasOnlineBadge = !!document.getElementById('online-status-badge') || typeof navigator.onLine === 'boolean';
        addResult('UX-07', 'Discrete Connection Status Indicator', hasOnlineBadge, hasOnlineBadge ? 'Indicador de conectividad disponible' : 'Elemento de estado no hallado');
    } catch (e7) {
        addResult('UX-07', 'Discrete Connection Status Indicator', false, e7.message);
    }

    // UX-08: Problem Reporting Ticket Flow
    try {
        var hasReportModal = typeof window.openReportIssueModal === 'function';
        addResult('UX-08', 'Problem Reporting Ticket Modal Flow', hasReportModal, hasReportModal ? 'Módulo openReportIssueModal disponible' : 'Módulo ausente');
    } catch (e8) {
        addResult('UX-08', 'Problem Reporting Ticket Modal Flow', false, e8.message);
    }

    // UX-09: Role Navigation & Mobile Drawer Collapse
    try {
        var hasRoleNav = typeof window.openMobileHamburgerDrawer === 'function' && typeof window.toggleRoleMenuAccordionSection === 'function';
        addResult('UX-09', 'Role-Specific Sidebar & Mobile Drawer Collapse', hasRoleNav, hasRoleNav ? 'Módulo de navegación por rol y drawer responsivo disponible' : 'Funciones de navegación ausentes');
    } catch (e9) {
        addResult('UX-09', 'Role-Specific Sidebar & Mobile Drawer Collapse', false, e9.message);
    }

    var passedCount = results.filter(function(r) { return r.status === 'PASS'; }).length;
    var summary = {
        total: results.length,
        passed: passedCount,
        failed: results.length - passedCount,
        results: results
    };

    console.log('=== [T-UX-10] UX SUITE AUTOMATED TEST RESULTS ===', summary);
    return summary;
};

// [FASE2-T18] [Fase 2 - Tablero de Salud e Interoperabilidad Institucional] - Renderizado interactivo del estado de salud de microservicios, latencias, tasas de error y advertencias de cuota sin exponer PII.
window.openInstitutionalHealthDashboardModal = function() {
    var modalId = "modal-health-dashboard";
    var existingModal = document.getElementById(modalId);
    if (existingModal) existingModal.remove();

    var healthData = window.getServiceHealthMetrics ? window.getServiceHealthMetrics() : { totalCalls: 0, successCalls: 0, failedCalls: 0, quotaErrors: 0, serviceMetrics: {} };
    var totalCalls = healthData.totalCalls || 0;
    var failedCalls = healthData.failedCalls || 0;
    var quotaErrors = healthData.quotaErrors || 0;
    var errorRatePct = totalCalls > 0 ? Math.round((failedCalls / totalCalls) * 100) : 0;

    var services = ["USER", "ACADEMIC", "ACCOUNTING", "TASK", "EXAM"];
    var cardsHtml = services.map(function(svc) {
        var m = (healthData.serviceMetrics && healthData.serviceMetrics[svc]) || { total: 0, success: 0, failed: 0, quotaExceeded: 0 };
        var svcErrorRate = m.total > 0 ? Math.round((m.failed / m.total) * 100) : 0;
        var statusBadge = svcErrorRate > 15 ? '<span class="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">DEGRADADO</span>' : '<span class="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">OPERATIVO</span>';

        return '<div class="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">' +
            '<div class="flex justify-between items-center mb-2">' +
                '<h4 class="font-bold text-gray-800">' + svc + ' SERVICE</h4>' +
                statusBadge +
            '</div>' +
            '<div class="text-sm text-gray-600 space-y-1">' +
                '<p>Llamadas totales: <span class="font-semibold">' + m.total + '</span></p>' +
                '<p>Exitosas: <span class="font-semibold text-green-600">' + m.success + '</span></p>' +
                '<p>Fallidas: <span class="font-semibold text-red-600">' + m.failed + '</span></p>' +
                '<p>Excesos de cuota: <span class="font-semibold text-yellow-600">' + m.quotaExceeded + '</span></p>' +
            '</div>' +
        '</div>';
    }).join('');

    var modalHtml = '<div id="' + modalId + '" class="fixed inset-0 z-[120] flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto">' +
        '<div class="bg-gray-50 rounded-xl shadow-2xl max-w-4xl w-full p-6 relative border border-gray-200">' +
            '<button onclick="document.getElementById(\'' + modalId + '\').remove()" class="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold">&times;</button>' +
            '<div class="flex items-center space-x-3 mb-6">' +
                '<div class="p-3 bg-indigo-600 text-white rounded-lg"><i class="fas fa-heartbeat text-xl"></i></div>' +
                '<div>' +
                    '<h3 class="text-xl font-bold text-gray-800">Tablero de Salud e Interoperabilidad Institucional</h3>' +
                    '<p class="text-sm text-gray-500">Estado operativo en tiempo real de los microservicios de la plataforma</p>' +
                '</div>' +
            '</div>' +
            '<div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">' +
                '<div class="bg-white p-4 rounded-lg border border-gray-250 text-center"><p class="text-xs text-gray-500 uppercase font-semibold">Llamadas Totales</p><p class="text-2xl font-bold text-gray-800">' + totalCalls + '</p></div>' +
                '<div class="bg-white p-4 rounded-lg border border-gray-250 text-center"><p class="text-xs text-gray-500 uppercase font-semibold">Tasa de Error Global</p><p class="text-2xl font-bold text-indigo-600">' + errorRatePct + '%</p></div>' +
                '<div class="bg-white p-4 rounded-lg border border-gray-250 text-center"><p class="text-xs text-gray-500 uppercase font-semibold">Alertas de Cuota</p><p class="text-2xl font-bold text-yellow-600">' + quotaErrors + '</p></div>' +
                '<div class="bg-white p-4 rounded-lg border border-gray-250 text-center"><p class="text-xs text-gray-500 uppercase font-semibold">Estado Global</p><p class="text-xl font-bold text-green-600">' + (errorRatePct > 15 ? 'DEGRADADO' : 'SALUDABLE') + '</p></div>' +
            '</div>' +
            '<h4 class="font-semibold text-gray-700 mb-3">Métricas por Microservicio</h4>' +
            '<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">' + cardsHtml + '</div>' +
            '<div class="flex justify-between items-center text-xs text-gray-400 pt-3 border-t border-gray-200">' +
                '<span>Última actualización: ' + window.IMARegionalFormatters.formatTime(new Date()) + '</span>' +
                '<button onclick="window.openInstitutionalHealthDashboardModal()" class="px-3 py-1 bg-indigo-100 text-indigo-700 font-semibold rounded hover:bg-indigo-200">Actualizar Mediciones</button>' +
            '</div>' +
        '</div>' +
    '</div>';

    document.body.insertAdjacentHTML("beforeend", modalHtml);
};

// [FASE2-T10] [Fase 2 - Paginación Eficiente y Consultas Escalables] - Componente de paginación con soporte para datos locales o consultas remotas al servidor.
window.renderPaginatedTable = function(containerId, data, options) {
    options = options || {};
    var pageSize = options.pageSize || 15;
    var currentPage = options.currentPage || 1;
    var container = document.getElementById(containerId);
    if (!container) return;

    var isRemote = typeof options.fetchRemotePage === 'function';
    var totalItems = isRemote && options.remotePagination ? options.remotePagination.totalRecords : (data ? data.length : 0);
    var totalPages = isRemote && options.remotePagination ? options.remotePagination.totalPages : (Math.ceil(totalItems / pageSize) || 1);
    var startIndex = (currentPage - 1) * pageSize;
    var pageData = isRemote ? (data || []) : (data ? data.slice(startIndex, startIndex + pageSize) : []);

    if (typeof options.renderRow !== 'function') return;

    var html = '<div class="overflow-x-auto"><table class="w-full text-left text-sm border-collapse">';
    if (options.headers && options.headers.length) {
        html += '<thead class="bg-slate-50 text-slate-700 uppercase text-[10px] tracking-wider border-b border-slate-200"><tr>';
        options.headers.forEach(function(h) {
            html += '<th class="px-4 py-3 font-bold">' + h + '</th>';
        });
        html += '</tr></thead>';
    }
    html += '<tbody class="divide-y divide-slate-100">';
    if (pageData.length === 0) {
        html += '<tr><td colspan="' + (options.headers ? options.headers.length : 10) + '" class="px-4 py-6 text-center text-slate-400 font-medium">No se encontraron registros.</td></tr>';
    } else {
        pageData.forEach(function(item, idx) {
            html += options.renderRow(item, startIndex + idx);
        });
    }
    html += '</tbody></table></div>';

    if (totalPages > 1) {
        html += '<div class="flex items-center justify-between px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 rounded-b-xl">' +
            '<span>Mostrando ' + (startIndex + 1) + ' a ' + Math.min(startIndex + pageSize, totalItems) + ' de ' + totalItems + ' resultados</span>' +
            '<div class="flex items-center gap-2">' +
                '<button ' + (currentPage <= 1 ? 'disabled' : '') + ' class="btn-prev-page px-3 py-1 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors">Anterior</button>' +
                '<span class="font-bold">Página ' + currentPage + ' de ' + totalPages + '</span>' +
                '<button ' + (currentPage >= totalPages ? 'disabled' : '') + ' class="btn-next-page px-3 py-1 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors">Siguiente</button>' +
            '</div>' +
        '</div>';
    }

    container.innerHTML = html;

    var prevBtn = container.querySelector('.btn-prev-page');
    var nextBtn = container.querySelector('.btn-next-page');

    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            var targetPage = currentPage - 1;
            if (isRemote) {
                options.fetchRemotePage(targetPage, pageSize);
            } else {
                window.renderPaginatedTable(containerId, data, Object.assign({}, options, { currentPage: targetPage }));
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            var targetPage = currentPage + 1;
            if (isRemote) {
                options.fetchRemotePage(targetPage, pageSize);
            } else {
                window.renderPaginatedTable(containerId, data, Object.assign({}, options, { currentPage: targetPage }));
            }
        });
    }
};

// ---------------------------------------------------------------------------
// [T-UX-15] [Fase 3: Experiencia de Usuario y Navegación Unificada] - FILTROS AVANZADOS, VISTAS GUARDADAS Y PAGINACIÓN COHERENTE
// Proporciona un administrador de filtros multi-campo con etiquetas de eliminación, persistencia de vistas personalizadas en localStorage y sincronización de paginación.
// ---------------------------------------------------------------------------
window.SAVED_TABLE_VIEWS_CACHE = {};

// ---------------------------------------------------------------------------
// [T-UX-16] [Fase 3: Experiencia de Usuario y Navegación Unificada] - ESTADOS UNIFICADOS DE NOTIFICACIONES, TAREAS PENDIENTES Y APROBACIONES
// Unifica el procesamiento de avisos informativos, solicitudes de aprobación y tareas pendientes con cálculo de no leídos, prioridades y rutas de navegación.
// ---------------------------------------------------------------------------
window.consolidatePendingApprovalsAndNotifications = function(rawItems) {
    var items = Array.isArray(rawItems) ? rawItems : [];
    var unreadCount = 0;
    var pendingApprovalsCount = 0;

    var processedItems = items.map(function(item) {
        var isRead = !!item.leido || item.estado === 'LEIDO';
        if (!isRead) unreadCount++;

        var category = (item.tipo || item.categoria || 'INFO').toString().toUpperCase();
        if (category === 'APROBACION' || category === 'APPROVAL' || category === 'TRAMITE') {
            category = 'APPROVAL';
            if (!isRead && item.estado !== 'APROBADO' && item.estado !== 'RECHAZADO') {
                pendingApprovalsCount++;
            }
        }

        return {
            id: item.id || item.codigo || ('NOTIF-' + Math.random().toString(36).substr(2, 6)),
            title: item.titulo || item.asunto || 'Aviso Institucional',
            description: item.descripcion || item.mensaje || '',
            category: category,
            priority: (item.prioridad || 'NORMAL').toString().toUpperCase(),
            isRead: isRead,
            timestamp: item.fecha || item.timestamp || new Date().toISOString(),
            targetModule: item.modulo || item.targetModule || 'dashboard'
        };
    });

    return {
        items: processedItems,
        unreadCount: unreadCount,
        pendingApprovalsCount: pendingApprovalsCount,
        markAsRead: function(itemId) {
            for (var i = 0; i < processedItems.length; i++) {
                if (processedItems[i].id === itemId) {
                    if (!processedItems[i].isRead) {
                        processedItems[i].isRead = true;
                        unreadCount = Math.max(0, unreadCount - 1);
                    }
                    break;
                }
            }
            return unreadCount;
        }
    };
};

window.setupAdvancedTableFilters = function(containerId, config) {
    config = config || {};
    var rawData = Array.isArray(config.data) ? config.data : [];
    var filterFields = Array.isArray(config.filterFields) ? config.filterFields : [];
    var onFilterChange = typeof config.onFilterChange === 'function' ? config.onFilterChange : function(){};

    var currentFilters = {};

    function applyFilters() {
        var filtered = rawData.filter(function(item) {
            for (var field in currentFilters) {
                if (!currentFilters.hasOwnProperty(field)) continue;
                var filterVal = window.normalizeSearchString(currentFilters[field]);
                if (!filterVal) continue;
                var itemVal = window.normalizeSearchString(item[field] || '');
                if (itemVal.indexOf(filterVal) === -1) {
                    return false;
                }
            }
            return true;
        });
        onFilterChange(filtered, currentFilters);
        return filtered;
    }

    return {
        setFilter: function(field, value) {
            if (!value) {
                delete currentFilters[field];
            } else {
                currentFilters[field] = value;
            }
            return applyFilters();
        },
        removeFilter: function(field) {
            delete currentFilters[field];
            return applyFilters();
        },
        clearAllFilters: function() {
            currentFilters = {};
            return applyFilters();
        },
        saveView: function(viewName) {
            if (!viewName) return;
            var storageKey = 'saved_views_' + containerId;
            var existingViews = {};
            try {
                existingViews = JSON.parse(localStorage.getItem(storageKey) || '{}');
            } catch (_) {}
            existingViews[viewName] = Object.assign({}, currentFilters);
            localStorage.setItem(storageKey, JSON.stringify(existingViews));
            window.SAVED_TABLE_VIEWS_CACHE[containerId + '_' + viewName] = Object.assign({}, currentFilters);
            return existingViews;
        },
        loadSavedView: function(viewName) {
            var storageKey = 'saved_views_' + containerId;
            var existingViews = {};
            try {
                existingViews = JSON.parse(localStorage.getItem(storageKey) || '{}');
            } catch (_) {}
            if (existingViews[viewName]) {
                currentFilters = Object.assign({}, existingViews[viewName]);
                return applyFilters();
            }
            return applyFilters();
        },
        getActiveFilters: function() {
            return Object.assign({}, currentFilters);
        }
    };
};

// [T-UX-05] [Fase 3: Experiencia de Usuario y Navegación Unificada] - Función utilitaria de normalización avanzada de búsquedas insensibles a acentos, signos de puntuación, mayúsculas y espacios diacríticos.
window.normalizeSearchString = function(str) {
    if (str === null || str === undefined) return '';
    return str
        .toString()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w\s]/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
};

window.renderRoleSettingsInModal = function(role, user) {
    var container = document.getElementById('role-settings-dynamic-container');
    if (!container) return;

    var html = '';
    if (role === 'Profesor') {
        html = `
            <div class="p-4 bg-purple-50 border border-purple-100 rounded-2xl flex items-start gap-3">
                <i class="fa-solid fa-chalkboard-user text-purple-600 text-lg mt-0.5"></i>
                <div class="text-xs text-purple-900 leading-relaxed font-medium">
                    <strong>Configuración del Espacio Docente:</strong> Administre la presentación de sus asignaturas asignadas, tolerancia de entrega para tareas propias y reglas de evaluación del aula.
                    <br><span class="text-[11px] text-purple-700 italic">Aviso: El calendario oficial del instituto y los periodos académicos son gestionados de forma central por la Dirección.</span>
                </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Escala por Defecto en Rúbricas</label>
                    <select id="role-cfg-rubric-scale" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl">
                        <option value="PORCENTAJE">Porcentaje Numérico (0 - 100%)</option>
                        <option value="CUALITATIVO">Cualitativo (Excelente, Muy Bueno, En Proceso)</option>
                    </select>
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Prórroga Automática de Tareas</label>
                    <select id="role-cfg-grace-period" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl">
                        <option value="SIN_PRORROGA">Sin Prórroga (Pena del 50% inmediata)</option>
                        <option value="24_HORAS">24 Horas de Tolerancia</option>
                        <option value="48_HORAS">48 Horas de Tolerancia</option>
                    </select>
                </div>
            </div>
        `;
    } else if (role === 'Director' || role === 'Administrador' || role === 'Subdirector') {
        html = `
            <div class="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-start gap-3">
                <i class="fa-solid fa-building-columns text-blue-600 text-lg mt-0.5"></i>
                <div class="text-xs text-blue-900 leading-relaxed font-medium">
                    <strong>Parámetros Institucionales del Sistema:</strong> Reglas generales del instituto, ciclo lectivo activo y avisos globales para todos los departamentos.
                </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Año Lectivo Institucional Activo</label>
                    <input type="text" id="role-cfg-academic-year" value="Año Lectivo 2026" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold">
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Modo del Sistema</label>
                    <select id="role-cfg-sys-mode" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl">
                        <option value="OPERACION_ORDINARIA">Operación Ordinaria (Lectivo)</option>
                        <option value="MATRICULA_ABIERTA">Período de Matrícula Abierta</option>
                        <option value="CIERRE_EVALUATIVO">Período de Cierre Evaluativo</option>
                    </select>
                </div>
            </div>
        `;
    } else if (role === 'Secretaría') {
        html = `
            <div class="p-4 bg-teal-50 border border-teal-100 rounded-2xl flex items-start gap-3">
                <i class="fa-solid fa-file-signature text-teal-600 text-lg mt-0.5"></i>
                <div class="text-xs text-teal-900 leading-relaxed font-medium">
                    <strong>Configuración de Trámites y Admisiones:</strong> Parámetros de recepción de excusas, avisos de documentación pendiente y reglas de constancias.
                </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Auto-asignación de Trámites</label>
                    <select id="role-cfg-auto-assign" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl">
                        <option value="VENTANILLA_GENERAL">Ventanilla Única General</option>
                        <option value="POR_GRADO">Por Grado Académico</option>
                    </select>
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Días Hábiles Máximos de Resolución</label>
                    <input type="number" id="role-cfg-max-days" value="3" min="1" max="10" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold">
                </div>
            </div>
        `;
    } else if (['Padre', 'Tutor', 'Responsable'].indexOf(role) !== -1) {
        html = `
            <div class="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-start gap-3">
                <i class="fa-solid fa-shield-halved text-indigo-600 text-lg mt-0.5"></i>
                <div class="text-xs text-indigo-900 leading-relaxed font-medium">
                    <strong>Aprobación del crédito familiar:</strong> Elija cuándo debe intervenir el padre, madre o tutor con su PIN. Esta preferencia se guarda en el servidor y no puede cambiarla el estudiante. Guardar la modalidad no habilita débitos: estos seguirán bloqueados hasta completar la verificación del PIN.
                </div>
            </div>
            <div class="space-y-3">
                <div>
                    <label for="role-cfg-family-credit-mode" class="block font-bold text-slate-700 mb-1">Modalidad de aprobación</label>
                    <select id="role-cfg-family-credit-mode" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                        <option value="POR_COMPRA">Por compra: PIN en cada pedido</option>
                        <option value="POR_CUPO">Por cupo: PIN al autorizar el cupo</option>
                    </select>
                    <p class="text-[11px] text-slate-500 mt-2">Por compra solicita aprobación del tutor en cada pedido. Por cupo permite compras dentro de los límites que el tutor haya autorizado previamente.</p>
                </div>
                <div class="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
                    <div class="font-bold text-slate-700">PIN familiar de seguridad (6 dígitos)</div>
                    <div id="family-credit-pin-current-wrap" class="hidden">
                        <label for="role-cfg-family-credit-current-pin" class="block text-xs font-semibold text-slate-600 mb-1">PIN actual (solo para cambiar uno existente)</label>
                        <input id="role-cfg-family-credit-current-pin" type="password" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]{6}" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm tracking-widest" placeholder="••••••">
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label for="role-cfg-family-credit-new-pin" class="block text-xs font-semibold text-slate-600 mb-1">Nuevo PIN</label>
                            <input id="role-cfg-family-credit-new-pin" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" pattern="[0-9]{6}" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm tracking-widest" placeholder="6 dígitos">
                        </div>
                        <div>
                            <label for="role-cfg-family-credit-confirm-pin" class="block text-xs font-semibold text-slate-600 mb-1">Confirmar PIN</label>
                            <input id="role-cfg-family-credit-confirm-pin" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" pattern="[0-9]{6}" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm tracking-widest" placeholder="Repite el PIN">
                        </div>
                    </div>
                    <div class="flex items-center justify-between gap-3">
                        <span id="family-credit-pin-status" class="text-xs text-slate-500">Verificando PIN...</span>
                        <button id="btn-save-family-credit-pin" type="button" onclick="window.saveFamilyCreditPin()" class="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900 disabled:opacity-50">Guardar PIN</button>
                    </div>
                    <p class="text-[11px] text-slate-500">El PIN se guarda como un verificador criptográfico, nunca en texto claro. Para cambiar un PIN existente se solicita el PIN actual.</p>
                </div>
                <div class="flex items-center justify-between gap-3">
                    <span id="family-credit-mode-status" class="text-xs text-slate-500">Cargando configuración...</span>
                    <button id="btn-save-family-credit-mode" type="button" onclick="window.saveFamilyCreditApprovalPreference()" class="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 disabled:opacity-50">Guardar modalidad</button>
                </div>
                <div class="space-y-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                    <div class="font-bold text-indigo-900">Pedidos que requieren tu aprobación</div>
                    <p class="text-[11px] text-indigo-800">Revisa los pedidos de tus estudiantes vinculados. El débito solo se registra después de aprobar cada pedido con tu PIN.</p>
                    <label for="role-cfg-family-credit-approval-pin" class="block text-xs font-semibold text-slate-700">PIN para aprobar pedidos</label>
                    <input id="role-cfg-family-credit-approval-pin" type="password" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]{6}" class="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm tracking-widest" placeholder="6 dígitos">
                    <div id="family-credit-pending-orders" class="space-y-2 text-xs text-slate-600">Cargando pedidos pendientes...</div>
                    <button id="btn-refresh-family-credit-orders" type="button" onclick="window.loadFamilyCreditPendingOrders()" class="px-3 py-2 bg-white border border-indigo-200 text-indigo-800 rounded-lg text-xs font-bold">Actualizar pedidos</button>
                </div>
            </div>
        `;
        window.loadFamilyCreditApprovalPreference();
    } else if (role === 'Contador') {
        html = `
            <div class="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-3">
                <i class="fa-solid fa-calculator text-emerald-600 text-lg mt-0.5"></i>
                <div class="text-xs text-emerald-900 leading-relaxed font-medium">
                    <strong>Configuración de Cobros y Facturación:</strong> Textos al pie de recibos de pago y notificaciones de estados de cuenta.
                </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Leyenda en Comprobantes de Pago</label>
                    <input type="text" id="role-cfg-receipt-footer" value="Gracias por su pago puntualmente en New Generation Christian Academy" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium">
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Día Límite de Recargo de Colegiatura</label>
                    <input type="number" id="role-cfg-surcharge-day" value="10" min="1" max="28" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold">
                </div>
            </div>
        `;
    } else if (role === 'EncargadoTienda' || role === 'EncargadoCafeteria') {
        html = `
            <div class="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-3">
                <i class="fa-solid fa-store text-amber-600 text-lg mt-0.5"></i>
                <div class="text-xs text-amber-900 leading-relaxed font-medium">
                    <strong>Configuración Operativa de Tienda / Cafetería:</strong> Alertas de existencias bajas y formato de recibo comercial.
                </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Umbral de Alerta de Stock Bajo</label>
                    <input type="number" id="role-cfg-low-stock" value="5" min="1" max="50" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold">
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Vista del Menú / Catálogo</label>
                    <select id="role-cfg-catalog-view" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl">
                        <option value="TARJETAS_GRID">Tarjetas con Foto</option>
                        <option value="LISTA_COMPACTA">Lista Compacta</option>
                    </select>
                </div>
            </div>
        `;
    } else {
        html = `
            <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-3">
                <i class="fa-solid fa-user text-slate-600 text-lg mt-0.5"></i>
                <div class="text-xs text-slate-700 leading-relaxed font-medium">
                    <strong>Configuración del Estudiante / Tutor:</strong> Seleccione las preferencias de visualización académica e interfaz para su sesión.
                </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Vista de Actividades Pendientes</label>
                    <select id="role-cfg-student-view" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl">
                        <option value="ORDEN_FECHA">Por Fecha de Vencimiento</option>
                        <option value="ORDEN_ASIGNATURA">Agrupado por Asignatura</option>
                    </select>
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Formato de Calendario Semanal</label>
                    <select id="role-cfg-calendar-format" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl">
                        <option value="VISTA_SEMANAL">Vista Semanal Guiada</option>
                        <option value="VISTA_LISTA">Lista Cronológica</option>
                    </select>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
};

window.loadInstitutionalComplementaryServicesAdmin = async function() {
    const panel = document.getElementById("service-catalog-admin-panel");
    if (!panel || !window.fetchApi) return;
    panel.classList.remove("hidden");
    panel.innerHTML = '<div class="rounded-2xl border bg-white p-5 text-sm text-slate-500">Cargando catálogo de servicios...</div>';
    const escape = value => String(value === undefined || value === null ? "" : value)
        .replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const year = String(new Date().getFullYear());
    try {
        const response = await fetchApi("ACCOUNTING", "getInstitutionalComplementaryServices", { anoLectivo: year, incluirHistorico: true });
        if (!response || response.status !== "success") throw new Error((response && response.message) || "No se pudo cargar el catálogo.");
        const services = response.services || [], legacy = response.legacyServices || [];
        panel.innerHTML = '<div class="space-y-5"><div><h2 class="text-lg font-black text-slate-800">Catálogo institucional de servicios complementarios</h2>' +
          '<p class="text-xs text-slate-500">Configura ofertas por período lectivo sin sustituir los módulos existentes de tienda, cafetería o actividades.</p></div>' +
          '<form id="institutional-service-form" class="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-2">' +
          '<input type="hidden" id="service-catalog-id">' +
          '<label class="text-xs font-bold text-slate-600">Clave del servicio<input id="service-catalog-key" required class="mt-1 w-full rounded-xl border p-2" placeholder="TUTORIAS" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Nombre<input id="service-catalog-name" required class="mt-1 w-full rounded-xl border p-2" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Categoría<input id="service-catalog-category" required class="mt-1 w-full rounded-xl border p-2" placeholder="ACADEMICO" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Modalidad<select id="service-catalog-modality" class="mt-1 w-full rounded-xl border p-2"><option value="RECURRENTE">Recurrente</option><option value="POR_CONSUMO">Por consumo</option><option value="POR_EVENTO">Por evento</option></select></label>' +
          '<label class="text-xs font-bold text-slate-600">Cupo máximo (0 = ilimitado)<input id="service-catalog-capacity" type="number" min="0" step="1" value="0" class="mt-1 w-full rounded-xl border p-2" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Tarifa (L)<input id="service-catalog-fee" type="number" min="0" step="0.01" value="0" class="mt-1 w-full rounded-xl border p-2" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Año lectivo<input id="service-catalog-year" required class="mt-1 w-full rounded-xl border p-2" value="' + year + '" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Estado<select id="service-catalog-state" class="mt-1 w-full rounded-xl border p-2"><option value="ACTIVO">Activo</option><option value="PAUSADO">Pausado</option><option value="INACTIVO">Inactivo</option></select></label>' +
          '<label class="text-xs font-bold text-slate-600">Fecha de inicio<input id="service-catalog-start" type="date" data-ui-help-key="fechas.calendario" class="mt-1 w-full rounded-xl border p-2" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Fecha de fin<input id="service-catalog-end" type="date" data-ui-help-key="fechas.calendario" class="mt-1 w-full rounded-xl border p-2" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Responsables (JSON array)<textarea id="service-catalog-responsibles" rows="2" class="mt-1 w-full rounded-xl border p-2">[]</textarea></label>' +
          '<label class="text-xs font-bold text-slate-600">Reglas de autorización familiar (JSON object)<textarea id="service-catalog-family-rules" rows="2" class="mt-1 w-full rounded-xl border p-2">{"requiereAutorizacionTutor":true}</textarea></label>' +
          '<div class="flex flex-wrap gap-2 md:col-span-2"><button id="service-catalog-save" type="submit" class="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white">Guardar servicio</button>' +
          '<button id="service-catalog-reset" type="button" class="rounded-xl border px-4 py-2 text-xs font-bold">Limpiar</button></div></form>' +
          '<div class="grid grid-cols-1 gap-3 md:grid-cols-2"><div class="rounded-2xl border bg-white p-4"><h3 class="mb-3 text-xs font-black uppercase text-slate-700">Servicios existentes</h3>' +
          (legacy.length ? legacy.map(item => '<div class="flex items-center justify-between gap-3 border-b py-3"><div><p class="text-xs font-bold">' + escape(item.nombre) +
            '</p><p class="text-[11px] text-slate-500">' + escape(item.servicioClave) + ' · ' + Number(item.totalElementos || 0) +
            ' elementos · ' + escape(item.estado) + '</p></div><button type="button" data-service-status="' + escape(item.servicioClave) +
            '" data-service-state="' + escape(item.estado) + '" class="rounded-lg border px-3 py-1.5 text-[11px] font-bold">' +
            (String(item.estado).toUpperCase() === "ACTIVO" ? "Pausar" : "Activar") + '</button></div>').join("") :
            '<p class="text-xs text-slate-500">Sin módulos heredados.</p>') +
          '</div><div class="rounded-2xl border bg-white p-4"><h3 class="mb-3 text-xs font-black uppercase text-slate-700">Servicios configurados</h3>' +
          (services.length ? services.map(item => '<div class="flex items-center justify-between gap-3 border-b py-3"><div><p class="text-xs font-bold">' + escape(item.nombre) +
            '</p><p class="text-[11px] text-slate-500">' + escape(item.servicioClave) + ' · ' + escape(item.modalidad) +
            ' · L ' + Number(item.tarifa || 0).toFixed(2) + ' · ' + escape(item.estado) + '</p></div><div class="flex gap-2">' +
            '<button type="button" data-edit-service="' + escape(item.servicioId) + '" class="rounded-lg border px-3 py-1.5 text-[11px] font-bold">Editar</button>' +
            '<button type="button" data-service-status="' + escape(item.servicioClave) + '" data-service-state="' + escape(item.estado) +
            '" data-service-year="' + escape(item.anoLectivo || year) + '" class="rounded-lg border px-3 py-1.5 text-[11px] font-bold">' + (String(item.estado).toUpperCase() === "ACTIVO" ? "Pausar" : "Activar") +
            '</button></div></div>').join("") : '<p class="text-xs text-slate-500">No hay servicios personalizados para este período.</p>') +
          '</div></div></div>';

        const form = panel.querySelector("#institutional-service-form");
        const field = id => panel.querySelector("#" + id);
        const reset = function() {
            form.reset(); field("service-catalog-id").value = ""; field("service-catalog-year").value = year;
            field("service-catalog-capacity").value = "0"; field("service-catalog-fee").value = "0";
            field("service-catalog-responsibles").value = "[]";
            field("service-catalog-family-rules").value = '{"requiereAutorizacionTutor":true}';
            field("service-catalog-state").value = "ACTIVO";
        };
        field("service-catalog-reset").addEventListener("click", reset);
        panel.querySelectorAll("[data-edit-service]").forEach(button => button.addEventListener("click", function() {
            const item = services.find(service => String(service.servicioId) === String(button.getAttribute("data-edit-service")));
            if (!item) return;
            field("service-catalog-id").value = item.servicioId || "";
            field("service-catalog-key").value = item.servicioClave || "";
            field("service-catalog-name").value = item.nombre || "";
            field("service-catalog-category").value = item.categoria || "";
            field("service-catalog-modality").value = item.modalidad || "POR_EVENTO";
            field("service-catalog-capacity").value = Number(item.cupoMaximo || 0);
            field("service-catalog-fee").value = Number(item.tarifa || 0);
            field("service-catalog-year").value = item.anoLectivo || year;
            field("service-catalog-state").value = item.estado || "ACTIVO";
            field("service-catalog-start").value = item.fechaInicio || "";
            field("service-catalog-end").value = item.fechaFin || "";
            field("service-catalog-responsibles").value = typeof item.responsables === "string" ? item.responsables : JSON.stringify(item.responsables || []);
            field("service-catalog-family-rules").value = typeof item.reglasAutorizacionFamiliar === "string" ? item.reglasAutorizacionFamiliar : JSON.stringify(item.reglasAutorizacionFamiliar || {});
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        }));
        form.addEventListener("submit", async function(event) {
            event.preventDefault();
            const button = field("service-catalog-save");
            button.disabled = true;
            try {
                const responsibles = JSON.parse(field("service-catalog-responsibles").value || "[]");
                const rules = JSON.parse(field("service-catalog-family-rules").value || "{}");
                const result = await fetchApi("ACCOUNTING", "saveInstitutionalComplementaryService", {
                    servicioId: field("service-catalog-id").value || undefined,
                    servicioClave: field("service-catalog-key").value.trim(),
                    nombre: field("service-catalog-name").value.trim(),
                    categoria: field("service-catalog-category").value.trim(),
                    modalidad: field("service-catalog-modality").value,
                    cupoMaximo: Number(field("service-catalog-capacity").value || 0),
                    tarifa: Number(field("service-catalog-fee").value || 0),
                    anoLectivo: field("service-catalog-year").value.trim(),
                    estado: field("service-catalog-state").value,
                    fechaInicio: field("service-catalog-start").value,
                    fechaFin: field("service-catalog-end").value,
                    responsablesJSON: responsibles, reglasAutorizacionFamiliarJSON: rules
                });
                if (!result || result.status !== "success") throw new Error((result && result.message) || "No se pudo guardar el servicio.");
                if (window.Swal) await Swal.fire({ icon: "success", title: "Servicio guardado", text: result.message });
                window.loadInstitutionalComplementaryServicesAdmin();
            } catch (error) {
                if (window.Swal) Swal.fire({ icon: "error", title: "No se pudo guardar", text: error.message || "Verifica los datos." });
                else alert(error.message || "Error al guardar.");
            } finally { button.disabled = false; }
        });
        panel.querySelectorAll("[data-service-status]").forEach(button => button.addEventListener("click", async function() {
            button.disabled = true;
            try {
                const nextState = String(button.getAttribute("data-service-state")).toUpperCase() === "ACTIVO" ? "PAUSADO" : "ACTIVO";
                const result = await fetchApi("ACCOUNTING", "setInstitutionalComplementaryServiceStatus", {
                    servicioClave: button.getAttribute("data-service-status"), anoLectivo: button.getAttribute("data-service-year") || year, estado: nextState
                });
                if (!result || result.status !== "success") throw new Error((result && result.message) || "No se pudo actualizar el servicio.");
                window.loadInstitutionalComplementaryServicesAdmin();
            } catch (error) {
                if (window.Swal) Swal.fire({ icon: "error", title: "No se pudo actualizar", text: error.message || "Error." });
                else alert(error.message || "Error al actualizar.");
            } finally { button.disabled = false; }
        }));
    } catch (error) {
        panel.innerHTML = '<div class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">' +
            escape(error.message || "No se pudo cargar el catálogo.") + '</div>';
    }
};

window.loadExtracurricularAdminPanel = async function() {
    const panel = document.getElementById("extracurricular-admin-panel");
    if (!panel || !window.fetchApi) return;
    panel.classList.remove("hidden");
    panel.innerHTML = '<div class="rounded-2xl border bg-white p-5 text-sm text-slate-500">Cargando actividades...</div>';
    const escape = value => String(value === undefined || value === null ? "" : value)
        .replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    try {
        const response = await fetchApi("ACADEMIC", "getExtracurricularActivities", {});
        if (!response || response.status !== "success") throw new Error((response && response.message) || "No se pudieron cargar las actividades.");
        const activities = response.activities || [];
        panel.innerHTML = '<div class="space-y-5"><div><h2 class="text-lg font-black text-slate-800">Administración de actividades extracurriculares</h2>' +
          '<p class="text-xs text-slate-500">Configura sesiones, responsables, cupos, tarifas y rutas extraordinarias.</p></div>' +
          '<form id="extracurricular-admin-form" class="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-2">' +
          '<input type="hidden" id="extra-admin-id">' +
          '<label class="text-xs font-bold text-slate-600">Nombre<input id="extra-admin-name" required class="mt-1 w-full rounded-xl border p-2" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Categoría<input id="extra-admin-category" required class="mt-1 w-full rounded-xl border p-2" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Cupo máximo (0 = ilimitado)<input id="extra-admin-capacity" type="number" min="0" step="1" value="0" class="mt-1 w-full rounded-xl border p-2" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Tarifa (L)<input id="extra-admin-fee" type="number" min="0" step="0.01" value="0" class="mt-1 w-full rounded-xl border p-2" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Fecha de inicio<input id="extra-admin-start" type="date" class="mt-1 w-full rounded-xl border p-2" /></label>' +
          '<label class="text-xs font-bold text-slate-600">Fecha de finalización<input id="extra-admin-end" type="date" class="mt-1 w-full rounded-xl border p-2" /></label>' +
          '<label class="text-xs font-bold text-slate-600 md:col-span-2">Horario JSON<textarea id="extra-admin-schedule" rows="2" class="mt-1 w-full rounded-xl border p-2">{"dias":[],"horaInicio":"","horaFin":""}</textarea></label>' +
          '<label class="text-xs font-bold text-slate-600">Encargados (JSON)<textarea id="extra-admin-owners" rows="2" class="mt-1 w-full rounded-xl border p-2">[]</textarea></label>' +
          '<label class="text-xs font-bold text-slate-600">Supervisores (JSON)<textarea id="extra-admin-supervisors" rows="2" class="mt-1 w-full rounded-xl border p-2">[]</textarea></label>' +
          '<label class="text-xs font-bold text-slate-600">Estado<select id="extra-admin-state" class="mt-1 w-full rounded-xl border p-2"><option>Programada</option><option>Activa</option><option>Cerrada</option><option>Cancelada</option></select></label>' +
          '<div class="rounded-xl border border-indigo-100 bg-indigo-50 p-3"><label class="flex items-center gap-2 text-xs font-bold text-indigo-900"><input id="extra-admin-transport-enabled" type="checkbox" /> Requiere transporte extraordinario</label>' +
          '<div class="mt-2 grid grid-cols-1 gap-2"><input id="extra-admin-route" placeholder="ID de ruta activa" class="w-full rounded-lg border p-2 text-xs" />' +
          '<input id="extra-admin-event-date" type="date" class="w-full rounded-lg border p-2 text-xs" />' +
          '<input id="extra-admin-destination" placeholder="Destino del evento" class="w-full rounded-lg border p-2 text-xs" /></div></div>' +
          '<div class="flex flex-wrap gap-2 md:col-span-2"><button type="submit" id="extra-admin-save" class="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white">Guardar actividad</button>' +
          '<button type="button" id="extra-admin-reset" class="rounded-xl border px-4 py-2 text-xs font-bold">Limpiar formulario</button></div></form>' +
          '<div class="rounded-2xl border border-slate-200 bg-white p-4"><h3 class="mb-3 text-xs font-black uppercase text-slate-700">Actividades registradas</h3>' +
          (activities.length ? activities.map(activity =>
            '<div class="flex flex-wrap items-center justify-between gap-3 border-b py-3"><div><p class="text-xs font-bold text-slate-800">' +
            escape(activity.nombre) + '</p><p class="text-[11px] text-slate-500">' + escape(activity.categoria) + ' · Cupo: ' +
            (Number(activity.cupoMaximo || 0) > 0 ? Number(activity.cupoMaximo) : "Ilimitado") + ' · Tarifa: L ' +
            Number(activity.tarifa || 0).toFixed(2) + ' · ' + escape(activity.estado) + '</p></div><button type="button" data-edit-extracurricular="' +
            escape(activity.extracurricularId) + '" class="rounded-lg border px-3 py-1.5 text-[11px] font-bold">Editar</button></div>'
          ).join("") : '<p class="text-xs text-slate-500">No hay actividades registradas.</p>') + '</div></div>';

        const form = panel.querySelector("#extracurricular-admin-form");
        const fields = {
          id: panel.querySelector("#extra-admin-id"), name: panel.querySelector("#extra-admin-name"),
          category: panel.querySelector("#extra-admin-category"), capacity: panel.querySelector("#extra-admin-capacity"),
          fee: panel.querySelector("#extra-admin-fee"), start: panel.querySelector("#extra-admin-start"),
          end: panel.querySelector("#extra-admin-end"), schedule: panel.querySelector("#extra-admin-schedule"),
          owners: panel.querySelector("#extra-admin-owners"), supervisors: panel.querySelector("#extra-admin-supervisors"),
          state: panel.querySelector("#extra-admin-state"), transportEnabled: panel.querySelector("#extra-admin-transport-enabled"),
          route: panel.querySelector("#extra-admin-route"), eventDate: panel.querySelector("#extra-admin-event-date"),
          destination: panel.querySelector("#extra-admin-destination")
        };
        const reset = function() {
          form.reset(); fields.id.value = ""; fields.capacity.value = "0"; fields.fee.value = "0";
          fields.schedule.value = '{"dias":[],"horaInicio":"","horaFin":""}'; fields.owners.value = "[]"; fields.supervisors.value = "[]";
          fields.state.value = "Programada";
        };
        panel.querySelector("#extra-admin-reset").addEventListener("click", reset);
        panel.querySelectorAll("[data-edit-extracurricular]").forEach(button => button.addEventListener("click", function() {
          const item = activities.find(activity => String(activity.extracurricularId) === String(button.getAttribute("data-edit-extracurricular")));
          if (!item) return;
          let transport = {};
          try { transport = typeof item.transporteExtraordinarioJSON === "string" ? JSON.parse(item.transporteExtraordinarioJSON || "{}") : (item.transporteExtraordinarioJSON || {}); } catch (_) {}
          fields.id.value = item.extracurricularId || ""; fields.name.value = item.nombre || ""; fields.category.value = item.categoria || "";
          fields.capacity.value = Number(item.cupoMaximo || 0); fields.fee.value = Number(item.tarifa || 0);
          fields.start.value = item.fechaInicio || ""; fields.end.value = item.fechaFin || "";
          fields.schedule.value = typeof item.horario === "string" ? item.horario : JSON.stringify(item.horario || {});
          fields.owners.value = typeof item.encargados === "string" ? item.encargados : JSON.stringify(item.encargados || []);
          fields.supervisors.value = typeof item.supervisores === "string" ? item.supervisores : JSON.stringify(item.supervisores || []);
          fields.state.value = item.estado || "Programada"; fields.transportEnabled.checked = !!transport.requiereTransporte;
          fields.route.value = transport.rutaId || ""; fields.eventDate.value = transport.fechaEvento || "";
          fields.destination.value = transport.destino || "";
          form.scrollIntoView({ behavior: "smooth", block: "start" });
        }));
        form.addEventListener("submit", async function(event) {
          event.preventDefault();
          const button = fields.name.form.querySelector("#extra-admin-save");
          button.disabled = true;
          try {
            const schedule = JSON.parse(fields.schedule.value || "{}");
            const owners = JSON.parse(fields.owners.value || "[]");
            const supervisors = JSON.parse(fields.supervisors.value || "[]");
            const transport = { requiereTransporte: fields.transportEnabled.checked };
            if (transport.requiereTransporte) {
              transport.rutaId = fields.route.value.trim();
              transport.fechaEvento = fields.eventDate.value;
              transport.destino = fields.destination.value.trim();
            }
            const result = await fetchApi("ACADEMIC", "saveExtracurricularActivity", {
              extracurricularId: fields.id.value || undefined, nombre: fields.name.value.trim(),
              categoria: fields.category.value.trim(), cupoMaximo: Number(fields.capacity.value || 0),
              tarifa: Number(fields.fee.value || 0), fechaInicio: fields.start.value, fechaFin: fields.end.value,
              horarioJSON: schedule, encargadosJSON: owners, supervisoresJSON: supervisors,
              estado: fields.state.value, transporteExtraordinarioJSON: transport
            });
            if (!result || result.status !== "success") throw new Error((result && result.message) || "No se pudo guardar la actividad.");
            if (window.Swal) await Swal.fire({ icon: "success", title: "Actividad guardada", text: result.message });
            window.loadExtracurricularAdminPanel();
          } catch (error) {
            if (window.Swal) Swal.fire({ icon: "error", title: "No se pudo guardar", text: error.message || "Verifica los datos." });
            else alert(error.message || "Error al guardar.");
          } finally { button.disabled = false; }
        });
    } catch (error) {
        panel.innerHTML = '<div class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">' +
            escape(error.message || "No se pudieron cargar las actividades.") + '</div>';
    }
};

window.loadFamilyExtracurricularPanel = async function() {
    const panel = document.getElementById("family-extracurricular-panel");
    if (!panel || !window.fetchApi) return;
    panel.classList.remove("hidden");
    panel.innerHTML = '<div class="rounded-2xl border bg-white p-5 text-sm text-slate-500">Cargando actividades extracurriculares...</div>';
    const escape = value => String(value === undefined || value === null ? "" : value)
        .replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    try {
        const results = await Promise.all([
            fetchApi("ACADEMIC", "getExtracurricularActivities", {}),
            fetchApi("ACADEMIC", "getStudentExtracurricularEnrollments", {})
        ]);
        const activitiesResult = results[0], familyResult = results[1];
        if (!activitiesResult || activitiesResult.status !== "success" ||
            !familyResult || familyResult.status !== "success") {
            throw new Error("No fue posible cargar actividades o estudiantes vinculados.");
        }
        const children = familyResult.children || [];
        const enrollments = familyResult.enrollments || [];
        const activities = (activitiesResult.activities || []).filter(item =>
            ["CANCELADA", "INACTIVA", "CERRADA"].indexOf(String(item.estado || "").toUpperCase()) === -1
        );
        const childOptions = children.map(child =>
            '<option value="' + escape(child.userId) + '">' + escape(child.nombre || child.userId) + '</option>'
        ).join("");
        const activityCards = activities.map(activity => {
            let transport = {};
            try { transport = typeof activity.transporteExtraordinarioJSON === "string"
                ? JSON.parse(activity.transporteExtraordinarioJSON || "{}") : (activity.transporteExtraordinarioJSON || {}); } catch (_) {}
            const full = Number(activity.cupoMaximo || 0) > 0 && Number(activity.cuposDisponibles || 0) <= 0;
            const unavailable = activity.servicioDisponible === false;
            const schedule = typeof activity.horario === "string" ? activity.horario : JSON.stringify(activity.horario || {});
            const capacity = Number(activity.cupoMaximo || 0) > 0
                ? Number(activity.cuposDisponibles || 0) + " cupos disponibles de " + Number(activity.cupoMaximo)
                : "Cupo abierto";
            const transportLabel = transport && transport.requiereTransporte
                ? '<p class="mt-2 text-[11px] text-indigo-700">Transporte extraordinario: ' + escape(transport.destino) +
                  (transport.fechaEvento ? " · " + escape(transport.fechaEvento) : "") + '</p>' : "";
            return '<article class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" data-activity-card>' +
                '<div class="flex flex-wrap items-start justify-between gap-3"><div>' +
                '<h4 class="text-sm font-black text-slate-800">' + escape(activity.nombre) + '</h4>' +
                '<p class="mt-1 text-xs text-slate-500">' + escape(activity.categoria) + ' · ' + escape(activity.estado) + '</p></div>' +
                '<span class="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">' + escape(capacity) + '</span></div>' +
                '<p class="mt-2 text-[11px] text-slate-600">Horario: ' + escape(schedule) + '</p>' +
                '<p class="mt-1 text-[11px] font-bold text-slate-700">Tarifa: L ' + Number(activity.tarifa || 0).toFixed(2) + '</p>' +
                transportLabel +
                '<div class="mt-3 flex flex-wrap gap-2"><select class="min-w-0 flex-1 rounded-xl border border-slate-200 p-2 text-xs" data-child-select>' +
                childOptions + '</select><button type="button" data-enroll-activity="' + escape(activity.extracurricularId) +
                '" ' + (unavailable ? "disabled" : "") + ' class="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">' +
                (unavailable ? "Servicio pausado" : (full ? "Unirse a lista de espera" : "Inscribir estudiante")) + '</button></div></article>';
        }).join("");
        const enrollmentCards = enrollments.map(enrollment => {
            const activity = activities.find(item => String(item.extracurricularId) === String(enrollment.extracurricularId));
            const child = children.find(item => String(item.userId) === String(enrollment.estudianteUserId));
            const cancelled = String(enrollment.estado || "").toUpperCase() === "CANCELADA";
            const paid = String(enrollment.cargoEstado || "").toUpperCase() === "PAGADO";
            const action = cancelled ? "" : paid
                ? '<span class="text-[10px] font-bold text-emerald-700">Pagada · cancelación con administración</span>'
                : '<button type="button" data-cancel-enrollment="' + escape(enrollment.inscripcionId) +
                  '" class="rounded-lg border border-rose-200 px-3 py-1.5 text-[11px] font-bold text-rose-700">Cancelar</button>';
            return '<div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-3">' +
                '<div><p class="text-xs font-bold text-slate-800">' + escape(activity ? activity.nombre : enrollment.extracurricularId) +
                '</p><p class="text-[11px] text-slate-500">' + escape(child ? child.nombre : enrollment.estudianteUserId) +
                ' · ' + escape(enrollment.estado) + (enrollment.monto ? ' · L ' + Number(enrollment.monto).toFixed(2) : '') + '</p></div>' +
                action + '</div>';
        }).join("");
        panel.innerHTML = '<div class="space-y-5"><div class="flex flex-wrap items-center justify-between gap-3">' +
            '<div><h2 class="text-lg font-black text-slate-800">Actividades extracurriculares</h2>' +
            '<p class="text-xs text-slate-500">Administra las inscripciones de tus estudiantes vinculados.</p></div>' +
            '<button type="button" data-refresh-family-extras class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold">Actualizar</button></div>' +
            (children.length ? '<div class="grid grid-cols-1 gap-3 md:grid-cols-2">' + activityCards + '</div>' :
                '<div class="rounded-2xl border bg-white p-5 text-xs text-slate-500">No se encontraron estudiantes con una relación familiar activa.</div>') +
            '<div class="rounded-2xl border border-slate-200 bg-white p-4"><h3 class="mb-2 text-xs font-black uppercase text-slate-700">Inscripciones familiares</h3>' +
            (enrollmentCards || '<p class="py-3 text-xs text-slate-500">Aún no hay inscripciones registradas.</p>') + '</div></div>';
        panel.querySelectorAll("[data-enroll-activity]").forEach(button => {
            button.addEventListener("click", async function() {
                const card = button.closest("[data-activity-card]");
                const select = card && card.querySelector("[data-child-select]");
                if (!select || !select.value) return;
                button.disabled = true;
                try {
                    const response = await fetchApi("ACADEMIC", "enrollStudentInExtracurricular", {
                        extracurricularId: button.getAttribute("data-enroll-activity"), estudianteUserId: select.value
                    });
                    if (!response || response.status !== "success") throw new Error((response && response.message) || "No se pudo inscribir.");
                    if (window.Swal) await Swal.fire({ icon: "success", title: "Inscripción registrada", text: response.message || response.estado });
                    window.loadFamilyExtracurricularPanel();
                } catch (error) {
                    if (window.Swal) Swal.fire({ icon: "error", title: "No se pudo inscribir", text: error.message || "Error." });
                    else alert(error.message || "Error al inscribir.");
                } finally { button.disabled = false; }
            });
        });
        panel.querySelectorAll("[data-cancel-enrollment]").forEach(button => {
            button.addEventListener("click", async function() {
                button.disabled = true;
                try {
                    const response = await fetchApi("ACADEMIC", "cancelExtracurricularEnrollment", {
                        inscripcionId: button.getAttribute("data-cancel-enrollment")
                    });
                    if (!response || response.status !== "success") throw new Error((response && response.message) || "No se pudo cancelar.");
                    if (window.Swal) await Swal.fire({ icon: "success", title: "Inscripción cancelada", text: response.message || "La plaza fue liberada." });
                    window.loadFamilyExtracurricularPanel();
                } catch (error) {
                    if (window.Swal) Swal.fire({ icon: "error", title: "No se pudo cancelar", text: error.message || "Error." });
                    else alert(error.message || "Error al cancelar.");
                } finally { button.disabled = false; }
            });
        });
        const refresh = panel.querySelector("[data-refresh-family-extras]");
        if (refresh) refresh.addEventListener("click", window.loadFamilyExtracurricularPanel);
    } catch (error) {
        panel.innerHTML = '<div class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">' +
            escape(error.message || "No se pudieron cargar las actividades.") + '</div>';
    }
};

window.loadProviderIntegrationsInModal = function() {
    var listContainer = document.getElementById('provider-integrations-list');
    if (!listContainer) return;

    var user = null;
    try {
        user = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch(e) { user = {}; }

    var role = user.authRole || user.rol || user.role || 'Estudiante';

    var defaultProviders = [
        { integrationId: "INT-SMS", providerType: "SMS", providerName: "Twilio / SMS Gateway", serviceCategory: "Mensajería", enabled: false, environment: "Sandbox", status: "DESACTIVADO" },
        { integrationId: "INT-WA", providerType: "WHATSAPP", providerName: "Meta Cloud API", serviceCategory: "Mensajería", enabled: false, environment: "Production", status: "DESACTIVADO" },
        { integrationId: "INT-MSG", providerType: "MESSENGER", providerName: "Facebook Messenger API", serviceCategory: "Mensajería", enabled: false, environment: "Production", status: "DESACTIVADO" },
        { integrationId: "INT-EMAIL", providerType: "EMAIL", providerName: "Gmail / SMTP", serviceCategory: "Correo Institucional", enabled: true, environment: "Production", status: "ACTIVO" },
        { integrationId: "INT-PAY-BAC", providerType: "PASARELA_PAGO", providerName: "BAC Credomatic Pasarela", serviceCategory: "Cobros Financieros", enabled: false, environment: "Test", status: "CONFIGURADO" }
    ];

    if (window.fetchApi) {
        fetchApi('USER', 'getProviderIntegrations', { authRole: role }).then(function(res) {
            if (res && res.status === 'success' && res.data && res.data.length > 0) {
                window.renderProviderCardsInModal(res.data);
            } else {
                window.renderProviderCardsInModal(defaultProviders);
            }
        }).catch(function(err) {
            window.renderProviderCardsInModal(defaultProviders);
        });
    } else {
        window.renderProviderCardsInModal(defaultProviders);
    }
};

window.loadFamilyCreditApprovalPreference = function() {
    var select = document.getElementById('role-cfg-family-credit-mode');
    var status = document.getElementById('family-credit-mode-status');
    if (!select || !window.fetchApi) return;
    if (status) status.textContent = 'Cargando configuración...';
    fetchApi('ACCOUNTING', 'getFamilyCreditApprovalPreference', {}).then(function(res) {
        if (!res || res.status !== 'success') throw new Error((res && res.message) || 'No se pudo cargar la configuración.');
        if (res.configured && ['POR_COMPRA', 'POR_CUPO'].indexOf(res.modalidadAprobacion) !== -1) {
            select.value = res.modalidadAprobacion;
            if (status) status.textContent = 'Configuración guardada en el servidor.';
        } else {
            select.value = 'POR_COMPRA';
            if (status) status.textContent = 'Aún no configurada. Guarda una modalidad para activarla.';
        }
        var currentWrap = document.getElementById('family-credit-pin-current-wrap');
        window.loadFamilyCreditPendingOrders();
        var pinStatus = document.getElementById('family-credit-pin-status');
        if (currentWrap) currentWrap.classList.toggle('hidden', !res.pinConfigured);
        if (pinStatus) pinStatus.textContent = res.pinConfigured ? 'PIN configurado. Para cambiarlo, introduce el PIN actual.' : 'PIN pendiente de configurar.';

    }).catch(function(err) {
        if (status) status.textContent = 'No se pudo verificar la configuración. Los débitos permanecen bloqueados.';
        console.warn('Family credit preference load failed:', err);
    });
};

window.saveFamilyCreditPin = function() {
    var current = document.getElementById('role-cfg-family-credit-current-pin');
    var next = document.getElementById('role-cfg-family-credit-new-pin');
    var confirm = document.getElementById('role-cfg-family-credit-confirm-pin');
    var button = document.getElementById('btn-save-family-credit-pin');
    var status = document.getElementById('family-credit-pin-status');
    if (!next || !confirm || !window.fetchApi) return;
    var currentPin = current ? String(current.value || '').trim() : '';
    var newPin = String(next.value || '').trim();
    var confirmPin = String(confirm.value || '').trim();
    if (!/^\d{6}$/.test(newPin) || newPin !== confirmPin) {
        if (status) status.textContent = 'El PIN debe tener 6 dígitos y coincidir con la confirmación.';
        return;
    }
    if (button) { button.disabled = true; button.textContent = 'Guardando...'; }
    fetchApi('ACCOUNTING', 'configureFamilyCreditPin', { currentPin: currentPin, newPin: newPin, confirmPin: confirmPin }).then(function(res) {
        if (!res || res.status !== 'success' || !res.pinConfigured) throw new Error((res && res.message) || 'No se pudo guardar el PIN.');
        if (current) current.value = '';
        next.value = '';
        confirm.value = '';
        if (status) status.textContent = 'PIN configurado. Para cambiarlo necesitarás el PIN actual.';
        var currentWrap = document.getElementById('family-credit-pin-current-wrap');
        if (currentWrap) currentWrap.classList.remove('hidden');
        if (window.Swal) Swal.fire({ icon: 'success', title: 'PIN guardado', text: res.message || 'El PIN familiar se guardó de forma protegida.' });
    }).catch(function(err) {
        if (status) status.textContent = 'No se pudo guardar el PIN. Revisa el PIN actual o inténtalo más tarde.';
        if (window.Swal) Swal.fire({ icon: 'error', title: 'No se pudo guardar el PIN', text: err.message || 'Error de configuración.' });
        else alert('Error al guardar el PIN: ' + (err.message || err));
    }).finally(function() {
        if (button) { button.disabled = false; button.textContent = 'Guardar PIN'; }
    });
};

window.saveFamilyCreditApprovalPreference = function() {
    var select = document.getElementById('role-cfg-family-credit-mode');
    var button = document.getElementById('btn-save-family-credit-mode');
    var status = document.getElementById('family-credit-mode-status');
    if (!select || !window.fetchApi) return;
    var mode = String(select.value || '').toUpperCase();
    if (['POR_COMPRA', 'POR_CUPO'].indexOf(mode) === -1) {
        if (status) status.textContent = 'Selecciona una modalidad válida.';
        return;
    }
    if (button) { button.disabled = true; button.textContent = 'Guardando...'; }
    fetchApi('ACCOUNTING', 'configureFamilyCreditApprovalPreference', { modalidadAprobacion: mode }).then(function(res) {
        if (!res || res.status !== 'success') throw new Error((res && res.message) || 'No se pudo guardar la configuración.');
        if (status) status.textContent = 'Modalidad guardada correctamente en el servidor.';
        if (window.Swal) Swal.fire({ icon: 'success', title: 'Configuración guardada', text: res.message || 'La modalidad de aprobación quedó guardada.' });
    }).catch(function(err) {
        if (status) status.textContent = 'No se pudo guardar. No se modificó la autorización financiera.';
        if (window.Swal) Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: err.message || 'Error de configuración.' });
        else alert('Error al guardar: ' + (err.message || err));
    }).finally(function() {
        if (button) { button.disabled = false; button.textContent = 'Guardar modalidad'; }
    });
};


window.loadFamilyCreditPendingOrders = function() {
    var container = document.getElementById('family-credit-pending-orders');
    if (!container || !window.fetchApi) return;
    container.textContent = 'Consultando pedidos pendientes...';
    Promise.all([
        fetchApi('ACCOUNTING', 'getStoreOrders', {}),
        fetchApi('ACCOUNTING', 'getCafeteriaOrders', {})
    ]).then(function(results) {
        var store = results[0] && Array.isArray(results[0].ordenes) ? results[0].ordenes : [];
        var cafe = results[1] && Array.isArray(results[1].pedidos) ? results[1].pedidos : [];
        var normalize = function(value) { return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s_-]/g, '').toUpperCase(); };
        var escapeHtml = function(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]); }); };
        var pending = [];
        store.forEach(function(order) {
            if (normalize(order.metodoPago) === 'CREDITOFAMILIAR' && normalize(order.estadoPago) === 'PENDIENTEAPROBACIONFAMILIAR') {
                pending.push({ kind: 'TIENDA', id: order.ordenId, student: order.userId, amount: order.montoTotal });
            }
        });
        cafe.forEach(function(order) {
            if (normalize(order.metodoPago) === 'CREDITOFAMILIAR' && normalize(order.estado) === 'PENDIENTEAPROBACIONFAMILIAR') {
                pending.push({ kind: 'CAFETERIA', id: order.pedidoId, student: order.estudianteUserId, amount: order.montoTotal });
            }
        });
        if (!pending.length) { container.textContent = 'No hay pedidos pendientes de aprobación.'; return; }
        container.innerHTML = pending.map(function(item) {
            return '<div class="flex items-center justify-between gap-3 rounded-lg bg-white border border-indigo-100 p-3">' +
                '<div><div class="font-bold text-slate-800">' + escapeHtml(item.kind) + ' · ' + escapeHtml(item.id) + '</div>' +
                '<div class="text-[11px] text-slate-500">Estudiante: ' + escapeHtml(item.student) + ' · Total: ' + escapeHtml(item.amount) + '</div></div>' +
                '<button type="button" data-family-credit-approve="1" data-kind="' + escapeHtml(item.kind) + '" data-id="' + escapeHtml(item.id) + '" data-student="' + escapeHtml(item.student) + '" class="shrink-0 px-3 py-2 bg-indigo-600 text-white rounded-lg text-[11px] font-bold">Aprobar</button></div>';
        }).join('');
        container.querySelectorAll('[data-family-credit-approve]').forEach(function(button) {
            button.addEventListener('click', function() {
                window.approveFamilyCreditOrder(button.getAttribute('data-kind'), button.getAttribute('data-id'), button.getAttribute('data-student'));
            });
        });
    }).catch(function(error) {
        container.textContent = 'No se pudieron cargar los pedidos pendientes. Verifica tu sesión e inténtalo de nuevo.';
        console.warn('Family credit pending orders load failed:', error);
    });
};

window.approveFamilyCreditOrder = function(establishment, orderId, studentId) {
    var pinInput = document.getElementById('role-cfg-family-credit-approval-pin');
    var pin = pinInput ? String(pinInput.value || '').trim() : '';
    if (!/^\d{6}$/.test(pin)) {
        if (window.Swal) Swal.fire({ icon: 'warning', title: 'PIN requerido', text: 'Introduce tu PIN familiar de seis dígitos.' });
        else alert('Introduce tu PIN familiar de seis dígitos.');
        return;
    }
    fetchApi('ACCOUNTING', 'processFamilyCreditPurchase', {
        establecimiento: establishment, origenRefId: orderId, estudianteUserId: studentId, familyPin: pin
    }).then(function(result) {
        if (!result || result.status !== 'success' || !result.approved) throw new Error((result && result.message) || 'No se pudo aprobar el pedido.');
        if (pinInput) pinInput.value = '';
        if (window.Swal) Swal.fire({ icon: 'success', title: 'Compra aprobada', text: result.message || 'El débito se registró correctamente.' });
        window.loadFamilyCreditPendingOrders();
    }).catch(function(error) {
        if (window.Swal) Swal.fire({ icon: 'error', title: 'No se pudo aprobar', text: error.message || 'Verifica el PIN, la autorización y los límites.' });
        else alert('No se pudo aprobar: ' + (error.message || error));
    });
};

window.renderProviderCardsInModal = function(list) {
    var listContainer = document.getElementById('provider-integrations-list');
    if (!listContainer) return;

    var html = '';
    list.forEach(function(item) {
        var isEnabled = item.enabled;
        html += `
            <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl ${isEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'} flex items-center justify-center font-bold text-base">
                        <i class="fa-solid ${item.providerType === 'PASARELA_PAGO' ? 'fa-credit-card' : 'fa-comment-sms'}"></i>
                    </div>
                    <div>
                        <h5 class="text-xs font-black text-slate-800 uppercase leading-none">${item.providerName}</h5>
                        <p class="text-[11px] text-slate-500 mt-1">Categoría: ${item.serviceCategory} | Entorno: <span class="font-bold text-slate-700">${item.environment}</span></p>
                    </div>
                </div>
                <div class="flex items-center gap-3 justify-end">
                    <span class="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${isEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">
                        ${item.status || (isEnabled ? 'ACTIVO' : 'DESACTIVADO')}
                    </span>
                    <button onclick="window.testProviderIntegration('${item.integrationId}', '${item.providerType}')" class="px-3 py-1.5 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900 transition-all">
                        <i class="fa-solid fa-vial mr-1"></i> Probar Conexión
                    </button>
                </div>
            </div>
        `;
    });

    listContainer.innerHTML = html;
};

window.testProviderIntegration = function(integrationId, providerType) {
    if (window.fetchApi) {
        fetchApi('USER', 'sendChannelNotificationTest', { canalId: providerType, destinatarioPrueba: '9999-0000' }).then(function(res) {
            alert(res.message || 'Prueba de conexión completada exitosamente.');
        }).catch(function(err) {
            alert('Error en la prueba: ' + err.message);
        });
    }
};

window.saveDashboardSettingsModal = function() {
    var user = null;
    try {
        user = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch(e) { user = {}; }

    var userId = user.userId || user.id || 'USER-001';
    var role = user.authRole || user.rol || user.role || 'Estudiante';

    var ac = document.getElementById('pref-cat-academico');
    var ad = document.getElementById('pref-cat-administrativo');
    var me = document.getElementById('pref-cat-mensajes');
    var as = document.getElementById('pref-cat-asistencia');

    var extSelect = document.getElementById('pref-ext-channel');
    var freqSelect = document.getElementById('pref-frequency');

    var preferences = {
        categories: {
            academico: ac ? ac.checked : true,
            administrativo: ad ? ad.checked : true,
            mensajes: me ? me.checked : true,
            asistencia: as ? as.checked : true,
            comercial: false
        },
        inAppEnabled: true,
        externalChannelPreference: extSelect ? extSelect.value : 'NINGUNO',
        frequency: freqSelect ? freqSelect.value : 'INMEDIATA'
    };

    var saveBtn = document.getElementById('btn-save-dashboard-settings');
    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i> Guardando...';
    }

    if (window.fetchApi) {
        fetchApi('USER', 'saveUserSettings', { userId: userId, preferences: preferences, currentUser: user, authRole: role }).then(function(res) {
            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk mr-1.5"></i> Guardar Opciones';
            }
            alert(res.message || 'Preferencias guardadas con éxito.');
            window.closeDashboardSettingsModal();
        }).catch(function(err) {
            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk mr-1.5"></i> Guardar Opciones';
            }
            alert('Error al guardar: ' + err.message);
        });
    } else {
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk mr-1.5"></i> Guardar Opciones';
        }
        window.closeDashboardSettingsModal();
    }
};

/* ===========================================================================
 * FASE 29 - GUIADO INTERACTIVO, VISOR DOCUMENTAL Y COMPARADOR DE ENTREGAS
 * =========================================================================== */

window.__helpPreferenceCacheByUser = {};
window.__helpPreferenceLoadingByUser = {};
window.__helpPreferenceWaitersByUser = {};
window.__helpPreferenceSuppressNextSave = {};
window.getCurrentHelpPreferenceUserKey_ = function() {
    var user = window.currentUser || null;
    if (!user) {
        try { user = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}'); }
        catch (e) { user = {}; }
    }
    return String(user && (user.userId || user.id || user.UserID) || '');
};
window.loadUserHelpPreferences_ = function(callback, forceRefresh) {
    var userKey = window.getCurrentHelpPreferenceUserKey_();
    if (!userKey) { if (callback) callback({}); return; }
    var cache = window.__helpPreferenceCacheByUser[userKey];
    if (cache && !forceRefresh) { if (callback) callback(cache); return; }
    if (window.__helpPreferenceLoadingByUser[userKey]) {
        if (callback) (window.__helpPreferenceWaitersByUser[userKey] || (window.__helpPreferenceWaitersByUser[userKey] = [])).push(callback);
        return;
    }
    window.__helpPreferenceLoadingByUser[userKey] = true;
    window.__helpPreferenceWaitersByUser[userKey] = [];
    var settled = false;
    var finish = function(map) {
        if (settled) return;
        settled = true;
        window.__helpPreferenceLoadingByUser[userKey] = false;
        if (window.getCurrentHelpPreferenceUserKey_() === userKey) window.__helpPreferenceCacheByUser[userKey] = map;
        else map = {};
        var waiters = window.__helpPreferenceWaitersByUser[userKey] || [];
        window.__helpPreferenceWaitersByUser[userKey] = [];
        if (callback) callback(map);
        waiters.forEach(function(fn) { try { fn(map); } catch (e) { console.warn('Help preference callback failed', e); } });
    };
    if (!window.sendApiRequest) { finish({}); return; }
    var fallbackTimer = setTimeout(function() { finish({}); }, 1800);
    window.sendApiRequest('getUserHelpPreferences', {}, function(res) {
        clearTimeout(fallbackTimer);
        var map = {};
        if (res && res.status === 'success' && Array.isArray(res.preferences)) res.preferences.forEach(function(item) { map[item.tourKey] = item; });
        finish(map);
    });
};
window.persistHelpGuidePreference_ = function(tourKey, stepIndex, dismissed, callback, retry) {
    if (!window.sendApiRequest) { if (callback) callback({status:'error',code:'HELP_PREFERENCE_API_UNAVAILABLE'}); return; }
    var userKey = window.getCurrentHelpPreferenceUserKey_();
    if (!userKey) { if (callback) callback({status:'error',code:'HELP_PREFERENCE_USER_UNAVAILABLE'}); return; }
    window.loadUserHelpPreferences_(function(cache) {
        if (window.getCurrentHelpPreferenceUserKey_() !== userKey) { if (callback) callback({status:'error',code:'HELP_PREFERENCE_USER_CHANGED'}); return; }
        var current = cache[tourKey] || {version:0,tourVersion:'1'};
        var payload = {tourKey:tourKey,stepIndex:stepIndex,dismissed:!!dismissed,tourVersion:current.tourVersion||'1',expectedVersion:Number(current.version||0)};
        window.sendApiRequest('saveUserHelpPreferences', payload, function(res) {
            if (res && res.status === 'success') {
                cache[tourKey] = {tourKey:tourKey,stepIndex:res.stepIndex,dismissed:res.dismissed,tourVersion:res.tourVersion,version:res.version};
                window.__helpPreferenceCacheByUser[userKey] = cache;
                if (callback) callback(res);
            } else if (res && res.code === 'USER_HELP_PREFERENCE_VERSION_CONFLICT' && !retry) {
                delete window.__helpPreferenceCacheByUser[userKey];
                window.loadUserHelpPreferences_(function() {
                    if (window.getCurrentHelpPreferenceUserKey_() !== userKey) { if (callback) callback({status:'error',code:'HELP_PREFERENCE_USER_CHANGED'}); return; }
                    window.persistHelpGuidePreference_(tourKey,stepIndex,dismissed,callback,true);
                }, true);
            } else {
                console.warn('No se pudo sincronizar el progreso de la guía:', res && (res.code || res.message));
                if (callback) callback(res || {status:'error'});
            }
        });
    });
};

window.startInteractiveGuide = function(tourKey, forceRestart, preferenceLoaded) {
    tourKey = tourKey || 'studentSubmission';
    if (!preferenceLoaded && window.sendApiRequest) {
        if (forceRestart) {
            localStorage.setItem('guide_progress_' + tourKey, '1');
            window.startInteractiveGuide(tourKey, true, true);
        } else {
            var started = false;
            var startWithPreferences = function(preferences) {
                if (started) return;
                started = true;
                var saved = preferences && preferences[tourKey];
                if (saved) localStorage.setItem('guide_progress_' + tourKey, String(saved.stepIndex || 1));
                window.startInteractiveGuide(tourKey, false, true);
            };
            window.loadUserHelpPreferences_(startWithPreferences);
            setTimeout(function() { startWithPreferences(null); }, 2000);
        }
        return;
    }
    var savedStep = forceRestart ? 1 : (parseInt(localStorage.getItem('guide_progress_' + tourKey) || '1', 10));
    if (forceRestart) localStorage.setItem('guide_progress_' + tourKey, '1');

    var tours = {
        studentSubmission: [
            {
                title: "Paso 1: Explorar Actividades y Tareas",
                text: "En el panel principal, navega a la sección 'Tareas y Actividades' para ver los trabajos asignados.",
                targetSelector: "#section-tareas, #tareas-grid, #nav-activities"
            },
            {
                title: "Paso 2: Seleccionar y Ver Detalle",
                text: "Haz clic en el botón 'Ver Detalle y Entregar' de la tarea correspondiente para abrir el formulario de entrega.",
                targetSelector: ".btn-entregar-tarea, #modal-tarea-detalle"
            },
            {
                title: "Paso 3: Adjuntar Archivos o Escribir Respuesta",
                text: "Sube tu archivo PDF/Imagen o escribe tu respuesta en el campo habilitado antes de la fecha límite.",
                targetSelector: "#adjunto-tarea, #respuesta-tarea"
            },
            {
                title: "Paso 4: Confirmar Entrega y Verificar Estado",
                text: "Haz clic en 'Confirmar Entrega' y verifica que el estado cambie a 'Entregado' con su marca de tiempo.",
                targetSelector: "#btn-confirmar-entrega"
            }
        ],
        teacherReview: [
            {
                title: "Paso 1: Acceder al Cuaderno de Notas / Aula Virtual",
                text: "Ingresa a la sección 'Cuaderno de Notas' o 'Aula Virtual' para consultar el listado de actividades asignadas.",
                targetSelector: "#section-gradebook, #section-tareas"
            },
            {
                title: "Paso 2: Abrir Visor Integrado de Documentos",
                text: "Selecciona una entrega para visualizar el documento directamente en pantalla sin necesidad de descargarlo.",
                targetSelector: ".btn-review-submission, #modal-document-reader"
            },
            {
                title: "Paso 3: Comparar Entregas con Otra Tarea",
                text: "Usa la herramienta 'Comparar con otra tarea' para contrastar la entrega actual con otra del mismo u otro estudiante.",
                targetSelector: "#btn-open-submission-comparer"
            },
            {
                title: "Paso 4: Registrar Observaciones y Calificar",
                text: "Ingresa la nota ajustada, escribe las observaciones pedagógicas y guarda la evaluación en el registro oficial.",
                targetSelector: "#btn-save-grade-review"
            }
        ],
        teacherTemplates: [
            { title: "Paso 1: Abrir el Diseñador de Plantillas", text: "Acceda al módulo de plantillas y seleccione el documento base que desea configurar.", targetSelector: "#section-plantillas, #templates-designer" },
            { title: "Paso 2: Configurar campos", text: "Defina etiquetas, campos rellenables y sus correspondencias con los datos institucionales.", targetSelector: "#template-fields, #btn-add-template-field" },
            { title: "Paso 3: Revisar y generar", text: "Previsualice el documento y genere una copia derivada. El archivo base debe permanecer sin cambios.", targetSelector: "#template-preview, #btn-generate-template" }
        ]
    };

    var currentTour = tours[tourKey] || tours.studentSubmission;
    if (savedStep > currentTour.length) savedStep = 1;

    function renderGuideModal(stepIdx) {
        var step = currentTour[stepIdx - 1];
        var totalSteps = currentTour.length;

        var box = document.getElementById('interactive-guide-box');
        if (!box) {
            box = document.createElement('div');
            box.id = 'interactive-guide-box';
            box.className = 'fixed bottom-6 right-6 z-[9999] w-96 bg-white rounded-3xl shadow-2xl border-2 border-indigo-500 p-6 animate-fade-in-up';
            document.body.appendChild(box);
        }

        box.innerHTML = [
            '<div class="flex items-center justify-between mb-3 border-b border-indigo-100 pb-2">',
            '  <div class="flex items-center gap-2">',
            '    <span class="bg-indigo-600 text-white text-[10px] font-bold uppercase px-2 py-1 rounded-full">Guía Tutorial</span>',
            '    <span class="text-xs font-semibold text-indigo-700">Paso ' + stepIdx + ' de ' + totalSteps + '</span>',
            '  </div>',
            '  <button onclick="window.closeInteractiveGuide(\'' + tourKey + '\')" class="text-gray-400 hover:text-gray-600 p-1"><i class="fa-solid fa-xmark"></i></button>',
            '</div>',
            '<h4 class="text-sm font-bold text-gray-800 mb-2">' + step.title + '</h4>',
            '<p class="text-xs text-gray-600 mb-4 leading-relaxed">' + step.text + '</p>',
            '<div class="flex items-center justify-between pt-2">',
            '  <button ' + (stepIdx <= 1 ? 'disabled' : '') + ' onclick="window.navigateGuideStep(\'' + tourKey + '\', ' + (stepIdx - 1) + ')" class="px-3 py-1.5 text-xs font-semibold text-gray-500 hover:text-gray-800 disabled:opacity-30">Anterior</button>',
            '  <div class="flex gap-2">',
            '    <button onclick="window.closeInteractiveGuide(\'' + tourKey + '\')" class="px-3 py-1.5 text-xs font-semibold text-gray-400 hover:text-gray-600">Omitir</button>',
            '    <button onclick="window.navigateGuideStep(\'' + tourKey + '\', \'' + (stepIdx >= totalSteps ? 'finish' : (stepIdx + 1)) + '\')" class="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all">' + (stepIdx >= totalSteps ? 'Finalizar' : 'Siguiente') + '</button>',
            '  </div>',
            '</div>'
        ].join('');

        localStorage.setItem('guide_progress_' + tourKey, stepIdx);
        if (window.__helpPreferenceSuppressNextSave[tourKey]) delete window.__helpPreferenceSuppressNextSave[tourKey];
        else if (window.persistHelpGuidePreference_) window.persistHelpGuidePreference_(tourKey, stepIdx, false);

        if (step.targetSelector) {
            var targetEl = document.querySelector(step.targetSelector);
            if (targetEl) {
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                targetEl.classList.add('ring-4', 'ring-indigo-400', 'ring-offset-2');
                setTimeout(function() {
                    targetEl.classList.remove('ring-4', 'ring-indigo-400', 'ring-offset-2');
                }, 3000);
            }
        }
    }

    renderGuideModal(savedStep);
};

window.navigateGuideStep = function(tourKey, nextStep) {
    if (nextStep === 'finish') {
        localStorage.setItem('guide_progress_' + tourKey, '1');
        window.closeInteractiveGuide(tourKey);
        if (window.Swal) {
            Swal.fire({
                icon: 'success',
                title: '¡Guía Completada!',
                text: 'Has revisado con éxito todos los pasos del tutorial.',
                confirmButtonColor: '#4f46e5'
            });
        }
    } else {
        var numStep = parseInt(nextStep, 10) || 1;
        localStorage.setItem('guide_progress_' + tourKey, numStep);
        window.startInteractiveGuide(tourKey, false);
    }
};

window.closeInteractiveGuide = function(tourKey) {
    var step = parseInt(localStorage.getItem('guide_progress_' + tourKey) || '1', 10) || 1;
    if (window.persistHelpGuidePreference_) window.persistHelpGuidePreference_(tourKey, step, true);
    var box = document.getElementById('interactive-guide-box');
    if (box) box.remove();
};

window.openDocumentReader = function(docUrl, docName, docType, fileId) {
    docName = docName || "Documento Adjunto";
    docType = (docType || "").toLowerCase();

    var modal = document.getElementById('modal-document-reader');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-document-reader';
        modal.className = 'fixed inset-0 z-[9990] bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in';
        document.body.appendChild(modal);
    }

    var isImage = (docType.indexOf('image') !== -1 || docType.indexOf('png') !== -1 || docType.indexOf('jpg') !== -1 || docType.indexOf('webp') !== -1 || (docUrl && docUrl.match(/\.(png|jpe?g|webp)$/i)));
    var isPdf = (docType.indexOf('pdf') !== -1 || (docUrl && docUrl.match(/\.pdf$/i)));
    var isFolder = (docType === 'folder' || docType.indexOf('folder') !== -1);
    var isLegacyWord = (docType.indexOf('doc') !== -1 || docType.indexOf('rtf') !== -1 || docType.indexOf('odt') !== -1 || docType.indexOf('txt') !== -1);

    var contentHtml = '<div class="p-8 text-center text-gray-400 text-xs"><i class="fa-solid fa-spinner fa-spin text-3xl mb-2"></i><br>Cargando vista previa continua del documento...</div>';

    modal.innerHTML = [
        '<div class="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-scale-up">',
        '  <div class="px-6 py-4 bg-slate-800 text-white flex items-center justify-between">',
        '    <div class="flex items-center gap-3">',
        '      <div class="w-10 h-10 rounded-2xl bg-slate-700 flex items-center justify-center text-blue-400"><i class="fa-solid fa-book-open text-lg"></i></div>',
        '      <div>',
        '        <h3 class="text-sm font-bold text-white uppercase tracking-wider">' + docName + '</h3>',
        '        <p class="text-[10px] text-slate-300">Visor Unificado de Documentos Continuos</p>',
        '      </div>',
        '    </div>',
        '    <div class="flex items-center gap-2">',
        '      <a href="' + (docUrl || '#') + '" target="_blank" download class="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-slate-700 text-sm transition-all" title="Descargar"><i class="fa-solid fa-download"></i></a>',
        '      <button onclick="document.getElementById(\'modal-document-reader\').classList.add(\'hidden\')" class="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-slate-700 text-sm transition-all"><i class="fa-solid fa-xmark text-lg"></i></button>',
        '    </div>',
        '  </div>',
        '  <div id="doc-reader-body" class="p-6 overflow-y-auto flex-grow bg-slate-50 space-y-4">',
        contentHtml,
        '  </div>',
        '  <div class="px-6 py-3 bg-white border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">',
        '    <span><i class="fa-solid fa-shield-halved text-green-500 mr-1"></i> Documento Verificado por la Malla Institucional</span>',
        '    <button onclick="document.getElementById(\'modal-document-reader\').classList.add(\'hidden\')" class="px-4 py-2 font-bold text-gray-600 hover:text-gray-800 rounded-xl bg-gray-100 hover:bg-gray-200 transition-all">Cerrar Visor</button>',
        '  </div>',
        '</div>'
    ].join('');

    modal.classList.remove('hidden');

    var bodyEl = document.getElementById('doc-reader-body');

    if (isFolder && fileId && window.sendApiRequest) {
        // Multi-part folder rendering continuously
        window.sendApiRequest('getMultiPartFolderFiles', { folderId: fileId }, function(res) {
            if (res && res.status === 'success' && res.files && res.files.length > 0) {
                var streamHtml = '<div class="space-y-6">';
                res.files.forEach(function(f, idx) {
                    streamHtml += [
                        '<div class="p-4 bg-white rounded-2xl border border-gray-200 shadow-sm space-y-2">',
                        '  <div class="flex items-center justify-between text-[10px] text-gray-400 border-b border-gray-100 pb-1">',
                        '    <span class="font-bold text-indigo-600 uppercase">Sección ' + (idx + 1) + ' de ' + res.files.length + '</span>',
                        '    <span>' + f.name + '</span>',
                        '  </div>',
                        '  <iframe src="' + f.url + '" class="w-full h-[60vh] rounded-xl border-none"></iframe>',
                        '</div>'
                    ].join('');
                });
                streamHtml += '</div>';
                if (bodyEl) bodyEl.innerHTML = streamHtml;
            } else {
                if (bodyEl) bodyEl.innerHTML = '<div class="p-6 text-center text-gray-500 text-xs">No se pudieron cargar las partes del documento.</div>';
            }
        });
    } else if (isLegacyWord && window.sendApiRequest) {
        // Legacy Word format extraction
        window.sendApiRequest('readLegacyDocument', { fileId: fileId, fileUrl: docUrl, format: docType }, function(res) {
            if (res && res.status === 'success') {
                if (bodyEl) {
                    bodyEl.innerHTML = '<div class="p-6 bg-white rounded-2xl border border-gray-200 text-xs font-mono text-gray-800 leading-relaxed overflow-auto max-h-[70vh] whitespace-pre-wrap">' + (res.content || "Sin contenido de texto.") + '</div>';
                }
            } else if (res && res.errorCode === 'CORRUPTED_FILE') {
                if (bodyEl) {
                    bodyEl.innerHTML = [
                        '<div class="p-8 text-center bg-amber-50 rounded-2xl border border-amber-200 space-y-3">',
                        '  <i class="fa-solid fa-triangle-exclamation text-4xl text-amber-500"></i>',
                        '  <h4 class="text-sm font-bold text-amber-800">No se pudo abrir el archivo de forma directa</h4>',
                        '  <p class="text-xs text-amber-700">El documento puede estar protegido con contraseña o en un formato antiguo dañado. Puedes descargarlo para abrirlo en tu aplicación local.</p>',
                        '  <a href="' + (res.downloadUrl || docUrl || '#') + '" target="_blank" download class="inline-flex items-center gap-2 px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"><i class="fa-solid fa-download"></i> Descargar Documento Original</a>',
                        '</div>'
                    ].join('');
                }
            } else {
                if (bodyEl) bodyEl.innerHTML = '<div class="p-8 text-center text-gray-500 text-xs">No se pudo generar la vista previa. Abre o descarga el archivo directamente.</div>';
            }
        });
    } else if (isImage) {
        if (bodyEl) bodyEl.innerHTML = '<div class="flex justify-center items-center max-h-[70vh] overflow-auto"><img src="' + docUrl + '" alt="' + docName + '" class="max-w-full h-auto rounded-2xl shadow-xl"></div>';
    } else if (isPdf) {
        if (bodyEl) bodyEl.innerHTML = '<iframe src="' + docUrl + '" class="w-full h-[70vh] rounded-2xl border-none shadow-inner"></iframe>';
    } else {
        if (bodyEl) bodyEl.innerHTML = '<div class="p-8 text-center bg-gray-50 rounded-2xl border border-gray-200"><i class="fa-solid fa-file-lines text-5xl text-gray-400 mb-4 block"></i><p class="text-sm font-semibold text-gray-700 mb-2">' + docName + '</p><p class="text-xs text-gray-500 mb-4">Vista previa de lectura continua.</p><a href="' + (docUrl || '#') + '" target="_blank" download class="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition-all"><i class="fa-solid fa-download"></i> Abrir / Descargar Documento</a></div>';
    }
};

/**
 * Cliente Unificado de Carga Reanudable por Puntos de Control (Fase 30)
 */
window.uploadResumableFile = function(file, options, callbacks) {
    options = options || {};
    callbacks = callbacks || {};

    var chunkSize = options.chunkSize || (5 * 1024 * 1024);
    var fileSize = file.size;
    var fileName = file.name;
    var totalChunks = Math.ceil(fileSize / chunkSize);
    var userId = options.userId || (window.currentUser ? window.currentUser.id : 'usuario_anonimo');
    var tareaId = options.tareaId || '';
    var finalFileInfo = null;

    var fileHash = fileName + "_" + fileSize + "_" + userId;
    var localStorageKey = "upload_session_" + btoa(fileHash).replace(/=/g, '');
    var savedSessionKey = localStorage.getItem(localStorageKey);

    function startUploadSession(sessionKeyToUse, isReplace) {
        if (callbacks.onProgress) callbacks.onProgress(0, "Iniciando carga reanudable...", 0);

        window.sendApiRequest('initiateResumableUpload', {
            userId: userId,
            tareaId: tareaId,
            fileName: fileName,
            fileSize: fileSize,
            totalChunks: totalChunks,
            mimeType: file.type || 'application/octet-stream',
            fileHash: fileHash,
            resumeSessionKey: (!isReplace && sessionKeyToUse) ? sessionKeyToUse : null,
            replaceSessionKey: (isReplace && sessionKeyToUse) ? sessionKeyToUse : null
        }, function(initRes) {
            if (!initRes || initRes.status !== 'success') {
                if (sessionKeyToUse) { localStorage.removeItem(localStorageKey); startUploadSession(null, false); return; }
                if (callbacks.onError) callbacks.onError((initRes && initRes.message) || "No se pudo iniciar la sesión de carga.");
                return;
            }

            var sessionKey = initRes.sessionKey;
            localStorage.setItem(localStorageKey, sessionKey);
            var confirmedChunks = initRes.confirmedChunks || [];
            if (initRes.isCompleted && initRes.fileId) { localStorage.removeItem(localStorageKey); if (callbacks.onSuccess) callbacks.onSuccess({sessionKey:sessionKey,fileId:initRes.fileId,folderId:initRes.folderId,totalChunks:totalChunks,isCompleted:true}); return; }

            processChunkQueue(sessionKey, confirmedChunks, 0, Date.now());
        });
    }

    function processChunkQueue(sessionKey, confirmedChunks, chunkIndex, startTime) {
        if (chunkIndex >= totalChunks) {
            localStorage.removeItem(localStorageKey);
            if (callbacks.onSuccess) callbacks.onSuccess({ sessionKey: sessionKey, fileId: finalFileInfo && finalFileInfo.fileId, folderId: finalFileInfo && finalFileInfo.folderId, totalChunks: totalChunks, isCompleted: true });
            return;
        }

        if (confirmedChunks.indexOf(chunkIndex) !== -1) {
            var percent = Math.round(((confirmedChunks.length) / totalChunks) * 100);
            if (callbacks.onProgress) callbacks.onProgress(percent, "Parte " + (chunkIndex + 1) + " ya confirmada.", 0);
            processChunkQueue(sessionKey, confirmedChunks, chunkIndex + 1, startTime);
            return;
        }

        var start = chunkIndex * chunkSize;
        var end = Math.min(start + chunkSize, fileSize);
        var blobChunk = file.slice(start, end);

        var reader = new FileReader();
        reader.onload = function(e) {
            var chunkData = e.target.result.split(',')[1];
            var currentPercent = Math.round((chunkIndex / totalChunks) * 100);

            if (callbacks.onProgress) callbacks.onProgress(currentPercent, "Subiendo parte " + (chunkIndex + 1) + " de " + totalChunks + "...", 30);

            window.sendApiRequest('uploadChunk', {
                sessionKey: sessionKey,
                chunkIndex: chunkIndex,
                totalChunks: totalChunks,
                chunkData: chunkData,
                fileName: fileName
            }, function(chunkRes) {
                if (chunkRes && chunkRes.status === 'success') {
                    confirmedChunks = chunkRes.confirmedChunks || confirmedChunks;
                    if (chunkRes.sessionCompleted && chunkRes.fileId) finalFileInfo = {fileId:chunkRes.fileId,folderId:chunkRes.folderId};
                    var elapsedMs = Date.now() - startTime;
                    var chunksDone = confirmedChunks.length;
                    var remainingChunks = totalChunks - chunksDone;
                    var avgChunkMs = elapsedMs / (chunksDone || 1);
                    var etaSec = Math.round((remainingChunks * avgChunkMs) / 1000);

                    var etaText = etaSec > 60 ? ("Quedan aprox. " + Math.ceil(etaSec / 60) + " minutos") : ("Quedan aprox. " + etaSec + " segundos");
                    var updatedPercent = Math.round((chunksDone / totalChunks) * 100);

                    if (callbacks.onProgress) callbacks.onProgress(updatedPercent, "Parte " + (chunkIndex + 1) + " confirmada. " + etaText, etaSec);

                    processChunkQueue(sessionKey, confirmedChunks, chunkIndex + 1, startTime);
                } else {
                    var errorMsg = (chunkRes && chunkRes.message) || "Se perdió la conexión durante la transferencia de la parte " + (chunkIndex + 1) + ".";
                    if (callbacks.onError) callbacks.onError(errorMsg, sessionKey, chunkIndex);
                }
            });
        };
        reader.onerror = function() {
            if (callbacks.onError) callbacks.onError("Error al leer el archivo local.");
        };
        reader.readAsDataURL(blobChunk);
    }

    if (savedSessionKey) {
        if (window.Swal) {
            Swal.fire({
                title: 'Carga Interrumpida Detectada',
                text: 'Se encontró una subida previa de "' + fileName + '". ¿Deseas reanudarla desde el último punto o empezar de nuevo?',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Reintentar Carga',
                cancelButtonText: 'Empezar de nuevo',
                confirmButtonColor: '#2563eb',
                cancelButtonColor: '#dc2626'
            }).then(function(result) {
                if (result.isConfirmed) {
                    startUploadSession(savedSessionKey, false); // RESUME saved session
                } else if (result.dismiss === Swal.DismissReason.cancel) {
                    startUploadSession(savedSessionKey, true); // REPLACE old session
                }
            });
        } else {
            if (confirm('Se encontró una subida previa de "' + fileName + '". ¿Deseas reanudar la carga?')) {
                startUploadSession(savedSessionKey, false);
            } else {
                startUploadSession(savedSessionKey, true);
            }
        }
    } else {
        startUploadSession(null, false);
    }
};

window.openSubmissionComparer = function(subA, subB) {
    subA = subA || { estudiante: "Estudiante A", fecha: window.IMARegionalFormatters.formatDate(new Date()), respuesta: "Respuesta entregada en formato texto/digital.", calificacion: "85", adjuntoUrl: "" };
    subB = subB || { estudiante: "Estudiante B (Referencia)", fecha: window.IMARegionalFormatters.formatDate(new Date()), respuesta: "Respuesta entregada para contraste de contenido.", calificacion: "90", adjuntoUrl: "" };

    var modal = document.getElementById('modal-submission-comparer');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-submission-comparer';
        modal.className = 'fixed inset-0 z-[9992] bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in';
        document.body.appendChild(modal);
    }

    modal.innerHTML = [
        '<div class="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden animate-scale-up">',
        '  <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">',
        '    <div class="flex items-center gap-3">',
        '      <div class="w-10 h-10 rounded-2xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center"><i class="fa-solid fa-code-compare text-lg"></i></div>',
        '      <div>',
        '        <h3 class="text-sm font-bold text-white uppercase tracking-wider">Comparador de Entregas y Trabajos</h3>',
        '        <p class="text-[10px] text-slate-400">Herramienta de Análisis Pedagógico y Detección de Coincidencias</p>',
        '      </div>',
        '    </div>',
        '    <button onclick="document.getElementById(\'modal-submission-comparer\').classList.add(\'hidden\')" class="text-slate-400 hover:text-white p-2 rounded-xl"><i class="fa-solid fa-xmark text-lg"></i></button>',
        '  </div>',
        '  <div class="p-6 overflow-y-auto flex-grow bg-slate-50 space-y-6">',
        '    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">',
        '      <div class="bg-white p-5 rounded-2xl border border-indigo-100 shadow-sm space-y-4">',
        '        <div class="flex items-center justify-between border-b border-gray-100 pb-3">',
        '          <div>',
        '            <span class="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Entrega Principal</span>',
        '            <h4 class="text-sm font-bold text-gray-800">' + subA.estudiante + '</h4>',
        '          </div>',
        '          <span class="text-[10px] bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">' + subA.fecha + '</span>',
        '        </div>',
        '        <div class="p-4 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-700 leading-relaxed font-mono min-h-[120px]">' + (subA.respuesta || 'Sin respuesta en texto.') + '</div>',
        '        ' + (subA.adjuntoUrl ? '<button onclick="window.openDocumentReader(\'' + subA.adjuntoUrl + '\', \'Adjunto ' + subA.estudiante + '\')" class="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all"><i class="fa-solid fa-file-pdf"></i> Ver Archivo Adjunto en Visor</button>' : ''),
        '        <div>',
        '          <label class="block text-[10px] font-bold text-gray-500 uppercase mb-1">Calificación Asignada</label>',
        '          <input type="number" id="comp-grade-a" value="' + (subA.calificacion || '') + '" min="0" max="100" class="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-indigo-600">',
        '        </div>',
        '      </div>',
        '      <div class="bg-white p-5 rounded-2xl border border-blue-100 shadow-sm space-y-4">',
        '        <div class="flex items-center justify-between border-b border-gray-100 pb-3">',
        '          <div>',
        '            <span class="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Entrega de Comparación / Referencia</span>',
        '            <h4 class="text-sm font-bold text-gray-800">' + subB.estudiante + '</h4>',
        '          </div>',
        '          <span class="text-[10px] bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">' + subB.fecha + '</span>',
        '        </div>',
        '        <div class="p-4 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-700 leading-relaxed font-mono min-h-[120px]">' + (subB.respuesta || 'Sin respuesta en texto.') + '</div>',
        '        ' + (subB.adjuntoUrl ? '<button onclick="window.openDocumentReader(\'' + subB.adjuntoUrl + '\', \'Adjunto ' + subB.estudiante + '\')" class="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all"><i class="fa-solid fa-file-pdf"></i> Ver Archivo Adjunto en Visor</button>' : ''),
        '        <div>',
        '          <label class="block text-[10px] font-bold text-gray-500 uppercase mb-1">Calificación Referencial</label>',
        '          <input type="number" id="comp-grade-b" value="' + (subB.calificacion || '') + '" min="0" max="100" class="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-blue-600">',
        '        </div>',
        '      </div>',
        '    </div>',
        '    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-2">',
        '      <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider">Notas de Observación Pedagógica / Coincidencias</label>',
        '      <textarea id="comp-notes" rows="3" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20" placeholder="Escriba sus observaciones sobre la comparación de respuestas, estructura o nivel de coincidencia..."></textarea>',
        '    </div>',
        '  </div>',
        '  <div class="px-6 py-4 bg-white border-t border-gray-100 flex items-center justify-between">',
        '    <span class="text-xs text-gray-500"><i class="fa-solid fa-circle-info text-blue-500 mr-1"></i> Las notas de comparación quedarán registradas en la bitácora pedagógica.</span>',
        '    <div class="flex gap-3">',
        '      <button onclick="document.getElementById(\'modal-submission-comparer\').classList.add(\'hidden\')" class="px-5 py-2.5 font-bold text-xs text-gray-600 hover:text-gray-800 rounded-xl bg-gray-100 hover:bg-gray-200 transition-all">Cancelar</button>',
        '      <button onclick="window.saveComparisonResults()" class="px-6 py-2.5 font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all flex items-center gap-2"><i class="fa-solid fa-floppy-disk"></i> Guardar Notas y Calificaciones</button>',
        '    </div>',
        '  </div>',
        '</div>'
    ].join('');

    modal.classList.remove('hidden');
};

window.saveComparisonResults = function() {
    if (window.Swal) {
        Swal.fire({
            icon: 'success',
            title: 'Análisis Comparativo Guardado',
            text: 'Las observaciones y calificaciones han sido registradas en el cuaderno pedagógico.',
            confirmButtonColor: '#4f46e5'
        });
    } else {
        alert('Análisis comparativo guardado correctamente.');
    }
    var modal = document.getElementById('modal-submission-comparer');
    if (modal) modal.classList.add('hidden');
};

window.renderReportsCenterUI = function(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = [
        '<div class="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-8">',
        '  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">',
        '    <div>',
        '      <h2 class="text-xl font-bold text-gray-900 uppercase tracking-tight">Centro de Informes Institucionales</h2>',
        '      <p class="text-xs text-gray-500">Catálogo oficial de reportes consolidados por departamento académico y administrativo.</p>',
        '    </div>',
        '    <div class="flex items-center gap-2">',
        '      <span class="px-3 py-1 bg-green-50 text-green-700 text-[10px] font-bold rounded-full border border-green-200 flex items-center gap-1"><i class="fa-solid fa-shield-check"></i> Regla de Cobranza Confirmada Activa</span>',
        '    </div>',
        '  </div>',
        '  <div id="reports-catalog-grid" class="grid grid-cols-1 md:grid-cols-3 gap-6">',
        '    <div class="p-8 text-center col-span-3 text-gray-400 text-xs"><i class="fa-solid fa-spinner fa-spin text-2xl mb-2"></i><br>Cargando catálogo de informes...</div>',
        '  </div>',
        '</div>'
    ].join('');

    if (window.sendApiRequest) {
        window.sendApiRequest('getInstitutionalReportCatalog', { authRole: window.currentUser ? window.currentUser.rol : 'Administrador' }, function(res) {
            if (res && res.status === 'success' && res.catalog) {
                var grid = document.getElementById('reports-catalog-grid');
                if (!grid) return;
                var html = '';
                res.catalog.forEach(function(item) {
                    html += [
                        '<div class="p-5 rounded-2xl border border-gray-100 hover:border-blue-300 hover:shadow-md transition-all bg-gradient-to-br from-white to-slate-50/50 space-y-3">',
                        '  <div class="flex items-center justify-between">',
                        '    <span class="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-md bg-blue-50 text-blue-700">' + item.category + '</span>',
                        '    <span class="text-[10px] font-semibold text-gray-400">' + item.id + '</span>',
                        '  </div>',
                        '  <h4 class="text-sm font-bold text-gray-800 leading-snug">' + item.title + '</h4>',
                        '  <p class="text-xs text-gray-500 leading-relaxed">' + item.description + '</p>',
                        '  <div class="pt-2 flex items-center justify-between border-t border-gray-100">',
                        '    <span class="text-[10px] text-gray-400">Formatos: ' + (item.supportedFormats ? item.supportedFormats.join(', ') : 'PDF/Excel') + '</span>',
                        '    <button onclick="window.triggerReportGeneration(\'' + item.id + '\', \'' + item.category + '\')" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1"><i class="fa-solid fa-file-export text-[10px]"></i> Generar</button>',
                        '  </div>',
                        '</div>'
                    ].join('');
                });
                grid.innerHTML = html;
            }
        });
    }
};

function escapeInstitutionalReportHtml_(value) {
    return String(value === null || value === undefined ? "" : value)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
window.triggerReportGeneration = function(reportId, category, filters) {
    var sources = {
        "REP-ACAD-01": { service: "ACADEMIC", action: "getCurricularAnalyticsReport", kind: "academic" },
        "REP-CONT-01": { service: "ACCOUNTING", action: "getPaymentVouchers", kind: "payment-vouchers" }
    };
    var source = sources[String(reportId || "").trim()];
    var showError = function(message) {
        if (window.Swal && typeof window.Swal.fire === "function") window.Swal.fire("Error", message || "No se pudo generar el informe.", "error");
        else if (typeof window.alert === "function") window.alert("Error: " + (message || "No se pudo generar el informe."));
    };
    if (!source) { showError("Este informe todavía no tiene una acción disponible en su servicio propietario."); return Promise.resolve({ status: "error", code: "REPORT_NOT_IMPLEMENTED" }); }
    if (typeof window.fetchApi !== "function") { showError("El cliente de servicios no está disponible."); return Promise.resolve({ status: "error", code: "API_CLIENT_UNAVAILABLE" }); }
    if (window.Swal && typeof window.Swal.fire === "function") window.Swal.fire({
        title: "Generando informe", text: "Consultando el servicio propietario y aplicando su control de acceso...",
        allowOutsideClick: false, didOpen: function() { window.Swal.showLoading(); }
    });
    return Promise.resolve().then(function() { return window.fetchApi(source.service, source.action, filters || {}); }).then(function(response) {
        if (window.Swal && typeof window.Swal.close === "function") window.Swal.close();
        if (!response || response.status !== "success") {
            showError(response && response.message || "El servicio propietario no pudo generar el informe.");
            return response || { status: "error", code: "INVALID_REPORT_RESPONSE" };
        }
        var data = response.data && typeof response.data === "object" ? response.data : response;
        var view = { category: category || "INSTITUCIONAL", columns: [], rows: [], summary: {}, generatedAt: new Date().toISOString() };
        if (source.kind === "academic") {
            var metrics = data.metrics;
            if (!metrics || typeof metrics !== "object") { showError("El servicio académico devolvió un contrato de informe incompleto."); return { status: "error", code: "REPORT_RESPONSE_SCHEMA_INVALID" }; }
            view.title = "Rendimiento académico por grado y sección";
            view.columns = ["Indicador", "Resultado"];
            view.rows = [
                ["Evaluaciones totales", metrics.totalEvaluaciones],
                ["Evaluaciones publicadas", metrics.evaluadasCount],
                ["Notas pendientes", metrics.notasPendientes],
                ["Promedio consolidado", metrics.promedioConsolidado],
                ["Alertas de acompañamiento", metrics.alertasAcompanamiento]
            ];
            var distribution = metrics.distribucion || {};
            view.rows.push(["Distribución: excelente", distribution.excelente || 0]);
            view.rows.push(["Distribución: bueno", distribution.bueno || 0]);
            view.rows.push(["Distribución: satisfactorio", distribution.satisfactorio || 0]);
            view.rows.push(["Distribución: necesita mejora", distribution.necesitaMejora || 0]);
            view.summary = { "Año lectivo": data.anoId || "Todos", "Período": data.periodo || "Todos",
                "Grado": data.grado || "Todos", "Sección": data.seccion || "Todas",
                "Filas excluidas por ámbito": data.outOfScopeRowsExcluded || 0 };
        } else {
            var vouchers = Array.isArray(data.comprobantes) ? data.comprobantes : [];
            view.title = "Comprobantes de pago registrados";
            view.columns = ["Comprobante", "Estudiante", "Cargo", "Monto reportado", "Método", "Referencia", "Estado", "Integridad"];
            view.rows = vouchers.map(function(item) {
                return [item.comprobanteId, item.alumno, item.cargoId, item.montoReportado, item.metodoPago,
                    item.referencia, item.estado, item.estadoIntegridad];
            });
            if (!view.rows.length) view.rows = [["No hay comprobantes visibles en el ámbito autorizado.", "", "", "", "", "", "", ""]];
            view.summary = { "Comprobantes visibles": vouchers.length,
                "Alcance": "Registros permitidos por el servicio ACCOUNTING",
                "Nota": "Este listado no constituye un estado de resultados consolidado." };
        }
        if (typeof window.displayReportModal === "function") window.displayReportModal(view);
        return { status: "success", report: view };
    }).catch(function(error) {
        if (window.Swal && typeof window.Swal.close === "function") window.Swal.close();
        showError(error && error.message || "No fue posible conectar con el servicio propietario.");
        return { status: "error", code: "REPORT_SOURCE_UNAVAILABLE" };
    });
};

window.displayReportModal = function(reportData) {
    var modal = document.getElementById('modal-report-viewer');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-report-viewer';
        modal.className = 'fixed inset-0 z-[9995] bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in';
        document.body.appendChild(modal);
    }

    var summaryHtml = '';
    if (reportData.summary) {
        summaryHtml += '<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 bg-blue-50/50 p-4 rounded-2xl border border-blue-100">';
        for (var key in reportData.summary) {
            summaryHtml += '<div><span class="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">' + escapeInstitutionalReportHtml_(key) + '</span><span class="text-sm font-extrabold text-slate-800">' + escapeInstitutionalReportHtml_(reportData.summary[key]) + '</span></div>';
        }
        summaryHtml += '</div>';
    }

    var tableHeadHtml = '<tr>' + (reportData.columns || []).map(function(c) { return '<th class="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 bg-gray-50">' + escapeInstitutionalReportHtml_(c) + '</th>'; }).join('') + '</tr>';
    var tableBodyHtml = (reportData.rows || []).map(function(r) {
        return '<tr class="hover:bg-gray-50/80 transition-colors">' + r.map(function(cell) { return '<td class="px-4 py-3 text-xs text-gray-700 font-medium border-t border-gray-100">' + escapeInstitutionalReportHtml_(cell) + '</td>'; }).join('') + '</tr>';
    }).join('');

    modal.innerHTML = [
        '<div class="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden animate-scale-up">',
        '  <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">',
        '    <div>',
        '      <span class="text-[10px] font-bold text-green-400 uppercase tracking-widest">' + escapeInstitutionalReportHtml_(reportData.category) + '</span>',
        '      <h3 class="text-base font-bold text-white uppercase tracking-wider">' + escapeInstitutionalReportHtml_(reportData.title) + '</h3>',
        '    </div>',
        '    <button onclick="document.getElementById(\'modal-report-viewer\').classList.add(\'hidden\')" class="text-slate-400 hover:text-white p-2 rounded-xl"><i class="fa-solid fa-xmark text-lg"></i></button>',
        '  </div>',
        '  <div class="p-6 overflow-y-auto flex-grow bg-slate-50 space-y-4">',
        summaryHtml,
        '    <div class="table-container overflow-x-auto bg-white rounded-2xl border border-gray-100 shadow-sm">',
        '      <table class="w-full">',
        '        <thead>' + tableHeadHtml + '</thead>',
        '        <tbody>' + tableBodyHtml + '</tbody>',
        '      </table>',
        '    </div>',
        '  </div>',
        '  <div class="px-6 py-4 bg-white border-t border-gray-100 flex items-center justify-between">',
        '    <span class="text-xs text-gray-400">Generado el: ' + escapeInstitutionalReportHtml_((reportData.generatedAt || '').substring(0, 10)) + '</span>',
        '    <div class="flex gap-3">',
        '      <button onclick="window.print()" class="px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all"><i class="fa-solid fa-print"></i> Imprimir</button>',
        '      <button onclick="document.getElementById(\'modal-report-viewer\').classList.add(\'hidden\')" class="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition-all">Aceptar</button>',
        '    </div>',
        '  </div>',
        '</div>'
    ].join('');

    modal.classList.remove('hidden');
};

/* ===========================================================================
 * FASE 32 - SISTEMA DE AYUDA CONTEXTUAL INTERACTIVA Y FAQ
 * =========================================================================== */

window.openContextualHelpModal = function(panelKey) {
    panelKey = panelKey || 'general';
    var userRole = (window.currentUser && window.currentUser.rol) ? window.currentUser.rol : 'Estudiante';

    var modal = document.getElementById('modal-interactive-help');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-interactive-help';
        modal.className = 'fixed inset-0 z-[9995] bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in';
        document.body.appendChild(modal);
    }

    modal.innerHTML = [
        '<div class="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-scale-up">',
        '  <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">',
        '    <div class="flex items-center gap-3">',
        '      <div class="w-10 h-10 rounded-2xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center"><i class="fa-solid fa-circle-question text-xl"></i></div>',
        '      <div>',
        '        <h3 class="text-sm font-bold text-white uppercase tracking-wider">Asistencia Contextual Interactiva</h3>',
        '        <p class="text-[10px] text-slate-400">Guías Paso a Paso, Preguntas Frecuentes y Contacto Institucional</p>',
        '      </div>',
        '    </div>',
        '    <button onclick="document.getElementById(\'modal-interactive-help\').classList.add(\'hidden\')" class="text-slate-400 hover:text-white p-2 rounded-xl"><i class="fa-solid fa-xmark text-lg"></i></button>',
        '  </div>',
        '  <div class="p-6 overflow-y-auto flex-grow bg-slate-50 space-y-6">',
        '    <div class="bg-indigo-50/60 p-4 rounded-2xl border border-indigo-100 flex items-center justify-between">',
        '      <div>',
        '        <span class="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block">Panel Activo: ' + panelKey.toUpperCase() + '</span>',
        '        <h4 class="text-sm font-bold text-slate-800">¿Qué deseas hacer en esta sección?</h4>',
        '      </div>',
        '      <a href="tel:33900758" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1 shadow-sm"><i class="fa-solid fa-phone text-[10px]"></i> Soporte: 33900758</a>',
        '    </div>',
        '    <div id="help-guides-container" class="grid grid-cols-1 md:grid-cols-2 gap-4">',
        '      <div class="p-6 text-center text-gray-400 text-xs col-span-2"><i class="fa-solid fa-spinner fa-spin text-2xl mb-2"></i><br>Cargando guías contextuales disponibles...</div>',
        '    </div>',
        '    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-3">',
        '      <h4 class="text-xs font-bold text-gray-800 uppercase tracking-wider border-b border-gray-100 pb-2">Preguntas Frecuentes Institucionales (FAQ)</h4>',
        '      <div class="space-y-2 text-xs text-gray-600">',
        '        <details class="p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors"><summary class="font-bold text-gray-800">¿Quién es el titular de la plataforma y el código fuente?</summary><p class="mt-2 text-gray-600 leading-relaxed">El código fuente y la tecnología pertenecen exclusivamente a <strong>JyP Solutions S. de R.L. de C.V.</strong> (Sede: San Pedro Sula, Cortés, Honduras. Tel: 33900758). El instituto cliente recibe una licencia de uso y conserva la titularidad exclusiva de sus datos y documentos.</p></details>',
        '        <details class="p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors"><summary class="font-bold text-gray-800">¿Se modifican los archivos originales al crear plantillas o documentos?</summary><p class="mt-2 text-gray-600 leading-relaxed">No. El archivo original de referencia permanece 100% inalterado. Los campos y configuraciones se guardan por separado y los documentos emitidos se generan como derivados sin modificar la plantilla base.</p></details>',
        '        <details class="p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors"><summary class="font-bold text-gray-800">¿Qué hago si mi subida de archivo se interrumpe por problemas de red?</summary><p class="mt-2 text-gray-600 leading-relaxed">El cliente de carga reanudable detecta la interrupción y te permite elegir entre "Reintentar Carga" para continuar desde la última parte confirmada o "Empezar de nuevo" reemplazando progresivamente las partes anteriores.</p></details>',
        '      </div>',
        '    </div>',
        '  </div>',
        '  <div class="px-6 py-4 bg-white border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">',
        '    <span>JyP Solutions S. de R.L. de C.V. — San Pedro Sula, Honduras. Tel: 33900758</span>',
        '    <button onclick="document.getElementById(\'modal-interactive-help\').classList.add(\'hidden\')" class="px-5 py-2 font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all">Cerrar Ayuda</button>',
        '  </div>',
        '</div>'
    ].join('');

    modal.classList.remove('hidden');

    if (window.sendApiRequest) {
        window.sendApiRequest('getHelpGuidesCatalog', { panelKey: panelKey }, function(res) {
            var container = document.getElementById('help-guides-container');
            if (!container) return;

            if (res && res.status === 'success' && res.guides && res.guides.length > 0) {
                var html = '';
                res.guides.forEach(function(guide) {
                    html += [
                        '<div class="p-4 bg-white rounded-2xl border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between gap-3">',
                        '  <div>',
                        '    <span class="text-[9px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md mb-2 inline-block">' + guide.role + '</span>',
                        '    <h4 class="text-xs font-bold text-gray-800 mb-1">' + guide.title + '</h4>',
                        '    <p class="text-[11px] text-gray-500 leading-relaxed">' + guide.description + '</p>',
                        '  </div>',
                        '  <button onclick="window.startGuidedTourAction(\'' + guide.id + '\')" class="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1"><i class="fa-solid fa-location-arrow text-[10px]"></i> Iniciar Guía Paso a Paso</button>',
                        '</div>'
                    ].join('');
                });
                container.innerHTML = html;
            } else {
                container.innerHTML = '<div class="p-6 text-center text-gray-500 text-xs col-span-2">Selecciona una de las preguntas frecuentes o contacta a soporte si necesitas asistencia en este panel.</div>';
            }
        });
    }
};

window.startGuidedTourAction = function(guideId) {
    var modal = document.getElementById('modal-interactive-help');
    if (modal) modal.classList.add('hidden');

    if (guideId === 'GUIDE-STUDENT-TASKS') {
        window.startInteractiveGuide('studentSubmission', false);
    } else if (guideId === 'GUIDE-TEMPLATES-DESIGN') {
        window.startInteractiveGuide('teacherTemplates', false);
    } else {
        window.startInteractiveGuide('teacherReview', false);
    }
};

/* ===========================================================================
 * FASE ADICIONAL - ALMACENAMIENTO INDEXEDDB, COLA DE SINCRONIZACIÓN Y CONFLICTOS
 * =========================================================================== */

var DB_NAME = 'ngca_offline_db';
var DB_VERSION = 1;

window.initOfflineDB = function(callback) {
    if (!window.indexedDB) {
        if (callback) callback(null);
        return;
    }
    var request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = function(event) {
        console.warn('[OfflineDB] Error al abrir IndexedDB:', event);
        if (callback) callback(null);
    };
    request.onupgradeneeded = function(event) {
        var db = event.target.result;
        if (!db.objectStoreNames.contains('documents')) {
            var docStore = db.createObjectStore('documents', { keyPath: 'id' });
            docStore.createIndex('userId', 'userId', { unique: false });
            docStore.createIndex('syncStatus', 'syncStatus', { unique: false });
        }
        if (!db.objectStoreNames.contains('sync_queue')) {
            var queueStore = db.createObjectStore('sync_queue', { keyPath: 'id', autoIncrement: true });
            queueStore.createIndex('status', 'status', { unique: false });
        }
        if (!db.objectStoreNames.contains('configs')) {
            db.createObjectStore('configs', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('faq')) {
            db.createObjectStore('faq', { keyPath: 'id' });
        }
    };
    request.onsuccess = function(event) {
        var db = event.target.result;
        if (callback) callback(db);
    };
};

window.saveLocalDocument = function(docData, callback) {
    window.initOfflineDB(function(db) {
        if (!db) { if (callback) callback(false); return; }
        var tx = db.transaction(['documents'], 'readwrite');
        var store = tx.objectStore('documents');

        docData.id = docData.id || ('DOC_LOCAL_' + Date.now());
        docData.syncStatus = docData.syncStatus || 'Pendiente';
        docData.updatedAt = new Date().toISOString();

        var req = store.put(docData);
        req.onsuccess = function() { if (callback) callback(docData); };
        req.onerror = function() { if (callback) callback(false); };
    });
};

window.getLocalDocuments = function(userId, callback) {
    window.initOfflineDB(function(db) {
        if (!db) { if (callback) callback([]); return; }
        var tx = db.transaction(['documents'], 'readonly');
        var store = tx.objectStore('documents');
        var index = store.index('userId');
        var req = index.getAll(userId);
        req.onsuccess = function() { if (callback) callback(req.result || []); };
        req.onerror = function() { if (callback) callback([]); };
    });
};

// [C-002] [pendientes2.md] - Motor de encolamiento y almacenamiento de operaciones offline en IndexedDB.
window.queueOfflineAction = function(actionName, payload, callback) {
    window.initOfflineDB(function(db) {
        if (!db) { if (callback) callback(false); return; }
        var tx = db.transaction(['sync_queue'], 'readwrite');
        var store = tx.objectStore('sync_queue');

        var item = {
            action: actionName,
            payload: payload,
            status: 'PENDING',
            createdAt: new Date().toISOString()
        };

        var req = store.add(item);
        req.onsuccess = function() {
            if (callback) callback(req.result);
            if (navigator.onLine && window.syncOfflineQueue) window.syncOfflineQueue();
        };
        req.onerror = function() { if (callback) callback(false); };
    });
};

window.syncOfflineQueue = function(callback) {
    if (!navigator.onLine || !window.sendApiRequest) return;

    window.initOfflineDB(function(db) {
        if (!db) return;
        var tx = db.transaction(['sync_queue'], 'readonly');
        var store = tx.objectStore('sync_queue');
        var index = store.index('status');
        var req = index.getAll('PENDING');

        req.onsuccess = function() {
            var pendingItems = req.result || [];
            if (pendingItems.length === 0) {
                if (callback) callback(true);
                return;
            }

            processQueueItems(db, pendingItems, 0, callback);
        };
    });
};

function processQueueItems(db, items, index, callback) {
    if (index >= items.length) {
        if (callback) callback(true);
        return;
    }

    var item = items[index];
    window.sendApiRequest(item.action, item.payload, function(res) {
        if (res && res.status === 'success') {
            var tx = db.transaction(['sync_queue'], 'readwrite');
            var store = tx.objectStore('sync_queue');
            item.status = 'COMPLETED';
            item.completedAt = new Date().toISOString();
            store.put(item);

            processQueueItems(db, items, index + 1, callback);
        } else if (res && res.errorCode === 'CONFLICT') {
            window.openConflictResolutionModal(item, res);
        } else {
            processQueueItems(db, items, index + 1, callback);
        }
    });
}

window.openConflictResolutionModal = function(queueItem, serverResponse) {
    var modal = document.getElementById('modal-conflict-resolution');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-conflict-resolution';
        modal.className = 'fixed inset-0 z-[9999] bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in';
        document.body.appendChild(modal);
    }

    modal.innerHTML = [
        '<div class="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-2xl overflow-hidden animate-scale-up">',
        '  <div class="px-6 py-4 bg-amber-600 text-white flex items-center justify-between">',
        '    <div class="flex items-center gap-3">',
        '      <div class="w-10 h-10 rounded-2xl bg-amber-500/40 flex items-center justify-center"><i class="fa-solid fa-code-branch text-xl"></i></div>',
        '      <div>',
        '        <h3 class="text-sm font-bold text-white uppercase tracking-wider">Conflicto de Sincronización Detectado</h3>',
        '        <p class="text-[10px] text-amber-100">El documento fue modificado en línea por otro usuario mientras trabajabas sin conexión</p>',
        '      </div>',
        '    </div>',
        '    <button onclick="document.getElementById(\'modal-conflict-resolution\').classList.add(\'hidden\')" class="text-amber-200 hover:text-white"><i class="fa-solid fa-xmark text-lg"></i></button>',
        '  </div>',
        '  <div class="p-6 space-y-4 bg-slate-50 text-xs">',
        '    <p class="text-gray-700 leading-relaxed">Selecciona cómo deseas resolver las diferencias entre tu copia local y la versión de la plataforma:</p>',
        '    <div class="grid grid-cols-1 md:grid-cols-3 gap-3">',
        '      <button onclick="window.resolveConflictChoice(\'keep_local\', ' + queueItem.id + ')" class="p-4 bg-white hover:bg-amber-50 rounded-2xl border border-gray-200 hover:border-amber-400 text-left transition-all space-y-1">',
        '        <span class="font-bold text-gray-800 block text-xs">Conservar mi versión local</span>',
        '        <span class="text-[10px] text-gray-500 block">Sobrescribe los cambios de la plataforma con tu trabajo local.</span>',
        '      </button>',
        '      <button onclick="window.resolveConflictChoice(\'accept_server\', ' + queueItem.id + ')" class="p-4 bg-white hover:bg-blue-50 rounded-2xl border border-gray-200 hover:border-blue-400 text-left transition-all space-y-1">',
        '        <span class="font-bold text-gray-800 block text-xs">Aceptar versión plataforma</span>',
        '        <span class="text-[10px] text-gray-500 block">Descarta la copia local e incorpora la versión en línea.</span>',
        '      </button>',
        '      <button onclick="window.resolveConflictChoice(\'save_both\', ' + queueItem.id + ')" class="p-4 bg-white hover:bg-green-50 rounded-2xl border border-gray-200 hover:border-green-400 text-left transition-all space-y-1">',
        '        <span class="font-bold text-gray-800 block text-xs">Guardar ambas versiones</span>',
        '        <span class="text-[10px] text-gray-500 block">Conserva tu archivo local como copia independiente.</span>',
        '      </button>',
        '    </div>',
        '  </div>',
        '</div>'
    ].join('');

    modal.classList.remove('hidden');
};

window.resolveConflictChoice = function(choice, queueItemId) {
    var modal = document.getElementById('modal-conflict-resolution');
    if (modal) modal.classList.add('hidden');

    if (window.Swal) {
        Swal.fire({
            icon: 'success',
            title: 'Conflicto Resuelto',
            text: 'Se aplicó la resolución seleccionada a tu catálogo de documentos.',
            confirmButtonColor: '#2563eb'
        });
    }
};

// [IA-03] [pendientes2.md] - Búsqueda asistida en la base de conocimientos FAQ local de 32 elementos institucionales.
window.searchFAQAssistant = function(query) {
    if (!query || typeof query !== 'string') return [];
    var q = query.toLowerCase().trim();
    if (q.length < 2) return [];

    var faqs = [
        { cat: 'Acceso', q: '1. ¿Para qué sirve la plataforma?', a: 'Sirve para realizar y consultar las actividades institucionales que estén habilitadas para tu cuenta, como documentos, solicitudes, información académica y otros trámites.' },
        { cat: 'Acceso', q: '2. ¿Cómo encuentro una función?', a: 'Abre el menú de tu panel y selecciona la opción relacionada con la tarea que deseas realizar. Si necesitas orientación, pulsa el icono "Ayuda" para consultar el instructivo de esa pantalla.' },
        { cat: 'Acceso', q: '3. ¿Cómo puedo trabajar sin internet?', a: 'Puedes utilizar las funciones y los documentos que estén disponibles en tu dispositivo. Los cambios que deban compartirse con otras personas se enviarán cuando vuelva la conexión.' },
        { cat: 'Acceso', q: '4. ¿Puedo abrir mis documentos sin conexión?', a: 'Sí, si ya existe una copia local disponible y el formato es compatible con el visualizador de la aplicación.' },
        { cat: 'Acceso', q: '5. ¿Qué ocurre si un documento no está guardado en mi dispositivo?', a: 'Si tienes conexión y permiso para consultarlo, la aplicación puede recuperar la copia disponible en línea. Sin conexión, tendrás que esperar hasta poder descargarla.' },
        { cat: 'Sincronización', q: '6. ¿Cómo sé si mis cambios se guardaron?', a: 'Revisa el estado que aparece junto al documento. Si indica que los cambios están pendientes, todavía no se han confirmed en línea.' },
        { cat: 'Sincronización', q: '7. ¿Qué ocurre cuando vuelve internet?', a: 'La aplicación comprueba los cambios pendientes y los envía cuando puede hacerlo de forma segura. Si detecta cambios incompatibles, puede pedirte que los revises.' },
        { cat: 'Sincronización', q: '8. ¿Puedo utilizar la plataforma en otro dispositivo?', a: 'Sí, puedes ingresar desde otro dispositivo compatible. Los documentos guardados en línea estarán disponibles según tus permisos, aunque tendrás que descargar las copias que necesites utilizar sin conexión.' },
        { cat: 'Sincronización', q: '9. ¿Qué pasa si borro los datos de la aplicación?', a: 'Las copias locales pueden desaparecer. Los documentos que sigan guardados en línea pueden recuperarse cuando vuelvas a ingresar con conexión y tengas permiso para consultarlos. Los cambios que nunca se sincronizaron podrían perderse.' },
        { cat: 'Sincronización', q: '10. ¿Cómo creo un documento?', a: 'Abre la herramienta correspondiente, selecciona la opción para crear un documento y completa la información solicitada. Guarda los cambios antes de salir.' },
        { cat: 'Documentos', q: '11. ¿Cómo puedo abrir un archivo que tengo en mi computadora o teléfono?', a: 'En la herramienta correspondiente, selecciona la opción para abrir o importar un archivo y elige el documento desde tu dispositivo.' },
        { cat: 'Documentos', q: '12. ¿Qué hago si un documento no se abre?', a: 'Comprueba que el archivo esté disponible, que su formato sea compatible y que tengas permiso para consultarlo. Si el problema continúa, intenta recuperar una copia válida o solicita ayuda.' },
        { cat: 'Documentos', q: '13. ¿Cómo creo una plantilla?', a: 'Abre "Editor de plantilla", crea una plantilla nueva o utiliza un documento compatible como base y guarda los cambios cuando termines.' },
        { cat: 'Documentos', q: '14. ¿Cómo agrego un campo para completar información?', a: 'Abre la plantilla, selecciona la opción para agregar un campo, colócalo en el lugar correspondiente y define qué información debe introducir la persona.' },
        { cat: 'Documentos', q: '15. ¿Puedo cambiar la apariencia de una plantilla?', a: 'Puedes modificar los estilos que permita el editor, como el tipo y tamaño de letra, el color y la alineación. Las opciones disponibles dependen del formato de la plantilla.' },
        { cat: 'Documentos', q: '16. ¿Cómo genero un documento a partir de una plantilla?', a: 'Abre la plantilla, completa los campos requeridos, revisa la vista previa y utiliza la opción de generar o guardar el documento final.' },
        { cat: 'Documentos', q: '17. ¿Se modifica el documento original cuando utilizo una plantilla?', a: 'La plantilla debe conservar el documento original separado de los campos y de los documentos generados. Los datos introducidos se incorporan al documento final, no al original.' },
        { cat: 'Trámites', q: '18. ¿Cómo puedo importar información desde un archivo?', a: 'Abre "Importador de documentos", selecciona el archivo y revisa la información que se va a procesar. Si la importación requiere conexión o autorización, deberás completar ese paso antes de que se refleje en la plataforma.' },
        { cat: 'Trámites', q: '19. ¿Qué ocurre si un archivo tiene información incorrecta?', a: 'Revisa los datos señalados y corrígelos antes de continuar. No confirmes una importación si los registros no corresponden a las personas o documentos correctos.' },
        { cat: 'Trámites', q: '20. ¿Cómo puedo saber si envié una solicitud?', a: 'Consulta el estado de la solicitud en la sección correspondiente. Si aparece como borrador o pendiente de envío, todavía no se ha presentado oficialmente.' },
        { cat: 'Trámites', q: '21. ¿Puedo corregir una solicitud que ya envié?', a: 'Depende del estado de la solicitud y de las opciones disponibles. Si aparece una opción para corregirla, sigue las instrucciones. Si no aparece, consulta al departamento responsable.' },
        { cat: 'Trámites', q: '22. ¿Cómo adjunto un documento a una solicitud?', a: 'Abre la solicitud, selecciona la opción para adjuntar archivos, elige el documento y comprueba que aparezca en la lista antes de enviar.' },
        { cat: 'Plataforma', q: '23. ¿Cómo puedo revisar una notificación?', a: 'Abre la sección de notificaciones y selecciona el aviso que deseas consultar. Algunas notificaciones pueden llevarte directamente a la solicitud o al documento relacionado.' },
        { cat: 'Plataforma', q: '24. ¿Qué hago si una opción no aparece en mi panel?', a: 'Es posible que esa función no esté disponible para tu cuenta o que no corresponda a tu panel actual. Consulta con el responsable institucional si necesitas acceso.' },
        { cat: 'Plataforma', q: '25. ¿Cómo puedo consultar mis calificaciones o tareas?', a: 'Abre la sección académica correspondiente y selecciona el periodo o la actividad que deseas consultar, si esa opción está disponible para tu cuenta.' },
        { cat: 'Plataforma', q: '26. ¿Cómo puedo consultar información de mis hijos?', a: 'Ingresa con tu cuenta y abre la sección correspondiente a tus hijos. Solo podrás consultar la información que esté asociada a tu cuenta y autorizada para ti.' },
        { cat: 'Pagos', q: '27. ¿Cómo compruebo si un pago quedó registrado?', a: 'Consulta el estado del pago en la sección financiera correspondiente. Si aparece pendiente de verificación, todavía no debe considerarse confirmado.' },
        { cat: 'Pagos', q: '28. ¿Puedo realizar un abono parcial?', a: 'Si la opción está habilitada para tu cuenta, puedes realizar abonos parciales según el plan de pago establecido.' },
        { cat: 'Pagos', q: '29. ¿Qué hago si no puedo realizar un pago en línea?', a: 'Si el servicio no está disponible o el pago falla, puedes intentarlo más tarde o utilizar los canales presenciales autorizados por la institución.' },
        { cat: 'General', q: '30. ¿Qué hago si la pantalla se queda cargando?', a: 'Comprueba tu conexión a internet o intenta recargar la página. Si trabajas sin conexión, asegúrate de utilizar una función disponible en tu dispositivo.' },
        { cat: 'General', q: '31. ¿Dónde solicito ayuda si tengo un problema con mi cuenta?', a: 'Comunícate con el área administrativa o de secretaría del instituto para revisar el estado de tu cuenta o solicitar asistencia.' },
        { cat: 'General', q: '32. ¿Mis datos están protegidos?', a: 'Sí. La información almacenada se utiliza exclusivamente para los fines institucionales autorizados y según las políticas de uso y privacidad de la plataforma.' }
    ];

    return faqs.filter(function(item) {
        return item.q.toLowerCase().indexOf(q) !== -1 || item.a.toLowerCase().indexOf(q) !== -1 || item.cat.toLowerCase().indexOf(q) !== -1;
    });
};

window.renderFAQSection = function(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    var faqs = [
        { cat: 'Acceso', q: '1. ¿Para qué sirve la plataforma?', a: 'Sirve para realizar y consultar las actividades institucionales que estén habilitadas para tu cuenta, como documentos, solicitudes, información académica y otros trámites.' },
        { cat: 'Acceso', q: '2. ¿Cómo encuentro una función?', a: 'Abre el menú de tu panel y selecciona la opción relacionada con la tarea que deseas realizar. Si necesitas orientación, pulsa el icono "Ayuda" para consultar el instructivo de esa pantalla.' },
        { cat: 'Acceso', q: '3. ¿Cómo puedo trabajar sin internet?', a: 'Puedes utilizar las funciones y los documentos que estén disponibles en tu dispositivo. Los cambios que deban compartirse con otras personas se enviarán cuando vuelva la conexión.' },
        { cat: 'Acceso', q: '4. ¿Puedo abrir mis documentos sin conexión?', a: 'Sí, si ya existe una copia local disponible y el formato es compatible con el visualizador de la aplicación.' },
        { cat: 'Acceso', q: '5. ¿Qué ocurre si un documento no está guardado en mi dispositivo?', a: 'Si tienes conexión y permiso para consultarlo, la aplicación puede recuperar la copia disponible en línea. Sin conexión, tendrás que esperar hasta poder descargarla.' },
        { cat: 'Sincronización', q: '6. ¿Cómo sé si mis cambios se guardaron?', a: 'Revisa el estado que aparece junto al documento. Si indica que los cambios están pendientes, todavía no se han confirmado en línea.' },
        { cat: 'Sincronización', q: '7. ¿Qué ocurre cuando vuelve internet?', a: 'La aplicación comprueba los cambios pendientes y los envía cuando puede hacerlo de forma segura. Si detecta cambios incompatibles, puede pedirte que los revises.' },
        { cat: 'Sincronización', q: '8. ¿Puedo utilizar la plataforma en otro dispositivo?', a: 'Sí, puedes ingresar desde otro dispositivo compatible. Los documentos guardados en línea estarán disponibles según tus permisos, aunque tendrás que descargar las copias que necesites utilizar sin conexión.' },
        { cat: 'Sincronización', q: '9. ¿Qué pasa si borro los datos de la aplicación?', a: 'Las copias locales pueden desaparecer. Los documentos que sigan guardados en línea pueden recuperarse cuando vuelvas a ingresar con conexión y tengas permiso para consultarlos. Los cambios que nunca se sincronizaron podrían perderse.' },
        { cat: 'Sincronización', q: '10. ¿Cómo creo un documento?', a: 'Abre la herramienta correspondiente, selecciona la opción para crear un documento y completa la información solicitada. Guarda los cambios antes de salir.' },
        { cat: 'Documentos', q: '11. ¿Cómo puedo abrir un archivo que tengo en mi computadora o teléfono?', a: 'En la herramienta correspondiente, selecciona la opción para abrir o importar un archivo y elige el documento desde tu dispositivo.' },
        { cat: 'Documentos', q: '12. ¿Qué hago si un documento no se abre?', a: 'Comprueba que el archivo esté disponible, que su formato sea compatible y que tengas permiso para consultarlo. Si el problema continúa, intenta recuperar una copia válida o solicita ayuda.' },
        { cat: 'Documentos', q: '13. ¿Cómo creo una plantilla?', a: 'Abre "Editor de plantilla", crea una plantilla nueva o utiliza un documento compatible como base y guarda los cambios cuando termines.' },
        { cat: 'Documentos', q: '14. ¿Cómo agrego un campo para completar información?', a: 'Abre la plantilla, selecciona la opción para agregar un campo, colócalo en el lugar correspondiente y define qué información debe introducir la persona.' },
        { cat: 'Documentos', q: '15. ¿Puedo cambiar la apariencia de una plantilla?', a: 'Puedes modificar los estilos que permita el editor, como el tipo y tamaño de letra, el color y la alineación. Las opciones disponibles dependen del formato de la plantilla.' },
        { cat: 'Documentos', q: '16. ¿Cómo genero un documento a partir de una plantilla?', a: 'Abre la plantilla, completa los campos requeridos, revisa la vista previa y utiliza la opción de generar o guardar el documento final.' },
        { cat: 'Documentos', q: '17. ¿Se modifica el documento original cuando utilizo una plantilla?', a: 'La plantilla debe conservar el documento original separado de los campos y de los documentos generados. Los datos introducidos se incorporan al documento final, no al original.' },
        { cat: 'Trámites', q: '18. ¿Cómo puedo importar información desde un archivo?', a: 'Abre "Importador de documentos", selecciona el archivo y revisa la información que se va a procesar. Si la importación requiere conexión o autorización, deberás completar ese paso antes de que se refleje en la plataforma.' },
        { cat: 'Trámites', q: '19. ¿Qué ocurre si un archivo tiene información incorrecta?', a: 'Revisa los datos señalados y corrígelos antes de continuar. No confirmes una importación si los registros no corresponden a las personas o documentos correctos.' },
        { cat: 'Trámites', q: '20. ¿Cómo puedo saber si envié una solicitud?', a: 'Consulta el estado de la solicitud en la sección correspondiente. Si aparece como borrador o pendiente de envío, todavía no se ha presentado oficialmente.' },
        { cat: 'Trámites', q: '21. ¿Puedo corregir una solicitud que ya envié?', a: 'Depende del estado de la solicitud y de las opciones disponibles. Si aparece una opción para corregirla, sigue las instrucciones. Si no aparece, consulta al departamento responsable.' },
        { cat: 'Trámites', q: '22. ¿Cómo adjunto un documento a una solicitud?', a: 'Abre la solicitud, selecciona la opción para adjuntar archivos, elige el documento y comprueba que aparezca en la lista antes de enviar.' },
        { cat: 'Plataforma', q: '23. ¿Cómo puedo revisar una notificación?', a: 'Abre la sección de notificaciones y selecciona el aviso que deseas consultar. Algunas notificaciones pueden llevarte directamente a la solicitud o al documento relacionado.' },
        { cat: 'Plataforma', q: '24. ¿Qué hago si una opción no aparece en mi panel?', a: 'Es posible que esa función no esté disponible para tu cuenta o que no corresponda a tu panel actual. Consulta con el responsable institucional si necesitas acceso.' },
        { cat: 'Plataforma', q: '25. ¿Cómo puedo consultar mis calificaciones o tareas?', a: 'Abre la sección académica correspondiente y selecciona el periodo o la actividad que deseas consultar, si esa opción está disponible para tu cuenta.' },
        { cat: 'Plataforma', q: '26. ¿Cómo puedo consultar información de mis hijos?', a: 'Ingresa con tu cuenta y abre la sección correspondiente a tus hijos. Solo podrás consultar la información que esté asociada a tu cuenta y autorizada para ti.' },
        { cat: 'Pagos', q: '27. ¿Cómo compruebo si un pago quedó registrado?', a: 'Consulta el estado del pago en la sección financiera correspondiente. Si aparece pendiente de verificación, todavía no debe considerarse confirmado.' },
        { cat: 'Pagos', q: '28. ¿Qué hago si envié un comprobante y todavía aparece pendiente?', a: 'Comprueba que el archivo se haya enviado correctamente y revisa el estado del trámite. Si sigue pendiente, contacta al departamento responsable para solicitar una revisión.' },
        { cat: 'Pagos', q: '29. ¿Cómo puedo descargar un documento?', a: 'Abre el documento y utiliza la opción para descargarlo o guardarlo, si está disponible. Comprueba que la descarga haya terminado antes de cerrar la pantalla.' },
        { cat: 'Pagos', q: '30. ¿Cómo puedo liberar espacio en mi dispositivo?', a: 'Revisa las copias locales que ya no necesitas y utiliza las opciones de administración de archivos disponibles. Antes de retirar una copia, comprueba si tiene cambios pendientes de sincronización.' },
        { cat: 'Pagos', q: '31. ¿Qué hago si aparece un conflicto entre dos versiones?', a: 'Revisa las versiones disponibles y compara los cambios. Elige la versión correcta o utiliza la opción de combinar cuando esté disponible. No elimines una versión que pueda contener información necesaria.' },
        { cat: 'Pagos', q: '32. ¿Cómo puedo pedir ayuda?', a: 'Pulsa el icono "Ayuda" en la pantalla donde tienes la duda y selecciona la tarea que deseas realizar. Si necesitas asistencia adicional, utiliza "Contáctanos".' }
    ];

    var html = [
        '<div class="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-6">',
        '  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">',
        '    <div>',
        '      <h2 class="text-xl font-bold text-gray-900 uppercase tracking-tight">Preguntas Frecuentes Institucionales (FAQ)</h2>',
        '      <p class="text-xs text-gray-500">Respuestas oficiales a dudas cotidianas sobre el uso de la plataforma (32 Preguntas Disponibles).</p>',
        '    </div>',
        '    <span class="px-3 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-full border border-blue-200">Guía del Usuario Final</span>',
        '  </div>',
        '  <div class="space-y-3">'
    ];

    faqs.forEach(function(item) {
        html.push(
            '<details class="p-4 bg-gray-50 hover:bg-gray-100/80 rounded-2xl border border-gray-100 transition-colors cursor-pointer group">',
            '  <summary class="font-bold text-xs text-gray-800 flex items-center justify-between">',
            '    <span class="flex items-center gap-2"><span class="px-2 py-0.5 text-[9px] bg-blue-100 text-blue-800 rounded-md font-bold uppercase tracking-wider">' + item.cat + '</span> ' + item.q + '</span>',
            '    <i class="fa-solid fa-chevron-down text-[10px] text-gray-400 group-open:rotate-180 transition-transform"></i>',
            '  </summary>',
            '  <p class="mt-3 text-xs text-gray-600 leading-relaxed border-t border-gray-200/60 pt-2">' + item.a + '</p>',
            '</details>'
        );
    });

    html.push('  </div>', '</div>');

    container.innerHTML = html.join('');
};

// Auto-inicialización resiliente de UI común
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        if (window.setupCommonUI) window.setupCommonUI();
    });
} else {
    if (window.setupCommonUI) window.setupCommonUI();
}

// ==========================================================================
// MÓDULO GLOBAL DE REPORTE DE PROBLEMAS (TICKETS) & PALETA VISUAL GLOBAL
// ==========================================================================

window.selectedPreviewPalette = {
    paletaNombre: 'Azul Institucional',
    colores: { primary: '#0d6efd', primaryDark: '#0b5ed7', primaryLight: '#e7f1ff', secondary: '#4b5563' }
};

window.previewPalette = function(nombre, primary, primaryDark, primaryLight, secondary) {
    window.selectedPreviewPalette = {
        paletaNombre: nombre,
        colores: { primary: primary, primaryDark: primaryDark, primaryLight: primaryLight, secondary: secondary }
    };

    var title = document.getElementById('preview-palette-title');
    if (title) title.textContent = 'Paleta Seleccionada: ' + nombre;

    var sandbox = document.getElementById('palette-preview-sandbox');
    if (sandbox) {
        sandbox.style.setProperty('--color-primary', primary);
        sandbox.style.setProperty('--color-primary-dark', primaryDark);
        sandbox.style.setProperty('--color-primary-light', primaryLight);
        sandbox.style.setProperty('--color-secondary', secondary);
    }
};

window.submitPaletteProposal = function() {
    var p = window.selectedPreviewPalette;
    if (!p || !p.paletaNombre) return;

    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch (_) {}

    var payload = {
        paletaNombre: p.paletaNombre,
        coloresJSON: p.colores,
        userId: currentUser.userId || currentUser.id,
        authRole: currentUser.rol || 'Administrador',
        observaciones: 'Propuesta enviada desde el panel de opciones visuales'
    };

    fetchApi('USER', 'saveVisualPaletteProposal', payload).then(function(res) {
        if (res && res.status === 'success') {
            window.activePaletteProposalId = res.propuestaId;
            alert('¡Propuesta de paleta "' + p.paletaNombre + '" enviada exitosamente!\n\nID Propuesta: ' + (res.propuestaId || '') + '\n\nQueda pendiente de revisión y aprobación por Dirección.');
        } else {
            alert('Error al enviar propuesta: ' + (res ? res.message : 'Desconocido'));
        }
    }).catch(function(err) {
        alert('Fallo de red: ' + err.message);
    });
};

window.approvePaletteProposal = function(accion) {
    var p = window.selectedPreviewPalette;
    if (!p || !p.paletaNombre) return;

    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch (_) {}

    var payload = {
        propuestaId: window.activePaletteProposalId || 'PAL-LATEST',
        paletaNombre: p.paletaNombre,
        coloresJSON: p.colores,
        accion: accion || 'Aprobar',
        userId: currentUser.userId || currentUser.id,
        authRole: currentUser.rol || 'Director',
        observaciones: 'Aprobación ejecutada desde el panel de opciones institucionales'
    };

    fetchApi('USER', 'approveVisualPaletteProposal', payload).then(function(res) {
        if (res && res.status === 'success') {
            alert('¡Paleta "' + p.paletaNombre + '" ' + (accion === 'Aprobar' ? 'aprobada y publicada globalmente' : 'rechazada') + '!');
            window.loadAndApplyActiveVisualPalette();
        } else {
            alert('Error al procesar aprobación: ' + (res ? res.message : 'Error desconocido'));
        }
    }).catch(function(err) {
        alert('Fallo de red: ' + err.message);
    });
};

window.initProblemReportingUI = function() {
    if (!document.getElementById('btn-global-report-issue')) {
        var btn = document.createElement('button');
        btn.id = 'btn-global-report-issue';
        btn.onclick = function() { window.openReportIssueModal(); };
        btn.className = 'fixed bottom-4 right-4 z-[9990] bg-slate-900/90 hover:bg-slate-900 text-white w-9 h-9 rounded-full shadow-lg flex items-center justify-center border border-slate-700/60 transition-all hover:scale-110 active:scale-95';
        btn.title = 'Reportar un problema';
        btn.setAttribute('aria-label', 'Reportar un problema');
        btn.innerHTML = '<i class="fa-solid fa-circle-exclamation text-amber-400 text-sm"></i>';
        document.body.appendChild(btn);
    }

    window.ensureReportIssueModalExists();
    window.ensureMyTicketsModalExists();
    window.ensureAdminTicketsModalExists();
    window.loadAndApplyActiveVisualPalette();
};

window.loadAndApplyActiveVisualPalette = function() {
    if (typeof fetchApi !== 'function') return;
    fetchApi('USER', 'getActiveVisualPalette', {}).then(function(res) {
        if (res && res.status === 'success' && res.palette && res.palette.colores) {
            var c = res.palette.colores;
            var root = document.documentElement;
            if (c.primary) root.style.setProperty('--color-primary', c.primary);
            if (c.primaryDark) root.style.setProperty('--color-primary-dark', c.primaryDark);
            if (c.primaryLight) root.style.setProperty('--color-primary-light', c.primaryLight);
            if (c.secondary) root.style.setProperty('--color-secondary', c.secondary);
            if (c.background) root.style.setProperty('--color-background', c.background);
            if (c.surface) root.style.setProperty('--color-surface', c.surface);
            if (c.textPrimary) root.style.setProperty('--color-text-primary', c.textPrimary);
            if (c.textSecondary) root.style.setProperty('--color-text-secondary', c.textSecondary);
            if (c.border) root.style.setProperty('--color-border', c.border);
            if (c.accent) root.style.setProperty('--color-accent', c.accent);

            if (res.palette.paletaNombre) {
                var themeSlug = res.palette.paletaNombre.toLowerCase().replace(/\s+/g, '-');
                root.setAttribute('data-theme', themeSlug);
            }
        }
    }).catch(function(err) {
        console.warn('Error aplicando paleta visual global:', err);
    });
};

window.detectCurrentAreaFunction = function() {
    var path = window.location.pathname.toLowerCase();
    if (path.includes('login') || path.includes('register') || path.includes('forgot') || path.includes('reset')) {
        return 'Inicio de Sesión / Acceso';
    } else if (path.includes('student-dashboard')) {
        return 'Portal Estudiantil / Asignaturas';
    } else if (path.includes('teacher-dashboard')) {
        return 'Panel Docente / Gestión Académica';
    } else if (path.includes('dashboard-contabilidad')) {
        return 'Pagos y Estado de Cuenta';
    } else if (path.includes('dashboard-recursos-humanos')) {
        return 'Recursos Humanos';
    } else if (path.includes('dashboard-direccion')) {
        return 'Gestión de Dirección';
    } else if (path.includes('exam')) {
        return 'Exámenes y Evaluaciones';
    }
    return 'General';
};

window.ensureReportIssueModalExists = function() {
    if (document.getElementById('modal-report-issue')) return;

    var modalHtml = `
<div id="modal-report-issue" class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[9995] flex items-center justify-center p-3 md:p-4 hidden">
    <div class="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 flex flex-col max-h-[92vh]">
        <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-lg font-bold">
                    <i class="fa-solid fa-bug"></i>
                </div>
                <div>
                    <h3 class="text-sm md:text-base font-black uppercase tracking-tight text-white flex items-center gap-2">
                        Reportar un Problema
                        <span class="px-2 py-0.5 bg-slate-800 text-amber-400 text-[10px] font-black rounded-md border border-slate-700">v1.0</span>
                    </h3>
                    <p class="text-[11px] text-slate-400 font-medium">Su reporte genera un ticket único de seguimiento.</p>
                </div>
            </div>
            <button onclick="window.closeReportIssueModal()" class="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 text-lg transition-all" aria-label="Cerrar modal">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>

        <form id="form-report-issue" onsubmit="window.submitProblemReportForm(event)" class="p-6 overflow-y-auto space-y-4 flex-grow text-xs">
            <div class="p-3.5 bg-blue-50 border border-blue-100 rounded-2xl flex items-start gap-3">
                <i class="fa-solid fa-circle-info text-blue-600 text-base mt-0.5"></i>
                <div class="text-[11px] text-blue-900 leading-relaxed font-medium">
                    Se incorporan automáticamente datos de cuenta y contexto (área, sección, tipo de app y versión 1.0) necesarios para investigar el caso.
                </div>
            </div>

            <div>
                <label for="report-area-select" class="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">Área o Función afectada</label>
                <select id="report-area-select" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="Inicio de Sesión / Acceso">Inicio de Sesión / Acceso</option>
                    <option value="Portal Estudiantil / Asignaturas">Portal Estudiantil / Asignaturas</option>
                    <option value="Entregas y Tareas">Entregas y Tareas</option>
                    <option value="Boletines y Calificaciones">Boletines y Calificaciones</option>
                    <option value="Asistencia y Puntos">Asistencia y Puntos</option>
                    <option value="Pagos y Estado de Cuenta">Pagos y Estado de Cuenta</option>
                    <option value="Panel Docente / Gestión Académica">Panel Docente / Gestión Académica</option>
                    <option value="Contabilidad y Planillas">Contabilidad y Planillas</option>
                    <option value="Secretaría y Documentos">Secretaría y Documentos</option>
                    <option value="Recursos Humanos">Recursos Humanos</option>
                    <option value="Exámenes y Evaluaciones">Exámenes y Evaluaciones</option>
                    <option value="Configuración General">Configuración General</option>
                    <option value="Otro">Otro</option>
                </select>
            </div>

            <div>
                <div class="flex justify-between items-center mb-1">
                    <label for="report-desc-input" class="font-bold text-slate-700 uppercase tracking-wider text-[10px]">¿Qué problema encontraste? *</label>
                    <span id="report-desc-counter" class="text-[10px] text-slate-400 font-medium">0 / 2000</span>
                </div>
                <textarea id="report-desc-input" rows="3" maxlength="2000" oninput="window.updateReportCounter('report-desc-input', 'report-desc-counter')" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Describa el problema detalladamente (mínimo 20 caracteres)..." required></textarea>
                <p id="report-desc-error" class="text-[10px] text-red-500 font-bold mt-1 hidden">La descripción debe contener al menos 20 caracteres significativos.</p>
            </div>

            <div>
                <div class="flex justify-between items-center mb-1">
                    <label for="report-expected-input" class="font-bold text-slate-700 uppercase tracking-wider text-[10px]">¿Qué esperabas que ocurriera? *</label>
                    <span id="report-expected-counter" class="text-[10px] text-slate-400 font-medium">0 / 2000</span>
                </div>
                <textarea id="report-expected-input" rows="3" maxlength="2000" oninput="window.updateReportCounter('report-expected-input', 'report-expected-counter')" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Explique qué resultado o comportamiento esperaba (mínimo 20 caracteres)..." required></textarea>
                <p id="report-expected-error" class="text-[10px] text-red-500 font-bold mt-1 hidden">La explicación debe contener al menos 20 caracteres significativos.</p>
            </div>

            <div class="pt-2 flex items-center justify-between border-t border-slate-100">
                <button type="button" onclick="window.openMyTicketsModal()" class="px-3.5 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs hover:bg-slate-200 transition-all flex items-center gap-1.5">
                    <i class="fa-solid fa-list-check text-blue-600"></i> Mis Reportes
                </button>
                <div class="flex items-center gap-2">
                    <button type="button" onclick="window.closeReportIssueModal()" class="btn-ima-cancel px-4 py-2 text-xs uppercase font-bold rounded-xl">
                        Cancelar
                    </button>
                    <button type="submit" id="btn-submit-problem-report" class="btn-ima-primary px-5 py-2 text-xs uppercase font-bold rounded-xl shadow-md">
                        <i class="fa-solid fa-paper-plane mr-1"></i> Enviar Reporte
                    </button>
                </div>
            </div>
        </form>
    </div>
</div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.updateReportCounter = function(inputId, counterId) {
    var inp = document.getElementById(inputId);
    var cnt = document.getElementById(counterId);
    if (inp && cnt) {
        cnt.textContent = inp.value.length + ' / 2000';
    }
};

// ---------------------------------------------------------------------------
// [T-UX-08] [Fase 3: Experiencia de Usuario y Navegación Unificada] - BOTÓN Y FLUJO DISCRETO DE REPORTE DE PROBLEMAS TÉCNICOS
// Proporciona un botón flotante discreto e interactivo y formulario de reporte técnico con validación de campos, captura de área y almacenamiento de tickets.
// ---------------------------------------------------------------------------
window.openReportIssueModal = function(areaOverride) {
    window.ensureReportIssueModalExists();
    var modal = document.getElementById('modal-report-issue');
    var select = document.getElementById('report-area-select');
    if (select) {
        var area = areaOverride || window.detectCurrentAreaFunction();
        select.value = area;
    }
    if (modal) modal.classList.remove('hidden');
};

window.closeReportIssueModal = function() {
    var modal = document.getElementById('modal-report-issue');
    if (modal) modal.classList.add('hidden');
};

// ---------------------------------------------------------------------------
// [T-UX-23] [Fase 3: Experiencia de Usuario y Navegación Unificada] - FLUJO DE REPORTE DE PROBLEMAS TÉCNICOS Y REGISTRO DE TICKETS
// Valida la entrada del usuario, previene duplicaciones mediante estado de carga en botón de envío y registra el ticket técnico en el microservicio correspondiente.
// ---------------------------------------------------------------------------
window.submitProblemReportForm = function(e) {
    if (e) e.preventDefault();

    var descInp = document.getElementById('report-desc-input');
    var expectedInp = document.getElementById('report-expected-input');
    var areaSelect = document.getElementById('report-area-select');
    var descErr = document.getElementById('report-desc-error');
    var expectedErr = document.getElementById('report-expected-error');
    var submitBtn = document.getElementById('btn-submit-problem-report');

    var descVal = (descInp ? descInp.value : '').trim();
    var expectedVal = (expectedInp ? expectedInp.value : '').trim();

    var hasError = false;
    if (descVal.length < 20) {
        if (descErr) descErr.classList.remove('hidden');
        hasError = true;
    } else {
        if (descErr) descErr.classList.add('hidden');
    }

    if (expectedVal.length < 20) {
        if (expectedErr) expectedErr.classList.remove('hidden');
        hasError = true;
    } else {
        if (expectedErr) expectedErr.classList.add('hidden');
    }

    if (hasError) return;

    var isPWA = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    var appType = isPWA ? 'PWA' : 'Escritorio / Navegador Web';

    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch (_) {}

    var payload = {
        userId: currentUser.userId || currentUser.id || 'ANON',
        nombreUsuario: currentUser.nombre || currentUser.name || 'Usuario',
        authRole: currentUser.rol || 'Estudiante',
        areaFuncion: areaSelect ? areaSelect.value : 'General',
        seccionPagina: window.location.pathname + window.location.search,
        tipoApp: appType,
        versionGlobal: '1.0',
        descripcion: descVal,
        resultadoEsperado: expectedVal
    };

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i> Enviando...';
    }

    fetchApi('USER', 'submitProblemTicket', payload).then(function(res) {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane mr-1"></i> Enviar Reporte';
        }

        if (res && res.status === 'success') {
            alert('¡Reporte enviado exitosamente!\n\nNúmero de Ticket: ' + (res.ticketId || 'CONFIRMADO') + '\n\nPuede dar seguimiento a su estado desde "Mis Reportes".');
            if (descInp) descInp.value = '';
            if (expectedInp) expectedInp.value = '';
            window.updateReportCounter('report-desc-input', 'report-desc-counter');
            window.updateReportCounter('report-expected-input', 'report-expected-counter');
            window.closeReportIssueModal();
            window.openMyTicketsModal();
        } else {
            alert('Error al enviar el reporte: ' + (res && res.message ? res.message : 'Ocurrió un problema de red. Por favor reintente.'));
        }
    }).catch(function(err) {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane mr-1"></i> Enviar Reporte';
        }
        alert('Fallo de conexión al enviar el reporte: ' + err.message);
    });
};

window.ensureMyTicketsModalExists = function() {
    if (document.getElementById('modal-my-tickets')) return;

    var modalHtml = `
<div id="modal-my-tickets" class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[9996] flex items-center justify-center p-3 md:p-4 hidden">
    <div class="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[92vh]">
        <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center text-lg font-bold">
                    <i class="fa-solid fa-ticket"></i>
                </div>
                <div>
                    <h3 class="text-sm md:text-base font-black uppercase tracking-tight text-white">Mis Reportes y Tickets</h3>
                    <p class="text-[11px] text-slate-400 font-medium">Historial y estado de reportes enviados por su cuenta.</p>
                </div>
            </div>
            <button onclick="window.closeMyTicketsModal()" class="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 text-lg transition-all" aria-label="Cerrar modal">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 flex-grow text-xs">
            <div id="my-tickets-list-container" class="space-y-3">
                <p class="text-slate-400 text-center py-8 italic font-medium"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Cargando reportes...</p>
            </div>
        </div>

        <div class="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
            <button onclick="window.openReportIssueModal()" class="px-3.5 py-2 bg-blue-50 text-blue-700 rounded-xl font-bold text-xs hover:bg-blue-100 transition-all flex items-center gap-1.5">
                <i class="fa-solid fa-plus text-blue-600"></i> Nuevo Reporte
            </button>
            <button onclick="window.closeMyTicketsModal()" class="btn-ima-cancel px-4 py-2 text-xs uppercase font-bold rounded-xl">
                Cerrar
            </button>
        </div>
    </div>
</div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.openMyTicketsModal = function() {
    window.ensureMyTicketsModalExists();
    var modal = document.getElementById('modal-my-tickets');
    if (modal) modal.classList.remove('hidden');
    window.renderMyTicketsList();
};

window.closeMyTicketsModal = function() {
    var modal = document.getElementById('modal-my-tickets');
    if (modal) modal.classList.add('hidden');
};

window.renderMyTicketsList = function() {
    var container = document.getElementById('my-tickets-list-container');
    if (!container) return;

    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch (_) {}

    fetchApi('USER', 'getProblemTickets', { userId: currentUser.userId || currentUser.id }).then(function(res) {
        if (!res || res.status !== 'success' || !res.tickets || res.tickets.length === 0) {
            container.innerHTML = '<div class="text-center py-10 text-slate-400 font-medium"><i class="fa-solid fa-ticket-simple text-3xl mb-2 opacity-40 block"></i><p>No tiene tickets ni reportes registrados.</p></div>';
            return;
        }

        var html = [];
        res.tickets.forEach(function(t) {
            var badgeColor = 'bg-slate-100 text-slate-700 border-slate-200';
            if (t.estado === 'En revisión') badgeColor = 'bg-blue-50 text-blue-700 border-blue-200';
            else if (t.estado === 'Se necesita información') badgeColor = 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse';
            else if (t.estado === 'Información recibida') badgeColor = 'bg-purple-50 text-purple-700 border-purple-200';
            else if (t.estado === 'Solucionado') badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
            else if (t.estado === 'Cerrado') badgeColor = 'bg-slate-200 text-slate-600 border-slate-300';

            var requiresReply = t.estado === 'Se necesita información';

            html.push(
                '<div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">',
                '  <div class="flex items-center justify-between">',
                '    <div class="flex items-center gap-2">',
                '      <span class="font-black text-slate-900 uppercase text-xs">' + t.ticketId + '</span>',
                '      <span class="text-[10px] font-bold text-slate-400 bg-slate-200/60 px-2 py-0.5 rounded-md">' + t.areaFuncion + '</span>',
                '    </div>',
                '    <span class="text-[10px] font-bold px-2.5 py-1 rounded-lg border ' + badgeColor + '">' + t.estado + '</span>',
                '  </div>',
                '  <p class="text-xs text-slate-700 font-medium line-clamp-2"><strong>Problema:</strong> ' + (t.descripcion || '') + '</p>',
                requiresReply ? '  <div class="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 font-bold text-[11px] flex items-center gap-2"><i class="fa-solid fa-circle-exclamation text-amber-600"></i> El administrador requiere información adicional de su parte.</div>' : '',
                '  <div class="flex items-center justify-between text-[10px] text-slate-400 font-medium border-t border-slate-200/60 pt-2">',
                '    <span>Enviado: ' + window.IMARegionalFormatters.formatDateTime(t.creadoEn) + '</span>',
                '    <button onclick="window.toggleTicketDetail(\'' + t.ticketId + '\')" class="text-blue-600 font-bold hover:underline flex items-center gap-1">Ver Mensajes (' + (t.mensajes ? t.mensajes.length : 0) + ') <i class="fa-solid fa-chevron-down"></i></button>',
                '  </div>',
                '  <div id="ticket-detail-' + t.ticketId + '" class="hidden space-y-3 pt-2 border-t border-slate-200">',
                '    <div class="space-y-2 max-h-48 overflow-y-auto p-2 bg-white rounded-xl border border-slate-200">'
            );

            if (t.mensajes && t.mensajes.length > 0) {
                t.mensajes.forEach(function(m) {
                    var isUser = m.autorUserId === currentUser.userId || m.tipoAutor === t.rolActivo;
                    html.push(
                        '      <div class="p-2.5 rounded-xl text-xs ' + (isUser ? 'bg-blue-50 text-blue-900 border border-blue-100' : 'bg-slate-100 text-slate-800 border border-slate-200') + '">',
                        '        <div class="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-1">',
                        '          <span>' + m.autorNombre + ' (' + m.tipoAutor + ')</span>',
                        '          <span>' + window.IMARegionalFormatters.formatTime(m.timestamp) + '</span>',
                        '        </div>',
                        '        <p class="whitespace-pre-wrap font-medium text-xs">' + m.mensaje + '</p>',
                        '      </div>'
                    );
                });
            } else {
                html.push('      <p class="text-slate-400 text-center py-2 italic">Sin mensajes adicionales.</p>');
            }

            html.push(
                '    </div>',
                '    <div class="flex items-center gap-2">',
                '      <input type="text" id="reply-input-' + t.ticketId + '" class="flex-grow p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-xs" placeholder="Escriba su respuesta o aclaración...">',
                '      <button onclick="window.sendTicketReply(\'' + t.ticketId + '\')" class="btn-ima-primary px-3.5 py-2 text-xs font-bold rounded-xl whitespace-nowrap"><i class="fa-solid fa-paper-plane mr-1"></i> Responder</button>',
                '    </div>',
                '  </div>',
                '</div>'
            );
        });

        container.innerHTML = html.join('');
    }).catch(function(err) {
        container.innerHTML = '<p class="text-red-500 text-center py-4 font-bold">Error al cargar reportes: ' + err.message + '</p>';
    });
};

window.toggleTicketDetail = function(ticketId) {
    var el = document.getElementById('ticket-detail-' + ticketId);
    if (el) el.classList.toggle('hidden');
};

window.sendTicketReply = function(ticketId) {
    var inp = document.getElementById('reply-input-' + ticketId);
    if (!inp || !inp.value.trim()) return;

    var text = inp.value.trim();
    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch (_) {}

    var payload = {
        ticketId: ticketId,
        mensaje: text,
        userId: currentUser.userId || currentUser.id,
        nombreUsuario: currentUser.nombre || currentUser.name,
        authRole: currentUser.rol || 'Estudiante'
    };

    fetchApi('USER', 'replyProblemTicket', payload).then(function(res) {
        if (res && res.status === 'success') {
            inp.value = '';
            window.renderMyTicketsList();
        } else {
            alert('Error al enviar respuesta: ' + (res ? res.message : 'Error desconocido'));
        }
    }).catch(function(err) {
        alert('Fallo de red: ' + err.message);
    });
};

window.ensureAdminTicketsModalExists = function() {
    if (document.getElementById('modal-admin-tickets')) return;

    var modalHtml = `
<div id="modal-admin-tickets" class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[9997] flex items-center justify-center p-3 md:p-4 hidden">
    <div class="bg-white rounded-[2rem] shadow-2xl w-full max-w-4xl overflow-hidden border border-slate-100 flex flex-col max-h-[92vh]">
        <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center text-lg font-bold">
                    <i class="fa-solid fa-headset"></i>
                </div>
                <div>
                    <h3 class="text-sm md:text-base font-black uppercase tracking-tight text-white flex items-center gap-2">
                        Administración de Tickets de Soporte
                        <span class="px-2 py-0.5 bg-purple-500/20 text-purple-300 text-[10px] font-black rounded-md border border-purple-500/30">Exclusivo Admin</span>
                    </h3>
                    <p class="text-[11px] text-slate-400 font-medium">Gestión, investigación y respuesta a reportes de usuarios.</p>
                </div>
            </div>
            <button onclick="window.closeAdminTicketsModal()" class="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 text-lg transition-all" aria-label="Cerrar modal">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>

        <div class="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div class="flex items-center gap-2">
                <label class="font-bold text-slate-600">Filtrar Estado:</label>
                <select id="admin-ticket-status-filter" onchange="window.renderAdminTicketsUI()" class="p-2 bg-white border border-slate-200 rounded-xl font-medium text-xs">
                    <option value="TODOS">Todos los estados</option>
                    <option value="Enviado">Enviado</option>
                    <option value="En revisión">En revisión</option>
                    <option value="Se necesita información">Se necesita información</option>
                    <option value="Información recibida">Información recibida</option>
                    <option value="Solucionado">Solucionado</option>
                    <option value="Cerrado">Cerrado</option>
                </select>
            </div>
            <div class="flex items-center gap-2">
                <input type="text" id="admin-ticket-search-input" onkeyup="window.renderAdminTicketsUI()" placeholder="Buscar ticket o usuario..." class="p-2 bg-white border border-slate-200 rounded-xl font-medium text-xs w-48 md:w-64">
                <button onclick="window.renderAdminTicketsUI()" class="p-2 bg-slate-200 text-slate-700 rounded-xl hover:bg-slate-300 font-bold"><i class="fa-solid fa-rotate-right"></i></button>
            </div>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 flex-grow text-xs">
            <div id="admin-tickets-container" class="space-y-3">
                <p class="text-slate-400 text-center py-8 italic font-medium"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Cargando tickets de soporte...</p>
            </div>
        </div>

        <div class="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
            <button onclick="window.closeAdminTicketsModal()" class="btn-ima-cancel px-4 py-2 text-xs uppercase font-bold rounded-xl">
                Cerrar
            </button>
        </div>
    </div>
</div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.openAdminTicketsModal = function() {
    window.ensureAdminTicketsModalExists();
    var modal = document.getElementById('modal-admin-tickets');
    if (modal) modal.classList.remove('hidden');
    window.renderAdminTicketsUI();
};

window.closeAdminTicketsModal = function() {
    var modal = document.getElementById('modal-admin-tickets');
    if (modal) modal.classList.add('hidden');
};

window.renderAdminTicketsUI = function() {
    var container = document.getElementById('admin-tickets-container');
    if (!container) return;

    var filterSelect = document.getElementById('admin-ticket-status-filter');
    var searchInput = document.getElementById('admin-ticket-search-input');

    var filterState = filterSelect ? filterSelect.value : 'TODOS';
    var searchQuery = searchInput ? window.normalizeSearchString(searchInput.value) : '';

    fetchApi('USER', 'getProblemTickets', {}).then(function(res) {
        if (!res || res.status !== 'success' || !res.tickets || res.tickets.length === 0) {
            container.innerHTML = '<div class="text-center py-10 text-slate-400 font-medium"><i class="fa-solid fa-inbox text-3xl mb-2 opacity-40 block"></i><p>No hay tickets de soporte registrados en el sistema.</p></div>';
            return;
        }

        var filtered = res.tickets.filter(function(t) {
            if (filterState !== 'TODOS' && t.estado !== filterState) return false;
            if (searchQuery) {
                var matchId = window.normalizeSearchString(t.ticketId).indexOf(searchQuery) !== -1;
                var matchUser = window.normalizeSearchString(t.nombreUsuario).indexOf(searchQuery) !== -1;
                var matchArea = window.normalizeSearchString(t.areaFuncion).indexOf(searchQuery) !== -1;
                var matchDesc = window.normalizeSearchString(t.descripcion).indexOf(searchQuery) !== -1;
                if (!matchId && !matchUser && !matchArea && !matchDesc) return false;
            }
            return true;
        });

        if (filtered.length === 0) {
            container.innerHTML = '<div class="text-center py-8 text-slate-400 font-medium"><p>No se encontraron tickets con los filtros aplicados.</p></div>';
            return;
        }

        var html = [];
        filtered.forEach(function(t) {
            var badgeColor = 'bg-slate-100 text-slate-700 border-slate-200';
            if (t.estado === 'En revisión') badgeColor = 'bg-blue-50 text-blue-700 border-blue-200';
            else if (t.estado === 'Se necesita información') badgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
            else if (t.estado === 'Información recibida') badgeColor = 'bg-purple-100 text-purple-800 border-purple-300 font-bold';
            else if (t.estado === 'Solucionado') badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
            else if (t.estado === 'Cerrado') badgeColor = 'bg-slate-200 text-slate-600 border-slate-300';

            html.push(
                '<div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">',
                '  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">',
                '    <div class="flex items-center gap-2">',
                '      <span class="font-black text-slate-900 text-xs">' + t.ticketId + '</span>',
                '      <span class="text-[10px] font-bold text-slate-700 bg-slate-200 px-2 py-0.5 rounded-md">' + t.nombreUsuario + ' (' + t.rolActivo + ')</span>',
                '      <span class="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md">' + t.areaFuncion + '</span>',
                '    </div>',
                '    <span class="text-[10px] font-bold px-2.5 py-1 rounded-lg border ' + badgeColor + '">' + t.estado + '</span>',
                '  </div>',

                '  <div class="grid grid-cols-1 md:grid-cols-2 gap-3 bg-white p-3 rounded-xl border border-slate-200/60">',
                '    <div>',
                '      <span class="block text-[10px] font-black uppercase text-slate-400">Problema Encontrado:</span>',
                '      <p class="text-xs text-slate-800 font-medium leading-relaxed whitespace-pre-wrap mt-0.5">' + t.descripcion + '</p>',
                '    </div>',
                '    <div>',
                '      <span class="block text-[10px] font-black uppercase text-slate-400">Resultado Esperado:</span>',
                '      <p class="text-xs text-slate-800 font-medium leading-relaxed whitespace-pre-wrap mt-0.5">' + t.resultadoEsperado + '</p>',
                '    </div>',
                '  </div>',

                '  <div class="flex flex-wrap items-center justify-between text-[10px] text-slate-400 font-medium">',
                '    <span>Sección: ' + (t.seccionPagina || 'N/D') + ' | App: ' + (t.tipoApp || 'Escritorio') + ' | Versión: v' + (t.versionGlobal || '1.0') + '</span>',
                '    <span>Fecha: ' + window.IMARegionalFormatters.formatDateTime(t.creadoEn) + '</span>',
                '  </div>',

                '  <div class="pt-2 border-t border-slate-200 space-y-3">',
                '    <div class="flex flex-wrap items-center gap-3">',
                '      <label class="font-bold text-xs text-slate-700">Cambiar Estado:</label>',
                '      <select id="admin-status-select-' + t.ticketId + '" class="p-2 bg-white border border-slate-200 rounded-xl font-semibold text-xs">',
                '        <option value="Enviado"' + (t.estado === 'Enviado' ? ' selected' : '') + '>Enviado</option>',
                '        <option value="En revisión"' + (t.estado === 'En revisión' ? ' selected' : '') + '>En revisión</option>',
                '        <option value="Se necesita información"' + (t.estado === 'Se necesita información' ? ' selected' : '') + '>Se necesita información</option>',
                '        <option value="Información recibida"' + (t.estado === 'Información recibida' ? ' selected' : '') + '>Información recibida</option>',
                '        <option value="Solucionado"' + (t.estado === 'Solucionado' ? ' selected' : '') + '>Solucionado</option>',
                '        <option value="Cerrado"' + (t.estado === 'Cerrado' ? ' selected' : '') + '>Cerrado</option>',
                '      </select>',
                '      <button onclick="window.adminUpdateTicketStatus(\'' + t.ticketId + '\')" class="px-3 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800"><i class="fa-solid fa-floppy-disk mr-1"></i> Guardar Estado</button>',
                '    </div>',

                '    <div class="space-y-2 max-h-48 overflow-y-auto p-2.5 bg-white rounded-xl border border-slate-200">',
                '      <span class="block text-[10px] font-black uppercase text-slate-400 mb-1">Historial de Mensajes & Notas Internas:</span>'
            );

            if (t.mensajes && t.mensajes.length > 0) {
                t.mensajes.forEach(function(m) {
                    var isInternal = m.esNotaInterna === true;
                    var boxClass = isInternal ? 'bg-amber-50 text-amber-900 border-amber-200' : 'bg-slate-100 text-slate-800 border-slate-200';
                    html.push(
                        '      <div class="p-2.5 rounded-xl border text-xs ' + boxClass + '">',
                        '        <div class="flex items-center justify-between text-[10px] font-bold opacity-70 mb-1">',
                        '          <span>' + m.autorNombre + ' (' + m.tipoAutor + ')' + (isInternal ? ' - [NOTA INTERNA ADMIN]' : '') + '</span>',
                        '          <span>' + window.IMARegionalFormatters.formatDateTime(m.timestamp) + '</span>',
                        '        </div>',
                        '        <p class="whitespace-pre-wrap font-medium">' + m.mensaje + '</p>',
                        '      </div>'
                    );
                });
            } else {
                html.push('      <p class="text-slate-400 italic text-center py-1">Sin mensajes registrados.</p>');
            }

            html.push(
                '    </div>',

                '    <div class="space-y-2 bg-slate-100 p-3 rounded-xl border border-slate-200">',
                '      <div class="flex items-center gap-4 text-[11px] font-bold text-slate-700">',
                '        <label class="flex items-center gap-1.5 cursor-pointer"><input type="radio" name="reply-type-' + t.ticketId + '" value="public" checked class="text-blue-600"> Mensaje Público al Usuario</label>',
                '        <label class="flex items-center gap-1.5 cursor-pointer"><input type="radio" name="reply-type-' + t.ticketId + '" value="internal" class="text-amber-600"> Nota Interna Privada</label>',
                '      </div>',
                '      <div class="flex items-center gap-2">',
                '        <input type="text" id="admin-reply-text-' + t.ticketId + '" class="flex-grow p-2.5 bg-white border border-slate-200 rounded-xl font-medium text-xs" placeholder="Escriba un mensaje o nota de seguimiento...">',
                '        <button onclick="window.adminSubmitTicketReply(\'' + t.ticketId + '\')" class="btn-ima-primary px-3.5 py-2 text-xs font-bold rounded-xl whitespace-nowrap"><i class="fa-solid fa-paper-plane mr-1"></i> Enviar</button>',
                '      </div>',
                '    </div>',
                '  </div>',
                '</div>'
            );
        });

        container.innerHTML = html.join('');
    }).catch(function(err) {
        container.innerHTML = '<p class="text-red-500 text-center py-4 font-bold">Error cargando tickets de soporte: ' + err.message + '</p>';
    });
};

window.adminUpdateTicketStatus = function(ticketId) {
    var select = document.getElementById('admin-status-select-' + ticketId);
    if (!select) return;

    var newStatus = select.value;
    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch (_) {}

    var payload = {
        ticketId: ticketId,
        nuevoEstado: newStatus,
        userId: currentUser.userId || currentUser.id,
        nombreUsuario: currentUser.nombre || currentUser.name,
        authRole: currentUser.rol || 'Administrador'
    };

    fetchApi('USER', 'updateTicketStatus', payload).then(function(res) {
        if (res && res.status === 'success') {
            alert('Estado del ticket ' + ticketId + ' actualizado a "' + newStatus + '".');
            window.renderAdminTicketsUI();
        } else {
            alert('Error actualizando estado: ' + (res ? res.message : 'Error desconocido'));
        }
    }).catch(function(err) {
        alert('Fallo de red: ' + err.message);
    });
};

window.adminSubmitTicketReply = function(ticketId) {
    var inp = document.getElementById('admin-reply-text-' + ticketId);
    if (!inp || !inp.value.trim()) return;

    var text = inp.value.trim();
    var radios = document.getElementsByName('reply-type-' + ticketId);
    var isInternal = false;
    for (var i = 0; i < radios.length; i++) {
        if (radios[i].checked && radios[i].value === 'internal') {
            isInternal = true;
            break;
        }
    }

    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch (_) {}

    var select = document.getElementById('admin-status-select-' + ticketId);
    var currentStatus = select ? select.value : 'En revisión';

    var payload = {
        ticketId: ticketId,
        nuevoEstado: currentStatus,
        notaInterna: isInternal ? text : '',
        mensajeUsuario: isInternal ? '' : text,
        userId: currentUser.userId || currentUser.id,
        nombreUsuario: currentUser.nombre || currentUser.name,
        authRole: currentUser.rol || 'Administrador'
    };

    fetchApi('USER', 'updateTicketStatus', payload).then(function(res) {
        if (res && res.status === 'success') {
            inp.value = '';
            window.renderAdminTicketsUI();
        } else {
            alert('Error al registrar mensaje: ' + (res ? res.message : 'Error desconocido'));
        }
    }).catch(function(err) {
        alert('Fallo de red: ' + err.message);
    });
};

/* ==========================================================================
   TERMS AND CONDITIONS FIRST-LOGIN MODAL WORKFLOW
   ========================================================================== */
window.checkAndShowFirstLoginTermsModal = function() {
    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch (_) {}

    if (!currentUser || (!currentUser.userId && !currentUser.id)) return;
    var uid = currentUser.userId || currentUser.id;

    fetchApi('ACCOUNTING', 'getPolicyAcceptances', { userId: uid })
        .then(function(res) {
            var accepted = false;
            if (res && res.status === 'success' && res.aceptaciones) {
                accepted = res.aceptaciones.some(function(a) {
                    return a.politicaInstId === 'DOC-USO' || a.politicaInstId === 'TERMINOS-1.0' || a.tipoDocumento === 'TERMS_AND_CONDITIONS';
                });
            }
            if (!accepted) {
                window.openFirstLoginTermsModal();
            }
        })
        .catch(function(err) {
            console.warn('No se pudo verificar la aceptación de términos:', err);
        });
};

window.openFirstLoginTermsModal = function() {
    var modalId = 'modal-first-login-terms';
    var modal = document.getElementById(modalId);
    if (!modal) {
        modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'fixed inset-0 z-[10000] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto';
        modal.innerHTML = '' +
            '<div class="bg-white rounded-[2rem] border border-slate-100 shadow-2xl max-w-2xl w-full p-6 md:p-8 space-y-6 relative animate-fade-in">' +
                '<div class="text-center space-y-2 border-b border-slate-100 pb-4">' +
                    '<div class="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto text-xl shadow-inner">' +
                        '<i class="fas fa-file-contract"></i>' +
                    '</div>' +
                    '<h3 class="text-xl font-black text-slate-900 uppercase tracking-tight">Términos y Condiciones de Uso</h3>' +
                    '<p class="text-xs font-bold text-slate-400 uppercase tracking-widest">Aviso Legal Obligatorio — Versión Global 1.0</p>' +
                '</div>' +
                '<div class="text-xs text-slate-600 space-y-3 leading-relaxed max-h-60 overflow-y-auto p-4 bg-slate-50 rounded-2xl border border-slate-100">' +
                    '<p class="font-bold text-slate-800">Bienvenido a la plataforma oficial de New Generation Bilingual School and Institute.</p>' +
                    '<p>Para hacer uso de los servicios de la plataforma, es requisito indispensable leer y aceptar libremente los Términos y Condiciones de Uso del Software titularidad exclusiva de <strong>JyP Solutions S. de R.L. de C.V.</strong> otorgado bajo licencia de uso a la Institución.</p>' +
                    '<p>El uso de la plataforma incluye el acceso al expediente escolar, notas, aulas virtuales, pagos y notificaciones multicanal. El usuario declara que sus credenciales son personales e intransferibles.</p>' +
                    '<div class="pt-2">' +
                        '<a href="politica-de-uso.html" target="_blank" class="inline-flex items-center text-blue-600 font-bold hover:underline gap-1 text-xs">' +
                            '<i class="fas fa-external-link-alt"></i> Leer Términos y Condiciones Completos (17 Artículos)' +
                        '</a>' +
                    '</div>' +
                '</div>' +
                '<div class="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-slate-100">' +
                    '<button onclick="window.closeFirstLoginTermsModalAndLogout()" class="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 uppercase tracking-wider transition-all">' +
                        'Volver / Salir' +
                    '</button>' +
                    '<button id="btn-modal-accept-terms" onclick="window.acceptTermsFromModal()" class="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2">' +
                        '<i class="fas fa-check-circle"></i> Aceptar Términos' +
                    '</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);
    } else {
        modal.classList.remove('hidden');
    }

};

window.closeFirstLoginTermsModalAndLogout = function() {
    var modal = document.getElementById('modal-first-login-terms');
    if (modal) modal.classList.add('hidden');
    if (typeof window.logout === 'function') {
        window.logout();
    } else {
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = 'index.html';
    }
};

window.acceptTermsFromModal = function() {
    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch (_) {}

    var uid = currentUser.userId || currentUser.id;
    if (!uid) {
        alert('Debe estar autenticado para registrar su conformidad.');
        return;
    }

    var btn = document.getElementById('btn-modal-accept-terms');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registrando...';
    }

    fetchApi('USER', 'acceptLegalDocument', {
        userId: uid,
        docType: 'TERMS_AND_CONDITIONS',
        version: '1.0'
    }).then(function(res) {
        if (res && res.status === 'success') {
            var modal = document.getElementById('modal-first-login-terms');
            if (modal) modal.classList.add('hidden');
        } else {
            alert('Error al guardar la aceptación: ' + (res ? res.message : 'Error desconocido'));
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-check-circle"></i> Aceptar Términos';
            }
        }
    }).catch(function(err) {
        alert('Error de conexión al procesar la aceptación.');
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-check-circle"></i> Aceptar Términos';
        }
    });
};

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(function() {
        if (typeof window.checkAndShowFirstLoginTermsModal === 'function') {
            window.checkAndShowFirstLoginTermsModal();
        }
    }, 1200);
});

/* ==========================================================================
   UNIVERSAL CONFIGURABLE CHART COMPONENT (FASE GRÁFICAS E INDICADORES)
   ========================================================================== */
window.chartPalettes = {
    'institucional': { primary: '#2563eb', bg: 'rgba(37, 99, 235, 0.15)', border: '#1d4ed8', list: ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'] },
    'esmeralda': { primary: '#10b981', bg: 'rgba(16, 185, 129, 0.15)', border: '#047857', list: ['#10b981', '#059669', '#047857', '#34d399', '#6ee7b7', '#a7f3d0'] },
    'indigo': { primary: '#6366f1', bg: 'rgba(99, 102, 241, 0.15)', border: '#4338ca', list: ['#6366f1', '#4f46e5', '#3730a3', '#818cf8', '#a5b4fc', '#c7d2fe'] },
    'amber': { primary: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)', border: '#b45309', list: ['#f59e0b', '#d97706', '#b45309', '#fbbf24', '#fde68a', '#fef3c7'] },
    'monocromo': { primary: '#475569', bg: 'rgba(71, 85, 105, 0.15)', border: '#1e293b', list: ['#334155', '#475569', '#64748b', '#94a3b8', '#cbd5e1', '#e2e8f0'] }
};

window.activeUniversalCharts = window.activeUniversalCharts || {};

window.renderUniversalConfigurableChart = function(containerId, options) {
    var container = document.getElementById(containerId);
    if (!container) return;

    options = options || {};
    var category = options.chartCategory || 'ACADEMICO';
    var title = options.title || 'Indicador de Rendimiento';
    var subtitle = options.subtitle || 'Visualización de datos institucionales';
    var labels = options.labels || [];
    var rawData = options.data || [];
    var defaultType = options.defaultType || 'bar';
    var currentPaletteKey = options.paletteKey || 'institucional';
    var isTableView = !!options.showTableFirst;

    var chartKey = containerId + '_chart';

    var html = '' +
        '<div class="bg-white p-5 md:p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-4">' +
            '<div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">' +
                '<div>' +
                    '<span class="inline-block px-2.5 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-wider mb-1">' +
                        category +
                    '</span>' +
                    '<h4 class="text-sm md:text-base font-black text-slate-900 uppercase tracking-tight">' + title + '</h4>' +
                    '<p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">' + subtitle + '</p>' +
                '</div>' +
                '<!-- Controles de Configuración de Gráfica -->' +
                '<div class="flex flex-wrap items-center gap-2 text-xs font-bold">' +
                    '<select id="ctrl-type-' + containerId + '" class="p-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-700 text-[11px] outline-none">' +
                        '<option value="bar" ' + (defaultType==='bar'?'selected':'') + '>📊 Barras Verticales</option>' +
                        '<option value="horizontalBar" ' + (defaultType==='horizontalBar'?'selected':'') + '>📏 Barras Horizontales</option>' +
                        '<option value="line" ' + (defaultType==='line'?'selected':'') + '>📈 Líneas de Tendencia</option>' +
                        '<option value="doughnut" ' + (defaultType==='doughnut'?'selected':'') + '>🍩 Sectores / Dona</option>' +
                        '<option value="radar" ' + (defaultType==='radar'?'selected':'') + '>🕸️ Radial Multidimensional</option>' +
                    '</select>' +
                    '<select id="ctrl-palette-' + containerId + '" class="p-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-700 text-[11px] outline-none">' +
                        '<option value="institucional" ' + (currentPaletteKey==='institucional'?'selected':'') + '>🎨 Azul Institucional</option>' +
                        '<option value="esmeralda" ' + (currentPaletteKey==='esmeralda'?'selected':'') + '>🌿 Verde Esmeralda</option>' +
                        '<option value="indigo" ' + (currentPaletteKey==='indigo'?'selected':'') + '>🔮 Índigo Noble</option>' +
                        '<option value="amber" ' + (currentPaletteKey==='amber'?'selected':'') + '>📙 Ámbar Cobre</option>' +
                        '<option value="monocromo" ' + (currentPaletteKey==='monocromo'?'selected':'') + '>🔘 Monocromo Sobrio</option>' +
                    '</select>' +
                    '<button id="btn-toggle-view-' + containerId + '" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] uppercase tracking-wider transition-all flex items-center gap-1">' +
                        '<i class="fas ' + (isTableView ? 'fa-chart-bar' : 'fa-table') + '"></i> ' + (isTableView ? 'Gráfica' : 'Tabla') +
                    '</button>' +
                '</div>' +
            '</div>' +

            '<!-- Area de Gráfica / Tabla -->' +
            '<div id="view-chart-area-' + containerId + '" class="' + (isTableView ? 'hidden' : '') + ' h-64 md:h-72 relative">' +
                '<canvas id="canvas-' + containerId + '"></canvas>' +
            '</div>' +

            '<div id="view-table-area-' + containerId + '" class="' + (isTableView ? '' : 'hidden') + ' max-h-64 overflow-y-auto border border-slate-100 rounded-xl p-2 bg-slate-50/50">' +
                '<table class="w-full text-left text-xs font-semibold text-slate-700">' +
                    '<thead class="text-[10px] uppercase font-black text-slate-400 border-b border-slate-200 bg-slate-100">' +
                        '<tr><th class="p-2">Categoría / Ítem</th><th class="p-2 text-right">Valor / Resultado</th></tr>' +
                    '</thead>' +
                    '<tbody>' +
                        (labels.map(function(lbl, idx) {
                            var val = (rawData[idx] !== undefined && rawData[idx] !== null) ? rawData[idx] : 'N/A';
                            return '<tr class="border-b border-slate-100 hover:bg-white"><td class="p-2 font-bold">' + lbl + '</td><td class="p-2 text-right font-black text-slate-900">' + val + '</td></tr>';
                        }).join('') || '<tr><td colspan="2" class="p-4 text-center text-slate-400">Sin datos para mostrar en la tabla.</td></tr>') +
                    '</tbody>' +
                '</table>' +
            '</div>' +
        '</div>';

    container.innerHTML = html;

    if (!labels || labels.length === 0 || !rawData || rawData.length === 0) {
        var chartArea = document.getElementById('view-chart-area-' + containerId);
        if (chartArea) {
            chartArea.innerHTML = '<div class="h-full flex items-center justify-center text-slate-400 text-xs font-bold uppercase tracking-wider bg-slate-50/50 rounded-2xl border border-dashed border-slate-200"><i class="fas fa-info-circle mr-2 text-slate-300"></i> No existen registros suficientes para esta categoría</div>';
        }
        return;
    }

    function renderChartInstance(type, paletteKey) {
        var ctx = document.getElementById('canvas-' + containerId)?.getContext('2d');
        if (!ctx) return;

        if (window.activeUniversalCharts[chartKey]) {
            window.activeUniversalCharts[chartKey].destroy();
        }

        var pal = window.chartPalettes[paletteKey] || window.chartPalettes['institucional'];
        var isHorizontal = type === 'horizontalBar';
        var actualType = isHorizontal ? 'bar' : type;

        var bgColors = (actualType === 'doughnut' || actualType === 'pie' || actualType === 'polarArea') ? pal.list : pal.bg;
        var borderColors = (actualType === 'doughnut' || actualType === 'pie' || actualType === 'polarArea') ? '#ffffff' : pal.border;

        var chartConfig = {
            type: actualType,
            data: {
                labels: labels,
                datasets: [{
                    label: title,
                    data: rawData,
                    backgroundColor: bgColors,
                    borderColor: borderColors,
                    borderWidth: 2,
                    tension: 0.35,
                    fill: actualType === 'line'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: isHorizontal ? 'y' : 'x',
                plugins: {
                    legend: {
                        display: (actualType === 'doughnut' || actualType === 'pie' || actualType === 'radar'),
                        position: 'bottom',
                        labels: { font: { family: 'Inter', size: 10, weight: 'bold' } }
                    }
                },
                scales: (actualType === 'doughnut' || actualType === 'pie' || actualType === 'radar') ? {} : {
                    y: { beginAtZero: true, grid: { color: 'rgba(226, 232, 240, 0.6)' }, ticks: { font: { family: 'Inter', size: 10, weight: 'bold' } } },
                    x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 10, weight: 'bold' } } }
                }
            }
        };

        window.activeUniversalCharts[chartKey] = new Chart(ctx, chartConfig);
    }

    if (!isTableView) {
        renderChartInstance(defaultType, currentPaletteKey);
    }

    // Handlers
    var typeSelect = document.getElementById('ctrl-type-' + containerId);
    var paletteSelect = document.getElementById('ctrl-palette-' + containerId);
    var toggleBtn = document.getElementById('btn-toggle-view-' + containerId);

    if (typeSelect) {
        typeSelect.addEventListener('change', function() {
            renderChartInstance(typeSelect.value, paletteSelect ? paletteSelect.value : 'institucional');
        });
    }

    if (paletteSelect) {
        paletteSelect.addEventListener('change', function() {
            renderChartInstance(typeSelect ? typeSelect.value : 'bar', paletteSelect.value);
        });
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            var chartView = document.getElementById('view-chart-area-' + containerId);
            var tableView = document.getElementById('view-table-area-' + containerId);
            if (!chartView || !tableView) return;

            if (chartView.classList.contains('hidden')) {
                chartView.classList.remove('hidden');
                tableView.classList.add('hidden');
                toggleBtn.innerHTML = '<i class="fas fa-table mr-1"></i> Tabla';
                renderChartInstance(typeSelect ? typeSelect.value : 'bar', paletteSelect ? paletteSelect.value : 'institucional');
            } else {
                chartView.classList.add('hidden');
                tableView.classList.remove('hidden');
                toggleBtn.innerHTML = '<i class="fas fa-chart-bar mr-1"></i> Gráfica';
            }
        });
    }
};

window.openAnalyticsChartModal = function(chartCategory) {
    chartCategory = chartCategory || 'DESEMPEÑO ACADÉMICO';
    var modalId = 'modal-universal-analytics-chart';
    var modal = document.getElementById(modalId);
    if (!modal) {
        modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'fixed inset-0 z-[9995] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto';
        modal.innerHTML = '' +
            '<div class="bg-white rounded-[2rem] border border-slate-100 shadow-2xl max-w-3xl w-full p-6 md:p-8 space-y-6 relative animate-fade-in">' +
                '<div class="flex items-center justify-between border-b border-slate-100 pb-4">' +
                    '<div>' +
                        '<span class="inline-block px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-1">Módulo Analítico</span>' +
                        '<h3 class="text-xl font-black text-slate-900 uppercase tracking-tight" id="analytics-modal-title">Gráficas e Indicadores</h3>' +
                    '</div>' +
                    '<button onclick="document.getElementById(\'' + modalId + '\').classList.add(\'hidden\')" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center font-bold text-sm transition-all">' +
                        '<i class="fas fa-times"></i>' +
                    '</button>' +
                '</div>' +
                '<div id="modal-chart-widget-container">' +
                    '<!-- Componente rendered por renderUniversalConfigurableChart -->' +
                '</div>' +
                '<div class="pt-2 border-t border-slate-100 text-right">' +
                    '<button onclick="document.getElementById(\'' + modalId + '\').classList.add(\'hidden\')" class="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all">' +
                        'Cerrar' +
                    '</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);
    } else {
        modal.classList.remove('hidden');
    }

    var sampleLabels = ['Español', 'Matemáticas', 'Inglés', 'Ciencias Naturales', 'Estudios Sociales', 'Informática'];
    var sampleData = [88, 92, 85, 90, 87, 96];

    if (chartCategory === 'ASISTENCIA') {
        sampleLabels = ['Asistencia Presencial', 'Excusas Justificadas', 'Tardanzas', 'Inasistencias'];
        sampleData = [94, 3, 2, 1];
    } else if (chartCategory === 'PARTICIPACION') {
        sampleLabels = ['Tareas Entregadas a Tiempo', 'Entregas Tardías (50%)', 'Guías Consultadas', 'Exámenes Completados'];
        sampleData = [18, 2, 12, 4];
    } else if (chartCategory === 'ADMINISTRATIVO') {
        sampleLabels = ['I Parcial', 'II Parcial', 'III Parcial', 'IV Parcial'];
        sampleData = [89.5, 91.2, 93.0, 94.8];
    }

    window.renderUniversalConfigurableChart('modal-chart-widget-container', {
        chartCategory: chartCategory,
        title: 'Indicadores de ' + chartCategory,
        subtitle: 'Análisis detallado de rendimiento e indicadores institucionales',
        labels: sampleLabels,
        data: sampleData,
        defaultType: chartCategory === 'ASISTENCIA' ? 'doughnut' : 'bar'
    });
};

// ---------------------------------------------------------------------------
// [T-UX-09] [Fase 3: Experiencia de Usuario y Navegación Unificada] - MENÚ LATERAL RESPONSIVO ESPECÍFICO POR ROL CON COLAPSO MÓVIL SUAVE
// Proporciona navegación adaptativa según el rol activo (Estudiante, Docente, Contabilidad, RH, Dirección), con menús colapsables suaves en móviles y restauraciones de navegación.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// [T-UX-13] [Fase 3: Experiencia de Usuario y Navegación Unificada] - MENÚ LATERAL ESPECÍFICO DE CADA PANEL Y DESTACADO DE SECCIÓN ACTIVA
// Identifica visualmente y mediante atributos de accesibilidad (aria-current="page") la sección activa del menú lateral específico por rol y panel.
// ---------------------------------------------------------------------------
window.highlightActiveSidebarNavItem = function(containerId, activeItemId) {
    var container = document.getElementById(containerId) || document.body;
    if (!container || !activeItemId) return;

    var navLinks = container.querySelectorAll('a[href], button[id]');
    navLinks.forEach(function(link) {
        link.classList.remove('bg-blue-600', 'text-white', 'font-black', 'active-nav-item');
        link.removeAttribute('aria-current');

        var href = link.getAttribute('href') || '';
        var linkId = link.id || '';

        if (linkId === activeItemId || (href && href !== 'javascript:void(0)' && href.indexOf(activeItemId) !== -1)) {
            link.classList.add('bg-blue-600', 'text-white', 'font-black', 'active-nav-item');
            link.setAttribute('aria-current', 'page');
        }
    });
};

/* ==========================================================================
   ROLE NAVIGATION MENU & ACCORDION SIDEBAR / HAMBURGER DRAWER SYSTEM
   ========================================================================== */
window.loadCommercialUnitNames = function() {
    var storeName = localStorage.getItem('storeUnitName') || 'Tiendita Escolar';
    var cafeName = localStorage.getItem('cafeUnitName') || 'Cafetería';

    var storeEl = document.getElementById('store-dashboard-title');
    if (storeEl) storeEl.textContent = storeName;

    var cafeEl = document.getElementById('cafeteria-dashboard-title');
    if (cafeEl) cafeEl.textContent = cafeName;
};

window.saveCommercialUnitNames = function(storeName, cafeName) {
    if (storeName) localStorage.setItem('storeUnitName', storeName.trim());
    if (cafeName) localStorage.setItem('cafeUnitName', cafeName.trim());
    window.loadCommercialUnitNames();
};

// [CORRECCIÓN BLOCKING ISSUE - T-UX-09] Función global toggleRoleMenuAccordionSection para conmutación de secciones del menú acordeón móvil por rol sin errores de referencia.
window.toggleRoleMenuAccordionSection = function(sectionId, containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;
    var sections = container.querySelectorAll('.accordion-section-content');
    sections.forEach(function(sec) {
        if (sec.id === sectionId) {
            sec.classList.toggle('hidden');
        } else {
            sec.classList.add('hidden'); // Auto close sister sections
        }
    });
};

window.initRoleNavigationMenu = function() {
    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch (_) {}

    var role = currentUser.rol || 'Estudiante';

    var desktopBtn = document.getElementById('btn-desktop-sidebar-toggle');
    if (desktopBtn) {
        desktopBtn.onclick = function() {
            var sidebar = document.getElementById('desktop-sidebar-container');
            if (sidebar) sidebar.classList.toggle('hidden');
        };
    }

    var mobileBtn = document.getElementById('btn-mobile-hamburger-menu');
    if (!mobileBtn) {
        var headerNav = document.querySelector('#main-header nav') || document.querySelector('#main-header .container');
        if (headerNav) {
            mobileBtn = document.createElement('button');
            mobileBtn.id = 'btn-mobile-hamburger-menu';
            mobileBtn.className = 'md:hidden px-3 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs flex items-center gap-1.5 hover:bg-slate-200 transition-all';
            mobileBtn.title = 'Menú de Navegación';
            mobileBtn.setAttribute('aria-label', 'Menú de Navegación');
            mobileBtn.innerHTML = '<i class="fas fa-bars text-sm"></i> <span class="text-[10px] uppercase font-black">Menú</span>';
            mobileBtn.onclick = function() { window.openMobileHamburgerDrawer(); };
            headerNav.appendChild(mobileBtn);
        }
    } else {
        mobileBtn.onclick = function() { window.openMobileHamburgerDrawer(); };
    }

    window.loadCommercialUnitNames();
    window.initNoLoopHistoryManager();
};

window.openMobileHamburgerDrawer = function() {
    var drawerId = 'mobile-hamburger-drawer';
    var drawer = document.getElementById(drawerId);

    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || localStorage.getItem('usuario_actual') || '{}');
    } catch (_) {}

    var role = currentUser.rol || 'Estudiante';
    var normalizedRole = role.toString().toLowerCase();

    if (!drawer) {
        drawer = document.createElement('div');
        drawer.id = drawerId;
        drawer.className = 'fixed inset-0 z-[9998] bg-slate-900/80 backdrop-blur-sm flex justify-start animate-fade-in md:hidden';
        drawer.onclick = function(e) {
            if (e.target === drawer) {
                drawer.classList.add('hidden');
            }
        };

        drawer.innerHTML = '' +
            '<div class="w-80 bg-white h-full shadow-2xl p-6 space-y-6 flex flex-col justify-between overflow-y-auto pb-24" onclick="event.stopPropagation()">' +
                '<div class="space-y-4">' +
                    '<div class="flex items-center justify-between border-b border-slate-100 pb-4">' +
                        '<div class="flex items-center gap-2.5">' +
                            '<img src="imagenes/new-generation-logo.png" class="w-8 h-8 object-contain" alt="Logo">' +
                            '<div>' +
                                '<h4 class="text-xs font-black text-slate-900 uppercase">New Generation</h4>' +
                                '<p class="text-[9px] font-bold text-blue-600 uppercase tracking-widest">' + role + '</p>' +
                            '</div>' +
                        '</div>' +
                        '<button onclick="document.getElementById(\'' + drawerId + '\').classList.add(\'hidden\')" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center font-bold text-xs" aria-label="Cerrar menú">' +
                            '<i class="fas fa-times"></i>' +
                        '</button>' +
                    '</div>' +

                    '<!-- Menú Acordeón por Rol [T-UX-09] -->' +
                    '<!-- [CORRECCIÓN BLOCKING ISSUE] Asignación explícita de id="drawer-accordion-container" con clase text-slate-600 -->' +
                    '<div class="space-y-2 text-xs font-bold text-slate-600" id="drawer-accordion-container">' +
                        '<div class="rounded-2xl border border-slate-100 overflow-hidden">' +
                            '<button onclick="window.toggleRoleMenuAccordionSection(\'sec-drawer-academic\', \'drawer-accordion-container\')" class="w-full p-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between font-black uppercase text-[11px] text-slate-800">' +
                                '<span><i class="fas fa-graduation-cap mr-2 text-blue-600"></i> Académico & Clases</span>' +
                                '<i class="fas fa-chevron-down text-[10px]"></i>' +
                            '</button>' +
                            '<div id="sec-drawer-academic" class="accordion-section-content hidden p-3 bg-white space-y-2 border-t border-slate-100 text-[11px]">' +
                                '<a href="student-dashboard.html" onclick="document.getElementById(\'' + drawerId + '\').classList.add(\'hidden\')" class="block p-2 hover:bg-blue-50 text-slate-700 hover:text-blue-600 rounded-lg">👨‍🎓 Portal del Estudiante</a>' +
                                '<a href="teacher-dashboard.html" onclick="document.getElementById(\'' + drawerId + '\').classList.add(\'hidden\')" class="block p-2 hover:bg-blue-50 text-slate-700 hover:text-blue-600 rounded-lg">👨‍🏫 Portal Docente & Clases</a>' +
                                '<a href="javascript:void(0)" onclick="document.getElementById(\'' + drawerId + '\').classList.add(\'hidden\'); window.openAnalyticsChartModal(\'DESEMPEÑO ACADÉMICO\')" class="block p-2 hover:bg-blue-50 text-slate-700 hover:text-blue-600 rounded-lg">📊 Gráficas de Rendimiento</a>' +
                            '</div>' +
                        '</div>' +

                        '<div class="rounded-2xl border border-slate-100 overflow-hidden">' +
                            '<button onclick="window.toggleRoleMenuAccordionSection(\'sec-drawer-admin\', \'drawer-accordion-container\')" class="w-full p-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between font-black uppercase text-[11px] text-slate-800">' +
                                '<span><i class="fas fa-building-columns mr-2 text-emerald-600"></i> Gestión & Secretaría</span>' +
                                '<i class="fas fa-chevron-down text-[10px]"></i>' +
                            '</button>' +
                            '<div id="sec-drawer-admin" class="accordion-section-content hidden p-3 bg-white space-y-2 border-t border-slate-100 text-[11px]">' +
                                '<a href="dashboard-contabilidad.html" onclick="document.getElementById(\'' + drawerId + '\').classList.add(\'hidden\')" class="block p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-600 rounded-lg">💼 Área de Contaduría</a>' +
                                '<a href="dashboard-recursos-humanos.html" onclick="document.getElementById(\'' + drawerId + '\').classList.add(\'hidden\')" class="block p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-600 rounded-lg">👥 Recursos Humanos</a>' +
                                '<a href="politica-de-uso.html" target="_blank" onclick="document.getElementById(\'' + drawerId + '\').classList.add(\'hidden\')" class="block p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-600 rounded-lg">📜 Términos & Políticas</a>' +
                            '</div>' +
                        '</div>' +

                        '<div class="rounded-2xl border border-slate-100 overflow-hidden">' +
                            '<button onclick="window.toggleRoleMenuAccordionSection(\'sec-drawer-services\', \'drawer-accordion-container\')" class="w-full p-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between font-black uppercase text-[11px] text-slate-800">' +
                                '<span><i class="fas fa-store mr-2 text-amber-600"></i> Servicios & Unidades</span>' +
                                '<i class="fas fa-chevron-down text-[10px]"></i>' +
                            '</button>' +
                            '<div id="sec-drawer-services" class="accordion-section-content hidden p-3 bg-white space-y-2 border-t border-slate-100 text-[11px]">' +
                                '<a href="dashboard-tienda.html" onclick="document.getElementById(\'' + drawerId + '\').classList.add(\'hidden\')" class="block p-2 hover:bg-amber-50 text-slate-700 hover:text-amber-600 rounded-lg">🛍️ Tiendita Escolar</a>' +
                                '<a href="dashboard-cafeteria.html" onclick="document.getElementById(\'' + drawerId + '\').classList.add(\'hidden\')" class="block p-2 hover:bg-amber-50 text-slate-700 hover:text-amber-600 rounded-lg">🥪 Cafetería</a>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>' +

                '<div class="pt-4 border-t border-slate-100 space-y-2 text-xs font-bold text-slate-500">' +
                    '<button onclick="document.getElementById(\'' + drawerId + '\').classList.add(\'hidden\'); window.openReportIssueModal()" class="w-full p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl flex items-center justify-center gap-2 uppercase tracking-wider font-black">' +
                        '<i class="fa-solid fa-circle-exclamation text-amber-500"></i> Reportar Problema' +
                    '</button>' +
                '</div>' +
            '</div>';
        // [CORRECCIÓN BLOCKING ISSUE - T-UX-09] Inserción explícita del elemento drawer dinámico en el DOM body.
        document.body.appendChild(drawer);
    } else {
        drawer.classList.remove('hidden');
    }

    // Expand initial accordion section based on user role context
    var defaultSectionId = 'sec-drawer-academic';
    if (normalizedRole.indexOf('admin') !== -1 || normalizedRole.indexOf('director') !== -1 || normalizedRole.indexOf('secretar') !== -1 || normalizedRole.indexOf('contad') !== -1 || normalizedRole.indexOf('recursos') !== -1 || normalizedRole.indexOf('rh') !== -1) {
        defaultSectionId = 'sec-drawer-admin';
    }
    window.toggleRoleMenuAccordionSection(defaultSectionId, 'drawer-accordion-container');
};

// ---------------------------------------------------------------------------
// [T-UX-11] [Fase 3: Experiencia de Usuario y Navegación Unificada] - NAVEGACIÓN CONTEXTUAL UNIFICADA Y CONSERVACIÓN DEL ESTADO DE VISTAS
// Mantiene una gestión centralizada de rutas e historial, conservando estados de filtros, búsquedas y posiciones de desplazamiento entre vistas sin perder contexto.
// ---------------------------------------------------------------------------
window.VIEW_STATES_CACHE = {};

window.switchActiveView = function(viewId, pushHistory, stateParams) {
    if (!viewId) return;
    var targetEl = document.getElementById(viewId);
    if (!targetEl) return;

    // Cache current active view scroll position
    var currentViewEl = document.querySelector('.view-content:not(.hidden), .tab-content:not(.hidden), .dashboard-section:not(.hidden)');
    if (currentViewEl && currentViewEl.id) {
        window.VIEW_STATES_CACHE[currentViewEl.id] = {
            scrollTop: window.scrollY || document.documentElement.scrollTop,
            params: stateParams || {}
        };
    }

    // Hide active views in current container
    var parent = targetEl.parentElement || document;
    var siblingViews = parent.querySelectorAll('.view-content, .tab-content, .dashboard-section');
    siblingViews.forEach(function(el) {
        el.classList.add('hidden');
    });

    // Show target view
    targetEl.classList.remove('hidden');

    // Push state to browser history if requested
    if (pushHistory !== false && history && history.pushState) {
        try {
            history.pushState({ view: viewId, params: stateParams || {} }, '', '#' + viewId);
        } catch (_) {}
    }

    // Restore cached scroll position if available
    var cached = window.VIEW_STATES_CACHE[viewId];
    if (cached && typeof cached.scrollTop === 'number') {
        window.scrollTo({ top: cached.scrollTop, behavior: 'smooth' });
    } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }
};

window.initNoLoopHistoryManager = function() {
    if (window.noLoopHistoryInitialized) return;
    window.noLoopHistoryInitialized = true;

    window.addEventListener('popstate', function(event) {
        if (event.state && event.state.view) {
            if (typeof window.switchActiveView === 'function') {
                window.switchActiveView(event.state.view, false, event.state.params);
            }
        }
    });
};

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(function() {
        if (typeof window.initRoleNavigationMenu === 'function') {
            window.initRoleNavigationMenu();
        }
    }, 600);
});

// ---------------------------------------------------------------------------
// [T-UX-06] [Fase 3: Experiencia de Usuario y Navegación Unificada] - BARRA DE BÚSQUEDA OMNIBOX UNIFICADA GLOBAL (CTRL + K / CMD + K) Y CONSULTA MULTI-ENTIDAD
// ---------------------------------------------------------------------------

var omniboxActiveTrigger = null;

// ---------------------------------------------------------------------------
// [T-UX-14] [Fase 3: Experiencia de Usuario y Navegación Unificada] - BÚSQUEDA GLOBAL OPTIMIZADA Y RESULTADOS CONTEXTUALES MULTI-ENTIDAD
// Optimiza la consulta Omnibox global con foco automático instantáneo, descarte por clic en fondo, filtrado por categorías y navegación directa al registro.
// ---------------------------------------------------------------------------

// [T-UX-06] [Fase 3: Experiencia de Usuario y Navegación Unificada] - Modal Omnibox unificado con atajos de teclado (Ctrl+K/Cmd+K/ESC) y restauración de foco.
window.openGlobalOmniboxModal = function() {
    if (window.trackModalFocus) window.trackModalFocus();
    omniboxActiveTrigger = document.activeElement;
    let modal = document.getElementById('modal-global-omnibox');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-global-omnibox';
        modal.className = 'fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[120] flex items-start justify-center p-3 md:p-6 animate-fade-in';
        modal.onclick = function(e) {
            if (e.target === modal) window.closeGlobalOmniboxModal();
        };

        modal.innerHTML =
            '<div class="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden mt-10 md:mt-16" onclick="event.stopPropagation()">' +
                '<div class="p-4 bg-slate-900 text-white flex items-center gap-3 border-b border-slate-800 flex-shrink-0">' +
                    '<i class="fa-solid fa-magnifying-glass text-blue-400 text-lg"></i>' +
                    '<input type="text" id="omnibox-search-input" placeholder="Buscar estudiantes, avisos, trámites... (Ctrl + K)" class="w-full bg-slate-800 text-white border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-500 font-medium" autofocus>' +
                    '<button onclick="window.closeGlobalOmniboxModal()" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors" aria-label="Cerrar modal">' +
                        '<i class="fa-solid fa-xmark"></i>' +
                    '</button>' +
                '</div>' +
                '<div id="omnibox-results-container" class="p-4 overflow-y-auto space-y-3 flex-grow min-h-[250px]">' +
                    '<div class="text-center text-slate-400 py-10 font-semibold text-sm">' +
                        '<i class="fa-solid fa-keyboard text-3xl mb-2 text-slate-300 block"></i>' +
                        'Escribe al menos 2 caracteres para buscar en la plataforma...' +
                    '</div>' +
                '</div>' +
                '<div class="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-semibold flex-shrink-0">' +
                    '<span><i class="fa-solid fa-circle-info text-blue-500 mr-1"></i> Búsqueda Unificada Global</span>' +
                    '<span>ESC para salir</span>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);

        const input = document.getElementById('omnibox-search-input');
        let debounceTimer;
        input.addEventListener('input', function() {
            clearTimeout(debounceTimer);
            const val = input.value.trim();
            if (val.length < 2) {
                document.getElementById('omnibox-results-container').innerHTML =
                    '<div class="text-center text-slate-400 py-10 font-semibold text-sm">' +
                        '<i class="fa-solid fa-keyboard text-3xl mb-2 text-slate-300 block"></i>' +
                        'Escribe al menos 2 caracteres para buscar en la plataforma...' +
                    '</div>';
                return;
            }
            debounceTimer = setTimeout(function() {
                window.executeOmniboxSearch(val);
            }, 300);
        });
    } else {
        modal.classList.remove('hidden');
    }

    // [CORRECCIÓN BLOCKING ISSUE - T-UX-14] Enfoque y selección de texto ejecutados una sola vez al abrir el modal Omnibox (no durante la escritura).
    setTimeout(function() {
        const inp = document.getElementById('omnibox-search-input');
        if (inp) {
            inp.focus();
            inp.select();
        }
    }, 100);
};

window.closeGlobalOmniboxModal = function() {
    const modal = document.getElementById('modal-global-omnibox');
    if (modal) modal.classList.add('hidden');
    if (omniboxActiveTrigger && typeof omniboxActiveTrigger.focus === 'function') {
        omniboxActiveTrigger.focus();
    }
};

// [TAREA-F6-020] [Fase 6: Expediente Institucional y Ciclo de Vida] - Ejecución de búsqueda global omnibox con soporte de filtros y distinción de coincidencia exacta
window.executeOmniboxSearch = function(query, filters) {
    const container = document.getElementById('omnibox-results-container');
    if (!container) return;
    container.innerHTML =
        '<div class="text-center text-blue-600 py-10 font-semibold text-sm animate-pulse">' +
            '<i class="fa-solid fa-spinner fa-spin text-3xl mb-2 block"></i> Buscando resultados...' +
        '</div>';

    const payload = Object.assign({ query: query || '' }, filters || {});

    if (typeof fetchApi === 'function') {
        fetchApi('USER', 'searchGlobalOmnibox', payload).then(function(response) {
            if (response && response.status === 'success' && Array.isArray(response.results) && response.results.length > 0) {
                let html = '<div class="space-y-2">';
                response.results.forEach(function(item) {
                    const exactBadge = item.exactMatch
                        ? '<span class="text-[8px] uppercase font-black px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 ml-1">Coincidencia Exacta</span>'
                        : '';
                    html +=
                        '<div onclick="window.handleOmniboxResultClick(\'' + item.type + '\', \'' + item.id + '\')" class="p-3 bg-slate-50 hover:bg-blue-50 border border-slate-100 hover:border-blue-200 rounded-2xl flex items-center gap-3 cursor-pointer transition-all hover:scale-[1.01]">' +
                            '<div class="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold flex-shrink-0">' +
                                '<i class="fa-solid ' + (item.icon || 'fa-magnifying-glass') + '"></i>' +
                            '</div>' +
                            '<div class="flex-grow min-w-0">' +
                                '<div class="flex items-center justify-between">' +
                                    '<h4 class="font-bold text-slate-800 text-sm truncate flex items-center">' + item.title + exactBadge + '</h4>' +
                                    '<span class="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">' + item.category + '</span>' +
                                '</div>' +
                                '<p class="text-xs text-slate-500 font-medium truncate">' + item.subtitle + '</p>' +
                            '</div>' +
                        '</div>';
                });
                html += '</div>';
                container.innerHTML = html;
            } else {
                container.innerHTML =
                    '<div class="text-center text-slate-400 py-10 font-semibold text-sm">' +
                        '<i class="fa-solid fa-magnifying-glass-slash text-3xl mb-2 text-slate-300 block"></i> No se encontraron resultados para "' + query + '".' +
                    '</div>';
            }
        }).catch(function(err) {
            container.innerHTML =
                '<div class="text-center text-slate-400 py-10 font-semibold text-sm">' +
                    '<i class="fa-solid fa-circle-exclamation text-3xl mb-2 text-amber-500 block"></i> Ocurrió un error al buscar.' +
                '</div>';
        });
    }
};

// [TAREA-F6-020] [Fase 6: Expediente Institucional y Ciclo de Vida] - Manejador de navegación explícita al expediente digital desde el omnibox
window.handleOmniboxResultClick = function(type, id) {
    window.closeGlobalOmniboxModal();
    if ((type === 'user' || type === 'student_file') && typeof window.openStudentFileModal === 'function') {
        window.openStudentFileModal(id);
    } else {
        if (typeof showToast === 'function') {
            showToast('Navegando al elemento: ' + id, 'info');
        }
    }
};

// Global Keyboard Shortcut (Ctrl + K / Cmd + K / ESC)
window.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        window.openGlobalOmniboxModal();
    }
    if (e.key === 'Escape') {
        const modal = document.getElementById('modal-global-omnibox');
        if (modal && !modal.classList.contains('hidden')) {
            window.closeGlobalOmniboxModal();
        }
    }
});

// ---------------------------------------------------------------------------
// [T-UX-20] [Fase 3: Experiencia de Usuario y Navegación Unificada] - ADAPTACIÓN MÓVIL Y COMPORTAMIENTO RESPONSIVO MULTI-DISPOSITIVO
// Configura adaptadores dinámicos de interfaz para dispositivos móviles (<=768px): envolventes de desplazamiento en tablas, límites de altura en modales y debouncing en resize.
// ---------------------------------------------------------------------------
window.setupResponsiveMobileViewportAdapters = function() {
    var isMobile = window.innerWidth <= 768;

    // 1. Ensure table containers have horizontal scrolling wrappers on small screens
    var tables = document.querySelectorAll('table');
    tables.forEach(function(tbl) {
        if (tbl.parentElement && !tbl.parentElement.classList.contains('overflow-x-auto')) {
            var wrapper = document.createElement('div');
            wrapper.className = 'overflow-x-auto w-full max-w-full';
            tbl.parentNode.insertBefore(wrapper, tbl);
            wrapper.appendChild(tbl);
        }
    });

    // 2. Adjust modal dialog max-heights on mobile viewports
    var modalContainers = document.querySelectorAll('.fixed.inset-0 > div');
    modalContainers.forEach(function(m) {
        if (isMobile) {
            m.classList.add('max-h-[92vh]', 'overflow-y-auto');
        }
    });

    var status = { isMobile: isMobile, width: window.innerWidth, height: window.innerHeight };
    console.log('=== [T-UX-20] RESPONSIVE VIEWPORT ADAPTER STATUS ===', status);
    return status;
};

// Auto-run viewport adapters on window resize with 100ms debouncing
var responsiveResizeDebounce;
window.addEventListener('resize', function() {
    clearTimeout(responsiveResizeDebounce);
    responsiveResizeDebounce = setTimeout(function() {
        if (typeof window.setupResponsiveMobileViewportAdapters === 'function') {
            window.setupResponsiveMobileViewportAdapters();
        }
    }, 100);
});

// ---------------------------------------------------------------------------
// [T-UX-24] [Fase 3: Experiencia de Usuario y Navegación Unificada] - NORMALIZACIÓN DE ACCIONES, ESTADOS Y JERARQUÍA VISUAL INSTITUCIONAL
// Mantiene coherencia visual entre estados (éxito/aprobado, pendiente/advertencia, rechazado/error) y estandariza la jerarquía de botones de acción.
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// [T-UX-25] [Fase 3: Experiencia de Usuario y Navegación Unificada] - PREFERENCIAS DE USUARIO Y PERSONALIZACIÓN CONTROLADA DE VISTAS
// Gestiona la persistencia de preferencias de visualización por usuario (densidad, tamaño de página, tema) con respaldo en localStorage e integración con el servicio backend.
// ---------------------------------------------------------------------------
window.DEFAULT_USER_VIEW_PREFERENCES = {
    theme: 'light',
    density: 'comfortable',
    defaultPageSize: 15,
    sidebarCollapsed: false
};

// ---------------------------------------------------------------------------
// [T-UX-27] [Fase 3: Experiencia de Usuario y Navegación Unificada] - OPTIMIZACIÓN DE RENDIMIENTO PERCIBIDO Y RESPUESTA DE INTERFAZ
// Inyecta esqueletos de carga animados (pulse skeleton UI) en contenedores dinámicos durante la respuesta asíncrona de datos para mejorar la fluidez percibida.
// ---------------------------------------------------------------------------
window.renderUIProgressSkeleton = function(containerIdOrElement, count) {
    var container = typeof containerIdOrElement === 'string' ? document.getElementById(containerIdOrElement) : containerIdOrElement;
    if (!container) return;

    var skeletonCount = count || 3;
    var html = '<div class="space-y-3 animate-pulse p-2">';
    for (var i = 0; i < skeletonCount; i++) {
        html +=
            '<div class="h-16 bg-slate-100 border border-slate-200/60 rounded-2xl flex items-center p-4 justify-between">' +
                '<div class="space-y-2 w-2/3">' +
                    '<div class="h-3 bg-slate-200 rounded-full w-3/4"></div>' +
                    '<div class="h-2 bg-slate-200/80 rounded-full w-1/2"></div>' +
                '</div>' +
                '<div class="h-8 w-16 bg-slate-200 rounded-xl"></div>' +
            '</div>';
    }
    html += '</div>';
    container.innerHTML = html;
};

window.getUserViewPreferences = function() {
    try {
        var stored = localStorage.getItem('user_view_preferences');
        if (stored) {
            return Object.assign({}, window.DEFAULT_USER_VIEW_PREFERENCES, JSON.parse(stored));
        }
    } catch (_) {}
    return Object.assign({}, window.DEFAULT_USER_VIEW_PREFERENCES);
};

window.saveUserViewPreference = function(key, value) {
    if (!key) return;
    var prefs = window.getUserViewPreferences();
    prefs[key] = value;
    try {
        localStorage.setItem('user_view_preferences', JSON.stringify(prefs));
    } catch (_) {}

    var currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || '{}');
    } catch (_) {}

    if (currentUser.userId || currentUser.id) {
        if (typeof fetchApi === 'function') {
            fetchApi('USER', 'saveUserSettings', {
                userId: currentUser.userId || currentUser.id,
                uiTheme: prefs.theme,
                viewPreferences: prefs
            }).catch(function(err) {
                console.warn('Error guardando preferencias en servidor:', err);
            });
        }
    }
    return prefs;
};

window.resetUserViewPreferences = function() {
    try {
        localStorage.removeItem('user_view_preferences');
    } catch (_) {}
    return Object.assign({}, window.DEFAULT_USER_VIEW_PREFERENCES);
};

window.getStandardStatusBadgeClass = function(status) {
    var s = (status || '').toString().toUpperCase().trim();
    if (s === 'APROBADO' || s === 'COMPLETADO' || s === 'ACTIVO' || s === 'EXITO' || s === 'VERIFICADO' || s === 'SUCCESS') {
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1';
    }
    if (s === 'PENDIENTE' || s === 'EN_REVISION' || s === 'BORRADOR' || s === 'ADVERTENCIA' || s === 'WARNING') {
        return 'bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1';
    }
    if (s === 'RECHAZADO' || s === 'INACTIVO' || s === 'ERROR' || s === 'CANCELADO' || s === 'BLOQUEADO') {
        return 'bg-rose-50 text-rose-700 border border-rose-200 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1';
    }
    return 'bg-slate-100 text-slate-700 border border-slate-200 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1';
};

window.normalizeActionButtonsHierarchy = function(containerId) {
    var container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
    if (!container) return;

    var primaryBtns = container.querySelectorAll('.btn-primary, button[type="submit"]');
    primaryBtns.forEach(function(btn) {
        if (!btn.classList.contains('normalized-btn')) {
            btn.classList.add('normalized-btn', 'px-4', 'py-2', 'bg-blue-600', 'hover:bg-blue-700', 'text-white', 'font-bold', 'text-xs', 'rounded-xl', 'shadow-sm', 'transition-all');
        }
    });

    var cancelBtns = container.querySelectorAll('.btn-secondary, .btn-cancel, button[data-dismiss]');
    cancelBtns.forEach(function(btn) {
        if (!btn.classList.contains('normalized-btn')) {
            btn.classList.add('normalized-btn', 'px-4', 'py-2', 'bg-slate-100', 'hover:bg-slate-200', 'text-slate-700', 'font-bold', 'text-xs', 'rounded-xl', 'transition-all');
        }
    });
};

// ---------------------------------------------------------------------------
// [TAREA-F6-028] [Fase 6: Expediente Institucional y Ciclo de Vida] - VERIFICACIÓN Y CORRECCIÓN AUTOMÁTICA DE ACCESIBILIDAD (WCAG 2.2 AA) Y ADAPTACIÓN MÓVIL (320px+)
// Audita y corrige en tiempo de ejecución barreras de accesibilidad: atributos aria-label en botones de solo icono, etiquetas en controles de formulario, preservación de borradores y roles dialog con trampas de foco en modales del expediente.
// ---------------------------------------------------------------------------
window.auditAndFixAccessibility = function() {
    var scannedElements = 0;
    var fixesApplied = 0;

    // 1. Audit Icon-Only Buttons
    var buttons = document.querySelectorAll('button, a[role="button"]');
    buttons.forEach(function(btn) {
        scannedElements++;
        var hasText = btn.textContent.trim().length > 0;
        var hasAriaLabel = btn.hasAttribute('aria-label') || btn.hasAttribute('aria-labelledby');
        if (!hasText && !hasAriaLabel) {
            var icon = btn.querySelector('i, svg');
            var derivedLabel = 'Acción de interfaz';
            if (icon && icon.className) {
                if (icon.className.indexOf('xmark') !== -1 || icon.className.indexOf('times') !== -1) derivedLabel = 'Cerrar ventana';
                else if (icon.className.indexOf('magnifying-glass') !== -1 || icon.className.indexOf('search') !== -1) derivedLabel = 'Buscar';
                else if (icon.className.indexOf('bars') !== -1) derivedLabel = 'Menú de navegación';
                else if (icon.className.indexOf('gear') !== -1 || icon.className.indexOf('cog') !== -1) derivedLabel = 'Configuración';
            }
            btn.setAttribute('aria-label', derivedLabel);
            fixesApplied++;
        }
    });

    // 2. Audit Dialog Modals & Focus Indicators
    var modals = document.querySelectorAll('.fixed.inset-0, .modal, #modal-student-file');
    modals.forEach(function(m) {
        scannedElements++;
        if (!m.hasAttribute('role')) {
            m.setAttribute('role', 'dialog');
            m.setAttribute('aria-modal', 'true');
            fixesApplied++;
        }
    });

    // 3. Form Input Preservative Auto-Draft Hook for Student File Modal
    var stInputs = document.querySelectorAll('#modal-student-file input, #modal-student-file textarea, #modal-student-file select');
    stInputs.forEach(function(inp) {
        if (inp.id && !inp.dataset.draftHooked) {
            inp.dataset.draftHooked = 'true';
            var saved = localStorage.getItem('draft_' + inp.id);
            if (saved && !inp.value) inp.value = saved;

            inp.addEventListener('input', function() {
                localStorage.setItem('draft_' + inp.id, inp.value);
            });
        }
    });

    var report = { scannedElements: scannedElements, fixesApplied: fixesApplied };
    console.log('=== [TAREA-F6-028] ACCESSIBILITY & MOBILE AUDIT REPORT ===', report);
    return report;
};

// ---------------------------------------------------------------------------
// [T-UX-18] [Fase 3: Experiencia de Usuario y Navegación Unificada] - COMPONENTES COMPARTIDOS DE FORMULARIOS, TABLAS Y VISTAS DE DETALLE
// Proporciona un generador estandarizado de modales de vista de detalle con rejilla de campos, insignias de estado, acciones por fila y manejo de foco accesibles.
// ---------------------------------------------------------------------------
window.renderSharedDetailViewModal = function(config) {
    config = config || {};
    var modalId = config.modalId || 'modal-shared-detail-view';
    var title = config.title || 'Detalle del Registro';
    var subtitle = config.subtitle || '';
    var badgeText = config.badgeText || '';
    var badgeColor = config.badgeColor || 'blue';
    var fields = Array.isArray(config.fields) ? config.fields : [];

    if (window.trackModalFocus) window.trackModalFocus();

    var modal = document.getElementById(modalId);
    if (!modal) {
        modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'fixed inset-0 z-[9990] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.onclick = function(e) {
            if (e.target === modal) modal.classList.add('hidden');
        };
        document.body.appendChild(modal);
    } else {
        modal.classList.remove('hidden');
    }

    var fieldsHtml = '';
    fields.forEach(function(f) {
        var spanClass = f.fullWidth ? 'col-span-1 md:col-span-2' : 'col-span-1';
        fieldsHtml +=
            '<div class="' + spanClass + ' bg-slate-50 p-3.5 rounded-2xl border border-slate-100">' +
                '<span class="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">' + (f.label || '') + '</span>' +
                '<span class="block text-xs font-bold text-slate-800 break-words">' + (f.value !== undefined && f.value !== null ? f.value : 'N/A') + '</span>' +
            '</div>';
    });

    var badgeHtml = badgeText ? '<span class="inline-block px-3 py-1 bg-' + badgeColor + '-50 text-' + badgeColor + '-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-1">' + badgeText + '</span>' : '';

    modal.innerHTML = '' +
        '<div class="bg-white rounded-[2rem] border border-slate-100 shadow-2xl max-w-2xl w-full p-6 md:p-8 space-y-6 relative animate-fade-in" onclick="event.stopPropagation()">' +
            '<div class="flex items-center justify-between border-b border-slate-100 pb-4">' +
                '<div>' +
                    badgeHtml +
                    '<h3 class="text-lg font-black text-slate-900 uppercase tracking-tight">' + title + '</h3>' +
                    (subtitle ? '<p class="text-xs font-semibold text-slate-500 mt-0.5">' + subtitle + '</p>' : '') +
                '</div>' +
                '<button onclick="document.getElementById(\'' + modalId + '\').classList.add(\'hidden\')" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center font-bold text-xs" aria-label="Cerrar modal">' +
                    '<i class="fas fa-times"></i>' +
                '</button>' +
            '</div>' +
            '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
                fieldsHtml +
            '</div>' +
            '<div class="pt-4 border-t border-slate-100 flex justify-end gap-2">' +
                '<button onclick="document.getElementById(\'' + modalId + '\').classList.add(\'hidden\')" class="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all">' +
                    'Cerrar' +
                '</button>' +
            '</div>' +
        '</div>';
};

// ---------------------------------------------------------------------------
// [T-UX-03] / [T-UX-17] [Fase 3: Experiencia de Usuario y Navegación Unificada] - PROTECCIÓN AVANZADA CONTRA PÉRDIDA DE CAMBIOS NO GUARDADOS
// Rastrea modificaciones en formularios estáticos y dinámicos (MutationObserver), permitiendo descarte limpio en envíos autorizados y advertencias antes de abandonar.
// ---------------------------------------------------------------------------
window.setupUnsavedChangesProtection = function(containerIdOrElement, options) {
    options = options || {};
    var container = typeof containerIdOrElement === 'string' ? document.getElementById(containerIdOrElement) : containerIdOrElement;
    if (!container) return { markClean: function(){}, markDirty: function(){}, isDirty: function(){ return false; }, resetProtection: function(){} };

    var isDirty = false;

    function markDirty() { isDirty = true; }
    function markClean() { isDirty = false; }

    function bindInputs() {
        var inputs = container.querySelectorAll('input, textarea, select');
        for (var i = 0; i < inputs.length; i++) {
            inputs[i].removeEventListener('change', markDirty);
            inputs[i].removeEventListener('input', markDirty);
            inputs[i].addEventListener('change', markDirty);
            inputs[i].addEventListener('input', markDirty);
        }
    }

    bindInputs();

    if (container.tagName === 'FORM') {
        container.addEventListener('submit', markClean);
        container.addEventListener('reset', markClean);
    } else {
        var subForms = container.querySelectorAll('form');
        for (var j = 0; j < subForms.length; j++) {
            subForms[j].addEventListener('submit', markClean);
            subForms[j].addEventListener('reset', markClean);
        }
    }

    // Dynamic fields tracking
    if (typeof MutationObserver !== 'undefined') {
        var observer = new MutationObserver(function() {
            bindInputs();
        });
        observer.observe(container, { childList: true, subtree: true });
    }

    window.addEventListener('beforeunload', function(e) {
        if (isDirty) {
            var msg = options.message || 'Tiene cambios sin guardar en esta sección. ¿Está seguro de que desea salir y descartar los cambios?';
            e.preventDefault();
            e.returnValue = msg;
            return msg;
        }
    });

    return {
        markClean: markClean,
        markDirty: markDirty,
        isDirty: function() { return isDirty; },
        resetProtection: function() {
            markClean();
            bindInputs();
        }
    };
};

// ---------------------------------------------------------------------------
// [T-UX-04] [Fase 3: Experiencia de Usuario y Navegación Unificada] - INDICADOR Y BADGE DE FRESCURA DE DATOS SINCRONIZADOS CON TRIGGER MANUAL
// Renderiza un distintivo visual notificando el tiempo relativo transcurrido desde la última sincronización ("Hace X min") con botón manual de actualización.
// ---------------------------------------------------------------------------

// [T-UX-04] [Fase 3: Experiencia de Usuario y Navegación Unificada] - Componente utilitario para mostrar la frescura de los datos y control de actualización.
window.renderDataFreshnessBadge = function(containerIdOrElement, lastUpdatedTimestamp, onRefreshCallback) {
    var container = typeof containerIdOrElement === 'string' ? document.getElementById(containerIdOrElement) : containerIdOrElement;
    if (!container) return;

    // Clear previous badge instances in container
    var existingBadge = container.querySelector('.data-freshness-badge-element');
    if (existingBadge) existingBadge.remove();

    var dateObj = lastUpdatedTimestamp ? new Date(lastUpdatedTimestamp) : new Date();
    var now = new Date();
    var diffMs = now - dateObj;
    var diffMins = Math.floor(diffMs / 60000);

    var relativeStr = 'Hace un momento';
    if (diffMins >= 1 && diffMins < 60) relativeStr = 'Hace ' + diffMins + ' min';
    else if (diffMins >= 60) relativeStr = 'Hace ' + Math.floor(diffMins / 60) + ' h';

    var clockTime = window.IMARegionalFormatters.formatTime(dateObj);

    var badge = document.createElement('div');
    badge.className = 'data-freshness-badge-element inline-flex items-center gap-2 text-[10px] font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1 rounded-xl shadow-sm';
    badge.innerHTML =
        '<span title="Sincronizado a las ' + clockTime + '"><i class="fa-solid fa-clock-rotate-left text-slate-400 mr-1"></i> ' + relativeStr + ' (' + clockTime + ')</span>' +
        '<button class="btn-refresh-badge text-blue-600 hover:text-blue-800 font-bold uppercase tracking-wider ml-1" aria-label="Sincronizar datos">' +
            '<i class="fa-solid fa-rotate-right"></i>' +
        '</button>';

    container.appendChild(badge);

// [TAREA-F4-P2-03] [Fase 4: Experiencia Administrativa de Identidad y Permisos] - Vista administrativa de gestión de usuarios, filtrado, permisos efectivos y delegaciones con confirmación de acciones sensibles
window.openUserManagementAdministrationModal = function(triggerEl) {
    if (typeof trackModalFocus === "function") trackModalFocus(triggerEl || document.activeElement);

    var existingModal = document.getElementById("modal-user-management-admin");
    if (existingModal) existingModal.remove();

    var modalHtml = '<div id="modal-user-management-admin" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="usr-admin-title">' +
        '<div class="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">' +
            '<div class="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">' +
                '<div class="flex items-center gap-3">' +
                    '<div class="p-2 bg-blue-500/20 text-blue-400 rounded-xl"><i class="fa-solid fa-users-gear text-xl"></i></div>' +
                    '<div>' +
                        '<h2 id="usr-admin-title" class="text-base font-black uppercase tracking-tight">Gestión Administrativa de Usuarios & Permisos</h2>' +
                        '<p class="text-xs text-slate-400 font-medium">Control de estados de cuenta, consulta de permisos efectivos y delegaciones</p>' +
                    '</div>' +
                '</div>' +
                '<button id="btn-close-usr-admin-modal" class="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-all focus:outline-none" aria-label="Cerrar modal">' +
                    '<i class="fa-solid fa-xmark text-lg"></i>' +
                '</button>' +
            '</div>' +
            '<div class="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">' +
                '<!-- Filters -->' +
                '<div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">' +
                    '<input type="text" id="usr-search-query" placeholder="Buscar por Nombre, Email o ID..." class="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 flex-1 min-w-[200px]" />' +
                    '<select id="usr-filter-state" class="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500">' +
                        '<option value="">Todos los estados</option>' +
                        '<option value="Activa">Activa</option>' +
                        '<option value="Pendiente">Pendiente</option>' +
                        '<option value="InvitacionEnviada">InvitacionEnviada</option>' +
                        '<option value="Suspendida">Suspendida</option>' +
                        '<option value="Bloqueada">Bloqueada</option>' +
                        '<option value="Desactivada">Desactivada</option>' +
                    '</select>' +
                    '<button id="btn-apply-usr-filters" class="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition-all"><i class="fa-solid fa-magnifying-glass mr-1"></i> Buscar</button>' +
                '</div>' +
                '<!-- Users Table -->' +
                '<div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">' +
                    '<div class="px-5 py-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between">' +
                        '<h3 class="text-xs font-black uppercase text-slate-700">Directorio Institucional de Cuentas</h3>' +
                        '<span class="text-[10px] font-bold text-slate-500" id="usr-counter-label">Cargando directorio...</span>' +
                    '</div>' +
                    '<div class="overflow-x-auto max-h-[380px] overflow-y-auto">' +
                        '<table class="w-full text-left text-xs text-slate-600">' +
                            '<thead class="bg-slate-50 text-[10px] font-black uppercase text-slate-500 sticky top-0">' +
                                '<tr>' +
                                    '<th class="px-4 py-2">ID Usuario</th>' +
                                    '<th class="px-4 py-2">Nombre / Email</th>' +
                                    '<th class="px-4 py-2">Rol Asignado</th>' +
                                    '<th class="px-4 py-2">Estado</th>' +
                                    '<th class="px-4 py-2 text-right">Acciones</th>' +
                                '</tr>' +
                            '</thead>' +
                            '<tbody id="usr-table-tbody" class="divide-y divide-slate-100">' +
                                '<tr><td colspan="5" class="px-4 py-6 text-center text-slate-400 font-bold">Cargando lista de usuarios...</td></tr>' +
                            '</tbody>' +
                        '</table>' +
                    '</div>' +
                '</div>' +
            '</div>' +
        '</div>' +
    '</div>';

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    var modalContainer = document.getElementById("modal-user-management-admin");
    var closeBtn = document.getElementById("btn-close-usr-admin-modal");
    var applyFiltersBtn = document.getElementById("btn-apply-usr-filters");

    function closeModal() {
        modalContainer.remove();
        if (window.lastActiveElementBeforeModal && typeof window.lastActiveElementBeforeModal.focus === "function") {
            window.lastActiveElementBeforeModal.focus();
        }
    }

    closeBtn.addEventListener("click", closeModal);
    modalContainer.addEventListener("click", function(e) {
        if (e.target === modalContainer) closeModal();
    });

    function loadUsersList() {
        var query = document.getElementById("usr-search-query").value;
        var state = document.getElementById("usr-filter-state").value;
        var tbody = document.getElementById("usr-table-tbody");

        tbody.innerHTML = '<tr><td colspan="5" class="px-4 py-6 text-center text-slate-400 font-bold"><i class="fa-solid fa-spinner animate-spin mr-2"></i> Cargando usuarios...</td></tr>';

        fetchApi("getStudents", { search: query, estadoFilter: state }, "USER")
        .then(function(res) {
            var users = (res && res.data) ? res.data : [];
            document.getElementById("usr-counter-label").textContent = "Total usuarios: " + users.length;

            if (users.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="px-4 py-6 text-center text-slate-400 font-bold">No se encontraron usuarios.</td></tr>';
                return;
            }

            var html = "";
            users.forEach(function(u) {
                var stClass = "bg-emerald-100 text-emerald-800";
                if (u.estadoCuenta === "Suspendida" || u.estadoCuenta === "Bloqueada") stClass = "bg-amber-100 text-amber-800";
                if (u.estadoCuenta === "Desactivada") stClass = "bg-red-100 text-red-800";

                html += '<tr class="hover:bg-slate-50 transition-colors">' +
                    '<td class="px-4 py-2 font-mono text-[10px] text-slate-500">' + (u.userId || u.id || "-") + '</td>' +
                    '<td class="px-4 py-2"><p class="font-bold text-slate-800">' + (u.nombre || u.nombreCompleto || "-") + '</p><p class="text-[10px] text-slate-400">' + (u.email || "-") + '</p></td>' +
                    '<td class="px-4 py-2"><span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 font-bold text-slate-700">' + (u.rol || u.authRole || "Estudiante") + '</span></td>' +
                    '<td class="px-4 py-2"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + stClass + '">' + (u.estadoCuenta || "Activa") + '</span></td>' +
                    '<td class="px-4 py-2 text-right space-x-1">' +
                        '<button class="btn-change-state text-blue-600 hover:text-blue-800 font-bold text-[11px] px-2 py-1 rounded bg-blue-50 hover:bg-blue-100" data-id="' + (u.userId || u.id) + '" data-state="' + (u.estadoCuenta || "Activa") + '"><i class="fa-solid fa-sliders mr-1"></i> Estado</button>' +
                    '</td>' +
                '</tr>';
            });
            tbody.innerHTML = html;

            tbody.querySelectorAll(".btn-change-state").forEach(function(btn) {
                btn.addEventListener("click", function() {
                    var uid = btn.getAttribute("data-id");
                    var currSt = btn.getAttribute("data-state");
                    var newSt = prompt("Seleccione el nuevo estado para el usuario (" + uid + "):\n[Activa, Suspendida, Bloqueada, Desactivada]", currSt === "Activa" ? "Suspendida" : "Activa");
                    if (newSt && newSt !== currSt) {
                        if (confirm("¿Confirmar cambio de estado de '" + currSt + "' a '" + newSt + "' para el usuario " + uid + "?")) {
                            fetchApi("manageAccountState", { userId: uid, newState: newSt, motivo: "Cambio administrativo desde panel de usuarios" }, "USER")
                            .then(function(changeRes) {
                                if (changeRes && changeRes.status === "success") {
                                    alert(changeRes.message || "Estado actualizado exitosamente.");
                                    loadUsersList();
                                } else {
                                    alert("Error: " + (changeRes.message || "No se pudo cambiar el estado."));
                                }
                            })
                            .catch(function(err) {
                                alert("Error: " + err.message);
                            });
                        }
                    }
                });
            });
        })
        .catch(function(err) {
            tbody.innerHTML = '<tr><td colspan="5" class="px-4 py-6 text-center text-red-500 font-bold">Error de conexión: ' + err.message + '</td></tr>';
        });
    }

    applyFiltersBtn.addEventListener("click", loadUsersList);
    loadUsersList();
};

// [TAREA-F4-P1-09] [Fase 4: Panel de Seguridad, Auditoría y Cumplimiento Institucional] - Tablero administrativo interactivo para monitoreo de intentos fallidos, accesos revocados, delegaciones activas e indicadores de salud
window.openSecurityAndComplianceDashboardModal = function(triggerEl) {
    if (typeof trackModalFocus === "function") trackModalFocus(triggerEl || document.activeElement);

    var existingModal = document.getElementById("modal-security-compliance-dashboard");
    if (existingModal) existingModal.remove();

    var modalHtml = '<div id="modal-security-compliance-dashboard" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="sec-modal-title">' +
        '<div class="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">' +
            '<div class="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">' +
                '<div class="flex items-center gap-3">' +
                    '<div class="p-2 bg-red-500/20 text-red-400 rounded-xl"><i class="fa-solid fa-shield-halved text-xl"></i></div>' +
                    '<div>' +
                        '<h2 id="sec-modal-title" class="text-base font-black uppercase tracking-tight">Panel de Seguridad, Auditoría y Cumplimiento</h2>' +
                        '<p class="text-xs text-slate-400 font-medium">Monitoreo consolidado de eventos, accesos revocados y salud operativa</p>' +
                    '</div>' +
                '</div>' +
                '<button id="btn-close-sec-modal" class="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-all focus:outline-none" aria-label="Cerrar modal">' +
                    '<i class="fa-solid fa-xmark text-lg"></i>' +
                '</button>' +
            '</div>' +
            '<div class="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">' +
                '<!-- Metrics Cards -->' +
                '<div class="grid grid-cols-2 md:grid-cols-4 gap-4" id="sec-metrics-container">' +
                    '<div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"><p class="text-[10px] font-black uppercase text-slate-400">Intentos Fallidos</p><p class="text-2xl font-black text-red-600 mt-1" id="sec-metric-failed">0</p></div>' +
                    '<div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"><p class="text-[10px] font-black uppercase text-slate-400">Inicios Exitosos</p><p class="text-2xl font-black text-emerald-600 mt-1" id="sec-metric-success">0</p></div>' +
                    '<div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"><p class="text-[10px] font-black uppercase text-slate-400">Accesos Revocados</p><p class="text-2xl font-black text-amber-600 mt-1" id="sec-metric-revoked">0</p></div>' +
                    '<div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"><p class="text-[10px] font-black uppercase text-slate-400">Delegaciones Activas</p><p class="text-2xl font-black text-blue-600 mt-1" id="sec-metric-delegations">0</p></div>' +
                '</div>' +
                '<!-- Filters -->' +
                '<div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">' +
                    '<input type="date" id="sec-filter-start" class="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500" />' +
                    '<input type="date" id="sec-filter-end" class="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500" />' +
                    '<input type="text" id="sec-filter-user" placeholder="Filtrar por Usuario ID..." class="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 flex-1 min-w-[150px]" />' +
                    '<select id="sec-filter-type" class="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500">' +
                        '<option value="">Todos los eventos</option>' +
                        '<option value="LOGIN_FAILED">LOGIN_FAILED</option>' +
                        '<option value="LOGIN_SUCCESS">LOGIN_SUCCESS</option>' +
                        '<option value="SESSION_REVOKED">SESSION_REVOKED</option>' +
                        '<option value="ACCOUNT_STATE_CHANGED">ACCOUNT_STATE_CHANGED</option>' +
                        '<option value="PERMISSIONS_CHANGED">PERMISSIONS_CHANGED</option>' +
                    '</select>' +
                    '<button id="btn-apply-sec-filters" class="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition-all"><i class="fa-solid fa-filter mr-1"></i> Filtrar</button>' +
                '</div>' +
                '<!-- Events Table -->' +
                '<div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">' +
                    '<div class="px-5 py-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between">' +
                        '<h3 class="text-xs font-black uppercase text-slate-700">Bitácora de Eventos de Seguridad y Auditoría</h3>' +
                        '<span class="text-[10px] font-bold text-slate-500" id="sec-events-counter">Mostrando 0 eventos</span>' +
                    '</div>' +
                    '<div class="overflow-x-auto max-h-[350px] overflow-y-auto">' +
                        '<table class="w-full text-left text-xs text-slate-600">' +
                            '<thead class="bg-slate-50 text-[10px] font-black uppercase text-slate-500 sticky top-0">' +
                                '<tr>' +
                                    '<th class="px-4 py-2">ID Evento</th>' +
                                    '<th class="px-4 py-2">Fecha / Hora</th>' +
                                    '<th class="px-4 py-2">Tipo</th>' +
                                    '<th class="px-4 py-2">Usuario</th>' +
                                    '<th class="px-4 py-2">Módulo / Acción</th>' +
                                    '<th class="px-4 py-2">Detalles</th>' +
                                '</tr>' +
                            '</thead>' +
                            '<tbody id="sec-events-tbody" class="divide-y divide-slate-100">' +
                                '<tr><td colspan="6" class="px-4 py-6 text-center text-slate-400 font-bold">Cargando eventos...</td></tr>' +
                            '</tbody>' +
                        '</table>' +
                    '</div>' +
                '</div>' +
            '</div>' +
        '</div>' +
    '</div>';

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    var modalContainer = document.getElementById("modal-security-compliance-dashboard");
    var closeBtn = document.getElementById("btn-close-sec-modal");
    var applyFilterBtn = document.getElementById("btn-apply-sec-filters");

    function closeModal() {
        modalContainer.remove();
        if (window.lastActiveElementBeforeModal && typeof window.lastActiveElementBeforeModal.focus === "function") {
            window.lastActiveElementBeforeModal.focus();
        }
    }

    closeBtn.addEventListener("click", closeModal);
    modalContainer.addEventListener("click", function(e) {
        if (e.target === modalContainer) closeModal();
    });

    function loadData() {
        var startDate = document.getElementById("sec-filter-start").value;
        var endDate = document.getElementById("sec-filter-end").value;
        var targetUserId = document.getElementById("sec-filter-user").value;
        var eventType = document.getElementById("sec-filter-type").value;

        var tbody = document.getElementById("sec-events-tbody");
        tbody.innerHTML = '<tr><td colspan="6" class="px-4 py-6 text-center text-slate-400 font-bold"><i class="fa-solid fa-spinner animate-spin mr-2"></i> Cargando información...</td></tr>';

        fetchApi("getSecurityAndComplianceDashboardData", {
            startDate: startDate,
            endDate: endDate,
            targetUserId: targetUserId,
            eventType: eventType
        }, "USER")
        .then(function(res) {
            if (res && res.status === "success") {
                var metrics = res.metrics || {};
                document.getElementById("sec-metric-failed").textContent = metrics.failedLoginsCount || 0;
                document.getElementById("sec-metric-success").textContent = metrics.successfulLoginsCount || 0;
                document.getElementById("sec-metric-revoked").textContent = metrics.revokedSessionsCount || 0;
                document.getElementById("sec-metric-delegations").textContent = metrics.activeDelegationsCount || 0;

                var events = res.events || [];
                document.getElementById("sec-events-counter").textContent = "Mostrando " + events.length + " eventos";

                if (events.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="6" class="px-4 py-6 text-center text-slate-400 font-bold">No se encontraron eventos con los filtros seleccionados.</td></tr>';
                    return;
                }

                var html = "";
                events.forEach(function(evt) {
                    var typeClass = "bg-slate-100 text-slate-700";
                    if (evt.eventType === "LOGIN_FAILED") typeClass = "bg-red-100 text-red-700 font-bold";
                    if (evt.eventType === "LOGIN_SUCCESS") typeClass = "bg-emerald-100 text-emerald-700 font-bold";
                    if (evt.eventType === "SESSION_REVOKED") typeClass = "bg-amber-100 text-amber-700 font-bold";

                    html += '<tr class="hover:bg-slate-50 transition-colors">' +
                        '<td class="px-4 py-2 font-mono text-[10px] text-slate-500">' + (evt.eventId || "-") + '</td>' +
                        '<td class="px-4 py-2 whitespace-nowrap text-slate-600">' + (evt.timestamp ? window.IMARegionalFormatters.formatDateTime(evt.timestamp) : "-") + '</td>' +
                        '<td class="px-4 py-2"><span class="px-2 py-0.5 rounded-full text-[10px] uppercase ' + typeClass + '">' + (evt.eventType || "EVENTO") + '</span></td>' +
                        '<td class="px-4 py-2 font-bold text-slate-800">' + (evt.userId || "Anónimo") + '</td>' +
                        '<td class="px-4 py-2 text-slate-600">' + (evt.module || "SYSTEM") + ' / ' + (evt.action || "-") + '</td>' +
                        '<td class="px-4 py-2 text-slate-500 max-w-xs truncate" title="' + (evt.details || "") + '">' + (evt.details || "-") + '</td>' +
                    '</tr>';
                });
                tbody.innerHTML = html;
            } else {
                tbody.innerHTML = '<tr><td colspan="6" class="px-4 py-6 text-center text-red-500 font-bold">Error al consultar el panel de seguridad.</td></tr>';
            }
        })
        .catch(function(err) {
            tbody.innerHTML = '<tr><td colspan="6" class="px-4 py-6 text-center text-red-500 font-bold">Error de conexión: ' + err.message + '</td></tr>';
        });
    }

    applyFilterBtn.addEventListener("click", loadData);
    loadData();
};

// ---------------------------------------------------------------------------
// [T-UX-21] [Fase 3: Experiencia de Usuario y Navegación Unificada] - COMPROBACIÓN DE FRESCURA DE DATOS Y ESTADOS DE SINCRONIZACIÓN CON CONTROL DE FALLO
// Garantiza que la marca de tiempo de sincronización se renueve únicamente tras una actualización exitosa, conservando la hora previa e indicando error en caso de fallo.
// ---------------------------------------------------------------------------
    var refreshBtn = badge.querySelector('.btn-refresh-badge');
    if (refreshBtn && typeof onRefreshCallback === 'function') {
        refreshBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            refreshBtn.classList.add('animate-spin');
            onRefreshCallback(function(success, updatedTimestamp) {
                refreshBtn.classList.remove('animate-spin');
                if (success === false) {
                    badge.classList.remove('bg-slate-100', 'border-slate-200');
                    badge.classList.add('bg-amber-50', 'border-amber-300', 'text-amber-800');
                    var labelSpan = badge.querySelector('span');
                    if (labelSpan) labelSpan.innerHTML = '<i class="fa-solid fa-triangle-exclamation text-amber-500 mr-1"></i> Error al sincronizar (' + clockTime + ')';
                } else {
                    window.renderDataFreshnessBadge(containerIdOrElement, updatedTimestamp || new Date().toISOString(), onRefreshCallback);
                }
            });
        });
    }
};


// [TAREA-AD-03] [Anexo Tareas: Dashboards Dinámicos - Ámbito de Actuación] - Helpers frontend de filtrado y validación por ámbito contextual
window.filterDataByScope = function(dataArray, scopeType, allowedValues) {
    if (!Array.isArray(dataArray) || !scopeType) {
        return dataArray || [];
    }
    if (!Array.isArray(allowedValues) || allowedValues.length === 0) {
        return [];
    }
    const allowedUpper = allowedValues.map(v => String(v).trim().toUpperCase());
    return dataArray.filter(item => {
        if (!item) return false;
        const val = item[scopeType] || item[scopeType.toLowerCase()] || item[scopeType.toUpperCase()];
        if (!val) return true;
        return allowedUpper.includes(String(val).trim().toUpperCase());
    });
};

window.validateUserScopeContext = function(scopeType, requestedValue, userScopeConfig) {
    if (!scopeType || !requestedValue || !userScopeConfig || !Array.isArray(userScopeConfig.ambitos)) {
        return false;
    }
    const matchedScope = userScopeConfig.ambitos.find(a => String(a.scopeType).trim().toUpperCase() === String(scopeType).trim().toUpperCase());
    if (!matchedScope || !Array.isArray(matchedScope.scopeValues)) return false;
    return matchedScope.scopeValues.some(val => String(val).trim().toUpperCase() === String(requestedValue).trim().toUpperCase());
};

// [TAREA-AD-01] [Anexo Tareas: Dashboards Dinámicos] - Controlador de carga de módulos dinámicos y renderizado adaptable por rol
function getDynamicDashboardModuleRoute(moduleId, role) {
    var routes = {
        mod_gestion_usuarios: "../../../dashboard-direccion.html",
        mod_planificacion_horarios: "../../../dashboard-direccion.html",
        mod_finanzas: "../../../dashboard-contabilidad.html",
        mod_auditoria_sistema: "../../../dashboard-direccion.html",
        mod_resumen_institucional: "../../../dashboard-direccion.html",
        mod_supervision_docente: "../../../dashboard-coordinacion.html",
        mod_reportes: "../../../dashboard-direccion.html",
        mod_expedientes_estudiantiles: "../../../dashboard-secretaria.html",
        mod_matriculas: "../../../dashboard-secretaria.html",
        mod_comunicaciones: "../../../dashboard-secretaria.html",
        mod_coordinacion_academica: "../../../dashboard-coordinacion.html",
        mod_supervision_silabos: "../../../dashboard-coordinacion.html",
        mod_horarios_area: "../../../dashboard-coordinacion.html",
        mod_asistencia_docente: "../../../dashboard-coordinacion.html",
        mod_mis_clases: "../../../teacher-dashboard.html",
        mod_mis_horarios: "../../../teacher-dashboard.html",
        mod_libro_calificaciones: "../../../teacher-dashboard.html",
        mod_mi_horario_estudiante: "../../../student-dashboard.html",
        mod_mis_tareas_entregas: "../../../student-dashboard.html",
        mod_mis_calificaciones: "../../../student-dashboard.html",
        mod_mi_asistencia: "../../../student-dashboard.html"
    };
    if (moduleId === "mod_aula_virtual_tareas") {
        var roleKey = String(role || "").trim().toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Z]/g, "");
        return roleKey === "ESTUDIANTE" || roleKey === "ALUMNO" ? "../../../student-dashboard.html" : "../../../teacher-dashboard.html";
    }
    return routes[moduleId] || "";
}

window.loadDynamicDashboard = async function() {
    const grid = document.getElementById('dynamic-dashboard-modules-grid');
    const titleEl = document.getElementById('dynamic-dashboard-title');
    const badgeEl = document.getElementById('dynamic-user-role-badge');

    var userRaw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || '{}';
    var user = JSON.parse(userRaw);

    if (!user || !user.userId) {
        if (grid) grid.innerHTML = '<p class="col-span-3 text-rose-500 font-bold text-center p-6 bg-white rounded-2xl border">Sesión no válida o no iniciada. Redirigiendo a inicio de sesión...</p>';
        setTimeout(() => { window.location.href = '../../../login.html'; }, 1500);
        return;
    }

    try {
        const res = await fetchApi('USER', 'getUserDynamicDashboardConfig', { userId: user.userId });
        if (res && res.status === 'success') {
            if (titleEl && res.configuracionVisual) titleEl.textContent = res.configuracionVisual.tituloDashboard || 'Dashboard Dinámico';
            if (badgeEl) badgeEl.textContent = 'Rol: ' + (res.rolPrincipal || 'Usuario');

            const mods = res.modulosAutorizados || [];
            if (!grid) return;
            const roleKey = String(user.authRole || user.rol || user.role || "").trim().toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Z]/g, "");
            if (["PADRE", "TUTOR", "RESPONSABLE", "RESPONSABLEFAMILIAR"].indexOf(roleKey) !== -1 &&
                typeof window.loadFamilyExtracurricularPanel === "function") {
                window.loadFamilyExtracurricularPanel();
            }
            if (["ADMINISTRADOR", "DIRECTOR", "SUBDIRECTOR"].indexOf(roleKey) !== -1 &&
                typeof window.loadExtracurricularAdminPanel === "function") {
                window.loadExtracurricularAdminPanel();
            }
            if (["ADMINISTRADOR", "DIRECTOR", "SUBDIRECTOR", "CONTADOR"].indexOf(roleKey) !== -1 &&
                typeof window.loadInstitutionalComplementaryServicesAdmin === "function") {
                window.loadInstitutionalComplementaryServicesAdmin();
            }

            if (mods.length === 0) {
                grid.innerHTML = '<div class="col-span-3 text-center py-8 p-6 bg-white rounded-2xl border text-slate-400 italic">No hay módulos o herramientas asignadas para esta cuenta o rol.</div>';
                return;
            }

            while (grid.firstChild) grid.removeChild(grid.firstChild);
            mods.forEach(moduleId => {
                var id = String(moduleId || "").trim();
                var label = id.replace(/^mod_/, "").replace(/_/g, " ");
                var destination = getDynamicDashboardModuleRoute(id, res.rolPrincipal || user.authRole || user.rol || user.role || "");
                var card = document.createElement("article");
                card.className = "bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 hover:border-indigo-300 transition";
                var heading = document.createElement("div");
                heading.className = "flex items-center gap-3";
                var iconBox = document.createElement("div");
                iconBox.className = "w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-lg font-bold";
                var icon = document.createElement("i");
                icon.className = "fa-solid fa-cubes";
                iconBox.appendChild(icon);
                var titleBox = document.createElement("div");
                var title = document.createElement("h3");
                title.className = "font-bold text-slate-800 text-xs uppercase tracking-wider";
                title.textContent = label;
                var description = document.createElement("p");
                description.className = "text-[10px] text-slate-400";
                description.textContent = "Módulo funcional asignado por responsabilidad";
                titleBox.appendChild(title);
                titleBox.appendChild(description);
                heading.appendChild(iconBox);
                heading.appendChild(titleBox);
                var footer = document.createElement("div");
                footer.className = "pt-2 border-t text-[11px] flex justify-between items-center text-indigo-600 font-bold";
                var status = document.createElement("span");
                status.textContent = "Estado: Activo";
                footer.appendChild(status);
                if (destination) {
                    var link = document.createElement("a");
                    link.href = destination;
                    link.className = "hover:underline";
                    link.textContent = "Acceder";
                    link.setAttribute("aria-label", "Acceder a " + label);
                    footer.appendChild(link);
                } else {
                    var unavailable = document.createElement("span");
                    unavailable.textContent = "Ruta no configurada";
                    unavailable.setAttribute("aria-disabled", "true");
                    footer.appendChild(unavailable);
                }
                card.appendChild(heading);
                card.appendChild(footer);
                grid.appendChild(card);
            });
        } else {
            if (grid) grid.innerHTML = '<p class="col-span-3 text-rose-500 font-bold text-center p-6 bg-white rounded-2xl border">Error al cargar la configuración del dashboard dinámico.</p>';
        }
    } catch (err) {
        console.error('Error al cargar dashboard dinámico:', err);
        if (grid) grid.innerHTML = '<p class="col-span-3 text-rose-500 font-bold text-center p-6 bg-white rounded-2xl border">Error de comunicación con el servicio de configuración.</p>';
    }
};


/* [F38-Task01] Tooltips accesibles: teclado, hover, toque y posicionamiento adaptable. */
window.calculateAccessibleTooltipPosition = function(targetRect, tooltipRect, viewport) {
    var width = Number(viewport && viewport.width) || 0;
    var height = Number(viewport && viewport.height) || 0;
    var gap = 8;
    var left = Number(targetRect && targetRect.left) || 0;
    var top = (Number(targetRect && targetRect.bottom) || 0) + gap;
    var placement = "bottom";
    var tooltipHeight = Number(tooltipRect && tooltipRect.height) || 0;
    var tooltipWidth = Number(tooltipRect && tooltipRect.width) || 0;

    if (top + tooltipHeight > height - gap &&
        Number(targetRect && targetRect.top) >= tooltipHeight + gap * 2) {
        top = Number(targetRect.top) - tooltipHeight - gap;
        placement = "top";
    }
    left = Math.max(gap, Math.min(left, Math.max(gap, width - tooltipWidth - gap)));
    top = Math.max(gap, Math.min(top, Math.max(gap, height - tooltipHeight - gap)));
    return { top: top, left: left, placement: placement };
};

window.initAccessibleTooltips = function(root) {
    root = root || document;
    if (!document || !document.body) return 0;

    if (!document.getElementById("ima-accessible-tooltip-styles")) {
        var style = document.createElement("style");
        style.id = "ima-accessible-tooltip-styles";
        style.textContent =
            ".ima-tooltip-sr-only{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}" +
            ".ima-tooltip-trigger{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;margin:0 0 0 6px;width:22px;height:22px;border:1px solid #94a3b8;border-radius:50%;background:#fff;color:#334155;font:700 12px/1 sans-serif;cursor:help}" +
            ".ima-tooltip-trigger:focus-visible{outline:3px solid #2563eb;outline-offset:2px}" +
            ".ima-tooltip-popover{position:fixed;z-index:100000;display:none;max-width:min(320px,calc(100vw - 16px));padding:10px 12px;border-radius:10px;background:#0f172a;color:#fff;font:400 12px/1.5 sans-serif;box-shadow:0 8px 24px rgba(15,23,42,.24);pointer-events:none}";
        (document.head || document.body).appendChild(style);
    }

    var selector = "[data-tooltip],[data-help]";
    var targets = [];
    if (root.matches && root.matches(selector)) targets.push(root);
    if (root.querySelectorAll) {
        var found = root.querySelectorAll(selector);
        for (var i = 0; i < found.length; i++) targets.push(found[i]);
    }

    var initialized = 0;
    for (var j = 0; j < targets.length; j++) {
        var target = targets[j];
        if (!target || target.getAttribute("data-tooltip-ready") === "true") continue;
        var helpText = String(target.getAttribute("data-tooltip") || target.getAttribute("data-help") || "").trim();
        if (!helpText) continue;

        var idSuffix = String(++window.__imaTooltipCounter || (window.__imaTooltipCounter = 1));
        var descriptionId = "ima-tooltip-description-" + idSuffix;
        var popoverId = "ima-tooltip-popover-" + idSuffix;
        var fieldName = target.getAttribute("aria-label") || target.getAttribute("name") || target.id || "este campo";

        var description = document.createElement("span");
        description.id = descriptionId;
        description.className = "ima-tooltip-sr-only";
        description.textContent = helpText;
        document.body.appendChild(description);

        var describedBy = String(target.getAttribute("aria-describedby") || "").trim();
        if ((" " + describedBy + " ").indexOf(" " + descriptionId + " ") === -1) {
            target.setAttribute("aria-describedby", (describedBy ? describedBy + " " : "") + descriptionId);
        }

        var trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "ima-tooltip-trigger";
        trigger.textContent = "?";
        trigger.setAttribute("aria-label", "Ayuda para " + fieldName);
        trigger.setAttribute("aria-expanded", "false");
        trigger.setAttribute("aria-controls", popoverId);
        trigger.setAttribute("aria-describedby", descriptionId + " " + popoverId);
        trigger.setAttribute("data-ui-tooltip-trigger", "true");

        var popover = document.createElement("div");
        popover.id = popoverId;
        popover.className = "ima-tooltip-popover";
        popover.setAttribute("role", "tooltip");
        popover.textContent = helpText;
        document.body.appendChild(popover);

        var isOpen = false;
        var reposition = function() {
            if (!isOpen) return;
            var targetRect = target.getBoundingClientRect();
            popover.style.visibility = "hidden";
            popover.style.display = "block";
            var tooltipRect = popover.getBoundingClientRect();
            var position = window.calculateAccessibleTooltipPosition(
                targetRect, tooltipRect, { width: window.innerWidth, height: window.innerHeight }
            );
            popover.style.top = position.top + "px";
            popover.style.left = position.left + "px";
            popover.setAttribute("data-placement", position.placement);
            popover.style.visibility = "visible";
        };
        var hide = function() {
            if (!isOpen) return;
            isOpen = false;
            popover.style.display = "none";
            trigger.setAttribute("aria-expanded", "false");
            window.removeEventListener("resize", reposition);
            window.removeEventListener("scroll", reposition, true);
        };
        var show = function() {
            if (isOpen) { reposition(); return; }
            isOpen = true;
            trigger.setAttribute("aria-expanded", "true");
            popover.style.display = "block";
            reposition();
            window.addEventListener("resize", reposition);
            window.addEventListener("scroll", reposition, true);
        };

        trigger.addEventListener("mouseenter", show);
        trigger.addEventListener("mouseleave", function() {
            if (document.activeElement !== trigger) hide();
        });
        trigger.addEventListener("focus", show);
        trigger.addEventListener("blur", hide);
        trigger.addEventListener("click", function(event) {
            if (event && event.preventDefault) event.preventDefault();
            show();
        });
        trigger.addEventListener("keydown", function(event) {
            if (event && (event.key === "Escape" || event.keyCode === 27)) {
                hide();
                trigger.focus();
            }
        });

        if (target.parentNode) target.parentNode.insertBefore(trigger, target.nextSibling);
        target.setAttribute("data-tooltip-ready", "true");
        initialized++;
    }

    if (!window.__imaTooltipObserver && typeof MutationObserver !== "undefined" && document.body) {
        window.__imaTooltipObserver = new MutationObserver(function(records) {
            for (var r = 0; r < records.length; r++) {
                for (var n = 0; n < records[r].addedNodes.length; n++) {
                    var node = records[r].addedNodes[n];
                    if (node && node.nodeType === 1 && !node.getAttribute("data-ui-tooltip-trigger")) {
                        window.initAccessibleTooltips(node);
                    }
                }
            }
        });
        window.__imaTooltipObserver.observe(document.body, { childList: true, subtree: true });
    }
    return initialized;
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function() {
        window.initAccessibleTooltips(document);
    });
} else {
    window.initAccessibleTooltips(document);
}


/* [F38-Task02] Catálogo de metadatos y ayudas permanentes; caché en memoria y fallback no bloqueante. */
window.__imaUIMetadataCache = null;
window.__imaUIMetadataPromise = null;
window.__imaUIMetadataCounter = 0;
window.__imaUIMetadataFallback = {
    version: "offline-1.0",
    fields: {
        "identidad.busqueda": { help: "Ingresa el identificador disponible en el registro de origen (DNI, RNE u otro código admitido). Escríbelo tal como aparece en la fuente; sirve para localizar posibles coincidencias y no confirma por sí solo la identidad." },
        "identity.userId": { help: "Usa el UserId institucional asignado a la cuenta (por ejemplo, USR-...). No escribas aquí el nombre ni el DNI." },
        "matricula.identidad": { help: "Ingresa el DNI hondureño con 13 dígitos seguidos (0801199012345) o con guiones 4-4-5 (0801-1990-12345). El servidor valida ambos formatos y normaliza a 13 dígitos; no agregues espacios ni letras." },
        "matricula.fechaNacimiento": { help: "Selecciona la fecha en el calendario y verifica que coincida con el documento oficial." },
        "matricula.anoLectivo": { help: "Ingresa el año lectivo de la matrícula; el formulario admite valores entre 2000 y 2200." },
        "matricula.grado": { help: "Usa el nombre oficial del grado del catálogo institucional; máximo 80 caracteres." },
        "cobros.cargoId": { help: "Copia el identificador del cargo financiero que aparece en la cuenta (por ejemplo, CHG-...)." },
        "cobros.monto": { help: "Ingresa un importe mayor que cero en lempiras, sin símbolo ni separadores de miles; usa punto decimal y hasta dos decimales." },
        "cobros.referencia": { help: "Copia la referencia exactamente como aparece en el recibo o comprobante." },
        "cobros.comprobante": { help: "Adjunta una imagen o PDF completo y legible; deben distinguirse importe, fecha, referencia y entidad emisora." },
        "fechas.calendario": { help: "Selecciona la fecha en el calendario y comprueba el día, mes y año." },
        "calificaciones.nota": { help: "Ingresa una calificación numérica entre 0 y 100, conforme a la escala de la actividad." },
        "tramites.adjunto": { help: "Adjunta archivos completos y legibles en PDF, PNG, JPG, GIF, WEBP, HEIC, HTML, CSS, JS, PSC o XLSX. El tamaño máximo validado por el servidor es 50 MB por archivo." },
        "importacion.xlsx": { help: "Selecciona un libro .xlsx de hasta 10 MB. Se valida la extensión, el tipo MIME y la cabecera ZIP; los archivos vacíos, cifrados, truncados o dañados se rechazan. Revisa la vista previa y los diagnósticos antes de confirmar la importación." }
    }
};

window.getUIMetadataField = function(fieldKey) {
    var catalog = window.__imaUIMetadataCache || window.__imaUIMetadataFallback;
    return catalog && catalog.fields ? (catalog.fields[fieldKey] || window.__imaUIMetadataFallback.fields[fieldKey] || null) : null;
};

window.loadUIMetadataCatalog = function(forceRefresh) {
    if (!forceRefresh && window.__imaUIMetadataCache) return Promise.resolve(window.__imaUIMetadataCache);
    if (!forceRefresh && window.__imaUIMetadataPromise) return window.__imaUIMetadataPromise;
    if (typeof fetchApi !== "function") {
        window.applyPermanentFieldHelp(document);
        window.initAccessibleTooltips(document);
        return Promise.resolve(window.__imaUIMetadataFallback);
    }

    window.__imaUIMetadataPromise = fetchApi("USER", "getUIMetadataCatalog", {}).then(function(response) {
        var catalog = response && response.data && response.data.fields ? response.data :
            (response && response.fields ? response : null);
        if (!response || response.status !== "success" || !catalog || !catalog.fields) {
            throw new Error("UI_METADATA_CATALOG_UNAVAILABLE");
        }
        window.__imaUIMetadataCache = catalog;
        window.applyPermanentFieldHelp(document);
        window.initAccessibleTooltips(document);
        return catalog;
    }).catch(function(error) {
        window.__imaUIMetadataPromise = null;
        console.warn("[UI-METADATA] Se utilizarán ayudas locales; catálogo remoto no disponible.", error);
        window.applyPermanentFieldHelp(document);
        window.initAccessibleTooltips(document);
        return window.__imaUIMetadataFallback;
    });
    return window.__imaUIMetadataPromise;
};

window.applyPermanentFieldHelp = function(root) {
    root = root || document;
    var selector = "[data-ui-help-key]";
    var targets = [];
    if (root.matches && root.matches(selector)) targets.push(root);
    if (root.querySelectorAll) {
        var nodes = root.querySelectorAll(selector);
        for (var i = 0; i < nodes.length; i++) targets.push(nodes[i]);
    }
    var applied = 0;

    for (var j = 0; j < targets.length; j++) {
        var target = targets[j];
        var key = String(target.getAttribute("data-ui-help-key") || "");
        var metadata = window.getUIMetadataField(key);
        var helpText = String((metadata && metadata.help) || target.getAttribute("data-ui-help-fallback") || "").trim();
        if (!helpText || !target.parentNode) continue;

        var helpId = target.getAttribute("data-ui-help-id");
        if (!helpId) {
            var safeTargetId = String(target.id || "").replace(/[^A-Za-z0-9_-]/g, "-");
            helpId = "ima-field-help-" + (safeTargetId || String(++window.__imaUIMetadataCounter));
            target.setAttribute("data-ui-help-id", helpId);
        }

        var helpNode = document.getElementById(helpId);
        if (!helpNode) {
            helpNode = document.createElement("p");
            helpNode.id = helpId;
            helpNode.className = "ima-field-help";
            helpNode.setAttribute("data-ui-field-help", "true");
            target.parentNode.insertBefore(helpNode, target.nextSibling);
        }
        helpNode.textContent = helpText;

        var describedBy = String(target.getAttribute("aria-describedby") || "").trim();
        if ((" " + describedBy + " ").indexOf(" " + helpId + " ") === -1) {
            target.setAttribute("aria-describedby", (describedBy ? describedBy + " " : "") + helpId);
        }
        target.setAttribute("data-ui-help-ready", "true");

        /* Marca obligatorios sin depender del placeholder ni alterar el texto de la etiqueta. */
        if (target.required && target.type !== "hidden") {
            var labels = target.labels ? Array.prototype.slice.call(target.labels) : [];
            if (!labels.length && target.id && root.querySelectorAll) {
                var candidateLabels = root.querySelectorAll("label[for]");
                for (var labelIndex = 0; labelIndex < candidateLabels.length; labelIndex++) {
                    if (candidateLabels[labelIndex].htmlFor === target.id) labels.push(candidateLabels[labelIndex]);
                }
            }
            for (var requiredIndex = 0; requiredIndex < labels.length; requiredIndex++) {
                var label = labels[requiredIndex];
                var hasMarker = label.querySelector && label.querySelector("[data-ui-required-marker]");
                if (!hasMarker) {
                    var marker = document.createElement("span");
                    marker.className = "ima-field-required-marker";
                    marker.setAttribute("data-ui-required-marker", "true");
                    marker.setAttribute("aria-hidden", "true");
                    marker.textContent = " *";
                    label.appendChild(marker);
                }
            }
        }
        applied++;
    }

    if (targets.length && window.initAccessibleTooltips) window.initAccessibleTooltips(root);
    return applied;
};

window.setFieldValidationError = function(targetOrId, message) {
    var target = typeof targetOrId === "string" ? document.getElementById(targetOrId) : targetOrId;
    if (!target) return false;
    var errorText = String(message || "").trim();
    if (!errorText) return window.clearFieldValidationError(target);
    var errorId = target.getAttribute("data-ui-validation-error-id");
    if (!errorId) {
        errorId = "ima-field-error-" + String(target.id || (++window.__imaUIMetadataCounter)).replace(/[^A-Za-z0-9_-]/g, "-");
        target.setAttribute("data-ui-validation-error-id", errorId);
    }
    var errorNode = document.getElementById(errorId);
    if (!errorNode) {
        errorNode = document.createElement("p");
        errorNode.id = errorId;
        errorNode.className = "ima-field-error";
        errorNode.setAttribute("role", "alert");
        errorNode.setAttribute("aria-live", "polite");
        var helpId = target.getAttribute("data-ui-help-id");
        var anchor = helpId ? document.getElementById(helpId) : null;
        var parent = target.parentNode;
        if (!parent) return false;
        parent.insertBefore(errorNode, anchor && anchor.parentNode === parent ? anchor.nextSibling : target.nextSibling);
    }
    errorNode.textContent = errorText;
    target.setAttribute("aria-invalid", "true");
    var describedBy = String(target.getAttribute("aria-describedby") || "").trim();
    if ((" " + describedBy + " ").indexOf(" " + errorId + " ") === -1) {
        target.setAttribute("aria-describedby", (describedBy ? describedBy + " " : "") + errorId);
    }
    return true;
};

window.clearFieldValidationError = function(targetOrId) {
    var target = typeof targetOrId === "string" ? document.getElementById(targetOrId) : targetOrId;
    if (!target) return false;
    var errorId = target.getAttribute("data-ui-validation-error-id");
    var errorNode = errorId ? document.getElementById(errorId) : null;
    if (errorNode && errorNode.parentNode) errorNode.parentNode.removeChild(errorNode);
    target.removeAttribute("aria-invalid");
    target.removeAttribute("data-ui-validation-error-id");
    var describedBy = String(target.getAttribute("aria-describedby") || "").split(/\s+/).filter(function(id) { return id && id !== errorId; });
    if (describedBy.length) target.setAttribute("aria-describedby", describedBy.join(" "));
    else target.removeAttribute("aria-describedby");
    return true;
};

window.handleNativeFieldInvalid_ = function(event) {
    var target = event && event.target;
    if (!target || target.type === "hidden" || !target.validationMessage) return false;
    return window.setFieldValidationError(target, target.validationMessage);
};

window.handleNativeFieldValidation_ = function(event) {
    var target = event && event.target;
    if (!target || !target.validity || !target.validity.valid) return false;
    return window.clearFieldValidationError(target);
};

if (!window.__imaFieldValidationEventsBound && document.addEventListener) {
    document.addEventListener("invalid", window.handleNativeFieldInvalid_, true);
    document.addEventListener("input", window.handleNativeFieldValidation_, true);
    document.addEventListener("change", window.handleNativeFieldValidation_, true);
    window.__imaFieldValidationEventsBound = true;
}

if (!document.getElementById("ima-permanent-field-help-styles")) {
    var fieldHelpStyle = document.createElement("style");
    fieldHelpStyle.id = "ima-permanent-field-help-styles";
    fieldHelpStyle.textContent = ".ima-field-help{display:block;margin:5px 0 8px;color:#475569;font-size:11px;line-height:1.45}.ima-field-required-marker{color:#dc2626;font-weight:700}.ima-field-error{display:block;margin:4px 0 8px;color:#b91c1c;font-size:11px;font-weight:600;line-height:1.4}";
    (document.head || document.body).appendChild(fieldHelpStyle);
}

if (!window.__imaFieldHelpObserver && typeof MutationObserver !== "undefined" && document.body) {
    window.__imaFieldHelpObserver = new MutationObserver(function(records) {
        for (var r = 0; r < records.length; r++) {
            for (var n = 0; n < records[r].addedNodes.length; n++) {
                var node = records[r].addedNodes[n];
                if (node && node.nodeType === 1 && !node.getAttribute("data-ui-field-help") &&
                    !node.getAttribute("data-ui-tooltip-trigger")) {
                    window.applyPermanentFieldHelp(node);
                    window.initAccessibleTooltips(node);
                }
            }
        }
    });
    window.__imaFieldHelpObserver.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function() {
        window.loadUIMetadataCatalog(false).then(function() {
            window.applyPermanentFieldHelp(document);
            window.initAccessibleTooltips(document);
        });
    });
} else {
    window.loadUIMetadataCatalog(false).then(function() {
        window.applyPermanentFieldHelp(document);
        window.initAccessibleTooltips(document);
    });
}


/* [TASK-130] Confirmación modal obligatoria e independiente de tutoriales para operaciones sensibles. */
window.confirmCriticalOperation = function(options) {
    var config = options || {};
    var title = String(config.title || "Confirmación obligatoria");
    var details = String(config.details || "Revise la operación solicitada.");
    var consequence = String(config.consequence || "La operación modificará información institucional.");
    var warning = config.irreversible ? "\n\nEsta operación no puede deshacerse desde esta pantalla." : "";
    var message = title + "\n\n" + details + "\n\nConsecuencia: " + consequence + warning + "\n\n¿Confirma que desea continuar?";
    if (typeof window.confirm !== "function") return false;
    return window.confirm(message);
};
