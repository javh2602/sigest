<template>
    <div class="pending-approvals-view">
        <div class="dashboard-content">
            <div v-if="loading && !hideLoading" class="loading-container">
                <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
                <p>Cargando aprobaciones pendientes...</p>
            </div>

            <div v-if="!loading" class="sections-container">
                <section class="dashboard-section">
                    <div class="section-header">
                        <h2><i class="pi pi-file text-primary"></i> Temas</h2>
                        <span class="badge">{{ pendingTopics.length }}</span>
                    </div>

                    <DataTable
                        :value="pendingTopics"
                        stripedRows
                        responsiveLayout="scroll"
                        class="p-datatable-sm">
                        <template #empty>
                            <div class="empty-state">
                                No hay temas pendientes de aprobación por
                                asesores.
                            </div>
                        </template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column field="fullName" header="Estudiante"></Column>
                        <Column header="Asesor">
                            <template #body="slotProps">
                                <div>
                                    <div>{{ slotProps.data.asesor }}</div>
                                    <div class="email-text">
                                        {{ slotProps.data.asesorEmail }}
                                    </div>
                                </div>
                            </template>
                        </Column>
                        <Column field="fechaVencimiento" header="Vence">
                            <template #body="slotProps">
                                {{
                                    formatDate(slotProps.data.fechaVencimiento)
                                }}
                            </template>
                        </Column>
                        <Column
                            header="Urgencia"
                            class="text-center"
                            style="width: 120px">
                            <template #body="slotProps">
                                <span
                                    v-if="slotProps.data.daysRemaining < 0"
                                    class="overdue-badge"
                                    >Vencido</span
                                >
                                <i
                                    v-else
                                    :class="
                                        getUrgencyIcon(slotProps.data.urgency)
                                    "
                                    :style="{
                                        color: getUrgencyColor(
                                            slotProps.data.urgency,
                                        ),
                                        fontSize: '1.5rem',
                                    }"
                                    v-tooltip.top="
                                        getUrgencyTooltip(
                                            slotProps.data.urgency,
                                        )
                                    "></i>
                            </template>
                        </Column>
                        <Column header="Acciones" style="width: 60px">
                            <template #body="slotProps">
                                <div class="action-buttons">
                                    <button
                                        class="btn-action btn-primary"
                                        @click="notify(slotProps.data)"
                                        v-tooltip.top="'Notificar por correo'">
                                        <i class="pi pi-bell"></i>
                                    </button>
                                </div>
                            </template>
                        </Column>
                    </DataTable>
                </section>

                <section class="dashboard-section">
                    <div class="section-header">
                        <h2>
                            <i class="pi pi-book text-primary"></i> Perfil-Tutor
                        </h2>
                        <span class="badge">{{ pendingProfiles.length }}</span>
                    </div>

                    <DataTable
                        :value="pendingProfiles"
                        stripedRows
                        responsiveLayout="scroll"
                        class="p-datatable-sm">
                        <template #empty>
                            <div class="empty-state">
                                No hay perfil-tutor pendientes de aprobación por
                                tutores.
                            </div>
                        </template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column
                            field="studentName"
                            header="Estudiante"></Column>
                        <Column header="Tutor">
                            <template #body="slotProps">
                                <div>
                                    <div>{{ slotProps.data.tutor }}</div>
                                    <div class="email-text">
                                        {{ slotProps.data.tutorEmail }}
                                    </div>
                                </div>
                            </template>
                        </Column>
                        <Column field="dueDate" header="Vence">
                            <template #body="slotProps">
                                {{ formatDate(slotProps.data.dueDate) }}
                            </template>
                        </Column>
                        <Column
                            header="Urgencia"
                            class="text-center"
                            style="width: 120px">
                            <template #body="slotProps">
                                <span
                                    v-if="slotProps.data.daysRemaining < 0"
                                    class="overdue-badge"
                                    >Vencido</span
                                >
                                <i
                                    v-else
                                    :class="
                                        getUrgencyIcon(slotProps.data.urgency)
                                    "
                                    :style="{
                                        color: getUrgencyColor(
                                            slotProps.data.urgency,
                                        ),
                                        fontSize: '1.5rem',
                                    }"
                                    v-tooltip.top="
                                        getUrgencyTooltip(
                                            slotProps.data.urgency,
                                        )
                                    "></i>
                            </template>
                        </Column>
                        <Column header="Acciones" style="width: 60px">
                            <template #body="slotProps">
                                <div class="action-buttons">
                                    <button
                                        class="btn-action btn-primary"
                                        @click="notify(slotProps.data)"
                                        v-tooltip.top="'Notificar por correo'">
                                        <i class="pi pi-bell"></i>
                                    </button>
                                </div>
                            </template>
                        </Column>
                    </DataTable>
                </section>

                <section class="dashboard-section">
                    <div class="section-header">
                        <h2>
                            <i class="pi pi-users text-primary"></i
                            >Perfil-Tribunal
                        </h2>
                        <span class="badge">{{ pendingTribunals.length }}</span>
                    </div>

                    <DataTable
                        :value="pendingTribunals"
                        stripedRows
                        responsiveLayout="scroll"
                        class="p-datatable-sm">
                        <template #empty>
                            <div class="empty-state">
                                No hay tribunales pendientes de aprobación.
                            </div>
                        </template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column field="fullName" header="Estudiante"></Column>
                        <Column header="Tribunales Pendientes">
                            <template #body="slotProps">
                                <div class="tribunals-list">
                                    <div
                                        v-if="slotProps.data.tribunal1Pending"
                                        class="tribunal-item">
                                        <strong>Tribunal 1:</strong>
                                        {{ slotProps.data.tribunal1 }}
                                        <div class="tribunal-email">
                                            {{ slotProps.data.tribunal1Email }}
                                        </div>
                                    </div>
                                    <div
                                        v-if="slotProps.data.tribunal2Pending"
                                        class="tribunal-item">
                                        <strong>Tribunal 2:</strong>
                                        {{ slotProps.data.tribunal2 }}
                                        <div class="tribunal-email">
                                            {{ slotProps.data.tribunal2Email }}
                                        </div>
                                    </div>
                                </div>
                            </template>
                        </Column>
                        <Column field="expirationDate" header="Vence">
                            <template #body="slotProps">
                                {{ formatDate(slotProps.data.expirationDate) }}
                            </template>
                        </Column>
                        <Column
                            header="Urgencia"
                            class="text-center"
                            style="width: 120px">
                            <template #body="slotProps">
                                <span
                                    v-if="slotProps.data.daysRemaining < 0"
                                    class="overdue-badge"
                                    >Vencido</span
                                >
                                <i
                                    v-else
                                    :class="
                                        getUrgencyIcon(slotProps.data.urgency)
                                    "
                                    :style="{
                                        color: getUrgencyColor(
                                            slotProps.data.urgency,
                                        ),
                                        fontSize: '1.5rem',
                                    }"
                                    v-tooltip.top="
                                        getUrgencyTooltip(
                                            slotProps.data.urgency,
                                        )
                                    "></i>
                            </template>
                        </Column>
                        <Column header="Acciones" style="width: 60px">
                            <template #body="slotProps">
                                <div class="action-buttons">
                                    <button
                                        class="btn-action btn-primary"
                                        @click="notify(slotProps.data)"
                                        v-tooltip.top="'Notificar por correo'">
                                        <i class="pi pi-bell"></i>
                                    </button>
                                </div>
                            </template>
                        </Column>
                    </DataTable>
                </section>

                <section class="dashboard-section">
                    <div class="section-header">
                        <h2><i class="pi pi-pencil text-primary"></i> Borrador-Tutor</h2>
                        <span class="badge">{{ pendingBorradorTutor.length }}</span>
                    </div>
                    <DataTable :value="pendingBorradorTutor" stripedRows responsiveLayout="scroll" class="p-datatable-sm">
                        <template #empty><div class="empty-state">No hay borradores pendientes de aprobación por tutores.</div></template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column field="fullName" header="Estudiante"></Column>
                        <Column header="Tutor">
                            <template #body="slotProps">
                                <div><div>{{ slotProps.data.tutorName }}</div><div class="email-text">{{ slotProps.data.tutorEmail }}</div></div>
                            </template>
                        </Column>
                        <Column field="dueDate" header="Vence"><template #body="slotProps">{{ formatDate(slotProps.data.dueDate) }}</template></Column>
                        <Column header="Urgencia" class="text-center" style="width:120px">
                            <template #body="slotProps">
                                <span v-if="slotProps.data.daysRemaining < 0" class="overdue-badge">Vencido</span>
                                <i v-else :class="getUrgencyIcon(slotProps.data.urgency)" :style="{color: getUrgencyColor(slotProps.data.urgency), fontSize:'1.5rem'}" v-tooltip.top="getUrgencyTooltip(slotProps.data.urgency)"></i>
                            </template>
                        </Column>
                        <Column header="Acciones" style="width:60px">
                            <template #body="slotProps">
                                <div class="action-buttons">
                                    <button class="btn-action btn-primary" @click="notify(slotProps.data)" v-tooltip.top="'Notificar por correo'"><i class="pi pi-bell"></i></button>
                                </div>
                            </template>
                        </Column>
                    </DataTable>
                </section>

                <section class="dashboard-section">
                    <div class="section-header">
                        <h2><i class="pi pi-gavel text-primary"></i> Borrador-Tribunal</h2>
                        <span class="badge">{{ pendingBorradorTribunal.length }}</span>
                    </div>
                    <DataTable :value="pendingBorradorTribunal" stripedRows responsiveLayout="scroll" class="p-datatable-sm">
                        <template #empty><div class="empty-state">No hay borradores pendientes de aprobación por tribunales.</div></template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column field="fullName" header="Estudiante"></Column>
                        <Column header="Tribunal 1">
                            <template #body="slotProps">
                                <div><div>{{ slotProps.data.tribunal1 }}</div><div class="email-text">{{ slotProps.data.tribunal1Email }}</div></div>
                            </template>
                        </Column>
                        <Column header="Tribunal 2">
                            <template #body="slotProps">
                                <div><div>{{ slotProps.data.tribunal2 }}</div><div class="email-text">{{ slotProps.data.tribunal2Email }}</div></div>
                            </template>
                        </Column>
                        <Column field="expirationDate" header="Vence"><template #body="slotProps">{{ formatDate(slotProps.data.expirationDate) }}</template></Column>
                        <Column header="Urgencia" class="text-center" style="width:120px">
                            <template #body="slotProps">
                                <span v-if="slotProps.data.daysRemaining < 0" class="overdue-badge">Vencido</span>
                                <i v-else :class="getUrgencyIcon(slotProps.data.urgency)" :style="{color: getUrgencyColor(slotProps.data.urgency), fontSize:'1.5rem'}" v-tooltip.top="getUrgencyTooltip(slotProps.data.urgency)"></i>
                            </template>
                        </Column>
                        <Column header="Acciones" style="width:60px">
                            <template #body="slotProps">
                                <div class="action-buttons">
                                    <button class="btn-action btn-primary" @click="notify(slotProps.data)" v-tooltip.top="'Notificar por correo'"><i class="pi pi-bell"></i></button>
                                </div>
                            </template>
                        </Column>
                    </DataTable>
                </section>

                <section class="dashboard-section">
                    <div class="section-header">
                        <h2><i class="pi pi-flag text-primary"></i> Defensa Pública-Tutor</h2>
                        <span class="badge">{{ pendingDefensaTutor.length }}</span>
                    </div>
                    <DataTable :value="pendingDefensaTutor" stripedRows responsiveLayout="scroll" class="p-datatable-sm">
                        <template #empty><div class="empty-state">No hay defensas públicas pendientes de aprobación por tutores.</div></template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column field="fullName" header="Estudiante"></Column>
                        <Column header="Tutor">
                            <template #body="slotProps">
                                <div><div>{{ slotProps.data.tutorName }}</div><div class="email-text">{{ slotProps.data.tutorEmail }}</div></div>
                            </template>
                        </Column>
                        <Column field="dueDate" header="Vence"><template #body="slotProps">{{ formatDate(slotProps.data.dueDate) }}</template></Column>
                        <Column header="Urgencia" class="text-center" style="width:120px">
                            <template #body="slotProps">
                                <span v-if="slotProps.data.daysRemaining < 0" class="overdue-badge">Vencido</span>
                                <i v-else :class="getUrgencyIcon(slotProps.data.urgency)" :style="{color: getUrgencyColor(slotProps.data.urgency), fontSize:'1.5rem'}" v-tooltip.top="getUrgencyTooltip(slotProps.data.urgency)"></i>
                            </template>
                        </Column>
                        <Column header="Acciones" style="width:60px">
                            <template #body="slotProps">
                                <div class="action-buttons">
                                    <button class="btn-action btn-primary" @click="notify(slotProps.data)" v-tooltip.top="'Notificar por correo'"><i class="pi pi-bell"></i></button>
                                </div>
                            </template>
                        </Column>
                    </DataTable>
                </section>

                <section class="dashboard-section">
                    <div class="section-header">
                        <h2><i class="pi pi-shield text-primary"></i> Defensa Pública-Tribunal</h2>
                        <span class="badge">{{ pendingDefensaTribunal.length }}</span>
                    </div>
                    <DataTable :value="pendingDefensaTribunal" stripedRows responsiveLayout="scroll" class="p-datatable-sm">
                        <template #empty><div class="empty-state">No hay defensas públicas pendientes de aprobación por tribunales.</div></template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column field="fullName" header="Estudiante"></Column>
                        <Column header="Tribunal 1">
                            <template #body="slotProps">
                                <div><div>{{ slotProps.data.tribunal1 }}</div><div class="email-text">{{ slotProps.data.tribunal1Email }}</div></div>
                            </template>
                        </Column>
                        <Column header="Tribunal 2">
                            <template #body="slotProps">
                                <div><div>{{ slotProps.data.tribunal2 }}</div><div class="email-text">{{ slotProps.data.tribunal2Email }}</div></div>
                            </template>
                        </Column>
                        <Column field="expirationDate" header="Vence"><template #body="slotProps">{{ formatDate(slotProps.data.expirationDate) }}</template></Column>
                        <Column header="Urgencia" class="text-center" style="width:120px">
                            <template #body="slotProps">
                                <span v-if="slotProps.data.daysRemaining < 0" class="overdue-badge">Vencido</span>
                                <i v-else :class="getUrgencyIcon(slotProps.data.urgency)" :style="{color: getUrgencyColor(slotProps.data.urgency), fontSize:'1.5rem'}" v-tooltip.top="getUrgencyTooltip(slotProps.data.urgency)"></i>
                            </template>
                        </Column>
                        <Column header="Acciones" style="width:60px">
                            <template #body="slotProps">
                                <div class="action-buttons">
                                    <button class="btn-action btn-primary" @click="notify(slotProps.data)" v-tooltip.top="'Notificar por correo'"><i class="pi pi-bell"></i></button>
                                </div>
                            </template>
                        </Column>
                    </DataTable>
                </section>

            </div>
        </div>

        <Dialog
            v-model:visible="showModal"
            :header="modalTitle"
            :style="{ width: '500px' }"
            modal
            class="p-fluid">
            <div v-if="selectedItem" class="details-modal-content">
                <div class="field">
                    <label class="font-bold block mb-2">Título</label>
                    <div class="p-inputtext p-component p-disabled">
                        {{ selectedItem.topicTitle || selectedItem.title }}
                    </div>
                </div>

                <div class="field">
                    <label class="font-bold block mb-2">Estudiante</label>
                    <div class="p-inputtext p-component p-disabled">
                        {{ selectedItem.fullName || selectedItem.studentName }}
                    </div>
                </div>

                <div class="field">
                    <label class="font-bold block mb-2">Responsable</label>
                    <div class="p-inputtext p-component p-disabled">
                        {{
                            selectedItem.asesor ||
                            selectedItem.tutor ||
                            selectedItem.responsibleName
                        }}
                    </div>
                </div>

                <div class="field" v-if="selectedItem.responsibleRole">
                    <label class="font-bold block mb-2">Rol</label>
                    <div class="p-inputtext p-component p-disabled">
                        {{ selectedItem.responsibleRole }}
                    </div>
                </div>

                <div class="field">
                    <label class="font-bold block mb-2"
                        >Fecha de Vencimiento</label
                    >
                    <div class="p-inputtext p-component p-disabled">
                        {{
                            formatDate(
                                selectedItem.fechaVencimiento ||
                                    selectedItem.dueDate ||
                                    selectedItem.expirationDate,
                            )
                        }}
                    </div>
                </div>

                <div class="field">
                    <label class="font-bold block mb-2"
                        >Estado de Urgencia</label
                    >
                    <div
                        class="p-inputtext p-component p-disabled"
                        :style="{
                            color: getUrgencyColor(selectedItem.urgency),
                            fontWeight: 'bold',
                        }">
                        {{ selectedItem.daysRemaining }} días restantes -
                        {{ getUrgencyTooltip(selectedItem.urgency) }}
                    </div>
                </div>
            </div>
            <template #footer>
                <Button
                    label="Cerrar"
                    icon="pi pi-times"
                    @click="showModal = false"
                    class="cancel-form"
                    size="small" />
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import PageHeader from '@/components/ui/PageHeader.vue';

