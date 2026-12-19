<template>
    <div class="defense-view">
        <PageHeader title="DEFENSA PÚBLICA" :breadcrumb="breadcrumbItems" />

        <Card>
            <template #content>
                <div class="defense-content">
                    <template v-if="loading">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            Cargando...
                        </div>
                    </template>
                    <template v-else-if="!defenseData">
                        <div class="no-data-section">
                            <h3>Información no encontrada</h3>
                            <p>
                                No se pudo encontrar la información de la
                                defensa pública solicitada.
                            </p>
                        </div>
                    </template>
                    <template v-else>
                        <div class="defense-layout">
                            <h3 class="defense-title">
                                {{ defenseData.topicTitle }}
                            </h3>

                            <div class="defense-info-grid">
                                <div class="defense-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ defenseData.fullName }}
                                </div>
                                <div class="defense-info-item">
                                    <strong>Carrera:</strong>
                                    {{ defenseData.career }}
                                </div>
                                <div class="defense-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ defenseData.modalidad }}
                                </div>
                                <div class="defense-info-item">
                                    <strong>Tutor:</strong>
                                    {{ defenseData.tutor }}
                                </div>
                                <div
                                    v-if="defenseData.tribunal1"
                                    class="defense-info-item">
                                    <strong>Tribunal 1:</strong>
                                    {{ defenseData.tribunal1 }}
                                </div>
                                <div
                                    v-if="defenseData.tribunal2"
                                    class="defense-info-item">
                                    <strong>Tribunal 2:</strong>
                                    {{ defenseData.tribunal2 }}
                                </div>
                            </div>

                            <div
                                v-if="isTribunalDetailView"
                                class="approval-status-section">
                                <h4>Estado de Aprobaciones</h4>
                                <div class="approval-status-grid">
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Tribunal 1:</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getTribunalApprovalClass(
                                                    defenseData.defensaTribunal1Approved ||
                                                        'pending',
                                                )
                                            ">
                                            {{
                                                getTribunalApprovalText(
                                                    defenseData.defensaTribunal1Approved ||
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
                                                getTribunalApprovalClass(
                                                    defenseData.defensaTribunal2Approved ||
                                                        'pending',
                                                )
                                            ">
                                            {{
                                                getTribunalApprovalText(
                                                    defenseData.defensaTribunal2Approved ||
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
                                        {{
                                            defenseData.publicDefenseDate
                                                ? formatDate(
                                                      defenseData.publicDefenseDate,
                                                  )
                                                : 'Sin agendar'
                                        }}
                                    </p>
                                    <Button
                                        v-if="canSchedulePublicDefenseDate"
                                        label="Agendar Defensa Pública"
                                        icon="pi pi-calendar"
                                        class="p-button button-form"
                                        @click="openScheduleModal" />
                                </div>
                                <p
                                    v-if="
                                        isSecretaryView &&
                                        !defenseData.publicDefenseDate &&
                                        !scheduleRequirementsMet
                                    "
                                    class="section-description">
                                    Para agendar la fecha, primero deben estar
                                    completos los documentos requeridos.
                                </p>
                            </div>

                            <div
                                v-if="defenseData.apDocFinalTutorUrl"
                                class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        class="document-item"
                                        @click="
                                            viewDocument(
                                                defenseData.apDocFinalTutorUrl,
                                            )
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
                                </div>
                            </div>

                            <div
                                v-if="isTribunalDetailView"
                                class="drafts-section">
                                <h4>Historial</h4>

                                <div
                                    v-if="sortedTribunalDrafts.length"
                                    class="drafts-list">
                                    <DraftCard
                                        v-for="draft in sortedTribunalDrafts"
                                        :key="draft.id"
                                        :draft="draft"
                                        :canMarkAsCorrected="false"
                                        :isTribunal="true"
                                        @view-pdf="openTribunalDraftPdf" />
                                </div>

                                <div v-else class="no-drafts-message">
                                    <i class="pi pi-info-circle"></i>
                                    Aún no hay documentos revisados por
                                    tribunales.
                                </div>
                            </div>

                            <div
                                v-if="canApproveDefense && canEditFromThisView"
                                class="approval-action"
                                style="margin-top: 1rem">
                                <Button
                                    label="Aprobar Defensa"
                                    icon="pi pi-check"
                                    class="p-button-success advisor-approve-btn"
                                    @click="showApproveAlert = true"
                                    :loading="approveAlertLoading" />
                            </div>

                            <div
                                v-if="defenseData.status === 'defended'"
                                class="notification-section">
                                <h4>Notificar al Estudiante</h4>
                                <div class="notification-content">
                                    <div class="student-info">
                                        <p>
                                            <strong>Estudiante:</strong>
                                            {{ defenseData.fullName }}
                                        </p>
                                        <p>
                                            <strong>Correo:</strong>
                                            {{
                                                studentEmail || 'No disponible'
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
                        </div>
                    </template>
                </div>
            </template>
        </Card>

        <Dialog
            v-model:visible="showPdfModal"
            modal
            header="Documento"
            :style="{ width: '90vw', height: '90vh' }"
            :maximizable="true">
            <SimplePdfViewer
                v-if="currentPdfUrl"
                :pdfUrl="currentPdfUrl"
                :readonly="true" />
        </Dialog>

        <Dialog
            v-if="isSecretaryView"
            v-model:visible="showScheduleModal"
            modal
            header="Agendar Defensa Pública"
            :style="{ width: '30rem', maxWidth: '96vw' }">
            <div class="schedule-modal-content">
                <label for="public-defense-date"
                    >Fecha de Defensa Pública</label
                >
                <input
                    id="public-defense-date"
                    v-model="selectedDefenseDate"
                    type="date"
                    class="date-input" />
                <div class="modal-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showScheduleModal = false"
                        :disabled="isSavingDefenseDate" />
                    <Button
                        label="Guardar"
                        class="button-form"
                        @click="handleSavePublicDefenseDate"
                        :loading="isSavingDefenseDate"
                        :disabled="
                            isSavingDefenseDate || !selectedDefenseDate
                        " />
                </div>
            </div>
        </Dialog>

        <Alert
            v-if="canEditFromThisView"
            v-model:visible="showApproveAlert"
            title="Confirmar Aprobación de Defensa"
            message="¿Está seguro de que desea aprobar esta defensa? Una vez aprobada, la defensa será completada."
            severity="success"
            confirmLabel="Aprobar Defensa"
            cancelLabel="Cancelar"
            :loading="approveAlertLoading"
            @confirm="handleApproveDefense" />
    </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
    doc,
    getDoc,
    updateDoc,
    Timestamp,
    collection,
    query,
    where,
    getDocs,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import PageHeader from '@/components/ui/PageHeader.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import Alert from '@/components/ui/Alert.vue';
import { formatDate } from '@/utils/dateUtils';
import { useNotifications } from '@/composables/useNotifications';

const route = useRoute();
const router = useRouter();
const { showSuccess, showError } = useNotifications();

const defenseId = computed(() => route.params.id);
const defenseData = ref(null);
const tribunalDrafts = ref([]);
const loading = ref(true);
const studentEmail = ref('');
const canEditFromThisView = false;
const isSecretaryView = computed(() => route.path.startsWith('/secretary'));
const isTribunalDetailView = computed(() =>
    route.path.includes('/public-defense-tribunal/'),
);
const showScheduleModal = ref(false);
const selectedDefenseDate = ref('');
const isSavingDefenseDate = ref(false);

const showPdfModal = ref(false);
const currentPdfUrl = ref('');

const showApproveAlert = ref(false);
const approveAlertLoading = ref(false);

const breadcrumbItems = computed(() => {
    let baseRoute = '/secretary/public-defenses';
    if (route.path.startsWith('/coordinator')) {
        baseRoute = '/coordinator/public-defenses';
    } else if (route.path.startsWith('/directora')) {
        baseRoute = '/directora/public-defenses';
    }

    return [
        { label: 'Defensas Públicas', route: baseRoute },
        { label: 'Detalles de la Defensa' },
    ];
});

const scheduleRequirementsMet = computed(() => {
    return !!defenseData.value?.apDocFinalTutorUrl;
});

const canApproveDefense = computed(() => {
    return (
        defenseData.value?.status === 'pending' &&
        !!defenseData.value?.apDocFinalTutorUrl
    );
});

const sortedTribunalDrafts = computed(() => {
    if (!tribunalDrafts.value?.length) return [];

    return [...tribunalDrafts.value].sort((a, b) => {
        const dateA = a.createdAt?.toDate
            ? a.createdAt.toDate()
            : new Date(a.createdAt || 0);
        const dateB = b.createdAt?.toDate
            ? b.createdAt.toDate()
            : new Date(b.createdAt || 0);
        return dateB - dateA;
    });
});

const canSchedulePublicDefenseDate = computed(
    () =>
        isSecretaryView.value &&
        scheduleRequirementsMet.value &&
        !!defenseData.value?.topicId &&
        !defenseData.value?.publicDefenseDate,
);

const getDateInputValue = (value) => {
    if (!value) return '';

    const dateObj = value?.toDate ? value.toDate() : new Date(value);
    if (Number.isNaN(dateObj.getTime())) return '';

    const year = dateObj.getFullYear();
    const month = `${dateObj.getMonth() + 1}`.padStart(2, '0');
    const day = `${dateObj.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const fetchTopicScheduleByStudent = async (studentId) => {
    if (!studentId) {
        return { topicId: null, publicDefenseDate: null };
    }

    const topicsRef = collection(db, 'topics');
    const q = query(topicsRef, where('studentId', '==', studentId));
    const topicSnap = await getDocs(q);

    if (topicSnap.empty) {
        return { topicId: null, publicDefenseDate: null };
    }

    const activeTopic = topicSnap.docs.find(
        (topicDoc) => topicDoc.data().status === 'active',
    );
    const selectedTopicDoc = activeTopic || topicSnap.docs[0];
    const topicData = selectedTopicDoc.data();

    return {
        topicId: selectedTopicDoc.id,
        publicDefenseDate: topicData.publicDefenseDate || null,
    };
};

const openScheduleModal = () => {
    selectedDefenseDate.value = getDateInputValue(
        defenseData.value?.publicDefenseDate,
    );
    showScheduleModal.value = true;
};

const handleSavePublicDefenseDate = async () => {
    if (!defenseData.value?.topicId) {
        showError('No se encontró el tema asociado para guardar la fecha.');
        return;
    }

    if (!selectedDefenseDate.value) {
        showError('Selecciona una fecha de defensa pública.');
        return;
    }

    isSavingDefenseDate.value = true;

    try {
        const topicRef = doc(db, 'topics', defenseData.value.topicId);
        const parts = selectedDefenseDate.value.split('-');
        const localDate = new Date(
            parseInt(parts[0]),
            parseInt(parts[1]) - 1,
            parseInt(parts[2]),
        );
        await updateDoc(topicRef, {
            publicDefenseDate: Timestamp.fromDate(localDate),
            updatedAt: Timestamp.now(),
        });

        defenseData.value.publicDefenseDate = localDate;
        showScheduleModal.value = false;
        showSuccess('Fecha de defensa pública registrada exitosamente.');
    } catch (error) {
        console.error('Error al guardar fecha de defensa pública:', error);
        showError('Error al guardar la fecha de defensa pública.');
    } finally {
        isSavingDefenseDate.value = false;
    }
};

const fetchDefenseData = async () => {
    try {
        loading.value = true;
        const publicDefenseRef = doc(db, 'publicDefenses', defenseId.value);
        const profileDefenseRef = doc(
            db,
            'publicDefenseProfiles',
            defenseId.value,
        );

        let defenseSnap = await getDoc(publicDefenseRef);

        if (!defenseSnap.exists()) {
            defenseSnap = await getDoc(profileDefenseRef);
        }

        if (defenseSnap.exists()) {
            const data = defenseSnap.data();
            const topicSchedule = await fetchTopicScheduleByStudent(
                data.studentId,
            );

            let tribunal1 = null;
            let tribunal2 = null;
            if (data.studentId) {
                try {
                    const tribunalsRef = collection(db, 'profileTribunals');
                    const q = query(
                        tribunalsRef,
                        where('studentId', '==', data.studentId),
                        where('status', '==', 'active'),
                    );
                    const tribunalSnap = await getDocs(q);
                    if (!tribunalSnap.empty) {
                        const tribunalData = tribunalSnap.docs[0].data();
                        tribunal1 = tribunalData.tribunal1 || null;
                        tribunal2 = tribunalData.tribunal2 || null;
                    }

                    const usersRef = collection(db, 'users');
                    const userQuery = query(
                        usersRef,
                        where('__name__', '==', data.studentId),
                    );
                    const userSnap = await getDocs(userQuery);
                    if (!userSnap.empty) {
                        studentEmail.value =
                            userSnap.docs[0].data().email || '';
                    }
                } catch (e) {
                    console.error('Error obteniendo datos adicionales:', e);
                }
            }

            defenseData.value = {
                id: defenseSnap.id,
                fullName: data.fullName || 'Sin estudiante',
                topicTitle: data.topicTitle || 'Sin título',
                career: data.career || 'Sin carrera',
                modalidad: data.modalidad || 'Sin modalidad',
                tutor: data.tutor || 'Sin tutor',
                studentId: data.studentId || null,
                topicId: topicSchedule.topicId,
                tribunal1,
                tribunal2,
                status: data.status || 'pending',
                createdAt: data.createdAt?.toDate?.() || null,
                defendedAt: data.defendedAt?.toDate?.() || null,
                publicDefenseDate:
                    topicSchedule.publicDefenseDate?.toDate?.() ||
                    topicSchedule.publicDefenseDate ||
                    null,
                cartaAprobacionTutorUrl: data.cartaAprobacionTutorUrl || null,
                cartaAprobacionTribunal1Url:
                    data.cartaAprobacionTribunal1Url || null,
                cartaAprobacionTribunal2Url:
                    data.cartaAprobacionTribunal2Url || null,
                formulario4Url: data.formulario4Url || null,
                documentoFinalUrl: data.documentoFinalUrl || null,
                cartaSuficienciaUrl: data.cartaSuficienciaUrl || null,
                formulario4FinalUrl: data.formulario4FinalUrl || null,
                apDocFinalTutorUrl: data.apDocFinalTutorUrl || null,
                apDocFinalTribunalUrl: data.apDocFinalTribunalUrl || null,
                defensaAprobadoUrl: data.defensaAprobadoUrl || null,
                defensaGeneralStatus: data.defensaGeneralStatus || 'pending',
                defensaTribunal1Approved:
                    data.defensaTribunal1Approved || 'pending',
                defensaTribunal2Approved:
                    data.defensaTribunal2Approved || 'pending',
            };

            if (isTribunalDetailView.value) {
                const draftsRef = collection(
                    db,
                    'publicDefenseTribunalSubmissions',
                );
                const draftsQuery = query(
                    draftsRef,
                    where('publicDefenseId', '==', defenseSnap.id),
                );
                const draftsSnap = await getDocs(draftsQuery);
                tribunalDrafts.value = draftsSnap.docs.map((docSnap) => ({
                    id: docSnap.id,
                    ...docSnap.data(),
                }));
            } else {
                tribunalDrafts.value = [];
            }
        } else {
            defenseData.value = null;
            tribunalDrafts.value = [];
        }
    } catch (error) {
        console.error('Error fetching defense data:', error);
        defenseData.value = null;
        tribunalDrafts.value = [];
    } finally {
        loading.value = false;
    }
};

const sendNotificationEmail = () => {
    try {
        const outlookUrl = 'https://outlook.office365.com/mail/inbox';
        window.open(outlookUrl, '_blank');
        showSuccess('Redirigiendo a Outlook para notificar al Estudiante...');
    } catch (error) {
        console.error('Error al abrir Outlook:', error);
        showError('Error al abrir Outlook');
    }
};

const viewDocument = (url) => {
    if (!url) {
        showError('No hay documento disponible');
        return;
    }
    currentPdfUrl.value = url;
    showPdfModal.value = true;
};

const openTribunalDraftPdf = (url) => {
    viewDocument(url);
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

const getTribunalApprovalClass = (status) => {
    switch (status) {
        case 'approved':
            return 'approved';
        case 'rejected':
            return 'rejected';
        default:
            return 'pending';
    }
};

const getTribunalApprovalText = (status) => {
    switch (status) {
        case 'approved':
            return 'Aprobado';
        case 'rejected':
            return 'Rechazado';
        default:
            return 'Pendiente';
    }
};

const handleApproveDefense = async () => {
    if (!canEditFromThisView) {
        showError('La edición solo está habilitada desde Seguimientos.');
        return;
    }

    approveAlertLoading.value = true;

    try {
        const defenseRef = doc(db, 'publicDefenses', defenseId.value);

        await updateDoc(defenseRef, {
            status: 'defended',
            defendedAt: new Date(),
        });

        showSuccess('Defensa aprobada exitosamente');

        showApproveAlert.value = false;
        await fetchDefenseData();
    } catch (error) {
        console.error('Error al aprobar defensa:', error);
        showError('Error al aprobar la defensa');
    } finally {
        approveAlertLoading.value = false;
    }
};

onMounted(() => {
    fetchDefenseData();
});
</script>

<style scoped>
.defense-view {
    padding: 24px;
}

.defense-content {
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

.no-data-section {
    text-align: center;
}

.no-data-section h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.no-data-section p {
    color: #6b7280;
    font-size: 1.1rem;
    margin-bottom: 2rem;
}

.defense-layout {
    text-align: left;
}

.defense-title {
    font-size: 2rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 2rem;
    text-align: center;
}

.defense-info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
    padding: 1.5rem;
    background-color: #f9fafb;
    border-radius: 12px;
}

.defense-info-item {
    font-size: 1.08rem;
    color: #374151;
}

.defense-info-item strong {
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
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    border-radius: 10px;
    background-color: #f9fafb;
    border: 1px solid #e5e7eb;
}

.schedule-info p {
    margin: 0;
    color: #374151;
}

.schedule-modal-content {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.schedule-modal-content label {
    font-weight: 600;
    color: #374151;
}

.date-input {
    padding: 0.6rem 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 0.95rem;
}

.modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    margin-top: 0.25rem;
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

.documents-section {
    margin-bottom: 2rem;
}

.documents-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.section-description {
    color: #6b7280;
    margin-bottom: 1rem;
    font-size: 0.95rem;
}

.drafts-section {
    margin-top: 1.5rem;
}

.drafts-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.drafts-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.no-drafts-message {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 1rem;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background-color: #f9fafb;
    color: #6b7280;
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

.student-info {
    flex: 1;
}

.student-info p {
    margin: 0.5rem 0;
    color: #6b4757;
    font-size: 1rem;
}

.student-info strong {
    color: #8f3860;
    margin-right: 0.5rem;
}

.notify-btn {
    flex-shrink: 0;
    background: linear-gradient(135deg, #82214e 0%, #a83862 100%);
    border: none;
    padding: 0.75rem 1.5rem;
    font-weight: 600;
    transition: all 0.3s ease;
}

.notify-btn:hover {
    background: linear-gradient(135deg, #a83862 0%, #82214e 100%);
    box-shadow: 0 4px 12px rgba(130, 33, 78, 0.3);
    transform: translateY(-2px);
}

.info-message {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 1.25rem;
    margin: 1rem 0;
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
    flex-shrink: 0;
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

.approval-action {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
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

.form-field input[type='file'] {
    padding: 0.5rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    cursor: pointer;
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
    .defense-info-grid {
        grid-template-columns: 1fr;
    }

    .documents-grid {
        grid-template-columns: 1fr;
    }

    .notification-content {
        flex-direction: column;
        align-items: stretch;
    }

    .notify-btn {
        width: 100%;
    }
}
</style>
