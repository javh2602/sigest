<template>
    <div class="sidebar-container">
        <div class="sidebar-desktop" :class="{ collapsed: isCollapsed }">
            <div class="sidebar-header">
                <div class="logo-container">
                    <img
                        src="/logo_univalle.png"
                        alt="Logo Univalle"
                        class="logo-image" />
                    <span v-if="!isCollapsed" class="logo-text">SIGEST</span>
                </div>
                <button @click.stop="toggleSidebar" class="sidebar-toggle">
                    <i class="pi pi-bars"></i>
                </button>
            </div>

            <div class="sidebar-content">
                <div v-if="!isCollapsed && user?.role" class="role-title">
                    {{ user.role }}
                </div>

                <nav class="custom-menu">
                    <div
                        v-for="item in menuItems"
                        :key="item.label"
                        class="menu-item">
                        <div
                            v-if="!item.items"
                            class="menu-link"
                            :class="{
                                active: isMenuItemActive(item),
                                disabled: isItemDisabled(item),
                            }"
                            @click="
                                isItemDisabled(item) ? null : item.command()
                            "
                            @mouseenter="
                                isCollapsed && !isItemDisabled(item)
                                    ? showSimplePopup($event, item.label)
                                    : null
                            "
                            @mouseleave="
                                isCollapsed ? hideSimplePopup() : null
                            ">
                            <i :class="item.icon" class="menu-icon"></i>
                            <span v-if="!isCollapsed" class="menu-label">{{
                                item.label
                            }}</span>
                            <i
                                v-if="isItemDisabled(item) && !isCollapsed"
                                class="pi pi-lock disabled-icon"></i>
                        </div>

                        <div
                            v-else
                            class="menu-dropdown"
                            :class="{ 'collapsed-dropdown': isCollapsed }">
                            <div
                                class="menu-link dropdown-toggle"
                                :class="[
                                    { active: isMenuItemActive(item) },
                                    { 'has-tooltip': isCollapsed },
                                    { disabled: isItemDisabled(item) },
                                ]"
                                @click="
                                    isItemDisabled(item)
                                        ? null
                                        : isCollapsed
                                          ? handleCollapsedClick(
                                                item.label,
                                                $event,
                                            )
                                          : toggleDropdown(item.label)
                                "
                                @mouseenter="
                                    isCollapsed && !isItemDisabled(item)
                                        ? showCollapsedDropdown(
                                              item.label,
                                              $event,
                                          )
                                        : null
                                "
                                @mouseleave="
                                    isCollapsed ? hideCollapsedDropdown() : null
                                "
                                :title="isCollapsed ? item.label : ''">
                                <i :class="item.icon" class="menu-icon"></i>
                                <span v-if="!isCollapsed" class="menu-label">{{
                                    item.label
                                }}</span>
                                <i
                                    v-if="!isCollapsed && !isItemDisabled(item)"
                                    class="pi pi-chevron-down dropdown-arrow"
                                    :class="{
                                        rotated: openDropdowns[item.label],
                                    }"></i>
                                <i
                                    v-if="isItemDisabled(item) && !isCollapsed"
                                    class="pi pi-lock disabled-icon"></i>
                            </div>

                            <div
                                class="submenu"
                                :class="{ open: openDropdowns[item.label] }"
                                v-if="!isCollapsed">
                                <div
                                    v-for="subItem in item.items"
                                    :key="subItem.label"
                                    class="submenu-item"
                                    :class="{
                                        active: isMenuItemActive(subItem),
                                        disabled: isItemDisabled(subItem),
                                    }"
                                    @click="
                                        isItemDisabled(subItem)
                                            ? null
                                            : subItem.command()
                                    ">
                                    <i
                                        :class="subItem.icon"
                                        class="submenu-icon"></i>
                                    <span class="submenu-label">{{
                                        subItem.label
                                    }}</span>
                                    <i
                                        v-if="isItemDisabled(subItem)"
                                        class="pi pi-lock disabled-icon"></i>
                                </div>
                            </div>

                            <div
                                v-if="
                                    isCollapsed &&
                                    collapsedDropdown.visible &&
                                    collapsedDropdown.activeItem === item.label
                                "
                                class="collapsed-submenu-popup"
                                :style="collapsedDropdown.style"
                                @mouseenter="keepCollapsedDropdownOpen"
                                @mouseleave="hideCollapsedDropdown()">
                                <div class="popup-header">
                                    <i
                                        :class="item.icon"
                                        class="popup-icon"></i>
                                    <span class="popup-title">{{
                                        item.label
                                    }}</span>
                                </div>
                                <div class="popup-items">
                                    <div
                                        v-for="subItem in item.items"
                                        :key="subItem.label"
                                        class="popup-item"
                                        :class="{
                                            disabled: isItemDisabled(subItem),
                                        }"
                                        @click="
                                            isItemDisabled(subItem)
                                                ? null
                                                : handlePopupItemClick(
                                                      subItem.command,
                                                  )
                                        ">
                                        <i
                                            :class="subItem.icon"
                                            class="popup-item-icon"></i>
                                        <span class="popup-item-label">{{
                                            subItem.label
                                        }}</span>
                                        <i
                                            v-if="isItemDisabled(subItem)"
                                            class="pi pi-lock disabled-icon"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </nav>
            </div>
        </div>

        <div
            v-if="simplePopup.visible"
            class="simple-popup"
            :style="simplePopup.style">
            <div class="simple-popup-header">
                <span class="simple-popup-title">{{ simplePopup.text }}</span>
            </div>
        </div>

        <div
            v-if="isMobileSidebarVisible"
            class="sidebar-mobile-overlay"
            @click="isMobileSidebarVisible = false">
            <div class="sidebar-mobile" @click.stop>
                <div class="mobile-header">
                    <div class="logo-container">
                        <img
                            src="/logo_univalle.png"
                            alt="Logo Univalle"
                            class="logo-image" />
                        <span class="logo-text">SIGEST</span>
                    </div>
                    <button
                        @click="isMobileSidebarVisible = false"
                        class="close-mobile">
                        <i class="pi pi-times"></i>
                    </button>
                </div>

                <div class="mobile-content">
                    <nav class="custom-menu">
                        <div
                            v-for="item in menuItems"
                            :key="item.label"
                            class="menu-item">
                            <div
                                v-if="!item.items"
                                class="menu-link"
                                :class="{
                                    disabled: isItemDisabled(item),
                                }"
                                @click="
                                    isItemDisabled(item)
                                        ? null
                                        : handleMobileNavigation(item.command)
                                ">
                                <i :class="item.icon" class="menu-icon"></i>
                                <span class="menu-label">{{ item.label }}</span>
                                <i
                                    v-if="isItemDisabled(item)"
                                    class="pi pi-lock disabled-icon"></i>
                            </div>

                            <div v-else class="menu-dropdown">
                                <div
                                    class="menu-link dropdown-toggle"
                                    @click="
                                        isItemDisabled(item)
                                            ? null
                                            : toggleDropdown(item.label)
                                    "
                                    :class="{
                                        active: openDropdowns[item.label],
                                        disabled: isItemDisabled(item),
                                    }">
                                    <i :class="item.icon" class="menu-icon"></i>
                                    <span class="menu-label">{{
                                        item.label
                                    }}</span>
                                    <i
                                        v-if="!isItemDisabled(item)"
                                        class="pi pi-chevron-down dropdown-arrow"
                                        :class="{
                                            rotated: openDropdowns[item.label],
                                        }"></i>
                                    <i
                                        v-if="isItemDisabled(item)"
                                        class="pi pi-lock disabled-icon"></i>
                                </div>

                                <div
                                    class="submenu"
                                    :class="{
                                        open: openDropdowns[item.label],
                                    }">
                                    <div
                                        v-for="subItem in item.items"
                                        :key="subItem.label"
                                        class="submenu-item"
                                        :class="{
                                            disabled: isItemDisabled(subItem),
                                        }"
                                        @click="
                                            isItemDisabled(subItem)
                                                ? null
                                                : handleMobileNavigation(
                                                      subItem.command,
                                                  )
                                        ">
                                        <i
                                            :class="subItem.icon"
                                            class="submenu-icon"></i>
                                        <span class="submenu-label">{{
                                            subItem.label
                                        }}</span>
                                        <i
                                            v-if="isItemDisabled(subItem)"
                                            class="pi pi-lock disabled-icon"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </nav>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
