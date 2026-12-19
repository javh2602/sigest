<template>
    <div class="profile-view">
        <PageHeader
            title="DEF. PÚBLICA - TUTOR"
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
                    <template v-else-if="!defensaProfile">
                        <div class="no-profile-section">
                            <div class="empty-state">
                                <i class="pi pi-users empty-icon"></i>
                                <h3>Defensa Pública no disponible</h3>
                                <p>
                                    Tu registro de defensa pública se creará
                                    automáticamente cuando completes la etapa de
                                    Defensa Privada.
                                </p>
                            </div>
                        </div>
                    </template>
                    <template v-else>
                        <div class="profile-layout">
                            <h3 class="profile-title">
                                {{ defensaProfile.topicTitle }}
                            </h3>
                            <div class="profile-info-grid">
                                <div class="profile-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ defensaProfile.fullName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Carrera:</strong>
                                    {{ defensaProfile.career }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ defensaProfile.modalidad }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tutor:</strong>
                                    {{ defensaProfile.tutor || 'No asignado' }}
                                </div>
                                <div
                                    class="profile-info-item"
                                    v-if="defensaProfile.assignmentDate">
                                    <strong>Fecha de Asignación:</strong>
                                    {{
                                        formatDate(
                                            defensaProfile.assignmentDate,
                                        )
                                    }}
                                </div>
                                <div
                                    class="profile-info-item"
                                    v-if="defensaProfile.dueDate">
                                    <strong>Fecha de Vencimiento:</strong>
                                    {{ formatDate(defensaProfile.dueDate) }}
                                </div>
                            </div>

                            <div
                                v-if="defensaProfile.tutor"
                                class="approval-status-section">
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
                                                    defensaProfile.defensaTutorApproved,
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    defensaProfile.defensaTutorApproved,
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="showReunionNotification"
                                class="notification-section">
                                <h4>Notificar a Tutor</h4>
                                <div class="notification-content">
                                    <div class="advisor-info">
                                        <p>
                                            <strong>Tutor:</strong>
                                            {{
                                                defensaProfile.tutor ||
                                                'No asignado'
                                            }}
                                        </p>
                                        <p v-if="tutorEmail">
                                            <strong>Correo:</strong>
                                            {{ tutorEmail }}
                                        </p>
                                    </div>
                                    <Button
                                        v-if="tutorEmail"
                                        label="Enviar Notificación"
                                        icon="pi pi-envelope"
                                        class="primary-button notify-btn"
                                        @click="sendEmailToTutor" />
                                </div>
                            </div>

                            <div
                                v-if="ultimaVersionEnabled && !hasUltimaVersion"
                                class="documents-section">
                                <h4>Última Versión</h4>
                                <p class="info-message">
                                    <i class="pi pi-info-circle"></i>
                                    Tu tutor ha habilitado la subida de la
                                    última versión de tu documento final. Este
                                    documento no será revisado en la plataforma.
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
                                        v-tooltip="'Ver última versión'"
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

                            <div
                                v-if="
                                    defensaProfile.defensaTutorApproved ===
                                    'approved'
                                "
                                class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        v-if="defensaProfile.apDocFinalTutorUrl"
                                        class="document-item"
                                        @click="viewDocument('apDocFinal')"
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
                                <h4>Historial</h4>

                                <div
                                    v-if="
                                        defensaProfile.defensaTutorApproved ===
                                        'approved'
                                    "
                                    class="approved-message">
                                    <div class="success-icon">
                                        <i class="pi pi-check-circle"></i>
                                    </div>
                                    <p>
                                        <strong
                                            >Documento Final aprobado por el
                                            tutor</strong
                                        ><br />
                                        Tu documento ha sido aprobado. Ya no es
                                        necesario subir más versiones.
                                    </p>
                                </div>

                                <div
                                    v-if="
                                        defensaProfile.tutor &&
                                        defensaProfile.defensaTutorApproved !==
                                            'approved' &&
                                        !hasReachedDraftLimit
                                    "
                                    class="upload-section">
                                    <Button
                                        icon="pi pi-upload"
                                        label="Subir Documento"
                                        class="p-button button-form"
                                        @click="showDraftModal = true"
                                        :disabled="
                                            latestDraft &&
                                            latestDraft.corrected === false
                                        " />
                                </div>

                                <div
                                    v-if="defensaDrafts.length > 0"
                                    class="drafts-list">
                                    <DraftCard
                                        v-for="draft in sortedDrafts"
                                        :key="draft.id"
                                        :draft="draft"
                                        :isTopicContext="false"
                                        @view-pdf="openPdfModal" />
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </Card>

        <Dialog
            v-model:visible="showDraftModal"
            modal
            header="Subir Documento Final"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showDraftModal = false)">
            <ProfileDraftForm
                :visible="showDraftModal"
                :loading="draftLoading || isUploading"
                formTitle="Nuevo Documento"
                titleLabel="Título Documento Final"
                titlePlaceholder="Título Documento Final"
                descriptionLabel="Descripción Documento Final"
                descriptionPlaceholder="Descripción Documento Final"
                submitLabel="Subir Documento"
                @close="showDraftModal = false"
                @submit="handleAddDraft" />
        </Dialog>

        <Dialog
            v-model:visible="pdfModal.visible"
            modal
            header="Visualizar PDF"
            :style="{ width: '95vw', height: '95vh' }"
            :contentStyle="{ height: '90vh', padding: '0', overflow: 'hidden' }"
            :headerStyle="{ position: 'relative', zIndex: '1001' }"
            maximizable
            @hide="closePdfModal">
            <PdfViewer
                v-if="pdfModal.url"
                :pdfUrl="pdfModal.url"
                :profileId="defensaProfile?.id"
                :draftId="pdfModal.draftId"
                :readonly="pdfModal.readonly" />
        </Dialog>

        <Dialog
            v-model:visible="showSimplePdfModal"
            modal
            header="Visualizar Documento"
            :style="{ width: '95vw', height: '95vh' }"
            :contentStyle="{ height: '90vh', padding: '0', overflow: 'hidden' }"
            :headerStyle="{ position: 'relative', zIndex: '1001' }"
            maximizable
            :dismissableMask="true"
            @hide="closeSimplePdfModal">
            <SimplePdfViewer
                v-if="simplePdfModal.url"
                :pdfUrl="simplePdfModal.url" />
        </Dialog>

        <Dialog
            v-model:visible="showApDocFinalModal"
            modal
            header="Subir Ap. Doc. Final"
            :style="{ width: '32rem', maxWidth: '98vw' }">
            <div class="dialog-content">
                <p class="form-info">
                    Sube la carta de aprobación del documento final del tutor en
                    formato PDF.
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
                        <span
                            v-if="selectedApDocFinalFile"
                            class="file-name-display">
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
                        label="Subir Documento"
                        class="button-form"
                        @click="handleUploadApDocFinal"
                        :disabled="
                            !selectedApDocFinalFile || isUploadingApDocFinal
                        "
                        :loading="isUploadingApDocFinal" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showUltimaVersionModal"
            modal
            header="Subir Última Versión"
            :style="{ width: '32rem', maxWidth: '98vw' }">
            <div class="dialog-content">
                <p class="form-info">
                    Sube la última versión de tu documento final en formato PDF.
                    Este documento no será revisado en la plataforma, solo
                    quedará en modo lectura.
                </p>
                <div class="form-field">
                    <label for="ultimaVersionFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="ultimaVersionFile"
                            type="file"
                            accept="application/pdf"
                            @change="onUltimaVersionFileSelected"
                            ref="ultimaVersionFileInput" />
                        <span
                            v-if="selectedUltimaVersionFile"
                            class="file-name-display">
                            {{ selectedUltimaVersionFile.name }}
                        </span>
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showUltimaVersionModal = false"
                        :disabled="isUploadingUltimaVersion" />
                    <Button
                        label="Subir Documento"
                        class="button-form"
                        @click="handleUploadUltimaVersion"
                        :disabled="
                            !selectedUltimaVersionFile ||
                            isUploadingUltimaVersion
                        "
                        :loading="isUploadingUltimaVersion" />
                </div>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import Tooltip from 'primevue/tooltip';
