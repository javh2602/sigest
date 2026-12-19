<template>
    <div class="topic-view">
        <PageHeader title="TRIBUNAL" :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="topic-content">
                    <template v-if="isLoadingProfileTribunal">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            Cargando...
                        </div>
                    </template>
                    <template v-else-if="!profileTribunalData">
                        <div class="no-topic-section">
                            <h3>No tienes tribunal asignado</h3>
                            <p>
                                Aún no se te ha asignado un tribunal para la
                                revisión de tu perfil académico.
                            </p>
                        </div>
                    </template>
                    <template v-else>
                        <div class="topic-layout">
                            <h3 class="topic-title">
                                {{ profileTribunalData.topicTitle }}
                            </h3>
                            <div class="topic-info-grid">
                                <div class="topic-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ profileTribunalData.fullName }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Carrera:</strong>
                                    {{ profileTribunalData.career }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ profileTribunalData.modalidad }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Tribunal 1:</strong>
                                    {{
                                        profileTribunalData.tribunal1 ||
                                        'No asignado'
                                    }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Tribunal 2:</strong>
                                    {{
                                        profileTribunalData.tribunal2 ||
                                        'No asignado'
                                    }}
                                </div>
                                <div
                                    class="topic-info-item"
                                    v-if="
                                        profileTribunalData.assignmentDate ||
                                        profileTribunalData.tribunalsAssignedAt
                                    ">
                                    <strong>Fecha de Asignación:</strong>
                                    {{
                                        formatDate(
                                            profileTribunalData.assignmentDate ||
                                                profileTribunalData.tribunalsAssignedAt
                                        )
                                    }}
                                </div>
                                <div
                                    class="topic-info-item"
                                    v-if="profileTribunalData.expirationDate">
                                    <strong>Fecha de Vencimiento:</strong>
                                    {{
                                        formatDate(
                                            profileTribunalData.expirationDate
                                        )
                                    }}
                                </div>
                            </div>

                            <div class="approval-status-section">
                                <h4>Estado de Aprobaciones</h4>
                                <div class="approval-status-grid">
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Tribunal 1:</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getApprovalClass(
                                                    profileTribunalData.tribunal1Approved,
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    profileTribunalData.tribunal1Approved,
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
                                                    profileTribunalData.tribunal2Approved,
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    profileTribunalData.tribunal2Approved,
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="
                                    profileTribunalData.generalStatus ===
                                    'approved'
                                "
                                class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        v-if="
                                            profileTribunalData.perfilAprobadoUrl
                                        "
                                        class="document-item"
                                        @click="viewDocument('perfilAprobado')"
                                        v-tooltip="'Ver perfil aprobado'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Perfil Aprobado</span
                                            >
                                        </div>
                                    </div>

                                    <div
                                        v-if="
                                            profileTribunalData.cartaApTribunal1Url
                                        "
                                        class="document-item"
                                        @click="viewDocument('cartaApT1')"
                                        v-tooltip="'Ver Carta de Ap. T1'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta de Ap. T1</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Carta de Ap. T1"
                                            class="p-button button-form"
                                            @click="
                                                showCartaApT1Modal = true
                                            " />
                                    </div>

                                    <div
                                        v-if="
                                            profileTribunalData.cartaApTribunal2Url
                                        "
                                        class="document-item"
                                        @click="viewDocument('cartaApT2')"
                                        v-tooltip="'Ver Carta de Ap. T2'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta de Ap. T2</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Carta de Ap. T2"
                                            class="p-button button-form"
                                            @click="
                                                showCartaApT2Modal = true
                                            " />
                                    </div>
                                </div>
                            </div>


                            <div class="drafts-section">

                                <div
                                    v-if="
                                        profileTribunalData.generalStatus ===
                                        'approved'
                                    "
                                    class="approved-message">
                                    <div class="success-icon">
                                        <i class="pi pi-check-circle"></i>
                                    </div>
                                    <p>
                                        <strong
                                            >Perfil aprobado por ambos
                                            tribunales</strong
                                        ><br />
                                        Tu perfil ha sido aprobado
                                        completamente. Ya no es necesario subir
                                        más versiones.
                                    </p>
                                </div>

                                <div
                                    v-if="
                                        profileTribunalData.generalStatus ===
                                        'approved'
                                    "
                                    class="notification-section">
                                    <h4>Notificar a Secretaria</h4>
                                    <div class="notification-content">
                                        <div class="secretaria-info">
                                            <p>
                                                <strong>Secretaria:</strong>
                                                {{
                                                    secretariaName ||
                                                    'Cargando...'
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
                                            @click="sendNotificationEmail" />
                                    </div>
                                </div>

                                <div
                                    v-if="
                                        profileTribunalData.generalStatus !==
                                        'approved' &&
                                        !hasReachedDraftLimit
                                    "
                                    class="upload-section">
                                    <Button
                                        icon="pi pi-upload"
                                        label="Subir Documento"
                                        class="p-button button-form"
                                        @click="showUploadModal = true"
                                        :disabled="
                                            latestDraft &&
                                            latestDraft.corrected === false
                                        " />

                                    <p
                                        v-if="drafts && drafts.length === 0"
                                        class="info-message">
                                        <i class="pi pi-info-circle"></i>
                                        Se te han asignado tribunales. Ahora
                                        puedes subir tu perfil aprobado para
                                        revisión.
                                    </p>
                                </div>

                                <div
                                    v-if="
                                        hasReachedDraftLimit &&
                                        !ultimaVersionHabilitada
                                    "
                                    class="upload-section">
                                    <p class="info-message">
                                        <i class="pi pi-info-circle"></i>
                                        Has alcanzado el límite de revisiones.
                                        Espera a que los tribunales habiliten la
                                        última versión para continuar.
                                    </p>
                                </div>

                                <div
                                    v-if="
                                        ultimaVersionHabilitada &&
                                        !hasUltimaVersion
                                    "
                                    class="documents-section">
                                    <h4>Última Versión</h4>
                                    <p class="info-message">
                                        <i class="pi pi-info-circle"></i>
                                        Los tribunales han habilitado la subida
                                        de la última versión de tu perfil. Este
                                        documento no será revisado en la
                                        plataforma.
                                    </p>
                                    <div class="upload-section">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Documento"
                                            class="button-form"
                                            @click="
                                                showUltimaVersionModal = true
                                            " />
                                    </div>
                                </div>

                                <div
                                    v-if="hasUltimaVersion"
                                    class="documents-section">
                                    <h4>Última Versión</h4>
                                    <div class="documents-grid">
                                        <div
                                            class="document-item"
                                            @click="
                                                openPdfModal(
                                                    profileTribunalData
                                                        .ultimaVersionUrl
                                                )
                                            "
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Última Versión del
                                                    Perfil</span
                                                >
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="drafts-section">
                                    <h4>Historial</h4>
                                    <div
                                        v-if="drafts && drafts.length > 0"
                                        class="drafts-list">
                                        <DraftCard
                                            v-for="draft in sortedDrafts"
                                            :key="draft.id"
                                            :draft="draft"
                                            :canMarkAsCorrected="false"
                                            :isTribunal="true"
                                            @view-pdf="openPdfModal" />
                                    </div>
                                    <div
                                        v-else-if="
                                            profileTribunalData.generalStatus !==
                                            'approved'
                                        "
                                        class="no-drafts-message">
                                        <i class="pi pi-info-circle"></i>
                                        <p>
                                            Aún no has subido ningún borrador. Haz
                                            clic en "Subir Documento" para comenzar.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </Card>

        <Dialog
            v-model:visible="showUploadModal"
            modal
            header="Subir Documento de Perfil"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="closeUploadModal">
            <form class="dialog-content" @submit.prevent="handleUploadDraft">
                <div class="form-field">
                    <FormInput
                        v-model="draftTitle"
                        label="Título del Perfil"
                        placeholder="Ej: Perfil aprobado v1"
                        required />
                </div>
                <div class="form-field">
                    <FormTextarea
                        v-model="draftDescription"
                        label="Descripción"
                        placeholder="Descripción del perfil"
                        required />
                </div>
                <div class="form-field">
                    <FormFileInput
                        id="tribunal-file-input"
                        label="Archivo PDF"
                        accept="application/pdf"
                        required
                        @update:file="handleFileChange" />
                </div>
                <FormActions
                    submit-label="Subir Documento"
                    cancel-label="Cancelar"
                    @cancel="closeUploadModal"
                    :loading="isUploading || isProcessing" />
            </form>
        </Dialog>

        <Dialog
            v-model:visible="showUltimaVersionModal"
            modal
            header="Subir Última Versión"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="closeUltimaVersionModal">
            <form
                class="dialog-content"
                @submit.prevent="handleUploadUltimaVersion">
                <div class="form-field">
                    <FormFileInput
                        id="ultima-version-file-input"
                        label="Archivo PDF - Última Versión"
                        accept="application/pdf"
                        required
                        @update:file="handleUltimaVersionFileChange" />
                </div>
                <FormActions
                    submit-label="Subir Última Versión"
                    cancel-label="Cancelar"
                    @cancel="closeUltimaVersionModal"
                    :loading="isUploadingUltimaVersion" />
            </form>
        </Dialog>

        <Dialog
            v-model:visible="pdfModal.visible"
            header="Visualizar PDF"
            :modal="true"
            :closable="true"
            :style="{ width: '90vw', height: '90vh' }"
            :contentStyle="{
                height: '85vh',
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
                :profileTribunalId="profileTribunalData?.id"
                :draftId="pdfModal.draftId"
                :readonly="pdfModal.readonly" />
        </Dialog>

        <Dialog
            v-model:visible="showPerfilAprobadoModal"
            modal
            header="Subir Perfil Aprobado"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showPerfilAprobadoModal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube el perfil aprobado por los tribunales en formato PDF.
                </p>
                <div class="form-field">
                    <label for="perfilAprobadoFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="perfilAprobadoFile"
                            type="file"
                            accept="application/pdf"
                            @change="onPerfilAprobadoFileSelected"
                            ref="perfilAprobadoFileInput" />
                        <span
                            v-if="selectedPerfilAprobadoFile"
                            class="file-name"
                            >{{ selectedPerfilAprobadoFile.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showPerfilAprobadoModal = false"
                        :disabled="isUploadingPerfilAprobado" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadPerfilAprobado"
                        :disabled="
                            !selectedPerfilAprobadoFile ||
                            isUploadingPerfilAprobado
                        "
                        :loading="isUploadingPerfilAprobado" />
                </div>
            </div>
        </Dialog>



        <Dialog
            v-model:visible="showCartaApT1Modal"
            modal
            header="Subir Carta de Ap. T1"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showCartaApT1Modal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la carta de aprobación del Tribunal 1 en formato PDF.
                </p>
                <div class="form-field">
                    <label for="cartaApT1File">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="cartaApT1File"
                            type="file"
                            accept="application/pdf"
                            @change="onCartaApT1FileSelected"
                            ref="cartaApT1FileInput" />
                        <span v-if="selectedCartaApT1File" class="file-name">{{
                            selectedCartaApT1File.name
                        }}</span>
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showCartaApT1Modal = false"
                        :disabled="isUploadingCartaApT1" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadCartaApT1"
                        :disabled="
                            !selectedCartaApT1File || isUploadingCartaApT1
                        "
                        :loading="isUploadingCartaApT1" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showCartaApT2Modal"
            modal
            header="Subir Carta de Ap. T2"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showCartaApT2Modal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la carta de aprobación del Tribunal 2 en formato PDF.
                </p>
                <div class="form-field">
                    <label for="cartaApT2File">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="cartaApT2File"
                            type="file"
                            accept="application/pdf"
                            @change="onCartaApT2FileSelected"
                            ref="cartaApT2FileInput" />
                        <span v-if="selectedCartaApT2File" class="file-name">{{
                            selectedCartaApT2File.name
                        }}</span>
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showCartaApT2Modal = false"
                        :disabled="isUploadingCartaApT2" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadCartaApT2"
                        :disabled="
                            !selectedCartaApT2File || isUploadingCartaApT2
                        "
                        :loading="isUploadingCartaApT2" />
                </div>
            </div>
        </Dialog>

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
            @hide="closeSimplePdfModal">
            <SimplePdfViewer
                v-if="simplePdfModal.url"
                :pdfUrl="simplePdfModal.url" />
        </Dialog>

        <Dialog
            v-model:visible="showImageModal"
            modal
            header="Visualizar Imagen"
            :style="{ width: '90vw', height: '90vh' }"
            :contentStyle="{
                height: '85vh',
                padding: '0',
                display: 'flex',
                flexDirection: 'column',
            }"
            maximizable
            @hide="closeImageModal">
            <div class="image-controls">
                <Button
                    icon="pi pi-minus"
                    class="p-button-rounded zoom-button"
                    @click="zoomOut"
                    v-tooltip="'Alejar'" />
                <span class="zoom-level">{{
                    imageZoom === 'fit' ? 'Ajustado' : imageZoom + '%'
                }}</span>
                <Button
                    icon="pi pi-plus"
                    class="p-button-rounded zoom-button"
                    @click="zoomIn"
                    v-tooltip="'Acercar'" />
                <Button
                    icon="pi pi-refresh"
                    class="p-button-rounded zoom-button"
                    @click="resetZoom"
                    v-tooltip="'Restablecer'" />
            </div>
            <div class="image-container">
                <img
                    v-if="imageModal.url"
                    :src="imageModal.url"
                    alt="Respaldo DAPP"
                    :style="
                        imageZoom === 'fit'
                            ? {
                                  maxWidth: '100%',
                                  maxHeight: '100%',
                                  width: 'auto',
                                  height: 'auto',
                                  display: 'block',
                                  margin: '0 auto',
                              }
                            : {
                                  width: imageZoom + '%',
                                  height: 'auto',
                                  display: 'block',
                                  margin: '0 auto',
                              }
                    " />
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import Card from 'primevue/card';
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import Tooltip from 'primevue/tooltip';
import PageHeader from '@/components/ui/PageHeader.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import FormInput from '@/components/forms/FormInput.vue';
import FormTextarea from '@/components/forms/FormTextarea.vue';
import FormFileInput from '@/components/forms/FormFileInput.vue';
import FormActions from '@/components/forms/FormActions.vue';
import FormDate from '@/components/forms/FormDate.vue';
import { useStudentProfileTribunalDrafts } from '@/composables/useProfileTribunalDrafts';
import { useFirebaseStorage } from '@/composables/useFirebaseStorage';
import { useNotifications } from '@/composables/useNotifications';
import { getUsersByRole } from '@/services/userService';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { useQueryClient } from '@tanstack/vue-query';
import { formatDate } from '@/utils/dateUtils';

const { showSuccess, showError } = useNotifications();
const { uploadFile, getPublicUrl } = useFirebaseStorage();
const queryClient = useQueryClient();

const studentId = sessionStorage.getItem('userId');
const breadcrumbItems = [{ label: 'Mi Tribunal' }];

const {
    profileTribunal: profileTribunalData,
    drafts,
    isLoadingProfileTribunal,
    isLoadingDrafts,
    uploadDraft,
    isUploading,
} = useStudentProfileTribunalDrafts(studentId);

const showUploadModal = ref(false);
const pdfModal = ref({ visible: false, url: '', draftId: '', readonly: false });

const showPerfilAprobadoModal = ref(false);
const showCartaApT1Modal = ref(false);
const showCartaApT2Modal = ref(false);
const selectedPerfilAprobadoFile = ref(null);
const selectedCartaApT1File = ref(null);
const selectedCartaApT2File = ref(null);
const perfilAprobadoFileInput = ref(null);
const cartaApT1FileInput = ref(null);
const cartaApT2FileInput = ref(null);
const isUploadingPerfilAprobado = ref(false);
const isUploadingCartaApT1 = ref(false);
const isUploadingCartaApT2 = ref(false);
const isProcessing = ref(false);

const showSimplePdfModal = ref(false);
const simplePdfModal = ref({ visible: false, url: '' });

const showImageModal = ref(false);
const imageModal = ref({ visible: false, url: '' });
const imageZoom = ref('fit');

const draftTitle = ref('');
const draftDescription = ref('');
const selectedFile = ref(null);
const ultimaVersionFile = ref(null);
const showUltimaVersionModal = ref(false);
const isUploadingUltimaVersion = ref(false);

const sortedDrafts = computed(() => {
    if (!drafts.value) return [];
    return [...drafts.value].sort((a, b) => {
        const dateA = a.createdAt?.seconds
            ? new Date(a.createdAt.seconds * 1000)
            : new Date(a.createdAt);
        const dateB = b.createdAt?.seconds
            ? new Date(b.createdAt.seconds * 1000)
            : new Date(b.createdAt);
        return dateB - dateA;
    });
});

const latestDraft = computed(() => {
    return sortedDrafts.value.length > 0 ? sortedDrafts.value[0] : null;
});

const hasReachedDraftLimit = computed(() => {
    return (
        drafts.value &&
        drafts.value.length >= 2 &&
        drafts.value.every((d) => d.corrected === true) &&
        profileTribunalData.value?.generalStatus !== 'approved'
    );
});

const ultimaVersionHabilitada = computed(() => {
    return (
        profileTribunalData.value?.tribunal1UltimaVersionEnabled === true &&
        profileTribunalData.value?.tribunal2UltimaVersionEnabled === true
    );
});

const hasUltimaVersion = computed(() => {
    return !!profileTribunalData.value?.ultimaVersionUrl;
});

const canUpload = computed(() => {
    return (
        draftTitle.value.trim() &&
        draftDescription.value.trim() &&
        selectedFile.value
    );
});

const secretariaName = ref('');
const secretariaEmail = ref('');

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

const sendNotificationEmail = () => {
    try {
        const outlookUrl = 'https://outlook.office365.com/mail/inbox';
        window.open(outlookUrl, '_blank');
        showSuccess('Redirigiendo a Outlook para notificar a la Secretaria...');
    } catch (error) {
        console.error('Error al abrir Outlook:', error);
        showError('Error al abrir Outlook');
    }
};

function isPdfFile(file) {
    if (!file) return false;
    const validTypes = ['application/pdf'];
    const fileExtension = file.name
        .toLowerCase()
        .slice(file.name.lastIndexOf('.'));
    return validTypes.includes(file.type) || fileExtension === '.pdf';
}

function isImageFile(file) {
    if (!file) return false;
    const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const fileExtension = file.name
        .toLowerCase()
        .slice(file.name.lastIndexOf('.'));
    return (
        file.type.startsWith('image/') ||
        validExtensions.includes(fileExtension)
    );
}

function onPerfilAprobadoFileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedPerfilAprobadoFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedPerfilAprobadoFile.value = null;
        event.target.value = '';
    }
}

function onCartaApT1FileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedCartaApT1File.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedCartaApT1File.value = null;
        event.target.value = '';
    }
}

function onCartaApT2FileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedCartaApT2File.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedCartaApT2File.value = null;
        event.target.value = '';
    }
}

