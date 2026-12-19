<template>
    <div class="users-page">
        <PageHeader
            :title="'Gestión de Usuarios'"
            :breadcrumb="breadcrumbItems" />

        <div class="tabs-container">
            <div class="tabs">
                <button
                    class="tab-button"
                    :class="{ active: activeTab === 'all' }"
                    @click="setActiveTab('all')">
                    Todos
                </button>
                <button
                    class="tab-button"
                    :class="{ active: activeTab === 'students' }"
                    @click="setActiveTab('students')">
                    Estudiantes
                </button>
                <button
                    class="tab-button"
                    :class="{ active: activeTab === 'teachers' }"
                    @click="setActiveTab('teachers')">
                    Docentes
                </button>
                <button
                    class="tab-button"
                    :class="{ active: activeTab === 'administrative' }"
                    @click="setActiveTab('administrative')">
                    Administrativos
                </button>
            </div>
        </div>

        <Card>
            <template #header>
                <TableHeader
                    v-model="searchTerm"
                    :searchPlaceholder="'Buscar por nombre o cédula...'"
                    :searching="searching"
                    :buttonLabel="'Nuevo Usuario'"
                    buttonIcon="pi pi-plus"
                    @search-input="onSearchInput"
                    @button-click="openNewUserDialog" />
            </template>
            <template #content>
                <DataTable
                    :data="currentUsers"
                    :loading="loading"
                    :columns="userColumns"
                    :actions="userActions"
                    :actionLoading="() => false"
                    :paginated="true"
                    :externalPagination="currentPagination"
                    :visiblePages="visiblePages"
                    @action="handleAction"
                    @goToFirstPage="goToFirstPage"
                    @previousPage="previousPage"
                    @goToPage="goToPage"
                    @nextPage="nextPage"
                    @goToLastPage="goToLastPage">
                    <template #cell-active="{ value }">
                        <span :class="{ 'inactive-text': !value }">
                            {{ value ? 'Activo' : 'Inactivo' }}
                        </span>
                    </template>
                </DataTable>
            </template>
        </Card>

        <Dialog
            v-model:visible="showNewUserDialog"
            modal
            :header="selectedUser ? 'Editar Usuario' : 'Nuevo Usuario'"
            :style="{ width: '50rem' }">
            <div class="dialog-content">
                <UserForm
                    :user="selectedUser"
                    :loading="
                        createUserMutation.isPending.value ||
                        updateUserMutation.isPending.value
                    "
                    @save="handleSaveUser"
                    @error="handleFormError"
                    @cancel="closeDialog" />
            </div>
        </Dialog>

        <ConfirmDialog
            v-model:visible="showConfirmDialog"
            :header="confirmAction.title"
            :message="confirmAction.message"
            :confirmLabel="confirmAction.confirmLabel"
            :confirmSeverity="confirmAction.severity"
            :loading="confirmLoading"
            @cancel="showConfirmDialog = false"
            @confirm="executeConfirmedAction" />
    </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue';
import DataTable from '@/components/ui/DataTable.vue';
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue';
import UserForm from '@/components/forms/UserForm.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import TableHeader from '@/components/ui/TableHeader.vue';
import {
    useUsers,
    useUsersByRole,
    useCreateUser,
    useUpdateUser,
    useActivateUser,
    useDeactivateUser,
} from '@/composables/useUsers.js';
import { useNotifications } from '@/composables/useNotifications.js';
import Card from 'primevue/card';
import Dialog from 'primevue/dialog';

const { showSuccess, showError } = useNotifications();

const showNewUserDialog = ref(false);
const showConfirmDialog = ref(false);
const confirmLoading = ref(false);
const selectedUser = ref(null);
const activeTab = ref('all');

const searchTermAll = ref('');
const searchTermStudents = ref('');
const searchTermTeachers = ref('');
const searchTermAdministrative = ref('');
const searching = ref(false);

const currentPageAll = ref(1);
const currentPageStudents = ref(1);
const currentPageTeachers = ref(1);
const currentPageAdministrative = ref(1);
const pageSize = ref(10);

let searchTimeout = null;

const { data: allUsersData, isLoading: isLoadingAll } = useUsers(
    computed(() => currentPageAll.value),
    computed(() => searchTermAll.value),
    computed(() => pageSize.value),
);

const { data: studentsData, isLoading: isLoadingStudents } = useUsersByRole(
    computed(() => ['Estudiante']),
    computed(() => currentPageStudents.value),
    computed(() => searchTermStudents.value),
    computed(() => pageSize.value),
);

const { data: teachersData, isLoading: isLoadingTeachers } = useUsersByRole(
    computed(() => ['Docente']),
    computed(() => currentPageTeachers.value),
    computed(() => searchTermTeachers.value),
    computed(() => pageSize.value),
);

