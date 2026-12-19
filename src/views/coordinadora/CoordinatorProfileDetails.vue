<template>
    <div class="profile-view">
        <PageHeader title="PERFIL" :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="profile-content">
                    <template v-if="loading">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            Cargando...
                        </div>
                    </template>
                    <template v-else-if="!profile">
                        <div class="no-profile-section">
                            <h3>Perfil no encontrado</h3>
                            <p>
                                No se pudo encontrar la información del perfil
                                solicitado.
                            </p>
                        </div>
                    </template>
                    <template v-else>
                        <div class="profile-layout">
                            <h3 class="profile-title">
                                {{ profile.topicTitle }}
                            </h3>
                            <div class="profile-info-grid">
                                <div class="profile-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ profile.fullName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Carrera:</strong>
                                    {{ profile.career }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ profile.modalidad }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Fecha de Egreso:</strong>
                                    {{ formatDate(profile.graduationDate) }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tutor:</strong>
                                    {{ profile.tutor || 'No asignado' }}
                                </div>
                                <div
                                    class="profile-info-item"
                                    v-if="profile.assignmentDate">
                                    <strong>Fecha de Asignación:</strong>
                                    {{ formatDate(profile.assignmentDate) }}
                                </div>
                                <div
                                    class="profile-info-item"
                                    v-if="profile.dueDate">
                                    <strong>Fecha de Vencimiento:</strong>
                                    {{ formatDate(profile.dueDate) }}
                                </div>
                            </div>

                            <div
                                v-if="profile.tutor"
                                class="approval-status-section">
                                <h4>Estado de Aprobación</h4>
                                <div class="approval-status-grid">
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Tutor:</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getApprovalClass(
                                                    profile.tutorApproved
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    profile.tutorApproved
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="
                                    profile.tutor &&
                                    profile.tutorApproved === 'approved' &&
                                    profile.cartaAprobacionUrl
                                "
                                class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        class="document-item"
                                        @click="viewDocument('cartaAprobacion')"
                                        v-tooltip="
                                            'Ver carta de aprobación del tutor'
                                        "
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta de Aprobación del
                                                Tutor</span
                                            >
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </Card>

        <Dialog
            v-model:visible="showSimplePdfModal"
            modal
            header="Visualizar Documento"
            :style="{ width: '95vw', height: '95vh' }"
            :contentStyle="{
                height: '90vh',
                padding: '0',
                overflow: 'hidden',
            }"
            :headerStyle="{
                position: 'relative',
                zIndex: '1001',
            }"
            maximizable
            :dismissableMask="true"
            @hide="closeSimplePdfModal">
            <SimplePdfViewer
                v-if="simplePdfModal.url"
                :pdfUrl="simplePdfModal.url" />
        </Dialog>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import Card from 'primevue/card';
import Dialog from 'primevue/dialog';
import PageHeader from '@/components/ui/PageHeader.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import { formatDate } from '@/utils/dateUtils';
import { useProfiles } from '@/composables/useProfiles';
import { useHasAssignedTribunals } from '@/composables/useProfileTribunals';
import { getProfileTribunalByProfileId } from '@/services/profileTribunalService';

const route = useRoute();
const profileId = computed(() => route.params.id);

const { useProfileById } = useProfiles();
const {
    data: profile,
    isLoading: loading,
    error,
} = useProfileById(profileId.value);

const { data: hasAssignedTribunals, isLoading: isCheckingTribunals } =
    useHasAssignedTribunals(profileId.value);

const profileTribunalData = ref(null);

watch(
    hasAssignedTribunals,
    async (newValue) => {
        if (newValue) {
            try {
                profileTribunalData.value = await getProfileTribunalByProfileId(
                    profileId.value
                );
            } catch (error) {
                console.error('Error fetching profile tribunal data:', error);
            }
        }
    },
    { immediate: true }
);

const showSimplePdfModal = ref(false);
const simplePdfModal = ref({
    visible: false,
    url: '',
});

const breadcrumbItems = computed(() => [
    { label: 'Perfiles', route: '/coordinator/profiles' },
    { label: 'Detalles del Perfil' },
]);

function viewDocument(type) {
    if (type === 'cartaAprobacion') {
        simplePdfModal.value = {
            visible: true,
            url: profile.value.cartaAprobacionUrl,
        };
        showSimplePdfModal.value = true;
    }
}

function closeSimplePdfModal() {
    simplePdfModal.value = {
        visible: false,
        url: '',
    };
    showSimplePdfModal.value = false;
}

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
.profile-content {
    padding: 2rem;
    text-align: center;
}

.loading-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    color: #6b7280;
    padding: 3rem;
}

.no-profile-section {
    text-align: center;
}

.no-profile-section h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.no-profile-section p {
    color: #6b7280;
    font-size: 1.1rem;
    margin-bottom: 2rem;
}

.profile-layout {
    text-align: left;
}

.profile-title {
    font-size: 2rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 2rem;
    text-align: center;
}

.profile-info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
    padding: 1.5rem;
    background-color: #f9fafb;
    border-radius: 12px;
}

.profile-info-item {
    font-size: 1.08rem;
    color: #374151;
}

.profile-info-item strong {
    color: #1f2937;
    font-weight: 600;
}

.profile-status-section {
    margin-bottom: 2rem;
}

.profile-status-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.status-badge {
    display: inline-block;
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.9rem;
    font-weight: 600;
}

.status-badge.active {
    background-color: #d1fae5;
    color: #059669;
}

.additional-info-section {
    margin-bottom: 2rem;
}

.additional-info-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    background-color: #f9fafb;
    border-radius: 8px;
    border-left: 4px solid #e5e7eb;
}

.info-label {
    font-weight: 600;
    color: #374151;
}

.info-value {
    color: #6b7280;
    font-family: 'Courier New', monospace;
    font-size: 0.875rem;
}

.approval-status-section {
    margin-bottom: 2rem;
}

.approval-status-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.approval-status-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.approval-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    background-color: #f9fafb;
    border-radius: 8px;
    border-left: 4px solid #e5e7eb;
}

.approval-label {
    font-weight: 600;
    color: #374151;
}

.approval-status {
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: 0.9rem;
    font-weight: 600;
}

.approval-status.pending {
    background-color: #fef3c7;
    color: #92400e;
}

.approval-status.approved {
    background-color: #d1fae5;
    color: #065f46;
}

.approval-status.rejected {
    background-color: #fee2e2;
    color: #991b1b;
}

.documents-section {
    margin-bottom: 2rem;
}

.documents-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.documents-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 1rem;
}

.document-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background-color: #ffffff;
}

.document-item.main-document {
    border: 2px solid var(--primary-color);
    background-color: #fef7f0;
}

.document-info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.document-icon {
    font-size: 1.5rem;
    color: #dc2626;
}

.document-name {
    color: #374151;
    font-weight: 500;
}

@media (max-width: 768px) {
    .profile-info-grid {
        grid-template-columns: 1fr;
    }

    .info-grid {
        grid-template-columns: 1fr;
    }

    .documents-grid {
        grid-template-columns: 1fr;
    }

    .info-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
    }
}
</style>
