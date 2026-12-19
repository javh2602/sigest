<template>
    <div class="form-container">
        <form @submit.prevent="handleSubmit" class="user-form">
            <div class="form-flex">
                <div class="form-row">
                    <div class="form-field">
                        <FormInput
                            id="firstName"
                            v-model="formData.firstName"
                            label="Nombres"
                            required
                            :error="errors.firstName"
                            @clear-error="errors.firstName = ''"
                            :disabled="isEditing" />
                    </div>
                    <div class="form-field">
                        <FormInput
                            id="lastName"
                            v-model="formData.lastName"
                            label="Apellidos"
                            required
                            :error="errors.lastName"
                            @clear-error="errors.lastName = ''"
                            :disabled="isEditing" />
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-field">
                        <FormInput
                            id="cedula"
                            v-model="formData.cedula"
                            label="Cédula de Identidad"
                            required
                            :error="errors.cedula"
                            @clear-error="errors.cedula = ''"
                            :disabled="isEditing" />
                    </div>
                    <div class="form-field">
                        <FormInput
                            id="email"
                            v-model="formData.email"
                            type="email"
                            label="Email"
                            required
                            :error="errors.email"
                            @clear-error="errors.email = ''"
                            :disabled="isEditing" />
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-field">
                        <FormInput
                            id="phone"
                            v-model="formData.phone"
                            label="Teléfono"
                            required
                            :error="errors.phone"
                            @clear-error="errors.phone = ''" />
                    </div>
                    <div class="form-field">
                        <FormSelect
                            id="role"
                            v-model="formData.role"
                            :options="roleOptions"
                            label="Tipo de Usuario"
                            required
                            :error="errors.role"
                            @clear-error="errors.role = ''" />
                    </div>
                </div>
                <div
                    v-if="formData.role === USER_ROLES.DOCENTE"
                    class="form-row">
                    <div class="form-field full-width">
                        <FormInput
                            id="specialty"
                            v-model="formData.specialty"
                            label="Especialidad"
                            required
                            :error="errors.specialty"
                            @clear-error="errors.specialty = ''" />
                    </div>
                </div>
            </div>
            <FormActions
                :submit-label="
                    isEditing
                        ? loading
                            ? 'Actualizando'
                            : 'Actualizar'
                        : loading
                          ? 'Guardando'
                          : 'Guardar'
                "
                :loading="loading || isSubmitting"
                :disabled="isSubmitting || loading"
                @cancel="cancel" />
        </form>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { createValidator, rules } from '@/utils/validation';
import { USER_ROLES } from '@/utils/constants';
import FormInput from '@/components/forms/FormInput.vue';
import FormSelect from '@/components/forms/FormSelect.vue';
import FormActions from '@/components/forms/FormActions.vue';

