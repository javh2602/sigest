<template>
    <div class="reset-password-container">
        <div class="reset-password-card">
            <div class="header-section">
                <div class="logo-circle">
                    <i class="pi pi-key logo-circle-icon"></i>
                </div>
                <h1 class="page-title">Restablecer Contraseña</h1>
                <p class="page-subtitle">SIGEST - Univalle</p>
            </div>

            <div v-if="!isValidCode" class="error-state">
                <i class="pi pi-exclamation-triangle error-icon"></i>
                <h2>Enlace inválido o expirado</h2>
                <p>
                    El enlace de recuperación de contraseña no es válido o ha
                    expirado.
                </p>
                <Button
                    label="Volver al login"
                    class="button-form"
                    @click="$router.push('/login')" />
            </div>

            <div v-else-if="passwordChanged" class="success-state">
                <i class="pi pi-check-circle success-icon"></i>
                <h2>¡Contraseña actualizada!</h2>
                <p>Tu contraseña ha sido cambiada exitosamente.</p>
                <Button
                    label="Iniciar Sesión"
                    class="button-form"
                    @click="$router.push('/login')" />
            </div>

            <form v-else @submit.prevent="onSubmit" class="reset-form">
                <FormPassword
                    id="newPassword"
                    v-model="form.newPassword"
                    label="Nueva Contraseña"
                    :error="errors.newPassword"
                    @clear-error="errors.newPassword = ''"
                    placeholder="Ingresa tu nueva contraseña" />

                <FormPassword
                    id="confirmPassword"
                    v-model="form.confirmPassword"
                    label="Confirmar Contraseña"
                    :error="errors.confirmPassword"
                    @clear-error="errors.confirmPassword = ''"
                    placeholder="Confirma tu nueva contraseña" />

                <div class="password-requirements">
                    <h4>Requisitos de la contraseña:</h4>
                    <ul>
                        <li :class="{ valid: hasMinLength }">
                            <i
                                :class="
                                    hasMinLength ? 'pi pi-check' : 'pi pi-times'
                                "></i>
                            Al menos 8 caracteres
                        </li>
                        <li :class="{ valid: hasUpperCase }">
                            <i
                                :class="
                                    hasUpperCase ? 'pi pi-check' : 'pi pi-times'
                                "></i>
                            Una letra mayúscula
                        </li>
                        <li :class="{ valid: hasLowerCase }">
                            <i
                                :class="
                                    hasLowerCase ? 'pi pi-check' : 'pi pi-times'
                                "></i>
                            Una letra minúscula
                        </li>
                        <li :class="{ valid: hasNumber }">
                            <i
                                :class="
                                    hasNumber ? 'pi pi-check' : 'pi pi-times'
                                "></i>
                            Un número
                        </li>
                    </ul>
                </div>

                <Button
                    type="submit"
                    label="Actualizar Contraseña"
                    :loading="loading"
                    class="button-form reset-submit-btn"
                    :disabled="loading || !isPasswordValid" />
            </form>
        </div>
        <Toast />
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { auth } from '@/firebase/config';
import { useNotifications } from '@/composables/useNotifications';
import { createValidator, rules } from '@/utils/validation';
import Button from 'primevue/button';
import Toast from 'primevue/toast';
import FormPassword from '@/components/forms/FormPassword.vue';

const route = useRoute();
const router = useRouter();
const { showSuccess, showError } = useNotifications();

const loading = ref(false);
const isValidCode = ref(false);
const passwordChanged = ref(false);
const oobCode = ref('');

const form = ref({
    newPassword: '',
    confirmPassword: '',
});

const errors = ref({});

const hasMinLength = computed(() => form.value.newPassword.length >= 8);
const hasUpperCase = computed(() => /[A-Z]/.test(form.value.newPassword));
const hasLowerCase = computed(() => /[a-z]/.test(form.value.newPassword));
const hasNumber = computed(() => /\d/.test(form.value.newPassword));
const passwordsMatch = computed(
    () =>
        form.value.newPassword === form.value.confirmPassword &&
        form.value.confirmPassword.length > 0
);

const isPasswordValid = computed(
    () =>
        hasMinLength.value &&
        hasUpperCase.value &&
        hasLowerCase.value &&
        hasNumber.value &&
        passwordsMatch.value
);

