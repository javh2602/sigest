<template>
    <Dialog
        :visible="visible"
        modal
        :header="isEdit ? editHeaderLabel : headerLabel"
        :style="{ width: '32rem', maxWidth: '98vw' }"
        @hide="onClose"
        @update:visible="(val) => $emit('close')">
        <form class="dialog-content" @submit.prevent="handleSubmit">
            <div class="form-field">
                <FormInput
                    v-model="form.title"
                    :label="titleLabel"
                    :placeholder="titlePlaceholder"
                    :error="errors.title"
                    @clear-error="errors.title = ''"
                    required />
            </div>
            <div class="form-field">
                <FormTextarea
                    v-model="form.description"
                    :label="descriptionLabel"
                    :placeholder="descriptionPlaceholder"
                    :error="errors.description"
                    @clear-error="errors.description = ''"
                    required />
            </div>
            <div class="form-field">
                <FormFileInput
                    id="draft-file-input"
                    label="Archivo PDF"
                    required
                    :error="errors.file"
                    :accept="'application/pdf'"
                    @update:file="onFileInput"
                    @clear-error="errors.file = ''" />
            </div>
            <FormActions
                :submit-label="isEdit ? 'Actualizar' : submitLabel"
                :cancel-label="'Cancelar'"
                @cancel="onClose"
                :loading="loading || isSubmitting"
                :disabled="isSubmitting || loading" />
        </form>
    </Dialog>
</template>

<script setup>
import { ref, watch } from 'vue';
import Dialog from 'primevue/dialog';
import FormInput from '@/components/forms/FormInput.vue';
import FormTextarea from '@/components/forms/FormTextarea.vue';
import FormActions from '@/components/forms/FormActions.vue';
import FormFileInput from '@/components/forms/FormFileInput.vue';

const props = defineProps({
    visible: Boolean,
    loading: Boolean,
    isEdit: Boolean,
    draft: Object,
    headerLabel: {
        type: String,
        default: 'Nuevo Documento',
    },
    titleLabel: {
        type: String,
        default: 'Título',
    },
    descriptionLabel: {
        type: String,
        default: 'Descripción',
    },
    editHeaderLabel: {
        type: String,
        default: 'Editar Documento',
    },
    titlePlaceholder: {
        type: String,
        default: 'Título del documento',
    },
    descriptionPlaceholder: {
        type: String,
        default: 'Descripción del documento',
    },
    submitLabel: {
        type: String,
        default: 'Subir Documento',
    },
});
const emit = defineEmits(['close', 'submit']);

const form = ref({
    title: '',
    description: '',
});
const file = ref(null);
const fileName = ref('');
const errors = ref({});
const isSubmitting = ref(false);

watch(
    () => props.draft,
    (val) => {
        if (val) {
            form.value.title = val.title || '';
            form.value.description = val.description || '';
            fileName.value = val.fileName || '';
        } else {
            form.value.title = '';
            form.value.description = '';
            fileName.value = '';
        }
        isSubmitting.value = false;
    },
);

function onFileInput(f) {
    if (f && f.type === 'application/pdf') {
        file.value = f;
        fileName.value = f.name;
        errors.value.file = '';
    } else if (f) {
        file.value = null;
        fileName.value = '';
        errors.value.file = 'Solo se permite PDF';
    } else {
        file.value = null;
        fileName.value = '';
    }
}

function handleSubmit() {
    if (isSubmitting.value || props.loading) return;

    errors.value = {};
    if (!form.value.title) errors.value.title = 'El título es obligatorio';
    if (!form.value.description)
        errors.value.description = 'La descripción es obligatoria';
    if (!file.value && !props.isEdit)
        errors.value.file = 'El archivo PDF es obligatorio';
    if (Object.keys(errors.value).length) return;

    isSubmitting.value = true;
    emit('submit', {
        ...form.value,
        file: file.value,
        fileName: fileName.value,
    });
}

function onClose() {
    emit('close');
}
</script>

<style scoped>
.form-field {
    margin-bottom: 1.25rem;
}

.file-name {
    font-size: 0.95rem;
    color: #374151;
    margin-top: 0.25rem;
}

.form-error {
    color: #b91c1c;
    font-size: 0.95rem;
    margin-top: 0.25rem;
}
</style>
