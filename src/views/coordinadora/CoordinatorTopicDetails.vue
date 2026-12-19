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
                                    <span v-if="topic.asesor">
                                        {{ topic.asesor }}
                                    </span>
                                    <span v-else class="not-assigned-text">
                                        No asignado
                                    </span>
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
                            </div>

                            <div
                                v-if="topic.asesor"
                                class="approval-status-section">
                                <h4>Estado de Aprobaciones</h4>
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
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Directora:</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getApprovalClass(
                                                    topic.directoraApproved,
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    topic.directoraApproved,
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="
                                    topic.asesor &&
                                    topic.asesorApproved !== 'approved'
                                "
                                class="notification-section">
                                <h4>Notificar Asesor</h4>
                                <div class="notification-content">
                                    <div class="advisor-info">
                                        <p>
                                            <strong>Asesor:</strong>
                                            {{ topic.asesor }}
                                        </p>
                                        <p v-if="advisorEmail">
                                            <strong>Correo:</strong>
                                            {{ advisorEmail }}
                                        </p>
                                    </div>
                                    <Button
                                        label="Enviar Notificación"
                                        icon="pi pi-envelope"
                                        class="primary-button notify-btn"
                                        @click="sendEmailToAdvisor" />
                                </div>
                            </div>

                            <div
                                v-if="
                                    topic.asesor &&
                                    topic.asesorApproved === 'approved' &&
                                    topic.directoraApproved !== 'approved'
                                "
                                class="notification-section">
                                <h4>Notificar Estudiante</h4>
                                <div class="notification-content">
                                    <div class="student-info">
                                        <p>
                                            <strong>Estudiante:</strong>
                                            {{ topic.fullName }}
                                        </p>
                                        <p v-if="studentEmail">
                                            <strong>Correo:</strong>
                                            {{ studentEmail }}
                                        </p>
                                    </div>
                                    <Button
                                        label="Enviar Notificación"
                                        icon="pi pi-envelope"
                                        class="primary-button notify-btn"
                                        @click="sendStudentNotification" />
                                </div>
                            </div>

                            <div
                                v-if="
                                    topic.asesor &&
                                    topic.directoraApproved !== 'approved'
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

                            <div class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        class="document-item"
                                        @click="viewDocument('solicitud')"
                                        v-tooltip="'Ver carta de solicitud'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta de Solicitud</span
                                            >
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="
                                    !topic.asesor &&
                                    topic.directoraApproved !== 'rejected' &&
                                    drafts &&
                                    drafts.length > 0
                                "
                                class="approval-action">
                                <div class="action-buttons">
                                    <Button
                                        label="Asignar Asesor"
                                        icon="pi pi-user-plus"
                                        class="p-button-success advisor-approve-btn"
                                        @click="openAssignAdvisorModal"
                                        :disabled="hasPendingReviews"
                                        v-tooltip="
                                            hasPendingReviews
                                                ? 'Debe revisar todos los borradores pendientes antes de asignar asesor'
                                                : ''
                                        " />
                                </div>
                            </div>

                            <div class="drafts-section">
                                <h4>{{ historyTitle }}</h4>
                                <div
                                    v-if="
                                        displayedDrafts &&
                                        displayedDrafts.length > 0
                                    "
                                    class="drafts-list">
                                    <DraftCard
                                        v-for="(
                                            draft, index
                                        ) in displayedDrafts"
                                        :key="draft.id"
                                        :draft="draft"
                                        :index="index"
                                        :isLatest="
                                            index === displayedDrafts.length - 1
                                        "
                                        :readonly="isReadonly"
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

        <Dialog
            v-model:visible="showSimplePdfModal"
            modal
            header="Carta de Solicitud"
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

        <Dialog
            v-model:visible="showAssignAdvisorModal"
            modal
            header="Asignar Asesor"
            :style="{ width: '50rem' }">
            <div class="dialog-content">
                <AssignAdvisorForm
                    :topic-id="topic?.id"
                    :loading="isAssigning"
                    @save="handleSaveAdvisor"
                    @error="handleFormError"
                    @cancel="closeAssignAdvisorModal" />
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Card from 'primevue/card';
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import PageHeader from '@/components/ui/PageHeader.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import AssignAdvisorForm from '@/components/forms/AssignAdvisorForm.vue';
import Alert from '@/components/ui/Alert.vue';
import { formatDate } from '@/utils/dateUtils';
import { useTopicAdvisor } from '@/composables/useTopicAdvisor';
import { useTopicDrafts } from '@/composables/useTopicDrafts';
import { useNotifications } from '@/composables/useNotifications';
import { useAuth } from '@/composables/useAuth';
import { getUserById } from '@/services/userService';

const route = useRoute();
const router = useRouter();
const { showSuccess, showError } = useNotifications();
const { user } = useAuth();

const topicId = computed(() => route.params.id);

const advisorEmail = ref('');
const studentEmail = ref('');

const { topic, drafts, loading, fetchTopic, updateDraftStatus } =
    useTopicDrafts(topicId);

const showPdfModal = ref(false);
const pdfModal = ref({
    visible: false,
    url: '',
    readonly: false,
});

const showSimplePdfModal = ref(false);
const simplePdfModal = ref({
    visible: false,
    url: '',
});

