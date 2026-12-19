<template>
    <div class="simple-pdf-viewer">
        <div v-if="loading" class="loading-container">
            <div class="loading-content">
                <i class="pi pi-spin pi-spinner"></i>
                Cargando...
            </div>
        </div>
        <div v-else-if="error" class="error-container">
            <div class="error-message">
                <i
                    class="pi pi-exclamation-triangle"
                    style="font-size: 2rem; color: #dc2626"></i>
                <p>Error al cargar el documento</p>
                <small>{{ error }}</small>
            </div>
        </div>
        <iframe
            v-show="!loading && !error"
            :src="pdfUrl"
            class="pdf-iframe"
            frameborder="0">
        </iframe>
    </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';

const props = defineProps({
    pdfUrl: {
        type: String,
        required: true,
    },
});

const loading = ref(true);
const error = ref('');

function simulateLoad() {
    setTimeout(() => {
        if (loading.value) {
            loading.value = false;
        }
    }, 2000);
}

watch(
    () => props.pdfUrl,
    () => {
        if (props.pdfUrl) {
            loading.value = true;
            error.value = '';
            simulateLoad();
        } else {
            loading.value = false;
            error.value = 'URL del documento no válida';
        }
    }
);

onMounted(() => {
    if (!props.pdfUrl) {
        loading.value = false;
        error.value = 'URL del documento no válida';
    } else {
        simulateLoad();
    }
});
</script>

<style scoped>
.simple-pdf-viewer {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background-color: #f5f5f5;
}

.pdf-iframe {
    width: 100%;
    height: 100%;
    flex: 1;
    border: none;
    background-color: white;
}

.loading-container,
.error-container {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-height: 400px;
}

.loading-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    color: #6b7280;
}

.loading-spinner,
.error-message {
    text-align: center;
    color: #6b7280;
}

.loading-spinner p,
.error-message p {
    margin-top: 1rem;
    font-size: 1.1rem;
    font-weight: 500;
}

.error-message small {
    display: block;
    margin-top: 0.5rem;
    color: #9ca3af;
}

.loading-spinner i {
    color: #3b82f6;
}
</style>
