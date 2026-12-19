<template>
    <div class="pdf-viewer-container">
        <div class="pdf-toolbar">
            <div class="page-info">
                <span>Página {{ currentPage }} de {{ totalPages }}</span>
            </div>
            <div class="pdf-actions">
                <button
                    class="pdf-action-btn"
                    @click="downloadPdf"
                    title="Descargar PDF">
                    <i class="pi pi-download"></i>
                    <span>Descargar</span>
                </button>
                <button
                    class="pdf-action-btn"
                    @click="printPdf"
                    title="Imprimir PDF">
                    <i class="pi pi-print"></i>
                    <span>Imprimir</span>
                </button>
            </div>
        </div>

        <div ref="container" class="pdf-container"></div>

        <CommentForm
            v-if="showAnnotationPopup && !readonly"
            :show="showAnnotationPopup && !readonly"
            :popupStyle="popupStyle"
            :modelValue="annotationText"
            :loading="annotationLoading"
            @update:modelValue="(val) => (annotationText = val)"
            @save="onSaveAnnotation"
            @cancel="cancelAnnotation" />

        <div class="annotations-sidebar">
            <h3>Comentarios ({{ annotations.length }})</h3>
            <CommentCardList
                v-if="annotations.length > 0"
                :annotations="annotations"
                :readonly="readonly"
                :canEditAnnotation="canEditAnnotation"
                :editAnnotation="undefined"
                :deleteAnnotationHandler="deleteAnnotationHandler"
                :highlightAnnotation="highlightAnnotation"
                :formatDate="formatDate" />
            <div v-else class="no-comments-message">
                <p>No hay comentarios</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import CommentForm from './CommentForm.vue';
import CommentCardList from './CommentCardList.vue';
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import './pdfViewer.css';
import {
    addAnnotationToDraft,
    getAnnotationsForDraft,
    deleteAnnotation,
    updateAnnotation,
} from '@/composables/useAnnotations';
import {
    addAnnotationToTopicDraft,
    getAnnotationsForTopicDraft,
    deleteTopicAnnotation,
    updateTopicAnnotation,
    addAnnotationToProfileDraft,
    getAnnotationsForProfileDraft,
    deleteProfileAnnotation,
    updateProfileAnnotation,
    addAnnotationToProfileTribunalDraft,
    getAnnotationsForProfileTribunalDraft,
    deleteProfileTribunalAnnotation,
    updateProfileTribunalAnnotation,
} from '@/services/annotationService';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

import { usePermissions } from '@/composables/usePermissions';
import { useAuth } from '@/composables/useAuth';
const props = defineProps({
    pdfUrl: {
        type: String,
        required: true,
    },
    projectId: {
        type: String,
        required: false,
    },
    topicId: {
        type: String,
        required: false,
    },
    profileId: {
        type: String,
        required: false,
    },
    profileTribunalId: {
        type: String,
        required: false,
    },
    draftId: {
        type: String,
        required: true,
    },
    readonly: { type: Boolean, default: false },
});

const { userRole } = usePermissions();
const { getCurrentUser } = useAuth();

const container = ref(null);
const annotationText = ref('');
const annotations = ref([]);
const showAnnotationPopup = ref(false);
const popupStyle = ref({});
const currentPage = ref(1);
const totalPages = ref(0);
const pdfDocument = ref(null);
const savedAnnotations = ref([]);
const currentUser = ref(null);
const annotationLoading = ref(false);

const isDrawing = ref(false);
const startPoint = ref(null);
const currentRect = ref(null);
const selectionRect = ref(null);

onMounted(() => {
    currentUser.value = getCurrentUser();

    if (!currentUser.value) {
        console.warn('No hay datos de usuario disponibles');
    } else {
        console.log('Usuario cargado desde composable:', currentUser.value);
    }

    if (props.pdfUrl) {
        loadPdf();
        loadAnnotations();
        setupScrollTracking();
    }
});

watch(
    () => props.pdfUrl,
    (newUrl) => {
        if (newUrl) {
            loadPdf();
            loadAnnotations();
        }
    }
);

watch(
    () => currentUser.value,
    (newUser) => {
        console.log('Usuario cambió:', newUser);
    },
    { deep: true }
);

