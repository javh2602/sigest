<template>
    <div class="forms-links-page">
        <PageHeader :title="title" :breadcrumb="breadcrumbItems" />

        <Card class="forms-card">
            <template #header>
                <div class="card-header">
                    <div class="header-actions" v-if="canManage">
                        <button class="button-form" @click="openCreateDialog">
                            <i class="pi pi-plus"></i>
                            Nuevo Formulario
                        </button>
                    </div>
                </div>
            </template>

            <template #content>
                <div v-if="isLoading" class="state-message">Cargando...</div>
                <div
                    v-else-if="filteredForms.length === 0"
                    class="state-message">
                    No hay formularios disponibles para esta seccion.
                </div>
                <div v-else class="cards-grid">
                    <article
                        v-for="form in filteredForms"
                        :key="form.id"
                        class="form-card">
                        <div class="card-content">
                            <div class="card-meta">
                                <span
                                    v-for="aud in form.audiences || []"
                                    :key="`${form.id}-${aud}`"
                                    class="audience-pill">
                                    {{ aud }}
                                </span>
                            </div>
                            <h4 class="form-title">{{ form.title }}</h4>
                            <p class="form-description">
                                {{
                                    form.description ||
                                    'Sin descripcion adicional.'
                                }}
                            </p>
                        </div>
                        <div class="card-actions">
                            <button
                                class="button-form"
                                @click="openExternalLink(form.url)">
                                <i class="pi pi-external-link"></i>
                                Ir al formulario
                            </button>
                            <template v-if="canManage">
                                <button
                                    class="cancel-form icon-only"
                                    title="Editar"
                                    aria-label="Editar formulario"
                                    @click="openEditDialog(form)">
                                    <i class="pi pi-pencil"></i>
                                </button>
                                <button
                                    class="button-form btn-danger icon-only"
                                    title="Eliminar"
                                    aria-label="Eliminar formulario"
                                    :disabled="deleteMutation.isPending.value"
                                    @click="confirmDelete(form)">
                                    <i class="pi pi-trash"></i>
                                </button>
                            </template>
                        </div>
                    </article>
                </div>
            </template>
        </Card>

        <Dialog
            v-model:visible="showDialog"
            modal
            :header="selectedForm ? 'Editar Formulario' : 'Nuevo Formulario'"
            :style="{ width: '42rem' }"
            v-if="canManage">
            <form class="dialog-form" @submit.prevent="saveForm">
                <FormInput
                    id="form-title"
                    v-model="formData.title"
                    label="Titulo"
                    required
                    placeholder="Ej: FORMULARIO 5 - ..."
                    :error="fieldErrors.title"
                    @clear-error="fieldErrors.title = ''" />

                <FormTextarea
                    id="form-description"
                    v-model="formData.description"
                    label="Descripcion"
                    :rows="3"
                    placeholder="Descripcion corta del formulario" />

                <FormInput
                    id="form-url"
                    v-model="formData.url"
                    type="url"
                    label="URL"
                    required
                    placeholder="https://..."
                    :error="fieldErrors.url"
                    @clear-error="fieldErrors.url = ''" />

                <div class="input-group">
                    <FormLabel
                        label="Mostrar para"
                        required
                        forId="form-audience" />
                    <div
                        id="form-audience"
                        class="audience-options"
                        :class="{
                            'audience-invalid': !!fieldErrors.audiences,
                        }">
                        <div
                            v-for="option in audienceOptions"
                            :key="option.value"
                            class="check-option">
                            <Checkbox
                                :inputId="`aud-${option.value}`"
                                v-model="formData.audiences"
                                :value="option.value" />
                            <label :for="`aud-${option.value}`">{{
                                option.label
                            }}</label>
                        </div>
                    </div>
                    <div class="error-space">
                        <small
                            class="error-message error-text"
                            :style="{
                                opacity: fieldErrors.audiences ? 1 : 0,
                                visibility: fieldErrors.audiences
                                    ? 'visible'
                                    : 'hidden',
                                height: '1.2rem',
                                display: 'flex',
                                alignItems: 'center',
                            }">
                            <i class="pi pi-exclamation-triangle"></i>
                            {{ fieldErrors.audiences || ' ' }}
                        </small>
                    </div>
                </div>

                <FormActions
                    :submit-label="selectedForm ? 'Actualizar' : 'Guardar'"
                    :loading="isSaving"
                    :disabled="isSaving"
                    @cancel="closeDialog" />
            </form>
        </Dialog>

        <Alert
            v-model:visible="showDeleteAlert"
            title="Confirmar Eliminacion de Formulario"
            :message="deleteAlertMessage"
            severity="success"
            confirmLabel="Eliminar Formulario"
            cancelLabel="Cancelar"
            :loading="deleteAlertLoading"
            @confirm="handleDeleteConfirm" />
    </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Card from 'primevue/card';
