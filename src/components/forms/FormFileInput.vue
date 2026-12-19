<template>
    <div class="input-group">
        <FormLabel
            :label="label"
            :required="required"
            :forId="id"
            :icon="icon" />
        <div class="file-input-wrapper">
            <input
                ref="fileInputRef"
                :id="id"
                type="file"
                class="custom-input file-full-width"
                :class="{ 'p-invalid': hasError }"
                :accept="accept"
                :disabled="disabled"
                :readonly="readonly"
                :autofocus="autofocus"
                @change="onFileChange" />
            <span v-if="displayFileName" class="file-name">{{
                displayFileName
            }}</span>
        </div>
        <div class="error-space">
            <small
                class="error-message error-text"
                :style="{
                    opacity: hasError ? 1 : 0,
                    visibility: hasError ? 'visible' : 'hidden',
                    height: '1.2rem',
                    display: 'flex',
                    alignItems: 'center',
                }">
                <i class="pi pi-exclamation-triangle"></i>
                {{ displayError || ' ' }}
            </small>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import FormLabel from './FormLabel.vue';

const props = defineProps({
    id: { type: String, required: true },
    label: { type: String, required: true },
    required: { type: Boolean, default: false },
    icon: { type: String, default: '' },
    error: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    autofocus: { type: [Boolean, String], default: false },
    accept: { type: String, default: '' },
    modelValue: { type: File, default: null },
});

const emit = defineEmits([
    'update:file',
    'update:modelValue',
    'clear-error',
    'validation-error',
]);
const fileInputRef = ref(null);
const fileName = ref('');
const internalError = ref('');
const hasError = computed(() => !!props.error || !!internalError.value);
const displayError = computed(() => props.error || internalError.value);

const displayFileName = computed(() => {
    if (props.modelValue) {
        return props.modelValue.name;
    }
    return fileName.value;
});

function isPdfFile(file) {
    if (!file) return true;
    const validTypes = ['application/pdf'];
    const validExtensions = ['.pdf'];
    const fileExtension = file.name
        .toLowerCase()
        .slice(file.name.lastIndexOf('.'));
    return (
        validTypes.includes(file.type) ||
        validExtensions.includes(fileExtension)
    );
}

watch(
    () => props.modelValue,
    (newFile) => {
        if (newFile) {
            fileName.value = newFile.name;
        } else {
            fileName.value = '';
            internalError.value = '';
            if (fileInputRef.value) {
                fileInputRef.value.value = '';
            }
        }
    }
);

function onFileChange(e) {
    const file = e.target.files[0];

    if (file && !isPdfFile(file)) {
        internalError.value = 'Solo se permiten archivos PDF';
        emit('validation-error', 'Solo se permiten archivos PDF');
        if (fileInputRef.value) {
            fileInputRef.value.value = '';
        }
        fileName.value = '';
        emit('update:file', null);
        emit('update:modelValue', null);
        return;
    }

    internalError.value = '';
    fileName.value = file ? file.name : '';
    emit('update:file', file || null);
    emit('update:modelValue', file || null);
    if (file && props.error) {
        emit('clear-error');
    }
}
</script>

<style scoped>
.input-group {
    display: flex;
    flex-direction: column;
    margin-bottom: 1.2rem;
}

.file-input-wrapper {
    display: flex;
    align-items: center;
    gap: 0.7rem;
}

.custom-input[type='file'] {
    padding: 0.4rem 0.7rem;
    border: 1.5px solid #d1d5db;
    border-radius: 8px;
    font-size: 1.08rem;
    background: #fff;
    color: #374151;
    transition: border 0.2s;
    outline: none;
    width: auto;
    max-width: 200px;
    box-sizing: border-box;
}

.custom-input[type='file']::file-selector-button {
    padding: 0.4rem 0.8rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    background: #f3f4f6;
    color: #374151;
    font-size: 0.95rem;
    cursor: pointer;
    margin-right: 0;
}

.custom-input[type='file']::-webkit-file-upload-button {
    padding: 0.4rem 0.8rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    background: #f3f4f6;
    color: #374151;
    font-size: 0.95rem;
    cursor: pointer;
    margin-right: 0;
}

.file-input-wrapper input[type='file'] {
    color: transparent;
    width: auto;
}

.custom-input[type='file'].p-invalid {
    border-color: #e24c4b;
}

.file-name {
    font-size: 0.98rem;
    color: #374151;
    margin-left: 0.5rem;
    word-break: break-all;
}

.error-space {
    min-height: 1.2rem;
    margin-top: 0.2rem;
}
</style>
