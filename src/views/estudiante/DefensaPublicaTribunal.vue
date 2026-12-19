<template>
    <div class="topic-view">
        <PageHeader
            title="DEF. PÚBLICA - TRIBUNAL"
            :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="topic-content">
                    <template v-if="isLoadingPublicDefense || isInitializing">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            {{
                                isInitializing
                                    ? 'Inicializando...'
                                    : 'Cargando...'
                            }}
                        </div>
                    </template>
                    <template v-else-if="!publicDefenseData">
                        <div class="no-topic-section">
                            <h3>No tienes tribunal asignado</h3>
                            <p>
                                Aún no se te ha asignado un tribunal para la
                                revisión de tu documento final.
                            </p>
                        </div>
                    </template>
                    <template v-else>
                        <div class="topic-layout">
                            <h3 class="topic-title">
                                {{ publicDefenseData.topicTitle }}
                            </h3>
                            <div class="topic-info-grid">
                                <div class="topic-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ publicDefenseData.fullName }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Carrera:</strong>
                                    {{ publicDefenseData.career }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ publicDefenseData.modalidad }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Tribunal 1:</strong>
                                    {{
                                        publicDefenseData.tribunal1 ||
                                        'No asignado'
                                    }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Tribunal 2:</strong>
                                    {{
                                        publicDefenseData.tribunal2 ||
                                        'No asignado'
                                    }}
                                </div>
                                <div
                                    class="topic-info-item"
                                    v-if="publicDefenseData.assignmentDate">
                                    <strong>Fecha de Asignación:</strong>
                                    {{
                                        formatDate(
                                            publicDefenseData.assignmentDate,
                                        )
                                    }}
                                </div>
                                <div
                                    class="topic-info-item"
                                    v-if="publicDefenseData.expirationDate">
                                    <strong>Fecha de Vencimiento:</strong>
                                    {{
                                        formatDate(
                                            publicDefenseData.expirationDate,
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
                                                    publicDefenseData.defensaTribunal1Approved ||
                                                        'pending',
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    publicDefenseData.defensaTribunal1Approved ||
                                                        'pending',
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
                                                    publicDefenseData.defensaTribunal2Approved ||
                                                        'pending',
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    publicDefenseData.defensaTribunal2Approved ||
                                                        'pending',
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div class="schedule-section">
                                <h4>Agendado de Defensa Pública</h4>
                                <div class="schedule-info">
                                    <p>
                                        <strong>Fecha programada:</strong>
                                        {{ formattedPublicDefenseDate }}
                                    </p>
                                </div>
                            </div>

                            <div
                                v-if="defensaGeneralStatus === 'approved'"
                                class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        v-if="
                                            publicDefenseData.defensaAprobadoUrl
                                        "
                                        class="document-item"
                                        @click="viewDocument('defensaAprobado')"
                                        v-tooltip="'Ver documento aprobado'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Documento Aprobado</span
                                            >
                                        </div>
                                    </div>

                                    <div
                                        v-if="
                                            publicDefenseData.apDocFinalTribunalUrl
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument('apDocFinalTribunal')
                                        "
                                        v-tooltip="'Ver Ap. Doc. Final'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Ap. Doc. Final</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Ap. Doc. Final"
                                            class="p-button button-form"
                                            @click="
                                                showApDocFinalModal = true
                                            " />
                                    </div>
                                </div>
                            </div>

                            <div class="drafts-section">
                                <div
                                    v-if="defensaGeneralStatus === 'approved'"
                                    class="approved-message">
                                    <div class="success-icon">
                                        <i class="pi pi-check-circle"></i>
                                    </div>
                                    <p>
                                        <strong
                                            >Documento Final aprobado por ambos
                                            tribunales</strong
                                        ><br />
                                        Tu documento ha sido aprobado
                                        completamente. Ya no es necesario subir
                                        más versiones.
                                    </p>
                                </div>

                                <div
                                    v-if="
                                        publicDefenseData.apDocFinalTribunalUrl &&
                                        defensaGeneralStatus === 'approved' &&
                                        !publicDefenseData.publicDefenseDate
                                    "
                                    class="notification-section">
                                    <h4>Notificar a Secretaria</h4>
                                    <p class="section-description">
                                        Ha completado todos los documentos
                                        requeridos. Notifica a secretaria para
                                        programar fecha de defensa pública.
                                    </p>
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
                                        defensaGeneralStatus !== 'approved' &&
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
                                        Ya puedes subir tu documento final para
                                        revisión por los tribunales.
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
                            </div>

                            <div
                                v-if="
                                    ultimaVersionHabilitada && !hasUltimaVersion
                                "
                                class="documents-section">
                                <h4>Última Versión</h4>
                                <p class="info-message">
                                    <i class="pi pi-info-circle"></i>
                                    Los tribunales han habilitado la subida de
                                    la última versión de tu documento final.
                                    Este documento no será revisado en la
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
                                        @click="viewDocument('ultimaVersion')"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Última Versión del Documento
                                                Final</span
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
                                    v-if="
                                        (!drafts || drafts.length === 0) &&
                                        defensaGeneralStatus !== 'approved'
                                    "
                                    class="no-drafts-message">
                                    <i class="pi pi-info-circle"></i>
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
            header="Nuevo Documento"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="closeUploadModal">
            <form class="dialog-content" @submit.prevent="handleUploadDraft">
                <div class="form-field">
                    <FormInput
                        v-model="draftTitle"
                        label="Título Documento Final"
                        placeholder="Ej: Documento Final v1"
                        required />
                </div>
                <div class="form-field">
                    <FormTextarea
                        v-model="draftDescription"
                        label="Descripción Documento Final"
                        placeholder="Descripción Documento Final"
                        required />
                </div>
                <div class="form-field">
                    <FormFileInput
                        id="defensa-publica-file-input"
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
                :profileTribunalId="publicDefenseData?.id"
                :draftId="pdfModal.draftId"
                :readonly="pdfModal.readonly" />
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
            v-model:visible="showApDocFinalModal"
            modal
            header="Subir Ap. Doc. Final"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showApDocFinalModal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la aprobación del documento final en formato PDF.
                </p>
                <div class="form-field">
                    <label for="apDocFinalFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="apDocFinalFile"
                            type="file"
                            accept="application/pdf"
                            @change="onApDocFinalFileSelected"
                            ref="apDocFinalFileInput" />
                        <span v-if="selectedApDocFinalFile" class="file-name">
                            {{ selectedApDocFinalFile.name }}
                        </span>
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showApDocFinalModal = false"
                        :disabled="isUploadingApDocFinal" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadApDocFinal"
                        :disabled="
                            !selectedApDocFinalFile || isUploadingApDocFinal
                        "
                        :loading="isUploadingApDocFinal" />
                </div>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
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
    addDoc,
    getDoc,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import { useQueryClient, useQuery } from '@tanstack/vue-query';
import { formatDate } from '@/utils/dateUtils';

const { showSuccess, showError } = useNotifications();
const { uploadFile, getPublicUrl } = useFirebaseStorage();
const queryClient = useQueryClient();

const studentId = sessionStorage.getItem('userId');
const breadcrumbItems = [{ label: 'Def. Pública-Tribunal' }];

const isInitializing = ref(false);

const {
    data: publicDefenseData,
    isLoading: isLoadingPublicDefense,
    refetch: refetchPublicDefense,
} = useQuery({
    queryKey: ['studentDefensaPublicaTribunal', studentId],
    queryFn: async () => {
        if (!studentId) return null;
        const defensesRef = collection(db, 'publicDefenses');
        const q = query(defensesRef, where('studentId', '==', studentId));
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) return null;
        const docSnap = querySnapshot.docs[0];
        return { id: docSnap.id, ...docSnap.data() };
    },
    enabled: computed(() => !!studentId),
    staleTime: 2 * 60 * 1000,
});

const { data: topicDefenseDates, refetch: refetchTopicDefenseDates } = useQuery(
    {
        queryKey: ['studentTopicDefenseDates', studentId],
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
                publicDefenseDate: data.publicDefenseDate || null,
                privateDefenseDate: data.privateDefenseDate || null,
            };
        },
        enabled: computed(() => !!studentId),
        staleTime: 0,
        refetchOnMount: 'always',
        refetchOnWindowFocus: true,
    },
);

const {
    data: drafts,
    isLoading: isLoadingDrafts,
    refetch: refetchDrafts,
} = useQuery({
    queryKey: ['studentDefensaPublicaTribunalDrafts', studentId],
    queryFn: async () => {
        if (!studentId || !publicDefenseData.value?.id) return [];
        const draftsRef = collection(db, 'publicDefenseTribunalSubmissions');
        const q = query(
            draftsRef,
            where('publicDefenseId', '==', publicDefenseData.value.id),
        );
        const querySnapshot = await getDocs(q);
        const items = querySnapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
        }));

        await Promise.all(
            items
                .filter(
                    (draft) =>
                        draft.tribunal1Reviewed === true &&
                        draft.tribunal2Reviewed === true &&
                        draft.corrected !== true,
                )
                .map((draft) =>
                    updateDoc(
                        doc(db, 'publicDefenseTribunalSubmissions', draft.id),
                        {
                            corrected: true,
                            reviewedByRole: 'Tribunales',
                            correctedAt: new Date(),
                            updatedAt: new Date(),
                        },
                    ),
                ),
        );

        return items;
    },
    enabled: computed(() => !!publicDefenseData.value?.id),
    staleTime: 2 * 60 * 1000,
});

