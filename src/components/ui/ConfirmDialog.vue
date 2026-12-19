<template>
    <Dialog :visible="visible" @update:visible="$emit('update:visible', $event)" modal :header="header"
        :style="{ width: width }" :closable="closable" :closeOnEscape="closeOnEscape"
        :dismissableMask="dismissableMask">
        <div class="confirmation-content">
            <i v-if="icon" :class="icon" :style="iconStyle"></i>
            <span>{{ message }}</span>
        </div>
        <template #footer>
            <div class="dialog-footer-actions">
                <Button :label="cancelLabel" class="cancel-form" :disabled="loading" @click="$emit('cancel')" />
                <Button :label="confirmLabel" class="button-form" :loading="loading" :disabled="loading"
                    @click="$emit('confirm')" />
            </div>
        </template>
    </Dialog>
</template>

<script setup>
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';

const props = defineProps({
    visible: Boolean,
    header: {
        type: String,
        default: 'Confirmar',
    },
    message: {
        type: String,
        required: true,
    },
    icon: {
        type: String,
        default: 'pi pi-exclamation-triangle',
    },
    iconStyle: {
        type: [String, Object],
        default: () => ({ fontSize: '2rem', color: 'var(--yellow-500)' }),
    },
    confirmLabel: {
        type: String,
        default: 'Confirmar',
    },
    cancelLabel: {
        type: String,
        default: 'Cancelar',
    },
    confirmSeverity: {
        type: String,
        default: 'danger',
    },
    loading: {
        type: Boolean,
        default: false,
    },
    width: {
        type: String,
        default: '30rem',
    },
    closable: {
        type: Boolean,
        default: true,
    },
    closeOnEscape: {
        type: Boolean,
        default: true,
    },
    dismissableMask: {
        type: Boolean,
        default: true,
    },
});

const emit = defineEmits(['update:visible', 'confirm', 'cancel']);
</script>

<style scoped>
.confirmation-content {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 0;
}

.confirmation-content span {
    font-size: 1rem;
    color: #374151;
}

.dialog-footer-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
}
</style>