import PageHeader from '@/components/ui/PageHeader.vue';
import ProfileDraftForm from '@/components/forms/ProfileDraftForm.vue';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import {
    getStudentDefensaPublicaProfile,
    createDefensaPublicaProfile,
} from '@/services/defensaPublicaTutorService';
import { getUserById } from '@/composables/useUsers';
import { formatDate } from '@/utils/dateUtils';
import { useFirebaseStorage } from '@/composables/useFirebaseStorage';
import { useNotifications } from '@/composables/useNotifications';
import {
    collection,
    addDoc,
    query,
    where,
    getDocs,
    doc,
    updateDoc,
    Timestamp,
} from 'firebase/firestore';
import { db } from '@/firebase/config';

const defensaProfile = ref(null);
const loading = ref(true);
const tutorEmail = ref('');
const showDraftModal = ref(false);
const draftLoading = ref(false);
const isUploading = ref(false);
const defensaDrafts = ref([]);
const pdfModal = ref({
    visible: false,
    url: '',
    draftId: null,
    readonly: false,
});
const showSimplePdfModal = ref(false);
const simplePdfModal = ref({ visible: false, url: '' });
const showApDocFinalModal = ref(false);
const selectedApDocFinalFile = ref(null);
const apDocFinalFileInput = ref(null);
const isUploadingApDocFinal = ref(false);
const showUltimaVersionModal = ref(false);
const selectedUltimaVersionFile = ref(null);
const ultimaVersionFileInput = ref(null);
const isUploadingUltimaVersion = ref(false);
const isInitializing = ref(false);