const defensaGeneralStatus = computed(() => {
    return publicDefenseData.value?.defensaGeneralStatus || 'pending';
});

const showUploadModal = ref(false);
const pdfModal = ref({ visible: false, url: '', draftId: '', readonly: false });

const showApDocFinalModal = ref(false);
const selectedApDocFinalFile = ref(null);
const apDocFinalFileInput = ref(null);
const isUploadingApDocFinal = ref(false);
const isProcessing = ref(false);


const draftTitle = ref('');
const draftDescription = ref('');
const selectedFile = ref(null);
const isUploading = ref(false);

const showUltimaVersionModal = ref(false);
const ultimaVersionFile = ref(null);
const isUploadingUltimaVersion = ref(false);

const hasReachedDraftLimit = computed(() => {
    return (
        drafts.value &&
        drafts.value.length >= 2 &&
        drafts.value.every((d) => d.corrected === true) &&
        defensaGeneralStatus.value !== 'approved'
    );
});

const ultimaVersionHabilitada = computed(() => {
    return (
        publicDefenseData.value?.defensaTribunal1UltimaVersionEnabled ===
            true &&
        publicDefenseData.value?.defensaTribunal2UltimaVersionEnabled === true
    );
});

const hasUltimaVersion = computed(() => {
    return !!publicDefenseData.value?.defensaUltimaVersionUrl;
});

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

