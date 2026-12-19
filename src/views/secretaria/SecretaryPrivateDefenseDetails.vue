<template>
    <div class="defense-view">
        <PageHeader title="DEFENSA PRIVADA" :breadcrumb="breadcrumbItems" />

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
                                defensa privada solicitada.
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
                                                    defenseData.status,
                                                )
                                            ">
                                            {{
                                                getDefenseStatusText(
                                                    defenseData.status,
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
                                        {{
                                            defenseData.privateDefenseDate
                                                ? formatDate(
                                                      defenseData.privateDefenseDate,
                                                  )
                                                : 'Sin agendar'
                                        }}
                                    </p>
                                    <Button
                                        v-if="canSchedulePrivateDefenseDate"
                                        label="Agendar Defensa Privada"
                                        icon="pi pi-calendar"
                                        class="p-button button-form"
                                        @click="openScheduleModal" />
                                </div>
                                <p
                                    v-if="
                                        isSecretaryView &&
                                        !defenseData.privateDefenseDate &&
                                        !hasAllDocuments
                                    "
                                    class="section-description">
                                    Para agendar la fecha, primero deben estar
                                    completos los documentos.
                                </p>
                            </div>

                            <p
                                v-if="
                                    !hasAllDocuments &&
                                    defenseData.status === 'pending'
                                "
                                class="info-message">
                                <i class="pi pi-info-circle"></i>
                                El estudiante aún no ha completado los
                                documentos. Faltan: Carta de Aprobación del
                                Tutor, Carta de Aprobación de Tribunales y/o
                                Borrador.
                            </p>

                            <p
                                v-if="
                                    hasAllDocuments &&
                                    defenseData.status === 'pending' &&
                                    !defenseData.actaDefensaUrl
                                "
                                class="info-message">
                                <i class="pi pi-info-circle"></i>
                                El estudiante ha completado todos los documentos
                                requeridos. Puede subir el acta de defensa
                                privada.
                            </p>

                            <div
                                v-if="hasAnyDocument"
                                class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        v-if="
                                            defenseData.cartaAprobacionTutorUrl
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument(
                                                defenseData.cartaAprobacionTutorUrl,
                                            )
                                        "
                                        v-tooltip="'Ver documento'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta Ap. Borrador Tutor</span
                                            >
                                        </div>
                                    </div>

                                    <div
                                        v-if="
                                            defenseData.cartaAprobacionTribunal1Url
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument(
                                                defenseData.cartaAprobacionTribunal1Url,
                                            )
                                        "
                                        v-tooltip="'Ver documento'"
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
                                            defenseData.cartaAprobacionTribunal2Url
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument(
                                                defenseData.cartaAprobacionTribunal2Url,
                                            )
                                        "
                                        v-tooltip="'Ver documento'"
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
                                        v-if="defenseData.borradorUrl"
                                        class="document-item"
                                        @click="
                                            viewDocument(
                                                defenseData.borradorUrl,
                                            )
                                        "
                                        v-tooltip="'Ver documento'"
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

                            <div
                                v-if="defenseData.actaDefensaPrivadaUrl || defenseData.borradorFinalUrl"
                                class="documents-section">
                                <h4>Acta de Defensa Privada</h4>
                                <div class="documents-grid">
                                    <div
                                        v-if="defenseData.actaDefensaPrivadaUrl"
                                        class="document-item"
                                        @click="
                                            viewDocument(
                                                defenseData.actaDefensaPrivadaUrl,
                                            )
                                        "
                                        v-tooltip="
                                            'Ver acta de defensa privada'
                                        "
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Acta de Defensa Privada</span
                                            >
                                        </div>
                                    </div>

                                    <div
                                        v-if="defenseData.borradorFinalUrl"
                                        class="document-item"
                                        @click="
                                            viewDocument(
                                                defenseData.borradorFinalUrl,
                                            )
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

                            <div
                                v-if="
                                    canEditFromThisView &&
                                    defenseData.status === 'pending' &&
                                    hasAllDocuments &&
                                    !defenseData.actaDefensaPrivadaUrl
                                "
                                class="documents-section">
                                <div class="documents-grid">
                                    <div class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Acta de Defensa Privada"
                                            class="p-button button-form"
                                            @click="showActaModal = true" />
                                    </div>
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
            v-if="canEditFromThisView"
            v-model:visible="showActaModal"
            modal
            header="Subir Acta de Defensa Privada"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="closeActaModal">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube el acta de defensa privada firmada en formato PDF.
                </p>
                <div class="form-field">
                    <label for="actaFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="actaFile"
                            ref="actaFileInput"
                            type="file"
                            accept="application/pdf"
                            @change="onActaFileSelected" />
                        <span
                            v-if="selectedActaFile"
                            class="file-name-display"
                            >{{ selectedActaFile.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="closeActaModal"
                        :disabled="isUploadingActa" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadActa"
                        :disabled="!selectedActaFile || isUploadingActa"
                        :loading="isUploadingActa" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-if="isSecretaryView"
            v-model:visible="showScheduleModal"
            modal
            header="Agendar Defensa Privada"
            :style="{ width: '30rem', maxWidth: '96vw' }">
            <div class="schedule-modal-content">
                <label for="private-defense-date"
                    >Fecha de Defensa Privada</label
                >
                <input
                    id="private-defense-date"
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
                        @click="handleSavePrivateDefenseDate"
                        :loading="isSavingDefenseDate"
                        :disabled="
                            isSavingDefenseDate || !selectedDefenseDate
                        " />
                </div>
            </div>
        </Dialog>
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
import { formatDate } from '@/utils/dateUtils';
import { useNotifications } from '@/composables/useNotifications';
import { useFirebaseStorage } from '@/composables/useFirebaseStorage';

const route = useRoute();
const router = useRouter();
const { showSuccess, showError } = useNotifications();
const { uploadFile, getPublicUrl } = useFirebaseStorage();

const defenseId = computed(() => route.params.id);
const defenseData = ref(null);
const loading = ref(true);
const isSecretaryView = computed(() => route.path.startsWith('/secretary'));
const canEditFromThisView = computed(() => isSecretaryView.value);
const showScheduleModal = ref(false);
const selectedDefenseDate = ref('');
const isSavingDefenseDate = ref(false);

const showActaModal = ref(false);
const selectedActaFile = ref(null);
const actaFileInput = ref(null);
const isUploadingActa = ref(false);

const showPdfModal = ref(false);
const currentPdfUrl = ref('');

const breadcrumbItems = computed(() => {
    let baseRoute = '/secretary/private-defenses';
    if (route.path.startsWith('/coordinator')) {
        baseRoute = '/coordinator/private-defenses';
    } else if (route.path.startsWith('/directora')) {
        baseRoute = '/directora/private-defenses';
    }

    return [
        { label: 'Defensas Privadas', route: baseRoute },
        { label: 'Detalles de la Defensa' },
    ];
});

const hasAnyDocument = computed(() => {
    return (
        defenseData.value?.cartaAprobacionTutorUrl ||
        defenseData.value?.cartaAprobacionTribunal1Url ||
        defenseData.value?.cartaAprobacionTribunal2Url ||
        defenseData.value?.borradorUrl
    );
});

const hasAllDocuments = computed(() => {
    return (
        defenseData.value?.cartaAprobacionTutorUrl &&
        defenseData.value?.cartaAprobacionTribunal1Url &&
        defenseData.value?.cartaAprobacionTribunal2Url &&
        defenseData.value?.borradorUrl
    );
});

const canSchedulePrivateDefenseDate = computed(
    () =>
        isSecretaryView.value &&
        hasAllDocuments.value &&
        !!defenseData.value?.topicId &&
        !defenseData.value?.privateDefenseDate,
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
        return { topicId: null, privateDefenseDate: null };
    }

    const topicsRef = collection(db, 'topics');
    const q = query(topicsRef, where('studentId', '==', studentId));
    const topicSnap = await getDocs(q);

    if (topicSnap.empty) {
        return { topicId: null, privateDefenseDate: null };
    }

    const activeTopic = topicSnap.docs.find(
        (topicDoc) => topicDoc.data().status === 'active',
    );
    const selectedTopicDoc = activeTopic || topicSnap.docs[0];
    const topicData = selectedTopicDoc.data();

    return {
        topicId: selectedTopicDoc.id,
        privateDefenseDate: topicData.privateDefenseDate || null,
    };
};

const openScheduleModal = () => {
    selectedDefenseDate.value = getDateInputValue(
        defenseData.value?.privateDefenseDate,
    );
    showScheduleModal.value = true;
};

const handleSavePrivateDefenseDate = async () => {
    if (!defenseData.value?.topicId) {
        showError('No se encontró el tema asociado para guardar la fecha.');
        return;
    }

    if (!selectedDefenseDate.value) {
        showError('Selecciona una fecha de defensa privada.');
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
            privateDefenseDate: Timestamp.fromDate(localDate),
            updatedAt: Timestamp.now(),
        });

        defenseData.value.privateDefenseDate = localDate;
        showScheduleModal.value = false;
        showSuccess('Fecha de defensa privada registrada exitosamente.');
    } catch (error) {
        console.error('Error al guardar fecha de defensa privada:', error);
        showError('Error al guardar la fecha de defensa privada.');
    } finally {
        isSavingDefenseDate.value = false;
    }
};

const fetchDefenseData = async () => {
    try {
        loading.value = true;
        const defenseRef = doc(db, 'privateDefenses', defenseId.value);
        const defenseSnap = await getDoc(defenseRef);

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
                } catch (e) {
                    console.error('Error obteniendo tribunales:', e);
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
                tribunal1: tribunal1,
                tribunal2: tribunal2,
                status: data.status || 'pending',
                createdAt: data.createdAt?.toDate?.() || null,
                defendedAt: data.defendedAt?.toDate?.() || null,
                privateDefenseDate:
                    topicSchedule.privateDefenseDate?.toDate?.() ||
                    topicSchedule.privateDefenseDate ||
                    null,
                cartaAprobacionTutorUrl: data.cartaAprobacionTutorUrl || null,
                cartaAprobacionTribunal1Url:
                    data.cartaAprobacionTribunal1Url || null,
                cartaAprobacionTribunal2Url:
                    data.cartaAprobacionTribunal2Url || null,
                formulario3Url: data.formulario3Url || null,
                borradorUrl: data.borradorUrl || null,
                borradorAprobadoDappUrl: data.borradorAprobadoDappUrl || null,
                formulario3ResubidoUrl: data.formulario3ResubidoUrl || null,
                actaDefensaPrivadaUrl: data.actaDefensaPrivadaUrl || null,
                borradorFinalUrl: data.borradorFinalUrl || null,
            };
        } else {
            defenseData.value = null;
        }
    } catch (error) {
        console.error('Error fetching defense data:', error);
        defenseData.value = null;
    } finally {
        loading.value = false;
    }
};