const resetValidator = createValidator({
    newPassword: [
        rules.required('La nueva contraseña es obligatoria'),
        rules.minLength(8, 'La contraseña debe tener al menos 8 caracteres'),
        rules.pattern(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
            'La contraseña debe contener al menos una mayúscula, una minúscula y un número'
        ),
    ],
    confirmPassword: [
        rules.required('Confirma tu contraseña'),
        rules.custom((value) => {
            if (value !== form.value.newPassword) {
                return 'Las contraseñas no coinciden';
            }
            return true;
        }),
    ],
});

function validate() {
    const { isValid, errors: validationErrors } = resetValidator(form.value);
    errors.value.newPassword = validationErrors.newPassword || '';
    errors.value.confirmPassword = validationErrors.confirmPassword || '';
    return isValid;
}

async function verifyCode() {
    try {
        oobCode.value = route.query.oobCode || '';
        if (!oobCode.value) {
            isValidCode.value = false;
            return;
        }

        await verifyPasswordResetCode(auth, oobCode.value);
        isValidCode.value = true;
    } catch (error) {
        console.error('Error verifying reset code:', error);
        isValidCode.value = false;
    }
}

async function onSubmit() {
    if (!validate() || !isPasswordValid.value) return;

    loading.value = true;
    try {
        await confirmPasswordReset(auth, oobCode.value, form.value.newPassword);
        passwordChanged.value = true;
        showSuccess('Contraseña actualizada exitosamente', 3000);
    } catch (error) {
        console.error('Error resetting password:', error);
        showError(
            'Error al actualizar la contraseña. Intenta nuevamente.',
            5000
        );
    } finally {
        loading.value = false;
    }
}

onMounted(() => {
    verifyCode();
});
</script>

<style scoped>
.reset-password-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 2rem;
}

.reset-password-card {
    background: white;
    border-radius: 20px;
    padding: 3rem;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
    width: 100%;
    max-width: 500px;
}

.header-section {
    text-align: center;
    margin-bottom: 2.5rem;
}

.logo-circle {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: linear-gradient(
        135deg,
        var(--primary-color),
        var(--primary-color-dark)
    );
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1.5rem;
    box-shadow: 0 10px 30px rgba(130, 33, 78, 0.2);
}

.logo-circle-icon {
    font-size: 2rem;
    color: white;
}

.page-title {
    font-size: 2rem;
    font-weight: 700;
    color: var(--text-color);
    margin-bottom: 0.5rem;
}

.page-subtitle {
    color: var(--text-color-secondary);
    font-size: 1.1rem;
}

.error-state,
.success-state {
    text-align: center;
    padding: 2rem 0;
}

.error-icon {
    font-size: 4rem;
    color: #ef4444;
    margin-bottom: 1rem;
}

.success-icon {
    font-size: 4rem;
    color: #10b981;
    margin-bottom: 1rem;
}

.error-state h2,
.success-state h2 {
    font-size: 1.5rem;
    margin-bottom: 1rem;
    color: var(--text-color);
}

.error-state p,
.success-state p {
    color: var(--text-color-secondary);
    margin-bottom: 2rem;
    line-height: 1.6;
}

.reset-form {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.password-requirements {
    background: var(--surface-50);
    border-radius: 12px;
    padding: 1.5rem;
    border: 1px solid var(--surface-200);
}

.password-requirements h4 {
    margin: 0 0 1rem 0;
    color: var(--text-color);
    font-size: 1rem;
    font-weight: 600;
}

.password-requirements ul {
    list-style: none;
    padding: 0;
    margin: 0;
}

.password-requirements li {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
    color: var(--text-color-secondary);
    font-size: 0.9rem;
    transition: color 0.3s ease;
}

.password-requirements li.valid {
    color: #10b981;
}

.password-requirements li i {
    font-size: 0.8rem;
    width: 16px;
}

.reset-submit-btn {
    margin-top: 1rem;
    padding: 1rem 2rem;
    font-size: 1.1rem;
}

@media (max-width: 768px) {
    .reset-password-container {
        padding: 1rem;
    }

    .reset-password-card {
        padding: 2rem;
    }

    .page-title {
        font-size: 1.5rem;
    }
}
</style>