import Checkbox from 'primevue/checkbox';
import Dialog from 'primevue/dialog';
import PageHeader from '@/components/ui/PageHeader.vue';
import Alert from '@/components/ui/Alert.vue';
import FormActions from '@/components/forms/FormActions.vue';
import FormInput from '@/components/forms/FormInput.vue';
import FormLabel from '@/components/forms/FormLabel.vue';
import FormTextarea from '@/components/forms/FormTextarea.vue';
import { useNotifications } from '@/composables/useNotifications';
import { useAuth } from '@/composables/useAuth';
import {
    useCreateFormLink,
    useDeleteFormLink,
    useFormAudiences,
    useFormsLinks,
    useUpdateFormLink,
} from '@/composables/useFormsLinks';
import { DEFAULT_FORM_LINKS_2026 } from '@/services/formLinkService';

const props = defineProps({
    title: {
        type: String,
        default: 'Formularios',
    },
    audiencesFilter: {
        type: Array,
        default: () => [],
    },
    canManage: {
        type: Boolean,
        default: false,
    },
});

const router = useRouter();
const route = useRoute();
const { user } = useAuth();

const { showError, showSuccess } = useNotifications();

const showDialog = ref(false);
const selectedForm = ref(null);
const showDeleteAlert = ref(false);
const deleteTarget = ref(null);
const deleteAlertLoading = ref(false);
const fieldErrors = reactive({
    title: '',
    url: '',
    audiences: '',
});

const formData = reactive({
    title: '',
    description: '',
    url: '',
    audiences: [],
});

const breadcrumbItems = computed(() => [{ label: props.title }]);

const audienceOptions = useFormAudiences();
const audiencesFilter = computed(() => props.audiencesFilter || []);

const { data, isLoading } = useFormsLinks(audiencesFilter);
const createMutation = useCreateFormLink();
const updateMutation = useUpdateFormLink();
const deleteMutation = useDeleteFormLink();

const filteredForms = computed(() => {
    const forms =
        data.value && data.value.length > 0
            ? data.value
            : DEFAULT_FORM_LINKS_2026.map((item, index) => ({
                  id: `default-${index}`,
                  ...item,
              }));

    const audienceFiltered =
        !props.audiencesFilter || props.audiencesFilter.length === 0
            ? forms
            : forms.filter((item) => {
                  const itemAudiences = item.audiences || [];
                  return props.audiencesFilter.some((aud) =>
                      itemAudiences.includes(aud),
                  );
              });

    return [...audienceFiltered].sort((a, b) =>
        (a.title || '').localeCompare(b.title || '', 'es', {
            numeric: true,
            sensitivity: 'base',
        }),
    );
});

watch(
    [isLoading, filteredForms],
    ([loading, forms]) => {
        if (loading) return;
        if (user.value?.role === 'Administrador') return;
        if (!forms || forms.length === 0) {
            if (route.path !== '/') {
                router.replace('/');
            }
        }
    },
    { immediate: true },
);

const isSaving = computed(
    () => createMutation.isPending.value || updateMutation.isPending.value,
);

const deleteAlertMessage = computed(() => {
    return '¿Esta seguro de que desea eliminar este formulario? Esta accion no se puede deshacer.';
});

const resetForm = () => {
    formData.title = '';
    formData.description = '';
    formData.url = '';
    formData.audiences = [];
    fieldErrors.title = '';
    fieldErrors.url = '';
    fieldErrors.audiences = '';
};

const openCreateDialog = () => {
    selectedForm.value = null;
    resetForm();
    showDialog.value = true;
};