const props = defineProps({
    hideHeader: {
        type: Boolean,
        default: false,
    },
    hideLoading: {
        type: Boolean,
        default: false,
    },
});
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import { usePendingApprovals } from '@/composables/usePendingApprovals';
import { formatDate } from '@/utils/dateUtils';
import { useNotifications } from '@/composables/useNotifications';

const router = useRouter();
const { showSuccess } = useNotifications();
const {
    loading,
    pendingTopics,
    pendingProfiles,
    pendingTribunals,
    pendingBorradorTutor,
    pendingBorradorTribunal,
    pendingDefensaTutor,
    pendingDefensaTribunal,
    loadAllPending,
} = usePendingApprovals();

const breadcrumbItems = ref([{ label: 'Dashboard', to: '/' }]);

const showModal = ref(false);
const selectedItem = ref(null);
const selectedType = ref('');
const modalTitle = ref('');

const getUrgencyIcon = (urgency) => {
    switch (urgency) {
        case 'critical':
            return 'pi pi-exclamation-circle';
        case 'warning':
            return 'pi pi-exclamation-triangle';
        case 'normal':
            return 'pi pi-clock';
        default:
            return 'pi pi-clock';
    }
};

const getUrgencyColor = (urgency) => {
    switch (urgency) {
        case 'critical':
            return '#ef4444';
        case 'warning':
            return '#f59e0b';
        case 'normal':
            return '#22c55e';
        default:
            return '#6b7280';
    }
};

