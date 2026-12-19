<template>
    <div class="profile-view">
        <PageHeader title="PERFIL" :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="profile-content">
                    <template v-if="loading">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            Cargando...
                        </div>
                    </template>
                    <template v-else-if="!profile">
                        <div class="no-profile-section">
                            <div class="empty-state">
                                <i class="pi pi-user-plus empty-icon"></i>
                                <h3>Perfil no disponible</h3>
                                <p>
                                    Tu perfil se creará automáticamente cuando
                                    se te asigne un tutor.
                                    <br />
                                    Por favor, espera a que la dirección
                                    complete la asignación.
                                </p>
                            </div>
                        </div>
                    </template>
                    <template v-else>
                        <div class="profile-layout">
                            <h3 class="profile-title">
                                {{ profile.topicTitle }}
                            </h3>
                            <div class="profile-info-grid">
                                <div class="profile-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ profile.fullName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Carrera:</strong>
                                    {{ profile.career }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ profile.modalidad }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Fecha de Egreso:</strong>
                                    {{ formatDate(profile.graduationDate) }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tutor:</strong>
                                    {{ profile.tutor || 'No asignado' }}
                                </div>
                                <div
                                    class="profile-info-item"
                                    v-if="profile.assignmentDate">
                                    <strong>Fecha de Asignación:</strong>
                                    {{ formatDate(profile.assignmentDate) }}
                                </div>
                                <div
                                    class="profile-info-item"
                                    v-if="profile.dueDate">
                                    <strong>Fecha de Vencimiento:</strong>
                                    {{ formatDate(profile.dueDate) }}
                                </div>
                            </div>

                            <div
                                v-if="profile.tutor"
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
                                                    profile.tutorApproved,
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    profile.tutorApproved,
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="profile.tutor && profile.tutorApproved === 'approved'"
                                class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        v-if="profile.cartaAprobacionUrl"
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

                            <div
                                v-if="showReunionNotification"
                                class="notification-section">
                                <h4>Notificar a Tutor</h4>
                                <div class="notification-content">
                                    <div class="advisor-info">
                                        <p>
                                            <strong>Tutor:</strong>
                                            {{ profile.tutor || 'No asignado' }}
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
                                    última versión de tu perfil. Este documento
                                    no será revisado en la plataforma.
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
                                                >Última Versión del Perfil</span
                                            >
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="drafts-section">
                                <h4>Historial</h4>

                                <div
                                    v-if="profile.tutorApproved === 'approved'"
                                    class="approved-message">
                                    <div class="success-icon">
                                        <i class="pi pi-check-circle"></i>
                                    </div>
                                    <p>
                                        <strong
                                            >Perfil aprobado por el
                                            tutor</strong
                                        ><br />
                                        Tu perfil ha sido aprobado. Ya no es
                                        necesario subir más versiones.
                                    </p>
                                </div>

                                <div
                                    v-if="
                                        profile.tutor &&
                                        profile.tutorApproved !== 'approved' &&
                                        !hasReachedDraftLimit
                                    "
                                    class="upload-section">
                                    <Button
                                        icon="pi pi-upload"
                                        label="Subir Perfil"
                                        class="p-button button-form"
                                        @click="showProfileDraftModal = true"
                                        :disabled="
                                            latestProfileDraft &&
                                            latestProfileDraft.corrected ===
                                                false
                                        " />

                                    <p
                                        v-if="
                                            profile.tutor &&
                                            profileDrafts.length === 0
                                        "
                                        class="info-message">
                                        <i class="pi pi-info-circle"></i>
                                        Se te ha asignado un tutor. Ahora puedes
                                        subir tu primer perfil para
                                        revisión.
                                    </p>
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
                                    v-if="profileDrafts.length > 0"
                                    class="drafts-list">
                                    <DraftCard
                                        v-for="draft in sortedProfileDrafts"
                                        :key="draft.id"
                                        :draft="draft"
                                        :isTopicContext="false"
                                        @view-pdf="openPdfModal" />
                                </div>

                                <div v-else class="no-drafts-message">
                                    <i class="pi pi-info-circle"></i>
                                    <p>
                                        Aún no has subido ningún perfil. Haz
                                        clic en "Subir Perfil" para comenzar.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </Card>

        <Dialog
            v-model:visible="showProfileDraftModal"
            modal
            header="Subir Perfil"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showProfileDraftModal = false)">
            <ProfileDraftForm
                :visible="showProfileDraftModal"
                :loading="profileDraftLoading || isUploading"
                titleLabel="Título del Perfil"
                descriptionLabel="Descripción del Perfil"
                @close="showProfileDraftModal = false"
                @submit="handleAddProfileDraft" />
        </Dialog>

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
                :profileId="profile?.id"
                :draftId="pdfModal.draftId"
                :readonly="pdfModal.readonly" />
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
            header="Subir Última Versión del Perfil"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showUltimaVersionModal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la última versión de tu perfil en formato PDF. Este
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
                            class="file-name-display"
                            >{{ selectedUltimaVersionFile.name }}</span
                        >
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
import { ref, onMounted, computed } from 'vue';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import Tooltip from 'primevue/tooltip';
import PageHeader from '@/components/ui/PageHeader.vue';
import ProfileDraftForm from '@/components/forms/ProfileDraftForm.vue';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import { getStudentProfile } from '@/services/profileService';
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
    orderBy,
    doc,
    updateDoc,
} from 'firebase/firestore';
import { db } from '@/firebase/config';