const formattedPublicDefenseDate = computed(() => {
    const value = topicDefenseDates.value?.publicDefenseDate;
    return value ? formatDate(value) : 'Sin fecha asignada';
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

const initializePublicDefense = async () => {
    if (isInitializing.value || publicDefenseData.value) return;
    isInitializing.value = true;
    try {
        const tribunalsRef = collection(db, 'profileTribunals');
        const q = query(
            tribunalsRef,
            where('studentId', '==', studentId),
            where('status', '==', 'active'),
        );
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
            showError('No se encontró tu registro de tribunal');
            return;
        }
        const tribunalData = querySnapshot.docs[0].data();

        let apDocFinalTutorUrl = '';
        try {
            const dpRef = collection(db, 'publicDefenseProfiles');
            const dpq = query(dpRef, where('studentId', '==', studentId));
            const dpSnap = await getDocs(dpq);
            if (!dpSnap.empty) {
                apDocFinalTutorUrl =
                    dpSnap.docs[0].data().apDocFinalTutorUrl || '';
            }
        } catch (e) {
            console.error('Error obteniendo defensa_publica_profiles:', e);
        }

        const { addDoc: addDocument } = await import('firebase/firestore');
        const { Timestamp } = await import('firebase/firestore');

        const newDefenseData = {
            studentId,
            topicTitle: tribunalData.topicTitle || '',
            fullName: tribunalData.fullName || '',
            career: tribunalData.career || '',
            modalidad: tribunalData.modalidad || '',
            tutor: tribunalData.tutor || '',
            tutorId: tribunalData.tutorId || '',
            tribunal1: tribunalData.tribunal1 || '',
            tribunal1Id: tribunalData.tribunal1Id || '',
            tribunal2: tribunalData.tribunal2 || '',
            tribunal2Id: tribunalData.tribunal2Id || '',
            status: 'pending',
            defensaTribunal1Approved: 'pending',
            defensaTribunal2Approved: 'pending',
            defensaGeneralStatus: 'pending',
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        if (apDocFinalTutorUrl) {
            newDefenseData.apDocFinalTutorUrl = apDocFinalTutorUrl;
        }

        await addDoc(collection(db, 'publicDefenses'), newDefenseData);

        await refetchPublicDefense();
        showSuccess('Registro de defensa pública creado exitosamente');
    } catch (error) {
        console.error('Error al inicializar defensa pública:', error);
        showError('Error al inicializar la defensa pública');
    } finally {
        isInitializing.value = false;
    }
};

watch(
    [isLoadingPublicDefense, publicDefenseData],
    async ([loading, data]) => {
        if (!loading && !data && !isInitializing.value) {
            await initializePublicDefense();
        }
    },
    { immediate: true },
);

watch(publicDefenseData, (val) => {
    if (val?.id) {
        refetchDrafts();
    }
});

watch(publicDefenseData, (val) => {
    if (val?.studentId) {
        refetchTopicDefenseDates();
    }
});

function isPdfFile(file) {
    if (!file) return false;
    const validTypes = ['application/pdf'];
    const fileExtension = file.name
        .toLowerCase()
        .slice(file.name.lastIndexOf('.'));
    return validTypes.includes(file.type) || fileExtension === '.pdf';
}

function onApDocFinalFileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedApDocFinalFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedApDocFinalFile.value = null;
        event.target.value = '';
    }
}

