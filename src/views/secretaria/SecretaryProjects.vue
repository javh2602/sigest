<template>
    <div class="secretaria-students">
        <PageHeader
            title="Registro de Estudiantes"
            :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="students-content">
                    <h3>Gestión de Estudiantes</h3>
                    <p>
                        Esta es la página de registro de estudiantes para
                        secretaría.
                    </p>
                    <Button
                        label="Designar Tutor a Proyecto"
                        icon="pi pi-user-plus"
                        class="p-button-success"
                        @click="openDialog" />
                    <Dialog
                        v-model:visible="showDialog"
                        modal
                        header="Nuevo Proyecto"
                        :style="{ width: '35rem' }">
                        <div class="dialog-content">
                            <form @submit.prevent="handleSubmit">
                                <div class="form-field">
                                    <FormInput
                                        id="projectName"
                                        v-model="form.projectName"
                                        label="Nombre del Proyecto"
                                        required
                                        :error="errors.projectName"
                                        @clear-error="
                                            errors.projectName = ''
                                        " />
                                </div>
                                <div class="form-field">
                                    <FormInput
                                        id="projectDescription"
                                        v-model="form.projectDescription"
                                        label="Descripción"
                                        required
                                        :error="errors.projectDescription"
                                        @clear-error="
                                            errors.projectDescription = ''
                                        " />
                                </div>
                                <div class="form-field">
                                    <FormVSelect
                                        id="student"
                                        v-model="form.studentId"
                                        :options="students"
                                        label="Estudiante"
                                        required
                                        optionLabel="fullName"
                                        optionValue="id"
                                        :error="errors.studentId"
                                        @clear-error="errors.studentId = ''"
                                        placeholder="Seleccione un estudiante"
                                        :disabled="loadingUsers" />
                                </div>
                                <div class="form-field">
                                    <FormVSelect
                                        id="tutor"
                                        v-model="form.tutorId"
                                        :options="tutors"
                                        label="Tutor"
                                        required
                                        optionLabel="fullName"
                                        optionValue="id"
                                        :error="errors.tutorId"
                                        @clear-error="errors.tutorId = ''"
                                        placeholder="Seleccione un tutor"
                                        :disabled="loadingUsers" />
                                    <div
                                        v-if="
                                            !loadingUsers && tutors.length === 0
                                        "
                                        style="
                                            color: #b91c1c;
                                            font-size: 0.95rem;
                                            margin-top: 0.25rem;
                                        ">
                                        No hay tutores disponibles.
                                    </div>
                                </div>
                                <FormActions
                                    :submit-label="'Crear Proyecto'"
                                    :cancel-label="'Cancelar'"
                                    @cancel="showDialog = false" />
                            </form>
                        </div>
                    </Dialog>
                </div>
            </template>
        </Card>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import FormInput from '@/components/forms/FormInput.vue';
import FormSelect from '@/components/forms/FormSelect.vue';
import FormActions from '@/components/forms/FormActions.vue';
import FormVSelect from '@/components/forms/FormVSelect.vue';
import {
    getUsersByRole,
    getStudentsWithoutProject,
} from '@/composables/useUsers';
import { useCreateProject } from '@/composables/useProjects';

const breadcrumbItems = ref([
    { label: 'Secretaría' },
    { label: 'Asignar Tutor' },
]);

const showDialog = ref(false);
const form = ref({
    projectName: '',
    projectDescription: '',
    studentId: '',
    tutorId: '',
});
const errors = ref({
    projectName: '',
    projectDescription: '',
    studentId: '',
    tutorId: '',
});

const students = ref([]);
const tutors = ref([]);
const loadingUsers = ref(false);
const createProjectMutation = useCreateProject();

async function loadUsers() {
    loadingUsers.value = true;
    try {
        students.value = await getStudentsWithoutProject();
        tutors.value = await getUsersByRole('Docente');
    } catch (e) {
        students.value = [];
        tutors.value = [];
    } finally {
        loadingUsers.value = false;
    }
}

onMounted(loadUsers);

function openDialog() {
    showDialog.value = true;
    loadUsers();
}

async function handleSubmit() {
    errors.value = {
        projectName: '',
        projectDescription: '',
        studentId: '',
        tutorId: '',
    };
    if (!form.value.projectName)
        errors.value.projectName = 'El nombre es obligatorio';
    if (!form.value.projectDescription)
        errors.value.projectDescription = 'La descripción es obligatoria';
    if (!form.value.studentId)
        errors.value.studentId = 'Seleccione un estudiante';
    if (!form.value.tutorId) errors.value.tutorId = 'Seleccione un tutor';
    if (Object.values(errors.value).some((e) => e)) return;

    try {
        await createProjectMutation.mutateAsync({
            projectName: form.value.projectName,
            projectDescription: form.value.projectDescription,
            studentId: form.value.studentId,
            tutorId: form.value.tutorId,
        });
        showDialog.value = false;
        form.value = {
            projectName: '',
            projectDescription: '',
            studentId: '',
            tutorId: '',
        };
    } catch (error) {
        console.error('Error al crear el proyecto:', error);
    }
}
</script>

<style scoped>
.students-content {
    padding: 2rem;
    text-align: center;
}

.students-content h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.students-content p {
    color: #6b7280;
    font-size: 1.1rem;
}
.dialog-content {
    padding: 1rem 0;
}
.form-field {
    margin-bottom: 1.25rem;
}
</style>
