<template>
    <div class="topic-view">
        <PageHeader title="TEMA PROPUESTO" :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="topic-content">
                    <template v-if="loading">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            Cargando...
                        </div>
                    </template>
                    <template v-else-if="!topic">
                        <div class="no-topic-section">
                            <h3>Tema no encontrado</h3>
                            <p>
                                No se pudo encontrar la información del tema
                                solicitado.
                            </p>
                        </div>
                    </template>
                    <template v-else>
                        <div class="topic-layout">
                            <h3 class="topic-title">
                                {{ topic.topicTitle }}
                            </h3>
                            <div class="topic-info-grid">
                                <div class="topic-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ topic.fullName }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Carrera:</strong>
                                    {{ topic.career }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ topic.modalidad }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Fecha de Egreso:</strong>
                                    {{ formatDate(topic.graduationDate) }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Asesor:</strong>
                                    {{ topic.asesor || 'No asignado' }}
                                </div>
                                <div
                                    v-if="topic.fechaAsignacion"
                                    class="topic-info-item">
                                    <strong>Fecha de Asignación:</strong>
                                    {{ formatDate(topic.fechaAsignacion) }}
                                </div>
                                <div
                                    v-if="topic.fechaVencimiento"
                                    class="topic-info-item">
                                    <strong>Fecha de Vencimiento:</strong>
                                    {{ formatDate(topic.fechaVencimiento) }}
                                </div>
                                <div
                                    v-if="topic.asesor && topic.especialidad"
                                    class="topic-info-item">
                                    <strong>Especialidad:</strong>
                                    {{ topic.especialidad }}
                                </div>
                                <div
                                    v-if="
                                        topic.directoraApproved ===
                                            'rejected' && topic.rejectionReason
                                    "
                                    class="topic-info-item">
                                    <strong>Motivo del Rechazo:</strong>
                                    <span class="rejection-reason-inline">{{
                                        topic.rejectionReason
                                    }}</span>
                                </div>
                            </div>

                            <div
                                v-if="topic.asesor"
                                class="approval-status-section">
                                <h4>Estado de Aprobación</h4>
                                <div class="approval-status-grid">
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Asesor:</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getApprovalClass(
                                                    topic.asesorApproved,
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    topic.asesorApproved,
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                                <div
                                    v-if="
                                        topic.asesorApproved === 'pending' &&
                                        drafts &&
                                        drafts.length > 0
                                    "
                                    class="approval-action">
                                    <div class="action-buttons">
                                        <Button
                                            label="Rechazar Tema"
                                            icon="pi pi-times"
                                            class="p-button-danger reject-btn"
                                            @click="showRejectModal = true"
                                            :disabled="!canApproveTopic" />
                                        <Button
                                            label="Aprobar Tema"
                                            icon="pi pi-check"
                                            class="p-button-success advisor-approve-btn"
                                            @click="openApproveAlert"
                                            :disabled="!canApproveTopic" />
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="
                                    topic.asesorApproved === 'approved' &&
                                    topic.directoraApproved !== 'rejected'
                                "
                                class="notification-section">
                                <h4>Notificar a Coordinadora</h4>
                                <div class="notification-content">
                                    <div class="coordinadora-info">
                                        <p>
                                            <strong>Coordinadora:</strong>
                                            {{
                                                coordinadoraName ||
                                                'Cargando...'
                                            }}
                                        </p>
                                        <p>
                                            <strong>Correo:</strong>
                                            {{
                                                coordinadoraEmail ||
                                                'No disponible'
                                            }}
                                        </p>
                                    </div>
                                    <Button
                                        label="Enviar Notificación"
                                        icon="pi pi-envelope"
                                        class="primary-button notify-btn"
                                        @click="sendNotificationEmail" />
                                </div>
                            </div>

                            <div
                                v-if="
                                    topic.asesorApproved === 'approved' &&
                                    topic.directoraApproved !== 'rejected'
                                "
                                class="notification-section">
                                <h4>Notificar por Teams</h4>
                                <div class="notification-content">
                                    <Button
                                        label="Abrir Teams"
                                        icon="pi pi-external-link"
                                        class="primary-button notify-btn"
                                        @click="openTeamsLink" />
                                </div>
                            </div>

                            <div
                                v-if="
                                    topic.directoraApproved === 'rejected' &&
                                    topic.rejectionReason
                                "
                                class="rejection-reason-section">
                                <h4>Motivo del Rechazo</h4>
                                <p
                                    v-if="topic.rejectedBy"
                                    class="rejected-by-text">
                                    <strong>Rechazado por:</strong>
                                    {{ topic.rejectedBy }}
                                </p>
                                <p class="rejection-reason-text">
                                    {{ topic.rejectionReason }}
                                </p>
                            </div>

                            <div class="drafts-section">
                                <h4>Historial</h4>

                                <div
                                    v-if="drafts && drafts.length > 0"
                                    class="drafts-list">
                                    <DraftCard
                                        v-for="(draft, index) in drafts"
                                        :key="draft.id"
                                        :draft="draft"
                                        :index="index"
                                        :isLatest="index === drafts.length - 1"
                                        :readonly="false"
                                        :isTopicContext="true"
                                        @view-pdf="
                                            (pdfUrl) => viewPdf(pdfUrl, draft)
                                        "
                                        @corrected="openConfirmAlert" />
                                </div>
                                <div v-else class="no-drafts-message">
                                    <i class="pi pi-info-circle"></i>
                                    <p>
                                        El estudiante aún no ha subido ningún
                                        borrador de tema.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </Card>

        <Alert
            v-model:visible="showAlert"
            title="Confirmar Revisión"
            message="¿Está seguro de que desea marcar este borrador como revisado? Esta acción cambiará el estado del borrador de Pendiente a Revisado."
            severity="info"
            confirmLabel="Marcar como Revisado"
            cancelLabel="Cancelar"
            :loading="alertLoading"
            @confirm="handleDraftCorrected" />

        <Alert
            v-model:visible="showApproveAlert"
            title="Confirmar Aprobación de Tema"
            message="¿Está seguro de que desea aprobar este tema? Una vez aprobado, el tema pasará a revisión de la Directora."
            severity="success"
            confirmLabel="Aprobar Tema"
            cancelLabel="Cancelar"
            :loading="approveAlertLoading"
            @confirm="handleApproveTopic" />

        <RejectTopicForm
            v-model="showRejectModal"
            :loading="rejectAlertLoading"
            @reject="handleRejectWithReason" />

        <Dialog
            v-model:visible="showPdfModal"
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
                :topicId="topic?.id"
                :draftId="pdfModal.url"
                :readonly="pdfModal.readonly" />
        </Dialog>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Card from 'primevue/card';
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import PageHeader from '@/components/ui/PageHeader.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import Alert from '@/components/ui/Alert.vue';
import RejectTopicForm from '@/components/forms/RejectTopicForm.vue';
import { formatDate } from '@/utils/dateUtils';
import { useTopicDrafts } from '@/composables/useTopicDrafts';
import { useDocenteTopicApproval } from '@/composables/useDocenteTopicApproval';
import { useNotifications } from '@/composables/useNotifications';
import { useAuth } from '@/composables/useAuth';
import { getUsersByRole } from '@/services/userService';
import { rejectTopic } from '@/services/topicService';

const route = useRoute();
const router = useRouter();
const { showSuccess, showError } = useNotifications();
const { user } = useAuth();

const coordinadoraEmail = ref('');
const coordinadoraName = ref('');

const topicId = computed(() => route.params.id);

const {
    topic,
    drafts: allDrafts,
    loading,
    fetchTopic,
    updateDraftStatus,
} = useTopicDrafts(topicId);

const drafts = computed(() => {
    if (!allDrafts.value || allDrafts.value.length === 0) return [];

    return allDrafts.value.filter((draft) => {
        if (draft.corrected === false) return true;

        if (draft.corrected === true && draft.reviewedByRole === 'Docente')
            return true;

        if (topic.value?.directoraApproved === 'rejected') return true;

        return false;
    });
});

const { approveTopic: approveTopicAction, approving } =
    useDocenteTopicApproval();

const showPdfModal = ref(false);
const pdfModal = ref({
    visible: false,
    url: '',
    readonly: false,
});

const breadcrumbItems = computed(() => [
    { label: 'Temas', route: '/docente/topics' },
    { label: 'Detalles del Tema' },
]);

const canApproveTopic = computed(() => {
    if (topic.value?.asesorApproved !== 'pending') return false;
    if (!drafts.value || drafts.value.length === 0) return false;

    const hasPendingDrafts = drafts.value.some(
        (draft) => draft.corrected === false,
    );

    const hasReviewedDrafts = drafts.value.some(
        (draft) =>
            draft.corrected === true && draft.reviewedByRole === 'Docente',
    );

    return !hasPendingDrafts && hasReviewedDrafts;
});

const showAlert = ref(false);
const alertLoading = ref(false);
const selectedDraftId = ref(null);

const showApproveAlert = ref(false);
const approveAlertLoading = ref(false);

const showRejectModal = ref(false);
const rejectAlertLoading = ref(false);

const openConfirmAlert = (draftId) => {
    selectedDraftId.value = draftId;
    showAlert.value = true;
};

const openApproveAlert = () => {
    showApproveAlert.value = true;
};

const handleRejectWithReason = async (reason) => {
    rejectAlertLoading.value = true;
    try {
        await rejectTopic(topic.value.id, reason, 'Asesor');
        showSuccess('Tema rechazado exitosamente');
        showRejectModal.value = false;
        router.push('/docente/topics');
    } catch (error) {
        console.error('Error rechazando tema:', error);
        showError('Error al rechazar el tema');
    } finally {
        rejectAlertLoading.value = false;
    }
};

const handleDraftCorrected = async () => {
    if (!selectedDraftId.value) return;

    alertLoading.value = true;
    try {
        await updateDraftStatus(selectedDraftId.value);
        showSuccess('Borrador marcado como revisado');
        showAlert.value = false;
    } catch (error) {
        console.error('Error marcando borrador como corregido:', error);
        showError('Error al marcar el borrador como revisado');
    } finally {
        alertLoading.value = false;
        selectedDraftId.value = null;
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

const viewPdf = (pdfUrl, draft) => {
    const draftData = drafts.value.find((d) => d.fileUrl === pdfUrl);
    const isReadonly = draftData ? draftData.corrected === true : false;

    pdfModal.value = {
        visible: true,
        url: pdfUrl,
        readonly: isReadonly,
    };
    showPdfModal.value = true;
};

const closePdfModal = () => {
    pdfModal.value = { visible: false, url: '', readonly: false };
    showPdfModal.value = false;
};

const handleApproveTopic = async () => {
    approveAlertLoading.value = true;
    try {
        await approveTopicAction(topic.value.id);
        showSuccess('Tema aprobado exitosamente');
        showApproveAlert.value = false;
    } catch (error) {
        console.error('Error al aprobar tema:', error);
        showError('Error al aprobar el tema');
    } finally {
        approveAlertLoading.value = false;
    }
};

const loadCoordinadora = async () => {
    try {
        const coordinadoras = await getUsersByRole('Coordinadora');
        const coordinadoraActiva = coordinadoras.find((c) => c.active === true);
        if (coordinadoraActiva) {
            coordinadoraEmail.value = coordinadoraActiva.email;
            coordinadoraName.value = coordinadoraActiva.fullName;
        }
    } catch (error) {
        console.error('Error cargando coordinadora:', error);
    }
};

const sendNotificationEmail = () => {
    try {
        const outlookUrl = 'https://outlook.office365.com/mail/inbox';
        window.open(outlookUrl, '_blank');
        showSuccess(
            'Redirigiendo a Outlook para notificar a la Coordinadora...',
        );
    } catch (error) {
        console.error('Error al abrir Outlook:', error);
        showError('Error al abrir Outlook');
    }
};

const openTeamsLink = () => {
    window.open(
        'https://teams.microsoft.com/l/channel/19%3A3a2dbb9d82b24a3bbd0f9f8f3abf65dd%40thread.tacv2/1.%20IIN%20IIA%20IIS%20REVISI%C3%93N%20DE%20TEMA%20ASESORES?groupId=49aa5e1f-2ef9-4ed9-955f-2406560f0b6e&tenantId=77cab36c-76b2-48c3-9c54-cb9e4ee09b72',
        '_blank',
    );
};

onMounted(async () => {
    await loadCoordinadora();
});
</script>

<style scoped>
.topic-content {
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

.no-topic-section {
    text-align: center;
}

.no-topic-section h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.no-topic-section p {
    color: #6b7280;
    font-size: 1.1rem;
    margin-bottom: 2rem;
}

.topic-layout {
    text-align: left;
}

.topic-title {
    font-size: 2rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 2rem;
    text-align: center;
}

.topic-info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
    padding: 1.5rem;
    background-color: #f9fafb;
    border-radius: 12px;
}

.topic-info-item {
    font-size: 1.08rem;
    color: #374151;
}

.topic-info-item strong {
    color: #1f2937;
    font-weight: 600;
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
    color: #059669;
}

.approval-status.rejected {
    background-color: #fee2e2;
    color: #dc2626;
}

.approval-action {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    margin-top: 2rem;
}

.action-buttons {
    display: flex;
    gap: 1rem;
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

.reject-btn {
    font-weight: 600;
    font-size: 14px !important;
    padding: 8px 16px !important;
}

.reject-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.previous-work-section {
    margin-bottom: 2rem;
}

.previous-work-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.previous-work-text {
    color: #6b7280;
    line-height: 1.6;
    padding: 1rem;
    background-color: #f9fafb;
    border-radius: 8px;
}

.notification-section {
    margin-bottom: 2rem;
    padding: 1.5rem;
    background: linear-gradient(135deg, #fbeaf3 0%, #f9fafb 100%);
    border-radius: 12px;
    border: 1px solid #e2b4cf;
    box-shadow: 0 2px 8px rgba(130, 33, 78, 0.08);
}

.notification-section h4 {
    color: #8f3860;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.notification-section h4::before {
    content: '✉';
    font-size: 1.3rem;
    color: #82214e;
}

.notification-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2rem;
}

.coordinadora-info {
    flex: 1;
}

.coordinadora-info p {
    margin: 0.5rem 0;
    color: #475569;
    font-size: 1rem;
}

.coordinadora-info strong {
    color: #82214e;
    font-weight: 600;
}

.notify-btn {
    background: var(--primary-color) !important;
    border-color: var(--primary-color) !important;
    color: white !important;
    font-weight: 600;
    padding: 0.75rem 1.5rem !important;
    white-space: nowrap;
    border-radius: 10px !important;
    box-shadow: 0 4px 12px rgba(130, 33, 78, 0.2) !important;
    transition: all 0.3s ease !important;
}

.notify-btn:hover {
    background: var(--primary-color-dark) !important;
    border-color: var(--primary-color-dark) !important;
    box-shadow: 0 6px 16px rgba(130, 33, 78, 0.3) !important;
}

.drafts-section {
    margin-bottom: 2rem;
}

.drafts-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.drafts-list {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    justify-content: flex-start;
}

@media (max-width: 768px) {
    .topic-info-grid {
        grid-template-columns: 1fr;
    }

    .approval-status-grid {
        grid-template-columns: 1fr;
    }

    .notification-content {
        flex-direction: column;
        align-items: flex-start;
    }

    .notify-btn {
        width: 100%;
    }
}

.rejection-reason-section {
    margin-bottom: 2rem;
}

.rejection-reason-section h4 {
    color: #dc2626;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.rejected-by-text {
    color: #991b1b;
    font-size: 0.95rem;
    margin-bottom: 0.5rem;
}

.rejection-reason-text {
    color: #991b1b;
    line-height: 1.6;
    padding: 1rem;
    background-color: #fef2f2;
    border-radius: 8px;
    border-left: 4px solid #dc2626;
    font-style: italic;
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
</style>
