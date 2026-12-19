<template>
    <div class="centered-container">
        <Card class="card-container">
            <template #content>
                <div class="header-section">
                    <div class="logo-circle">
                        <img
                            src="/logo_univalle.png"
                            alt="Logo Univalle"
                            class="logo-image" />
                    </div>
                    <h1 class="app-title">SIGEST</h1>
                </div>
                <form @submit.prevent="onSubmit" class="form-section">
                    <FormInput
                        id="email"
                        v-model="form.email"
                        type="email"
                        label="Correo Electrónico"
                        icon="pi pi-envelope"
                        :error="errors.email"
                        @clear-error="errors.email = ''" />
                    <FormPassword
                        id="password"
                        v-model="form.password"
                        label="Contraseña"
                        icon="pi pi-lock"
                        :error="errors.password"
                        @clear-error="errors.password = ''" />
                    <Button
                        type="submit"
                        label="Iniciar Sesión"
                        :loading="buttonLoading"
                        icon="pi pi-sign-in"
                        class="login-button primary-button"
                        :disabled="buttonLoading" />

                    <div class="forgot-password-section">
                        <Button
                            label="¿Olvidaste tu contraseña?"
                            link
                            @click="showResetModal = true"
                            class="forgot-password-link" />
                    </div>
                </form>
            </template>
        </Card>

        <ResetPasswordModal
            :show="showResetModal"
            @hide="showResetModal = false"
            @success="onResetSuccess" />

        <Toast />
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useNotifications } from '@/composables/useNotifications';
import { useAuth } from '@/composables/useAuth';
import { createValidator, rules } from '@/utils/validation';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Toast from 'primevue/toast';
import FormInput from '@/components/forms/FormInput.vue';
import FormPassword from '@/components/forms/FormPassword.vue';
import ResetPasswordModal from '@/components/ui/ResetPasswordModal.vue';

const router = useRouter();
const { showSuccess, showError } = useNotifications();
const { login, logout, checkUserActive, getErrorMessage } = useAuth();
const buttonLoading = ref(false);
const showResetModal = ref(false);

const form = ref({
    email: '',
    password: '',
});
const errors = ref({});

const loginValidator = createValidator({
    email: [
        rules.required('El correo es obligatorio'),
        rules.email('Formato de email inválido'),
    ],
    password: [rules.required('La contraseña es obligatoria')],
});

function validate() {
    const { isValid, errors: validationErrors } = loginValidator(form.value);
    errors.value.email = validationErrors.email || '';
    errors.value.password = validationErrors.password || '';
    return isValid;
}

async function onSubmit() {
    if (!validate()) return;
    buttonLoading.value = true;
    try {
        await login(form.value.email.trim(), form.value.password);

        const storedUser = sessionStorage.getItem('user');
        if (storedUser) {
            const userObj = JSON.parse(storedUser);
            if (userObj.id) {
                sessionStorage.setItem('userId', userObj.id);
            }
        }

        if (!checkUserActive()) {
            await logout();
            showError(
                'Tu cuenta ha sido deshabilitada. Contacta al administrador.',
                5000,
            );
            return;
        }

        showSuccess('¡Has iniciado sesión exitosamente!', 3000);
        setTimeout(() => {
            router.push('/');
        }, 1500);
    } catch (err) {
        showError(getErrorMessage(err.code), 5000);
    } finally {
        buttonLoading.value = false;
    }
}

function onResetSuccess() {
    console.log('Enlace de recuperación enviado exitosamente');
}
</script>

<style scoped>
:deep(.card-container .p-card-content) {
    padding: 3rem 2.5rem;
}

.forgot-password-section {
    text-align: center;
    margin-top: 1.5rem;
}

.forgot-password-link {
    font-size: 0.9rem;
    color: var(--primary-color);
    text-decoration: none;
}

.forgot-password-link:hover {
    text-decoration: underline;
}

@media (max-width: 480px) {
    :deep(.card-container .p-card-content) {
        padding: 2rem 1.5rem;
    }
}

.logo-circle {
    width: 200px;
    height: 200px;
    border-radius: 50%;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1.5rem auto;
    border: 1px solid #e2e8f0;
}

.logo-image {
    width: 140px;
    height: 140px;
    object-fit: contain;
}
</style>
