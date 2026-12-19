<template>
    <div class="secretaria-students">
        <PageHeader title="PROYECTO DE GRADO" :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="project-content">
                    <template v-if="loading">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            Cargando...
                        </div>
                    </template>
                    <template v-else-if="!project">
                        <h3>No tienes proyecto asignado</h3>
                        <p>
                            Aún no has sido asignado a un tutor para tu
                            proyecto.
                        </p>
                    </template>
                    <template v-else>
                        <div class="project-layout">
                            <h3 class="project-title">
                                {{ project.title }}
                            </h3>
                            <div class="project-info-row">
                                <div class="project-info-item left">
                                    <strong>Estudiante:</strong>
                                    {{ studentName }}
                                </div>
                                <div class="project-info-item right">
                                    <strong>Tutor:</strong> {{ tutorName }}
                                </div>
                            </div>
                            <div class="project-description-row">
                                <p class="project-description">
                                    {{ project.description }}
                                </p>
                            </div>
                        </div>
                        <div style="margin-top: 2.5rem; text-align: left">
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
                        <template
                            v-if="
                                latestDraft && latestDraft.corrected === false
                            ">
                            <DraftCard
                                :draft="latestDraft"
                                @view-pdf="openPdfModal" />
                        </template>
                        <template v-else>
                            <div style="margin-top: 2rem; color: #888">
                                No hay borradores pendientes de corrección.
                            </div>
                        </template>
                        <Dialog
                            v-model:visible="showDraftModal"
                            modal
                            :header="'Subir Documento'"
                            :style="{ width: '32rem', maxWidth: '98vw' }"
                            @hide="() => (showDraftModal = false)">
                            <ProjectDraftForm
                                :visible="showDraftModal"
                                :loading="draftLoading || isUploading"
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
                                :projectId="project.id"
                                :draftId="pdfModal.url"
                                :readonly="latestDraft?.corrected === true" />
                        </Dialog>
                    </template>
                </div>
            </template>
        </Card>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import ProjectDraftForm from '@/components/forms/ProjectDraftForm.vue';
import PdfViewer from '@/components/ui/PdfViewer.vue';
import DraftCard from '@/components/ui/DraftCard.vue';
import {
    getProjectByStudentId,
    addProjectDraft,
    getProjectDrafts,
} from '@/composables/useProjects';
import { getUserById } from '@/composables/useUsers';
import { useFirebaseStorage } from '@/composables/useFirebaseStorage';

const breadcrumbItems = ref([{ label: 'Proyecto' }]);
const project = ref(null);
const loading = ref(true);
const studentName = ref('');
const tutorName = ref('');
const showDraftModal = ref(false);
const draftLoading = ref(false);
const drafts = ref([]);
import { computed } from 'vue';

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
const pdfModal = ref({ visible: false, url: '' });
const { uploadFile, getPublicUrl } = useFirebaseStorage();
const isUploading = ref(false);

onMounted(async () => {
    const studentId = sessionStorage.getItem('userId');
    if (!studentId) {
        loading.value = false;
        return;
    }
    project.value = await getProjectByStudentId(studentId);
    if (project.value) {
        const student = await getUserById(project.value.studentId);
        const tutor = await getUserById(project.value.tutorId);
        studentName.value = student ? student.fullName : 'Desconocido';
        tutorName.value = tutor ? tutor.fullName : 'Desconocido';
        drafts.value = await getProjectDrafts(project.value.id);
    }
    loading.value = false;
});

async function handleAddDraft({ title, description, file, fileName }) {
    if (!file) return;
    draftLoading.value = true;
    isUploading.value = true;
    try {
        const filePath = `drafts/${Date.now()}_${fileName}`;
        const uploadResult = await uploadFile(filePath, file);
        const fileUrl = await getPublicUrl(uploadResult.path);
        const draft = {
            title,
            description,
            fileUrl,
            createdAt: new Date(),
            corrected: false,
        };
        await addProjectDraft({ projectId: project.value.id, draft });
        drafts.value = await getProjectDrafts(project.value.id);
        showDraftModal.value = false;
    } catch (e) {
        alert('Error al subir el borrador: ' + (e.message || e));
    } finally {
        draftLoading.value = false;
        isUploading.value = false;
    }
}

function openPdfModal(url) {
    pdfModal.value = { visible: true, url };
}

function closePdfModal() {
    pdfModal.value = { visible: false, url: '' };
}
</script>

