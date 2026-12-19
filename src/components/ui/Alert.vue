<template>
    <Transition name="alert-fade">
        <div v-if="visible" class="alert-overlay" @click="handleOverlayClick">
            <div class="alert-container" @click.stop>
                <div class="alert-header" :class="`alert-${severity}`">
                    <i :class="getIcon()" class="alert-icon"></i>
                    <h3 class="alert-title">{{ title }}</h3>
                </div>
                <div class="alert-body">
                    <p v-if="!allowHtml" class="alert-message">{{ message }}</p>
                    <p v-else class="alert-message" v-html="message"></p>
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
                        :loading="loading"
                        class="button-form"
                        :class="`alert-button-${severity}`"
                        :disabled="loading"
                        @click="handleConfirm" />
                </div>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { computed } from 'vue';
import Button from 'primevue/button';

const props = defineProps({
    visible: {
        type: Boolean,
        default: false,
    },
    title: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    allowHtml: {
        type: Boolean,
        default: false,
    },
    severity: {
        type: String,
        default: 'info',
        validator: (value) =>
            ['success', 'warning', 'danger', 'info'].includes(value),
    },
    confirmLabel: {
        type: String,
        default: 'Confirmar',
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

const emit = defineEmits(['update:visible', 'confirm', 'cancel']);

const getIcon = () => {
    const icons = {
        success: 'pi pi-check-circle',
        warning: 'pi pi-exclamation-triangle',
        danger: 'pi pi-times-circle',
        info: 'pi pi-info-circle',
    };
    return icons[props.severity] || icons.info;
};

const handleConfirm = () => {
    if (!props.loading) {
        emit('confirm');
    }
};

const handleCancel = () => {
    if (!props.loading) {
        emit('update:visible', false);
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
    box-shadow:
        0 20px 25px -5px rgba(130, 33, 78, 0.15),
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

.alert-header.alert-success {
    background: linear-gradient(135deg, #fbeaf3 0%, #f9fafb 100%);
    border-bottom-color: #e2b4cf;
}

.alert-header.alert-warning {
    background-color: #fffbe6;
    border-bottom-color: #ffe066;
}

.alert-header.alert-danger {
    background-color: var(--error-bg);
    border-bottom-color: var(--error-border);
}

.alert-header.alert-info {
    background: linear-gradient(135deg, #f8e7f0 0%, #fbeaf3 100%);
    border-bottom-color: var(--primary-color-light);
}

.alert-icon {
    font-size: 28px;
    flex-shrink: 0;
}

.alert-success .alert-icon {
    color: #82214e;
}

.alert-warning .alert-icon {
    color: #b69100;
}

.alert-danger .alert-icon {
    color: var(--error-color);
}

.alert-info .alert-icon {
    color: var(--primary-color);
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
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
    color: var(--text-color-secondary);
}

.alert-footer {
    display: flex;
    gap: 12px;
    padding: 20px 24px;
    background-color: var(--surface-50);
    justify-content: flex-end;
    border-top: 1px solid var(--surface-200);
}

.alert-button-success {
    background: linear-gradient(135deg, #82214e 0%, #a02d61 100%) !important;
    border: none !important;
    box-shadow:
        0 2px 8px rgba(130, 33, 78, 0.2),
        0 1px 2px rgba(0, 0, 0, 0.05) !important;
}

.alert-button-success:hover:not(:disabled) {
    background: linear-gradient(135deg, #9a2859 0%, #b83671 100%) !important;
    box-shadow:
        0 4px 12px rgba(130, 33, 78, 0.3),
        0 2px 4px rgba(0, 0, 0, 0.1) !important;
    transform: translateY(-1px);
}

.alert-button-warning {
    background: #d97706 !important;
}

.alert-button-warning:hover:not(:disabled) {
    background: #b45309 !important;
}

.alert-button-danger {
    background: #dc2626 !important;
}

.alert-button-danger:hover:not(:disabled) {
    background: #b91c1c !important;
}

.alert-button-info {
    background: var(--primary-color) !important;
}

.alert-button-info:hover:not(:disabled) {
    background: var(--primary-color-dark) !important;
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
