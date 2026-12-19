<template>
    <div class="form-container">
        <form @submit.prevent="handleSubmit" class="assign-tribunals-form">
            <div
                v-if="selectedTribunal1 || selectedTribunal2"
                class="tribunals-stats-container">
                <div v-if="selectedTribunal1" class="docente-stats-card">
                    <h4 class="stats-title">
                        <i class="pi pi-chart-bar"></i>
                        Disponibilidad de {{ selectedTribunal1.fullName }}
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
                                        {{
                                            selectedTribunal1.stats.temasEnCurso
                                        }}
                                    </td>
                                    <td>
                                        {{
                                            selectedTribunal1.stats
                                                .temasConcluidos
                                        }}
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <span class="role-badge tutor"
                                            >Tutor</span
                                        >
                                    </td>
                                    <td>
                                        {{
                                            selectedTribunal1.stats
                                                .perfilesEnCurso
                                        }}
                                    </td>
                                    <td>
                                        {{
                                            selectedTribunal1.stats
                                                .perfilesConcluidos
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
                                            selectedTribunal1.stats
                                                .tribunalesEnCurso
                                        }}
                                    </td>
                                    <td>
                                        {{
                                            selectedTribunal1.stats
                                                .tribunalesConcluidos
                                        }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div v-if="selectedTribunal2" class="docente-stats-card">
                    <h4 class="stats-title">
                        <i class="pi pi-chart-bar"></i>
                        Disponibilidad de {{ selectedTribunal2.fullName }}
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
                                        {{
                                            selectedTribunal2.stats.temasEnCurso
                                        }}
                                    </td>
                                    <td>
                                        {{
                                            selectedTribunal2.stats
                                                .temasConcluidos
                                        }}
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <span class="role-badge tutor"
                                            >Tutor</span
                                        >
                                    </td>
                                    <td>
                                        {{
                                            selectedTribunal2.stats
                                                .perfilesEnCurso
                                        }}
                                    </td>
                                    <td>
                                        {{
                                            selectedTribunal2.stats
                                                .perfilesConcluidos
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
                                            selectedTribunal2.stats
                                                .tribunalesEnCurso
                                        }}
                                    </td>
                                    <td>
                                        {{
                                            selectedTribunal2.stats
                                                .tribunalesConcluidos
                                        }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div class="form-flex">
                <div class="form-field full-width">
                    <FormVSelect
                        id="tribunal1-select"
                        v-model="formData.tribunal1Id"
                        label="Seleccionar Tribunal 1"
                        :options="filteredTribunal1Options"
                        option-value="id"
                        option-label="displayName"
                        placeholder="Seleccione el primer tribunal"
                        :error="errors.tribunal1Id"
                        @clear-error="errors.tribunal1Id = ''"
                        required />
                </div>
                <div class="form-field full-width">
                    <FormVSelect
                        id="tribunal2-select"
                        v-model="formData.tribunal2Id"
                        label="Seleccionar Tribunal 2"
                        :options="filteredTribunal2Options"
                        option-value="id"
                        option-label="displayName"
                        placeholder="Seleccione el segundo tribunal"
                        :error="errors.tribunal2Id"
                        @clear-error="errors.tribunal2Id = ''"
                        required />
                </div>
            </div>
            <FormActions
                submit-label="Asignar Tribunales"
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
import { useProfileTribunals } from '@/composables/useProfileTribunals';

const props = defineProps({
    profile: {
        type: Object,
        required: true,
    },
    loading: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['assigned', 'cancel', 'error']);

const { tribunalOptions, loadTribunals, isAssigning } = useProfileTribunals();

const isSubmitting = ref(false);

watch([() => props.loading, isAssigning], ([newLoading, newIsAssigning]) => {
    if (!newLoading && !newIsAssigning) {
        isSubmitting.value = false;
    }
});

const formData = ref({
    tribunal1Id: null,
    tribunal2Id: null,
});

const errors = ref({
    tribunal1Id: '',
    tribunal2Id: '',
});

const selectedTribunal1 = computed(() => {
    if (!formData.value.tribunal1Id) return null;
    return (
        tribunalOptions.value.find(
            (t) => t.id === formData.value.tribunal1Id,
        ) || null
    );
});

const selectedTribunal2 = computed(() => {
    if (!formData.value.tribunal2Id) return null;
    return (
        tribunalOptions.value.find(
            (t) => t.id === formData.value.tribunal2Id,
        ) || null
    );
});

const filteredTribunal1Options = computed(() => {
    return tribunalOptions.value.filter((tribunal) => {
        if (props.profile?.tutorId && tribunal.id === props.profile.tutorId)
            return false;
        if (
            formData.value.tribunal2Id &&
            tribunal.id === formData.value.tribunal2Id
        )
            return false;
        return true;
    });
});

const filteredTribunal2Options = computed(() => {
    return tribunalOptions.value.filter((tribunal) => {
        if (props.profile?.tutorId && tribunal.id === props.profile.tutorId)
            return false;
        if (
            formData.value.tribunal1Id &&
            tribunal.id === formData.value.tribunal1Id
        )
            return false;
        return true;
    });
});

const validate = () => {
    const newErrors = {};

    if (!formData.value.tribunal1Id) {
        newErrors.tribunal1Id = 'Debe seleccionar el primer tribunal';
    }

    if (!formData.value.tribunal2Id) {
        newErrors.tribunal2Id = 'Debe seleccionar el segundo tribunal';
    }

    if (
        formData.value.tribunal1Id &&
        formData.value.tribunal2Id &&
        formData.value.tribunal1Id === formData.value.tribunal2Id
    ) {
        newErrors.tribunal2Id = 'Los tribunales deben ser diferentes';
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
            tribunal1Id: formData.value.tribunal1Id,
            tribunal2Id: formData.value.tribunal2Id,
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
        await loadTribunals();
    } catch (error) {
        console.error('Error cargando tribunales:', error);
        emit('error', error);
    }
});
</script>

<style scoped>
.form-container {
    padding: 1rem;
}

.assign-tribunals-form {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.form-flex {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.form-field {
    flex: 1;
    min-width: 250px;
}

.form-field.full-width {
    flex-basis: 100%;
}

.tribunals-stats-container {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.docente-stats-card {
    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 1rem;
    margin-bottom: 0;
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