const props = defineProps({
    user: {
        type: Object,
        default: null,
    },
    loading: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['save', 'cancel', 'error']);

const isSubmitting = ref(false);

const roleOptions = [
    { label: 'Administrador', value: USER_ROLES.ADMIN },
    { label: 'Secretaria', value: USER_ROLES.SECRETARIA },
    { label: 'Estudiante', value: USER_ROLES.ESTUDIANTE },
    { label: 'Docente', value: USER_ROLES.DOCENTE },
    { label: 'Directora', value: USER_ROLES.DIRECTORA },
    { label: 'Coordinadora', value: USER_ROLES.COORDINADORA },
    { label: 'DAAP', value: USER_ROLES.DAAP },
];

const formData = ref({
    firstName: '',
    lastName: '',
    fullName: '',
    cedula: '',
    email: '',
    phone: '',
    role: '',
    specialty: '',
    active: true,
});

const errors = ref({});

const isEditing = computed(() => !!props.user);

const validator = createValidator({
    firstName: [
        rules.required('El/Los nombre(s) son obligatorios'),
        rules.minLength(2, 'El nombre debe tener al menos 2 caracteres'),
    ],
    lastName: [
        rules.required('El/Los apellido(s) son obligatorios'),
        rules.minLength(2, 'El apellido debe tener al menos 2 caracteres'),
    ],
    cedula: [
        rules.required('La cédula es obligatoria'),
        rules.minLength(5, 'La cédula debe tener al menos 5 caracteres'),
    ],
    email: [
        rules.required('El email es obligatorio'),
        rules.email(),
        (val) => {
            if (!val) return true;
            const emailStr = String(val).toLowerCase().trim();
            if (
                !emailStr.endsWith('@est.univalle.edu') &&
                !emailStr.endsWith('@univalle.edu')
            ) {
                return 'El correo debe terminar en @est.univalle.edu o @univalle.edu';
            }
            return true;
        },
    ],
    phone: [
        rules.required('El teléfono es obligatorio'),
        rules.pattern(/^\d+$/, 'El teléfono debe contener solo números'),
        rules.minLength(6, 'El teléfono debe tener al menos 6 dígitos'),
        rules.maxLength(20, 'El teléfono no puede tener más de 20 dígitos'),
    ],
    role: [rules.required('Debe seleccionar un rol')],
    specialty: [
        (val, data) =>
            data.role === USER_ROLES.DOCENTE
                ? rules.required('La especialidad es obligatoria')(val)
                : true,
    ],
});

const resetForm = () => {
    formData.value = {
        firstName: '',
        lastName: '',
        fullName: '',
        cedula: '',
        email: '',
        phone: '',
        role: '',
        specialty: '',
        active: true,
    };
    errors.value = {};
    isSubmitting.value = false;
};

watch(
    () => props.user,
    (newUser) => {
        if (newUser) {
            let first = '';
            let last = '';
            if (newUser.firstName || newUser.lastName) {
                first = newUser.firstName
                    ? String(newUser.firstName).toUpperCase()
                    : '';
                last = newUser.lastName
                    ? String(newUser.lastName).toUpperCase()
                    : '';
            } else if (newUser.fullName) {
                const parts = String(newUser.fullName).split(' ');
                first = parts.slice(0, -1).join(' ') || parts[0] || '';
                last = parts.slice(-1).join(' ') || '';
                first = first.toUpperCase();
                last = last.toUpperCase();
            }

            formData.value = {
                firstName: first,
                lastName: last,
                fullName: newUser.fullName
                    ? String(newUser.fullName).toUpperCase()
                    : `${first} ${last}`.trim(),
                cedula: newUser.cedula || '',
                email: newUser.email || '',
                phone: newUser.phone || '',
                role: newUser.role || '',
                specialty: newUser.specialty || '',
                active: newUser.active ?? true,
            };
        } else {
            resetForm();
        }
    },
    { immediate: true },
);

watch(
    () => formData.value.firstName,
    (newVal) => {
        if (newVal == null) return;
        const upper = String(newVal).toUpperCase();
        if (upper !== newVal) {
            formData.value.firstName = upper;
        }
    },
);

watch(
    () => formData.value.lastName,
    (newVal) => {
        if (newVal == null) return;
        const upper = String(newVal).toUpperCase();
        if (upper !== newVal) {
            formData.value.lastName = upper;
        }
    },
);

const handleSubmit = () => {
    if (isSubmitting.value || props.loading) return;

    const dataForValidation = {
        ...formData.value,
        fullName: `${formData.value.firstName || ''} ${
            formData.value.lastName || ''
        }`.trim(),
    };
    const validation = validator(dataForValidation);
    errors.value = validation.errors || {};
    if (!validation.isValid) {
        emit('error', errors.value);
        return;
    }

    isSubmitting.value = true;
    const cleanedFirst = String(formData.value.firstName || '').trim();
    const cleanedLast = String(formData.value.lastName || '').trim();
    const composedFullName = `${cleanedFirst} ${cleanedLast}`.trim();
    const dataToSend = {
        ...formData.value,
        firstName: cleanedFirst.toUpperCase(),
        lastName: cleanedLast.toUpperCase(),
        fullName: composedFullName.toUpperCase(),
        fullNameLower: composedFullName.toLowerCase(),
    };

    console.log('Datos enviados desde el formulario:', dataToSend);
    emit('save', dataToSend);
};

watch(
    () => props.loading,
    (newLoading, oldLoading) => {
        if (oldLoading && !newLoading) {
            isSubmitting.value = false;
        }
    },
);

const cancel = () => {
    resetForm();
    emit('cancel');
};
</script>

<style scoped>
.form-container {
    max-width: 600px;
    margin: 0 auto;
}

.user-form {
    padding: 0rem;
}

.form-flex {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.full-width {
    width: 100%;
}

.form-row {
    display: flex;
    gap: 1rem;
}

.form-row .form-field {
    flex: 1 1 0;
}

.form-field {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.form-field label {
    font-weight: 500;
    color: #374151;
    font-size: 0.875rem;
}

@media (max-width: 768px) {
    .form-row {
        flex-direction: column;
        gap: 0.5rem;
    }
}
</style>
