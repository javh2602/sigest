<template>
    <div v-if="draft" class="main-draft-card institutional-card">
        <div class="draft-status-container">
            <div
                v-if="!draft.corrected"
                class="draft-status-badge warning-badge">
                <i
                    class="pi pi-exclamation-triangle"
                    style="margin-right: 0.4em"></i>
                Pendiente
            </div>
            <div v-else class="draft-status-badge corrected">
                <i class="pi pi-check-circle" style="margin-right: 0.4em"></i>
                Revisado
            </div>
        </div>
        <div class="draft-content">
            <div class="draft-header">
                <label class="label-text" style="margin-right: 0.4rem"
                    >Título:
                </label>
                <span> {{ draft.title }}</span>
            </div>
            <div class="draft-label-row">
                <label class="label-text" style="margin-right: 0.4rem"
                    >Descripción:
                </label>
                <span> {{ draft.description }}</span>
            </div>
            <div class="draft-label-row">
                <label class="label-text" style="margin-right: 0.4rem"
                    >Subido:
                </label>
                <span> {{ formattedDate }}</span>
            </div>

            <div v-if="isTribunal" class="tribunal-review-status">
                <div class="tribunal-status-item">
                    <label class="label-text">Tribunal 1:</label>
                    <span
                        :class="[
                            'status-indicator',
                            draft.tribunal1Reviewed ? 'reviewed' : 'pending',
                        ]">
                        {{ draft.tribunal1Reviewed ? 'Revisado' : 'Pendiente' }}
                    </span>
                </div>
                <div class="tribunal-status-item">
                    <label class="label-text">Tribunal 2:</label>
                    <span
                        :class="[
                            'status-indicator',
                            draft.tribunal2Reviewed ? 'reviewed' : 'pending',
                        ]">
                        {{ draft.tribunal2Reviewed ? 'Revisado' : 'Pendiente' }}
                    </span>
                </div>
            </div>
        </div>
        <div class="draft-footer-row">
            <template v-if="canMarkAsCorrected">
                <div
                    class="draft-corrected-switch-row"
                    style="margin-right: auto">
                    <Switch
                        v-model="localCorrected"
                        :disabled="
                            draft.corrected || (isTribunal && isAlreadyReviewed)
                        "
                        @update:modelValue="onCorrectedChange" />
                </div>
            </template>
            <Button
                icon="pi pi-eye"
                label="Ver PDF"
                class="primary-button ver-pdf-btn"
                @click="$emit('view-pdf', draft.fileUrl)"
                size="small"
                style="margin-left: auto" />
        </div>
    </div>
    <div v-else>
        <p>No hay datos disponibles para este borrador.</p>
    </div>
</template>

<script setup>
import { computed, defineProps, ref, watch } from 'vue';
import Button from 'primevue/button';
import Switch from './Switch.vue';
import { markDraftAsCorrected } from '@/composables/markDraftAsCorrected';
import { useTopicDraftCorrection } from '@/composables/useTopicDraftCorrection';
import { markProfileDraftAsCorrected } from '@/services/profileService';
import { useRoute } from 'vue-router';
import { usePermissions } from '@/composables/usePermissions';

const props = defineProps({
    draft: {
        type: Object,
        required: true,
    },
    isTopicContext: {
        type: Boolean,
        default: false,
    },
    isTribunal: {
        type: Boolean,
        default: false,
    },
    tribunalRole: {
        type: String,
        default: null,
    },
    canMarkAsCorrected: {
        type: Boolean,
        default: null,
    },
});

const emit = defineEmits(['corrected', 'mark-corrected']);
const route = useRoute();
const { userRole } = usePermissions();
const { markDraftAsCorrected: markTopicDraftAsCorrected } =
    useTopicDraftCorrection();

const isDocente = computed(() => userRole.value === 'Docente');
const isCoordinadora = computed(() => userRole.value === 'Coordinadora');
const isDirectora = computed(() => userRole.value === 'Directora');

const canMarkAsCorrected = computed(() => {
    if (props.canMarkAsCorrected !== null) {
        return props.canMarkAsCorrected;
    }
    return isDocente.value || isCoordinadora.value || isDirectora.value;
});

const isAlreadyReviewed = computed(() => {
    if (!props.isTribunal || !props.tribunalRole) return false;

    if (props.tribunalRole === 'tribunal1') {
        return props.draft.tribunal1Reviewed === true;
    } else if (props.tribunalRole === 'tribunal2') {
        return props.draft.tribunal2Reviewed === true;
    }
    return false;
});