onUnmounted(() => {
    document.removeEventListener('mousedown', handleMouseDown);
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
    if (container.value) {
        container.value.removeEventListener('scroll', updateCurrentPage);
    }
});

function setupScrollTracking() {
    if (container.value) {
        container.value.addEventListener('scroll', updateCurrentPage);
    }
}

function updateCurrentPage() {
    if (!container.value || totalPages.value === 0) return;

    const scrollTop = container.value.scrollTop;
    const pages = container.value.querySelectorAll('.page');

    for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const pageTop = page.offsetTop;
        const pageBottom = pageTop + page.offsetHeight;

        if (scrollTop >= pageTop - 100 && scrollTop < pageBottom - 100) {
            currentPage.value = i + 1;
            break;
        }
    }
}

async function loadPdf() {
    const loadingTask = pdfjsLib.getDocument(props.pdfUrl);
    const pdf = await loadingTask.promise;

    pdfDocument.value = pdf;
    totalPages.value = pdf.numPages;
    currentPage.value = 1;

    container.value.innerHTML = '';

    const containerWidth = container.value.clientWidth - 40;
    const targetWidth = containerWidth * 0.8;

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);

        const baseViewport = page.getViewport({ scale: 1.0 });
        const scale = targetWidth / baseViewport.width;

        const viewport = page.getViewport({ scale: scale });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
            canvasContext: context,
            viewport: viewport,
        };
        await page.render(renderContext).promise;

        const pageContainer = document.createElement('div');
        pageContainer.classList.add('page');
        pageContainer.style.position = 'relative';
        pageContainer.style.width = viewport.width + 'px';
        pageContainer.style.height = viewport.height + 'px';
        pageContainer.style.marginBottom = '20px';
        pageContainer.style.border = '1px solid #ddd';
        pageContainer.appendChild(canvas);

        const drawingLayer = document.createElement('div');
        drawingLayer.classList.add('drawing-layer');
        drawingLayer.style.position = 'absolute';
        drawingLayer.style.left = '0px';
        drawingLayer.style.top = '0px';
        drawingLayer.style.width = viewport.width + 'px';
        drawingLayer.style.height = viewport.height + 'px';
        drawingLayer.style.pointerEvents = 'auto';
        drawingLayer.style.cursor = 'crosshair';
        drawingLayer.setAttribute('data-page', pageNum);
        pageContainer.appendChild(drawingLayer);

        container.value.appendChild(pageContainer);
    }

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    setTimeout(() => {
        setupScrollTracking();

        if (savedAnnotations.value && savedAnnotations.value.length > 0) {
            applyPersistentHighlights();
        }

        updateCurrentPage();
    }, 500);
}

async function loadAnnotations() {
    if (props.profileId) {
        annotations.value = await getAnnotationsForProfileDraft(
            props.profileId,
            props.draftId
        );
    } else if (props.profileTribunalId) {
        annotations.value = await getAnnotationsForProfileTribunalDraft(
            props.profileTribunalId,
            props.draftId
        );
    } else if (props.topicId) {
        annotations.value = await getAnnotationsForTopicDraft(
            props.topicId,
            props.draftId
        );
    } else {
        annotations.value = await getAnnotationsForDraft({
            projectId: props.projectId,
            draftId: props.draftId,
        });
    }

    savedAnnotations.value = annotations.value;

    nextTick(() => {
        setTimeout(() => {
            applyPersistentHighlights();
        }, 500);
    });
}

function handleMouseDown(event) {
    if (
        props.readonly ||
        (userRole.value !== 'Estudiante' &&
            userRole.value !== 'Docente' &&
            userRole.value !== 'Coordinadora' &&
            userRole.value !== 'Directora')
    )
        return;

    const drawingLayer = event.target.closest('.drawing-layer');
    if (!drawingLayer) return;

    cancelAnnotation();

    event.preventDefault();
    isDrawing.value = true;

    const rect = drawingLayer.getBoundingClientRect();
    startPoint.value = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        page: parseInt(drawingLayer.getAttribute('data-page')),
        pageElement: drawingLayer.parentElement,
    };

    createSelectionRect(startPoint.value);
}

