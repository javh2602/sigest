<template>
    <Dialog
        :visible="visible"
        modal
        :header="'Propuesta de Tema'"
        :style="{ width: '90vw', maxWidth: '700px' }"
        @hide="onClose"
        @update:visible="(val) => $emit('close')"
        :closable="true">
        <div class="multistep-container">
            <div class="steps-header">
                <div
                    v-for="(step, index) in steps"
                    :key="index"
                    class="step-item"
                    :class="{
                        active: currentStep === index,
                        completed: currentStep > index,
                    }">
                    <div class="step-number">{{ index + 1 }}</div>
                    <div class="step-title">{{ step.title }}</div>
                </div>
            </div>

            <div class="step-content">
                <div v-if="currentStep === 0" class="step-form">
                    <h3>Información Personal</h3>
                    <div class="form-grid">
                        <div class="form-row">
                            <div class="form-field">
                                <FormInput
                                    v-model="form.firstName"
                                    label="Apellidos"
                                    :error="errors.firstName"
                                    @clear-error="errors.firstName = ''"
                                    :disabled="true" />
                            </div>
                            <div class="form-field">
                                <FormInput
                                    v-model="form.lastName"
                                    label="Nombres"
                                    :error="errors.lastName"
                                    @clear-error="errors.lastName = ''"
                                    :disabled="true" />
                            </div>
                        </div>
                        <div class="form-field">
                            <FormSelect
                                id="career-select"
                                v-model="form.career"
                                label="Carrera"
                                :options="careerOptions"
                                placeholder="Seleccione su carrera"
                                :error="errors.career"
                                @clear-error="errors.career = ''"
                                required />
                        </div>
                        <div class="form-field">
                            <FormDate
                                id="graduation-date"
                                v-model="form.graduationDate"
                                label="Fecha en la que usted egresó"
                                placeholder="Especifique la fecha (d/M/yyyy)"
                                :error="errors.graduationDate"
                                @clear-error="errors.graduationDate = ''"
                                required />
                        </div>
                    </div>
                </div>

                <div v-if="currentStep === 1" class="step-form">
                    <h3>Documentos Requeridos</h3>
                    <div class="form-grid">
                        <div class="form-field">
                            <FormFileInput
                                id="solicitud-file-input"
                                label="Añada la carta de solicitud de modalidad de titulación"
                                v-model="form.solicitudFile"
                                :error="errors.solicitudFile"
                                :accept="'application/pdf'"
                                @update:file="onSolicitudFileInput"
                                @clear-error="errors.solicitudFile = ''"
                                required />
                        </div>
                        <div class="form-field">
                            <FormFileInput
                                id="documento-file-input"
                                label="Adjunte el documento del tema propuesto"
                                v-model="form.documentoFile"
                                :error="errors.documentoFile"
                                :accept="'application/pdf'"
                                @update:file="onDocumentoFileInput"
                                @clear-error="errors.documentoFile = ''"
                                required />
                        </div>
                    </div>
                </div>

                <div v-if="currentStep === 2" class="step-form">
                    <h3>Información del Tema</h3>
                    <div class="form-grid">
                        <div class="form-field">
                            <FormSelect
                                id="modalidad-select"
                                v-model="form.modalidad"
                                label="Modalidad de Titulación"
                                :options="modalidadOptions"
                                placeholder="Seleccione la modalidad"
                                :error="errors.modalidad"
                                @clear-error="errors.modalidad = ''"
                                required />
                        </div>
                        <div class="form-field">
                            <FormInput
                                v-model="form.topicTitle"
                                label="Título del Tema Propuesto"
                                placeholder="Escriba su respuesta"
                                :error="errors.topicTitle"
                                @clear-error="errors.topicTitle = ''"
                                required />
                        </div>
                        <div class="form-field">
                            <FormTextarea
                                id="topic-description"
                                v-model="form.topicDescription"
                                label="Descripción del Tema Propuesto"
                                placeholder="Describa brevemente el tema propuesto"
                                :error="errors.topicDescription"
                                @clear-error="errors.topicDescription = ''"
                                :rows="4"
                                required />
                        </div>
                    </div>
                </div>
            </div>

            <div class="step-navigation">
                <Button
                    v-if="currentStep > 0"
                    type="button"
                    label="Anterior"
                    icon="pi pi-chevron-left"
                    class="cancel-form"
                    size="small"
                    @click="previousStep" />

                <div class="nav-spacer"></div>

                <Button
                    v-if="currentStep < steps.length - 1"
                    type="button"
                    label="Siguiente"
                    icon="pi pi-chevron-right"
                    iconPos="right"
                    class="button-form"
                    @click="nextStep" />

                <Button
                    v-if="currentStep === steps.length - 1"
                    type="button"
                    label="Enviar"
                    icon="pi pi-check"
                    class="button-form"
                    :loading="loading || isSubmitting"
                    :disabled="isSubmitting || loading"
                    @click="handleSubmit" />
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue';
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import FormInput from '@/components/forms/FormInput.vue';
import FormSelect from '@/components/forms/FormSelect.vue';
import FormDate from '@/components/forms/FormDate.vue';
import FormTextarea from '@/components/forms/FormTextarea.vue';
import FormFileInput from '@/components/forms/FormFileInput.vue';
import { useAuth } from '@/composables/useAuth';