const localCorrected = ref(props.draft.corrected);

watch(
    () => props.draft.corrected,
    (val) => {
        localCorrected.value = val;
    },
);

const formattedDate = computed(() => {
    if (!props.draft) return '';
    const date = props.draft.createdAt?.seconds
        ? new Date(props.draft.createdAt.seconds * 1000)
        : new Date(props.draft.createdAt);
    return date.toLocaleString();
});

async function onCorrectedChange(newValue) {
    if (!newValue) {
        localCorrected.value = props.draft.corrected;
        return;
    }

    const draftId = props.draft.id || props.draft.fileUrl;

    try {
        if (props.isTribunal) {
            localCorrected.value = false;
            emit('mark-corrected', props.draft);
            return;
        }

        const isTutorProfileContext =
            route.path.includes('/tutor/profile/') ||
            route.path.includes('/docente/profile/');
        const isTutorBorradorContext = route.path.includes('/tutor/borrador/');
        const isTutorDefensaContext = route.path.includes(
            '/tutor/defensa-publica/',
        );
        const isDocenteBorradorTribunalContext = route.path.includes(
            '/docente/borrador-tribunal/',
        );
        const isDocenteDefensaPublicaTribunalContext = route.path.includes(
            '/docente/defensa-publica-tribunal/',
        );

        if (
            props.isTopicContext ||
            isTutorProfileContext ||
            isTutorBorradorContext ||
            isTutorDefensaContext ||
            isDocenteBorradorTribunalContext ||
            isDocenteDefensaPublicaTribunalContext
        ) {
            localCorrected.value = false;
            emit('corrected', draftId);
        } else {
            const isStudentProfileContext =
                route.path.includes('/students/profile');

            if (isStudentProfileContext) {
                localCorrected.value = false;
            } else {
                await markDraftAsCorrected(route.params.id, draftId);
                localCorrected.value = true;
                emit('corrected');
            }
        }
    } catch (e) {
        alert('Error al marcar como corregido: ' + (e.message || e));
        localCorrected.value = false;
    }
}
</script>

<style scoped>
.main-draft-card.institutional-card {
    width: 100%;
    max-width: 540px;
    background: var(--surface-0);
    border: 2px solid var(--primary-color);
    border-radius: 20px;
    box-shadow:
        0 8px 32px rgba(130, 33, 78, 0.1),
        0 2px 8px rgba(130, 33, 78, 0.07);
    padding: 1rem;
    margin: 1rem auto;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    position: relative;
    transition: box-shadow 0.2s;
    justify-content: center;
    color: var(--primary-text);
}

.draft-status-container {
    position: absolute;
    top: -1rem;
    right: 0.5rem;
}

.draft-content {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.draft-header,
.draft-label-row,
.draft-date {
    display: flex;
    align-items: center;
    font-size: 1rem;
    color: var(--label-color);
}

.draft-header span,
.draft-label-row span,
.draft-date span {
    display: inline;
}

.draft-status-badge {
    display: inline-flex;
    align-items: center;
    font-size: 0.98rem;
    font-weight: 600;
    border-radius: 12px;
    padding: 0.25em 0.9em 0.25em 0.7em;
    margin-top: 1.5rem;
    gap: 0.5em;
    box-shadow: 0 1px 3px rgba(130, 33, 78, 0.07);
    transition:
        background 0.2s,
        color 0.2s;
    width: fit-content;
}

.draft-status-badge.corrected {
    background: #d1fae5;
    color: #059669;
    border: 1.5px solid #059669;
}

.warning-badge {
    background: #fffbe6;
    color: #b69100;
    border: 1.5px solid #ffe066;
}

.draft-footer-row {
    margin-top: auto;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-end;
    gap: 1.2rem;
    width: 100%;
}

.draft-corrected-switch-row {
    display: flex;
    align-items: center;
    height: 100%;
}

.tribunal-review-status {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.75rem;
    background: #f8fafc;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
}

.tribunal-status-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
}

.status-indicator {
    padding: 0.15rem 0.5rem;
    border-radius: 6px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
}

.status-indicator.reviewed {
    background: #d1fae5;
    color: #059669;
}

.status-indicator.pending {
    background: #fef3c7;
    color: #92400e;
}
</style>
