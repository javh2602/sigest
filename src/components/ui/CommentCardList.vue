<template>
    <div
        v-for="annotation in annotations"
        :key="annotation.id"
        class="annotation-item area-annotation"
        :class="{
            'student-annotation': annotation.authorRole === 'Estudiante',
        }"
        @click="highlightAnnotation(annotation)">
        <div class="annotation-header-row">
            <span class="annotation-type-badge comment-badge">
                <i class="pi pi-comment"></i>
            </span>
            <div
                class="action-buttons"
                v-if="canEditAnnotation(annotation) && !readonly">
                <button
                    @click.stop="openConfirmDelete(annotation)"
                    class="btn-action btn-danger primary-button small-action-btn"
                    title="Eliminar"
                    style="
                        min-width: 1.8rem;
                        min-height: 1.8rem;
                        padding: 0.2rem 0.4rem;
                        font-size: 1rem;
                    "
                    :disabled="readonly">
                    <i class="pi pi-trash"></i>
                </button>
            </div>
        </div>
        <div class="annotation-author-info">
            <div class="annotation-author">
                {{ annotation.authorName || annotation.author }}
            </div>
            <div class="annotation-role">
                {{ annotation.authorRole || 'Usuario' }}
            </div>
        </div>
        <div class="annotation-comment">{{ annotation.comment }}</div>
        <div class="annotation-date">
            {{ formatDate(annotation.createdAt) }}
        </div>
    </div>
    <ConfirmDialog
        v-model:visible="showConfirmDialog"
        header="Confirmar eliminación"
        :message="'¿Está seguro de que desea eliminar este comentario?'"
        confirmLabel="Eliminar"
        confirmSeverity="danger"
        @confirm="confirmDelete"
        @cancel="cancelDelete" />
</template>

<script setup>
import { ref } from 'vue';
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue';

const props = defineProps({
    annotations: Array,
    readonly: Boolean,
    canEditAnnotation: Function,
    editAnnotation: Function,
    deleteAnnotationHandler: Function,
    highlightAnnotation: Function,
    formatDate: Function,
});

const showConfirmDialog = ref(false);
const annotationToDelete = ref(null);

function openConfirmDelete(annotation) {
    annotationToDelete.value = annotation;
    showConfirmDialog.value = true;
}

function confirmDelete() {
    if (annotationToDelete.value) {
        props.deleteAnnotationHandler(annotationToDelete.value);
    }
    showConfirmDialog.value = false;
    annotationToDelete.value = null;
}

function cancelDelete() {
    showConfirmDialog.value = false;
    annotationToDelete.value = null;
}
</script>

<style scoped>
.annotation-item {
    border-radius: 8px;
    padding: 12px;
    margin-bottom: 12px;
    cursor: pointer;
    transition: all 0.2s ease;
    word-wrap: break-word;
    overflow-wrap: break-word;
    box-sizing: border-box;
    border: 1.5px solid #f7e9b0;
    background: #fffbe6;
}

.annotation-item.area-annotation {
    border-left: 4px solid #ffe066;
    background: #fffbe6;
    border-color: #ffe066;
}

.annotation-item.area-annotation.student-annotation {
    border-left: 4px solid #4682b4;
    background: #e3eaf6;
    border-color: #b3c7e6;
}

.annotation-item:hover {
    background: #fff9d6;
    border-color: #ffe066;
    transform: translateX(-2px);
    box-shadow: 2px 2px 8px rgba(255, 224, 102, 0.08);
}
.annotation-item.area-annotation.student-annotation:hover {
    background: #f0f6fd;
    border-color: #4682b4;
    box-shadow: 2px 2px 8px rgba(70, 130, 180, 0.08);
}

.annotation-header-row {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    width: 100%;
}

.annotation-author-info {
    margin-bottom: 8px;
    padding: 6px 8px;
    background: #fffbe6;
    border-radius: 4px;
    border-left: 3px solid #ffe066;
}
.annotation-item.area-annotation.student-annotation .annotation-author-info {
    background: #e3eaf6;
    border-left: 3px solid #4682b4;
}

.annotation-type-badge {
    font-size: 11px;
    padding: 2px 6px;
    border-radius: 12px;
    font-weight: 500;
    text-transform: uppercase;
}

.area-badge {
    background: #fff3cd;
    color: #856404;
    border: 1px solid #ffc107;
}

.comment-badge {
    background: #ffe066;
    color: #b69100;
    border: 1px solid #ffe066;
}
.annotation-item.area-annotation.student-annotation .comment-badge {
    background: #b3c7e6;
    color: #4682b4;
    border: 1px solid #4682b4;
}

.annotation-author {
    font-weight: bold;
    color: #b69100;
    font-size: 14px;
    margin-bottom: 2px;
}
.annotation-item.area-annotation.student-annotation .annotation-author {
    color: #4682b4;
}

.annotation-role {
    font-size: 12px;
    color: #b69100;
    font-style: italic;
    opacity: 0.7;
}
.annotation-item.area-annotation.student-annotation .annotation-role {
    color: #4682b4;
    opacity: 0.7;
}

.annotation-comment {
    color: #333;
    font-size: 14px;
    margin-bottom: 6px;
    word-wrap: break-word;
    word-break: break-word;
    overflow-wrap: break-word;
    line-height: 1.4;
    max-width: 100%;
}

.annotation-date {
    font-size: 12px;
    color: #888;
}

.small-action-btn {
    border-radius: 7px !important;
    font-size: 1rem !important;
    min-width: 1.8rem !important;
    min-height: 1.8rem !important;
    padding: 0.2rem 0.4rem !important;
}
</style>