const showAssignAdvisorModal = ref(false);

const { assignAdvisor, isAssigning, advisorOptions, loadAdvisors } =
    useTopicAdvisor();

const breadcrumbItems = computed(() => [
    { label: 'Temas', route: '/coordinator/topics' },
    { label: 'Detalles del Tema' },
]);

const hasAdvisorAssigned = computed(() => {
    return topic.value && topic.value.asesor;
});

const displayedDrafts = computed(() => {
    if (!drafts.value || drafts.value.length === 0) return [];

    if (!hasAdvisorAssigned.value) {
        return drafts.value.filter((draft) => {
            if (draft.corrected === false) return true;
            if (
                draft.corrected === true &&
                draft.reviewedByRole === 'Coordinadora'
            )
                return true;
            return false;
        });
    } else {
        return drafts.value.filter(
            (draft) =>
                draft.corrected === true &&
                draft.reviewedByRole === 'Coordinadora',
        );
    }
});

const historyTitle = computed(() => {
    return 'Historial';
});

const isReadonly = computed(() => {
    return hasAdvisorAssigned.value;
});

const hasPendingReviews = computed(() => {
    if (!drafts.value || drafts.value.length === 0) return false;
    return drafts.value.some((draft) => draft.corrected === false);
});

const showAlert = ref(false);
const alertLoading = ref(false);
const selectedDraftId = ref(null);

const openConfirmAlert = (draftId) => {
    selectedDraftId.value = draftId;
    showAlert.value = true;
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

const viewDocument = (type) => {
    if (type === 'solicitud') {
        simplePdfModal.value = {
            visible: true,
            url: topic.value.solicitudFileUrl,
        };
        showSimplePdfModal.value = true;
    }
};

const closePdfModal = () => {
    pdfModal.value = { visible: false, url: '', readonly: false };
    showPdfModal.value = false;
};

const closeSimplePdfModal = () => {
    simplePdfModal.value = { visible: false, url: '' };
    showSimplePdfModal.value = false;
};

const openAssignAdvisorModal = () => {
    showAssignAdvisorModal.value = true;
};

const closeAssignAdvisorModal = () => {
    showAssignAdvisorModal.value = false;
};

const handleSaveAdvisor = async (advisorData) => {
    try {
        await assignAdvisor(advisorData.topicId, advisorData.advisorId);

        closeAssignAdvisorModal();
        showSuccess('Asesor asignado exitosamente');
    } catch (error) {
        console.error('Error asignando asesor:', error);
        showError('Error al asignar el asesor. Intente nuevamente.');
    }
};

const handleFormError = (errorMessage) => {
    showError(errorMessage);
};

const sendEmailToAdvisor = () => {
    try {
        const outlookUrl = 'https://outlook.office365.com/mail/inbox';
        window.open(outlookUrl, '_blank');
        showSuccess('Redirigiendo a Outlook para notificar al Asesor...');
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

const loadEmails = async () => {
    if (!topic.value) return;

    try {
        if (topic.value.asesorId) {
            if (advisorOptions.value.length === 0) {
                await loadAdvisors();
            }
            const advisor = advisorOptions.value.find(
                (a) => a.id === topic.value.asesorId,
            );
            if (advisor) {
                advisorEmail.value = advisor.email || '';
            }
        }

        if (topic.value.studentId) {
            const studentData = await getUserById(topic.value.studentId);
            if (studentData && studentData.email) {
                studentEmail.value = studentData.email;
            }
        }
    } catch (error) {
        console.error('Error cargando emails:', error);
    }
};

const sendStudentNotification = () => {
    try {
        const outlookUrl = 'https://outlook.office365.com/mail/inbox';
        window.open(outlookUrl, '_blank');
        showSuccess('Redirigiendo a Outlook para notificar al Estudiante...');
    } catch (error) {
        console.error('Error al abrir Outlook:', error);
        showError('Error al abrir Outlook');
    }
};

onMounted(() => {
});

watch(
    () => topic.value,
    (newTopic) => {
        if (newTopic) {
            loadEmails();
        }
    },
    { immediate: true },
);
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

.reject-btn {
    font-weight: 600;
    font-size: 14px !important;
    padding: 8px 16px !important;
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

.not-assigned-text {
    color: #6b7280;
    font-style: italic;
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
    display: flex;
    justify-content: center;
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
    font-weight: 600;
    color: #374151;
}

.document-view-btn {
    color: #6b7280 !important;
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

.advisor-assigned {
    color: #1f2937;
    font-size: 1.08rem;
    font-weight: 500;
}

.advisor-not-assigned {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 0.5rem;
}

.assign-advisor-btn {
    font-size: 14px;
    padding: 8px 16px;
    align-self: flex-start;
}

.reject-btn {
    font-size: 14px;
    padding: 8px 16px;
    align-self: flex-start;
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

.advisor-info,
.student-info {
    flex: 1;
}

.advisor-info p,
.student-info p {
    margin: 0.5rem 0;
    color: #475569;
    font-size: 1rem;
}

.advisor-info strong,
.student-info strong {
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

@media (max-width: 768px) {
    .topic-info-grid {
        grid-template-columns: 1fr;
    }

    .documents-grid {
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