async function handleUploadPerfilAprobado() {
    if (!selectedPerfilAprobadoFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingPerfilAprobado.value = true;

    try {
        const fileName = `${Date.now()}_perfil_aprobado_${
            selectedPerfilAprobadoFile.value.name
        }`;
        const filePath = `profile-tribunals/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedPerfilAprobadoFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const tribunalRef = doc(
            db,
            'profileTribunals',
            profileTribunalData.value.id,
        );
        await updateDoc(tribunalRef, {
            perfilAprobadoUrl: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentProfileTribunal',
            studentId,
        ]);

        showSuccess('Perfil aprobado subido exitosamente');
        showPerfilAprobadoModal.value = false;
        selectedPerfilAprobadoFile.value = null;
        if (perfilAprobadoFileInput.value) {
            perfilAprobadoFileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir perfil aprobado:', error);
        showError('Error al subir el perfil aprobado');
    } finally {
        isUploadingPerfilAprobado.value = false;
    }
}

async function handleUploadCartaApT1() {
    if (!selectedCartaApT1File.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingCartaApT1.value = true;

    try {
        const fileName = `${Date.now()}_carta_ap_t1_${
            selectedCartaApT1File.value.name
        }`;
        const filePath = `profile-tribunals/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedCartaApT1File.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const tribunalRef = doc(
            db,
            'profileTribunals',
            profileTribunalData.value.id,
        );
        await updateDoc(tribunalRef, {
            cartaApTribunal1Url: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentProfileTribunal',
            studentId,
        ]);

        showSuccess('Carta de Ap. T1 subida exitosamente');
        showCartaApT1Modal.value = false;
        selectedCartaApT1File.value = null;
        if (cartaApT1FileInput.value) {
            cartaApT1FileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir Carta de Ap. T1:', error);
        showError('Error al subir la Carta de Ap. T1');
    } finally {
        isUploadingCartaApT1.value = false;
    }
}

async function handleUploadCartaApT2() {
    if (!selectedCartaApT2File.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingCartaApT2.value = true;

    try {
        const fileName = `${Date.now()}_carta_ap_t2_${
            selectedCartaApT2File.value.name
        }`;
        const filePath = `profile-tribunals/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedCartaApT2File.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const tribunalRef = doc(
            db,
            'profileTribunals',
            profileTribunalData.value.id,
        );
        await updateDoc(tribunalRef, {
            cartaApTribunal2Url: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentProfileTribunal',
            studentId,
        ]);

        showSuccess('Carta de Ap. T2 subida exitosamente');
        showCartaApT2Modal.value = false;
        selectedCartaApT2File.value = null;
        if (cartaApT2FileInput.value) {
            cartaApT2FileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir Carta de Ap. T2:', error);
        showError('Error al subir la Carta de Ap. T2');
    } finally {
        isUploadingCartaApT2.value = false;
    }
}

function viewDocument(type) {
    let url = '';
    if (type === 'perfilAprobado') {
        url = profileTribunalData.value.perfilAprobadoUrl;
        if (!url) {
            showError('No hay perfil aprobado disponible');
            return;
        }
        simplePdfModal.value = {
            visible: true,
            url,
        };
        showSimplePdfModal.value = true;
    } else if (type === 'cartaApT1') {
        url = profileTribunalData.value.cartaApTribunal1Url;
        if (!url) {
            showError('No hay Carta de Ap. T1 disponible');
            return;
        }
        simplePdfModal.value = {
            visible: true,
            url,
        };
        showSimplePdfModal.value = true;
    } else if (type === 'cartaApT2') {
        url = profileTribunalData.value.cartaApTribunal2Url;
        if (!url) {
            showError('No hay Carta de Ap. T2 disponible');
            return;
        }
        simplePdfModal.value = {
            visible: true,
            url,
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

function closeImageModal() {
    imageModal.value = {
        visible: false,
        url: '',
    };
    showImageModal.value = false;
    imageZoom.value = 'fit';
}

function zoomIn() {
    if (imageZoom.value === 'fit') {
        imageZoom.value = 100;
    } else if (imageZoom.value < 100) {
        imageZoom.value += 25;
    }
}

function zoomOut() {
    if (imageZoom.value === 'fit') {
        imageZoom.value = 75;
    } else if (imageZoom.value > 25) {
        imageZoom.value -= 25;
    }
}

function resetZoom() {
    imageZoom.value = 'fit';
}

loadSecretaria();

const handleFileChange = (file) => {
    if (file && file.type === 'application/pdf') {
        selectedFile.value = file;
    } else {
        selectedFile.value = null;
        if (file) {
            showError('Por favor selecciona un archivo PDF válido');
        }
    }
};

const handleUploadDraft = async () => {
    if (
        !canUpload.value ||
        !profileTribunalData.value ||
        isUploading.value ||
        isProcessing.value
    )
        return;

    isProcessing.value = true;

    try {
        const filePath = `profile-tribunal-drafts/${
            profileTribunalData.value.id
        }/${Date.now()}_${selectedFile.value.name}`;
        const uploadResult = await uploadFile(filePath, selectedFile.value);
        const fileUrl = await getPublicUrl(uploadResult.path);

        await uploadDraft({
            profileTribunalId: profileTribunalData.value.id,
            studentId: sessionStorage.getItem('userId'),
            title: draftTitle.value.trim(),
            description: draftDescription.value.trim(),
            fileUrl,
        });

        showSuccess('Borrador subido correctamente');
        closeUploadModal();
    } catch (error) {
        console.error('Error al subir borrador:', error);
        showError('Error al subir el borrador');
    } finally {
        isProcessing.value = false;
    }
};

const closeUploadModal = () => {
    showUploadModal.value = false;
    draftTitle.value = '';
    draftDescription.value = '';
    selectedFile.value = null;
};

const closeUltimaVersionModal = () => {
    showUltimaVersionModal.value = false;
    ultimaVersionFile.value = null;
};

const handleUltimaVersionFileChange = (file) => {
    if (file && file.type === 'application/pdf') {
        ultimaVersionFile.value = file;
    } else {
        ultimaVersionFile.value = null;
        if (file) {
            showError('Por favor selecciona un archivo PDF válido');
        }
    }
};

const handleUploadUltimaVersion = async () => {
    if (!ultimaVersionFile.value || !profileTribunalData.value) return;

    isUploadingUltimaVersion.value = true;
    try {
        const filePath = `profile-tribunal-ultima-version/${
            profileTribunalData.value.id
        }/${Date.now()}_${ultimaVersionFile.value.name}`;
        const uploadResult = await uploadFile(filePath, ultimaVersionFile.value);
        const fileUrl = await getPublicUrl(uploadResult.path);

        const tribunalRef = doc(
            db,
            'profileTribunals',
            profileTribunalData.value.id
        );
        await updateDoc(tribunalRef, { ultimaVersionUrl: fileUrl });

        showSuccess('Última versión subida correctamente');
        closeUltimaVersionModal();

        queryClient.invalidateQueries([
            'profileTribunal',
            profileTribunalData.value.id,
        ]);
    } catch (error) {
        console.error('Error al subir última versión:', error);
        showError('Error al subir la última versión');
    } finally {
        isUploadingUltimaVersion.value = false;
    }
};

const openPdfModal = (url) => {
    const draft = drafts.value.find((d) => d.fileUrl === url);
    pdfModal.value = {
        visible: true,
        url,
        draftId: draft ? draft.id : '',
        readonly: draft ? draft.corrected === true : false,
    };
};

const closePdfModal = () => {
    pdfModal.value = { visible: false, url: '', draftId: '', readonly: false };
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

.upload-section {
    text-align: center;
    margin-top: 2rem;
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

.approved-message {
    text-align: center;
    margin-top: 2rem;
    margin-bottom: 2rem;
    padding: 1.5rem;
    background-color: #d1fae5;
    border: 1px solid #a7f3d0;
    border-radius: 12px;
    color: #065f46;
}

.success-icon {
    font-size: 2.5rem;
    color: #059669;
    margin-bottom: 1rem;
}

.approved-message p {
    margin: 0;
    font-size: 1.1rem;
}

.approved-message strong {
    color: #047857;
    font-size: 1.2rem;
}

.notification-section {
    margin-top: 2rem;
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
    gap: 1.5rem;
}

.secretaria-info {
    flex: 1;
}

.secretaria-info p {
    margin: 0.5rem 0;
    color: #6b4757;
    font-size: 1rem;
}

.secretaria-info strong {
    color: #8f3860;
    margin-right: 0.5rem;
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

.notify-btn:active {
    transform: translateY(0);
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

.document-icon.pi-image {
    color: var(--primary-color);
}

.document-name {
    color: #374151;
    font-weight: 500;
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

.file-name {
    font-size: 0.98rem;
    color: #374151;
    word-break: break-all;
}

.form-field {
    margin-bottom: 1.25rem;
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
    .topic-info-grid {
        grid-template-columns: 1fr;
    }

    .approval-status-grid {
        grid-template-columns: 1fr;
    }

    .notification-content {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
    }

    .notify-btn {
        width: 100%;
    }

    .form-actions {
        flex-direction: column-reverse;
        gap: 0.5rem;
    }

    .form-actions .button-form,
    .form-actions .cancel-form {
        width: 100%;
        justify-content: center;
    }
}

.image-controls {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background-color: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
}

.zoom-button {
    background-color: var(--primary-color) !important;
    border-color: var(--primary-color) !important;
    color: white !important;
}

.zoom-button:hover {
    background-color: var(--primary-color-dark) !important;
    border-color: var(--primary-color-dark) !important;
}

.zoom-level {
    font-weight: 600;
    color: #374151;
    min-width: 80px;
    text-align: center;
}

.image-container {
    flex: 1;
    overflow: auto;
    padding: 1rem;
    background-color: #ffffff;
    display: flex;
    justify-content: center;
    align-items: center;
}
</style>