const getUrgencyTooltip = (urgency) => {
    switch (urgency) {
        case 'critical':
            return 'Urgente: Menos de 3 días';
        case 'warning':
            return 'Atención: Menos de 7 días';
        case 'normal':
            return 'En tiempo';
        default:
            return '';
    }
};

const openDetailsModal = (item, type) => {
    selectedItem.value = item;
    selectedType.value = type;
    showModal.value = true;

    switch (type) {
        case 'topic':
            modalTitle.value = 'Detalles del Tema';
            break;
        case 'profile':
            modalTitle.value = 'Detalles del Perfil';
            break;
        case 'tribunal':
            modalTitle.value = 'Detalles del Tribunal';
            break;
    }
};

const notify = (item) => {
    window.open('https://outlook.office365.com/mail/inbox', '_blank');
    showSuccess('Abriendo Outlook...');
};

onMounted(async () => {
    console.log('=== DASHBOARD PENDING APPROVALS MOUNTED ===');
    try {
        await loadAllPending();
        console.log('=== DATA LOADED FOR DASHBOARD ===');
        console.log(
            '1. PENDING TOPICS (Asesores):',
            JSON.parse(JSON.stringify(pendingTopics.value)),
        );
        console.log(
            '2. PENDING PROFILES (Tutores):',
            JSON.parse(JSON.stringify(pendingProfiles.value)),
        );
        console.log(
            '3. PENDING TRIBUNALS:',
            JSON.parse(JSON.stringify(pendingTribunals.value)),
        );
        console.log('=====================================');
    } catch (e) {
        console.error('PendingApprovalsDashboard: error loading', e);
    }
});
</script>

