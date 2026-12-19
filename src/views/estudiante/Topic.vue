<template>
    <div class="topic-view">
        <PageHeader title="TEMA PROPUESTO" :breadcrumb="breadcrumbItems" />

        <div class="tabs-container">
            <div class="tabs">
                <button
                    class="tab-button"
                    :class="{ active: activeTab === 'active' }"
                    @click="setActiveTab('active')">
                    Tema Actual
                </button>
                <button
                    class="tab-button"
                    :class="{ active: activeTab === 'rejected' }"
                    @click="setActiveTab('rejected')">
                    Temas Rechazados
                </button>
            </div>

            <div v-if="activeTab === 'active'">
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
                                <div class="topic-layout">
                                    <div class="no-topic-section">
                                        <h3
                                            v-if="
                                                rejectedTopics &&
                                                rejectedTopics.length > 0
                                            ">
                                            Tu último tema fue rechazado
                                        </h3>
                                        <h3 v-else>
                                            No tienes tema registrado
                                        </h3>
                                        <p
                                            v-if="
                                                rejectedTopics &&
                                                rejectedTopics.length > 0
                                            "
                                            class="rejected-msg">
                                            Tu último tema fue rechazado. Debes
                                            presentar una nueva propuesta de
                                            tema para continuar.
                                        </p>
                                        <p v-else>
                                            Aún no has registrado una propuesta
                                            de tema para tu modalidad de
                                            titulación.
                                        </p>
                                        <Button
                                            icon="pi pi-plus"
                                            :label="
                                                rejectedTopics &&
                                                rejectedTopics.length > 0
                                                    ? 'Registrar Nuevo Tema'
                                                    : 'Registrar Tema'
                                            "
                                            class="primary-button"
                                            @click="showTopicModal = true" />
                                    </div>

                                    <div class="drafts-section">
                                        <h4>Historial</h4>
                                        <div class="no-drafts-message">
                                            <i class="pi pi-info-circle"></i>
                                            <p>
                                                Aún no has subido ningún
                                                borrador. Primero debes
                                                registrar un tema.
                                            </p>
                                        </div>
                                    </div>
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
                                            {{
                                                formatDate(topic.graduationDate)
                                            }}
                                        </div>
                                        <div class="topic-info-item">
                                            <strong>Asesor:</strong>
                                            {{ topic.asesor || 'No asignado' }}
                                        </div>
                                        <div
                                            v-if="topic.fechaAsignacion"
                                            class="topic-info-item">
                                            <strong
                                                >Fecha de Asignación:</strong
                                            >
                                            {{
                                                formatDate(
                                                    topic.fechaAsignacion,
                                                )
                                            }}
                                        </div>
                                        <div
                                            v-if="topic.fechaVencimiento"
                                            class="topic-info-item">
                                            <strong
                                                >Fecha de Vencimiento:</strong
                                            >
                                            {{
                                                formatDate(
                                                    topic.fechaVencimiento,
                                                )
                                            }}
                                        </div>
                                        <div
                                            v-if="
                                                topic.asesor &&
                                                topic.especialidad
                                            "
                                            class="topic-info-item">
                                            <strong>Especialidad:</strong>
                                            {{ topic.especialidad }}
                                        </div>
                                    </div>

                                    <div
                                        v-if="topic.asesor"
                                        class="approval-status-section">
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

                                    <div class="documents-section">
                                        <h4>Documentos</h4>
                                        <div class="documents-grid">
                                            <div
                                                class="document-item"
                                                @click="
                                                    viewDocument('solicitud')
                                                "
                                                v-tooltip="
                                                    'Ver carta de solicitud'
                                                "
                                                style="cursor: pointer">
                                                <div class="document-info">
                                                    <i
                                                        class="pi pi-file-pdf document-icon"></i>
                                                    <span class="document-name"
                                                        >Carta de
                                                        Solicitud</span
                                                    >
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div
                                        v-if="
                                            topic.asesorApproved === 'approved'
                                        "
                                        class="notification-section">
                                        <h4>Agendar Cita</h4>
                                        <div class="notification-content">
                                            <Button
                                                label="Agendar Cita"
                                                icon="pi pi-calendar"
                                                class="primary-button notify-btn"
                                                @click="openBookingLink" />
                                        </div>
                                    </div>

                                    <div class="drafts-section">
                                        <h4>Historial</h4>

                                        <div
                                            v-if="
                                                topic.directoraApproved ===
                                                'approved'
                                            "
                                            class="approved-message">
                                            <div class="success-icon">
                                                <i
                                                    class="pi pi-check-circle"></i>
                                            </div>
                                            <p>
                                                <strong
                                                    >Tema aprobado por la
                                                    directora</strong
                                                ><br />
                                                Tu tema ha sido aprobado
                                                completamente. Ya no es
                                                necesario subir más versiones.
                                            </p>
                                        </div>

                                        <div
                                            v-if="
                                                topic.directoraApproved !==
                                                'approved'
                                            "
                                            class="upload-section">
                                            <Button
                                                icon="pi pi-upload"
                                                label="Subir Tema"
                                                class="p-button button-form"
                                                @click="showDraftModal = true"
                                                :disabled="
                                                    latestDraft &&
                                                    latestDraft.corrected ===
                                                        false
                                                " />

                                            <p
                                                v-if="
                                                    topic.asesor &&
                                                    topic.asesorApproved !==
                                                        'approved' &&
                                                    drafts.length === 0
                                                "
                                                class="info-message">
                                                <i
                                                    class="pi pi-info-circle"></i>
                                                Se te ha asignado un asesor.
                                                Ahora debes subir tu primer
                                                borrador de tema para que el
                                                asesor lo revise.
                                            </p>

                                            <p
                                                v-if="
                                                    topic.asesorApproved ===
                                                        'approved' &&
                                                    topic.directoraApproved !==
                                                        'approved' &&
                                                    latestDraft &&
                                                    latestDraft.corrected ===
                                                        true
                                                "
                                                class="info-message">
                                                <i
                                                    class="pi pi-info-circle"></i>
                                                Tu tema fue aprobado por el
                                                asesor. El siguiente paso es
                                                agendar una cita con Dirección
                                                antes de subir la versión final
                                                para revisión.
                                            </p>
                                        </div>

                                        <div
                                            v-if="drafts.length > 0"
                                            class="drafts-list">
                                            <DraftCard
                                                v-for="draft in sortedDrafts"
                                                :key="draft.id"
                                                :draft="draft"
                                                :isTopicContext="true"
                                                @view-pdf="openPdfModal"
                                                @corrected="openConfirmAlert" />
                                        </div>

                                        <div
                                            v-if="
                                                drafts.length === 0 &&
                                                topic.directoraApproved !==
                                                    'approved'
                                            "
                                            class="no-drafts-message">
                                            <i class="pi pi-info-circle"></i>
                                            <p>
                                                Aún no has subido ningún
                                                borrador. Haz clic en "Subir
                                                Tema" para comenzar.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </template>
                        </div>
                    </template>
                </Card>
            </div>

            <div v-if="activeTab === 'rejected'">
                <DataTable
                    :columns="rejectedTopicsColumns"
                    :data="rejectedTopics"
                    :loading="rejectedTopicsLoading"
                    :actions="rejectedTopicsActions"
                    :actionLoading="() => false"
                    :paginated="false"
                    @action="handleRejectedTopicAction">
                    <template #cell-topicTitle="{ value }">
                        <span class="topic-title-cell">{{ value }}</span>
                    </template>
                </DataTable>
            </div>
        </div>

        <Alert
            v-model:visible="showAlert"
            title="Confirmar Revisión"
            message="¿Está seguro de que desea marcar este borrador como revisado? Esta acción cambiará el estado del borrador de Pendiente a Revisado."
            severity="info"
            confirmLabel="Marcar como Revisado"
            cancelLabel="Cancelar"
            :loading="alertLoading"
            @confirm="handleDraftCorrected" />

        <TopicForm
            :visible="showTopicModal"
            :loading="topicLoading || isUploading"
            @close="showTopicModal = false"
            @submit="handleCreateTopic" />

        <Dialog
            v-model:visible="showDraftModal"
            modal
            :header="'Subir Tema'"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showDraftModal = false)">
            <ProjectDraftForm
                :visible="showDraftModal"
                :loading="draftLoading || isUploading"
                titleLabel="Título del Tema"
                descriptionLabel="Descripción del Tema"
                @close="showDraftModal = false"
                @submit="handleAddDraft" />
        </Dialog>

        <Dialog
            v-model:visible="pdfModal.visible"
            modal
            :header="'Visualizar PDF'"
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
                :topicId="topic?.id"
                :draftId="pdfModal.url"
                :readonly="pdfModal.readonly" />
        </Dialog>

        <Dialog
            v-model:visible="showSimplePdfModal"
            modal
            header="Carta de Solicitud"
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
            v-model:visible="showRejectedDetailsModal"
            modal
            header="Detalles del Tema Rechazado"
            :style="{ width: '90vw' }"
            :maximizable="true">
            <div v-if="selectedRejectedTopic" class="topic-layout">
                <h3 class="topic-title">
                    {{ selectedRejectedTopic.topicTitle }}
                </h3>

                <div class="topic-info-grid">
                    <div class="topic-info-item">
                        <strong>Estudiante:</strong>
                        {{ selectedRejectedTopic.fullName }}
                    </div>
                    <div class="topic-info-item">
                        <strong>Carrera:</strong>
                        {{ selectedRejectedTopic.career }}
                    </div>
                    <div class="topic-info-item">
                        <strong>Modalidad:</strong>
                        {{ selectedRejectedTopic.modalidad }}
                    </div>
                    <div class="topic-info-item">
                        <strong>Fecha de Registro:</strong>
                        {{ formatDate(selectedRejectedTopic.createdAt) }}
                    </div>
                    <div class="topic-info-item">
                        <strong>Fecha de Egreso:</strong>
                        {{ formatDate(selectedRejectedTopic.graduationDate) }}
                    </div>
                    <div class="topic-info-item">
                        <strong>Asesor:</strong>
                        {{ selectedRejectedTopic.asesor || 'No asignado' }}
                    </div>
                    <div class="topic-info-item">
                        <strong>Estado:</strong>
                        <span class="approval-status rejected">Rechazado</span>
                    </div>
                </div>

                <div class="documents-section">
                    <h4>Documentos Presentados</h4>
                    <div class="documents-grid">
                        <div
                            class="document-item"
                            @click="
                                viewRejectedDocument(
                                    selectedRejectedTopic.solicitudFileUrl,
                                )
                            "
                            style="cursor: pointer">
                            <div class="document-info">
                                <i class="pi pi-file-pdf document-icon"></i>
                                <span class="document-name"
                                    >Carta de Solicitud</span
                                >
                            </div>
                        </div>
                        <div
                            class="document-item"
                            @click="
                                viewRejectedDocument(
                                    selectedRejectedTopic.documentoFileUrl,
                                )
                            "
                            style="cursor: pointer">
                            <div class="document-info">
                                <i class="pi pi-file-pdf document-icon"></i>
                                <span class="document-name"
                                    >Documento de Propuesta</span
                                >
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    v-if="
                        selectedRejectedTopic.drafts &&
                        selectedRejectedTopic.drafts.length > 0
                    "
                    class="drafts-section">
                    <h4>Historial</h4>
                    <div class="drafts-list">
                        <DraftCard
                            v-for="draft in selectedRejectedTopic.drafts"
                            :key="draft.id"
                            :draft="draft"
                            :isTopicContext="true"
                            :readonly="true"
                            @view-pdf="openPdfModal" />
                    </div>
                </div>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import PageHeader from '@/components/ui/PageHeader.vue';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import TopicForm from '@/components/forms/TopicForm.vue';
