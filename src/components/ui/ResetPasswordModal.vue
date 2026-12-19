<template>
    <Dialog
        v-model:visible="visible"
        modal
        :draggable="false"
        :closable="true"
        :style="{ width: '450px' }"
        @hide="$emit('hide')">
        <template #header>
            <div class="reset-header">
                <i class="pi pi-key header-icon"></i>
                <span>Recuperar Contraseña</span>
            </div>
        </template>

        <div class="reset-content">
            <p class="reset-description">
                Ingresa tu correo electrónico y te enviaremos un enlace para
                restablecer tu contraseña.
                <strong>Nota:</strong> Revisa también tu carpeta de spam si no
                recibes el correo en tu bandeja principal.
            </p>

            <form @submit.prevent="onSubmit" class="reset-form">
                <FormInput
                    id="email"
                    v-model="form.email"
                    type="email"
                    label="Correo Electrónico"
                    icon="pi pi-envelope"
                    :error="errors.email"
                    @clear-error="errors.email = ''"
                    placeholder="ejemplo@est.univalle.edu" />
            </form>
        </div>

        <template #footer>
            <div class="reset-footer">
                <Button
                    label="Cancelar"
                    class="cancel-form"
                    @click="$emit('hide')"
                    :disabled="loading" />
                <Button
                    label="Enviar Enlace"
                    class="button-form"
                    :loading="loading"
                    @click="onSubmit"
                    :disabled="loading" />
            </div>
        </template>
    </Dialog>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useAuth } from '@/composables/useAuth';
import { useNotifications } from '@/composables/useNotifications';
import { createValidator, rules } from '@/utils/validation';
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import FormInput from '@/components/forms/FormInput.vue';

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['hide', 'success']);

const { resetPassword, getErrorMessage } = useAuth();
const { showSuccess, showError } = useNotifications();

const visible = ref(false);
const loading = ref(false);

const form = ref({
    email: '',
});

const errors = ref({});

const resetValidator = createValidator({
    email: [
        rules.required('El correo es obligatorio'),
        rules.email('Formato de email inválido'),
    ],
});

function validate() {
    const { isValid, errors: validationErrors } = resetValidator(form.value);
    errors.value.email = validationErrors.email || '';
    return isValid;
}

async function onSubmit() {
    if (!validate()) return;

    loading.value = true;
    try {
        await resetPassword(form.value.email);
        showSuccess(
            'Se ha enviado un enlace de recuperación a tu correo electrónico. Si no lo encuentras en tu bandeja principal, revisa la carpeta de spam o correo no deseado.',
            8000
        );
        form.value.email = '';
        errors.value = {};
        emit('success');
        emit('hide');
    } catch (err) {
        showError(getErrorMessage(err.code), 5000);
    } finally {
        loading.value = false;
    }
}

watch(
    () => props.show,
    (newValue) => {
        visible.value = newValue;
        if (newValue) {
            form.value.email = '';
            errors.value = {};
        }
    }
);

watch(visible, (newValue) => {
    if (!newValue) {
        emit('hide');
    }
});
</script>

<style scoped>
.reset-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
}

.header-icon {
    color: var(--primary-color);
    font-size: 1.2rem;
}

.reset-content {
    padding: 1rem 0;
}

.reset-description {
    margin-bottom: 1.5rem;
    color: var(--text-color-secondary);
    line-height: 1.5;
}

.reset-form {
    margin: 0;
}

.reset-footer {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
}

:deep(.p-dialog-header) {
    padding: 1.5rem 1.5rem 0 1.5rem;
}

:deep(.p-dialog-content) {
    padding: 0 1.5rem 1.5rem 1.5rem;
}

:deep(.p-dialog-footer) {
    padding: 0 1.5rem 1.5rem 1.5rem;
}
</style>
