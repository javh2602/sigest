<template>
    <div class="tracking-page">
        <PageHeader
            title="Seguimiento de Estudiantes"
            :breadcrumb="breadcrumbItems" />

        <Card>
            <template #header>
                <TableHeader
                    v-model="searchTerm"
                    searchPlaceholder="Buscar por título, estudiante o carrera..."
                    :searching="false"
                    :showButton="false" />
            </template>
            <template #content>
                <DataTable
                    :data="trackingData"
                    :loading="isLoading"
                    :columns="columns"
                    :actions="actions"
                    :actionLoading="() => false"
                    :paginated="true"
                    :externalPagination="pagination"
                    :visiblePages="visiblePages"
                    @action="handleAction"
                    @goToFirstPage="goToPage(1)"
                    @previousPage="goToPage(currentPage - 1)"
                    @goToPage="goToPage"
                    @nextPage="goToPage(currentPage + 1)"
                    @goToLastPage="goToPage(totalPages)">
                    <template #cell-titulo="{ value }">
                        <span class="titulo-cell">{{ value }}</span>
                    </template>
                    <template #cell-estado="{ value }">
                        <span
                            class="status-badge"
                            :class="getStatusClass(value)">
                            {{ value }}
                        </span>
                    </template>
                </DataTable>
            </template>
        </Card>

        <Dialog
            v-model:visible="showEditDialog"
            modal
            header="Editar Seguimiento"
            :style="{ width: '50rem' }">
            <div v-if="selectedItem" class="dialog-content">
                <div class="info-grid">
                    <div class="info-item">
                        <label>Estudiante:</label>
                        <span>{{ selectedItem.egresado }}</span>
                    </div>
                    <div class="info-item">
                        <label>Título:</label>
                        <span>{{ selectedItem.titulo }}</span>
                    </div>
                    <div class="info-item">
                        <label>Carrera:</label>
                        <span>{{ selectedItem.carrera }}</span>
                    </div>
                    <div class="info-item">
                        <label>Estado Actual:</label>
                        <span
                            class="status-badge"
                            :class="getStatusClass(selectedItem.estado)"
                            >{{ selectedItem.estado }}</span
                        >
                    </div>
                </div>

                <hr class="separator" />

                <form @submit.prevent="handleSave">
                    <div class="form-grid">
                        <div class="form-group">
                            <FormTextarea
                                label="Seguimiento"
                                v-model="formData.trackingObservation"
                                rows="3"
                                placeholder="Observaciones de seguimiento..." />
                        </div>

                        <div class="form-group">
                            <FormDate
                                label="Fecha Aprobación DAAP"
                                v-model="formData.daapApprovalDate" />
                        </div>

                        <div class="form-group">
                            <FormDate
                                label="Fecha Aprobación Borrador DAAP"
                                v-model="formData.borradorDaapApprovalDate" />
                        </div>

                        <div class="form-group">
                            <FormDate
                                label="Fecha Defensa Privada"
                                v-model="formData.privateDefenseDate" />
                        </div>

                        <div class="form-group">
                            <FormDate
                                label="Fecha Defensa Pública"
                                v-model="formData.publicDefenseDate" />
                        </div>
                    </div>

                    <FormActions
                        submitLabel="Guardar"
                        cancelLabel="Cancelar"
                        :loading="isUpdating"
                        @cancel="closeDialog"
                        @submit="handleSave" />
                </form>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import Card from 'primevue/card';
import TableHeader from '@/components/ui/TableHeader.vue';
import DataTable from '@/components/ui/DataTable.vue';
import Dialog from 'primevue/dialog';
import FormDate from '@/components/forms/FormDate.vue';
import FormTextarea from '@/components/forms/FormTextarea.vue';
import FormActions from '@/components/forms/FormActions.vue';
import { useTracking } from '@/composables/useTracking.js';
import { useNotifications } from '@/composables/useNotifications.js';

const { showSuccess, showError } = useNotifications();

const {
    trackingData,
    isLoading,
    searchTerm,
    currentPage,
    pageSize,
    totalPages,
    visiblePages,
    updateTracking,
    isUpdating,
} = useTracking();

const breadcrumbItems = [{ label: 'Seguimientos' }];

const showEditDialog = ref(false);
const selectedItem = ref(null);

const formData = reactive({
    trackingObservation: '',
    daapApprovalDate: null,
    borradorDaapApprovalDate: null,
    privateDefenseDate: null,
    publicDefenseDate: null,
});