<style scoped>
.project-content {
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

.students-content {
    padding: 2rem;
    text-align: center;
}

.students-content h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.students-content p {
    color: #6b7280;
    font-size: 1.1rem;
}

.project-layout {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    margin-top: 0;
    margin-bottom: 2rem;
    width: 100%;
}
.project-title {
    font-size: 2rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 1.2rem;
    text-align: center;
}
.project-info-row {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
    width: 100%;
    max-width: 100%;
    margin-bottom: 0.5rem;
    padding: 0 2vw;
    box-sizing: border-box;
}
.project-info-item {
    font-size: 1.08rem;
    color: #374151;
    min-width: 180px;
    flex: 0 0 auto;
}
.project-info-item.left {
    text-align: left;
}
.project-info-item.right {
    text-align: right;
}
.project-info-item strong {
    color: #1f2937;
    font-weight: 600;
}
.project-description-row {
    width: 100%;
    margin: 0 0 1.5rem 0;
    padding: 0 2vw;
    box-sizing: border-box;
}
.project-description {
    font-size: 1.15rem;
    color: #6b7280;
    line-height: 1.6;
    margin: 0;
    width: 100%;
    text-align: left;
}
@media (max-width: 900px) {
    .project-info-row,
    .project-description-row {
        padding: 0 1vw;
    }
}
@media (max-width: 600px) {
    .project-info-row {
        flex-direction: column;
        align-items: stretch;
        gap: 0.5rem;
        padding: 0 2vw;
    }
    .project-info-item.left,
    .project-info-item.right {
        text-align: left;
    }
    .project-description-row {
        padding: 0 2vw;
    }
}

.students-content {
    padding: 2rem;
    text-align: center;
}

.students-content h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.students-content p {
    color: #6b7280;
    font-size: 1.1rem;
}

.project-data {
    margin-top: 1.5rem;
    font-size: 1.1rem;
    color: #374151;
    line-height: 1.6;
}
.project-data strong {
    color: #1f2937;
    font-weight: 600;
}

.drafts-list {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    justify-content: center;
    margin-top: 2rem;
    width: 100%;
}
.main-draft-card.institutional-card {
    width: 100%;
    max-width: 540px;
    background: var(--surface-0);
    border: 2px solid var(--primary-color);
    border-radius: 20px;
    box-shadow:
        0 8px 32px rgba(130, 33, 78, 0.1),
        0 2px 8px rgba(130, 33, 78, 0.07);
    padding: 1rem;
    margin: 1rem auto;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    position: relative;
    transition: box-shadow 0.2s;
    justify-content: center;
    color: var(--primary-text);
}
@media (max-width: 700px) {
    .main-draft-card.institutional-card {
        max-width: 98vw;
        padding: 1.2rem 0.7rem 1rem 0.7rem;
    }
}
.main-draft-card.institutional-card:hover {
    box-shadow:
        0 12px 36px rgba(130, 33, 78, 0.16),
        0 4px 16px rgba(130, 33, 78, 0.1);
}
.draft-header,
.draft-label-row {
    display: block;
    font-size: 1rem;
    color: var(--primary-text);
    margin-bottom: 1rem;
}
.draft-header span,
.draft-label-row span {
    display: inline;
    font-weight: normal;
}
.draft-title {
    font-weight: 700;
    font-size: 1.25rem;
    letter-spacing: 0.01em;
}
.draft-label-row {
    width: 100%;
    display: flex;
    align-items: flex-start;
    gap: 0.7rem;
    margin-bottom: 1.2rem;
}
.draft-desc {
    font-size: 1.08rem;
    font-weight: 500;
    margin-top: 0.1rem;
    word-break: break-word;
}
.draft-status-badge {
    display: inline-flex;
    align-items: center;
    font-size: 0.98rem;
    font-weight: 600;
    border-radius: 12px;
    padding: 0.25em 0.9em 0.25em 0.7em;
    margin-top: 1.5rem;
    gap: 0.5em;
    box-shadow: 0 1px 3px rgba(130, 33, 78, 0.07);
    transition:
        background 0.2s,
        color 0.2s;
    width: fit-content;
}
.draft-status-badge.corrected {
    background: #d1fae5;
    color: #059669;
    border: 1.5px solid #059669;
}
.warning-badge {
    background: #fffbe6;
    color: #b69100;
    border: 1.5px solid #ffe066;
}
.draft-desc {
    color: #374151;
    font-size: 1.08rem;
    margin-bottom: 1.1rem;
    margin-top: 0.2rem;
    width: 100%;
    word-break: break-word;
}
.draft-date {
    font-size: 1.02rem;
    color: #64748b;
    margin-bottom: 1.1rem;
    display: flex;
    align-items: center;
    gap: 0.5em;
}
.draft-actions {
    margin-top: auto;
    width: 100%;
    display: flex;
    justify-content: flex-end;
}
.ver-pdf-btn.primary-button {
    background: var(--primary-color) !important;
    color: #fff !important;
    border-radius: 12px !important;
    font-weight: 600;
    box-shadow: 0 2px 8px rgba(130, 33, 78, 0.1);
    border: none !important;
    padding: 0.5em 1.5em !important;
    transition: background 0.2s;
}
.ver-pdf-btn.primary-button:hover {
    background: var(--primary-color-dark) !important;
}
</style>