import ProjectDraftForm from '@/components/forms/ProjectDraftForm.vue';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import DataTable from '@/components/ui/DataTable.vue';
import Alert from '@/components/ui/Alert.vue';
import {
    getActiveTopic,
    getRejectedTopics,
    createTopic,
    addTopicDraft,
    getTopicDrafts,
} from '@/composables/useTopics';
import { useFirebaseStorage } from '@/composables/useFirebaseStorage';
import { useTopicApproval } from '@/composables/useTopicApproval';
import { useTopicDraftCorrection } from '@/composables/useTopicDraftCorrection';
import { useNotifications } from '@/composables/useNotifications';
import { formatDate } from '@/utils/dateUtils';

const router = useRouter();

const breadcrumbItems = ref([{ label: 'Tema' }]);
const topic = ref(null);
const loading = ref(true);
const showTopicModal = ref(false);
const showDraftModal = ref(false);
const topicLoading = ref(false);
const draftLoading = ref(false);
const drafts = ref([]);
const pdfModal = ref({ visible: false, url: '' });

const activeTab = ref('active');

const rejectedTopics = ref([]);
const rejectedTopicsLoading = ref(false);
const showRejectedDetailsModal = ref(false);
const selectedRejectedTopic = ref(null);

const rejectedTopicsColumns = [
    { key: 'topicTitle', label: 'Título del Tema' },
    { key: 'modalidad', label: 'Modalidad' },
    { key: 'career', label: 'Carrera' },
    { key: 'createdAt', label: 'Fecha de Registro', type: 'date' },
];

