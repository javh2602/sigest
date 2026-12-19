<template>
    <div class="docente-tribunals-page">
        <PageHeader
            title="Mis Tribunales Asignados"
            :breadcrumb="breadcrumbItems" />

        <div class="tabs-container">
            <div class="tabs">
                <button
                    class="tab-button"
                    :class="{ active: activeTab === 'pendientes' }"
                    @click="setActiveTab('pendientes')">
                    Pendientes
                </button>
                <button
                    class="tab-button"
                    :class="{ active: activeTab === 'aprobados' }"
                    @click="setActiveTab('aprobados')">
                    Aprobados
                </button>
            </div>
        </div>

        <DataTable
            :columns="columns"
            :data="tribunals"
            :loading="loading"
            :actions="actions"
            :actionLoading="() => false"
            :paginated="false"
            @action="handleAction">
            <template #cell-myApprovalStatus="{ item }">
                <span
                    class="approval-badge"
                    :class="getApprovalClass(item.myApprovalStatus)">
                    {{ getApprovalText(item.myApprovalStatus) }}
                </span>
            </template>
        </DataTable>
    </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DataTable from '@/components/ui/DataTable.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import { useDocenteTribunals } from '@/composables/useDocenteTribunals';

const router = useRouter();
const breadcrumbItems = [{ label: 'Mis Tribunales' }];

const docenteId = computed(() => sessionStorage.getItem('userId'));

const actions = [
    {
        key: 'details',
        label: 'Ver Detalles',
        icon: 'pi pi-eye',
    },
];

const { tribunals, loading, activeTab, setActiveTab } =
    useDocenteTribunals(docenteId);

const columns = computed(() => [
    { key: 'fullName', label: 'Estudiante' },
    { key: 'topicTitle', label: 'Título del Tema' },
    { key: 'career', label: 'Carrera' },
    { key: 'modalidad', label: 'Modalidad' },
    { key: 'myApprovalStatus', label: 'Mi Estado' },
]);

const handleAction = (actionKey, item) => {
    if (actionKey === 'details') {
        router.push(`/docente/tribunal/${item.id}`);
    }
};

const getApprovalClass = (status) => {
    switch (status) {
        case 'approved':
            return 'approved';
        case 'rejected':
            return 'rejected';
        case 'pending':
        default:
            return 'pending';
    }
};

const getApprovalText = (status) => {
    switch (status) {
        case 'approved':
            return 'Aprobado';
        case 'rejected':
            return 'Rechazado';
        case 'pending':
        default:
            return 'Pendiente';
    }
};
</script>

<style scoped>
.docente-tribunals-page {
    padding: 24px;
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

.search-container {
    margin-bottom: 24px;
}

.search-wrapper {
    position: relative;
    max-width: 500px;
}

.search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #666;
    font-size: 16px;
}

.search-input {
    width: 100%;
    padding: 12px 12px 12px 40px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.3s ease;
}

.search-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.search-input::placeholder {
    color: #9ca3af;
}
</style>
