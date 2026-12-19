
<template>
    <div class="docente-stats-page">
        <PageHeader
            :title="'Carga Docente'"
            :breadcrumb="breadcrumbItems" />

        <Card>
            <template #header>
                <TableHeader
                    v-model="searchTerm"
                    :searchPlaceholder="'Buscar por nombre o especialidad...'"
                    :searching="false"
                    :hideButton="true"
                    @search-input="onSearchInput" />
            </template>
            <template #content>
                <DataTable
                    :data="docentes"
                    :loading="isLoading"
                    :columns="docenteColumns"
                    :paginated="true"
                    :externalPagination="pagination"
                    :visiblePages="visiblePages"
                    @goToFirstPage="goToFirstPage"
                    @previousPage="previousPage"
                    @goToPage="goToPage"
                    @nextPage="nextPage"
                    @goToLastPage="goToLastPage">
                    <template #cell-temasTotal="{ item }">
                        <div class="stat-group">
                            <div class="stat-badge total-badge">
                                <span class="stat-label">Total</span>
                                <span class="stat-value">{{ item.temasTotal }}</span>
                            </div>
                            <div class="stat-details-row">
                                <div class="stat-badge pending-badge" title="En Curso">
                                    <i class="pi pi-clock"></i>
                                    <span>{{ item.temasEnCurso }}</span>
                                </div>
                                <div class="stat-badge completed-badge" title="Concluidos">
                                    <i class="pi pi-check-circle"></i>
                                    <span>{{ item.temasConcluidos }}</span>
                                </div>
                            </div>
                        </div>
                    </template>
                    <template #cell-perfilesTotal="{ item }">
                        <div class="stat-group">
                            <div class="stat-badge total-badge">
                                <span class="stat-label">Total</span>
                                <span class="stat-value">{{ item.perfilesTotal }}</span>
                            </div>
                            <div class="stat-details-row">
                                <div class="stat-badge pending-badge" title="En Curso">
                                    <i class="pi pi-clock"></i>
                                    <span>{{ item.perfilesEnCurso }}</span>
                                </div>
                                <div class="stat-badge completed-badge" title="Concluidos">
                                    <i class="pi pi-check-circle"></i>
                                    <span>{{ item.perfilesConcluidos }}</span>
                                </div>
                            </div>
                        </div>
                    </template>
                    <template #cell-tribunalesTotal="{ item }">
                        <div class="stat-group">
                            <div class="stat-badge total-badge">
                                <span class="stat-label">Total</span>
                                <span class="stat-value">{{ item.tribunalesTotal }}</span>
                            </div>
                            <div class="stat-details-row">
                                <div class="stat-badge pending-badge" title="En Curso">
                                    <i class="pi pi-clock"></i>
                                    <span>{{ item.tribunalesEnCurso }}</span>
                                </div>
                                <div class="stat-badge completed-badge" title="Concluidos">
                                    <i class="pi pi-check-circle"></i>
                                    <span>{{ item.tribunalesConcluidos }}</span>
                                </div>
                            </div>
                        </div>
                    </template>
                </DataTable>
            </template>
        </Card>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import DataTable from '@/components/ui/DataTable.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import TableHeader from '@/components/ui/TableHeader.vue';
import { useDocenteStats } from '@/composables/useDocenteStats.js';
import Card from 'primevue/card';

const { docentes, isLoading, isError, onSearch, currentPage, totalRecords, rowsPerPage } =
    useDocenteStats();

const searchTerm = ref('');

const breadcrumbItems = ref([{ label: 'Carga Docente' }]);

const pagination = computed(() => {
    const totalPages = Math.ceil(totalRecords.value / rowsPerPage.value);
    return {
        currentPage: currentPage.value,
        pageSize: rowsPerPage.value,
        totalUsers: totalRecords.value,
        totalPages,
        hasMore: currentPage.value < totalPages,
        hasPrevious: currentPage.value > 1,
    };
});

const visiblePages = computed(() => {
    const current = pagination.value.currentPage;
    const total = pagination.value.totalPages;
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

const docenteColumns = [
    { key: 'fullName', label: 'Nombre Completo', field: 'fullName' },
    { key: 'especialidad', label: 'Especialidad', field: 'especialidad' },
    {
        key: 'temasTotal',
        label: 'Temas (Asesor)',
        field: 'temasTotal',
        tooltip: 'Total / En Curso / Concluidos',
    },
    {
        key: 'perfilesTotal',
        label: 'Perfiles (Tutor)',
        field: 'perfilesTotal',
        tooltip: 'Total / En Curso / Concluidos',
    },
    {
        key: 'tribunalesTotal',
        label: 'Tribunales',
        field: 'tribunalesTotal',
        tooltip: 'Total / En Curso / Concluidos',
    },
];

const onSearchInput = () => {
    onSearch(searchTerm.value);
};

const goToPage = (page) => {
    if (
        page >= 1 &&
        page <= pagination.value.totalPages &&
        page !== currentPage.value
    ) {
        currentPage.value = page;
    }
};

const goToFirstPage = () => {
    goToPage(1);
};

const goToLastPage = () => {
    goToPage(pagination.value.totalPages);
};

const nextPage = () => {
    if (pagination.value.hasMore) {
        goToPage(currentPage.value + 1);
    }
};

const previousPage = () => {
    if (pagination.value.hasPrevious) {
        goToPage(currentPage.value - 1);
    }
};
</script>

<style scoped>
:deep(.p-breadcrumb) {
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
}

.loading-state,
.error-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 3rem;
    color: #6b7280;
}

.loading-state i {
    margin-bottom: 1rem;
    color: var(--primary-color);
}

.stat-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    align-items: flex-start;
}

.stat-badge {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 600;
}

.total-badge {
    background-color: #f3f4f6;
    color: #374151;
    border: 1px solid #e5e7eb;
    margin-bottom: 0.25rem;
}

.total-badge .stat-value {
    font-size: 1rem;
    font-weight: 700;
    color: var(--primary-color);
}

.stat-details-row {
    display: flex;
    gap: 0.5rem;
}

.pending-badge {
    background-color: #fff7ed;
    color: #d97706;
    border: 1px solid #ffedd5;
    font-size: 0.8rem;
    padding: 0.2rem 0.6rem;
}

.completed-badge {
    background-color: #ecfdf5;
    color: #059669;
    border: 1px solid #d1fae5;
    font-size: 0.8rem;
    padding: 0.2rem 0.6rem;
}

.stat-badge i {
    font-size: 0.8rem;
}
</style>
