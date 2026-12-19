<template>
    <div class="docente-profiles-page">
        <PageHeader :title="pageTitle" :breadcrumb="breadcrumbItems" />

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

        <div class="filters-row">
            <div class="search-wrapper">
                <i class="pi pi-search search-icon"></i>
                <input
                    type="text"
                    v-model="searchQuery"
                    placeholder="Buscar por nombre del estudiante o título del tema..."
                    class="search-input"
                    @input="setSearchQuery($event.target.value)" />
            </div>

            <div class="role-filter-wrapper">
                <label for="roleFilter" class="role-filter-label"
                    >Filtrar por:</label
                >
                <select
                    id="roleFilter"
                    class="role-filter-select"
                    :value="roleFilter"
                    @change="setRoleFilter($event.target.value)">
                    <option value="todos">Todos</option>
                    <option value="tutor">Tutor</option>
                    <option value="tribunal">Tribunal</option>
                </select>
            </div>
        </div>

        <DataTable
            :columns="columns"
            :data="filteredRows"
            :loading="loading"
            :actions="actions"
            :actionLoading="() => false"
            :paginated="false"
            @action="handleAction" />
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import DataTable from '@/components/ui/DataTable.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import { useDocenteUnifiedAssignments } from '@/composables/useDocenteUnifiedAssignments';

const props = defineProps({
    stage: {
        type: String,
        required: true,
        validator: (value) =>
            ['perfil', 'borrador', 'defensa_publica'].includes(value),
    },
});

const router = useRouter();

const stageRef = computed(() => props.stage);

const {
    loading,
    filteredRows,
    activeTab,
    roleFilter,
    searchQuery,
    setActiveTab,
    setRoleFilter,
    setSearchQuery,
} = useDocenteUnifiedAssignments(stageRef);

const pageTitle = computed(() => {
    if (props.stage === 'perfil') return 'Perfiles';
    if (props.stage === 'borrador') return 'Borradores';
    return 'Defensa Pública';
});

const breadcrumbItems = computed(() => {
    if (props.stage === 'perfil') return [{ label: 'Perfiles' }];
    if (props.stage === 'borrador') return [{ label: 'Borradores' }];
    return [{ label: 'Defensa Pública' }];
});

const columns = [
    { key: 'fullName', label: 'Estudiante' },
    { key: 'topicTitle', label: 'Título del Tema' },
    { key: 'career', label: 'Carrera' },
    { key: 'modalidad', label: 'Modalidad' },
    { key: 'reviewerLabel', label: 'Revisión' },
];

const actions = [
    {
        key: 'details',
        label: 'Ver detalles',
        icon: 'pi pi-eye',
        variant: 'primary',
    },
];

const handleAction = (action, row) => {
    if (action !== 'details' || !row?.detailRoute) return;
    router.push(row.detailRoute);
};
</script>

<style scoped>
.docente-profiles-page {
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

.filters-row {
    margin-bottom: 24px;
    display: flex;
    gap: 1rem;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
}

.search-wrapper {
    position: relative;
    max-width: 500px;
    width: 100%;
    flex: 1;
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

.role-filter-wrapper {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.role-filter-label {
    font-size: 0.9rem;
    color: #374151;
    font-weight: 600;
}

.role-filter-select {
    padding: 0.55rem 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    color: #374151;
    background-color: #fff;
    font-size: 0.9rem;
}

.role-filter-select:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.12);
}

@media (max-width: 768px) {
    .filters-row {
        align-items: stretch;
    }

    .role-filter-wrapper {
        justify-content: flex-start;
    }
}

:deep(.table th:nth-child(3)),
:deep(.table td:nth-child(3)) {
    width: 17%;
    max-width: 180px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

:deep(.table th:nth-child(6)),
:deep(.table td:nth-child(6)) {
    width: 10%;
    min-width: 90px;
    text-align: center;
}
</style>
