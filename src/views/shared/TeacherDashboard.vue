<template>
    <div class="teacher-dashboard">
        <PageHeader title="Panel de Control" :breadcrumb="breadcrumbItems" />

        <div v-if="pageLoading" class="loading-container">
            <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
            <p>Cargando Panel de Control...</p>
        </div>

        <div v-else class="dashboard-content">
            <section v-if="teacherStats" class="teacher-cards-section">
                <div class="stats-grid">
                    <div
                        v-for="card in teacherStats.roleCards"
                        :key="card.key"
                        class="stat-card">
                        <div
                            class="stat-icon"
                            :style="{ background: card.bgColor }">
                            <i
                                :class="card.icon"
                                :style="{ color: card.color }"></i>
                        </div>
                        <div class="stat-details">
                            <h3>{{ card.label }}</h3>
                            <p class="stat-number">{{ card.count }}</p>
                        </div>
                    </div>
                </div>
                <div class="stats-grid" style="margin-top: 0.75rem">
                    <div
                        v-for="card in teacherStats.stageCards"
                        :key="card.key"
                        class="stat-card">
                        <div
                            class="stat-icon"
                            :style="{ background: card.bgColor }">
                            <i
                                :class="card.icon"
                                :style="{ color: card.color }"></i>
                        </div>
                        <div class="stat-details">
                            <h3>{{ card.label }}</h3>
                            <p class="stat-number">{{ card.count }}</p>
                        </div>
                    </div>
                </div>
                <div class="chart-container">
                    <Bar :data="teacherBarData" :options="teacherBarOptions" />
                </div>
            </section>

            <section class="dashboard-section">
                <div class="section-header">
                    <h2><i class="pi pi-file text-primary"></i> Temas</h2>
                    <span class="badge">{{ assignedTopics.length }}</span>
                </div>
                <DataTable
                    :value="assignedTopics"
                    stripedRows
                    responsiveLayout="scroll"
                    class="p-datatable-sm">
                    <template #empty>
                        <div class="empty-state">
                            No tienes temas pendientes de aprobación.
                        </div>
                    </template>
                    <Column field="topicTitle" header="Título"></Column>
                    <Column field="fullName" header="Estudiante"></Column>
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
                                :class="getUrgencyIcon(slotProps.data.urgency)"
                                :style="{
                                    color: getUrgencyColor(
                                        slotProps.data.urgency,
                                    ),
                                    fontSize: '1.5rem',
                                }"
                                v-tooltip.top="
                                    getUrgencyTooltip(slotProps.data.urgency)
                                "></i>
                        </template>
                    </Column>
                </DataTable>
            </section>

            <section class="dashboard-section">
                <div class="section-header">
                    <h2><i class="pi pi-book text-primary"></i> Perfil</h2>
                </div>

                <div class="subsection">
                    <div class="subsection-header">
                        <h3>Tutor</h3>
                        <span class="badge">{{
                            profileTutorAssignments.length
                        }}</span>
                    </div>
                    <DataTable
                        :value="profileTutorAssignments"
                        stripedRows
                        responsiveLayout="scroll"
                        class="p-datatable-sm">
                        <template #empty>
                            <div class="empty-state">
                                No tienes perfil pendientes como tutor.
                            </div>
                        </template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column
                            field="studentName"
                            header="Estudiante"></Column>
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
                    </DataTable>
                </div>

                <div class="subsection">
                    <div class="subsection-header">
                        <h3>Tribunal</h3>
                        <span class="badge">{{
                            profileTribunalAssignments.length
                        }}</span>
                    </div>
                    <DataTable
                        :value="profileTribunalAssignments"
                        stripedRows
                        responsiveLayout="scroll"
                        class="p-datatable-sm">
                        <template #empty>
                            <div class="empty-state">
                                No tienes perfil pendientes como tribunal.
                            </div>
                        </template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column
                            field="studentName"
                            header="Estudiante"></Column>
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
                    </DataTable>
                </div>
            </section>

            <section class="dashboard-section">
                <div class="section-header">
                    <h2>
                        <i class="pi pi-file-edit text-primary"></i> Borrador
                    </h2>
                </div>

                <div class="subsection">
                    <div class="subsection-header">
                        <h3>Tutor</h3>
                        <span class="badge">{{
                            borradorTutorAssignments.length
                        }}</span>
                    </div>
                    <DataTable
                        :value="borradorTutorAssignments"
                        stripedRows
                        responsiveLayout="scroll"
                        class="p-datatable-sm">
                        <template #empty>
                            <div class="empty-state">
                                No tienes borrador pendientes como tutor.
                            </div>
                        </template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column
                            field="studentName"
                            header="Estudiante"></Column>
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
                    </DataTable>
                </div>

                <div class="subsection">
                    <div class="subsection-header">
                        <h3>Tribunal</h3>
                        <span class="badge">{{
                            borradorTribunalAssignments.length
                        }}</span>
                    </div>
                    <DataTable
                        :value="borradorTribunalAssignments"
                        stripedRows
                        responsiveLayout="scroll"
                        class="p-datatable-sm">
                        <template #empty>
                            <div class="empty-state">
                                No tienes borrador pendientes como tribunal.
                            </div>
                        </template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column
                            field="studentName"
                            header="Estudiante"></Column>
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
                    </DataTable>
                </div>
            </section>

            <section class="dashboard-section">
                <div class="section-header">
                    <h2>
                        <i class="pi pi-users text-primary"></i> Defensa Pública
                    </h2>
                </div>

                <div class="subsection">
                    <div class="subsection-header">
                        <h3>Tutor</h3>
                        <span class="badge">{{
                            defensaTutorAssignments.length
                        }}</span>
                    </div>
                    <DataTable
                        :value="defensaTutorAssignments"
                        stripedRows
                        responsiveLayout="scroll"
                        class="p-datatable-sm">
                        <template #empty>
                            <div class="empty-state">
                                No tienes defensa pública pendientes como tutor.
                            </div>
                        </template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column
                            field="studentName"
                            header="Estudiante"></Column>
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
                    </DataTable>
                </div>

                <div class="subsection">
                    <div class="subsection-header">
                        <h3>Tribunal</h3>
                        <span class="badge">{{
                            defensaTribunalAssignments.length
                        }}</span>
                    </div>
                    <DataTable
                        :value="defensaTribunalAssignments"
                        stripedRows
                        responsiveLayout="scroll"
                        class="p-datatable-sm">
                        <template #empty>
                            <div class="empty-state">
                                No tienes defensa pública pendientes como
                                tribunal.
                            </div>
                        </template>
                        <Column field="topicTitle" header="Título"></Column>
                        <Column
                            field="studentName"
                            header="Estudiante"></Column>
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
                    </DataTable>
                </div>
            </section>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { Bar } from 'vue-chartjs';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend,
} from 'chart.js';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import PageHeader from '@/components/ui/PageHeader.vue';
import { formatDate } from '@/utils/dateUtils';
import { useTeacherAssignments } from '@/composables/useTeacherAssignments';
import { useStageStats } from '@/composables/useStageStats';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const breadcrumbItems = [{ label: 'Dashboard' }];
const pageLoading = ref(true);