const rejectedTopicsActions = [
    { key: 'details', label: 'Ver Detalles', icon: 'pi pi-eye' },
];

function handleRejectedTopicAction(action, row) {
    if (action === 'details') {
        router.push(`/students/rejected-topic/${row.id}`);
    }
}

const showSimplePdfModal = ref(false);
const simplePdfModal = ref({
    visible: false,
    url: '',
});

const { uploadFile, getPublicUrl } = useFirebaseStorage();
const { updateTopicApprovalStatus } = useTopicApproval();
const { showSuccess, showError } = useNotifications();
const { markDraftAsCorrected } = useTopicDraftCorrection();
const isUploading = ref(false);

const showAlert = ref(false);
const alertLoading = ref(false);
const selectedDraftId = ref(null);

const openConfirmAlert = (draftId) => {
    selectedDraftId.value = draftId;
    showAlert.value = true;
};

const handleDraftCorrected = async () => {
    if (!selectedDraftId.value || !topic.value?.id) return;

    alertLoading.value = true;
    try {
        await markDraftAsCorrected(topic.value.id, selectedDraftId.value);
        showSuccess('Borrador marcado como revisado');
        showAlert.value = false;
        drafts.value = await getTopicDrafts(topic.value.id);
    } catch (error) {
        console.error('Error marcando borrador como corregido:', error);
        showError('Error al marcar el borrador como revisado');
    } finally {
        alertLoading.value = false;
        selectedDraftId.value = null;
    }
};