const { data: administrativeData, isLoading: isLoadingAdministrative } =
    useUsersByRole(
        computed(() => [
            'Directora',
            'Secretaria',
            'Administrador',
            'Coordinadora',
            'DAAP',
        ]),
        computed(() => currentPageAdministrative.value),
        computed(() => searchTermAdministrative.value),
        computed(() => pageSize.value),
    );

const createUserMutation = useCreateUser();
const updateUserMutation = useUpdateUser();
const activateUserMutation = useActivateUser();
const deactivateUserMutation = useDeactivateUser();

const currentUsers = computed(() => {
    switch (activeTab.value) {
        case 'all':
            return allUsersData.value?.users || [];
        case 'students':
            return studentsData.value?.users || [];
        case 'teachers':
            return teachersData.value?.users || [];
        case 'administrative':
            return administrativeData.value?.users || [];
        default:
            return [];
    }
});

const currentPagination = computed(() => {
    const defaultPagination = {
        currentPage: 1,
        pageSize: 10,
        totalUsers: 0,
        totalPages: 0,
        hasMore: false,
        hasPrevious: false,
    };

    switch (activeTab.value) {
        case 'all':
            return allUsersData.value?.pagination || defaultPagination;
        case 'students':
            return studentsData.value?.pagination || defaultPagination;
        case 'teachers':
            return teachersData.value?.pagination || defaultPagination;
        case 'administrative':
            return administrativeData.value?.pagination || defaultPagination;
        default:
            return defaultPagination;
    }
});

const loading = computed(() => {
    switch (activeTab.value) {
        case 'all':
            return isLoadingAll.value;
        case 'students':
            return isLoadingStudents.value;
        case 'teachers':
            return isLoadingTeachers.value;
        case 'administrative':
            return isLoadingAdministrative.value;
        default:
            return false;
    }
});

const searchTerm = computed({
    get() {
        switch (activeTab.value) {
            case 'all':
                return searchTermAll.value;
            case 'students':
                return searchTermStudents.value;
            case 'teachers':
                return searchTermTeachers.value;
            case 'administrative':
                return searchTermAdministrative.value;
            default:
                return '';
        }
    },
    set(value) {
        switch (activeTab.value) {
            case 'all':
                searchTermAll.value = value;
                break;
            case 'students':
                searchTermStudents.value = value;
                break;
            case 'teachers':
                searchTermTeachers.value = value;
                break;
            case 'administrative':
                searchTermAdministrative.value = value;
                break;
        }
    },
});

const currentPage = computed({
    get() {
        switch (activeTab.value) {
            case 'all':
                return currentPageAll.value;
            case 'students':
                return currentPageStudents.value;
            case 'teachers':
                return currentPageTeachers.value;
            case 'administrative':
                return currentPageAdministrative.value;
            default:
                return 1;
        }
    },
    set(value) {
        switch (activeTab.value) {
            case 'all':
                currentPageAll.value = value;
                break;
            case 'students':
                currentPageStudents.value = value;
                break;
            case 'teachers':
                currentPageTeachers.value = value;
                break;
            case 'administrative':
                currentPageAdministrative.value = value;
                break;
        }
    },
});

const visiblePages = computed(() => {
    const current = currentPagination.value.currentPage;
    const total = currentPagination.value.totalPages;
    const pages = [];

    if (total <= 5) {
        for (let i = 1; i <= total; i++) {
            pages.push(i);
        }
    } else {
        let start = Math.max(1, current - 2);
        let end = Math.min(total, current + 2);

        if (end - start < 4) {
            if (start === 1) {
                end = Math.min(total, start + 4);
            } else {
                start = Math.max(1, end - 4);
            }
        }

        for (let i = start; i <= end; i++) {
            pages.push(i);
        }
    }

    return pages;
});

const confirmAction = ref({
    title: '',
    message: '',
    confirmLabel: '',
    severity: 'danger',
    action: null,
    userId: null,
});

const userColumns = [
    { key: 'fullName', label: 'Nombre Completo', field: 'fullName' },
    { key: 'cedula', label: 'Cédula', field: 'cedula' },
    { key: 'email', label: 'Email', field: 'email' },
    { key: 'phone', label: 'Teléfono', field: 'phone' },
    { key: 'role', label: 'Rol', field: 'role' },
    { key: 'active', label: 'Estado', field: 'active', type: 'boolean' },
];

const userActions = [
    {
        key: 'edit',
        label: 'Editar',
        icon: 'pi pi-pencil',
        variant: 'primary',
    },
    {
        key: 'toggle-status',
        label: (user) => (user.active ? 'Desactivar' : 'Activar'),
        icon: (user) => (user.active ? 'pi pi-ban' : 'pi pi-check-circle'),
        variant: (user) => (user.active ? 'danger' : 'success'),
    },
];

const breadcrumbItems = ref([{ label: 'Usuarios' }]);