const props = defineProps({
    visible: Boolean,
    loading: Boolean,
});

const emit = defineEmits(['close', 'submit']);
const { getCurrentUser } = useAuth();

const currentStep = ref(0);
const isSubmitting = ref(false);

const steps = [
    { title: 'Información Personal' },
    { title: 'Documentos' },
    { title: 'Información del Tema' },
];

const careerOptions = [
    { label: 'IIN', value: 'IIN' },
    { label: 'IIS', value: 'IIS' },
    { label: 'IIA', value: 'IIA' },
    { label: 'IPQ', value: 'IPQ' },
    { label: 'IPG', value: 'IPG' },
];

const modalidadOptions = [
    { label: 'PROYECTO DE GRADO', value: 'PROYECTO DE GRADO' },
    { label: 'TRABAJO DIRIGIDO', value: 'TRABAJO DIRIGIDO' },
    { label: 'EXAMEN DE GRADO', value: 'EXAMEN DE GRADO' },
];

const form = reactive({
    firstName: '',
    lastName: '',
    fullName: '',
    career: '',
    graduationDate: '',
    modalidad: '',
    topicTitle: '',
    topicDescription: '',
    previousWork: '',
    solicitudFile: null,
    documentoFile: null,
});

const errors = ref({});

const loadUserData = () => {
    const currentUser = getCurrentUser();

    if (!currentUser) {
        console.error('No user available from getCurrentUser');
        return;
    }

    console.log('DEBUG - currentUser completo:', currentUser);
    console.log('DEBUG - apellidos:', currentUser.apellidos);
    console.log('DEBUG - nombres:', currentUser.nombres);

    form.firstName = currentUser.apellidos || '';
    form.lastName = currentUser.nombres || '';

    console.log('DEBUG - form.firstName (Apellidos):', form.firstName);
    console.log('DEBUG - form.lastName (Nombres):', form.lastName);

    form.fullName = currentUser.fullName || '';
};

watch(
    () => props.visible,
    (newValue) => {
        if (newValue) {
            loadUserData();
        }
    },
    { immediate: true }
);

function nextStep() {
    if (validateCurrentStep()) {
        currentStep.value++;
    }
}

function previousStep() {
    currentStep.value--;
}

function validateCurrentStep() {
    errors.value = {};

    if (currentStep.value === 0) {
        if (!form.firstName)
            errors.value.firstName = 'El nombre es obligatorio';
        if (!form.lastName)
            errors.value.lastName = 'El apellido es obligatorio';
        if (!form.career) errors.value.career = 'La carrera es obligatoria';
        if (!form.graduationDate)
            errors.value.graduationDate = 'La fecha de egreso es obligatoria';
    } else if (currentStep.value === 1) {
        if (!form.solicitudFile)
            errors.value.solicitudFile = 'La carta de solicitud es obligatoria';
        if (!form.documentoFile)
            errors.value.documentoFile = 'El documento es obligatorio';
    } else if (currentStep.value === 2) {
        if (!form.modalidad)
            errors.value.modalidad = 'La modalidad es obligatoria';
        if (!form.topicTitle)
            errors.value.topicTitle = 'El título del tema es obligatorio';
        if (!form.topicDescription)
            errors.value.topicDescription = 'La descripción del tema es obligatoria';
    }

    return Object.keys(errors.value).length === 0;
}