const { uploadFile, getPublicUrl } = useFirebaseStorage();
const { showSuccess, showError } = useNotifications();

const breadcrumbItems = ref([
    { label: 'Def. Pública-Tutor', route: '/students/defensa-publica-tutor' },
]);

const hasReachedDraftLimit = computed(() => {
    return (
        defensaDrafts.value.length >= 2 &&
        defensaDrafts.value.every((d) => d.corrected === true) &&
        defensaProfile.value?.defensaTutorApproved !== 'approved'
    );
});

const ultimaVersionEnabled = computed(() => {
    return defensaProfile.value?.ultimaVersionEnabled === true;
});

const hasUltimaVersion = computed(() => {
    return !!defensaProfile.value?.ultimaVersionUrl;
});

const showReunionNotification = computed(() => {
    return hasReachedDraftLimit.value && !ultimaVersionEnabled.value;
});

const latestDraft = computed(() => {
    if (!defensaDrafts.value || defensaDrafts.value.length === 0) return null;
    return [...defensaDrafts.value].sort((a, b) => {
        const dateA = a.createdAt?.seconds
            ? a.createdAt.seconds * 1000
            : new Date(a.createdAt).getTime();
        const dateB = b.createdAt?.seconds
            ? b.createdAt.seconds * 1000
            : new Date(b.createdAt).getTime();
        return dateB - dateA;
    })[0];
});