const setActiveTab = (tab) => {
    activeTab.value = tab;
};

const onSearchInput = () => {
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }

    searching.value = true;
    searchTimeout = setTimeout(() => {
        currentPage.value = 1;
        searching.value = false;
    }, 500);
};

const openNewUserDialog = () => {
    selectedUser.value = null;
    showNewUserDialog.value = true;
};

const closeDialog = () => {
    showNewUserDialog.value = false;
    selectedUser.value = null;
};

const editUser = (user) => {
    selectedUser.value = { ...user };
    showNewUserDialog.value = true;
};

const showDeactivateConfirmation = (user) => {
    const userName = user.fullName || '';
    confirmAction.value = {
        title: 'Confirmar Desactivación',
        message: `¿Está seguro de que desea desactivar al usuario ${userName}?`,
        confirmLabel: 'Desactivar',
        severity: 'danger',
        action: 'deactivate',
        userId: user.id,
    };
    showConfirmDialog.value = true;
};

const showActivateConfirmation = (user) => {
    const userName = user.fullName || '';
    confirmAction.value = {
        title: 'Confirmar Activación',
        message: `¿Está seguro de que desea activar al usuario ${userName}?`,
        confirmLabel: 'Activar',
        severity: 'success',
        action: 'activate',
        userId: user.id,
    };
    showConfirmDialog.value = true;
};

const executeConfirmedAction = async () => {
    confirmLoading.value = true;
    try {
        if (confirmAction.value.action === 'deactivate') {
            await deactivateUserMutation.mutateAsync(
                confirmAction.value.userId,
            );
            showSuccess('Usuario desactivado correctamente');
        } else if (confirmAction.value.action === 'activate') {
            await activateUserMutation.mutateAsync(confirmAction.value.userId);
            showSuccess('Usuario activado correctamente');
        }
    } catch (error) {
        showError(error.message || 'Error al cambiar el estado del usuario');
    } finally {
        confirmLoading.value = false;
        showConfirmDialog.value = false;
    }
};

const handleSaveUser = async (userData) => {
    try {
        if (selectedUser.value) {
            await updateUserMutation.mutateAsync({
                id: selectedUser.value.id,
                ...userData,
            });
            showSuccess('Usuario actualizado correctamente');
        } else {
            await createUserMutation.mutateAsync(userData);
            showSuccess('Usuario creado correctamente');
        }
        closeDialog();
    } catch (error) {
        showError(error.message || 'Error al guardar usuario');
    }
};

const handleFormError = (errors) => {
    if (errors && Object.keys(errors).length > 0) {
        const errorMessage = Object.values(errors).join(', ');
        showError(
            errorMessage || 'Por favor, corrige los errores en el formulario',
        );
    }
};

const goToPage = (page) => {
    if (
        page >= 1 &&
        page <= currentPagination.value.totalPages &&
        page !== currentPage.value
    ) {
        currentPage.value = page;
    }
};

const goToFirstPage = () => {
    goToPage(1);
};

const goToLastPage = () => {
    goToPage(currentPagination.value.totalPages);
};

const nextPage = () => {
    if (currentPagination.value.hasMore) {
        goToPage(currentPage.value + 1);
    }
};

const previousPage = () => {
    if (currentPagination.value.hasPrevious) {
        goToPage(currentPage.value - 1);
    }
};

const handleAction = async (action, user) => {
    if (action === 'edit') {
        editUser(user);
    } else if (action === 'toggle-status') {
        if (user.active) {
            showDeactivateConfirmation(user);
        } else {
            showActivateConfirmation(user);
        }
    }
};

onUnmounted(() => {
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }
});
</script>

<style scoped>
:deep(.p-breadcrumb) {
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
}

.tabs-container {
    margin-bottom: 24px;
}

.tabs {
    display: flex;
    border-bottom: 1px solid #e5e7eb;
    margin-bottom: 20px;
}

.tab-button {
    padding: 12px 24px;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 16px;
    font-weight: 500;
    color: #6b7280;
    border-bottom: 3px solid transparent;
    transition: all 0.3s ease;
    position: relative;
    outline: none;
}

.tab-button:hover {
    color: var(--primary-color);
    background-color: #f8fafc;
}

.tab-button.active {
    color: var(--primary-color);
    border-bottom-color: var(--primary-color);
    background-color: #f8fafc;
    font-weight: 600;
}

.tab-button:focus {
    outline: none;
    box-shadow: none;
}

.pagination-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    border-top: 1px solid #e5e7eb;
    background: #f9fafb;
}

.pagination-info {
    color: #6b7280;
    font-size: 0.875rem;
}

.pagination-controls {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.page-numbers {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    margin: 0 0.5rem;
}

.inactive-text {
    color: #ff9800;
    font-weight: 500;
}
</style>
