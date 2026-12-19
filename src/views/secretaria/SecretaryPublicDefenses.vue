<template>
    <div class="secretary-public-defenses-page">
        <PageHeader title="Defensas Públicas" :breadcrumb="breadcrumbItems" />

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
            :data="filteredDefenses"
            :loading="loading"
            :externalPagination="pagination"
            :visiblePages="visiblePages"
            :actions="actions"
            :actionLoading="() => false"
            :paginated="true"
            @goToFirstPage="goToFirstPage"
            @previousPage="previousPage"
            @goToPage="goToPage"
            @nextPage="nextPage"
            @goToLastPage="goToLastPage"
            @action="handleAction">
        </DataTable>
    </div>
</template>

<script setup>
import { computed, toRef } from 'vue';
import { useRouter } from 'vue-router';
import DataTable from '@/components/ui/DataTable.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import { useSecretaryPublicDefenses } from '@/composables/useSecretaryPublicDefenses';

const props = defineProps({
    view: {
        type: String,
        default: 'tutor',
    },
});

const router = useRouter();
const viewRef = toRef(props, 'view');
const titleSuffix = computed(() =>
    props.view === 'tribunal' ? 'Tribunal' : 'Tutor',
);
const breadcrumbItems = computed(() => [
    { label: `Defensas Públicas - ${titleSuffix.value}` },
]);

const actions = [
    {
        key: 'details',
        label: 'Ver Detalles',
        icon: 'pi pi-eye',
    },
];

const {
    filteredDefenses,
    loading,
    pagination,
    visiblePages,
    searchQuery,
    activeTab,
    setActiveTab,
    setSearchQuery,
    goToPage,
    nextPage,
    previousPage,
} = useSecretaryPublicDefenses(viewRef);

const columns = computed(() => {
    const baseColumns = [
        { key: 'fullName', label: 'Estudiante' },
        { key: 'topicTitle', label: 'Título del Tema' },
        { key: 'career', label: 'Carrera' },
        { key: 'modalidad', label: 'Modalidad' },
    ];

    return baseColumns;
});

const handleAction = (actionKey, item) => {
    if (actionKey === 'details') {
        let routePrefix = '/secretary';
        if (router.currentRoute.value.path.startsWith('/coordinator')) {
            routePrefix = '/coordinator';
        } else if (router.currentRoute.value.path.startsWith('/directora')) {
            routePrefix = '/directora';
        }
        if (props.view === 'tribunal') {
            router.push(`${routePrefix}/public-defense-tribunal/${item.id}`);
            return;
        }

        router.push(`${routePrefix}/public-defense/${item.id}`);
    }
};

function goToFirstPage() {
    goToPage(1);
}

function goToLastPage() {
    goToPage(pagination.value.totalPages);
}
</script>

<style scoped>
.secretary-public-defenses-page {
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

.tutor-name {
    font-weight: 500;
    color: #374151;
}
</style>
