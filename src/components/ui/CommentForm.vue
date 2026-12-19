<template>
    <div v-if="show" class="annotation-popup" :style="popupStyle">
        <form @submit.prevent="handleSubmit">
            <div class="annotation-popup-header">
                <h4>Nueva anotación</h4>
                <button
                    @click="$emit('cancel')"
                    class="close-btn"
                    type="button">
                    ✕
                </button>
            </div>
            <FormTextarea
                id="comment-textarea"
                v-model="text"
                label="Comentario"
                placeholder="Escribe tu comentario aquí..."
                :rows="5"
                :cols="40"
                :autoResize="true"
                :disabled="loading" />
            <FormActions
                :submit-label="loading ? 'Guardando' : 'Guardar'"
                :loading="loading"
                :disabled="!text.trim() || loading"
                @cancel="cancel" />
        </form>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import FormTextarea from '@/components/forms/FormTextarea.vue';
import FormActions from '@/components/forms/FormActions.vue';
const props = defineProps({
    show: Boolean,
    popupStyle: Object,
    modelValue: String,
    loading: {
        type: Boolean,
        default: false,
    },
});
const emit = defineEmits(['update:modelValue', 'save', 'cancel']);
const text = ref(props.modelValue || '');

watch(
    () => props.modelValue,
    (val) => {
        text.value = val || '';
    }
);

function handleSubmit() {
    if (!text.value.trim() || props.loading) return;
    emit('save', text.value);
}

function cancel() {
    text.value = '';
    emit('cancel');
}
</script>

<style scoped>
.annotation-popup {
    position: fixed;
    background: white;
    border: 2px solid var(--primary-color);
    border-radius: 8px;
    padding: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    width: 400px;
    max-width: 95vw;
    max-height: 440px;
    z-index: 1002;
    overflow: hidden;
}
.annotation-popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}
.annotation-popup-header h4 {
    margin: 0;
    color: #333;
    font-size: 16px;
}
.close-btn {
    background: none;
    border: none;
    font-size: 18px;
    cursor: pointer;
    color: #666;
    padding: 0;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.close-btn:hover {
    color: #333;
}
.annotation-popup textarea {
    width: 100%;
    border: 1px solid #ddd;
    border-radius: 4px;
    padding: 8px;
    font-family: inherit;
    resize: vertical;
    margin-bottom: 12px;
    box-sizing: border-box;
    min-height: 80px;
    max-height: 120px;
    word-wrap: break-word;
    overflow-wrap: break-word;
}
.annotation-actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
}
.cancel-btn,
.save-btn {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
}
.cancel-btn {
    background: #f8f9fa;
    color: #666;
}
.cancel-btn:hover {
    background: #e9ecef;
}
.save-btn {
    background: #007bff;
    color: white;
}
.save-btn:hover:not(:disabled) {
    background: #0056b3;
}
.save-btn:disabled {
    background: #ccc;
    cursor: not-allowed;
}
</style>
