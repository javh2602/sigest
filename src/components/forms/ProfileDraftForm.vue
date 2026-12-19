<template>
    <Dialog
        :visible="visible"
        modal
        :header="formTitle"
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
                    id="profile-draft-file-input"
                    label="Archivo PDF"
                    required
                    :error="errors.file"
                    :accept="'application/pdf'"
                    @update:file="onFileInput"
                    @clear-error="errors.file = ''" />
            </div>
            <FormActions
                :submit-label="submitLabel"
                cancel-label="Cancelar"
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
    formTitle: {
        type: String,
        default: 'Nuevo Perfil',
    },
    titleLabel: {
        type: String,
        default: 'Título',
    },
    titlePlaceholder: {
        type: String,
        default: 'Título del perfil',
    },
    descriptionLabel: {
        type: String,
        default: 'Descripción',
    },
    descriptionPlaceholder: {
        type: String,
        default: 'Descripción del perfil',
    },
    submitLabel: {
        type: String,
        default: 'Subir Perfil',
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
    () => props.visible,
    (val) => {
        if (!val) {
            form.value.title = '';
            form.value.description = '';
            file.value = null;
            fileName.value = '';
            errors.value = {};
            isSubmitting.value = false;
        }
    }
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
    if (!file.value) errors.value.file = 'El archivo PDF es obligatorio';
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
