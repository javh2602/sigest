<template>
    <div class="form-container">
        <form @submit.prevent="handleSubmit" class="assign-advisor-form">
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
                        id="advisor-select"
                        v-model="formData.advisorId"
                        label="Seleccionar Asesor"
                        :options="advisorOptions"
                        option-value="id"
                        option-label="displayName"
                        placeholder="Seleccione un asesor"
                        :error="errors.advisorId"
                        @clear-error="errors.advisorId = ''"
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
import { useTopicAdvisor } from '@/composables/useTopicAdvisor';

const props = defineProps({
    topicId: {
        type: String,
        required: true,
    },
    loading: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['save', 'cancel', 'error']);

const { advisorOptions, loadAdvisors, isAssigning } = useTopicAdvisor();

const isSubmitting = ref(false);

watch([() => props.loading, isAssigning], ([newLoading, newIsAssigning]) => {
    if (!newLoading && !newIsAssigning) {
        isSubmitting.value = false;
    }
});

const formData = ref({
    advisorId: null,
});

const errors = ref({
    advisorId: '',
});

const selectedDocente = computed(() => {
    if (!formData.value.advisorId) return null;
    return (
        advisorOptions.value.find((a) => a.id === formData.value.advisorId) ||
        null
    );
});

const loadAdvisorOptions = async () => {
    try {
        await loadAdvisors();
    } catch (error) {
        console.error('Error cargando asesores:', error);
        emit('error', 'Error al cargar la lista de asesores');
    }
};

const handleSubmit = () => {
    if (isSubmitting.value || props.loading || isAssigning.value) return;

    errors.value = {
        advisorId: '',
    };

    let hasErrors = false;

    if (!formData.value.advisorId) {
        errors.value.advisorId = 'Debe seleccionar un asesor';
        hasErrors = true;
    }

    if (hasErrors) {
        return;
    }

    isSubmitting.value = true;
    emit('save', {
        topicId: props.topicId,
        advisorId: formData.value.advisorId,
    });
};

const cancel = () => {
    emit('cancel');
};

onMounted(() => {
    loadAdvisorOptions();
});
</script>

<style scoped>
.form-container {
    width: 100%;
}

.assign-advisor-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.form-flex {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.form-field {
    display: flex;
    flex-direction: column;
}

.form-field.full-width {
    width: 100%;
}

.form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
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
    .form-row {
        grid-template-columns: 1fr;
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
