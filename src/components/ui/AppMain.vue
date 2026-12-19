<template>
    <main class="app-main" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
        <div class="main-content">
            <div class="page-header">
                <h1 class="page-title">{{ pageTitle }}</h1>
                <p class="page-description" v-if="pageDescription">
                    {{ pageDescription }}
                </p>
            </div>

            <div class="dashboard-grid" v-if="showDashboard">
                <Card class="stat-card">
                    <template #content>
                        <div class="stat-content">
                            <div class="stat-info">
                                <h3 class="stat-number">156</h3>
                                <p class="stat-label">Proyectos Activos</p>
                                <span class="stat-change positive">
                                    <i class="pi pi-arrow-up"></i>
                                    +12.5%
                                </span>
                            </div>
                            <div class="stat-icon projects">
                                <i class="pi pi-book"></i>
                            </div>
                        </div>
                    </template>
                </Card>

                <Card class="stat-card">
                    <template #content>
                        <div class="stat-content">
                            <div class="stat-info">
                                <h3 class="stat-number">423</h3>
                                <p class="stat-label">Estudiantes</p>
                                <span class="stat-change positive">
                                    <i class="pi pi-arrow-up"></i>
                                    +8.2%
                                </span>
                            </div>
                            <div class="stat-icon users">
                                <i class="pi pi-graduation-cap"></i>
                            </div>
                        </div>
                    </template>
                </Card>

                <Card class="stat-card">
                    <template #content>
                        <div class="stat-content">
                            <div class="stat-info">
                                <h3 class="stat-number">89</h3>
                                <p class="stat-label">Tutores</p>
                                <span class="stat-change positive">
                                    <i class="pi pi-arrow-up"></i>
                                    +3.1%
                                </span>
                            </div>
                            <div class="stat-icon tutors">
                                <i class="pi pi-user-edit"></i>
                            </div>
                        </div>
                    </template>
                </Card>

                <Card class="stat-card">
                    <template #content>
                        <div class="stat-content">
                            <div class="stat-info">
                                <h3 class="stat-number">94.2%</h3>
                                <p class="stat-label">Proyectos Completados</p>
                                <span class="stat-change positive">
                                    <i class="pi pi-arrow-up"></i>
                                    +5.4%
                                </span>
                            </div>
                            <div class="stat-icon completion">
                                <i class="pi pi-check-circle"></i>
                            </div>
                        </div>
                    </template>
                </Card>
            </div>

            <div class="content-area">
                <div class="content-grid" v-if="showDashboard">
                    <Card class="chart-card">
                        <template #header>
                            <div class="card-header">
                                <h3>Progreso de Proyectos</h3>
                                <Button icon="pi pi-ellipsis-v" text rounded />
                            </div>
                        </template>
                        <template #content>
                            <div class="chart-placeholder">
                                <i class="pi pi-chart-line chart-icon"></i>
                                <p>Gráfico de progreso académico</p>
                            </div>
                        </template>
                    </Card>

                    <Card class="activity-card">
                        <template #header>
                            <div class="card-header">
                                <h3>Actividad Reciente</h3>
                                <Button icon="pi pi-refresh" text rounded />
                            </div>
                        </template>
                        <template #content>
                            <div class="activity-list">
                                <div
                                    class="activity-item"
                                    v-for="activity in recentActivity"
                                    :key="activity.id">
                                    <div
                                        class="activity-icon"
                                        :class="activity.type">
                                        <i :class="activity.icon"></i>
                                    </div>
                                    <div class="activity-content">
                                        <p class="activity-text">
                                            {{ activity.text }}
                                        </p>
                                        <span class="activity-time">{{
                                            activity.time
                                        }}</span>
                                    </div>
                                </div>
                            </div>
                        </template>
                    </Card>
                </div>

                <div v-else class="dynamic-content">
                    <slot></slot>
                </div>
            </div>
        </div>
    </main>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
    sidebarCollapsed: {
        type: Boolean,
        default: false,
    },
    pageTitle: {
        type: String,
        default: 'Dashboard',
    },
    pageDescription: {
        type: String,
        default: 'Bienvenido al panel de administración',
    },
    showDashboard: {
        type: Boolean,
        default: true,
    },
});

