<template>
    <div class="tutor-profile-details">
        <PageHeader :title="pageTitle" :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="profile-content">
                    <template v-if="loading">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            Cargando...
                        </div>
                    </template>
                    <template v-else-if="!daapDocument">
                        <h3>No se encontró el documento DAAP</h3>
                    </template>
                    <template v-else>
                        <div class="profile-layout">
                            <h3 class="profile-title">
                                {{ daapDocument.topicTitle }}
                            </h3>

                            <div class="profile-info-grid">
                                <div class="profile-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ daapDocument.studentName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tutor:</strong>
                                    {{ daapDocument.tutor || 'No asignado' }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Carrera:</strong>
                                    {{ daapDocument.career }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ daapDocument.modalidad }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tribunal 1:</strong>
                                    {{
                                        daapDocument.tribunal1 || 'No asignado'
                                    }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tribunal 2:</strong>
                                    {{
                                        daapDocument.tribunal2 || 'No asignado'
                                    }}
                                </div>
                            </div>

                            <div class="approval-status-section">
                                <h4>Estado de Aprobación</h4>
                                <div class="approval-status-grid">
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >DAAP:</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                daapDocument.status ===
                                                'approved'
                                                    ? 'approved'
                                                    : 'pending'
                                            ">
                                            {{
                                                daapDocument.status ===
                                                'approved'
                                                    ? 'Aprobado'
                                                    : 'Pendiente'
                                            }}
                                        </span>
                                    </div>
                                </div>

                                <div
                                    v-if="daapDocument.status !== 'approved'"
                                    class="approval-action"
                                    style="margin-top: 1rem">
                                    <Button
                                        v-if="showApproveButton"
                                        label="Aprobar"
                                        icon="pi pi-check"
                                        class="p-button-success advisor-approve-btn"
                                        @click="showApproveModal = true" />
                                </div>
                            </div>

                            <div class="documents-section">
                                <h4>Documentos</h4>
                                <div
                                    v-if="
                                        daapDocument.uploads &&
                                        daapDocument.uploads.length > 0
                                    "
                                    class="uploads-list">
                                    <div
                                        v-for="(upload, idx) in daapDocument.uploads"
                                        :key="idx"
                                        class="document-item daap-word-item">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-word document-icon word"></i>
                                            <span class="document-name">{{
                                                upload.fileName
                                            }}</span>
                                            <span class="upload-version"
                                                >v{{ idx + 1 }}</span
                                            >
                                        </div>
                                        <div class="document-actions">
                                            <Button
                                                icon="pi pi-download"
                                                label="Descargar"
                                                class="p-button button-form"
                                                @click="
                                                    downloadFile(upload)
                                                " />
                                            <Button
                                                icon="pi pi-comment"
                                                :label="
                                                    `${getCommentsForUpload(idx).length} comentarios`
                                                "
                                                class="p-button button-form"
                                                @click="
                                                    openCommentsModal(idx)
                                                " />
                                            <Button
                                                v-if="
                                                    daapDocument.status !==
                                                        'approved' &&
                                                    canAddObservation
                                                "
                                                icon="pi pi-plus"
                                                label="Comentar"
                                                class="p-button button-form"
                                                @click="
                                                    openAddCommentModal(idx)
                                                " />
                                        </div>
                                    </div>
                                </div>
                                <div v-else class="no-drafts-message">
                                    <i class="pi pi-info-circle"></i>
                                    <p>
                                        El estudiante aún no ha subido ningún
                                        documento.
                                    </p>
                                </div>
                            </div>

                            <div
                                class="documents-section"
                                v-if="daapDocument.approvalLetterUrl">
                                <h4>Carta de Aprobación DAAP</h4>
                                <div class="documents-grid">
                                    <div
                                        class="document-item"
                                        @click="openApprovalLetter"
                                        style="cursor: pointer"
                                        v-tooltip="'Ver carta de aprobación'">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name">
                                                {{
                                                    daapDocument.approvalLetterName ||
                                                    approvalLetterTitle
                                                }}
                                            </span>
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
            v-model:visible="showAddCommentModal"
            modal
            :header="addCommentTitle"
            :style="{ width: '50rem', maxWidth: '95vw' }">
            <form class="dialog-content" @submit.prevent="saveComment">
                <div class="form-field">
                    <FormTextarea
                        v-model="commentText"
                        label="Comentario"
                        placeholder="Escribe tu comentario para esta versión"
                        required />
                </div>
                <FormActions
                    submit-label="Agregar Comentario"
                    cancel-label="Cancelar"
                    @cancel="closeAddCommentModal"
                    :loading="savingComment" />
            </form>
        </Dialog>

        <Dialog
            v-model:visible="showCommentsModal"
            modal
            :header="commentsTitle"
            :style="{ width: '50rem', maxWidth: '95vw' }">
            <div class="comments-list">
                <div
                    v-if="(selectedUploadComments || []).length === 0"
                    class="no-drafts-message">
                    <i class="pi pi-info-circle"></i>
                    <p>No hay comentarios para esta versión.</p>
                </div>
                <div
                    v-for="(comment, cIdx) in selectedUploadComments"
                    :key="cIdx"
                    class="observation-item">
                    <p class="observation-text">{{ comment.text }}</p>
                    <div class="observation-meta">
                        <span>{{ comment.authorName || 'DAAP' }}</span>
                    </div>
                </div>
            </div>
            <div class="dialog-actions">
                <Button label="Cerrar" class="button-form" @click="showCommentsModal = false" />
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showApproveModal"
            modal
            :header="approvalModalTitle"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="resetApproveModal">
            <div class="carta-upload-form">
                <p class="form-description">
                    Para aprobar, debes subir la carta de aprobación en formato
                    PDF.
                </p>
                <div class="form-field">
                    <label for="approvalLetter">{{
                        approvalLetterInputLabel
                    }}</label>
                    <div class="file-input-row">
                        <input
                            id="approvalLetter"
                            type="file"
                            accept="application/pdf"
                            @change="onApprovalLetterSelected"
                            ref="approvalLetterInput" />
                        <span
                            v-if="selectedApprovalLetter"
                            class="file-name-display">
                            {{ selectedApprovalLetter.name }}
                        </span>
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showApproveModal = false"
                        :disabled="approving" />
                    <Button
                        label="Aprobar"
                        icon="pi pi-check"
                        class="button-form"
                        @click="approveDocument"
                        :disabled="!selectedApprovalLetter || approving"
                        :loading="approving" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showSimplePdfModal"
            modal
            header="Visualizar Documento"
            :style="{ width: '95vw', height: '95vh' }"
            :contentStyle="{ height: '90vh', padding: '0', overflow: 'hidden' }"
            :headerStyle="{ position: 'relative', zIndex: '1001' }"
            maximizable
            @hide="closeSimplePdfModal">
            <SimplePdfViewer v-if="simplePdfUrl" :pdfUrl="simplePdfUrl" />
        </Dialog>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useQueryClient } from '@tanstack/vue-query';
import PageHeader from '@/components/ui/PageHeader.vue';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import Tooltip from 'primevue/tooltip';
import FormTextarea from '@/components/forms/FormTextarea.vue';
import FormActions from '@/components/forms/FormActions.vue';
import Alert from '@/components/ui/Alert.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import { useFirebaseStorage } from '@/composables/useFirebaseStorage';
import { useNotifications } from '@/composables/useNotifications';
import {
    getDaapDocumentById,
    addDaapObservation,
    approveDaapDocument,
} from '@/services/daapService';
import { getUserById } from '@/services/userService';
import {
    Timestamp,
    collection,
    query,
    where,
    getDocs,
    doc,
    updateDoc,
} from 'firebase/firestore';
import { db } from '@/firebase/config';

const vTooltip = Tooltip;

const route = useRoute();
const queryClient = useQueryClient();
const { showSuccess, showError } = useNotifications();
const { uploadFile } = useFirebaseStorage();

const loading = ref(true);
const daapDocument = ref(null);

const showApproveModal = ref(false);
const selectedApprovalLetter = ref(null);
const approvalLetterInput = ref(null);
const approving = ref(false);

const showAddCommentModal = ref(false);
const showCommentsModal = ref(false);
const commentText = ref('');
const savingComment = ref(false);
const commentUploadIndex = ref(0);

const addCommentTitle = computed(() => {
    return `Agregar Comentario - Versión ${commentUploadIndex.value + 1}`;
});

const commentsTitle = computed(() => {
    return `Comentarios - Versión ${commentUploadIndex.value + 1}`;
});

const getCommentsForUpload = (uploadIndex) => {
    if (!daapDocument.value?.observations) return [];
    return daapDocument.value.observations.filter(
        (obs) => obs.uploadIndex === uploadIndex
    );
};

const selectedUploadComments = computed(() => {
    return getCommentsForUpload(commentUploadIndex.value);
});

const showSimplePdfModal = ref(false);
const simplePdfUrl = ref('');

const docType = computed(() => route.params.type);

const pageTitle = computed(() => {
    if (docType.value === 'perfil') return 'DETALLE PERFIL - DAAP';
    if (docType.value === 'borrador') return 'DETALLE BORRADOR - DAAP';
    return 'DETALLE DEF. PÚBLICA - DAAP';
});

const breadcrumbItems = computed(() => {
    if (docType.value === 'perfil') {
        return [
            { label: 'Perfiles DAAP', route: '/daap/perfil' },
            { label: 'Detalle' },
        ];
    }

    if (docType.value === 'borrador') {
        return [
            { label: 'Borradores DAAP', route: '/daap/borrador' },
            { label: 'Detalle' },
        ];
    }

    return [
        { label: 'Defensas Públicas DAAP', route: '/daap/defensa-publica' },
        { label: 'Detalle' },
    ];
});

const approvalLetterTitle = computed(() => {
    if (docType.value === 'perfil') return 'Carta Ap. Perfil';
    if (docType.value === 'borrador') return 'Carta Ap. Borrador';
    return 'Carta Ap. Defensa Pública';
});

const approvalModalTitle = computed(() => {
    if (docType.value === 'perfil') return 'Aprobar Perfil';
    if (docType.value === 'borrador') return 'Aprobar Borrador';
    return 'Aprobar Defensa Pública';
});

const approvalLetterInputLabel = computed(() => {
    if (docType.value === 'perfil') return 'Carta de aprobación de Perfil:';
    if (docType.value === 'borrador') {
        return 'Carta de aprobación de Borrador:';
    }
    return 'Carta de aprobación de Defensa Pública:';
});

const canAddObservation = computed(
    () =>
        !!daapDocument.value &&
        daapDocument.value.status !== 'approved',
);

const canApproveDaap = computed(
    () =>
        !!daapDocument.value?.uploads &&
        daapDocument.value.uploads.length > 0,
);

const showApproveButton = computed(
    () =>
        !!daapDocument.value &&
        daapDocument.value.status !== 'approved' &&
        canApproveDaap.value,
);

const loadDetail = async () => {
    loading.value = true;
    try {
        daapDocument.value = await getDaapDocumentById(route.params.id);
    } catch (error) {
        console.error('Error loading DAAP detail:', error);
        showError('Error al cargar el detalle DAAP');
    } finally {
        loading.value = false;
    }
};

const downloadFile = async (upload) => {
    if (!upload?.fileUrl) return;

    try {
        const response = await fetch(upload.fileUrl);
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = upload.fileName || 'documento.docx';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(objectUrl);
    } catch (error) {
        console.error('Error al descargar documento:', error);
        showError('No se pudo descargar el documento');
    }
};

const openCommentsModal = (uploadIndex) => {
    commentUploadIndex.value = uploadIndex;
    showCommentsModal.value = true;
};

const openAddCommentModal = (uploadIndex) => {
    commentUploadIndex.value = uploadIndex;
    commentText.value = '';
    showAddCommentModal.value = true;
};

const closeAddCommentModal = () => {
    showAddCommentModal.value = false;
    commentText.value = '';
};

const saveComment = async () => {
    const text = commentText.value.trim();
    if (!text) {
        showError('El comentario no puede estar vacío');
        return;
    }

    savingComment.value = true;
    try {
        const currentUserId = sessionStorage.getItem('userId');
        const currentUser = currentUserId
            ? await getUserById(currentUserId)
            : null;

        await addDaapObservation(daapDocument.value.id, {
            text,
            authorId: currentUserId || '',
            authorName: currentUser?.fullName || 'DAAP',
            createdAt: new Date(),
            uploadIndex: commentUploadIndex.value,
        });

        const newComment = {
            text,
            authorId: currentUserId || '',
            authorName: currentUser?.fullName || 'DAAP',
            createdAt: new Date(),
            uploadIndex: commentUploadIndex.value,
        };

        daapDocument.value = {
            ...daapDocument.value,
            observations: [
                ...(daapDocument.value?.observations || []),
                newComment,
            ],
            updatedAt: new Date(),
        };

        commentText.value = '';
        showAddCommentModal.value = false;
        await queryClient.invalidateQueries({ queryKey: ['daapDocuments'] });
        showSuccess('Comentario registrado');
    } catch (error) {
        console.error('Error saving comment:', error);
        showError('No se pudo guardar el comentario');
    } finally {
        savingComment.value = false;
    }
};

const downloadFinalStudentDocument = async () => {
    if (!daapDocument.value?.finalFileUrl) return;

    try {
        const response = await fetch(daapDocument.value.finalFileUrl);
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = objectUrl;
        link.download =
            daapDocument.value.finalFileName || 'documento_final.docx';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(objectUrl);
    } catch (error) {
        console.error('Error al descargar documento final:', error);
        showError('No se pudo descargar el documento final');
    }
};

const handleEnableFinalVersion = async () => {
    if (!daapDocument.value?.id) return;

    if ((daapDocument.value?.observations || []).length === 0) {
        showError(
            'Debes registrar al menos una observación antes de habilitar la versión final',
        );
        return;
    }

    enablingFinalVersion.value = true;
    try {
        const currentUserId = sessionStorage.getItem('userId') || '';
        const currentUser = currentUserId
            ? await getUserById(currentUserId)
            : null;

        await enableDaapFinalVersionUpload(daapDocument.value.id, {
            enabledById: currentUserId,
            enabledByName: currentUser?.fullName || 'DAAP',
        });

        daapDocument.value = {
            ...daapDocument.value,
            finalVersionEnabled: true,
            finalVersionEnabledAt: new Date(),
            finalVersionEnabledById: currentUserId,
            finalVersionEnabledByName: currentUser?.fullName || 'DAAP',
            updatedAt: new Date(),
        };

        await queryClient.invalidateQueries({ queryKey: ['daapDocuments'] });
        showEnableUltimaVersionAlert.value = false;
        showSuccess('Se habilitó la subida de la versión final');
    } catch (error) {
        console.error('Error enabling final version:', error);
        showError('No se pudo habilitar la versión final');
    } finally {
        enablingFinalVersion.value = false;
    }
};

const saveObservation = async () => {
    const text = observationText.value.trim();
    if (!text) {
        showError('La observación no puede estar vacía');
        return;
    }

    savingObservation.value = true;
    try {
        const currentUserId = sessionStorage.getItem('userId');
        const currentUser = currentUserId
            ? await getUserById(currentUserId)
            : null;

        await addDaapObservation(daapDocument.value.id, {
            text,
            authorId: currentUserId || '',
            authorName: currentUser?.fullName || 'DAAP',
            createdAt: new Date(),
        });

        const newObservation = {
            text,
            authorId: currentUserId || '',
            authorName: currentUser?.fullName || 'DAAP',
            createdAt: new Date(),
        };

        daapDocument.value = {
            ...daapDocument.value,
            observations: [
                ...(daapDocument.value?.observations || []),
                newObservation,
            ],
            updatedAt: new Date(),
        };

        observationText.value = '';
        showObservationModal.value = false;
        await queryClient.invalidateQueries({ queryKey: ['daapDocuments'] });
        showSuccess('Observación registrada');
    } catch (error) {
        console.error('Error saving observation:', error);
        showError('No se pudo guardar la observación');
    } finally {
        savingObservation.value = false;
    }
};

const onApprovalLetterSelected = (event) => {
    const file = event.target.files?.[0] || null;
    selectedApprovalLetter.value = file;
};

const approveDocument = async () => {
    if (!canApproveDaap.value) {
        showError('Debe existir al menos un documento subido para aprobar');
        return;
    }

    if (!selectedApprovalLetter.value) {
        showError('Debes subir la carta de aprobación en PDF');
        return;
    }

    if (selectedApprovalLetter.value.type !== 'application/pdf') {
        showError('La carta debe estar en formato PDF');
        return;
    }

    approving.value = true;
    try {
        const currentUserId = sessionStorage.getItem('userId');
        const currentUser = currentUserId
            ? await getUserById(currentUserId)
            : null;

        const safeName = selectedApprovalLetter.value.name.replace(
            /[^a-zA-Z0-9.-]/g,
            '_',
        );
        const path = `daap/cartas/${docType.value}/${daapDocument.value.studentId}_${Date.now()}_${safeName}`;
        const upload = await uploadFile(path, selectedApprovalLetter.value);

        const approvalLetterUrl =
            upload.publicUrl || upload.downloadUrl || upload.url;

        await approveDaapDocument(daapDocument.value.id, {
            approvalLetterUrl,
            approvalLetterName: selectedApprovalLetter.value.name,
            approvedById: currentUserId || '',
            approvedByName: currentUser?.fullName || 'DAAP',
        });

        try {
            const topicsRef = collection(db, 'topics');
            const tq = query(
                topicsRef,
                where('studentId', '==', daapDocument.value.studentId),
            );
            const tSnap = await getDocs(tq);
            if (!tSnap.empty) {
                const topicDoc = tSnap.docs[0];
                const updateField =
                    docType.value === 'perfil'
                        ? { daapApprovalDate: Timestamp.now() }
                        : { borradorDaapApprovalDate: Timestamp.now() };
                await updateDoc(doc(db, 'topics', topicDoc.id), updateField);
            }
        } catch (e) {
            console.error('Error actualizando fecha de aprobación DAAP en topics:', e);
        }

        daapDocument.value = {
            ...daapDocument.value,
            status: 'approved',
            approvalLetterUrl,
            approvalLetterName: selectedApprovalLetter.value.name,
            approvedAt: new Date(),
            approvedById: currentUserId || '',
            approvedByName: currentUser?.fullName || 'DAAP',
            updatedAt: new Date(),
        };

        resetApproveModal();
        showApproveModal.value = false;
        await queryClient.invalidateQueries({ queryKey: ['daapDocuments'] });
        showSuccess('Documento aprobado correctamente');
    } catch (error) {
        console.error('Error approving DAAP document:', error);
        showError('No se pudo aprobar el documento');
    } finally {
        approving.value = false;
    }
};

const resetApproveModal = () => {
    selectedApprovalLetter.value = null;
    if (approvalLetterInput.value) approvalLetterInput.value.value = '';
};

const openApprovalLetter = () => {
    if (!daapDocument.value?.approvalLetterUrl) return;
    simplePdfUrl.value = daapDocument.value.approvalLetterUrl;
    showSimplePdfModal.value = true;
};

const closeSimplePdfModal = () => {
    showSimplePdfModal.value = false;
    simplePdfUrl.value = '';
};

onMounted(async () => {
    await loadDetail();
});
</script>

<style scoped>
.tutor-profile-details {
    padding: 0;
}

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

.approval-status-section {
    margin-bottom: 2rem;
}

.approval-status-section h4,
.documents-section h4 {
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

.documents-section {
    margin-bottom: 2rem;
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

.daap-word-item {
    grid-column: 1 / -1;
    width: 100%;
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

.document-icon.word {
    color: #2b579a;
}

.document-name {
    color: #374151;
    font-weight: 500;
}

.upload-version {
    font-size: 0.85rem;
    color: #6b7280;
    font-weight: 600;
    background: #f3f4f6;
    padding: 0.15rem 0.5rem;
    border-radius: 4px;
}

.document-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.document-icon {
    font-size: 1.5rem;
    color: #dc2626;
}

.document-icon.word {
    color: #2b579a;
}

.upload-section {
    text-align: right;
    margin-top: 0.5rem;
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

.observations-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: 1rem;
}

.observation-item {
    border: 1px solid #e5e7eb;
    border-left: 4px solid var(--primary-color);
    border-radius: 8px;
    padding: 0.75rem 1rem;
    background: #fff;
}

.observation-text {
    margin: 0;
    color: #374151;
}

.observation-meta {
    margin-top: 0.35rem;
    font-size: 0.85rem;
    color: #6b7280;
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

.uploads-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: 1rem;
}

.comments-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-height: 100px;
}

.dialog-actions {
    display: flex;
    justify-content: flex-end;
    padding-top: 1rem;
    margin-top: 1rem;
    border-top: 1px solid #e5e7eb;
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

.dialog-content {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.carta-upload-form {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.form-description {
    color: #6b7280;
    margin: 0;
}

.form-field {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.form-field label {
    font-weight: 600;
    color: #374151;
}

.file-input-row {
    display: flex;
    align-items: center;
    gap: 0.7rem;
}

.form-field input[type='file'] {
    padding: 0.4rem 0.7rem;
    border: 1.5px solid #d1d5db;
    border-radius: 8px;
    cursor: pointer;
    color: transparent;
    width: auto;
    max-width: 200px;
}

.form-field input[type='file']::file-selector-button {
    padding: 0.4rem 0.8rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    background: #f3f4f6;
    color: #374151;
    font-size: 0.95rem;
    cursor: pointer;
    margin-right: 0;
}

.file-name-display {
    font-size: 0.98rem;
    color: #374151;
    word-break: break-all;
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    padding-top: 1rem;
    border-top: 1px solid #e5e7eb;
    margin-top: 1rem;
}

@media (max-width: 768px) {
    .profile-info-grid,
    .documents-grid {
        grid-template-columns: 1fr;
    }

    .profile-content {
        padding: 1rem;
    }

    .form-actions {
        flex-direction: column-reverse;
    }

    .form-actions .button-form,
    .form-actions .cancel-form {
        width: 100%;
        justify-content: center;
    }
}
</style>
