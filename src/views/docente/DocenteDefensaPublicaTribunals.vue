<template>
    <div class="docente-tribunals-page">
        <PageHeader
            title="Doc. Final donde soy Tribunal"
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
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import DataTable from '@/components/ui/DataTable.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import { useDocenteDefensaPublicaTribunals } from '@/composables/useDocenteDefensaPublicaTribunals';

const router = useRouter();
const breadcrumbItems = [{ label: 'Def. Pública-Tribunal' }];

const docenteId = computed(() => sessionStorage.getItem('userId'));

const actions = [
    {
        key: 'details',
        label: 'Ver Detalles',
        icon: 'pi pi-eye',
    },
];

const { tribunals, loading, activeTab, setActiveTab } =
    useDocenteDefensaPublicaTribunals(docenteId);

const columns = computed(() => [
    { key: 'fullName', label: 'Estudiante' },
    { key: 'topicTitle', label: 'Título del Tema' },
    { key: 'career', label: 'Carrera' },
    { key: 'modalidad', label: 'Modalidad' },
    { key: 'myApprovalStatus', label: 'Mi Estado' },
]);

const handleAction = (actionKey, item) => {
    if (actionKey === 'details') {
        router.push(`/docente/defensa-publica-tribunal/${item.id}`);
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
</style>