async function handleUploadApDocFinal() {
    if (!selectedApDocFinalFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingApDocFinal.value = true;

    try {
        const fileName = `${Date.now()}_ap_doc_final_tribunal_${selectedApDocFinalFile.value.name}`;
        const filePath = `defensa-publica-tribunal/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedApDocFinalFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'publicDefenses',
            publicDefenseData.value.id,
        );
        await updateDoc(defenseRef, {
            apDocFinalTribunalUrl: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentDefensaPublicaTribunal',
            studentId,
        ]);

        showSuccess('Ap. Doc. Final subido exitosamente');
        showApDocFinalModal.value = false;
        selectedApDocFinalFile.value = null;
        if (apDocFinalFileInput.value) {
            apDocFinalFileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir Ap. Doc. Final:', error);
        showError('Error al subir Ap. Doc. Final');
    } finally {
        isUploadingApDocFinal.value = false;
    }
}

function viewDocument(type) {
    let url = '';
    if (type === 'defensaAprobado') {
        url = publicDefenseData.value.defensaAprobadoUrl;
        if (!url) {
            showError('No hay documento aprobado disponible');
            return;
        }
    } else if (type === 'apDocFinalTribunal') {
        url = publicDefenseData.value.apDocFinalTribunalUrl;
        if (!url) {
            showError('No hay Ap. Doc. Final disponible');
            return;
        }
    } else if (type === 'ultimaVersion') {
        url = publicDefenseData.value.defensaUltimaVersionUrl;
        if (!url) {
            showError('No hay última versión disponible');
            return;
        }
    }
    pdfModal.value = { visible: true, url, draftId: '', readonly: true };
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
        !publicDefenseData.value ||
        isUploading.value ||
        isProcessing.value
    )
        return;

    isProcessing.value = true;
    isUploading.value = true;

    try {
        const filePath = `defensa-publica-tribunal-drafts/${publicDefenseData.value.id}/${Date.now()}_${selectedFile.value.name}`;
        const uploadResult = await uploadFile(filePath, selectedFile.value);
        const fileUrl = await getPublicUrl(uploadResult.path);

        await addDoc(collection(db, 'publicDefenseTribunalSubmissions'), {
            publicDefenseId: publicDefenseData.value.id,
            studentId,
            title: draftTitle.value.trim(),
            description: draftDescription.value.trim(),
            fileUrl,
            createdAt: new Date(),
            corrected: false,
        });

        await refetchDrafts();
        showSuccess('Documento subido correctamente');
        closeUploadModal();
    } catch (error) {
        console.error('Error al subir documento:', error);
        showError('Error al subir el documento');
    } finally {
        isProcessing.value = false;
        isUploading.value = false;
    }
};

const closeUploadModal = () => {
    showUploadModal.value = false;
    draftTitle.value = '';
    draftDescription.value = '';
    selectedFile.value = null;
};

const handleUltimaVersionFileChange = (file) => {
    ultimaVersionFile.value = file;
};

const closeUltimaVersionModal = () => {
    showUltimaVersionModal.value = false;
    ultimaVersionFile.value = null;
};

const handleUploadUltimaVersion = async () => {
    if (!ultimaVersionFile.value || !publicDefenseData.value) return;
    isUploadingUltimaVersion.value = true;
    try {
        const fileName = `${Date.now()}_ultima_version_defensa_${
            ultimaVersionFile.value.name
        }`;
        const filePath = `defensa-publica-tribunal/${publicDefenseData.value.id}/${fileName}`;
        const uploadResult = await uploadFile(
            filePath,
            ultimaVersionFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'publicDefenses',
            publicDefenseData.value.id,
        );
        await updateDoc(defenseRef, {
            defensaUltimaVersionUrl: fileUrl,
        });

        showUltimaVersionModal.value = false;
        showSuccess('Última versión subida exitosamente');
        await queryClient.invalidateQueries([
            'studentDefensaPublicaTribunal',
            studentId,
        ]);
    } catch (error) {
        console.error('Error al subir última versión:', error);
        showError('Error al subir la última versión');
    } finally {
        isUploadingUltimaVersion.value = false;
        ultimaVersionFile.value = null;
    }
};

function openPdfModal(url) {
    const draft = drafts.value?.find((d) => d.fileUrl === url);
    if (!draft) return;
    pdfModal.value = {
        visible: true,
        url,
        draftId: draft.id,
        readonly: draft.corrected === true,
    };
}

function closePdfModal() {
    pdfModal.value = { visible: false, url: '', draftId: '', readonly: false };
}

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
</script>

<style scoped>
.topic-view {
    padding: 24px;
}
.topic-content {
    padding: 2rem;
    text-align: center;
}
.loading-content {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 40px;
    color: #666;
}
.no-topic-section {
    text-align: center;
    padding: 40px;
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
</style>