const onActaFileSelected = (event) => {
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
        selectedActaFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedActaFile.value = null;
        event.target.value = '';
    }
};

const clearActaFile = () => {
    selectedActaFile.value = null;
    if (actaFileInput.value) {
        actaFileInput.value.value = '';
    }
};

const closeActaModal = () => {
    showActaModal.value = false;
    clearActaFile();
};

const handleUploadActa = async () => {
    if (!selectedActaFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingActa.value = true;

    try {
        const fileName = `${Date.now()}_acta_defensa_privada_${
            selectedActaFile.value.name
        }`;
        const filePath = `private-defenses/${fileName}`;

        const uploadResult = await uploadFile(filePath, selectedActaFile.value);
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(db, 'privateDefenses', defenseId.value);
        await updateDoc(defenseRef, {
            actaDefensaPrivadaUrl: fileUrl,
            status: 'defended',
            defendedAt: new Date(),
        });

        showSuccess('Acta de defensa privada subida exitosamente');

        closeActaModal();

        await fetchDefenseData();
    } catch (error) {
        console.error('Error al subir acta:', error);
        showError('Error al subir el acta de defensa privada');
    } finally {
        isUploadingActa.value = false;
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
    margin-bottom: 1.5rem;
    font-size: 0.95rem;
    line-height: 1.5;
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
}
</style>