const openEditDialog = (form) => {
    selectedForm.value = form;
    formData.title = form.title || '';
    formData.description = form.description || '';
    formData.url = form.url || '';
    formData.audiences = [...(form.audiences || [])];
    fieldErrors.title = '';
    fieldErrors.url = '';
    fieldErrors.audiences = '';
    showDialog.value = true;
};

const closeDialog = () => {
    showDialog.value = false;
    selectedForm.value = null;
    resetForm();
};

const openExternalLink = (url) => {
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
};

const validateForm = () => {
    fieldErrors.title = '';
    fieldErrors.url = '';
    fieldErrors.audiences = '';

    if (!formData.title) {
        fieldErrors.title = 'El titulo es obligatorio.';
        return false;
    }

    if (!formData.url) {
        fieldErrors.url = 'La URL es obligatoria.';
        return false;
    }

    if (formData.audiences.length === 0) {
        fieldErrors.audiences = 'Selecciona al menos una audiencia.';
        return false;
    }

    return true;
};

const saveForm = async () => {
    if (!validateForm()) return;

    try {
        const payload = {
            title: formData.title,
            description: formData.description,
            url: formData.url,
            audiences: formData.audiences,
        };

        if (selectedForm.value) {
            await updateMutation.mutateAsync({
                id: selectedForm.value.id,
                ...payload,
            });
            showSuccess('Formulario actualizado correctamente.');
        } else {
            await createMutation.mutateAsync(payload);
            showSuccess('Formulario creado correctamente.');
        }

        closeDialog();
    } catch (error) {
        showError(error.message || 'No se pudo guardar el formulario.');
    }
};

const confirmDelete = async (form) => {
    deleteTarget.value = form;
    showDeleteAlert.value = true;
};

const handleDeleteConfirm = async () => {
    if (!deleteTarget.value) return;

    deleteAlertLoading.value = true;
    try {
        await deleteMutation.mutateAsync(deleteTarget.value.id);
        showSuccess('Formulario eliminado correctamente.');
        showDeleteAlert.value = false;
        deleteTarget.value = null;
    } catch (error) {
        showError(error.message || 'No se pudo eliminar el formulario.');
    } finally {
        deleteAlertLoading.value = false;
    }
};
</script>

<style scoped>
.forms-links-page {
    padding-bottom: 2rem;
}

.forms-card {
    border-radius: 12px;
}

.forms-card :deep(.p-card-header) {
    padding-top: 0.25rem;
}

.forms-card :deep(.p-card-content) {
    padding: 1.2rem 1.25rem 1.35rem;
}

.card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding: 1rem 1.25rem 0.55rem;
}

.header-actions {
    display: flex;
    gap: 0.65rem;
    flex-wrap: wrap;
    justify-content: flex-end;
    margin-left: auto;
}

.cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
    gap: 1.15rem;
    justify-content: flex-start;
}

.form-card {
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 1.15rem;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 220px;
    width: 100%;
    max-width: 420px;
}

.card-content {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.card-meta {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-bottom: 0.65rem;
}

.audience-pill {
    background: #eff6ff;
    color: #1e40af;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
}

.form-title {
    margin: 0;
    color: #0f172a;
    font-size: 1rem;
    line-height: 1.45;
}

.form-description {
    margin: 0.75rem 0 0;
    color: #475569;
    line-height: 1.55;
}

.card-actions {
    margin-top: 1.15rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
}

.card-actions .button-form,
.card-actions .cancel-form,
.header-actions .button-form,
.header-actions .cancel-form {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    cursor: pointer;
    transition:
        background-color 0.2s ease,
        border-color 0.2s ease,
        color 0.2s ease,
        box-shadow 0.2s ease;
}

.card-actions .button-form:disabled,
.card-actions .cancel-form:disabled,
.header-actions .button-form:disabled,
.header-actions .cancel-form:disabled {
    opacity: 0.65;
    cursor: not-allowed;
}

.card-actions .btn-danger,
.header-actions .btn-danger {
    background-color: #ef4444 !important;
    border-color: #ef4444 !important;
}

.card-actions .button-form:not(.btn-danger):hover:not(:disabled),
.header-actions .button-form:not(.btn-danger):hover:not(:disabled) {
    background: #8f2d5a;
    border-color: #8f2d5a;
    box-shadow: 0 4px 20px rgba(130, 33, 78, 0.13);
}

.card-actions .cancel-form:hover:not(:disabled),
.header-actions .cancel-form:hover:not(:disabled) {
    background: #e5e7eb;
    border-color: #cbd5e1;
    color: #475569;
}

.card-actions .btn-danger:hover:not(:disabled),
.header-actions .btn-danger:hover:not(:disabled) {
    background-color: #f05a5a !important;
    border-color: #f05a5a !important;
    box-shadow: 0 1px 6px rgba(239, 68, 68, 0.12) !important;
}

.card-actions .icon-only.btn-danger:hover:not(:disabled),
.header-actions .icon-only.btn-danger:hover:not(:disabled) {
    background-color: #f05a5a !important;
    border-color: #f05a5a !important;
    box-shadow: 0 1px 6px rgba(239, 68, 68, 0.12) !important;
}

.card-actions .btn-danger:focus,
.card-actions .btn-danger:focus-visible,
.header-actions .btn-danger:focus,
.header-actions .btn-danger:focus-visible {
    background-color: #ef4444 !important;
    border-color: #ef4444 !important;
    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2) !important;
}

