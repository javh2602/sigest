<template>
    <div class="form-container">
        <form @submit.prevent="handleSubmit" class="assign-tutor-form">
            <div v-if="selectedDocente" class="docente-stats-card">
                <h4 class="stats-title">
                    <i class="pi pi-chart-bar"></i>
                    Disponibilidad de {{ selectedDocente.fullName }}
                </h4>
                <div class="stats-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Rol</th>
                                <th>En Curso</th>
                                <th>Finalizados</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <span class="role-badge asesor"
                                        >Asesor</span
                                    >
                                </td>
                                <td>
                                    {{ selectedDocente.stats.temasEnCurso }}
                                </td>
                                <td>
                                    {{ selectedDocente.stats.temasConcluidos }}
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <span class="role-badge tutor">Tutor</span>
                                </td>
                                <td>
                                    {{ selectedDocente.stats.perfilesEnCurso }}
                                </td>
                                <td>
                                    {{
                                        selectedDocente.stats.perfilesConcluidos
                                    }}
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <span class="role-badge tribunal"
                                        >Tribunal</span
                                    >
                                </td>
                                <td>
                                    {{
                                        selectedDocente.stats.tribunalesEnCurso
                                    }}
                                </td>
                                <td>
                                    {{
                                        selectedDocente.stats
                                            .tribunalesConcluidos
                                    }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="form-flex">
                <div class="form-field full-width">
                    <FormVSelect
                        id="tutor-select"
                        v-model="formData.tutorId"
                        label="Seleccionar Tutor"
                        :options="tutorOptions"
                        option-value="id"
                        option-label="displayName"
                        placeholder="Seleccione un tutor"
                        :error="errors.tutorId"
                        @clear-error="errors.tutorId = ''"
                        required />
                </div>
            </div>
            <FormActions
                submit-label="Asignar"
                :loading="loading || isAssigning || isSubmitting"
                :disabled="isSubmitting || loading || isAssigning"
                @cancel="cancel" />
        </form>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import FormVSelect from '@/components/forms/FormVSelect.vue';
import FormActions from '@/components/forms/FormActions.vue';
import { useTopicTutor } from '@/composables/useTopicTutor';

const props = defineProps({
    topic: {
        type: Object,
        required: true,
    },
    loading: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['assigned', 'cancel', 'error']);

const { tutorOptions, loadTutors, isAssigning } = useTopicTutor();

const isSubmitting = ref(false);

watch([() => props.loading, isAssigning], ([newLoading, newIsAssigning]) => {
    if (!newLoading && !newIsAssigning) {
        isSubmitting.value = false;
    }
});

const formData = ref({
    tutorId: null,
});

const errors = ref({
    tutorId: '',
});

const selectedDocente = computed(() => {
    if (!formData.value.tutorId) return null;
    return (
        tutorOptions.value.find((t) => t.id === formData.value.tutorId) || null
    );
});

const isValid = computed(() => {
    return (
        formData.value.tutorId &&
        !Object.values(errors.value).some((error) => error) &&
        !isSubmitting.value
    );
});

const validate = () => {
    const newErrors = {};

    if (!formData.value.tutorId) {
        newErrors.tutorId = 'Debe seleccionar un tutor';
    }

    errors.value = newErrors;
    return Object.keys(newErrors).length === 0;
};

const handleSubmit = async () => {
    if (isSubmitting.value || props.loading || isAssigning.value) return;
    if (!validate()) return;

    isSubmitting.value = true;
    try {
        emit('assigned', {
            tutorId: formData.value.tutorId,
        });
    } catch (error) {
        console.error('Error en el formulario:', error);
        emit('error', error);
        isSubmitting.value = false;
    }
};

const cancel = () => {
    emit('cancel');
};

onMounted(async () => {
    try {
        await loadTutors();
    } catch (error) {
        console.error('Error cargando tutores:', error);
        emit('error', error);
    }
});
</script>

<style scoped>
.form-container {
    padding: 1rem;
}

.assign-tutor-form {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.form-flex {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
}

.form-field {
    flex: 1;
    min-width: 250px;
}

.form-field.full-width {
    flex-basis: 100%;
}

.docente-stats-card {
    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 1rem;
    margin-bottom: 0.5rem;
}

.stats-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.95rem;
    font-weight: 600;
    color: #334155;
    margin: 0 0 0.75rem 0;
}

.stats-title i {
    color: #6366f1;
}

.stats-table {
    overflow-x: auto;
}

.stats-table table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.85rem;
}

.stats-table th,
.stats-table td {
    padding: 0.5rem 0.75rem;
    text-align: center;
    border-bottom: 1px solid #e2e8f0;
}

.stats-table th {
    background-color: #f1f5f9;
    font-weight: 600;
    color: #475569;
    font-size: 0.8rem;
    text-transform: uppercase;
}

.stats-table th:first-child,
.stats-table td:first-child {
    text-align: left;
}

.stats-table tbody tr:hover {
    background-color: #f8fafc;
}

.stats-table tbody tr:last-child td {
    border-bottom: none;
}

.role-badge {
    display: inline-block;
    padding: 0.2rem 0.6rem;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 600;
}

.role-badge.asesor {
    background-color: #dbeafe;
    color: #1e40af;
}

.role-badge.tutor {
    background-color: #dcfce7;
    color: #166534;
}

.role-badge.tribunal {
    background-color: #fef3c7;
    color: #92400e;
}

@media (max-width: 768px) {
    .form-field {
        min-width: 100%;
    }

    .stats-table {
        font-size: 0.8rem;
    }

    .stats-table th,
    .stats-table td {
        padding: 0.4rem 0.5rem;
    }
}
</style>
