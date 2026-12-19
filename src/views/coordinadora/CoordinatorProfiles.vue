<template>
    <div class="coordinator-profiles-page">
        <PageHeader title="Perfiles" :breadcrumb="breadcrumbItems" />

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
            :data="filteredProfiles"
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
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import DataTable from '@/components/ui/DataTable.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import { useProfiles } from '@/composables/useProfiles';

const router = useRouter();
const searchQuery = ref('');

const breadcrumbItems = [{ label: 'Perfiles' }];

const { useAllProfiles } = useProfiles();
const { data: profiles = [], isLoading: loading, error } = useAllProfiles();

const filteredProfiles = computed(() => {
    const profilesArray = Array.isArray(profiles.value) ? profiles.value : [];

    if (!searchQuery.value) return profilesArray;

    const query = searchQuery.value.toLowerCase();
    return profilesArray.filter(
        (profile) =>
            profile.fullName?.toLowerCase().includes(query) ||
            profile.topicTitle?.toLowerCase().includes(query) ||
            profile.career?.toLowerCase().includes(query) ||
            profile.modalidad?.toLowerCase().includes(query) ||
            profile.tutor?.toLowerCase().includes(query)
    );
});

const pagination = computed(() => {
    const totalItems = Array.isArray(filteredProfiles.value)
        ? filteredProfiles.value.length
        : 0;
    return {
        currentPage: 1,
        pageSize: 10,
        totalPages: Math.ceil(totalItems / 10),
        totalItems,
        hasMore: false,
        hasPrevious: false,
    };
});

const visiblePages = computed(() => [1]);

const columns = [
    { key: 'fullName', label: 'Estudiante' },
    { key: 'topicTitle', label: 'Título del Tema' },
    { key: 'career', label: 'Carrera' },
    { key: 'modalidad', label: 'Modalidad' },
    { key: 'tutor', label: 'Tutor' },
];

const actions = [
    {
        key: 'details',
        label: 'Ver detalles',
        icon: 'pi pi-eye',
        variant: 'primary',
    },
];

function handleAction(action, row) {
    if (action === 'details') {
        viewDetails(row);
    }
}

function viewDetails(row) {
    router.push(`/coordinator/profile/${row.id}`);
}

function setSearchQuery(value) {
    searchQuery.value = value;
}

function goToPage(page) {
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
</script>

<style scoped>
.coordinator-profiles-page {
    padding: 24px;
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
