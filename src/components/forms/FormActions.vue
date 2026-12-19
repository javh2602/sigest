<template>
    <div class="form-actions">
        <Button
            type="button"
            :label="cancelLabel"
            class="cancel-form"
            size="small"
            :disabled="loading"
            @click="$emit('cancel')" />
        <Button
            type="submit"
            :label="submitLabel"
            :loading="loading"
            class="button-form"
            :disabled="disabled || loading" />
    </div>
</template>

<script setup>
import Button from 'primevue/button';

defineProps({
    submitLabel: {
        type: String,
        default: 'Guardar',
    },
    cancelLabel: {
        type: String,
        default: 'Cancelar',
    },
    loading: {
        type: Boolean,
        default: false,
    },
    disabled: {
        type: Boolean,
        default: false,
    },
});

defineEmits(['cancel']);
</script>

<style scoped>
.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    padding-top: 1rem;
    border-top: 1px solid #e5e7eb;
    margin-top: 1rem;
}

@media (max-width: 768px) {
    .form-actions {
        flex-direction: column-reverse;
        gap: 0.5rem;
    }

    .form-actions .button-form,
    .form-actions .cancel-form {
        width: 100%;
        justify-content: center;
    }
}
</style>
