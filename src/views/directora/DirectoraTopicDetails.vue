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
                                    v-if="
                                        topic.directoraApproved !== 'rejected'
                                    "
                                    class="topic-info-item">
                                    <strong>Tutor:</strong>
                                    <span v-if="topic.tutorAsignado">
                                        {{ topic.tutor || 'Tutor Asignado' }}
                                    </span>
                                    <span v-else class="not-assigned-text">
                                        No asignado
                                    </span>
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

                            <div class="approval-status-section">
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
                                    topic.directoraApproved !== 'approved' &&
                                    topic.directoraApproved !== 'rejected' &&
                                    drafts &&
                                    drafts.length > 0
                                "
                                class="approval-action">
                                <div class="action-buttons">
                                    <Button
                                        label="Aprobar Tema"
                                        icon="pi pi-check"
                                        class="p-button-success advisor-approve-btn"
                                        @click="openApproveAlert"
                                        :disabled="!allDraftsReviewed" />
                                </div>
                            </div>

                            <div
                                v-if="
                                    topic.directoraApproved === 'approved' &&
                                    !topic.tutorAsignado &&
                                    drafts &&
                                    drafts.length > 0
                                "
                                class="approval-action">
                                <div class="action-buttons">
                                    <Button
                                        label="Asignar Tutor"
                                        icon="pi pi-user-plus"
                                        class="p-button-success advisor-approve-btn"
                                        @click="openAssignTutorModal" />
                                </div>
                            </div>

                            <div
                                v-if="
                                    topic.directoraApproved === 'approved' &&
                                    topic.tutorAsignado &&
                                    studentProfile &&
                                    studentProfile.tutorApproved === 'approved'
                                "
                                class="notification-section">
                                <h4>Notificar a Secretaria</h4>
                                <div class="notification-content">
                                    <div class="coordinadora-info">
                                        <p>
                                            <strong>Secretaria:</strong>
                                            {{
                                                secretariaName || 'Cargando...'
                                            }}
                                        </p>
                                        <p>
                                            <strong>Correo:</strong>
                                            {{
                                                secretariaEmail ||
                                                'No disponible'
                                            }}
                                        </p>
                                    </div>
                                    <Button
                                        label="Enviar Notificación"
                                        icon="pi pi-envelope"
                                        class="primary-button notify-btn"
                                        @click="notifySecretaria" />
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
            message="¿Está seguro de que desea aprobar este tema? Una vez aprobado, podrá asignar un tutor al estudiante."
            severity="success"
            confirmLabel="Aprobar Tema"
            cancelLabel="Cancelar"
            :loading="approveAlertLoading"
            @confirm="handleApprove" />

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
                :draftId="pdfModal.draftId"
                :readonly="pdfModal.readonly" />
        </Dialog>

        <Dialog
            v-model:visible="showAssignTutorModal"
            modal
            header="Asignar Tutor"
            :style="{ width: '50rem' }"
            :closable="!isAssigning && !isAssigningTutor">
            <AssignTutorForm
                :topic="topic"
                :loading="isAssigning || isAssigningTutor"
                @assigned="handleTutorAssigned"
                @cancel="closeAssignTutorModal" />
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
import AssignTutorForm from '@/components/forms/AssignTutorForm.vue';
import RejectTopicForm from '@/components/forms/RejectTopicForm.vue';
import Alert from '@/components/ui/Alert.vue';
import { formatDate } from '@/utils/dateUtils';
import { useTopicDrafts } from '@/composables/useTopicDrafts';
import { useTopicTutor } from '@/composables/useTopicTutor';
import { useDirectoraTopicApproval } from '@/composables/useDirectoraTopicApproval';
import { useNotifications } from '@/composables/useNotifications';
import { getUsersByRole } from '@/services/userService';
import { getStudentProfile } from '@/services/profileService';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { rejectTopic } from '@/services/topicService';

const route = useRoute();
const router = useRouter();
const { showSuccess, showError } = useNotifications();

const secretariaEmail = ref('');
const secretariaName = ref('');

const profileDrafts = ref([]);
const studentProfile = ref(null);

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

        if (draft.corrected === true && draft.reviewedByRole === 'Directora')
            return true;

        return false;
    });
});

const showAssignTutorModal = ref(false);

const showPdfModal = ref(false);
const pdfModal = ref({
    visible: false,
    url: '',
    readonly: false,
    draftId: null,
});

const showAlert = ref(false);
const alertLoading = ref(false);
const selectedDraftId = ref(null);

const showApproveAlert = ref(false);
const approveAlertLoading = ref(false);

const showRejectModal = ref(false);

const { assignTutor, isAssigning } = useTopicTutor();

const { approveTopic, isApproving } = useDirectoraTopicApproval();

const breadcrumbItems = computed(() => {
    const baseRoute = route.path.startsWith('/secretary')
        ? '/secretary/topics'
        : '/directora/topics';

    return [
        { label: 'Temas', route: baseRoute },
        { label: 'Detalles del Tema' },
    ];
});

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

const openAssignTutorModal = () => {
    showAssignTutorModal.value = true;
};

const closeAssignTutorModal = () => {
    showAssignTutorModal.value = false;
};

const isAssigningTutor = ref(false);

const handleTutorAssigned = async (tutorData) => {
    if (isAssigningTutor.value) {
        console.log('Ya se está asignando un tutor, ignorando clic adicional');
        return;
    }

    isAssigningTutor.value = true;
    try {
        await assignTutor(topic.value.id, tutorData.tutorId, topic.value);
        showSuccess('Tutor asignado correctamente y perfil creado');
        closeAssignTutorModal();
        await fetchTopic();
    } catch (error) {
        console.error('Error asignando tutor:', error);
        showError('Error al asignar tutor');
    } finally {
        isAssigningTutor.value = false;
    }
};