<style scoped>
.pending-approvals-view {
    padding: 1rem;
}

.dashboard-content {
    margin-top: 1rem;
}

.loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 300px;
    color: #6b7280;
}

.sections-container {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.dashboard-section {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow:
        0 4px 6px -1px rgba(0, 0, 0, 0.1),
        0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.section-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1.5rem;
}

.section-header h2 {
    font-size: 1.25rem;
    font-weight: 600;
    color: #374151;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.badge {
    background: #82214e;
    color: white;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.875rem;
    font-weight: 600;
}

.text-primary {
    color: #82214e;
}

.text-center {
    text-align: center;
}

.empty-state {
    text-align: center;
    padding: 2rem;
    color: #6b7280;
    font-style: italic;
}

.action-buttons {
    display: flex;
    justify-content: center;
    gap: 0.5rem;
}

.btn-action {
    border: none;
    border-radius: 8px;
    font-size: 1.1rem;
    padding: 0.5rem 1rem;
    min-width: 2.5rem;
    min-height: 2.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    font-weight: 500;
    cursor: pointer;
    transition:
        background 0.2s,
        color 0.2s;
}

.btn-action.btn-primary {
    background: #82214e;
    color: white;
}

.btn-action.btn-secondary {
    background: #f3f4f6;
    color: #6b7280;
}

.btn-action:hover {
    opacity: 0.9;
}

.details-modal-content {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1rem 0;
}

.detail-row {
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #f3f4f6;
    padding-bottom: 0.5rem;
}

.detail-row strong {
    color: #374151;
}

.detail-row span {
    color: #6b7280;
}

.tribunals-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.tribunal-item {
    padding: 0.25rem 0;
    font-size: 0.875rem;
}

.tribunal-item strong {
    color: #374151;
    margin-right: 0.5rem;
}

.tribunal-email {
    font-size: 0.8rem;
    color: #6b7280;
    margin-left: 1.5rem;
    font-style: italic;
}

.email-text {
    font-size: 0.8rem;
    color: #6b7280;
    font-style: italic;
    margin-top: 0.25rem;
}

.overdue-badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background-color: #fee2e2;
    color: #991b1b;
    border-radius: 12px;
    font-size: 0.875rem;
    font-weight: 600;
}
</style>