const profile = ref(null);
const loading = ref(true);
const tutorEmail = ref('');
const showProfileDraftModal = ref(false);
const profileDraftLoading = ref(false);
const isUploading = ref(false);
const profileDrafts = ref([]);
const pdfModal = ref({
    visible: false,
    url: '',
    draftId: null,
    readonly: false,
});
const showSimplePdfModal = ref(false);
const simplePdfModal = ref({
    visible: false,
    url: '',
});
const showCartaAprobacionModal = ref(false);
const selectedCartaFile = ref(null);
const cartaFileInput = ref(null);
const isUploadingCarta = ref(false);

const showUltimaVersionModal = ref(false);
const selectedUltimaVersionFile = ref(null);
const ultimaVersionFileInput = ref(null);
const isUploadingUltimaVersion = ref(false);

const { uploadFile, getPublicUrl } = useFirebaseStorage();
const { showSuccess, showError } = useNotifications();

const breadcrumbItems = ref([{ label: 'Perfil', route: '/students/profile' }]);

const hasReachedDraftLimit = computed(() => {
    return (
        profileDrafts.value.length >= 2 &&
        profileDrafts.value.every((d) => d.corrected === true) &&
        profile.value?.tutorApproved !== 'approved'
    );
});

const ultimaVersionEnabled = computed(() => {
    return profile.value?.ultimaVersionEnabled === true;
});

const hasUltimaVersion = computed(() => {
    return !!profile.value?.ultimaVersionUrl;
});

const showReunionNotification = computed(() => {
    return hasReachedDraftLimit.value && !ultimaVersionEnabled.value;
});

const latestProfileDraft = computed(() => {
    if (!profileDrafts.value || profileDrafts.value.length === 0) return null;
    return [...profileDrafts.value].sort((a, b) => {
        const dateA = a.createdAt?.seconds
            ? a.createdAt.seconds * 1000
            : new Date(a.createdAt).getTime();
        const dateB = b.createdAt?.seconds
            ? b.createdAt.seconds * 1000
            : new Date(b.createdAt).getTime();
        return dateB - dateA;
    })[0];
});

const sortedProfileDrafts = computed(() => {
    if (!profileDrafts.value || profileDrafts.value.length === 0) return [];

    return [...profileDrafts.value].sort((a, b) => {
        if (a.corrected !== b.corrected) {
            return a.corrected ? 1 : -1;
        }

        const dateA = a.createdAt?.seconds
            ? a.createdAt.seconds * 1000
            : new Date(a.createdAt).getTime();
        const dateB = b.createdAt?.seconds
            ? b.createdAt.seconds * 1000
            : new Date(b.createdAt).getTime();
        return dateB - dateA;
    });
});

async function loadProfileDrafts(profileId) {
    try {
        console.log('Cargando borradores para profileId:', profileId);
        const draftsRef = collection(db, 'profileTutorSubmissions');
        const q = query(draftsRef, where('profileId', '==', profileId));
        const querySnapshot = await getDocs(q);

        profileDrafts.value = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));

        console.log(
            'Borradores cargados:',
            profileDrafts.value.length,
            profileDrafts.value,
        );
    } catch (error) {
        console.error('Error cargando borradores de perfil:', error);
        profileDrafts.value = [];
    }
}

async function handleAddProfileDraft({ title, description, file, fileName }) {
    if (!file || !profile.value) return;
    profileDraftLoading.value = true;
    isUploading.value = true;

    try {
        const filePath = `profile-drafts/${Date.now()}_${fileName}`;
        const uploadResult = await uploadFile(filePath, file);
        const fileUrl = await getPublicUrl(uploadResult.path);

        const draft = {
            profileId: profile.value.id,
            studentId: sessionStorage.getItem('userId'),
            title,
            description,
            fileUrl,
            createdAt: new Date(),
            corrected: false,
        };

        console.log('Guardando draft de perfil:', draft);
        const docRef = await addDoc(collection(db, 'profileTutorSubmissions'), draft);
        console.log('Draft guardado con ID:', docRef.id);

        await loadProfileDrafts(profile.value.id);
        showProfileDraftModal.value = false;
        showSuccess('Perfil subido correctamente');
    } catch (error) {
        console.error('Error al subir el perfil:', error);
        showError('Error al subir el perfil: ' + (error.message || error));
    } finally {
        profileDraftLoading.value = false;
        isUploading.value = false;
    }
}

