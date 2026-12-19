<template>
    <div class="history-view">
        <PageHeader title="Historial de Borradores" />
        <div class="drafts-list">
            <template v-if="filteredDrafts.length">
                <DraftCard
                    v-for="draft in filteredDrafts"
                    :key="draft.id"
                    :draft="draft"
                    @view-pdf="() => openPdfModal(draft)" />
            </template>
            <template v-else>
                <p>No hay borradores en el historial.</p>
            </template>
        </div>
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
                v-if="pdfModal.draft"
                :pdfUrl="pdfModal.draft.fileUrl"
                :projectId="projectId"
                :draftId="pdfModal.draft.fileUrl"
                :readonly="true" />
        </Dialog>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import Dialog from 'primevue/dialog';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import {
    getProjectDrafts,
    getProjectByStudentId,
} from '@/composables/useProjects';

const drafts = ref([]);
const pdfModal = ref({ visible: false, draft: null });
const projectId = ref(null);

const filteredDrafts = computed(() => {
    return drafts.value.filter((draft) => draft.corrected === true);
});

onMounted(async () => {
    const studentId = sessionStorage.getItem('userId');
    if (!studentId) return;

    const project = await getProjectByStudentId(studentId);
    if (project) {
        projectId.value = project.id;
        const allDrafts = await getProjectDrafts(project.id);
        drafts.value = allDrafts.filter((draft) => draft.corrected !== false);
    }
});

function openPdfModal(draft) {
    pdfModal.value = { visible: true, draft };
}

function closePdfModal() {
    pdfModal.value = { visible: false, draft: null };
}
</script>

<style scoped>
.history-view {
    padding: 2rem;
}
.drafts-list {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    justify-content: center;
    margin-top: 2rem;
}
</style>
