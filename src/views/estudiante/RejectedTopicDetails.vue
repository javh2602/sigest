<template>
    <div class="topic-view">
        <PageHeader title="TEMA RECHAZADO" :breadcrumb="breadcrumbItems" />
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
                        <div class="no-topic-section">
                            <h3>Tema no encontrado</h3>
                            <p>
                                No se pudo encontrar la información del tema
                                solicitado.
                            </p>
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
                                    {{ formatDate(topic.graduationDate) }}
                                </div>
                                <div class="topic-info-item">
                                    <strong>Asesor:</strong>
                                    {{ topic.asesor || 'No asignado' }}
                                </div>
                                <div
                                    v-if="topic.fechaAsignacion"
                                    class="topic-info-item">
                                    <strong>Fecha de Asignación:</strong>
                                    {{ formatDate(topic.fechaAsignacion) }}
                                </div>
                                <div
                                    v-if="topic.fechaVencimiento"
                                    class="topic-info-item">
                                    <strong>Fecha de Vencimiento:</strong>
                                    {{ formatDate(topic.fechaVencimiento) }}
                                </div>
                            </div>

                            <div
                                v-if="topic.rejectionReason"
                                class="rejection-reason-section">
                                <h4>Motivo del Rechazo</h4>
                                <p
                                    v-if="topic.rejectedBy"
                                    class="rejected-by-text">
                                    <strong>Rechazado por:</strong>
                                    {{ topic.rejectedBy }}
                                </p>
                                <p class="rejection-reason-text">
                                    {{ topic.rejectionReason }}
                                </p>
                            </div>

                            <div class="drafts-section">
                                <h4>Historial</h4>
                                <div
                                    v-if="drafts && drafts.length > 0"
                                    class="drafts-list">
                                    <DraftCard
                                        v-for="(draft, index) in drafts"
                                        :key="draft.id"
                                        :draft="draft"
                                        :index="index"
                                        :isLatest="index === drafts.length - 1"
                                        :readonly="true"
                                        :isTopicContext="true"
                                        @view-pdf="
                                            (pdfUrl) => viewPdf(pdfUrl, draft)
                                        " />
                                </div>
                                <div v-else class="no-drafts-message">
                                    <i class="pi pi-info-circle"></i>
                                    <p>No hay borradores en el historial.</p>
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
            :dismissableMask="true"
            @hide="closePdfModal">
            <PdfViewer
                v-if="pdfModal.url"
                :pdfUrl="pdfModal.url"
                :topicId="topic?.id"
                :draftId="pdfModal.draftId"
                :readonly="pdfModal.readonly" />
        </Dialog>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import Card from 'primevue/card';
import Dialog from 'primevue/dialog';
import PageHeader from '@/components/ui/PageHeader.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import { formatDate } from '@/utils/dateUtils';
import { getDoc, doc } from 'firebase/firestore';
import { db } from '@/firebase/config';

const route = useRoute();

const topicId = computed(() => route.params.id);

const topic = ref(null);
const drafts = ref([]);
const loading = ref(true);

const showPdfModal = ref(false);
const pdfModal = ref({
    visible: false,
    url: '',
    readonly: true,
    draftId: null,
});

const breadcrumbItems = computed(() => [
    { label: 'Tema', route: '/students/topic' },
    { label: 'Detalles del Tema Rechazado' },
]);

const fetchTopic = async () => {
    try {
        const topicRef = doc(db, 'topics', topicId.value);
        const topicDoc = await getDoc(topicRef);

        if (topicDoc.exists()) {
            const topicData = { id: topicDoc.id, ...topicDoc.data() };
            topic.value = topicData;

            if (topicData.drafts && topicData.drafts.length > 0) {
                drafts.value = topicData.drafts;
            }
        } else {
            console.error('Tema no encontrado');
        }
    } catch (error) {
        console.error('Error cargando tema:', error);
    } finally {
        loading.value = false;
    }
};

const viewPdf = (pdfUrl, draft) => {
    const draftId = draft?.id || pdfUrl;

    pdfModal.value = {
        visible: true,
        url: pdfUrl,
        readonly: true,
        draftId: draftId,
    };
    showPdfModal.value = true;
};

const closePdfModal = () => {
    pdfModal.value = {
        visible: false,
        url: '',
        readonly: true,
        draftId: null,
    };
    showPdfModal.value = false;
};

onMounted(async () => {
    await fetchTopic();
});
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

.approval-status {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    border-radius: 999px;
    font-size: 0.875rem;
    font-weight: 600;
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

.rejection-reason-section {
    margin-bottom: 2rem;
}

.rejection-reason-section h4 {
    color: #dc2626;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.rejected-by-text {
    color: #991b1b;
    font-size: 0.95rem;
    margin-bottom: 0.5rem;
}

.rejection-reason-text {
    color: #991b1b;
    line-height: 1.6;
    padding: 1rem;
    background-color: #fef2f2;
    border-radius: 8px;
    border-left: 4px solid #dc2626;
    font-style: italic;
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
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
}

@media (max-width: 1024px) {
    .drafts-list {
        grid-template-columns: 1fr;
    }
}
</style>