function handleMouseMove(event) {
    if (!isDrawing.value || !startPoint.value || !currentRect.value) return;

    const rect = startPoint.value.pageElement.getBoundingClientRect();
    const currentX = event.clientX - rect.left;
    const currentY = event.clientY - rect.top;

    const left = Math.min(startPoint.value.x, currentX);
    const top = Math.min(startPoint.value.y, currentY);
    const width = Math.abs(currentX - startPoint.value.x);
    const height = Math.abs(currentY - startPoint.value.y);

    currentRect.value.style.left = left + 'px';
    currentRect.value.style.top = top + 'px';
    currentRect.value.style.width = width + 'px';
    currentRect.value.style.height = height + 'px';
}

function handleMouseUp(event) {
    if (!isDrawing.value || !startPoint.value || !currentRect.value) return;

    isDrawing.value = false;

    const width = parseInt(currentRect.value.style.width);
    const height = parseInt(currentRect.value.style.height);

    if (width < 10 || height < 10) {
        removeCurrentRect();
        return;
    }

    selectionRect.value = {
        x: parseInt(currentRect.value.style.left),
        y: parseInt(currentRect.value.style.top),
        width: width,
        height: height,
        page: startPoint.value.page,
        pageElement: startPoint.value.pageElement,
    };

    currentRect.value.style.backgroundColor = 'rgba(0, 123, 255, 0.3)';
    currentRect.value.style.border = '2px solid #007bff';

    showAnnotationPopup.value = true;

    const containerRect = container.value.getBoundingClientRect();
    const pageRect = startPoint.value.pageElement.getBoundingClientRect();

    let top =
        pageRect.top + selectionRect.value.y + selectionRect.value.height + 10;
    let left = pageRect.left + selectionRect.value.x;

    const popupWidth = 350;
    const popupHeight = 300;

    if (top + popupHeight > window.innerHeight - 20) {
        top = pageRect.top + selectionRect.value.y - popupHeight - 10;
        if (top < 60) {
            top = Math.max(60, (window.innerHeight - popupHeight) / 2);
        }
    }

    const availableWidth = window.innerWidth - 320;
    if (left + popupWidth > availableWidth) {
        left = availableWidth - popupWidth - 10;
    }
    left = Math.max(10, left);

    popupStyle.value = {
        position: 'fixed',
        top: top + 'px',
        left: left + 'px',
        zIndex: 1002,
    };
}

function createSelectionRect(startPoint) {
    const rect = document.createElement('div');
    rect.style.position = 'absolute';
    rect.style.left = startPoint.x + 'px';
    rect.style.top = startPoint.y + 'px';
    rect.style.width = '0px';
    rect.style.height = '0px';
    rect.style.backgroundColor = 'rgba(0, 123, 255, 0.2)';
    rect.style.border = '1px dashed #007bff';
    rect.style.pointerEvents = 'none';
    rect.style.zIndex = '100';
    rect.setAttribute('data-selection-rect', 'true');

    startPoint.pageElement.appendChild(rect);
    currentRect.value = rect;
}

function removeCurrentRect() {
    if (currentRect.value) {
        currentRect.value.remove();
        currentRect.value = null;
    }
    selectionRect.value = null;
    startPoint.value = null;
}

function cancelAnnotation() {
    removeCurrentRect();

    showAnnotationPopup.value = false;
    annotationText.value = '';
    isDrawing.value = false;
}

function onSaveAnnotation(val) {
    annotationText.value = val;
    saveAnnotation();
}

