<template>
    <Transition name="alert-fade">
        <div v-if="visible" class="alert-overlay" @click="handleOverlayClick">
            <div class="alert-container" @click.stop>
                <div class="alert-header alert-danger">
                    <i class="pi pi-times-circle alert-icon"></i>
                    <h3 class="alert-title">{{ title }}</h3>
                </div>
                <div class="alert-body">
                    <p class="alert-message">{{ message }}</p>
                    <div class="textarea-container">
                        <FormTextarea
                            id="rejection-reason"
                            v-model="reason"
                            label="Motivo del rechazo"
                            :required="true"
                            :error="error"
                            :rows="5"
                            placeholder="Describe el motivo del rechazo" />
                    </div>
                </div>
                <div class="alert-footer">
                    <Button
                        type="button"
                        :label="cancelLabel"
                        class="cancel-form"
                        size="small"
                        :disabled="loading"
                        @click="handleCancel" />
                    <Button
                        type="button"
                        :label="confirmLabel"
                        :loading="loading || isSubmitting"
                        class="button-form alert-button-danger"
                        :disabled="loading || isSubmitting || !reason.trim()"
                        @click="handleConfirm" />
                </div>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, watch } from 'vue';
import Button from 'primevue/button';
import FormTextarea from './FormTextarea.vue';

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false,
    },
    title: {
        type: String,
        default: 'Confirmar Rechazo de Tema',
    },
    message: {
        type: String,
        default:
            '¿Está seguro de que desea rechazar este tema? Una vez rechazado, el estudiante deberá presentar una nueva propuesta.',
    },
    confirmLabel: {
        type: String,
        default: 'Rechazar Tema',
    },
    cancelLabel: {
        type: String,
        default: 'Cancelar',
    },
    loading: {
        type: Boolean,
        default: false,
    },
    closeOnOverlay: {
        type: Boolean,
        default: true,
    },
});

const emit = defineEmits(['update:modelValue', 'reject', 'cancel']);

const visible = ref(false);
const reason = ref('');
const error = ref('');
const isSubmitting = ref(false);

watch(
    () => props.modelValue,
    (val) => {
        visible.value = val;
        if (!val) {
            reason.value = '';
            error.value = '';
            isSubmitting.value = false;
        }
    }
);

watch(visible, (val) => {
    emit('update:modelValue', val);
});

watch(reason, (newValue) => {
    if (newValue && newValue.trim()) {
        error.value = '';
    }
});

const handleConfirm = () => {
    if (isSubmitting.value || props.loading) return;

    if (!reason.value || !reason.value.trim()) {
        error.value = 'El motivo del rechazo es obligatorio';
        return;
    }

    isSubmitting.value = true;
    const motivo = reason.value.trim();
    emit('reject', motivo);
};

const handleCancel = () => {
    if (!props.loading) {
        visible.value = false;
        reason.value = '';
        error.value = '';
        emit('cancel');
    }
};

const handleOverlayClick = () => {
    if (props.closeOnOverlay && !props.loading) {
        handleCancel();
    }
};
</script>

<style scoped>
.alert-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    padding: 1rem;
}

.alert-container {
    background: var(--surface-0);
    border-radius: 12px;
    box-shadow: 0 20px 25px -5px rgba(130, 33, 78, 0.15),
        0 10px 10px -5px rgba(130, 33, 78, 0.1);
    max-width: 500px;
    width: 100%;
    overflow: hidden;
    animation: alert-slide-in 0.3s ease-out;
}

@keyframes alert-slide-in {
    from {
        transform: translateY(-20px);
        opacity: 0;
    }

    to {
        transform: translateY(0);
        opacity: 1;
    }
}

.alert-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 20px 24px;
    border-bottom: 1px solid var(--surface-200);
}

.alert-header.alert-danger {
    background-color: var(--error-bg);
    border-bottom-color: var(--error-border);
}

.alert-icon {
    font-size: 28px;
    flex-shrink: 0;
}

.alert-danger .alert-icon {
    color: var(--error-color);
}

.alert-title {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: var(--text-color);
}

.alert-body {
    padding: 24px;
}

.alert-message {
    margin: 0 0 20px 0;
    font-size: 14px;
    line-height: 1.6;
    color: var(--text-color-secondary);
}

.textarea-container {
    margin-top: 1rem;
}

.alert-footer {
    display: flex;
    gap: 12px;
    padding: 20px 24px;
    background-color: var(--surface-50);
    justify-content: flex-end;
    border-top: 1px solid var(--surface-200);
}

.alert-button-danger {
    background: #dc2626 !important;
}

.alert-button-danger:hover:not(:disabled) {
    background: #b91c1c !important;
}

.alert-fade-enter-active,
.alert-fade-leave-active {
    transition: opacity 0.3s ease;
}

.alert-fade-enter-from,
.alert-fade-leave-to {
    opacity: 0;
}

@media (max-width: 640px) {
    .alert-container {
        margin: 1rem;
    }

    .alert-footer {
        flex-direction: column-reverse;
    }

    .alert-footer .button-form,
    .alert-footer .cancel-form {
        width: 100%;
        justify-content: center;
    }
}
</style>