import { useSidebar } from '@/composables/useSidebar';
import { useTopicApproval } from '@/composables/useTopicApproval';
import { useStudentAccess } from '@/composables/useStudentAccess';
import { useFormsLinks } from '@/composables/useFormsLinks';
import { DEFAULT_FORM_LINKS_2026 } from '@/services/formLinkService';
import getMenuByRole from '@/utils/menuByRole';
import '@/assets/sidebar.css';

const props = defineProps({
    collapsed: {
        type: Boolean,
        default: false,
    },
    mobileSidebarVisible: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['toggle-sidebar', 'update:mobileSidebarVisible']);
const router = useRouter();
const route = useRoute();
const { user } = useAuth();
const { closeMobileSidebar } = useSidebar();
const { isTopicApproved, checkTopicApproval } = useTopicApproval();
const {
    hasTutorAssigned,
    hasTribunalsAssigned,
    canAccessPrivateDefense,
    canAccessPrivateDefenseAfterBorrador,
    canAccessBorradorTribunal,
    canAccessPublicDefense,
    canAccessDefensaPublicaTribunal,
    canAccessDefensaPublicaDaap,
    checkAllAssignments,
} = useStudentAccess();

const formsRoleAudiences = {
    Docente: ['Docente'],
    DAAP: ['DAAP'],
    Secretaria: ['Secretaria'],
    Coordinadora: ['Coordinadora'],
    Directora: ['Directora'],
};

const currentFormAudiences = computed(() => {
    const role = user.value?.role;
    return role ? formsRoleAudiences[role] || [] : [];
});

const formsQueryEnabled = computed(() => currentFormAudiences.value.length > 0);

const formsQuery = useFormsLinks(currentFormAudiences, {
    enabled: formsQueryEnabled,
});

const hasFormsForRole = computed(() => {
    if (!currentFormAudiences.value.length) return false;

    if (formsQuery.isLoading.value) return true;

    const forms = formsQuery.data.value || [];
    if (forms.length > 0) return true;

    const fallback = DEFAULT_FORM_LINKS_2026.filter((item) => {
        const itemAudiences = item.audiences || [];
        return currentFormAudiences.value.some((audience) =>
            itemAudiences.includes(audience),
        );
    });

    return fallback.length > 0;
});

const menuItems = computed(() => {
    if (!user.value || !user.value.role) return [];

    const getApprovalStatus = () => {
        return user.value.role === 'Estudiante' ? isTopicApproved.value : true;
    };

    const getTutorStatus = () => {
        return user.value.role === 'Estudiante' ? hasTutorAssigned.value : true;
    };

    const getTribunalsStatus = () => {
        return user.value.role === 'Estudiante'
            ? hasTribunalsAssigned.value
            : true;
    };

    const getPrivateDefenseStatus = () => {
        const status =
            user.value.role === 'Estudiante'
                ? canAccessPrivateDefense.value
                : true;
        console.log('[AppSidebar] getPrivateDefenseStatus called:', {
            role: user.value.role,
            canAccessPrivateDefense: canAccessPrivateDefense.value,
            status,
        });
        return status;
    };

    const getPublicDefenseStatus = () => {
        const status =
            user.value.role === 'Estudiante'
                ? canAccessPublicDefense.value
                : true;
        console.log('[AppSidebar] getPublicDefenseStatus called:', {
            role: user.value.role,
            canAccessPublicDefense: canAccessPublicDefense.value,
            status,
        });
        return status;
    };

    const getPrivateDefenseAfterBorradorStatus = () => {
        return user.value.role === 'Estudiante'
            ? canAccessPrivateDefenseAfterBorrador.value
            : true;
    };

    const getBorradorTutorApprovalStatus = () => {
        return user.value.role === 'Estudiante'
            ? canAccessBorradorTribunal.value
            : true;
    };

    const getDefensaPublicaTutorApprovalStatus = () => {
        return user.value.role === 'Estudiante'
            ? canAccessDefensaPublicaTribunal.value
            : true;
    };

    const getDefensaPublicaDaapStatus = () => {
        return user.value.role === 'Estudiante'
            ? canAccessDefensaPublicaDaap.value
            : true;
    };

    console.log(
        'Menu items recomputed. Approval:',
        getApprovalStatus(),
        'Tutor:',
        getTutorStatus(),
        'Tribunals:',
        getTribunalsStatus(),
        'Private Defense:',
        getPrivateDefenseStatus(),
        'Public Defense:',
        getPublicDefenseStatus(),
    );
    const menuByRole = getMenuByRole(
        navigateTo,
        getApprovalStatus,
        getTutorStatus,
        getTribunalsStatus,
        getPrivateDefenseStatus,
        getPublicDefenseStatus,
        getPrivateDefenseAfterBorradorStatus,
        getBorradorTutorApprovalStatus,
        getDefensaPublicaTutorApprovalStatus,
        getDefensaPublicaDaapStatus,
    );

    const roleMenu = menuByRole[user.value.role] || [];
    const rolesWithForms = Object.keys(formsRoleAudiences);

    if (rolesWithForms.includes(user.value.role) && !hasFormsForRole.value) {
        return roleMenu.filter((item) => item.label !== 'Formularios');
    }

    return roleMenu;
});

const isItemDisabled = (item) => {
    if (user.value?.role !== 'Estudiante') return false;

    if (item.label === 'Perfil') {
        return !isTopicApproved.value || !hasTutorAssigned.value;
    }

    if (item.label === 'Perfil-Tribunal') {
        return !hasTribunalsAssigned.value;
    }

    if (item.label === 'Borrador') {
        return !canAccessPrivateDefense.value;
    }

    if (item.label === 'Borrador-Tutor') {
        return !canAccessPrivateDefense.value;
    }

    if (item.label === 'Borrador-Tribunal') {
        return !canAccessBorradorTribunal.value;
    }

    if (item.label === 'Perfil-DAAP') {
        return !canAccessPrivateDefense.value;
    }

    if (item.label === 'Borrador-DAAP') {
        return !canAccessPrivateDefenseAfterBorrador.value;
    }

    if (item.label === 'Defensa Privada') {
        return !canAccessPrivateDefenseAfterBorrador.value;
    }

    if (item.label === 'Defensa Pública') {
        return !canAccessPublicDefense.value;
    }

    if (item.label === 'Def. Pública-Tutor') {
        return !canAccessPublicDefense.value;
    }

    if (item.label === 'Def. Pública-Tribunal') {
        return !canAccessDefensaPublicaTribunal.value;
    }

    if (item.label === 'Def. Pública-DAAP') {
        return !canAccessDefensaPublicaDaap.value;
    }

    const protectedItems = ['Proyecto', 'Agenda', 'Historial de revisiones'];
    if (protectedItems.includes(item.label)) {
        return !isTopicApproved.value;
    }

    return false;
};

const forceCollapsedState = ref(false);

const checkStudentStatus = async () => {
    if (user.value?.role === 'Estudiante') {
        const studentId = sessionStorage.getItem('userId');
        if (studentId) {
            await Promise.all([
                checkTopicApproval(studentId),
                checkAllAssignments(studentId),
            ]);
        }
    }
};

onMounted(() => {
    checkStudentStatus();
});

watch(
    user,
    () => {
        checkStudentStatus();
    },
    { immediate: true },
);

watch([isTopicApproved, hasTutorAssigned, hasTribunalsAssigned], () => {
    console.log(
        'Status changed - Topic:',
        isTopicApproved.value,
        'Tutor:',
        hasTutorAssigned.value,
        'Tribunals:',
        hasTribunalsAssigned.value,
    );
});

const isCollapsed = computed({
    get: () => {
        if (forceCollapsedState.value) {
            return true;
        }
        return props.collapsed;
    },
    set: (value) => {
        if (!forceCollapsedState.value) {
            emit('toggle-sidebar', value);
        }
    },
});

const isMobileSidebarVisible = computed({
    get: () => props.mobileSidebarVisible,
    set: (value) => emit('update:mobileSidebarVisible', value),
});

const toggleSidebar = () => {
    if (collapsedDropdown.value.visible) {
        return;
    }
    emit('toggle-sidebar', !isCollapsed.value);
};

const navigateTo = (route) => {
    router.push(route);

    closeMobileSidebar();

    if (collapsedDropdown.value.visible) {
        collapsedDropdown.value.visible = false;
        collapsedDropdown.value.activeItem = null;
    }

    if (simplePopup.value.visible) {
        simplePopup.value.visible = false;
        simplePopup.value.text = '';
    }

    setTimeout(() => {
        forceCollapsedState.value = false;
    }, 100);
};

const openDropdowns = ref({});

const collapsedDropdown = ref({
    visible: false,
    activeItem: null,
    style: {},
    timeoutId: null,
});

const toggleDropdown = (itemLabel) => {
    openDropdowns.value[itemLabel] = !openDropdowns.value[itemLabel];
};

const showCollapsedDropdown = (itemLabel, event) => {
    forceCollapsedState.value = true;
    const rect = event.currentTarget.getBoundingClientRect();
    collapsedDropdown.value = {
        visible: true,
        activeItem: itemLabel,
        style: {
            position: 'fixed',
            left: `${rect.right + 8}px`,
            top: `${rect.top}px`,
            zIndex: 1100,
        },
        timeoutId: null,
    };
};

let hideDropdownTimeout = null;
const hideCollapsedDropdown = () => {
    hideDropdownTimeout = setTimeout(() => {
        collapsedDropdown.value.visible = false;
        collapsedDropdown.value.activeItem = null;
        forceCollapsedState.value = false;
    }, 200);
};

const keepCollapsedDropdownOpen = () => {
    if (hideDropdownTimeout) {
        clearTimeout(hideDropdownTimeout);
        hideDropdownTimeout = null;
    }
};

const handleCollapsedClick = (itemLabel, event) => {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    if (event.target) event.target.blur();
    if (
        collapsedDropdown.value.visible &&
        collapsedDropdown.value.activeItem === itemLabel
    ) {
        collapsedDropdown.value.visible = false;
        collapsedDropdown.value.activeItem = null;
    } else {
        showCollapsedDropdown(itemLabel, event);
    }
    return false;
};

const handlePopupItemClick = (command) => {
    if (typeof command === 'function') command();
    collapsedDropdown.value.visible = false;
    collapsedDropdown.value.activeItem = null;
    forceCollapsedState.value = false;
};

const simplePopup = ref({ visible: false, text: '', style: {} });
const showSimplePopup = (event, text) => {
    forceCollapsedState.value = true;
    const rect = event.currentTarget.getBoundingClientRect();
    simplePopup.value = {
        visible: true,
        text,
        style: {
            position: 'fixed',
            left: `${rect.right + 8}px`,
            top: `${rect.top}px`,
            zIndex: 1100,
        },
    };
};
const hideSimplePopup = () => {
    simplePopup.value.visible = false;
    simplePopup.value.text = '';
    forceCollapsedState.value = false;
};

const handleMobileNavigation = (command) => {
    if (typeof command === 'function') {
        command();
    }
    closeMobileSidebar();
};

const extractRouteFromCommand = (command) => {
    if (typeof command !== 'function') return null;

    const fnString = command.toString();

    let match = fnString.match(/navigateTo\(['"]([^'"]+)['"]\)/);
    if (match && match[1]) return match[1];

    match = fnString.match(/['"](\/[^'"]+)['"]/);
    if (match && match[1]) return match[1];

    return null;
};

const isMenuItemActive = (item) => {
    if (item.items && Array.isArray(item.items)) {
        return item.items.some((sub) => {
            const targetRoute = extractRouteFromCommand(sub.command);
            if (targetRoute) return isRouteActive(targetRoute);
            return false;
        });
    }

    const targetRoute = extractRouteFromCommand(item.command);
    if (targetRoute) return isRouteActive(targetRoute);

    return false;
};

const routeActiveAliases = {
    '/students/topic': ['/students/rejected-topic'],
    '/docente/profiles': [
        '/docente/profile',
        '/docente/tribunals',
        '/docente/tribunal',
    ],
    '/docente/borrador': ['/docente/borrador-tribunal'],
    '/docente/defensa-publica': ['/docente/defensa-publica-tribunal'],
    '/secretary/public-defenses-tribunal': [
        '/secretary/public-defense-tribunal',
    ],
    '/coordinator/public-defenses-tribunal': [
        '/coordinator/public-defense-tribunal',
    ],
    '/directora/public-defenses-tribunal': [
        '/directora/public-defense-tribunal',
    ],
};

const isPathWithinBase = (currentPath, basePath) => {
    if (!basePath) return false;
    return currentPath === basePath || currentPath.startsWith(`${basePath}/`);
};

const normalizeRoutePath = (path) => {
    const normalized = path.replace(/\/+$/, '');
    return normalized || '/';
};

const parseRouteTarget = (targetRoute) => {
    const [rawPath, rawQuery] = targetRoute.split('?');
    const normalizedPath = normalizeRoutePath(rawPath || '/');
    const expectedQuery = {};

    if (rawQuery) {
        const queryParams = new URLSearchParams(rawQuery);
        queryParams.forEach((value, key) => {
            expectedQuery[key] = value;
        });
    }

    return {
        path: normalizedPath,
        expectedQuery,
    };
};

const doesExpectedQueryMatch = (expectedQuery) => {
    const expectedKeys = Object.keys(expectedQuery || {});
    if (!expectedKeys.length) return true;

    return expectedKeys.every((key) => {
        const currentValue = route.query?.[key];
        return String(currentValue ?? '') === String(expectedQuery[key]);
    });
};

const isRouteActive = (targetRoute) => {
    const currentPath = route.path;
    const { path: normalizedTarget, expectedQuery } =
        parseRouteTarget(targetRoute);

    if (isPathWithinBase(currentPath, normalizedTarget)) {
        return doesExpectedQueryMatch(expectedQuery);
    }

    const targetSegments = normalizedTarget.split('/').filter(Boolean);

    if (targetSegments.length >= 2) {
        const lastSegment = targetSegments[targetSegments.length - 1];
        if (lastSegment.endsWith('s') && lastSegment.length > 1) {
            const singularSegment = lastSegment.slice(0, -1);
            const singularBase = `/${targetSegments
                .slice(0, -1)
                .join('/')}/${singularSegment}`;

            if (isPathWithinBase(currentPath, singularBase)) {
                return doesExpectedQueryMatch(expectedQuery);
            }
        }
    }

    const aliases = routeActiveAliases[normalizedTarget] || [];
    for (const alias of aliases) {
        if (isPathWithinBase(currentPath, alias)) {
            return doesExpectedQueryMatch(expectedQuery);
        }
    }

    return false;
};
</script>