async function saveAnnotation() {
    console.log('=== INICIANDO GUARDADO DE ANOTACIÓN ===');
    console.log('Texto de anotación:', annotationText.value);

    if (
        props.readonly ||
        (userRole.value !== 'Estudiante' &&
            userRole.value !== 'Docente' &&
            userRole.value !== 'Coordinadora' &&
            userRole.value !== 'Directora')
    )
        return;

    if (!annotationText.value.trim()) {
        console.log('Texto vacío, cancelando guardado');
        return;
    }

    annotationLoading.value = true;

    const userFromAuth = getCurrentUser();

    if (!userFromAuth) {
        alert(
            'No se pudo obtener la información del usuario. Por favor, recarga la página.'
        );
        console.error('Usuario no disponible desde composable');
        return;
    }

    if (!userFromAuth.fullName || !userFromAuth.role || !userFromAuth.id) {
        console.error('Usuario incompleto:', userFromAuth);
        alert(
            'La información del usuario está incompleta. Por favor, inicia sesión nuevamente.'
        );
        return;
    }

    const selectionCoordinates = getRectangularSelectionCoordinates();
    console.log('Coordenadas de selección:', selectionCoordinates);
    if (!selectionCoordinates) {
        console.log('No hay coordenadas de selección, cancelando');
        return;
    }

    const annotation = {
        comment: annotationText.value,
        authorId: userFromAuth.id,
        authorName: userFromAuth.fullName,
        authorRole: userFromAuth.role,
        coordinates: selectionCoordinates,
        type: 'area',
        testField: 'NUEVO_GUARDADO_' + Date.now(),
    };

    console.log('=== DATOS DE ANOTACIÓN A GUARDAR ===');
    console.log('Objeto completo:', annotation);
    console.log('authorId:', annotation.authorId);
    console.log('authorName:', annotation.authorName);
    console.log('authorRole:', annotation.authorRole);
    console.log('comment:', annotation.comment);
    console.log('coordinates:', annotation.coordinates);
    console.log('type:', annotation.type);
    console.log('=== FIN DATOS ===');

    try {
        console.log('Enviando a addAnnotationToDraft...');

        if (props.profileId) {
            await addAnnotationToProfileDraft(
                props.profileId,
                props.draftId,
                annotation
            );
        } else if (props.profileTribunalId) {
            await addAnnotationToProfileTribunalDraft(
                props.profileTribunalId,
                props.draftId,
                annotation
            );
        } else if (props.topicId) {
            await addAnnotationToTopicDraft(
                props.topicId,
                props.draftId,
                annotation
            );
        } else {
            await addAnnotationToDraft({
                projectId: props.projectId,
                draftId: props.draftId,
                annotation: annotation,
            });
        }

        console.log('Anotación guardada exitosamente');

        highlightSelectedArea();

        showAnnotationPopup.value = false;
        annotationText.value = '';
        removeCurrentRect();

        loadAnnotations();
    } catch (error) {
        console.error('Error al guardar la anotación:', error);
        alert('Error al guardar la anotación.');
    } finally {
        annotationLoading.value = false;
    }
}

function getRectangularSelectionCoordinates() {
    if (!selectionRect.value) return null;

    const pageElement = selectionRect.value.pageElement;
    const pageWidth = pageElement.offsetWidth;
    const pageHeight = pageElement.offsetHeight;

    return {
        page: selectionRect.value.page,
        relX: selectionRect.value.x / pageWidth,
        relY: selectionRect.value.y / pageHeight,
        relWidth: selectionRect.value.width / pageWidth,
        relHeight: selectionRect.value.height / pageHeight,
        type: 'area',
    };
}

function highlightSelectedArea() {
    if (!selectionRect.value || !currentUser.value) return;

    const isStudent = currentUser.value.role === 'Estudiante';
    const backgroundColor = isStudent
        ? 'rgba(135, 206, 235, 0.2)'
        : 'rgba(255, 255, 0, 0.2)';
    const borderColor = isStudent ? '#4682B4' : '#ffc107';

    if (currentRect.value) {
        currentRect.value.style.backgroundColor = backgroundColor;
        currentRect.value.style.border = `1px solid ${borderColor}`;
        currentRect.value.setAttribute('data-annotation-highlight', 'true');
        currentRect.value.setAttribute('data-highlight-type', 'area');
        currentRect.value.setAttribute(
            'data-author-role',
            currentUser.value.role
        );
        currentRect.value.style.pointerEvents = 'none';
    }

    currentRect.value = null;
}

function canEditAnnotation(annotation) {
    console.log('=== VERIFICANDO PERMISOS ===');
    console.log('Anotación:', annotation);
    console.log('Usuario actual:', currentUser.value);

    if (!currentUser.value) {
        console.log('No hay usuario actual');
        return false;
    }

    if (!annotation) {
        console.log('No hay anotación');
        return false;
    }

    const canEditById = annotation.authorId === currentUser.value.id;

    const canEditByName =
        annotation.author === currentUser.value.fullName ||
        annotation.authorName === currentUser.value.fullName;

    const canEdit = canEditById || canEditByName;

    console.log('Puede editar por ID:', canEditById);
    console.log('Puede editar por nombre:', canEditByName);
    console.log('Resultado final:', canEdit);
    console.log('=== FIN VERIFICACIÓN ===');

    return canEdit;
}

