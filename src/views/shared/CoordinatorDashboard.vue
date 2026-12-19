<template>
    <div class="coordinator-dashboard">
        <PageHeader title="Panel de Control" :breadcrumb="breadcrumbItems" />

        <div v-if="pageLoading" class="loading-container">
            <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
            <p>Cargando Panel de Control...</p>
        </div>

        <template v-else-if="stats">
            <div class="stats-grid">
                <div
                    v-for="card in stats.cards"
                    :key="card.key"
                    class="stat-card">
                    <div class="stat-icon" :style="{ background: card.bgColor }">
                        <i :class="card.icon" :style="{ color: card.color }"></i>
                    </div>
                    <div class="stat-details">
                        <h3>{{ card.label }}</h3>
                        <p class="stat-number">{{ card.count }}</p>
                    </div>
                </div>
            </div>

            <div class="charts-row">
                <div class="chart-card">
                    <h3>Distribución por Etapa</h3>
                    <div class="chart-wrapper">
                        <Doughnut :data="doughnutData" :options="doughnutOptions" />
                    </div>
                </div>
                <div class="chart-card">
                    <h3>Estudiantes por Etapa</h3>
                    <div class="chart-wrapper">
                        <Bar :data="barData" :options="barOptions" />
                    </div>
                </div>
            </div>

            <div class="pending-section">
                <PendingApprovalsDashboard hideLoading />
            </div>
        </template>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Doughnut, Bar } from 'vue-chartjs'
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
} from 'chart.js'
import PageHeader from '@/components/ui/PageHeader.vue'
import PendingApprovalsDashboard from '@/views/shared/PendingApprovalsDashboard.vue'
import { useStageStats } from '@/composables/useStageStats'
import { usePendingApprovals } from '@/composables/usePendingApprovals'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

const breadcrumbItems = [{ label: 'Dashboard' }]
const pageLoading = ref(true)

const { coordinatorStats, fetchCoordinatorStats } = useStageStats()
const { loadAllPending } = usePendingApprovals()
const stats = ref(null)

const doughnutData = computed(() => {
    if (!stats.value) return { labels: [], datasets: [] }
    return {
        labels: stats.value.labels,
        datasets: [
            {
                data: stats.value.counts,
                backgroundColor: stats.value.backgroundColors,
                borderColor: stats.value.colors,
                borderWidth: 2,
            },
        ],
    }
})

const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
        legend: {
            position: 'bottom',
            labels: {
                padding: 16,
                usePointStyle: true,
                font: { size: 12 },
            },
        },
        tooltip: {
            callbacks: {
                label: (ctx) => {
                    const total = ctx.dataset.data.reduce((a, b) => a + b, 0)
                    const pct = total > 0 ? ((ctx.parsed / total) * 100).toFixed(1) : 0
                    return `${ctx.label}: ${ctx.parsed} (${pct}%)`
                },
            },
        },
    },
}

const barData = computed(() => {
    if (!stats.value) return { labels: [], datasets: [] }
    return {
        labels: stats.value.labels,
        datasets: [
            {
                label: 'Estudiantes',
                data: stats.value.counts,
                backgroundColor: stats.value.backgroundColors,
                borderColor: stats.value.colors,
                borderWidth: 2,
                borderRadius: 6,
            },
        ],
    }
})

const barOptions = {
    responsive: true,
    maintainAspectRatio: true,
    indexAxis: 'y',
    plugins: {
        legend: { display: false },
    },
    scales: {
        x: {
            beginAtZero: true,
            ticks: {
                stepSize: 1,
                precision: 0,
            },
        },
    },
}

onMounted(async () => {
    try {
        await Promise.all([fetchCoordinatorStats(), loadAllPending()])
        stats.value = coordinatorStats.value
    } catch (e) {
        console.error('Error cargando datos del panel:', e)
    }
    pageLoading.value = false
})
</script>

<style scoped>
.coordinator-dashboard {
    padding: 1rem;
    max-width: 1400px;
    margin: 0 auto;
}

.loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    color: #6b7280;
    padding: 3rem;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 1.25rem;
    margin-bottom: 2rem;
}

.stat-card {
    background: white;
    border-radius: 16px;
    padding: 1.25rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
    border: 1px solid transparent;
}

.stat-card:hover {
    border-color: rgba(130, 33, 78, 0.1);
}

.stat-icon {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.stat-icon i {
    font-size: 1.3rem;
}

.stat-details h3 {
    font-size: 0.8rem;
    color: #64748b;
    margin: 0 0 0.15rem 0;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.stat-number {
    font-size: 1.6rem;
    color: #1e293b;
    font-weight: 700;
    margin: 0;
    line-height: 1.2;
}

.charts-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
    margin-bottom: 2rem;
}

.chart-card {
    background: white;
    border-radius: 16px;
    padding: 1.5rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
    border: 1px solid #f1f5f9;
}

.chart-card h3 {
    font-size: 1rem;
    color: #1e293b;
    margin: 0 0 1rem 0;
    font-weight: 600;
}

.chart-wrapper {
    display: flex;
    justify-content: center;
    max-height: 300px;
}

.chart-wrapper canvas {
    max-height: 280px;
}

.pending-section {
    margin-top: 1rem;
}

@media (max-width: 768px) {
    .charts-row {
        grid-template-columns: 1fr;
    }

    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}
</style>
