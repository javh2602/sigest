<template>
    <div class="tribunal-view">
        <PageHeader title="TRIBUNAL DE PERFIL" :breadcrumb="breadcrumbItems" />

        <Card>
            <template #content>
                <div class="tribunal-content">
                    <template v-if="loading">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            Cargando...
                        </div>
                    </template>
                    <template v-else-if="!tribunalData">
                        <div class="no-data-section">
                            <h3>Información no encontrada</h3>
                            <p>
                                No se pudo encontrar la información del tribunal
                                solicitado.
                            </p>
                        </div>
                    </template>
                    <template v-else>
                        <div class="tribunal-layout">
                            <h3 class="tribunal-title">
                                {{ tribunalData.topicTitle }}
                            </h3>

                            <div class="tribunal-info-grid">
                                <div class="tribunal-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ tribunalData.fullName }}
                                </div>
                                <div class="tribunal-info-item">
                                    <strong>Carrera:</strong>
                                    {{ tribunalData.career }}
                                </div>
                                <div class="tribunal-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ tribunalData.modalidad }}
                                </div>
                                <div class="tribunal-info-item">
                                    <strong>Fecha de Asignación:</strong>
                                    {{
                                        formatDate(
                                            tribunalData.tribunalsAssignedAt
                                        )
                                    }}
                                </div>
                                <div class="tribunal-info-item">
                                    <strong>Fecha de Vencimiento:</strong>
                                    {{
                                        formatDate(tribunalData.expirationDate)
                                    }}
                                </div>
                            </div>

                            <div class="approval-status-section">
                                <h4>Estado de Aprobaciones</h4>
                                <div class="approval-status-grid">
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Tribunal 1 ({{
                                                tribunalData.tribunal1
                                            }}):</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getApprovalClass(
                                                    tribunalData.tribunal1Approved
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    tribunalData.tribunal1Approved
                                                )
                                            }}
                                        </span>
                                    </div>
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Tribunal 2 ({{
                                                tribunalData.tribunal2
                                            }}):</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getApprovalClass(
                                                    tribunalData.tribunal2Approved
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    tribunalData.tribunal2Approved
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="
                                    tribunalData.generalStatus === 'pending' &&
                                    tribunalesInfo
                                "
                                class="notification-section">
                                <h4>Notificar a Tribunales</h4>
                                <div class="notification-content">
                                    <div class="tribunales-info">
                                        <div class="tribunal-info-block">
                                            <p>
                                                <strong>Tribunal 1:</strong>
                                                {{ tribunalData.tribunal1 }}
                                            </p>
                                            <p>
                                                <strong>Correo:</strong>
                                                {{
                                                    tribunalesInfo.tribunal1Email ||
                                                    'No disponible'
                                                }}
                                            </p>
                                        </div>
                                        <div class="tribunal-info-block">
                                            <p>
                                                <strong>Tribunal 2:</strong>
                                                {{ tribunalData.tribunal2 }}
                                            </p>
                                            <p>
                                                <strong>Correo:</strong>
                                                {{
                                                    tribunalesInfo.tribunal2Email ||
                                                    'No disponible'
                                                }}
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        label="Enviar Notificación a Tribunales"
                                        icon="pi pi-envelope"
                                        class="primary-button notify-btn"
                                        @click="notifyTribunales" />
                                </div>
                            </div>

                            <div
                                v-if="
                                    tribunalData.perfilAprobadoUrl ||
                                    tribunalData.formulario2Url ||
                                    tribunalData.respaldoDappUrl
                                "
                                class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        v-if="tribunalData.perfilAprobadoUrl"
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
                                        v-if="tribunalData.formulario2Url"
                                        class="document-item"
                                        @click="viewDocument('formulario2')"
                                        v-tooltip="'Ver formulario 2'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Formulario 2</span
                                            >
                                        </div>
                                    </div>

                                    <div
                                        v-if="
                                            tribunalData.fechaEnvioBorradorDaap
                                        "
                                        class="document-item"
                                        style="cursor: default">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-calendar document-icon"></i>
                                            <span class="document-name"
                                                >Fecha Envío:
                                                {{
                                                    formatDate(
                                                        tribunalData.fechaEnvioBorradorDaap
                                                    )
                                                }}</span
                                            >
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="tribunalData.generalStatus === 'approved'"
                                class="approved-message">
                                <div class="success-icon">
                                    <i class="pi pi-check-circle"></i>
                                </div>
                                <p>
                                    <strong
                                        >Perfil Aprobado por Ambos
                                        Tribunales</strong
                                    ><br />
                                    <span v-if="tribunalData.generalApprovedAt">
                                        Fecha de Aprobación General:
                                        {{
                                            formatDate(
                                                tribunalData.generalApprovedAt
                                            )
                                        }}
                                    </span>
                                </p>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </Card>

        <Dialog
            v-model:visible="showPdfModal"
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
            @hide="closePdfModal">
            <SimplePdfViewer v-if="pdfModal.url" :pdfUrl="pdfModal.url" />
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
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/firebase/config';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import Tooltip from 'primevue/tooltip';
import PageHeader from '@/components/ui/PageHeader.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import { formatDate } from '@/utils/dateUtils';
import { useNotifications } from '@/composables/useNotifications';

const route = useRoute();
const { showSuccess, showError } = useNotifications();
const tribunalId = computed(() => route.params.id);

const tribunalData = ref(null);
const tribunalesInfo = ref(null);
const loading = ref(true);

const showPdfModal = ref(false);
const pdfModal = ref({ visible: false, url: '' });
const showImageModal = ref(false);
const imageModal = ref({ visible: false, url: '' });
const imageZoom = ref('fit');

const breadcrumbItems = computed(() => {
    const baseRoute = route.path.startsWith('/coordinator')
        ? '/coordinator/tribunals'
        : '/secretary/tribunals';

    return [
        { label: 'Tribunales', route: baseRoute },
        { label: 'Detalles del Tribunal' },
    ];
});

const fetchTribunalData = async () => {
    try {
        loading.value = true;
        const tribunalRef = doc(db, 'profileTribunals', tribunalId.value);
        const tribunalSnap = await getDoc(tribunalRef);

        if (tribunalSnap.exists()) {
            const data = tribunalSnap.data();

            let studentName = 'Sin estudiante';
            if (data.studentId) {
                try {
                    const studentRef = doc(db, 'users', data.studentId);
                    const studentSnap = await getDoc(studentRef);
                    if (studentSnap.exists()) {
                        const studentData = studentSnap.data();
                        studentName =
                            studentData.fullName ||
                            studentData.name ||
                            'Sin nombre';
                    }
                } catch (e) {
                    console.error('Error obteniendo estudiante:', e);
                }
            }

            tribunalData.value = {
                id: tribunalSnap.id,
                profileId: data.profileId,
                studentId: data.studentId,
                fullName: studentName,
                topicTitle: data.topicTitle || 'Sin título',
                career: data.career || 'Sin carrera',
                modalidad: data.modalidad || 'Sin modalidad',
                tribunal1: data.tribunal1 || 'Sin asignar',
                tribunal2: data.tribunal2 || 'Sin asignar',
                tribunal1Id: data.tribunal1Id,
                tribunal2Id: data.tribunal2Id,
                tribunal1Approved: data.tribunal1Approved || 'pending',
                tribunal2Approved: data.tribunal2Approved || 'pending',
                tribunal1ApprovedAt:
                    data.tribunal1ApprovedAt?.toDate?.() || null,
                tribunal2ApprovedAt:
                    data.tribunal2ApprovedAt?.toDate?.() || null,
                generalStatus: data.generalStatus || 'pending',
                tribunalsAssignedAt:
                    data.tribunalsAssignedAt?.toDate?.() || null,
                generalApprovedAt: data.generalApprovedAt?.toDate?.() || null,
                expirationDate: data.expirationDate?.toDate?.() || null,
                perfilAprobadoUrl: data.perfilAprobadoUrl || null,
                formulario2Url: data.formulario2Url || null,
                respaldoDappUrl: data.respaldoDappUrl || null,
            };

            await fetchTribunalesEmails(data.tribunal1Id, data.tribunal2Id);
        } else {
            tribunalData.value = null;
        }
    } catch (error) {
        console.error('Error fetching tribunal data:', error);
        tribunalData.value = null;
    } finally {
        loading.value = false;
    }
};

const fetchTribunalesEmails = async (tribunal1Id, tribunal2Id) => {
    try {
        let tribunal1Email = 'No disponible';
        let tribunal2Email = 'No disponible';

        if (tribunal1Id) {
            const tribunal1Ref = doc(db, 'users', tribunal1Id);
            const tribunal1Snap = await getDoc(tribunal1Ref);
            if (tribunal1Snap.exists()) {
                tribunal1Email = tribunal1Snap.data().email || 'No disponible';
            }
        }

        if (tribunal2Id) {
            const tribunal2Ref = doc(db, 'users', tribunal2Id);
            const tribunal2Snap = await getDoc(tribunal2Ref);
            if (tribunal2Snap.exists()) {
                tribunal2Email = tribunal2Snap.data().email || 'No disponible';
            }
        }

        tribunalesInfo.value = {
            tribunal1Email,
            tribunal2Email,
        };
    } catch (error) {
        console.error('Error obteniendo correos de tribunales:', error);
        tribunalesInfo.value = {
            tribunal1Email: 'No disponible',
            tribunal2Email: 'No disponible',
        };
    }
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

const notifyTribunales = () => {
    try {
        const outlookUrl = 'https://outlook.office365.com/mail/inbox';
        window.open(outlookUrl, '_blank');
        showSuccess(
            'Redirigiendo a Outlook para notificar a los Tribunales...'
        );
    } catch (error) {
        console.error('Error al abrir Outlook:', error);
        showError('Error al abrir Outlook');
    }
};

function viewDocument(type) {
    let url = '';
    if (type === 'perfilAprobado') {
        url = tribunalData.value.perfilAprobadoUrl;
        if (!url) {
            showError('No hay perfil aprobado disponible');
            return;
        }
        pdfModal.value = {
            visible: true,
            url,
        };
        showPdfModal.value = true;
    } else if (type === 'formulario2') {
        url = tribunalData.value.formulario2Url;
        if (!url) {
            showError('No hay formulario 2 disponible');
            return;
        }
        pdfModal.value = {
            visible: true,
            url,
        };
        showPdfModal.value = true;
    } else if (type === 'respaldoDapp') {
        url = tribunalData.value.respaldoDappUrl;
        if (!url) {
            showError('No hay respaldo DAPP disponible');
            return;
        }
        imageModal.value = {
            visible: true,
            url,
        };
        showImageModal.value = true;
    }
}

function closePdfModal() {
    pdfModal.value = {
        visible: false,
        url: '',
    };
    showPdfModal.value = false;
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

onMounted(() => {
    fetchTribunalData();
});
</script>

<style scoped>
.tribunal-view {
    padding: 24px;
}

.tribunal-content {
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

.tribunal-layout {
    text-align: left;
}

.tribunal-title {
    font-size: 2rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 2rem;
    text-align: center;
}

.tribunal-info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
    padding: 1.5rem;
    background-color: #f9fafb;
    border-radius: 12px;
}

.tribunal-info-item {
    font-size: 1.08rem;
    color: #374151;
}

.tribunal-info-item strong {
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
}

.notification-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2rem;
}

.tribunales-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.tribunal-info-block {
    padding: 1rem;
    background-color: rgba(255, 255, 255, 0.7);
    border-radius: 8px;
    border-left: 3px solid var(--primary-color);
}

.tribunal-info-block p {
    margin: 0.5rem 0;
    color: #475569;
    font-size: 1rem;
}

.tribunal-info-block strong {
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

.document-icon.pi-image {
    color: var(--primary-color);
}

.document-name {
    color: #374151;
    font-weight: 500;
}

@media (max-width: 768px) {
    .tribunal-info-grid {
        grid-template-columns: 1fr;
    }

    .approval-status-grid {
        grid-template-columns: 1fr;
    }

    .notification-content {
        flex-direction: column;
        align-items: flex-start;
    }

    .notify-btn {
        width: 100%;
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