async function deleteAnnotationHandler(annotation) {
    try {
        if (props.profileId) {
            await deleteProfileAnnotation(
                props.profileId,
                props.draftId,
                annotation.id
            );
        } else if (props.profileTribunalId) {
            await deleteProfileTribunalAnnotation(
                props.profileTribunalId,
                props.draftId,
                annotation.id
            );
        } else if (props.topicId) {
            await deleteTopicAnnotation(
                props.topicId,
                props.draftId,
                annotation.id
            );
        } else {
            await deleteAnnotation({
                projectId: props.projectId,
                draftId: props.draftId,
                annotationId: annotation.id,
            });
        }

        removeHighlightByAnnotationId(annotation.id);

        loadAnnotations();
    } catch (error) {
        console.error('Error al eliminar la anotación:', error);
        alert('Error al eliminar la anotación.');
    }
}

function removeHighlightByAnnotationId(annotationId) {
    if (!container.value) return;
    const pages = container.value.querySelectorAll('.page');
    pages.forEach((page) => {
        const highlight = page.querySelector(
            `[data-annotation-id="${annotationId}"]`
        );
        if (highlight) {
            highlight.remove();
        }
    });
}

function highlightAnnotation(annotation) {
    if (annotation.coordinates) {
        navigateToCoordinates(annotation.coordinates);
    }
}

function navigateToCoordinates(coordinates) {
    if (!coordinates || !container.value) return;

    const pages = container.value.querySelectorAll('.page');
    const targetPage = pages[coordinates.page - 1];

    if (!targetPage) {
        console.error('Página no encontrada:', coordinates.page);
        return;
    }

    const pageWidth = targetPage.offsetWidth;
    const pageHeight = targetPage.offsetHeight;

    let absY, absX;

    if (coordinates.relX !== undefined && coordinates.relY !== undefined) {
        absY = coordinates.relY * pageHeight;
        absX = coordinates.relX * pageWidth;
    } else {
        absY = coordinates.relativeY || coordinates.y || 0;
        absX = coordinates.relativeX || coordinates.x || 0;
    }

    const containerRect = container.value.getBoundingClientRect();
    const targetScrollTop =
        targetPage.offsetTop + absY - containerRect.height / 2;

    container.value.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: 'smooth',
    });

    const existingHighlight = targetPage.querySelector(
        `[data-annotation-highlight="true"][style*="left: ${Math.round(
            absX
        )}px"]`
    );

    if (existingHighlight) {
        setTimeout(() => {
            createNavigationIndicator(existingHighlight);
        }, 500);
    } else {
        setTimeout(() => {
            createTemporaryMarker(targetPage, coordinates);
        }, 500);
    }
}

function createTemporaryMarker(page, coordinates) {
    const pageWidth = page.offsetWidth;
    const pageHeight = page.offsetHeight;

    let absLeft, absTop, absWidth, absHeight;

    if (coordinates.relX !== undefined && coordinates.relY !== undefined) {
        absLeft = coordinates.relX * pageWidth;
        absTop = coordinates.relY * pageHeight;
        absWidth = coordinates.relWidth * pageWidth;
        absHeight = coordinates.relHeight * pageHeight;
    } else {
        absLeft = coordinates.relativeX || coordinates.x || 0;
        absTop = coordinates.relativeY || coordinates.y || 0;
        absWidth = coordinates.width || 50;
        absHeight = coordinates.height || 20;
    }

    const marker = document.createElement('div');
    marker.style.position = 'absolute';
    marker.style.left = absLeft + 'px';
    marker.style.top = absTop + 'px';
    marker.style.width = Math.max(absWidth, 50) + 'px';
    marker.style.height = Math.max(absHeight, 20) + 'px';
    marker.style.backgroundColor = 'transparent';
    marker.style.border = '2px solid #ff0000';
    marker.style.borderRadius = '4px';
    marker.style.pointerEvents = 'none';
    marker.style.zIndex = '1000';
    marker.setAttribute('data-temp-marker', 'true');

    page.appendChild(marker);

    setTimeout(() => {
        if (marker.parentNode) {
            marker.parentNode.removeChild(marker);
        }
    }, 1000);
}