const recentActivity = ref([
    {
        id: 1,
        type: 'submission',
        icon: 'pi pi-upload',
        text: 'Nuevo proyecto entregado: Sistema Web',
        time: 'Hace 5 minutos',
    },
    {
        id: 2,
        type: 'user',
        icon: 'pi pi-user-plus',
        text: 'Nuevo usuario registrado: Juan Pérez',
        time: 'Hace 15 minutos',
    },
    {
        id: 3,
        type: 'project',
        icon: 'pi pi-book',
        text: 'Proyecto actualizado: Sistema de Gestión',
        time: 'Hace 30 minutos',
    },
    {
        id: 4,
        type: 'warning',
        icon: 'pi pi-exclamation-triangle',
        text: 'Proyectos pendientes de revisión: 3',
        time: 'Hace 1 hora',
    },
    {
        id: 5,
        type: 'report',
        icon: 'pi pi-chart-bar',
        text: 'Reporte mensual generado',
        time: 'Hace 2 horas',
    },
]);
</script>

<style scoped>
.app-main {
    margin-left: 280px;
    margin-top: 70px;
    min-height: calc(100vh - 70px);
    background: #f8fafc;
    transition: margin-left 0.3s ease;
}

.app-main.sidebar-collapsed {
    margin-left: 70px;
}

.main-content {
    padding: 2rem;
}

.page-header {
    margin-bottom: 2rem;
}

.page-title {
    font-size: 2rem;
    font-weight: 600;
    color: var(--text-color);
    margin: 0 0 0.5rem 0;
}

.page-description {
    color: var(--text-color-secondary);
    margin: 0;
}

.dashboard-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
}

.stat-card {
    background: white;
    border-radius: 0.75rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    border: 1px solid var(--surface-border);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0;
}

.stat-info {
    flex: 1;
}

.stat-number {
    font-size: 2rem;
    font-weight: 700;
    color: var(--text-color);
    margin: 0 0 0.5rem 0;
}

.stat-label {
    color: var(--text-color-secondary);
    margin: 0 0 0.5rem 0;
    font-weight: 500;
}

.stat-change {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    font-size: 0.875rem;
    font-weight: 600;
    padding: 0.25rem 0.5rem;
    border-radius: 0.375rem;
}

.stat-change.positive {
    color: #059669;
    background: #d1fae5;
}

.stat-change.negative {
    color: #dc2626;
    background: #fee2e2;
}

.stat-icon {
    width: 60px;
    height: 60px;
    border-radius: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    color: white;
}

.stat-icon.projects {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.users {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.tutors {
    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.completion {
    background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.content-area {
    margin-top: 2rem;
}

.content-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 2rem;
}

.chart-card,
.activity-card {
    background: white;
    border-radius: 0.75rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    border: 1px solid var(--surface-border);
}

.card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 1.5rem;
    border-bottom: 1px solid var(--surface-border);
}

.card-header h3 {
    margin: 0;
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--text-color);
}

.chart-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 300px;
    color: var(--text-color-secondary);
}

.chart-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
    opacity: 0.5;
}

.activity-list {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.activity-item {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
}

.activity-icon {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
    color: white;
    flex-shrink: 0;
}

.activity-icon.submission {
    background: #10b981;
}

.activity-icon.user {
    background: #3b82f6;
}

.activity-icon.project {
    background: #8b5cf6;
}

.activity-icon.warning {
    background: #f59e0b;
}

.activity-icon.report {
    background: #06b6d4;
}

.activity-content {
    flex: 1;
}

.activity-text {
    margin: 0 0 0.25rem 0;
    color: var(--text-color);
    font-weight: 500;
}

.activity-time {
    color: var(--text-color-secondary);
    font-size: 0.875rem;
}

.dynamic-content {
    background: white;
    border-radius: 0.75rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    border: 1px solid var(--surface-border);
    padding: 2rem;
}

@media (max-width: 768px) {
    .app-main {
        margin-left: 0;
    }

    .app-main.sidebar-collapsed {
        margin-left: 0;
    }

    .main-content {
        padding: 1rem;
    }

    .dashboard-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
    }

    .content-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
    }

    .page-title {
        font-size: 1.5rem;
    }
}

@media (max-width: 480px) {
    .stat-content {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
    }

    .stat-icon {
        width: 50px;
        height: 50px;
        font-size: 1.25rem;
    }

    .stat-number {
        font-size: 1.5rem;
    }
}
</style>
