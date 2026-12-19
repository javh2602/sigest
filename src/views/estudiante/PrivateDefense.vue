<template>
    <div class="topic-view">
        <PageHeader title="DEFENSA PRIVADA" :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="topic-content">
                    <template v-if="isLoadingPrivateDefense || isInitializing">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            {{
                                isInitializing
                                    ? 'Inicializando defensa privada...'
                                    : 'Cargando...'
                            }}
                        </div>
                    </template>
                    <template v-else-if="!privateDefenseData">
                        <div class="no-topic-section">
                            <h3>Error al cargar defensa privada</h3>
                            <p>
                                No se pudo cargar o crear tu registro de defensa
                                privada. Por favor, contacta al administrador.
                            </p>
                        </div>
                    </template>
                    <template v-else>
                        <div class="topic-layout">
                            <h3 class="topic-title">
                                {{ privateDefenseData.topicTitle }}
                            </h3>

                            <div class="profile-info-grid">
                                <div class="profile-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ privateDefenseData.fullName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Carrera:</strong>
                                    {{ privateDefenseData.career }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ privateDefenseData.modalidad }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tutor:</strong>
                                    {{
                                        privateDefenseData.tutor ||
                                        'No asignado'
                                    }}
                                </div>
                                <div
                                    v-if="privateDefenseData.tribunal1"
                                    class="profile-info-item">
                                    <strong>Tribunal 1:</strong>
                                    {{ privateDefenseData.tribunal1 }}
                                </div>
                                <div
                                    v-if="privateDefenseData.tribunal2"
                                    class="profile-info-item">
                                    <strong>Tribunal 2:</strong>
                                    {{ privateDefenseData.tribunal2 }}
                                </div>
                            </div>

                            <div class="approval-status-section">
                                <h4>Estado de Defensa</h4>
                                <div class="approval-status-grid">
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Estado:</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getDefenseStatusClass(
                                                    privateDefenseData.status,
                                                )
                                            ">
                                            {{
                                                getDefenseStatusText(
                                                    privateDefenseData.status,
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div class="schedule-section">
                                <h4>Agendado de Defensa Privada</h4>
                                <div class="schedule-info">
                                    <p>
                                        <strong>Fecha programada:</strong>
                                        {{ formattedPrivateDefenseDate }}
                                    </p>
                                </div>
                            </div>

                            <p
                                v-if="
                                    !hasAllInitialDocuments && !hasActaDefensa
                                "
                                class="info-message">
                                <i class="pi pi-info-circle"></i>
                                Debes subir 4 documentos: Carta de Aprobación
                                del Tutor, Carta de Aprobación del Tribunal 1,
                                Carta de Aprobación del Tribunal 2 y Borrador.
                            </p>

                            <div
                                v-if="!hasActaDefensa"
                                class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        v-if="
                                            privateDefenseData.cartaAprobacionTutorUrl
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument('cartaAprobacionTutor')
                                        "
                                        v-tooltip="
                                            'Ver carta de aprobación del tutor'
                                        "
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta Ap. Borrador Tutor</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Carta Ap. Borrador Tutor"
                                            class="p-button button-form"
                                            @click="
                                                showCartaTutorModal = true
                                            " />
                                    </div>

                                    <div
                                        v-if="
                                            privateDefenseData.cartaAprobacionTribunal1Url
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument(
                                                'cartaAprobacionTribunal1',
                                            )
                                        "
                                        v-tooltip="
                                            'Ver carta de aprobación del tribunal 1'
                                        "
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta Ap. Borrador T1</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Carta Ap. Borrador T1"
                                            class="p-button button-form"
                                            @click="
                                                showCartaTribunal1Modal = true
                                            " />
                                    </div>

                                    <div
                                        v-if="
                                            privateDefenseData.cartaAprobacionTribunal2Url
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument(
                                                'cartaAprobacionTribunal2',
                                            )
                                        "
                                        v-tooltip="
                                            'Ver carta de aprobación del tribunal 2'
                                        "
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta Ap. Borrador T2</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Carta Ap. Borrador T2"
                                            class="p-button button-form"
                                            @click="
                                                showCartaTribunal2Modal = true
                                            " />
                                    </div>

                                    <div
                                        v-if="privateDefenseData.borradorUrl"
                                        class="document-item"
                                        @click="viewDocument('borrador')"
                                        v-tooltip="'Ver borrador'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Borrador</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Documento"
                                            class="p-button button-form"
                                            @click="showBorradorModal = true" />
                                    </div>
                                </div>
                            </div>



                            <div
                                v-if="hasAllInitialDocuments && !hasActaDefensa"
                                class="notification-section">
                                <h4>Notificar a Secretaria</h4>
                                <p class="section-description">
                                    Has completado todos los documentos
                                    requeridos. Notifica a la secretaria para
                                    que suba el acta de defensa privada y fecha
                                    de defensa privada.
                                </p>
                                <div class="notification-content">
                                    <div class="secretaria-info">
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
                                        @click="sendNotificationEmail" />
                                </div>
                            </div>

                            <div v-if="hasActaDefensa">
                                <div class="documents-section">
                                    <h4>Documentos</h4>
                                    <div class="documents-grid">
                                        <div
                                            v-if="
                                                privateDefenseData.cartaAprobacionTutorUrl
                                            "
                                            class="document-item"
                                            @click="
                                                viewDocument(
                                                    'cartaAprobacionTutor',
                                                )
                                            "
                                            v-tooltip="
                                                'Ver carta de aprobación de tutor'
                                            "
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Carta Ap. Borrador
                                                    Tutor</span
                                                >
                                            </div>
                                        </div>

                                        <div
                                            v-if="
                                                privateDefenseData.cartaAprobacionTribunal1Url
                                            "
                                            class="document-item"
                                            @click="
                                                viewDocument(
                                                    'cartaAprobacionTribunal1',
                                                )
                                            "
                                            v-tooltip="
                                                'Ver carta de aprobación del tribunal 1'
                                            "
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Carta Ap. Borrador T1</span
                                                >
                                            </div>
                                        </div>

                                        <div
                                            v-if="
                                                privateDefenseData.cartaAprobacionTribunal2Url
                                            "
                                            class="document-item"
                                            @click="
                                                viewDocument(
                                                    'cartaAprobacionTribunal2',
                                                )
                                            "
                                            v-tooltip="
                                                'Ver carta de aprobación del tribunal 2'
                                            "
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Carta Ap. Borrador T2</span
                                                >
                                            </div>
                                        </div>

                                        <div
                                            v-if="
                                                privateDefenseData.borradorUrl
                                            "
                                            class="document-item"
                                            @click="viewDocument('borrador')"
                                            v-tooltip="'Ver borrador'"
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Borrador</span
                                                >
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="documents-section">
                                    <h4>Acta de Defensa Privada</h4>
                                    <div class="documents-grid">
                                        <div
                                            v-if="
                                                privateDefenseData.actaDefensaPrivadaUrl
                                            "
                                            class="document-item"
                                            @click="viewDocument('actaDefensa')"
                                            v-tooltip="
                                                'Ver acta de defensa privada'
                                            "
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Acta de Defensa
                                                    Privada</span
                                                >
                                            </div>
                                        </div>

                                        <div
                                            v-if="
                                                privateDefenseData.borradorFinalUrl
                                            "
                                            class="document-item"
                                            @click="
                                                viewDocument('borradorFinal')
                                            "
                                            v-tooltip="'Ver borrador final'"
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Borrador Final</span
                                                >
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div v-if="hasActaDefensa" class="approved-message">
                                <div class="success-icon">
                                    <i class="pi pi-check-circle"></i>
                                </div>
                                <p>
                                    <strong
                                        >Proceso de Defensa Privada
                                        Completado</strong
                                    ><br />
                                    Has completado exitosamente todos los pasos
                                    de la defensa privada.
                                </p>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </Card>

        <Dialog
            v-model:visible="showUploadModal"
            modal
            header="Subir Documento de Defensa Privada"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="closeUploadModal">
            <form class="dialog-content" @submit.prevent="handleUploadDraft">
                <div class="form-field">
                    <FormInput
                        v-model="draftTitle"
                        label="Título del Borrador"
                        placeholder="Ej: Borrador de Defensa v1"
                        required />
                </div>
                <div class="form-field">
                    <FormTextarea
                        v-model="draftDescription"
                        label="Descripción"
                        placeholder="Descripción del borrador"
                        required />
                </div>
                <div class="form-field">
                    <FormFileInput
                        id="defense-file-input"
                        label="Archivo PDF"
                        accept="application/pdf"
                        required
                        @update:file="handleFileChange" />
                </div>
                <FormActions
                    submit-label="Subir Documento"
                    cancel-label="Cancelar"
                    @cancel="closeUploadModal"
                    :loading="isUploading" />
            </form>
        </Dialog>

        <Dialog
            v-model:visible="pdfModal.visible"
            header="Visualizar PDF"
            :modal="true"
            :closable="true"
            :style="{ width: '90vw', height: '90vh' }"
            :contentStyle="{ height: '85vh', padding: '0', overflow: 'hidden' }"
            :headerStyle="{ position: 'relative', zIndex: '1001' }"
            maximizable
            @hide="closePdfModal">
            <PdfViewer
                v-if="pdfModal.url"
                :pdfUrl="pdfModal.url"
                :draftId="pdfModal.draftId"
                :readonly="pdfModal.readonly" />
        </Dialog>

        <Dialog
            v-model:visible="showCartaTutorModal"
            modal
            header="Subir Carta de Aprobación del Tutor"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showCartaTutorModal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la carta de aprobación firmada por tu tutor en formato
                    PDF.
                </p>
                <div class="form-field">
                    <label for="cartaTutorFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="cartaTutorFile"
                            type="file"
                            accept="application/pdf"
                            @change="onCartaTutorFileSelected"
                            ref="cartaTutorFileInput" />
                        <span
                            v-if="selectedCartaTutorFile"
                            class="file-name-display"
                            >{{ selectedCartaTutorFile.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showCartaTutorModal = false"
                        :disabled="isUploadingCartaTutor" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadCartaTutor"
                        :disabled="
                            !selectedCartaTutorFile || isUploadingCartaTutor
                        "
                        :loading="isUploadingCartaTutor" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showCartaTribunal1Modal"
            modal
            header="Subir Carta de Aprobación del Tribunal 1"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showCartaTribunal1Modal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la carta de aprobación firmada por el Tribunal 1 en
                    formato PDF.
                </p>
                <div class="form-field">
                    <label for="cartaTribunal1File">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="cartaTribunal1File"
                            type="file"
                            accept="application/pdf"
                            @change="onCartaTribunal1FileSelected"
                            ref="cartaTribunal1FileInput" />
                        <span
                            v-if="selectedCartaTribunal1File"
                            class="file-name-display"
                            >{{ selectedCartaTribunal1File.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showCartaTribunal1Modal = false"
                        :disabled="isUploadingCartaTribunal1" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadCartaTribunal1"
                        :disabled="
                            !selectedCartaTribunal1File ||
                            isUploadingCartaTribunal1
                        "
                        :loading="isUploadingCartaTribunal1" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showCartaTribunal2Modal"
            modal
            header="Subir Carta de Aprobación del Tribunal 2"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showCartaTribunal2Modal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la carta de aprobación firmada por el Tribunal 2 en
                    formato PDF.
                </p>
                <div class="form-field">
                    <label for="cartaTribunal2File">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="cartaTribunal2File"
                            type="file"
                            accept="application/pdf"
                            @change="onCartaTribunal2FileSelected"
                            ref="cartaTribunal2FileInput" />
                        <span
                            v-if="selectedCartaTribunal2File"
                            class="file-name-display"
                            >{{ selectedCartaTribunal2File.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showCartaTribunal2Modal = false"
                        :disabled="isUploadingCartaTribunal2" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadCartaTribunal2"
                        :disabled="
                            !selectedCartaTribunal2File ||
                            isUploadingCartaTribunal2
                        "
                        :loading="isUploadingCartaTribunal2" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showBorradorModal"
            modal
            header="Subir Documento"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showBorradorModal = false)">
            <div class="carta-upload-form">
                <p class="form-description">Sube tu borrador en formato PDF.</p>
                <div class="form-field">
                    <label for="borradorFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="borradorFile"
                            type="file"
                            accept="application/pdf"
                            @change="onBorradorFileSelected"
                            ref="borradorFileInput" />
                        <span
                            v-if="selectedBorradorFile"
                            class="file-name-display"
                            >{{ selectedBorradorFile.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showBorradorModal = false"
                        :disabled="isUploadingBorrador" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadBorrador"
                        :disabled="!selectedBorradorFile || isUploadingBorrador"
                        :loading="isUploadingBorrador" />
                </div>
            </div>
        </Dialog>



        <Dialog
            v-model:visible="showBorradorFinalModal"
            modal
            header="Subir Documento Final con Correcciones"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showBorradorFinalModal = false)">
            <div class="carta-upload-form">
                <p class="form-description warning-text">
                    <i class="pi pi-exclamation-triangle"></i>
                    <strong>Importante:</strong> Este borrador solo se puede
                    subir UNA vez. Asegúrate de que incluya todas las
                    correcciones antes de subirlo.
                </p>
                <div class="form-field">
                    <label for="borradorFinalFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="borradorFinalFile"
                            type="file"
                            accept="application/pdf"
                            @change="onBorradorFinalFileSelected"
                            ref="borradorFinalFileInput" />
                        <span
                            v-if="selectedBorradorFinalFile"
                            class="file-name-display"
                            >{{ selectedBorradorFinalFile.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showBorradorFinalModal = false"
                        :disabled="isUploadingBorradorFinal" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadBorradorFinal"
                        :disabled="
                            !selectedBorradorFinalFile ||
                            isUploadingBorradorFinal
                        "
                        :loading="isUploadingBorradorFinal" />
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
            <SimplePdfViewer
                v-if="simplePdfModal.url"
                :pdfUrl="simplePdfModal.url" />
        </Dialog>
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import Card from 'primevue/card';
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import Tooltip from 'primevue/tooltip';
import PageHeader from '@/components/ui/PageHeader.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import FormInput from '@/components/forms/FormInput.vue';
import FormTextarea from '@/components/forms/FormTextarea.vue';
import FormFileInput from '@/components/forms/FormFileInput.vue';
import FormActions from '@/components/forms/FormActions.vue';
import { useStudentPrivateDefense } from '@/composables/usePrivateDefense';
import { useFirebaseStorage } from '@/composables/useFirebaseStorage';
import { useNotifications } from '@/composables/useNotifications';
import { getUsersByRole } from '@/services/userService';
import {
    doc,
    updateDoc,
    collection,
    query,
    where,
    getDocs,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import { useQueryClient, useQuery } from '@tanstack/vue-query';

const { showSuccess, showError } = useNotifications();
const { uploadFile, getPublicUrl } = useFirebaseStorage();
const queryClient = useQueryClient();

const studentId = sessionStorage.getItem('userId');
const breadcrumbItems = [{ label: 'Defensa Privada' }];

const {
    privateDefense: privateDefenseData,
    drafts,
    isLoadingPrivateDefense,
    isLoadingDrafts,
    uploadDraft,
    isUploading,
    createDefense,
    refetchPrivateDefense,
} = useStudentPrivateDefense(studentId);

const { data: topicDefenseDates, refetch: refetchTopicDefenseDates } = useQuery(
    {
        queryKey: ['studentTopicDefenseDatesPrivate', studentId],
        queryFn: async () => {
            if (!studentId) return null;
            const topicsRef = collection(db, 'topics');
            const q = query(topicsRef, where('studentId', '==', studentId));
            const querySnapshot = await getDocs(q);
            if (querySnapshot.empty) return null;

            const activeTopicDoc = querySnapshot.docs.find(
                (topicDoc) => topicDoc.data().status === 'active',
            );
            const selectedTopicDoc = activeTopicDoc || querySnapshot.docs[0];
            const data = selectedTopicDoc.data();

            return {
                privateDefenseDate: data.privateDefenseDate || null,
                publicDefenseDate: data.publicDefenseDate || null,
            };
        },
        enabled: computed(() => !!studentId),
        staleTime: 0,
        refetchOnMount: 'always',
        refetchOnWindowFocus: true,
    },
);

const showUploadModal = ref(false);
const pdfModal = ref({ visible: false, url: '', draftId: '', readonly: false });

const showCartaTutorModal = ref(false);
const showCartaTribunal1Modal = ref(false);
const showCartaTribunal2Modal = ref(false);
const showBorradorModal = ref(false);
const showBorradorFinalModal = ref(false);

const selectedCartaTutorFile = ref(null);
const selectedCartaTribunal1File = ref(null);
const selectedCartaTribunal2File = ref(null);
const selectedBorradorFile = ref(null);
const selectedBorradorFinalFile = ref(null);

const cartaTutorFileInput = ref(null);
const cartaTribunal1FileInput = ref(null);
const cartaTribunal2FileInput = ref(null);
const borradorFileInput = ref(null);
const borradorFinalFileInput = ref(null);

const isUploadingCartaTutor = ref(false);
const isUploadingCartaTribunal1 = ref(false);
const isUploadingCartaTribunal2 = ref(false);
const isUploadingBorrador = ref(false);
const isUploadingBorradorFinal = ref(false);

const showSimplePdfModal = ref(false);
const simplePdfModal = ref({ visible: false, url: '' });

const draftTitle = ref('');
const draftDescription = ref('');
const selectedFile = ref(null);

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

const canUpload = computed(() => {
    return (
        draftTitle.value.trim() &&
        draftDescription.value.trim() &&
        selectedFile.value
    );
});

const hasAllInitialDocuments = computed(() => {
    return (
        privateDefenseData.value?.cartaAprobacionTutorUrl &&
        privateDefenseData.value?.cartaAprobacionTribunal1Url &&
        privateDefenseData.value?.cartaAprobacionTribunal2Url &&
        privateDefenseData.value?.borradorUrl
    );
});

const hasActaDefensa = computed(() => {
    return !!privateDefenseData.value?.actaDefensaPrivadaUrl;
});

const hasBorradorFinal = computed(() => {
    return !!privateDefenseData.value?.borradorFinalUrl;
});

const formattedPrivateDefenseDate = computed(() => {
    const value = topicDefenseDates.value?.privateDefenseDate;
    return value ? formatDate(value) : 'Sin fecha asignada';
});

const secretariaName = ref('');
const secretariaEmail = ref('');

const isInitializing = ref(false);

const initializePrivateDefense = async () => {
    if (isInitializing.value || privateDefenseData.value) {
        return;
    }

    isInitializing.value = true;

    try {
        console.log(
            '[PrivateDefense] Inicializando registro para estudiante:',
            studentId,
        );

        const tribunalsRef = collection(db, 'profileTribunals');
        const q = query(
            tribunalsRef,
            where('studentId', '==', studentId),
            where('status', '==', 'active'),
        );
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            console.warn(
                '[PrivateDefense] No se encontró registro de tribunal para el estudiante',
            );
            showError('No se encontró tu registro de tribunal');
            isInitializing.value = false;
            return;
        }

        const tribunalData = querySnapshot.docs[0].data();
        console.log(
            '[PrivateDefense] Datos del tribunal obtenidos:',
            tribunalData,
        );

        const privateDefenseData = {
            studentId: studentId,
            topicTitle: tribunalData.topicTitle || '',
            fullName: tribunalData.fullName || '',
            career: tribunalData.career || '',
            modalidad: tribunalData.modalidad || '',
            tutor: tribunalData.tutor || '',
            tutorId: tribunalData.tutorId || '',
            tribunal1: tribunalData.tribunal1 || '',
            tribunal2: tribunalData.tribunal2 || '',
            status: 'pending',
            cartaAprobacionTutorUrl: null,
            cartaAprobacionTribunal1Url: null,
            cartaAprobacionTribunal2Url: null,
            borradorUrl: null,
            actaDefensaPrivadaUrl: null,
            borradorFinalUrl: null,
            borradorFinalUploadedAt: null,
        };

        console.log(
            '[PrivateDefense] Creando registro de defensa privada:',
            privateDefenseData,
        );
        await createDefense(privateDefenseData);

        await refetchPrivateDefense();

        showSuccess('Registro de defensa privada creado exitosamente');
        console.log('[PrivateDefense] Registro creado exitosamente');
    } catch (error) {
        console.error(
            '[PrivateDefense] Error inicializando defensa privada:',
            error,
        );
        showError('Error al inicializar la defensa privada: ' + error.message);
    } finally {
        isInitializing.value = false;
    }
};

watch(
    [isLoadingPrivateDefense, privateDefenseData],
    async ([loading, data]) => {
        if (!loading && !data && !isInitializing.value) {
            console.log(
                '[PrivateDefense] No existe registro, inicializando...',
            );
            initializePrivateDefense();
        } else if (!loading && data && (!data.tribunal1 || !data.tribunal2)) {
            console.log('[PrivateDefense] Actualizando tribunales...');
            try {
                const tribunalsRef = collection(db, 'profileTribunals');
                const q = query(
                    tribunalsRef,
                    where('studentId', '==', studentId),
                    where('status', '==', 'active'),
                );
                const querySnapshot = await getDocs(q);

                if (!querySnapshot.empty) {
                    const tribunalData = querySnapshot.docs[0].data();
                    const defenseRef = doc(db, 'privateDefenses', data.id);
                    await updateDoc(defenseRef, {
                        tribunal1: tribunalData.tribunal1 || '',
                        tribunal2: tribunalData.tribunal2 || '',
                    });
                    await refetchPrivateDefense();
                    console.log('[PrivateDefense] Tribunales actualizados');
                }
            } catch (error) {
                console.error(
                    '[PrivateDefense] Error actualizando tribunales:',
                    error,
                );
            }
        }
    },
    { immediate: true },
);

watch(privateDefenseData, (val) => {
    if (val?.studentId) {
        refetchTopicDefenseDates();
    }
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

const getDefenseStatusClass = (status) => {
    switch (status) {
        case 'defended':
            return 'approved';
        case 'pending':
        default:
            return 'pending';
    }
};

const getDefenseStatusText = (status) => {
    switch (status) {
        case 'defended':
            return 'Defendido';
        case 'pending':
        default:
            return 'Pendiente';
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

function onCartaTutorFileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedCartaTutorFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedCartaTutorFile.value = null;
        event.target.value = '';
    }
}

function onCartaTribunal1FileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedCartaTribunal1File.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedCartaTribunal1File.value = null;
        event.target.value = '';
    }
}

function onCartaTribunal2FileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedCartaTribunal2File.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedCartaTribunal2File.value = null;
        event.target.value = '';
    }
}

function onBorradorFileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedBorradorFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedBorradorFile.value = null;
        event.target.value = '';
    }
}

async function handleUploadCartaTutor() {
    if (!selectedCartaTutorFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingCartaTutor.value = true;

    try {
        const fileName = `${Date.now()}_carta_tutor_${
            selectedCartaTutorFile.value.name
        }`;
        const filePath = `private-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedCartaTutorFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'privateDefenses',
            privateDefenseData.value.id,
        );
        await updateDoc(defenseRef, {
            cartaAprobacionTutorUrl: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentPrivateDefense',
            studentId,
        ]);

        showSuccess('Carta de aprobación del tutor subida exitosamente');
        showCartaTutorModal.value = false;
        selectedCartaTutorFile.value = null;
        if (cartaTutorFileInput.value) {
            cartaTutorFileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir carta de tutor:', error);
        showError('Error al subir la carta de aprobación del tutor');
    } finally {
        isUploadingCartaTutor.value = false;
    }
}

async function handleUploadCartaTribunal1() {
    if (!selectedCartaTribunal1File.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingCartaTribunal1.value = true;

    try {
        const fileName = `${Date.now()}_carta_tribunal1_${
            selectedCartaTribunal1File.value.name
        }`;
        const filePath = `private-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedCartaTribunal1File.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'privateDefenses',
            privateDefenseData.value.id,
        );
        await updateDoc(defenseRef, {
            cartaAprobacionTribunal1Url: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentPrivateDefense',
            studentId,
        ]);

        showSuccess('Carta de aprobación del Tribunal 1 subida exitosamente');
        showCartaTribunal1Modal.value = false;
        selectedCartaTribunal1File.value = null;
        if (cartaTribunal1FileInput.value) {
            cartaTribunal1FileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir carta del tribunal 1:', error);
        showError('Error al subir la carta de aprobación del Tribunal 1');
    } finally {
        isUploadingCartaTribunal1.value = false;
    }
}

async function handleUploadCartaTribunal2() {
    if (!selectedCartaTribunal2File.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingCartaTribunal2.value = true;

    try {
        const fileName = `${Date.now()}_carta_tribunal2_${
            selectedCartaTribunal2File.value.name
        }`;
        const filePath = `private-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedCartaTribunal2File.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'privateDefenses',
            privateDefenseData.value.id,
        );
        await updateDoc(defenseRef, {
            cartaAprobacionTribunal2Url: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentPrivateDefense',
            studentId,
        ]);

        showSuccess('Carta de aprobación del Tribunal 2 subida exitosamente');
        showCartaTribunal2Modal.value = false;
        selectedCartaTribunal2File.value = null;
        if (cartaTribunal2FileInput.value) {
            cartaTribunal2FileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir carta del tribunal 2:', error);
        showError('Error al subir la carta de aprobación del Tribunal 2');
    } finally {
        isUploadingCartaTribunal2.value = false;
    }
}

async function handleUploadBorrador() {
    if (!selectedBorradorFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingBorrador.value = true;

    try {
        const fileName = `${Date.now()}_borrador_${
            selectedBorradorFile.value.name
        }`;
        const filePath = `private-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedBorradorFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'privateDefenses',
            privateDefenseData.value.id,
        );
        await updateDoc(defenseRef, {
            borradorUrl: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentPrivateDefense',
            studentId,
        ]);

        showSuccess('Borrador subido exitosamente');
        showBorradorModal.value = false;
        selectedBorradorFile.value = null;
        if (borradorFileInput.value) {
            borradorFileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir borrador:', error);
        showError('Error al subir el borrador');
    } finally {
        isUploadingBorrador.value = false;
    }
}


function onBorradorFinalFileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedBorradorFinalFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedBorradorFinalFile.value = null;
        event.target.value = '';
    }
}

async function handleUploadBorradorFinal() {
    if (!selectedBorradorFinalFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    if (hasBorradorFinal.value) {
        showError(
            'Ya has subido tu borrador final. No se permiten más subidas.',
        );
        return;
    }

    isUploadingBorradorFinal.value = true;

    try {
        const fileName = `${Date.now()}_borrador_final_${
            selectedBorradorFinalFile.value.name
        }`;
        const filePath = `private-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedBorradorFinalFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'privateDefenses',
            privateDefenseData.value.id,
        );
        await updateDoc(defenseRef, {
            borradorFinalUrl: fileUrl,
            borradorFinalUploadedAt: new Date(),
        });

        await queryClient.invalidateQueries([
            'studentPrivateDefense',
            studentId,
        ]);

        showSuccess(
            'Borrador final subido exitosamente. ¡Has completado todo el proceso de Defensa Privada!',
        );
        showBorradorFinalModal.value = false;
        selectedBorradorFinalFile.value = null;
        if (borradorFinalFileInput.value) {
            borradorFinalFileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir borrador final:', error);
        showError('Error al subir el borrador final');
    } finally {
        isUploadingBorradorFinal.value = false;
    }
}

function viewDocument(type) {
    let url = '';
    switch (type) {
        case 'cartaAprobacionTutor':
            url = privateDefenseData.value.cartaAprobacionTutorUrl;
            break;
        case 'cartaAprobacionTribunal1':
            url = privateDefenseData.value.cartaAprobacionTribunal1Url;
            break;
        case 'cartaAprobacionTribunal2':
            url = privateDefenseData.value.cartaAprobacionTribunal2Url;
            break;
        case 'borrador':
            url = privateDefenseData.value.borradorUrl;
            break;
        case 'actaDefensa':
            url = privateDefenseData.value.actaDefensaPrivadaUrl;
            break;
        case 'borradorFinal':
            url = privateDefenseData.value.borradorFinalUrl;
            break;
    }

    if (!url) {
        showError('No hay documento disponible');
        return;
    }

    simplePdfModal.value = {
        visible: true,
        url,
    };
    showSimplePdfModal.value = true;
}

function viewBorradorVersion(draft) {
    if (!draft.fileUrl) {
        showError('No hay archivo disponible');
        return;
    }

    simplePdfModal.value = {
        visible: true,
        url: draft.fileUrl,
    };
    showSimplePdfModal.value = true;
}

function formatDraftDate(timestamp) {
    if (!timestamp) return '';
    const date = timestamp.seconds
        ? new Date(timestamp.seconds * 1000)
        : new Date(timestamp);
    return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function closeSimplePdfModal() {
    simplePdfModal.value = {
        visible: false,
        url: '',
    };
    showSimplePdfModal.value = false;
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
    if (!canUpload.value || !privateDefenseData.value) return;

    try {
        const filePath = `private-defense-drafts/${
            privateDefenseData.value.id
        }/${Date.now()}_${selectedFile.value.name}`;
        const uploadResult = await uploadFile(filePath, selectedFile.value);
        const fileUrl = await getPublicUrl(uploadResult.path);

        await uploadDraft({
            privateDefenseId: privateDefenseData.value.id,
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
    }
};

const closeUploadModal = () => {
    showUploadModal.value = false;
    draftTitle.value = '';
    draftDescription.value = '';
    selectedFile.value = null;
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

const formatDate = (date) => {
    if (!date) return 'Fecha no disponible';

    try {
        let dateObj;
        if (date.seconds) {
            dateObj = new Date(date.seconds * 1000);
        }
        else if (date instanceof Date) {
            dateObj = date;
        }
        else {
            dateObj = new Date(date);
        }

        return dateObj.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    } catch (error) {
        console.error('Error formateando fecha:', error);
        return 'Fecha no disponible';
    }
};
</script>

<style scoped>
.topic-view {
    width: 100%;
}

.loading-content {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 3rem;
    font-size: 1.2rem;
    color: #6b7280;
    gap: 1rem;
}

.no-topic-section {
    text-align: center;
    padding: 3rem 1rem;
}

.no-topic-section h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.no-topic-section p {
    color: #6b7280;
    font-size: 1.1rem;
}

.topic-content {
    padding: 0.5rem;
}

.topic-layout {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.topic-title {
    color: var(--primary-color);
    font-size: 1.8rem;
    margin-bottom: 1rem;
    font-weight: 700;
    text-align: center;
}

.topic-info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
    padding: 1.5rem;
    background-color: #f9fafb;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
}

.topic-info-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.topic-info-item strong {
    color: #6b7280;
    font-size: 0.875rem;
    font-weight: 600;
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

.schedule-section {
    margin-bottom: 2rem;
}

.schedule-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.schedule-info {
    padding: 1rem;
    border-radius: 10px;
    background-color: #f9fafb;
    border: 1px solid #e5e7eb;
}

.schedule-info p {
    margin: 0;
    color: #374151;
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
    text-align: center;
    padding: 2rem;
    color: #6b7280;
    font-size: 1rem;
    background-color: #f9fafb;
    border-radius: 8px;
    border: 2px dashed #d1d5db;
}

.no-drafts-message p {
    margin: 0;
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
    margin-bottom: 1.25rem;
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

.final-phase-section {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    margin-top: 2rem;
}

.acta-section {
    background-color: #f0fdf4;
    padding: 1.5rem;
    border-radius: 12px;
    border: 2px solid #bbf7d0;
}

.acta-section h4 {
    color: #166534;
    margin-bottom: 1rem;
}

@media (max-width: 768px) {
    .topic-info-grid {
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

    .documents-grid {
        grid-template-columns: 1fr;
    }
}
</style>