const openApproveAlert = () => {
    showApproveAlert.value = true;
};

const handleApprove = async () => {
    approveAlertLoading.value = true;
    try {
        await approveTopic(topic.value.id);
        showSuccess('Tema aprobado correctamente');
        showApproveAlert.value = false;
        await fetchTopic();
    } catch (error) {
        console.error('Error aprobando tema:', error);
        showError('Error al aprobar tema');
    } finally {
        approveAlertLoading.value = false;
    }
};

const showRejectAlert = ref(false);
const rejectAlertLoading = ref(false);

const openRejectAlert = () => {
    showRejectAlert.value = true;
};

const handleReject = async () => {
    rejectAlertLoading.value = true;
    try {
        await rejectTopic(topic.value.id);
        showSuccess('Tema rechazado correctamente');
        showRejectAlert.value = false;
        await fetchTopic();
    } catch (error) {
        console.error('Error rechazando tema:', error);
        showError('Error al rechazar tema');
    } finally {
        rejectAlertLoading.value = false;
    }
};

const viewPdf = (pdfUrl, draft) => {
    const draftData = drafts.value.find((d) => d.fileUrl === pdfUrl);
    const isReadonly = draftData ? draftData.corrected === true : false;
    const draftId = draft?.id || pdfUrl;

    pdfModal.value = {
        visible: true,
        url: pdfUrl,
        readonly: isReadonly,
        draftId: draftId,
    };
    showPdfModal.value = true;
};

const closePdfModal = () => {
    pdfModal.value = {
        visible: false,
        url: '',
        readonly: false,
        draftId: null,
    };
    showPdfModal.value = false;
};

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

const allDraftsReviewed = computed(() => {
    if (!drafts.value || drafts.value.length === 0) return false;

    const hasPendingDrafts = drafts.value.some(
        (draft) => draft.corrected === false,
    );

    const hasReviewedDrafts = drafts.value.some(
        (draft) =>
            draft.corrected === true && draft.reviewedByRole === 'Directora',
    );

    return !hasPendingDrafts && hasReviewedDrafts;
});

const loadSecretaria = async () => {
    try {
        const secretarias = await getUsersByRole('Secretaria');
        const secretariaActiva = secretarias.find((s) => s.active === true);
        if (secretariaActiva) {
            secretariaEmail.value = secretariaActiva.email;
            secretariaName.value = secretariaActiva.fullName;
        }
    } catch (error) {
        console.error('Error cargando secretaria:', error);
    }
};

const notifySecretaria = () => {
    try {
        const outlookUrl = 'https://outlook.office365.com/mail/inbox';
        window.open(outlookUrl, '_blank');
        showSuccess('Redirigiendo a Outlook para notificar a la Secretaria...');
    } catch (error) {
        console.error('Error al abrir Outlook:', error);
        showError('Error al abrir Outlook');
    }
};

const loadProfileDrafts = async () => {
    if (!topic.value?.studentId) {
        console.log('No hay studentId en topic:', topic.value);
        return;
    }

    console.log(
        'Cargando profileDrafts para studentId:',
        topic.value.studentId,
    );

    try {
        const q = query(
            collection(db, 'profileTutorSubmissions'),
            where('studentId', '==', topic.value.studentId),
            orderBy('createdAt', 'desc'),
        );
        const querySnapshot = await getDocs(q);
        profileDrafts.value = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));

        console.log('ProfileDrafts cargados:', profileDrafts.value.length);
        console.log('ProfileDrafts:', profileDrafts.value);
    } catch (error) {
        console.error('Error cargando profileDrafts:', error);
    }
};

const loadStudentProfile = async () => {
    if (!topic.value?.studentId) {
        console.log('No hay studentId en topic:', topic.value);
        return;
    }

    console.log('Cargando perfil para studentId:', topic.value.studentId);

    try {
        studentProfile.value = await getStudentProfile(topic.value.studentId);
        console.log('Perfil cargado:', studentProfile.value);
    } catch (error) {
        console.error('Error cargando perfil:', error);
    }
};

const handleRejectWithReason = async (reason) => {
    rejectAlertLoading.value = true;
    try {
        await rejectTopic(topicId.value, reason, 'Directora');
        showSuccess('Tema rechazado exitosamente');
        showRejectModal.value = false;
        await fetchTopic();
        router.push('/directora/topics');
    } catch (error) {
        console.error('Error rechazando tema:', error);
        showError('Error al rechazar el tema');
    } finally {
        rejectAlertLoading.value = false;
    }
};

onMounted(async () => {
    await loadSecretaria();
    if (topic.value) {
        await loadProfileDrafts();
        await loadStudentProfile();
    }
});

watch(topic, async (newTopic) => {
    if (newTopic?.studentId) {
        await loadProfileDrafts();
        await loadStudentProfile();
    }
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

.tutor-assigned {
    color: #1f2937;
    font-size: 1.08rem;
    font-weight: 500;
}

.tutor-assignment {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.disabled-message {
    color: #6b7280;
    font-style: italic;
    font-size: 0.875rem;
}

.assign-tutor-btn {
    font-size: 14px;
    padding: 8px 16px;
    align-self: flex-start;
}

.assign-tutor-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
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
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
}

@media (max-width: 1024px) {
    .drafts-list {
        grid-template-columns: 1fr;
    }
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