const sortedDrafts = computed(() => {
    if (!defensaDrafts.value || defensaDrafts.value.length === 0) return [];
    return [...defensaDrafts.value].sort((a, b) => {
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

async function loadDrafts(defensaProfileId) {
    try {
        const draftsRef = collection(db, 'publicDefenseTutorSubmissions');
        const q = query(
            draftsRef,
            where('defensaPublicaProfileId', '==', defensaProfileId),
        );
        const querySnapshot = await getDocs(q);
        defensaDrafts.value = querySnapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
        }));
    } catch (error) {
        console.error('Error cargando documentos:', error);
        defensaDrafts.value = [];
    }
}

async function initializeDefensaPublicaProfile() {
    isInitializing.value = true;
    try {
        const studentId = sessionStorage.getItem('userId');
        const defensasRef = collection(db, 'privateDefenses');
        const q = query(defensasRef, where('studentId', '==', studentId));
        const snapshot = await getDocs(q);
        if (snapshot.empty) return;

        const privateDefenseData = {
            id: snapshot.docs[0].id,
            ...snapshot.docs[0].data(),
        };

        const tribunalsRef = collection(db, 'profileTribunals');
        const tq = query(
            tribunalsRef,
            where('studentId', '==', studentId),
            where('status', '==', 'active'),
        );
        const tribunalSnap = await getDocs(tq);
        if (!tribunalSnap.empty) {
            const tribunalData = tribunalSnap.docs[0].data();
            privateDefenseData.tribunal1 = tribunalData.tribunal1;
            privateDefenseData.tribunal2 = tribunalData.tribunal2;
        }

        const profilesRef = collection(db, 'profiles');
        const pq = query(
            profilesRef,
            where('studentId', '==', studentId),
            where('status', '==', 'active'),
        );
        const profileSnap = await getDocs(pq);
        if (!profileSnap.empty) {
            const profileData = profileSnap.docs[0].data();
            privateDefenseData.tutorId = profileData.tutorId;
            privateDefenseData.tutor = profileData.tutor;
        }

        defensaProfile.value =
            await createDefensaPublicaProfile(privateDefenseData);
    } catch (error) {
        console.error('Error inicializando defensa-publica-tutor:', error);
    } finally {
        isInitializing.value = false;
    }
}

async function handleAddDraft({ title, description, file, fileName }) {
    if (!file || !defensaProfile.value) return;
    draftLoading.value = true;
    isUploading.value = true;

    try {
        const filePath = `defensa-publica-tutor-drafts/${Date.now()}_${fileName}`;
        const uploadResult = await uploadFile(filePath, file);
        const fileUrl = await getPublicUrl(uploadResult.path);

        const draft = {
            defensaPublicaProfileId: defensaProfile.value.id,
            studentId: sessionStorage.getItem('userId'),
            title,
            description,
            fileUrl,
            createdAt: new Date(),
            corrected: false,
        };

        await addDoc(collection(db, 'publicDefenseTutorSubmissions'), draft);
        await loadDrafts(defensaProfile.value.id);
        showDraftModal.value = false;
        showSuccess('Documento subido correctamente');
    } catch (error) {
        console.error('Error al subir el documento:', error);
        showError('Error al subir el documento: ' + (error.message || error));
    } finally {
        draftLoading.value = false;
        isUploading.value = false;
    }
}

function openPdfModal(url) {
    const draftData = defensaDrafts.value.find((d) => d.fileUrl === url);
    if (!draftData) return;
    pdfModal.value = {
        visible: true,
        url,
        draftId: draftData.id,
        readonly: draftData.corrected === true,
    };
}

function closePdfModal() {
    pdfModal.value = {
        visible: false,
        url: '',
        draftId: null,
        readonly: false,
    };
}

function viewDocument(type) {
    if (type === 'apDocFinal') {
        if (!defensaProfile.value.apDocFinalTutorUrl) {
            showError('El documento no está disponible');
            return;
        }
        simplePdfModal.value = {
            visible: true,
            url: defensaProfile.value.apDocFinalTutorUrl,
        };
        showSimplePdfModal.value = true;
    } else if (type === 'ultimaVersion') {
        if (!defensaProfile.value.ultimaVersionUrl) {
            showError('La última versión no está disponible');
            return;
        }
        simplePdfModal.value = {
            visible: true,
            url: defensaProfile.value.ultimaVersionUrl,
        };
        showSimplePdfModal.value = true;
    }
}

function closeSimplePdfModal() {
    simplePdfModal.value = { visible: false, url: '' };
    showSimplePdfModal.value = false;
}

function sendEmailToTutor() {
    try {
        const outlookUrl = 'https://outlook.office365.com/mail/inbox';
        window.open(outlookUrl, '_blank');
        showSuccess('Redirigiendo a Outlook para notificar al Tutor...');
    } catch (error) {
        console.error('Error al abrir Outlook:', error);
        showError('Error al abrir Outlook');
    }
}

function onApDocFinalFileSelected(event) {
    const file = event.target.files[0];
    if (
        file &&
        (file.type === 'application/pdf' ||
            file.name.toLowerCase().endsWith('.pdf'))
    ) {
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
        const fileName = `${Date.now()}_ap_doc_final_tutor_${selectedApDocFinalFile.value.name}`;
        const filePath = `defensa-publica-tutor/${fileName}`;
        const uploadResult = await uploadFile(
            filePath,
            selectedApDocFinalFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const docRef = doc(
            db,
            'publicDefenseProfiles',
            defensaProfile.value.id,
        );
        await updateDoc(docRef, { apDocFinalTutorUrl: fileUrl });
        defensaProfile.value.apDocFinalTutorUrl = fileUrl;

        try {
            const studentId = sessionStorage.getItem('userId');
            const publicDefensesRef = collection(db, 'publicDefenses');
            const pdq = query(
                publicDefensesRef,
                where('studentId', '==', studentId),
            );
            const pdSnap = await getDocs(pdq);
            if (!pdSnap.empty) {
                const pdDoc = pdSnap.docs[0];
                const now = Timestamp.now();
                const startDate = now.toDate();
                const dueDate = new Date(startDate);
                dueDate.setDate(dueDate.getDate() + 14);
                dueDate.setHours(23, 59, 59, 999);
                await updateDoc(doc(db, 'publicDefenses', pdDoc.id), {
                    apDocFinalTutorUrl: fileUrl,
                    assignmentDate: now,
                    expirationDate: Timestamp.fromDate(dueDate),
                });
            } else {
                const tribunalsRef = collection(db, 'profileTribunals');
                const tq = query(
                    tribunalsRef,
                    where('studentId', '==', studentId),
                    where('status', '==', 'active'),
                );
                const tSnap = await getDocs(tq);
                if (!tSnap.empty) {
                    const td = tSnap.docs[0].data();
                    const now = Timestamp.now();
                    const startDate = now.toDate();
                    const dueDate = new Date(startDate);
                    dueDate.setDate(dueDate.getDate() + 14);
                    dueDate.setHours(23, 59, 59, 999);
                    await addDoc(publicDefensesRef, {
                        studentId,
                        topicTitle: td.topicTitle || '',
                        fullName: td.fullName || '',
                        career: td.career || '',
                        modalidad: td.modalidad || '',
                        tutor: td.tutor || '',
                        tutorId: td.tutorId || '',
                        tribunal1: td.tribunal1 || '',
                        tribunal1Id: td.tribunal1Id || '',
                        tribunal2: td.tribunal2 || '',
                        tribunal2Id: td.tribunal2Id || '',
                        status: 'pending',
                        defensaTribunal1Approved: 'pending',
                        defensaTribunal2Approved: 'pending',
                        defensaGeneralStatus: 'pending',
                        apDocFinalTutorUrl: fileUrl,
                        assignmentDate: now,
                        expirationDate: Timestamp.fromDate(dueDate),
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    });
                }
            }
        } catch (e) {
            console.error('Error propagando apDocFinal a public_defenses:', e);
        }

        showSuccess('Ap. Doc. Final subido exitosamente');
        showApDocFinalModal.value = false;
        selectedApDocFinalFile.value = null;
    } catch (error) {
        console.error('Error al subir el documento:', error);
        showError('Error al subir Ap. Doc. Final');
    } finally {
        isUploadingApDocFinal.value = false;
    }
}

function onUltimaVersionFileSelected(event) {
    const file = event.target.files[0];
    if (
        file &&
        (file.type === 'application/pdf' ||
            file.name.toLowerCase().endsWith('.pdf'))
    ) {
        selectedUltimaVersionFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedUltimaVersionFile.value = null;
        event.target.value = '';
    }
}

async function handleUploadUltimaVersion() {
    if (!selectedUltimaVersionFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }
    isUploadingUltimaVersion.value = true;
    try {
        const fileName = `${Date.now()}_ultima_version_defensa_publica_${selectedUltimaVersionFile.value.name}`;
        const filePath = `defensa-publica-tutor/${fileName}`;
        const uploadResult = await uploadFile(
            filePath,
            selectedUltimaVersionFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const docRef = doc(
            db,
            'publicDefenseProfiles',
            defensaProfile.value.id,
        );
        await updateDoc(docRef, { ultimaVersionUrl: fileUrl });
        defensaProfile.value.ultimaVersionUrl = fileUrl;

        showSuccess('Última versión subida exitosamente');
        showUltimaVersionModal.value = false;
        selectedUltimaVersionFile.value = null;
    } catch (error) {
        console.error('Error al subir la última versión:', error);
        showError('Error al subir la última versión');
    } finally {
        isUploadingUltimaVersion.value = false;
    }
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

onMounted(async () => {
    const studentId = sessionStorage.getItem('userId');
    if (!studentId) {
        loading.value = false;
        return;
    }

    try {
        defensaProfile.value = await getStudentDefensaPublicaProfile(studentId);

        if (!defensaProfile.value) {
            await initializeDefensaPublicaProfile();
        }

        if (defensaProfile.value) {
            if (defensaProfile.value.tutorId) {
                const tutor = await getUserById(defensaProfile.value.tutorId);
                if (tutor) tutorEmail.value = tutor.email || '';
            }
            await loadDrafts(defensaProfile.value.id);
        }
    } catch (error) {
        console.error('Error al cargar defensa pública tutor:', error);
        showError('Error al cargar la información');
    } finally {
        loading.value = false;
    }
});
</script>

<style scoped>
.profile-view {
    padding: 24px;
}
.profile-content {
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
.no-profile-section {
    text-align: center;
    padding: 40px;
}
.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
}
.empty-icon {
    font-size: 48px;
    color: #cbd5e1;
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
    text-align: left;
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
.drafts-section {
    margin-bottom: 2rem;
}
.drafts-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
    text-align: left;
}
.drafts-list {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    justify-content: flex-start;
}
.upload-section {
    text-align: center;
    margin-bottom: 1.5rem;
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
.no-drafts-message {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #6b7280;
    padding: 1rem;
}
.info-message {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #6b7280;
    margin-top: 0.75rem;
    font-size: 0.95rem;
}
.dialog-content {
    padding: 1rem;
}
.form-info {
    color: #6b7280;
    margin-bottom: 1rem;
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
</style>