const latestDraft = computed(() => {
    if (!drafts.value || drafts.value.length === 0) return null;
    return [...drafts.value].sort((a, b) => {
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
    if (!drafts.value || drafts.value.length === 0) return [];

    return [...drafts.value].sort((a, b) => {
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

const isTopicApproved = computed(() => {
    if (!topic.value) return false;
    return (
        topic.value.asesorApproved === 'approved' &&
        topic.value.directoraApproved === 'approved'
    );
});

watch(
    topic,
    (newTopic) => {
        if (newTopic) {
            updateTopicApprovalStatus(newTopic);
        }
    },
    { deep: true },
);

onMounted(async () => {
    const studentId = sessionStorage.getItem('userId');
    if (!studentId) {
        loading.value = false;
        return;
    }

    topic.value = await getActiveTopic(studentId);

    if (topic.value) {
        updateTopicApprovalStatus(topic.value);

        if (topic.value.drafts && topic.value.drafts.length > 0) {
            drafts.value = topic.value.drafts;
        } else {
            drafts.value = await getTopicDrafts(topic.value.id);
        }
    } else {
        await loadRejectedTopics(studentId);
    }
    loading.value = false;
});

async function setActiveTab(tab) {
    activeTab.value = tab;
    if (
        tab === 'rejected' &&
        rejectedTopics.value.length === 0 &&
        !rejectedTopicsLoading.value
    ) {
        const studentId = sessionStorage.getItem('userId');
        if (studentId) {
            await loadRejectedTopics(studentId);
        }
    }
}

async function loadRejectedTopics(studentId) {
    rejectedTopicsLoading.value = true;
    try {
        rejectedTopics.value = await getRejectedTopics(studentId);
    } catch (error) {
        console.error('Error loading rejected topics', error);
    } finally {
        rejectedTopicsLoading.value = false;
    }
}

function viewRejectedTopic(rejectedTopic) {
    selectedRejectedTopic.value = rejectedTopic;
    showRejectedDetailsModal.value = true;
}

function viewRejectedDocument(url) {
    if (!url) return;
    simplePdfModal.value = {
        visible: true,
        url: url,
    };
    showSimplePdfModal.value = true;
}

async function handleCreateTopic(formData) {
    topicLoading.value = true;
    isUploading.value = true;

    try {
        const studentId = sessionStorage.getItem('userId');

        const solicitudPath = `topics/${Date.now()}_solicitud_${
            formData.solicitudFile.name
        }`;
        const documentoPath = `topics/${Date.now()}_documento_${
            formData.documentoFile.name
        }`;

        const solicitudUpload = await uploadFile(
            solicitudPath,
            formData.solicitudFile,
        );
        const documentoUpload = await uploadFile(
            documentoPath,
            formData.documentoFile,
        );

        const solicitudUrl = await getPublicUrl(solicitudUpload.path);
        const documentoUrl = await getPublicUrl(documentoUpload.path);

        const topicData = {
            studentId,
            fullName: formData.fullName,
            career: formData.career,
            graduationDate: formData.graduationDate,
            modalidad: formData.modalidad,
            topicTitle: formData.topicTitle,
            topicDescription: formData.topicDescription || '',
            previousWork: formData.previousWork || '',
            solicitudFileUrl: solicitudUrl,
            documentoFileUrl: documentoUrl,
            asesor: null,
            especialidad: null,
            asesorApproved: 'pending',
            directoraApproved: 'pending',
        };

        topic.value = await createTopic(topicData);

        if (topic.value && topic.value.drafts) {
            drafts.value = topic.value.drafts;
        }

        showTopicModal.value = false;
    } catch (error) {
        alert('Error al crear el tema: ' + (error.message || error));
    } finally {
        topicLoading.value = false;
        isUploading.value = false;
    }
}

async function handleAddDraft({ title, description, file, fileName }) {
    if (!file) return;
    draftLoading.value = true;
    isUploading.value = true;

    try {
        const filePath = `topic-drafts/${Date.now()}_${fileName}`;
        const uploadResult = await uploadFile(filePath, file);
        const fileUrl = await getPublicUrl(uploadResult.path);

        const draft = {
            title,
            description,
            fileUrl,
            createdAt: new Date(),
            corrected: false,
        };

        await addTopicDraft({ topicId: topic.value.id, draft });
        drafts.value = await getTopicDrafts(topic.value.id);
        showDraftModal.value = false;
    } catch (error) {
        alert('Error al subir el tema: ' + (error.message || error));
    } finally {
        draftLoading.value = false;
        isUploading.value = false;
    }
}

function viewDocument(type) {
    if (type === 'solicitud') {
        if (!topic.value.solicitudFileUrl) {
            console.error('URL de carta de solicitud no disponible');
            return;
        }

        simplePdfModal.value = {
            visible: true,
            url: topic.value.solicitudFileUrl,
        };
        showSimplePdfModal.value = true;
    }
}

function openBookingLink() {
    window.open(
        'https://outlook.office.com/bookwithme/user/de847e5a63fc4f46a1552ca7223c7ee8@univalle.edu/meetingtype/cvj5n6E0LUqKwR0b3T4i9w2?anonymous&ismsaljsauthenabled&ep=mcard',
        '_blank',
    );
}

function openPdfModal(url) {
    const draft = drafts.value.find((d) => d.fileUrl === url);
    const isReadonly = draft ? draft.corrected === true : false;

    pdfModal.value = {
        visible: true,
        url,
        readonly: isReadonly,
    };
}

function closePdfModal() {
    pdfModal.value = { visible: false, url: '' };
}

function closeSimplePdfModal() {
    simplePdfModal.value = { visible: false, url: '' };
    showSimplePdfModal.value = false;
}

function getApprovalText(status) {
    switch (status) {
        case 'approved':
            return 'Aprobado';
        case 'rejected':
            return 'Rechazado';
        case 'pending':
        default:
            return 'Pendiente';
    }
}

function getApprovalClass(status) {
    switch (status) {
        case 'approved':
            return 'approved';
        case 'rejected':
            return 'rejected';
        case 'pending':
        default:
            return 'pending';
    }
}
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
    display: flex;
    justify-content: flex-start;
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
    gap: 0.5rem;
}

.document-icon {
    font-size: 1.5rem;
    color: #dc2626;
}

.document-name {
    font-weight: 500;
    color: #374151;
}

.drafts-section {
    margin-top: 2rem;
}

.drafts-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.upload-section {
    text-align: center;
    margin-top: 2rem;
    margin-bottom: 2rem;
}

.info-message {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 1.25rem;
    margin-top: 1rem;
    background: linear-gradient(135deg, #fbeaf3 0%, #f9fafb 100%);
    border: 1px solid #e2b4cf;
    border-radius: 12px;
    color: #8f3860;
    font-weight: 500;
    box-shadow: 0 2px 8px rgba(130, 33, 78, 0.08);
}

.info-message i {
    color: #82214e;
    font-size: 1.2rem;
}

.approved-message {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    padding: 2rem;
    background-color: #f0fdf4;
    border: 1px solid #bbf7d0;
    border-radius: 12px;
    margin-bottom: 2rem;
    text-align: center;
}

.success-icon {
    font-size: 3rem;
    color: #16a34a;
}

.approved-message p {
    color: #166534;
    font-size: 1.1rem;
    line-height: 1.6;
}

.drafts-list {
    display: grid;
    gap: 1rem;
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

.rejected-topics-list {
    display: grid;
    gap: 1rem;
}

.rejected-topic-card {
    background-color: #fff;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.rejected-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
}

.rejected-header h4 {
    margin: 0;
    color: #374151;
    font-size: 1.1rem;
}

.rejected-badge {
    background-color: #fee2e2;
    color: #dc2626;
    padding: 0.25rem 0.75rem;
    border-radius: 999px;
    font-size: 0.875rem;
    font-weight: 500;
}

.tabs-container {
    margin-bottom: 24px;
}

.tabs {
    display: flex;
    border-bottom: 1px solid #e5e7eb;
    margin-bottom: 20px;
}

.tab-button {
    padding: 12px 24px;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 16px;
    font-weight: 500;
    color: #6b7280;
    border-bottom: 3px solid transparent;
    transition: all 0.3s ease;
    position: relative;
    outline: none;
}

.tab-button:hover {
    color: var(--primary-color);
    background-color: #f8fafc;
}

.tab-button.active {
    color: var(--primary-color);
    border-bottom-color: var(--primary-color);
    background-color: #f8fafc;
    font-weight: 600;
}

.tab-button:focus {
    outline: none;
    box-shadow: none;
}
</style>
