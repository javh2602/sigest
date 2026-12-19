<template>
    <div class="tutor-profile-details">
        <PageHeader
            title="DETALLE DEL BORRADOR"
            :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="profile-content">
                    <template v-if="loading">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            Cargando...
                        </div>
                    </template>
                    <template v-else-if="!borradorProfile">
                        <h3>No se encontró el borrador</h3>
                    </template>
                    <template v-else>
                        <div class="profile-layout">
                            <h3 class="profile-title">
                                {{ borradorProfile.topicTitle }}
                            </h3>
                            <div class="profile-info-grid">
                                <div class="profile-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ studentName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tutor:</strong>
                                    {{ tutorName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Carrera:</strong>
                                    {{
                                        borradorProfile.career ||
                                        'No especificada'
                                    }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Modalidad:</strong>
                                    {{
                                        borradorProfile.modalidad ||
                                        'No especificada'
                                    }}
                                </div>
                                <div
                                    class="profile-info-item"
                                    v-if="borradorProfile.assignmentDate">
                                    <strong>Fecha de Asignación:</strong>
                                    {{
                                        formatDate(
                                            borradorProfile.assignmentDate
                                        )
                                    }}
                                </div>
                                <div
                                    class="profile-info-item"
                                    v-if="borradorProfile.dueDate">
                                    <strong>Fecha de Vencimiento:</strong>
                                    {{
                                        formatDate(borradorProfile.dueDate)
                                    }}
                                </div>
                            </div>

                            <div class="approval-status-section">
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
                                                    borradorProfile.borradorTutorApproved,
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    borradorProfile.borradorTutorApproved,
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                                <div
                                    v-if="
                                        (!borradorProfile.borradorTutorApproved ||
                                            borradorProfile.borradorTutorApproved ===
                                                'pending') &&
                                        drafts &&
                                        drafts.length > 0
                                    "
                                    class="approval-action"
                                    style="margin-top: 1rem">
                                    <Button
                                        label="Aprobar Borrador"
                                        icon="pi pi-check"
                                        class="p-button-success advisor-approve-btn"
                                        @click="openApproveAlert"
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
                        </div>

                        <div
                            v-if="
                                hasReachedDraftLimit &&
                                !borradorProfile.ultimaVersionEnabled
                            "
                            class="notification-section">
                            <h4>Notificar a Estudiante</h4>
                            <div class="notification-content">
                                <div class="advisor-info">
                                    <p>
                                        <strong>Estudiante:</strong>
                                        {{ studentName || 'Desconocido' }}
                                    </p>
                                    <p v-if="studentEmail">
                                        <strong>Correo:</strong>
                                        {{ studentEmail }}
                                    </p>
                                </div>
                                <Button
                                    v-if="studentEmail"
                                    label="Enviar Notificación"
                                    icon="pi pi-envelope"
                                    class="primary-button notify-btn"
                                    @click="sendEmailToStudent" />
                            </div>
                        </div>

                        <div
                            v-if="
                                hasReachedDraftLimit &&
                                !borradorProfile.ultimaVersionEnabled
                            "
                            class="approval-action"
                            style="margin-top: 1rem">
                            <Button
                                label="Habilitar Última Versión"
                                icon="pi pi-unlock"
                                class="p-button-success advisor-approve-btn"
                                @click="showEnableUltimaVersionAlert = true" />
                        </div>

                        <div
                            v-if="borradorProfile.ultimaVersionUrl"
                            class="documents-section"
                            style="margin-top: 1.5rem">
                            <h4>Última Versión</h4>
                            <div class="documents-grid">
                                <div
                                    class="document-item"
                                    @click="viewUltimaVersion"
                                    v-tooltip="'Ver última versión'"
                                    style="cursor: pointer">
                                    <div class="document-info">
                                        <i
                                            class="pi pi-file-pdf document-icon"></i>
                                        <span class="document-name"
                                            >Última Versión del Borrador</span
                                        >
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="drafts-section">
                            <h4>Historial</h4>
                            <div v-if="drafts.length > 0" class="drafts-list">
                                <DraftCard
                                    v-for="draft in sortedDrafts"
                                    :key="draft.id"
                                    :draft="draft"
                                    :isTopicContext="false"
                                    @view-pdf="openPdfModal"
                                    @corrected="openConfirmAlert" />
                            </div>
                            <div v-else class="no-drafts-message">
                                <i class="pi pi-info-circle"></i>
                                <p>
                                    El estudiante aún no ha subido ningún
                                    borrador.
                                </p>
                            </div>
                        </div>

                        <Alert
                            v-model:visible="showAlert"
                            title="Confirmar Revisión"
                            message="¿Está seguro de que desea marcar este borrador como revisado?"
                            severity="info"
                            confirmLabel="Marcar como Revisado"
                            cancelLabel="Cancelar"
                            :loading="alertLoading"
                            @confirm="handleDraftCorrected" />

                        <Alert
                            v-model:visible="showApproveAlert"
                            title="Confirmar Aprobación de Borrador"
                            message="¿Está seguro de que desea aprobar este borrador? Una vez aprobado, el estudiante podrá continuar con el proceso de Borrador-Tribunal."
                            severity="success"
                            confirmLabel="Aprobar Borrador"
                            cancelLabel="Cancelar"
                            :loading="approveAlertLoading"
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
                            @hide="closePdfModal">
                            <PdfViewer
                                v-if="pdfModal.url"
                                :pdfUrl="pdfModal.url"
                                :profileId="borradorProfile.id"
                                :draftId="pdfModal.draftId"
                                :readonly="
                                    drafts.find(
                                        (d) => d.id === pdfModal.draftId,
                                    )?.corrected === true
                                " />
                        </Dialog>

                        <Dialog
                            v-model:visible="showUltimaVersionPdf"
                            modal
                            header="Última Versión del Borrador"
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
                            @hide="showUltimaVersionPdf = false">
                            <SimplePdfViewer
                                v-if="ultimaVersionPdfUrl"
                                :pdfUrl="ultimaVersionPdfUrl" />
                        </Dialog>
                    </template>
                </div>
            </template>
        </Card>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import PageHeader from '@/components/ui/PageHeader.vue';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import DraftCard from '@/components/ui/DraftCard.vue';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import Alert from '@/components/ui/Alert.vue';
import {
    getBorradorProfileById,
    markBorradorDraftAsCorrected,
} from '@/services/borradorTutorService';
import { getUserById } from '@/composables/useUsers';
import { useNotifications } from '@/composables/useNotifications';
import { formatDate } from '@/utils/dateUtils';
import {
    collection,
    query,
    where,
    getDocs,
    updateDoc,
    doc,
} from 'firebase/firestore';
import { db } from '@/firebase/config';

const route = useRoute();
const { showSuccess, showError } = useNotifications();

const borradorProfile = ref(null);
const loading = ref(true);
const studentName = ref('');
const studentEmail = ref('');
const tutorName = ref('');
const drafts = ref([]);
const pdfModal = ref({ visible: false, url: '', draftId: '' });
const showAlert = ref(false);
const alertLoading = ref(false);
const selectedDraftId = ref(null);
const showApproveAlert = ref(false);
const approveAlertLoading = ref(false);
const showEnableUltimaVersionAlert = ref(false);
const enableUltimaVersionLoading = ref(false);
const showUltimaVersionPdf = ref(false);
const ultimaVersionPdfUrl = ref('');
const breadcrumbItems = ref([
    { label: 'Borrador-Tutor', route: '/tutor/borrador-profiles' },
    { label: 'Detalle' },
]);

const hasReachedDraftLimit = computed(() => {
    return (
        drafts.value.length >= 2 &&
        drafts.value.every((d) => d.corrected === true) &&
        (!borradorProfile.value?.borradorTutorApproved ||
            borradorProfile.value?.borradorTutorApproved === 'pending')
    );
});

const sortedDrafts = computed(() => {
    if (!drafts.value || drafts.value.length === 0) return [];
    return [...drafts.value].sort((a, b) => {
        if (a.corrected !== b.corrected) return a.corrected ? 1 : -1;
        const dateA = a.createdAt?.seconds
            ? a.createdAt.seconds * 1000
            : new Date(a.createdAt).getTime();
        const dateB = b.createdAt?.seconds
            ? b.createdAt.seconds * 1000
            : new Date(b.createdAt).getTime();
        return dateB - dateA;
    });
});

async function getDrafts(borradorProfileId) {
    try {
        const draftsRef = collection(db, 'draftTutorSubmissions');
        const q = query(
            draftsRef,
            where('borradorProfileId', '==', borradorProfileId),
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch (error) {
        console.error('Error obteniendo borradores:', error);
        return [];
    }
}

onMounted(async () => {
    const id = route.params.id;
    if (!id) {
        loading.value = false;
        return;
    }

    try {
        borradorProfile.value = await getBorradorProfileById(id);
        if (borradorProfile.value) {
            const student = await getUserById(borradorProfile.value.studentId);
            studentName.value = student ? student.fullName : 'Desconocido';
            studentEmail.value = student?.email || '';

            if (borradorProfile.value.tutorId) {
                const tutor = await getUserById(borradorProfile.value.tutorId);
                tutorName.value = tutor ? tutor.fullName : 'Desconocido';
            }

            drafts.value = await getDrafts(borradorProfile.value.id);
        }
    } catch (error) {
        console.error('Error cargando detalles del borrador:', error);
    } finally {
        loading.value = false;
    }
});

function openPdfModal(url) {
    const draft = drafts.value.find((d) => d.fileUrl === url);
    pdfModal.value = { visible: true, url, draftId: draft ? draft.id : '' };
}
function closePdfModal() {
    pdfModal.value = { visible: false, url: '', draftId: '' };
}

function sendEmailToStudent() {
    try {
        window.open('https://outlook.office365.com/mail/inbox', '_blank');
        showSuccess('Redirigiendo a Outlook para notificar al Estudiante...');
    } catch (error) {
        showError('Error al abrir Outlook');
    }
}

async function handleEnableUltimaVersion() {
    enableUltimaVersionLoading.value = true;
    try {
        const docRef = doc(db, 'draftProfiles', borradorProfile.value.id);
        await updateDoc(docRef, { ultimaVersionEnabled: true });
        borradorProfile.value.ultimaVersionEnabled = true;
        showEnableUltimaVersionAlert.value = false;
        showSuccess(
            'Última versión habilitada. El estudiante ya puede subir el documento final.',
        );
    } catch (error) {
        showError('Error al habilitar última versión');
    } finally {
        enableUltimaVersionLoading.value = false;
    }
}

function viewUltimaVersion() {
    if (!borradorProfile.value?.ultimaVersionUrl) {
        showError('La última versión no está disponible');
        return;
    }
    ultimaVersionPdfUrl.value = borradorProfile.value.ultimaVersionUrl;
    showUltimaVersionPdf.value = true;
}

async function refreshDrafts() {
    if (borradorProfile.value) {
        drafts.value = await getDrafts(borradorProfile.value.id);
    }
}

function openConfirmAlert(draftId) {
    selectedDraftId.value = draftId;
    showAlert.value = true;
}

async function handleDraftCorrected() {
    if (!selectedDraftId.value) return;
    alertLoading.value = true;
    try {
        await markBorradorDraftAsCorrected(
            borradorProfile.value.id,
            selectedDraftId.value,
            'Tutor',
        );
        showSuccess('Borrador marcado como revisado');
        showAlert.value = false;
        await refreshDrafts();
    } catch (error) {
        showError('Error al marcar el borrador como revisado');
    } finally {
        alertLoading.value = false;
        selectedDraftId.value = null;
    }
}

const canApprove = computed(() => {
    if (!drafts.value || drafts.value.length === 0) return false;
    const hasPending = drafts.value.some((d) => d.corrected === false);
    const hasReviewed = drafts.value.some(
        (d) => d.corrected === true && d.reviewedByRole === 'Tutor',
    );
    if (hasPending || !hasReviewed) return false;

    if (borradorProfile.value?.ultimaVersionEnabled && !borradorProfile.value?.ultimaVersionUrl)
        return false;

    return true;
});

const getApprovalClass = (status) => {
    switch (status) {
        case 'approved':
            return 'approved';
        case 'rejected':
            return 'rejected';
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
        default:
            return 'Pendiente';
    }
};

function openApproveAlert() {
    showApproveAlert.value = true;
}

async function handleApprove() {
    approveAlertLoading.value = true;
    try {
        const docRef = doc(db, 'draftProfiles', borradorProfile.value.id);
        await updateDoc(docRef, {
            borradorTutorApproved: 'approved',
            approvedByTutorAt: new Date(),
        });
        showSuccess('Borrador aprobado correctamente');
        showApproveAlert.value = false;
        borradorProfile.value = await getBorradorProfileById(
            borradorProfile.value.id,
        );
    } catch (error) {
        showError('Error al aprobar borrador');
    } finally {
        approveAlertLoading.value = false;
    }
}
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
.notification-section {
    margin-top: 1.5rem;
    padding: 1.2rem 1.5rem;
    background: linear-gradient(135deg, #fbeaf3 0%, #f9fafb 100%);
    border: 1px solid #e2b4cf;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(130, 33, 78, 0.08);
}
.notification-section h4 {
    color: #8f3860;
    margin-bottom: 0.75rem;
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
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
}
.advisor-info p {
    margin: 0.25rem 0;
    color: #374151;
}
.notify-btn {
    background: var(--primary-color) !important;
    border-color: var(--primary-color) !important;
    color: white !important;
    font-weight: 600;
    padding: 0.75rem 1.5rem !important;
    border-radius: 10px !important;
    box-shadow: 0 4px 12px rgba(130, 33, 78, 0.2) !important;
    white-space: nowrap;
}
.documents-section {
    margin-top: 1.5rem;
}
.documents-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.1rem;
    font-weight: 600;
}
.documents-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
}
.document-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    transition: all 0.2s;
}
.document-item:hover {
    border-color: #3b82f6;
    background: #eff6ff;
}
.document-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}
.document-icon {
    font-size: 1.25rem;
    color: #ef4444;
}
.document-name {
    font-size: 0.95rem;
    color: #374151;
    font-weight: 500;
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
}
.no-drafts-message {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #6b7280;
    padding: 1rem;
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
</style>
