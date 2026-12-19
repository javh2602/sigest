<template>
    <div class="tutor-profiles-page">
        <PageHeader :title="pageTitle" />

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

        <div class="search-container">
            <div class="search-wrapper">
                <i class="pi pi-search search-icon"></i>
                <input
                    type="text"
                    v-model="searchQuery"
                    placeholder="Buscar por nombre del estudiante o título del tema..."
                    class="search-input"
                    @input="setSearchQuery($event.target.value)" />
            </div>
        </div>

        <DataTable
            :columns="columns"
            :data="paginatedDocuments"
            :loading="loading"
            :externalPagination="pagination"
            :visiblePages="visiblePages"
            :actions="actions"
            :actionLoading="() => false"
            :paginated="false"
            @action="handleAction"
            @goToFirstPage="goToFirstPage"
            @previousPage="previousPage"
            @goToPage="goToPage"
            @nextPage="nextPage"
            @goToLastPage="goToLastPage" />
    </div>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import DataTable from '@/components/ui/DataTable.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import { useDaapDocuments } from '@/composables/useDaapDocuments';

const props = defineProps({
    type: {
        type: String,
        required: true,
    },
});

const router = useRouter();

const pageTitle = computed(() => {
    if (props.type === 'perfil') return 'Perfiles DAAP';
    if (props.type === 'borrador') return 'Borradores DAAP';
    return 'Defensas Públicas DAAP';
});

const {
    loading,
    activeTab,
    searchQuery,
    paginatedDocuments,
    pagination,
    visiblePages,
    setActiveTab,
    setSearchQuery,
    goToPage,
    refetch,
} = useDaapDocuments(computed(() => props.type));

const columns = [
    { key: 'studentName', label: 'Estudiante' },
    { key: 'topicTitle', label: 'Título del Tema' },
    { key: 'career', label: 'Carrera' },
    { key: 'modalidad', label: 'Modalidad' },
];

const actions = computed(() => [
    {
        key: 'details',
        label: 'Ver detalles',
        icon: 'pi pi-eye',
        variant: 'primary',
    },
]);

const handleAction = (action, row) => {
    if (action !== 'details') return;
    router.push(`/daap/${props.type}/${row.id}`);
};

const goToFirstPage = () => goToPage(1);
const goToLastPage = () => goToPage(pagination.value.totalPages);
const nextPage = () => {
    if (pagination.value.hasMore) goToPage(pagination.value.currentPage + 1);
};
const previousPage = () => {
    if (pagination.value.hasPrevious)
        goToPage(pagination.value.currentPage - 1);
};

onMounted(async () => {
    await refetch();
});

watch(
    () => props.type,
    async () => {
        searchQuery.value = '';
        await setActiveTab('pendientes');
        goToPage(1);
        await refetch();
    },
);
</script>

<style scoped>
.tutor-profiles-page {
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
    transition: border-color 0.2s;
}
.search-input:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}
</style>