.card-actions .icon-only {
    min-width: 42px;
    width: 42px;
    height: 42px;
    padding: 0;
}

.card-actions .icon-only i {
    margin: 0;
}

.state-message {
    padding: 1rem 0;
    color: #64748b;
    font-weight: 500;
}

.dialog-form {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.audience-options {
    --p-checkbox-checked-background: var(--primary-color);
    --p-checkbox-checked-border-color: var(--primary-color);
    --p-checkbox-checked-hover-background: var(--primary-color-dark);
    --p-checkbox-checked-hover-border-color: var(--primary-color-dark);
    --p-checkbox-icon-checked-color: #ffffff;
    border: 1px solid var(--surface-border);
    border-radius: 8px;
    background: #fff;
    padding: 0.8rem 0.9rem;
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
}

.audience-invalid {
    border-color: var(--error-color);
    background: var(--error-bg);
}

.check-option {
    display: inline-flex;
    gap: 0.5rem;
    align-items: center;
    color: #1e293b;
    font-weight: 500;
}

.check-option label {
    cursor: pointer;
}

.audience-options :deep(.p-checkbox .p-checkbox-box.p-highlight) {
    background: var(--primary-color) !important;
    border-color: var(--primary-color) !important;
}

.audience-options
    :deep(.p-checkbox:not(.p-disabled) .p-checkbox-box.p-highlight:hover) {
    background: var(--primary-color-dark) !important;
    border-color: var(--primary-color-dark) !important;
}

.audience-options :deep(.p-checkbox.p-checkbox-checked .p-checkbox-box) {
    background: var(--primary-color) !important;
    border-color: var(--primary-color) !important;
}

.audience-options
    :deep(
        .p-checkbox.p-checkbox-checked:not(.p-disabled):hover .p-checkbox-box
    ) {
    background: var(--primary-color-dark) !important;
    border-color: var(--primary-color-dark) !important;
}

.audience-options :deep(.p-checkbox:not(.p-disabled) .p-checkbox-box:hover) {
    border-color: var(--primary-color) !important;
}

.audience-options :deep(.p-checkbox:not(.p-disabled) .p-checkbox-box.p-focus) {
    box-shadow: 0 0 0 3px rgba(130, 33, 78, 0.2);
    border-color: var(--primary-color) !important;
}

.audience-options :deep(.p-checkbox .p-checkbox-box .p-checkbox-icon) {
    color: #ffffff !important;
}

.error-space {
    min-height: 1.2rem;
    height: 1.2rem;
    display: flex;
    align-items: center;
}

@media (max-width: 768px) {
    .forms-card :deep(.p-card-content) {
        padding: 1rem;
    }

    .card-header {
        flex-direction: column;
        padding: 1rem 1rem 0.45rem;
    }

    .header-actions {
        width: 100%;
        justify-content: flex-start;
    }

    .cards-grid {
        grid-template-columns: 1fr;
        gap: 0.9rem;
    }

    .form-card {
        padding: 1rem;
    }
}
</style>
