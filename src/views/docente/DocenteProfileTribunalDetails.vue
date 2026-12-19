<template>
    <div class="tutor-profile-details">
        <PageHeader title="TRIBUNAL - PERFIL" :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="profile-content">
                    <template v-if="isLoadingProfileTribunal">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            Cargando...
                        </div>
                    </template>
                    <template v-else-if="!profileTribunalData">
                        <h3>No se encontró el tribunal</h3>
                    </template>
                    <template v-else>
                        <div class="profile-layout">
                            <h3 class="profile-title">
                                {{ profileTribunalData.topicTitle }}
                            </h3>
                            <div class="profile-info-grid">
                                <div class="profile-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ profileTribunalData.fullName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tribunal 1:</strong>
                                    {{
                                        profileTribunalData.tribunal1 ||
                                        'No asignado'
                                    }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tribunal 2:</strong>
                                    {{
                                        profileTribunalData.tribunal2 ||
                                        'No asignado'
                                    }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Carrera:</strong>
                                    {{ profileTribunalData.career }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ profileTribunalData.modalidad }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Mi Rol:</strong>
                                    {{
                                        tribunalRole === 'tribunal1'
                                            ? 'Tribunal 1'
                                            : 'Tribunal 2'
                                    }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Fecha de Asignación:</strong>
                                    {{
                                        formatDate(
                                            profileTribunalData.assignmentDate ||
                                                profileTribunalData.tribunalsAssignedAt
                                        )
                                    }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Fecha de Vencimiento:</strong>
                                    {{
                                        formatDate(
                                            profileTribunalData.expirationDate
                                        )
                                    }}
                                </div>
                            </div>

                            <div class="approval-status-section">
                                <h4>Estado de Aprobación</h4>
                                <div class="approval-status-grid">
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Tribunal 1:</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getApprovalClass(
                                                    profileTribunalData.tribunal1Approved
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    profileTribunalData.tribunal1Approved
                                                )
                                            }}
                                        </span>
                                    </div>
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Tribunal 2:</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getApprovalClass(
                                                    profileTribunalData.tribunal2Approved
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    profileTribunalData.tribunal2Approved
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                                <div
                                    v-if="showApproveButton"
                                    class="approval-action"
                                    style="margin-top: 1rem">
                                    <Button
                                        label="Aprobar Perfil"
                                        icon="pi pi-check"
                                        class="p-button-success advisor-approve-btn"
                                        @click="showApproveDialog = true"
                                        :disabled="!canApprove" />
                                </div>
                            </div>

                            <p
                                v-if="hasReachedDraftLimit"
                                class="info-message">
                                <i class="pi pi-info-circle"></i>
                                Esta es la segunda revisión. Si el trabajo no
                                es aprobado, se deberá agendar una reunión con
                                el estudiante para continuar el proceso.
                            </p>

                            <div
                                v-if="hasReachedDraftLimit"
                                class="ultima-version-status-section">
                                <h4>Habilitación Última Versión</h4>
                                <div class="ultima-version-status-grid">
                                    <div class="ultima-version-item">
                                        <span class="uv-label"
                                            >Tribunal 1:</span
                                        >
                                        <span
                                            class="uv-status"
                                            :class="
                                                profileTribunalData.tribunal1UltimaVersionEnabled
                                                    ? 'enabled'
                                                    : 'pending'
                                            ">
                                            {{
                                                profileTribunalData
                                                    .tribunal1UltimaVersionEnabled
                                                    ? 'Habilitado'
                                                    : 'Pendiente'
                                            }}
                                        </span>
                                    </div>
                                    <div class="ultima-version-item">
                                        <span class="uv-label"
                                            >Tribunal 2:</span
                                        >
                                        <span
                                            class="uv-status"
                                            :class="
                                                profileTribunalData.tribunal2UltimaVersionEnabled
                                                    ? 'enabled'
                                                    : 'pending'
                                            ">
                                            {{
                                                profileTribunalData
                                                    .tribunal2UltimaVersionEnabled
                                                    ? 'Habilitado'
                                                    : 'Pendiente'
                                            }}
                                        </span>
                                    </div>
                                </div>
                                <div
                                    v-if="
                                        hasReachedDraftLimit &&
                                        !miUltimaVersionEnabled
                                    "
                                    class="ultima-version-action">
                                    <Button
                                        label="Habilitar Última Versión"
                                        icon="pi pi-unlock"
                                        class="p-button-success advisor-approve-btn"
                                        @click="
                                            showEnableUltimaVersionAlert = true
                                        " />
                                </div>
                            </div>
                        </div>

                        <div
                            v-if="
                                profileTribunalData?.ultimaVersionUrl
                            "
                            class="documents-section"
                            style="margin-top: 1.5rem">
                            <h4>Última Versión</h4>
                            <div class="documents-grid">
                                <div
                                    class="document-item"
                                    @click="
                                        viewPdf(
                                            profileTribunalData.ultimaVersionUrl
                                        )
                                    "
                                    style="cursor: pointer">
                                    <div class="document-info">
                                        <i
                                            class="pi pi-file-pdf document-icon"></i>
                                        <span class="document-name"
                                            >Última Versión del Perfil</span
                                        >
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="drafts-section">
                            <h4>Historial</h4>

                            <div
                                v-if="visibleDrafts && visibleDrafts.length > 0"
                                class="drafts-list">
                                <DraftCard
                                    v-for="draft in visibleDrafts"
                                    :key="draft.id"
                                    :draft="draft"
                                    :canMarkAsCorrected="canReviewDraft(draft)"
                                    :isTribunal="true"
                                    :tribunalRole="tribunalRole"
                                    @view-pdf="viewPdf"
                                    @mark-corrected="openReviewDialog" />
                            </div>
                            <div v-else class="no-drafts-message">
                                <i class="pi pi-info-circle"></i>
                                <p>
                                    El estudiante aún no ha subido ningún
                                    perfil.
                                </p>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </Card>

        <Alert
            v-model:visible="showReviewDialog"
            title="Confirmar Revisión"
            message="¿Está seguro de que desea marcar este borrador como revisado? Esta acción cambiará el estado del borrador de Pendiente a Revisado."
            severity="info"
            confirmLabel="Marcar como Revisado"
            cancelLabel="Cancelar"
            :loading="isMarkingAsReviewed"
            @confirm="confirmReview" />

        <Alert
            v-model:visible="showApproveDialog"
            title="Confirmar Aprobación de Perfil"
            message="¿Está seguro de que desea aprobar este perfil? Una vez aprobado, el estudiante podrá continuar con el proceso."
            severity="success"
            confirmLabel="Aprobar Perfil"
            cancelLabel="Cancelar"
            :loading="isApproving"
            @confirm="handleApprove" />

        <Alert
            v-model:visible="showEnableUltimaVersionAlert"
            title="Habilitar Última Versión"
            message="¿Está seguro de que desea habilitar la subida de la última versión? El estudiante podrá subir un documento final que no será revisado en la plataforma."
            severity="success"
            confirmLabel="Habilitar"
            cancelLabel="Cancelar"
            :loading="enableUltimaVersionLoading"
            @confirm="handleEnableUltimaVersion" />

        <Dialog
            v-model:visible="pdfModal.visible"
            modal
            header="Visualizar PDF"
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
            @hide="closePdfModal">
            <PdfViewer
                v-if="pdfModal.url"
                :pdfUrl="pdfModal.url"
                :profileTribunalId="profileTribunalId"
                :draftId="pdfModal.draftId"
                :readonly="
                    drafts.find((d) => d.id === pdfModal.draftId)?.corrected ===
                    true
                " />
        </Dialog>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Card from 'primevue/card';
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import PageHeader from '@/components/ui/PageHeader.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import Alert from '@/components/ui/Alert.vue';
import { useProfileTribunalDrafts } from '@/composables/useProfileTribunalDrafts';
import { useNotifications } from '@/composables/useNotifications';
import {
    updateTribunal1Approval,
    updateTribunal2Approval,
} from '@/services/profileTribunalService';
import { formatDate } from '@/utils/dateUtils';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { useQueryClient } from '@tanstack/vue-query';

const route = useRoute();
const router = useRouter();
const { showSuccess, showError } = useNotifications();
const queryClient = useQueryClient();

const profileTribunalId = ref(route.params.id);
const docenteId = sessionStorage.getItem('userId');

const breadcrumbItems = [
    { label: 'Mis Tribunales', to: '/docente/tribunals' },
    { label: 'Detalles del Tribunal' },
];

const {
    profileTribunal: profileTribunalData,
    drafts,
    isLoadingProfileTribunal,
    isLoadingDrafts,
    markDraftAsReviewed,
    isMarkingAsReviewed,
    refetchDrafts,
} = useProfileTribunalDrafts(profileTribunalId);

const tribunalRole = computed(() => {
    if (!profileTribunalData.value) return null;
    if (profileTribunalData.value.tribunal1Id === docenteId) return 'tribunal1';
    if (profileTribunalData.value.tribunal2Id === docenteId) return 'tribunal2';
    return null;
});

const showReviewDialog = ref(false);
const selectedDraft = ref(null);

const showApproveDialog = ref(false);
const isApproving = ref(false);
const showEnableUltimaVersionAlert = ref(false);
const enableUltimaVersionLoading = ref(false);

const pdfModal = ref({ visible: false, url: '', draftId: '' });

const showApproveButton = computed(() => {
    if (!profileTribunalData.value || !tribunalRole.value) return false;

    const myApprovalStatus =
        tribunalRole.value === 'tribunal1'
            ? profileTribunalData.value.tribunal1Approved
            : profileTribunalData.value.tribunal2Approved;

    if (myApprovalStatus === 'approved') return false;

    return drafts.value && drafts.value.length > 0;
});

const canApprove = computed(() => {
    if (!profileTribunalData.value || !tribunalRole.value) return false;
    if (!drafts.value || drafts.value.length === 0) return false;

    const allReviewed = drafts.value.every((draft) => draft.corrected === true);

    if (!allReviewed) return false;

    if (hasReachedDraftLimit.value) {
        const miEnabled =
            tribunalRole.value === 'tribunal1'
                ? profileTribunalData.value.tribunal1UltimaVersionEnabled
                : profileTribunalData.value.tribunal2UltimaVersionEnabled;
        if (miEnabled && !profileTribunalData.value.ultimaVersionUrl)
            return false;
    }

    return true;
});

const approvalBlocked = computed(() => {
    if (!hasReachedDraftLimit.value || !profileTribunalData.value) return false;
    const miEnabled =
        tribunalRole.value === 'tribunal1'
            ? profileTribunalData.value.tribunal1UltimaVersionEnabled
            : profileTribunalData.value.tribunal2UltimaVersionEnabled;
    return miEnabled && !profileTribunalData.value.ultimaVersionUrl;
});

const profileApproved = computed(() => {
    return (
        profileTribunalData.value?.tribunal1Approved === 'approved' &&
        profileTribunalData.value?.tribunal2Approved === 'approved'
    );
});

const hasReachedDraftLimit = computed(() => {
    if (!drafts.value || !tribunalRole.value) return false;
    const allCorrected = drafts.value.every((draft) => draft.corrected === true);
    return (
        drafts.value.length >= 2 &&
        allCorrected &&
        !profileApproved.value
    );
});

const miUltimaVersionEnabled = computed(() => {
    if (!tribunalRole.value || !profileTribunalData.value) return false;
    if (tribunalRole.value === 'tribunal1') {
        return profileTribunalData.value.tribunal1UltimaVersionEnabled === true;
    }
    return profileTribunalData.value.tribunal2UltimaVersionEnabled === true;
});

const visibleDrafts = computed(() => {
    if (!drafts.value || !tribunalRole.value || !profileTribunalData.value)
        return [];

    const myApprovalStatus =
        tribunalRole.value === 'tribunal1'
            ? profileTribunalData.value.tribunal1Approved
            : profileTribunalData.value.tribunal2Approved;

    if (myApprovalStatus === 'approved') {
        return drafts.value.filter((draft) => {
            if (tribunalRole.value === 'tribunal1') {
                return draft.tribunal1Reviewed === true;
            } else {
                return draft.tribunal2Reviewed === true;
            }
        });
    }

    return drafts.value;
});

const canReviewDraft = (draft) => {
    if (!tribunalRole.value) return false;

    if (approvalBlocked.value) return false;

    if (tribunalRole.value === 'tribunal1' && draft.tribunal1Reviewed)
        return false;
    if (tribunalRole.value === 'tribunal2' && draft.tribunal2Reviewed)
        return false;

    return !draft.corrected;
};

const handleApprove = async () => {
    if (!profileTribunalData.value || !tribunalRole.value) return;

    isApproving.value = true;
    try {
        if (tribunalRole.value === 'tribunal1') {
            await updateTribunal1Approval(
                profileTribunalData.value.id,
                'approved'
            );
        } else {
            await updateTribunal2Approval(
                profileTribunalData.value.id,
                'approved'
            );
        }

        showSuccess('Perfil aprobado correctamente');
        showApproveDialog.value = false;

        await refetchDrafts();

        setTimeout(() => {
            router.push('/docente/tribunals');
        }, 1500);
    } catch (error) {
        console.error('Error al aprobar perfil:', error);
        showError('Error al aprobar el perfil');
    } finally {
        isApproving.value = false;
    }
};

const openReviewDialog = (draft) => {
    selectedDraft.value = draft;
    showReviewDialog.value = true;
};

const closeReviewDialog = () => {
    showReviewDialog.value = false;
    selectedDraft.value = null;
};

const confirmReview = async () => {
    if (!selectedDraft.value || !tribunalRole.value) return;

    try {
        await markDraftAsReviewed(selectedDraft.value.id, tribunalRole.value);

        showSuccess('Borrador marcado como revisado correctamente');
        closeReviewDialog();
    } catch (error) {
        console.error('Error al marcar borrador como revisado:', error);
        showError('Error al marcar borrador como revisado');
    }
};

const handleEnableUltimaVersion = async () => {
    if (!profileTribunalData.value || !tribunalRole.value) return;

    enableUltimaVersionLoading.value = true;
    try {
        const updateField =
            tribunalRole.value === 'tribunal1'
                ? { tribunal1UltimaVersionEnabled: true }
                : { tribunal2UltimaVersionEnabled: true };

        const tribunalRef = doc(
            db,
            'profileTribunals',
            profileTribunalData.value.id
        );
        await updateDoc(tribunalRef, updateField);

        showEnableUltimaVersionAlert.value = false;
        showSuccess('Última versión habilitada correctamente');

        queryClient.invalidateQueries([
            'profileTribunal',
            profileTribunalData.value.id,
        ]);
    } catch (error) {
        console.error('Error al habilitar última versión:', error);
        showError('Error al habilitar la última versión');
    } finally {
        enableUltimaVersionLoading.value = false;
    }
};

const viewPdf = (url) => {
    const draft = drafts.value.find((d) => d.fileUrl === url);
    pdfModal.value = {
        visible: true,
        url,
        draftId: draft ? draft.id : '',
    };
};

const closePdfModal = () => {
    pdfModal.value = { visible: false, url: '', draftId: '' };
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
.profile-content {
    padding: 2rem;
}

.loading-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    color: #6b7280;
    padding: 3rem;
}

.profile-layout {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    margin-bottom: 2rem;
}

.profile-title {
    font-size: 2rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 1.5rem;
    text-align: center;
}

.profile-info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
    padding: 1.5rem;
    background-color: #f9fafb;
    border-radius: 12px;
    margin-bottom: 1rem;
}

.profile-info-item {
    font-size: 1.08rem;
    color: #374151;
}

.profile-info-item strong {
    color: #1f2937;
    font-weight: 600;
}

.drafts-section {
    margin-top: 2rem;
}

.drafts-section h4 {
    color: #374151;
    margin-bottom: 1.5rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.drafts-list {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    justify-content: flex-start;
    width: 100%;
}

.no-drafts-message {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    border: 2px dashed #cbd5e1;
    border-radius: 12px;
    margin-top: 1rem;
}

.no-drafts-message i {
    font-size: 2rem;
    color: #64748b;
    margin-bottom: 0.75rem;
}

.no-drafts-message p {
    color: #64748b;
    font-size: 1rem;
    text-align: center;
    margin: 0;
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

.approval-action {
    display: flex;
    justify-content: center;
    margin-top: 1.5rem;
}

.advisor-approve-btn {
    background-color: var(--primary-color) !important;
    border-color: var(--primary-color) !important;
    font-weight: 600;
    font-size: 14px !important;
    padding: 8px 16px !important;
}

.advisor-approve-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.info-message {
    margin-top: 1rem;
    padding: 1.25rem;
    background: linear-gradient(135deg, #fbeaf3 0%, #f9fafb 100%);
    border: 1px solid #e2b4cf;
    border-radius: 12px;
    color: #8f3860;
    font-size: 0.95rem;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    justify-content: center;
    box-shadow: 0 2px 8px rgba(130, 33, 78, 0.08);
}

.info-message i {
    color: #82214e;
    font-size: 1.2rem;
}

.ultima-version-status-section {
    margin-top: 1.5rem;
    padding: 1.25rem;
    background-color: #f9fafb;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
}

.ultima-version-status-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.1rem;
    font-weight: 600;
    text-align: left;
}

.ultima-version-status-grid {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.ultima-version-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 1rem;
    color: #374151;
}

.uv-label {
    font-weight: 600;
    color: #1f2937;
    min-width: 100px;
}

.uv-status {
    padding: 0.15rem 0.6rem;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 600;
}

.uv-status.enabled {
    background-color: #d1fae5;
    color: #059669;
}

.uv-status.pending {
    background-color: #fef3c7;
    color: #92400e;
}

.ultima-version-action {
    margin-top: 1rem;
    display: flex;
    justify-content: center;
}

.ultima-version-action .p-button-success {
    padding: 0.5rem 1rem;
    font-weight: 600;
    font-size: 14px !important;
    padding: 8px 16px !important;
}

@media (max-width: 768px) {
    .profile-info-grid {
        grid-template-columns: 1fr;
    }

    .profile-content {
        padding: 1rem;
    }
}

.documents-section {
    margin-bottom: 2rem;
}

.documents-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
    text-align: left;
}

.documents-grid {
    display: flex;
    justify-content: flex-start;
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
    gap: 0.5rem;
}

.document-icon {
    font-size: 1.5rem;
    color: #dc2626;
}

.document-name {
    color: #374151;
    font-weight: 500;
}
</style>