function createNavigationIndicator(highlight) {
    if (!highlight) return;

    const originalBorder = highlight.style.border;
    const originalBorderColor = highlight.style.borderColor;

    highlight.style.border = '2px solid #ff0000';
    highlight.style.borderColor = '#ff0000';

    setTimeout(() => {
        highlight.style.border = originalBorder;
        highlight.style.borderColor = originalBorderColor;
    }, 1000);
}

function applyPersistentHighlights() {
    if (container.value) {
        const pages = container.value.querySelectorAll('.page');
        pages.forEach((page) => {
            const highlights = page.querySelectorAll(
                '[data-annotation-highlight="true"]'
            );
            highlights.forEach((hl) => hl.remove());
        });
    }

    if (!savedAnnotations.value || savedAnnotations.value.length === 0) return;

    console.log(
        'Aplicando highlights persistentes para',
        savedAnnotations.value.length,
        'anotaciones'
    );

    savedAnnotations.value.forEach((annotation) => {
        if (annotation.coordinates && annotation.type === 'area') {
            createPersistentHighlightAtCoordinates(annotation);
        }
    });
}

function createPersistentHighlightAtCoordinates(annotation) {
    if (!annotation.coordinates || !container.value) return;

    const pages = container.value.querySelectorAll('.page');
    const targetPage = pages[annotation.coordinates.page - 1];
    if (!targetPage) return;

    const pageWidth = targetPage.offsetWidth;
    const pageHeight = targetPage.offsetHeight;

    let absLeft, absTop, absWidth, absHeight;

    if (
        annotation.coordinates.relX !== undefined &&
        annotation.coordinates.relY !== undefined
    ) {
        absLeft = annotation.coordinates.relX * pageWidth;
        absTop = annotation.coordinates.relY * pageHeight;
        absWidth = annotation.coordinates.relWidth * pageWidth;
        absHeight = annotation.coordinates.relHeight * pageHeight;
    } else {
        absLeft =
            annotation.coordinates.relativeX || annotation.coordinates.x || 0;
        absTop =
            annotation.coordinates.relativeY || annotation.coordinates.y || 0;
        absWidth = annotation.coordinates.width || 50;
        absHeight = annotation.coordinates.height || 20;
    }

    const isStudent = annotation.authorRole === 'Estudiante';
    const backgroundColor = isStudent
        ? 'rgba(135, 206, 235, 0.2)'
        : 'rgba(255, 255, 0, 0.2)';
    const borderColor = isStudent ? '#4682B4' : '#ffc107';

    const highlight = document.createElement('div');
    highlight.style.position = 'absolute';
    highlight.style.left = absLeft + 'px';
    highlight.style.top = absTop + 'px';
    highlight.style.width = Math.max(absWidth, 20) + 'px';
    highlight.style.height = Math.max(absHeight, 15) + 'px';
    highlight.style.backgroundColor = backgroundColor;
    highlight.style.opacity = '1';
    highlight.style.borderRadius = '2px';
    highlight.style.pointerEvents = 'none';
    highlight.style.zIndex = '10';
    highlight.style.border = `1px solid ${borderColor}`;

    highlight.setAttribute('data-annotation-highlight', 'true');
    highlight.setAttribute('data-highlight-type', 'area');
    highlight.setAttribute('data-author-role', annotation.authorRole || '');
    highlight.setAttribute('data-annotation-id', annotation.id);

    targetPage.appendChild(highlight);
}

function truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function formatDate(date) {
    if (!date) return '';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
}

const downloadPdf = async () => {
    try {
        const response = await fetch(props.pdfUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `documento_${Date.now()}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error al descargar el PDF:', error);
        alert('Error al descargar el PDF');
    }
};

const printPdf = () => {
    try {
        const printWindow = window.open(props.pdfUrl, '_blank');
        if (printWindow) {
            printWindow.onload = () => {
                printWindow.print();
            };
        } else {
            const iframe = document.createElement('iframe');
            iframe.style.display = 'none';
            iframe.src = props.pdfUrl;
            document.body.appendChild(iframe);
            iframe.onload = () => {
                iframe.contentWindow.print();
                setTimeout(() => {
                    document.body.removeChild(iframe);
                }, 1000);
            };
        }
    } catch (error) {
        console.error('Error al imprimir el PDF:', error);
        alert('Error al imprimir el PDF');
    }
};
</script>