const { teacherStats, fetchTeacherStats } = useStageStats();
const {
    assignedTopics,
    profileTutorAssignments,
    profileTribunalAssignments,
    borradorTutorAssignments,
    borradorTribunalAssignments,
    defensaTutorAssignments,
    defensaTribunalAssignments,
    loadAllAssignments,
} = useTeacherAssignments();

const teacherBarData = computed(() => {
    if (!teacherStats.value) return { labels: [], datasets: [] };
    return {
        labels: teacherStats.value.barLabels,
        datasets: [
            {
                label: 'Estudiantes',
                data: teacherStats.value.barCounts,
                backgroundColor: teacherStats.value.barBackgrounds,
                borderColor: teacherStats.value.barColors,
                borderWidth: 2,
                borderRadius: 6,
            },
        ],
    };
});

const teacherBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: { legend: { display: false } },
    scales: {
        x: {
            beginAtZero: true,
            ticks: { stepSize: 1, precision: 0 },
        },
    },
};

onMounted(async () => {
    const teacherId = sessionStorage.getItem('userId');
    if (teacherId) {
        try {
            await Promise.all([
                fetchTeacherStats(teacherId),
                loadAllAssignments(teacherId),
            ]);
        } catch (e) {
            console.error('Error cargando datos del docente:', e);
        }
    }
    pageLoading.value = false;
});

const getUrgencyIcon = (urgency) => {
    switch (urgency) {
        case 'critical':
            return 'pi pi-exclamation-circle';
        case 'warning':
            return 'pi pi-exclamation-triangle';
        default:
            return 'pi pi-info-circle';
    }
};

const getUrgencyColor = (urgency) => {
    switch (urgency) {
        case 'critical':
            return '#dc2626';
        case 'warning':
            return '#f59e0b';
        default:
            return '#10b981';
    }
};

const getUrgencyTooltip = (urgency) => {
    switch (urgency) {
        case 'critical':
            return 'Urgente: Menos de 3 días';
        case 'warning':
            return 'Atención: Menos de 7 días';
        default:
            return 'Normal: Más de 7 días';
    }
};
</script>

<style scoped>
.teacher-dashboard {
    padding: 1.5rem;
}

.loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 3rem;
    color: #6b7280;
    gap: 1rem;
}

.dashboard-content {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.dashboard-section {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid #f3f4f6;
}

.section-header h2 {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 1.5rem;
    font-weight: 700;
    color: #1f2937;
    margin: 0;
}

.section-header h2 i {
    font-size: 1.75rem;
}

.subsection {
    margin-top: 1rem;
}

.subsection-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.75rem;
}

.subsection-header h3 {
    margin: 0;
    color: #374151;
    font-size: 1.15rem;
    font-weight: 700;
}

.text-primary {
    color: #82214e;
}

.badge {
    background: #82214e;
    color: white;
    padding: 0.375rem 0.75rem;
    border-radius: 20px;
    font-size: 0.875rem;
    font-weight: 600;
    min-width: 2rem;
    text-align: center;
}

.empty-state {
    text-align: center;
    padding: 2rem 1rem;
    color: #9ca3af;
    font-size: 1rem;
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

.teacher-cards-section {
    margin-bottom: 1.5rem;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 0.75rem;
}

.stat-card {
    background: white;
    border-radius: 12px;
    padding: 1rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.03);
    border: 1px solid #f1f5f9;
}

.stat-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.stat-icon i {
    font-size: 1.1rem;
}

.stat-details h3 {
    font-size: 0.7rem;
    color: #64748b;
    margin: 0 0 0.1rem 0;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.3px;
}

.stat-number {
    font-size: 1.3rem;
    color: #1e293b;
    font-weight: 700;
    margin: 0;
    line-height: 1.2;
}

.chart-container {
    margin-top: 1rem;
    width: 100%;
    max-height: 300px;
}

.apro-section-header {
    text-align: center;
    margin: 2rem 0 1.5rem;
    padding-bottom: 0.75rem;
    border-bottom: 2px solid var(--primary-color);
}

.apro-section-header h2 {
    font-size: 1.5rem;
    color: var(--primary-color);
    font-weight: 700;
    margin: 0;
}

@media (max-width: 768px) {
    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}
</style>