function onSolicitudFileInput(file) {
    form.solicitudFile = file;
    if (file) {
        errors.value.solicitudFile = '';
    }
}

function onDocumentoFileInput(file) {
    form.documentoFile = file;
    if (file) {
        errors.value.documentoFile = '';
    }
}

function handleSubmit() {
    if (isSubmitting.value || props.loading) return;

    if (validateCurrentStep()) {
        isSubmitting.value = true;
        const composedFullName = `${form.firstName} ${form.lastName}`.trim();
        emit('submit', {
            ...form,
            fullName: composedFullName,
            fullNameLower: composedFullName.toLowerCase(),
        });
    }
}

function onClose() {
    currentStep.value = 0;
    isSubmitting.value = false;
    Object.keys(form).forEach((key) => {
        if (typeof form[key] === 'string') {
            form[key] = '';
        } else {
            form[key] = null;
        }
    });
    errors.value = {};
    emit('close');
}
</script>

<style scoped>
.multistep-container {
    display: flex;
    flex-direction: column;
    min-height: 500px;
    max-height: 80vh;
}

.steps-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    padding: 0 1rem;
    border-bottom: 2px solid #e5e7eb;
    padding-bottom: 1rem;
}

.step-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: 1;
    position: relative;
}

.step-item:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 15px;
    right: -50%;
    width: 100%;
    height: 2px;
    background-color: #e5e7eb;
    z-index: 0;
}

.step-item.completed:not(:last-child)::after {
    background-color: var(--primary-color);
}

.step-number {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #e5e7eb;
    color: #6b7280;
    font-weight: bold;
    font-size: 0.9rem;
    position: relative;
    z-index: 1;
    transition: all 0.3s ease;
}

.step-item.active .step-number {
    background-color: var(--primary-color);
    color: white;
}

.step-item.completed .step-number {
    background-color: var(--primary-color);
    color: white;
}

.step-title {
    margin-top: 0.5rem;
    font-size: 0.85rem;
    color: #6b7280;
    text-align: center;
    font-weight: 500;
}

.step-item.active .step-title {
    color: var(--primary-color);
    font-weight: 600;
}

.step-content {
    flex: 1;
    overflow-y: auto;
    padding: 1rem 1.5rem;
    margin-bottom: 1rem;
    max-height: 50vh;
}

.step-form h3 {
    color: #374151;
    margin-bottom: 1.5rem;
    font-size: 1.25rem;
    font-weight: 600;
}

.form-grid {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.form-row {
    display: flex;
    gap: 1rem;
}

.form-row .form-field {
    flex: 1;
}

.form-field {
    display: flex;
    flex-direction: column;
}

.file-info {
    color: #6b7280;
    font-size: 0.8rem;
    margin-top: 0.5rem;
    line-height: 1.4;
}

.step-navigation {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    padding-top: 1rem;
    border-top: 1px solid #e5e7eb;
    margin-top: 1rem;
}

.nav-spacer {
    flex: 1;
}

@media (max-width: 768px) {
    .steps-header {
        flex-direction: column;
        gap: 1rem;
    }

    .step-item {
        flex-direction: row;
        gap: 0.5rem;
    }

    .step-item:not(:last-child)::after {
        display: none;
    }

    .step-title {
        margin-top: 0;
    }

    .form-row {
        flex-direction: column;
        gap: 1.5rem;
    }

    .step-navigation {
        flex-direction: column-reverse;
        gap: 0.5rem;
    }

    .step-navigation .button-form,
    .step-navigation .cancel-form {
        width: 100%;
        justify-content: center;
    }

    .nav-spacer {
        display: none;
    }
}
</style>
