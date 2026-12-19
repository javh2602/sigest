<template>
    <div class="topic-view">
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
                    <template v-else-if="!topicData">
                        <div class="no-profile-section">
                            <h3>No tienes información asignada</h3>
                            <p>
                                No se pudo cargar la información de tu tema y
                                tribunal.
                            </p>
                        </div>
                    </template>
                    <template v-else>
                        <div class="profile-layout">
                            <h3 class="profile-title">
                                {{ topicData.topicTitle }}
                            </h3>
                            <div class="profile-info-grid">
                                <div class="profile-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ topicData.fullName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tutor:</strong>
                                    {{ topicData.tutor || 'No asignado' }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Carrera:</strong>
                                    {{ topicData.career }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ topicData.modalidad }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tribunal 1:</strong>
                                    {{ topicData.tribunal1 || 'No asignado' }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tribunal 2:</strong>
                                    {{ topicData.tribunal2 || 'No asignado' }}
                                </div>
                            </div>

                            <div class="approval-status-section">
                                <h4>Estado de Aprobación DAAP</h4>
                                <div class="approval-status-grid">
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >DAAP:</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                daapData?.status === 'approved'
                                                    ? 'approved'
                                                    : 'pending'
                                            ">
                                            {{
                                                daapData?.status === 'approved'
                                                    ? 'Aprobado'
                                                    : 'Pendiente'
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div class="documents-section">
                                <h4>Documentos</h4>

                                <div
                                    v-if="daapData?.uploads && daapData.uploads.length > 0"
                                    class="uploads-list">
                                    <div
                                        v-for="(upload, idx) in daapData.uploads"
                                        :key="upload.fileUrl"
                                        class="document-item daap-word-item">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-word"
                                                style="
                                                    font-size: 2rem;
                                                    color: #2b579a;
                                                "></i>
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
                                                    downloadDocument(upload)
                                                " />
                                            <Button
                                                icon="pi pi-comment"
                                                :label="
                                                    `${
                                                        getCommentsForUpload(idx)
                                                            .length
                                                    } comentarios`
                                                "
                                                class="p-button button-form"
                                                @click="
                                                    openCommentsModal(idx)
                                                " />
                                        </div>
                                    </div>
                                </div>

                                <div
                                    v-if="!daapData?.status || daapData?.status !== 'approved'"
                                    class="upload-section">
                                    <Button
                                        icon="pi pi-upload"
                                        :label="
                                            daapData?.uploads && daapData.uploads.length > 0
                                                ? 'Subir Nueva Versión'
                                                : 'Subir Documento'
                                        "
                                        class="p-button button-form"
                                        @click="triggerFileInput"
                                        :loading="uploading"
                                        :disabled="
                                            daapData?.uploads &&
                                            daapData.uploads.length > 0 &&
                                            getCommentsForUpload(
                                                daapData.uploads.length - 1
                                            ).length === 0
                                        " />
                                    <p
                                        v-if="
                                            daapData?.uploads &&
                                            daapData.uploads.length > 0 &&
                                            getCommentsForUpload(
                                                daapData.uploads.length - 1
                                            ).length === 0
                                        "
                                        class="info-message"
                                        style="margin-top: 0.5rem">
                                        <i class="pi pi-info-circle"></i>
                                        Debes esperar a que DAAP comente la
                                        última versión antes de subir una nueva.
                                    </p>
                                    <input
                                        type="file"
                                        ref="fileInput"
                                        style="display: none"
                                        accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                        @change="handleFileUpload" />
                                </div>
                            </div>

                            <div
                                class="documents-section"
                                v-if="daapData?.approvalLetterUrl">
                                <h4>Carta de Aprobación DAAP</h4>
                                <div class="documents-grid">
                                    <div
                                        class="document-item"
                                        @click="openApprovalLetter"
                                        v-tooltip="'Ver carta de aprobación'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name">
                                                {{
                                                    daapData.approvalLetterName ||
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
            v-model:visible="showCommentsModal"
            modal
            :header="commentsModalTitle"
            :style="{ width: '50rem', maxWidth: '95vw' }">
            <div class="comments-list">
                <div
                    v-if="
                        (selectedUploadComments || []).length === 0
                    "
                    class="no-drafts-message">
                    <i class="pi pi-info-circle"></i>
                    <p>No hay comentarios para esta versión.</p>
                </div>
                <div
                    v-for="(comment, idx) in selectedUploadComments"
                    :key="idx"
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

        <Alert
            v-model:visible="showUploadConfirmAlert"
            :title="uploadConfirmTitle"
            :message="uploadConfirmMessage"
            :loading="confirmingUpload"
            severity="success"
            confirmLabel="Enviar"
            cancelLabel="Cancelar"
            :allowHtml="true"
            @cancel="clearUploadConfirm"
            @confirm="confirmUpload" />
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useAuth } from '@/composables/useAuth';
import { db } from '@/firebase/config';
import {
    collection,
    query,
    where,
    getDocs,
    doc,
    setDoc,
    updateDoc,
    arrayUnion,
} from 'firebase/firestore';
import { useFirebaseStorage } from '@/composables/useFirebaseStorage';
import { useNotifications } from '@/composables/useNotifications';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import Tooltip from 'primevue/tooltip';
import PageHeader from '@/components/ui/PageHeader.vue';
import FormActions from '@/components/forms/FormActions.vue';
import Alert from '@/components/ui/Alert.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';

const vTooltip = Tooltip;

const props = defineProps({
    type: {
        type: String,
        required: true,
    },
});

const pageTitle = computed(() => {
    switch (props.type) {
        case 'perfil':
            return 'PERFIL - DAAP';
        case 'borrador':
            return 'BORRADOR - DAAP';
        case 'defensa_publica':
            return 'DEF. PÚBLICA - DAAP';
        default:
            return 'DAAP';
    }
});

const breadcrumbItems = computed(() => {
    switch (props.type) {
        case 'perfil':
            return [{ label: 'Perfil-DAAP' }];
        case 'borrador':
            return [{ label: 'Borrador-DAAP' }];
        case 'defensa_publica':
            return [{ label: 'Def. Pública-DAAP' }];
        default:
            return [{ label: 'DAAP' }];
    }
});

const { user } = useAuth();
const { uploadFile } = useFirebaseStorage();
const { showSuccess, showError } = useNotifications();

const daapData = ref(null);
const topicData = ref(null);
const loading = ref(true);
const uploading = ref(false);
const fileInput = ref(null);
const showSimplePdfModal = ref(false);
const simplePdfUrl = ref('');
const showUploadConfirmAlert = ref(false);
const selectedUploadFile = ref(null);
const confirmingUpload = ref(false);

const showCommentsModal = ref(false);
const selectedUploadIndex = ref(0);

const commentsModalTitle = computed(() => {
    const idx = selectedUploadIndex.value;
    return `Comentarios - Versión ${idx + 1}`;
});

const getCommentsForUpload = (uploadIndex) => {
    if (!daapData.value?.observations) return [];
    return daapData.value.observations.filter(
        (obs) => obs.uploadIndex === uploadIndex
    );
};

const selectedUploadComments = computed(() => {
    return getCommentsForUpload(selectedUploadIndex.value);
});

const openCommentsModal = (uploadIndex) => {
    selectedUploadIndex.value = uploadIndex;
    showCommentsModal.value = true;
};

const approvalLetterTitle = computed(() => {
    if (props.type === 'perfil') return 'Carta Ap. Perfil';
    if (props.type === 'borrador') return 'Carta Ap. Borrador';
    return 'Carta Ap. Defensa Pública';
});

const triggerFileInput = () => {
    if (fileInput.value) {
        fileInput.value.click();
    }
};

const triggerFinalFileInput = () => {
    if (finalFileInput.value) {
        finalFileInput.value.click();
    }
};

const escapeHtml = (value = '') =>
    value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const uploadConfirmTitle = computed(() =>
    'Confirmar envío al DAAP',
);

const uploadConfirmMessage = computed(() => {
    const safeFileName = escapeHtml(selectedUploadFile.value?.name || '');
    return `¿Está seguro de que desea enviar este documento al DAAP?<br/><br/>Archivo: <strong>${safeFileName}</strong>`;
});

const getStudentId = () => {
    return sessionStorage.getItem('userId') || user.value?.uid || null;
};

const loadData = async () => {
    loading.value = true;
    topicData.value = null;
    try {
        const studentId = getStudentId();
        if (!studentId) return;

        const sourcesByType = {
            perfil: ['profileTribunals'],
            borrador: ['draftProfiles', 'profileTribunals'],
            defensa_publica: [
                'publicDefenses',
                'publicDefenseProfiles',
                'profileTribunals',
            ],
        };

        const candidateCollections = sourcesByType[props.type] || [
            'profileTribunals',
        ];

        for (const source of candidateCollections) {
            const q = query(
                collection(db, source),
                where('studentId', '==', studentId),
            );
            const snap = await getDocs(q);
            if (!snap.empty) {
                topicData.value = snap.docs[0].data();
                break;
            }
        }

        const daapRef = collection(db, 'formatDocuments');
        const daapQ = query(
            daapRef,
            where('studentId', '==', studentId),
            where('type', '==', props.type),
        );
        const daapSnap = await getDocs(daapQ);

        if (!daapSnap.empty) {
            daapData.value = {
                id: daapSnap.docs[0].id,
                ...daapSnap.docs[0].data(),
            };
        } else {
            daapData.value = null;
        }
    } catch (error) {
        console.error('Error loading DAAP info:', error);
        showError('Error al cargar la información');
    } finally {
        loading.value = false;
    }
};

const uploadWordDocument = async (file) => {
    if (!file) return;

    if (!file.name.endsWith('.doc') && !file.name.endsWith('.docx')) {
        showError('Solo se permiten documentos en formato Word (.doc o .docx)');
        return;
    }

    uploading.value = true;
    try {
        const studentId = getStudentId();
        if (!studentId) {
            showError('No se pudo identificar al estudiante');
            return;
        }

        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const suffix = daapData.value?.uploads?.length
            ? `v${daapData.value.uploads.length + 1}`
            : 'v1';
        const filePath = `daap/${props.type}/${studentId}_${suffix}_${Date.now()}_${safeName}`;

        const uploadResult = await uploadFile(filePath, file);

        const uploadedUrl =
            uploadResult.publicUrl ||
            uploadResult.downloadUrl ||
            uploadResult.url;

        const uploadEntry = {
            fileUrl: uploadedUrl,
            fileName: file.name,
            uploadedAt: new Date(),
        };

        if (daapData.value && daapData.value.id) {
            await updateDoc(
                doc(db, 'formatDocuments', daapData.value.id),
                {
                    uploads: arrayUnion(uploadEntry),
                    updatedAt: new Date(),
                },
            );
        } else {
            const newDocRef = doc(collection(db, 'formatDocuments'));
            await setDoc(newDocRef, {
                studentId,
                type: props.type,
                status: 'pending',
                uploads: [uploadEntry],
                observations: [],
                createdAt: new Date(),
                updatedAt: new Date(),
            });
        }

        showSuccess('Documento subido correctamente');
        await loadData();
    } catch (error) {
        console.error('Error uploading DAAP document:', error);
        showError('Error al subir el documento DAAP');
    } finally {
        uploading.value = false;
        if (fileInput.value) fileInput.value.value = '';
    }
};

const openUploadConfirm = (file) => {
    if (!file) return;

    if (!file.name.endsWith('.doc') && !file.name.endsWith('.docx')) {
        showError('Solo se permiten documentos en formato Word (.doc o .docx)');
        return;
    }

    selectedUploadFile.value = file;
    showUploadConfirmAlert.value = true;
};

const clearUploadConfirm = () => {
    selectedUploadFile.value = null;
    showUploadConfirmAlert.value = false;
    if (fileInput.value) fileInput.value.value = '';
};

const confirmUpload = async () => {
    if (!selectedUploadFile.value) return;

    confirmingUpload.value = true;
    try {
        await uploadWordDocument(selectedUploadFile.value);
        clearUploadConfirm();
    } finally {
        confirmingUpload.value = false;
    }
};

const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    openUploadConfirm(file);
};

const downloadDocument = async (upload) => {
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

const downloadFinalDocument = async () => {
    if (!daapData.value?.finalFileUrl) return;

    try {
        const response = await fetch(daapData.value.finalFileUrl);
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = daapData.value.finalFileName || 'documento_final.docx';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(objectUrl);
    } catch (error) {
        console.error('Error al descargar documento final:', error);
        showError('No se pudo descargar el documento final');
    }
};

const openApprovalLetter = () => {
    if (!daapData.value?.approvalLetterUrl) return;
    simplePdfUrl.value = daapData.value.approvalLetterUrl;
    showSimplePdfModal.value = true;
};

const closeSimplePdfModal = () => {
    showSimplePdfModal.value = false;
    simplePdfUrl.value = '';
};

onMounted(() => {
    loadData();
});

watch(
    () => props.type,
    () => {
        loadData();
    },
);

watch(
    () => user.value?.uid,
    (uid) => {
        if (uid) {
            loadData();
        }
    },
);
</script>

<style scoped>
.topic-view {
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
.approval-status.approved {
    background-color: #d1fae5;
    color: #065f46;
}
.approval-status.pending {
    background-color: #fef3c7;
    color: #92400e;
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

.upload-section {
    text-align: left;
    margin-top: 2rem;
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
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 1rem;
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

@media (max-width: 768px) {
    .profile-info-grid {
        grid-template-columns: 1fr;
    }

    .profile-content {
        padding: 1rem;
    }

    .documents-grid {
        grid-template-columns: 1fr;
    }
}
</style>