function openPdfModal(url, draft) {
    const draftData = profileDrafts.value.find((d) => d.fileUrl === url);

    if (!draftData) {
        console.error('Draft no encontrado para la URL:', url);
        return;
    }

    const isReadonly = draftData.corrected === true;

    pdfModal.value = {
        visible: true,
        url,
        draftId: draftData.id,
        readonly: isReadonly,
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
        if (!profile.value.cartaAprobacionUrl) {
            console.error('URL de carta de aprobación no disponible');
            showError('La carta de aprobación no está disponible');
            return;
        }

        simplePdfModal.value = {
            visible: true,
            url: profile.value.cartaAprobacionUrl,
        };
        showSimplePdfModal.value = true;
    } else if (type === 'ultimaVersion') {
        if (!profile.value.ultimaVersionUrl) {
            console.error('URL de última versión no disponible');
            showError('La última versión no está disponible');
            return;
        }

        simplePdfModal.value = {
            visible: true,
            url: profile.value.ultimaVersionUrl,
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

function onUltimaVersionFileSelected(event) {
    const file = event.target.files[0];
    const isPdfFile = (f) => {
        if (!f) return false;
        const validTypes = ['application/pdf'];
        const fileExtension = f.name
            .toLowerCase()
            .slice(f.name.lastIndexOf('.'));
        return validTypes.includes(f.type) || fileExtension === '.pdf';
    };

    if (file && isPdfFile(file)) {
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
        const fileName = `${Date.now()}_ultima_version_${
            selectedUltimaVersionFile.value.name
        }`;
        const filePath = `profiles/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedUltimaVersionFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const profileRef = doc(db, 'profiles', profile.value.id);
        await updateDoc(profileRef, {
            ultimaVersionUrl: fileUrl,
        });

        profile.value.ultimaVersionUrl = fileUrl;

        showSuccess('Última versión subida exitosamente');
        showUltimaVersionModal.value = false;
        selectedUltimaVersionFile.value = null;
        if (ultimaVersionFileInput.value) {
            ultimaVersionFileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir la última versión:', error);
        showError('Error al subir la última versión');
    } finally {
        isUploadingUltimaVersion.value = false;
    }
}

function onCartaFileSelected(event) {
    const file = event.target.files[0];
    const isPdfFile = (f) => {
        if (!f) return false;
        const validTypes = ['application/pdf'];
        const fileExtension = f.name
            .toLowerCase()
            .slice(f.name.lastIndexOf('.'));
        return validTypes.includes(f.type) || fileExtension === '.pdf';
    };

    if (file && isPdfFile(file)) {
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
        const fileName = `${Date.now()}_carta_aprobacion_${
            selectedCartaFile.value.name
        }`;
        const filePath = `profiles/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedCartaFile.value,
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const profileRef = doc(db, 'profiles', profile.value.id);
        await updateDoc(profileRef, {
            cartaAprobacionUrl: fileUrl,
        });

        profile.value.cartaAprobacionUrl = fileUrl;

        showSuccess('Carta de aprobación subida exitosamente');
        showCartaAprobacionModal.value = false;
        selectedCartaFile.value = null;
        if (cartaFileInput.value) {
            cartaFileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir la carta:', error);
        showError('Error al subir la carta de aprobación');
    } finally {
        isUploadingCarta.value = false;
    }
}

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

onMounted(async () => {
    const studentId = sessionStorage.getItem('userId');
    if (!studentId) {
        loading.value = false;
        return;
    }

    try {
        profile.value = await getStudentProfile(studentId);
        if (profile.value) {
            await loadProfileDrafts(profile.value.id);
            if (profile.value.tutorId) {
                const tutor = await getUserById(profile.value.tutorId);
                tutorEmail.value = tutor?.email || '';
            }
        }
    } catch (error) {
        console.error('Error obteniendo perfil del estudiante:', error);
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

.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    padding: 2rem;
}

.empty-icon {
    font-size: 3rem;
    color: #9ca3af;
}

.empty-state h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.empty-state p {
    color: #6b7280;
    font-size: 1.1rem;
    margin-bottom: 2rem;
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
    .profile-info-grid {
        grid-template-columns: 1fr;
    }

    .profile-content {
        padding: 1rem;
    }

    .documents-grid {
        grid-template-columns: 1fr;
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

.advisor-info {
    flex: 1;
}

.advisor-info p {
    margin: 0.5rem 0;
    color: #475569;
    font-size: 1rem;
}

.advisor-info strong {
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
</style>