const columns = [
    { key: 'titulo', label: 'Título', field: 'titulo', width: '500px' },
    { key: 'carrera', label: 'Carrera', field: 'carrera' },
    { key: 'egresado', label: 'Egresado', field: 'egresado' },
    { key: 'estado', label: 'Estado', field: 'estado' },
    { key: 'fechaInicio', label: 'Fecha Inicio', field: 'fechaInicio' },
    { key: 'asesor', label: 'Asesor de Area', field: 'asesor' },
    { key: 'apDireccion', label: 'AP. Dirección', field: 'apDireccion' },
    {
        key: 'fechaDesignacionTutor',
        label: 'Fecha Desig. Tutor',
        field: 'fechaDesignacionTutor',
    },
    { key: 'tutor', label: 'Tutor', field: 'tutor' },
    {
        key: 'fechaAsignacionTribunales',
        label: 'Fecha Asig. Tribunales',
        field: 'fechaAsignacionTribunales',
    },
    { key: 'tribunal1', label: 'Tribunal 1', field: 'tribunal1' },
    {
        key: 'fechaAprobacionT1',
        label: 'Fecha Aprob. T1',
        field: 'fechaAprobacionT1',
    },
    { key: 'tribunal2', label: 'Tribunal 2', field: 'tribunal2' },
    {
        key: 'fechaAprobacionT2',
        label: 'Fecha Aprob. T2',
        field: 'fechaAprobacionT2',
    },
    {
        key: 'daapApprovalDate',
        label: 'Fecha Aprob. Perfil DAAP',
        field: 'daapApprovalDate',
    },
    {
        key: 'borradorDaapApprovalDate',
        label: 'Fecha Aprob. Borrador DAAP',
        field: 'borradorDaapApprovalDate',
    },
    {
        key: 'privateDefenseDate',
        label: 'Fecha Def. Privada',
        field: 'privateDefenseDate',
    },
    {
        key: 'publicDefenseDate',
        label: 'Fecha Def. Pública',
        field: 'publicDefenseDate',
    },
    {
        key: 'trackingObservation',
        label: 'Observaciones',
        field: 'trackingObservation',
    },
];

const actions = [
    {
        key: 'edit',
        label: 'Editar',
        icon: 'pi pi-pencil',
        variant: 'primary',
    },
];

const pagination = computed(() => ({
    currentPage: currentPage.value,
    pageSize: pageSize.value,
    totalUsers: 0,
    totalPages: totalPages.value,
    hasMore: currentPage.value < totalPages.value,
    hasPrevious: currentPage.value > 1,
}));

const goToPage = (page) => {
    currentPage.value = page;
};

const handleAction = (action, item) => {
    if (action === 'edit') {
        selectedItem.value = item;
        const toDate = (val) => {
            if (!val) return null;
            if (val.toDate) return val.toDate();
            if (val instanceof Date) return val;
            return new Date(val);
        };

        formData.trackingObservation = item.trackingObservation || '';
        formData.daapApprovalDate = toDate(item.daapApprovalDateRaw);
        formData.borradorDaapApprovalDate = toDate(item.borradorDaapApprovalDateRaw);
        formData.privateDefenseDate = toDate(item.privateDefenseDateRaw);
        formData.publicDefenseDate = toDate(item.publicDefenseDateRaw);

        showEditDialog.value = true;
    }
};

const closeDialog = () => {
    showEditDialog.value = false;
    selectedItem.value = null;
};

const handleSave = async () => {
    try {
        await updateTracking({
            topicId: selectedItem.value.id,
            data: {
                trackingObservation: formData.trackingObservation,
                daapApprovalDate: formData.daapApprovalDate,
                borradorDaapApprovalDate: formData.borradorDaapApprovalDate,
                privateDefenseDate: formData.privateDefenseDate,
                publicDefenseDate: formData.publicDefenseDate,
            },
        });
        showSuccess('Seguimiento actualizado correctamente');
        closeDialog();
    } catch (error) {
        showError('Error al actualizar el seguimiento');
    }
};

const getStatusClass = (status) => {
    const map = {
        TEMA: 'status-tema',
        PERFIL: 'status-perfil',
        BORRADOR: 'status-borrador',
        'DEFENSA PRIVADA': 'status-privada',
        'DEFENSA PÚBLICA': 'status-publica',
    };
    return map[status] || '';
};
</script>

<style scoped>
.tracking-page {
    padding-bottom: 2rem;
}

.info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin-bottom: 1.5rem;
    background-color: #f8fafc;
    padding: 1rem;
    border-radius: 0.5rem;
}

.info-item {
    display: flex;
    flex-direction: column;
}

.info-item label {
    font-size: 0.875rem;
    color: #64748b;
    font-weight: 500;
}

.info-item span {
    font-weight: 600;
    color: #1e293b;
}

.separator {
    border: 0;
    border-top: 1px solid #e2e8f0;
    margin: 1.5rem 0;
}

.form-grid {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 2rem;
}

.status-badge {
    padding: 0.25rem 0.5rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
}

.status-tema {
    background-color: #e2e8f0;
    color: #475569;
}
.status-perfil {
    background-color: #dbeafe;
    color: #1e40af;
}
.status-borrador {
    background-color: #fef3c7;
    color: #92400e;
}
.status-privada {
    background-color: #d1fae5;
    color: #065f46;
}
.status-publica {
    background-color: #fce7f3;
    color: #9d174d;
}

.titulo-cell {
    display: block;
    word-break: break-word;
    line-height: 1.4;
}
</style>
