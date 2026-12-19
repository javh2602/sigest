<template>
    <div class="tutor-projects-page">
        <PageHeader title="Proyectos donde soy Tutor" />
        <DataTable
            :columns="columns"
            :data="projects"
            :loading="loading"
            :externalPagination="pagination"
            :visiblePages="visiblePages"
            :actions="actions"
            :actionLoading="() => false"
            :paginated="true"
            @action="handleAction"
            @goToFirstPage="goToFirstPage"
            @previousPage="previousPage"
            @goToPage="goToPage"
            @nextPage="nextPage"
            @goToLastPage="goToLastPage">
        </DataTable>
    </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DataTable from '@/components/ui/DataTable.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import { useTutorProjects } from '@/composables/useTutorProjects';

function handleAction(action, row) {
    if (action === 'details') {
        viewDetails(row);
    }
}

const columns = [
    { key: 'projectName', label: 'Proyecto' },
    { key: 'studentName', label: 'Estudiante' },
    { key: 'createdAt', label: 'Fecha' },
];
const actions = [
    {
        key: 'details',
        label: 'Ver detalles',
        icon: 'pi pi-eye',
        variant: 'primary',
    },
];

const { projects, loading, pagination, visiblePages, fetchProjects } =
    useTutorProjects();

function goToPage(page) {
    fetchProjects({ pageNumber: page, pageSize: pagination.value.pageSize });
}
function goToFirstPage() {
    goToPage(1);
}
function goToLastPage() {
    goToPage(pagination.value.totalPages);
}
function nextPage() {
    if (pagination.value.hasMore) {
        goToPage(pagination.value.currentPage + 1);
    }
}
function previousPage() {
    if (pagination.value.hasPrevious) {
        goToPage(pagination.value.currentPage - 1);
    }
}

const router = useRouter();
function viewDetails(row) {
    router.push(`/tutor/project/${row.id}`);
}

onMounted(() => {
    fetchProjects({ pageNumber: 1, pageSize: pagination.value.pageSize });
});
</script>

<style scoped>
.tutor-projects-page {
    padding: 24px;
}
</style>
