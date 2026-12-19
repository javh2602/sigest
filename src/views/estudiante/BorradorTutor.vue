<template>
    <div class="profile-view">
        <PageHeader title="BORRADOR - TUTOR" :breadcrumb="breadcrumbItems" />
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
                        <div class="no-profile-section">
                            <div class="empty-state">
                                <i class="pi pi-file-edit empty-icon"></i>
                                <h3>Borrador no disponible</h3>
                                <p>
                                    Tu borrador se creará automáticamente cuando
                                    completes la etapa de Perfil-Tribunal.
                                </p>
                            </div>
                        </div>
                    </template>
                    <template v-else>
                        <div class="profile-layout">
                            <h3 class="profile-title">
                                {{ borradorProfile.topicTitle }}
                            </h3>
                            <div class="profile-info-grid">
                                <div class="profile-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ borradorProfile.fullName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Carrera:</strong>
                                    {{ borradorProfile.career }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ borradorProfile.modalidad }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tutor:</strong>
                                    {{ borradorProfile.tutor || 'No asignado' }}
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

                            <div
                                v-if="borradorProfile.tutor"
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
                                                borradorProfile.tutor ||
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
                                v-if="
                                    ultimaVersionEnabled &&
                                    !hasUltimaVersion
                                "
                                class="documents-section">
                                <h4>Última Versión</h4>
                                <p class="info-message">
                                    <i class="pi pi-info-circle"></i>
                                    Tu tutor ha habilitado la subida de la
                                    última versión de tu borrador. Este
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
                                                >Última Versión del
                                                Borrador</span
                                            >
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="borradorProfile.borradorTutorApproved === 'approved'"
                                class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        v-if="
                                            borradorProfile.cartaAprobacionBorradorUrl
                                        "
                                        class="document-item"
                                        @click="viewDocument('cartaAprobacion')"
                                        v-tooltip="
                                            'Ver carta de aprobación del tutor'
                                        "
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta de Aprobación del
                                                Tutor</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Carta de Aprobación"
                                            class="p-button button-form"
                                            @click="
                                                showCartaAprobacionModal = true
                                            " />
                                    </div>
                                </div>
                            </div>

                            <div class="drafts-section">
                                <h4>Historial</h4>

                                <div
                                    v-if="
                                        borradorProfile.borradorTutorApproved ===
                                        'approved'
                                    "
                                    class="approved-message">
                                    <div class="success-icon">
                                        <i class="pi pi-check-circle"></i>
                                    </div>
                                    <p>
                                        <strong
                                            >Borrador aprobado por el
                                            tutor</strong
                                        ><br />
                                        Tu borrador ha sido aprobado. Ya no es
                                        necesario subir más versiones.
                                    </p>
                                </div>

                                <div
                                    v-if="
                                        borradorProfile.tutor &&
                                        borradorProfile.borradorTutorApproved !==
                                            'approved' &&
                                        !hasReachedDraftLimit
                                    "
                                    class="upload-section">
                                    <Button
                                        icon="pi pi-upload"
                                        label="Subir Borrador"
                                        class="button-form"
                                        @click="showDraftModal = true"
                                        :disabled="
                                            latestDraft &&
                                            latestDraft.corrected === false
                                        " />
                                </div>

                                <div
                                    v-if="hasReachedDraftLimit && !ultimaVersionEnabled"
                                    class="upload-section">
                                    <p class="limit-message">
                                        <i class="pi pi-info-circle"></i>
                                        Has alcanzado el límite de revisiones.
                                        Espera a que tu tutor habilite la última
                                        versión para continuar.
                                    </p>
                                </div>

                                <div
                                    v-if="borradorDrafts.length > 0"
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
            header="Subir Borrador"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showDraftModal = false)">
            <ProfileDraftForm
                :visible="showDraftModal"
                :loading="draftLoading || isUploading"
                formTitle="Nuevo Borrador"
                titleLabel="Título del Borrador"
                titlePlaceholder="Título del borrador"
                descriptionLabel="Descripción del Borrador"
                descriptionPlaceholder="Descripción del borrador"
                submitLabel="Subir Borrador"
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
                :profileId="borradorProfile?.id"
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
            v-model:visible="showCartaAprobacionModal"
            modal
            header="Subir Carta de Aprobación del Tutor"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showCartaAprobacionModal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la carta de aprobación firmada por tu tutor en formato
                    PDF.
                </p>
                <div class="form-field">
                    <label for="cartaFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="cartaFile"
                            type="file"
                            accept="application/pdf"
                            @change="onCartaFileSelected"
                            ref="cartaFileInput" />
                        <span
                            v-if="selectedCartaFile"
                            class="file-name-display"
                            >{{ selectedCartaFile.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showCartaAprobacionModal = false"
                        :disabled="isUploadingCarta" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadCarta"
                        :disabled="!selectedCartaFile || isUploadingCarta"
                        :loading="isUploadingCarta" />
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
                    Sube la última versión de tu borrador en formato PDF. Este
                    documento no será revisado en la plataforma, solo quedará en
                    modo lectura.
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
    getStudentBorradorProfile,
    createBorradorProfile,
} from '@/services/borradorTutorService';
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

const borradorProfile = ref(null);
const loading = ref(true);
const tutorEmail = ref('');
const showDraftModal = ref(false);
const draftLoading = ref(false);
const isUploading = ref(false);
const borradorDrafts = ref([]);
const pdfModal = ref({
    visible: false,
    url: '',
    draftId: null,
    readonly: false,
});
const showSimplePdfModal = ref(false);
const simplePdfModal = ref({ visible: false, url: '' });
const showCartaAprobacionModal = ref(false);
const selectedCartaFile = ref(null);
const cartaFileInput = ref(null);
const isUploadingCarta = ref(false);
const showUltimaVersionModal = ref(false);
const selectedUltimaVersionFile = ref(null);
const ultimaVersionFileInput = ref(null);
const isUploadingUltimaVersion = ref(false);
const isInitializing = ref(false);

const { uploadFile, getPublicUrl } = useFirebaseStorage();
const { showSuccess, showError } = useNotifications();

const breadcrumbItems = ref([
    { label: 'Borrador-Tutor', route: '/students/borrador-tutor' },
]);

const hasReachedDraftLimit = computed(() => {
    return (
        borradorDrafts.value.length >= 2 &&
        borradorDrafts.value.every((d) => d.corrected === true) &&
        borradorProfile.value?.borradorTutorApproved !== 'approved'
    );
});

const ultimaVersionEnabled = computed(() => {
    return borradorProfile.value?.ultimaVersionEnabled === true;
});

const hasUltimaVersion = computed(() => {
    return !!borradorProfile.value?.ultimaVersionUrl;
});

const showReunionNotification = computed(() => {
    return hasReachedDraftLimit.value && !ultimaVersionEnabled.value;
});

const latestDraft = computed(() => {
    if (!borradorDrafts.value || borradorDrafts.value.length === 0) return null;
    return [...borradorDrafts.value].sort((a, b) => {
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
    if (!borradorDrafts.value || borradorDrafts.value.length === 0) return [];
    return [...borradorDrafts.value].sort((a, b) => {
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

async function loadDrafts(borradorProfileId) {
    try {
        const draftsRef = collection(db, 'draftTutorSubmissions');
        const q = query(
            draftsRef,
            where('borradorProfileId', '==', borradorProfileId),
        );
        const querySnapshot = await getDocs(q);
        borradorDrafts.value = querySnapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
        }));
    } catch (error) {
        console.error('Error cargando borradores:', error);
        borradorDrafts.value = [];
    }
}

async function initializeBorradorProfile() {
    isInitializing.value = true;
    try {
        const studentId = sessionStorage.getItem('userId');
        const tribunalsRef = collection(db, 'profileTribunals');
        const q = query(
            tribunalsRef,
            where('studentId', '==', studentId),
            where('status', '==', 'active'),
        );
        const snapshot = await getDocs(q);
        if (snapshot.empty) return;

        const tribunalData = {
            id: snapshot.docs[0].id,
            ...snapshot.docs[0].data(),
        };

        const profilesRef = collection(db, 'profiles');
        const pq = query(
            profilesRef,
            where('studentId', '==', studentId),
            where('status', '==', 'active'),
        );
        const profileSnap = await getDocs(pq);
        if (!profileSnap.empty) {
            const profileData = profileSnap.docs[0].data();
            tribunalData.tutorId = profileData.tutorId;
            tribunalData.tutor = profileData.tutor;
        }

        borradorProfile.value = await createBorradorProfile(tribunalData);
    } catch (error) {
        console.error('Error inicializando borrador-tutor:', error);
    } finally {
        isInitializing.value = false;
    }
}

async function handleAddDraft({ title, description, file, fileName }) {
    if (!file || !borradorProfile.value) return;
    draftLoading.value = true;
    isUploading.value = true;

    try {
        const filePath = `borrador-tutor-drafts/${Date.now()}_${fileName}`;
        const uploadResult = await uploadFile(filePath, file);
        const fileUrl = await getPublicUrl(uploadResult.path);

        const draft = {
            borradorProfileId: borradorProfile.value.id,
            studentId: sessionStorage.getItem('userId'),
            title,
            description,
            fileUrl,
            createdAt: new Date(),
            corrected: false,
        };

        await addDoc(collection(db, 'draftTutorSubmissions'), draft);
        await loadDrafts(borradorProfile.value.id);
        showDraftModal.value = false;
        showSuccess('Borrador subido correctamente');
    } catch (error) {
        console.error('Error al subir el borrador:', error);
        showError('Error al subir el borrador: ' + (error.message || error));
    } finally {
        draftLoading.value = false;
        isUploading.value = false;
    }
}

function openPdfModal(url) {
    const draftData = borradorDrafts.value.find((d) => d.fileUrl === url);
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
    if (type === 'cartaAprobacion') {
        if (!borradorProfile.value.cartaAprobacionBorradorUrl) {
            showError('La carta de aprobación no está disponible');
            return;
        }
        simplePdfModal.value = {
            visible: true,
            url: borradorProfile.value.cartaAprobacionBorradorUrl,
        };
        showSimplePdfModal.value = true;
    } else if (type === 'ultimaVersion') {
        if (!borradorProfile.value.ultimaVersionUrl) {
            showError('La última versión no está disponible');
            return;
        }
        simplePdfModal.value = {
            visible: true,
            url: borradorProfile.value.ultimaVersionUrl,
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

function onCartaFileSelected(event) {
    const file = event.target.files[0];
    if (
        file &&
        (file.type === 'application/pdf' ||
            file.name.toLowerCase().endsWith('.pdf'))
    ) {
        selectedCartaFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedCartaFile.value = null;
        event.target.value = '';
    }
}

async function handleUploadCarta() {
    if (!selectedCartaFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }
    isUploadingCarta.value = true;
    try {
        const fileName = `${Date.now()}_carta_aprobacion_borrador_${selectedCartaFile.value.name}`;
        const filePath = `borrador-tutor/${fileName}`;
        const uploadResult = await uploadFile(
            filePath,
            selectedCartaFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const docRef = doc(db, 'draftProfiles', borradorProfile.value.id);
        await updateDoc(docRef, { cartaAprobacionBorradorUrl: fileUrl });
        borradorProfile.value.cartaAprobacionBorradorUrl = fileUrl;

        try {
            const tribunalsRef = collection(db, 'profileTribunals');
            const tq = query(
                tribunalsRef,
                where('studentId', '==', sessionStorage.getItem('userId')),
            );
            const tSnap = await getDocs(tq);
            if (!tSnap.empty) {
                const tribunalDoc = tSnap.docs[0];
                const now = Timestamp.now();
                const startDate = now.toDate();
                const dueDate = new Date(startDate);
                dueDate.setMonth(dueDate.getMonth() + 3);
                if (dueDate.getDate() !== startDate.getDate()) {
                    dueDate.setDate(0);
                }
                dueDate.setHours(23, 59, 59, 999);
                await updateDoc(doc(db, 'profileTribunals', tribunalDoc.id), {
                    cartaAprobacionBorradorUrl: fileUrl,
                    assignmentDate: now,
                    expirationDate: Timestamp.fromDate(dueDate),
                });
            }
        } catch (e) {
            console.error('Error propagando carta a profile_tribunals:', e);
        }

        showSuccess('Carta de aprobación subida exitosamente');
        showCartaAprobacionModal.value = false;
        selectedCartaFile.value = null;
    } catch (error) {
        console.error('Error al subir la carta:', error);
        showError('Error al subir la carta de aprobación');
    } finally {
        isUploadingCarta.value = false;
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
        const fileName = `${Date.now()}_ultima_version_borrador_${selectedUltimaVersionFile.value.name}`;
        const filePath = `borrador-tutor/${fileName}`;
        const uploadResult = await uploadFile(
            filePath,
            selectedUltimaVersionFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const docRef = doc(db, 'draftProfiles', borradorProfile.value.id);
        await updateDoc(docRef, { ultimaVersionUrl: fileUrl });
        borradorProfile.value.ultimaVersionUrl = fileUrl;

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
        borradorProfile.value = await getStudentBorradorProfile(studentId);

        if (!borradorProfile.value) {
            await initializeBorradorProfile();
        }

        if (borradorProfile.value) {
            await loadDrafts(borradorProfile.value.id);
            if (borradorProfile.value.tutorId) {
                const tutor = await getUserById(borradorProfile.value.tutorId);
                tutorEmail.value = tutor?.email || '';
            }
        }
    } catch (error) {
        console.error('Error obteniendo borrador-tutor:', error);
    } finally {
        loading.value = false;
    }
});
</script>

<style scoped>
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
.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    padding: 3rem;
}
.empty-icon {
    font-size: 3rem;
    color: #9ca3af;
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
.limit-message {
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
.limit-message i {
    color: #82214e;
    font-size: 1.2rem;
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
