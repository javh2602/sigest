<template>
    <div class="student-dashboard">
        <div class="header-section">
            <h1>Mi Progreso de Grado</h1>
            <p class="subtitle">
                Bienvenido a tu panel de control. Aquí puedes ver el estado
                actual de tu proceso de titulación.
            </p>
        </div>

        <div v-if="loading" class="loading-container">
            <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
            <p>Cargando tu información...</p>
        </div>

        <div v-else class="dashboard-content">
            <div class="timeline-container">
                <div class="timeline-track">
                    <div class="timeline-line"></div>
                    <div
                        class="timeline-progress"
                        :style="{ width: progressWidth + '%' }"></div>
                </div>
                <div class="timeline-steps">
                    <div
                        v-for="(step, index) in steps"
                        :key="index"
                        class="timeline-step"
                        :class="{
                            active: currentStage === index + 1,
                            completed: currentStage > index + 1,
                        }">
                        <div class="step-marker">
                            <i :class="step.icon"></i>
                        </div>
                        <div class="step-label">{{ step.label }}</div>
                    </div>
                </div>
            </div>

            <div class="main-status-card">
                <div class="status-icon">
                    <i :class="currentStepData.icon"></i>
                </div>
                <div class="status-info">
                    <h2>{{ currentStepData.title }}</h2>
                    <p>{{ currentStepData.description }}</p>
                </div>
                <div class="status-action">
                    <Button
                        :label="actionButton.label"
                        :icon="actionButton.icon"
                        @click="router.push(actionButton.route)"
                        class="primary-button" />
                </div>
            </div>

            <div class="info-grid" v-if="topic">
                <Card class="info-card">
                    <template #header>
                        <div class="card-header-title">
                            <i class="pi pi-book"></i>
                            <span>Información del Tema</span>
                        </div>
                    </template>
                    <template #content>
                        <div class="info-row">
                            <label>Título:</label>
                            <p>{{ topic.topicTitle }}</p>
                        </div>
                        <div class="info-row">
                            <label>Carrera:</label>
                            <p>{{ topic.career }}</p>
                        </div>
                        <div class="info-row">
                            <label>Estado:</label>
                            <span
                                class="status-tag"
                                :class="getTopicStatusClass(topic)">
                                {{ getTopicStatusLabel(topic) }}
                            </span>
                        </div>
                    </template>
                </Card>

                <Card class="info-card" v-if="profile && profile.tutor">
                    <template #header>
                        <div class="card-header-title">
                            <i class="pi pi-user"></i>
                            <span>Tutor Asignado</span>
                        </div>
                    </template>
                    <template #content>
                        <div class="info-row">
                            <label>Nombre:</label>
                            <p>{{ profile.tutor }}</p>
                        </div>
                        <div class="info-row">
                            <label>Fecha Asignación:</label>
                            <p>{{ formatDate(profile.tutorAssignedAt) }}</p>
                        </div>
                    </template>
                </Card>

                <Card class="info-card" v-if="tribunals">
                    <template #header>
                        <div class="card-header-title">
                            <i class="pi pi-users"></i>
                            <span>Tribunales</span>
                        </div>
                    </template>
                    <template #content>
                        <div class="info-row">
                            <label>Tribunal 1:</label>
                            <p>{{ tribunals.tribunal1 || 'Por asignar' }}</p>
                        </div>
                        <div class="info-row">
                            <label>Tribunal 2:</label>
                            <p>{{ tribunals.tribunal2 || 'Por asignar' }}</p>
                        </div>
                    </template>
                </Card>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useStudentDashboard } from '@/composables/useStudentDashboard';
import Card from 'primevue/card';
import Button from 'primevue/button';

const router = useRouter();
const {
    topic,
    profile,
    tribunals,
    currentStage,
    loading,
    actionButton,
    detailedStage,
} = useStudentDashboard();

const steps = [
    { label: 'Tema', icon: 'pi pi-lightbulb' },
    { label: 'Perfil (T/Tri)', icon: 'pi pi-file' },
    { label: 'Borrador (T/Tri)', icon: 'pi pi-pencil' },
    { label: 'D. Privada', icon: 'pi pi-shield' },
    { label: 'D. Pública (T/Tri/DAAP)', icon: 'pi pi-users' },
];

const progressWidth = computed(() => {
    if (currentStage.value === 0) return 0;
    const totalSteps = steps.length;
    const stepWidth = 100 / (totalSteps - 1);
    return Math.min(100, Math.max(0, (currentStage.value - 1) * stepWidth));
});

const currentStepData = computed(() => {
    if (detailedStage.value) {
        return {
            title: detailedStage.value.title,
            description: detailedStage.value.description,
            icon: detailedStage.value.icon,
        };
    }

    return {
        title: 'Etapa de Tema',
        description:
            'Debes presentar un tema de tesis para comenzar el proceso.',
        icon: 'pi pi-lightbulb',
    };
});

const formatDate = (timestamp) => {
    if (!timestamp) return '-';
    if (timestamp.toDate) return timestamp.toDate().toLocaleDateString();
    return new Date(timestamp).toLocaleDateString();
};

const getTopicStatusClass = (t) => {
    if (t.directoraApproved === 'approved' && t.asesorApproved === 'approved')
        return 'status-success';
    if (t.directoraApproved === 'rejected') return 'status-danger';
    return 'status-warning';
};

const getTopicStatusLabel = (t) => {
    if (t.directoraApproved === 'approved' && t.asesorApproved === 'approved')
        return 'Aprobado';
    if (t.directoraApproved === 'rejected') return 'Rechazado';
    return 'En Revisión';
};
</script>

<style scoped>
.student-dashboard {
    padding: 1rem;
    max-width: 1200px;
    margin: 0 auto;
}

.header-section {
    margin-bottom: 2rem;
}

.header-section h1 {
    font-size: 2rem;
    color: #1e293b;
    margin-bottom: 0.5rem;
}

.subtitle {
    color: #64748b;
    font-size: 1.1rem;
}

.loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 400px;
    color: #94a3b8;
    gap: 1rem;
}

.timeline-container {
    margin: 3rem 0 4rem;
    position: relative;
    padding: 0 1rem;
}

.timeline-track {
    position: absolute;
    top: 15px;
    left: 0;
    right: 0;
    height: 4px;
    background: #e2e8f0;
    z-index: 1;
}

.timeline-line {
    width: 100%;
    height: 100%;
}

.timeline-progress {
    height: 100%;
    background: var(--primary-color);
    transition: width 0.5s ease;
}

.timeline-steps {
    display: flex;
    justify-content: space-between;
    position: relative;
    z-index: 2;
}

.timeline-step {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    opacity: 0.5;
    transition: all 0.3s ease;
}

.timeline-step.active,
.timeline-step.completed {
    opacity: 1;
}

.step-marker {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: white;
    border: 3px solid #cbd5e1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #64748b;
    font-weight: bold;
    transition: all 0.3s ease;
}

.timeline-step.completed .step-marker {
    background: var(--primary-color);
    border-color: var(--primary-color);
    color: white;
}

.timeline-step.active .step-marker {
    background: white;
    border-color: var(--primary-color);
    color: var(--primary-color);
    transform: scale(1.2);
}

.step-label {
    font-weight: 600;
    font-size: 0.9rem;
    color: #64748b;
}

.timeline-step.active .step-label {
    color: var(--primary-color);
}

.main-status-card {
    background: white;
    border-radius: 16px;
    padding: 2rem;
    display: flex;
    align-items: center;
    gap: 2rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    margin-bottom: 2rem;
    border-left: 6px solid var(--primary-color);
}

.status-icon {
    width: 80px;
    height: 80px;
    background: #fdf2f8;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
}

.status-icon i {
    font-size: 2.5rem;
    color: var(--primary-color);
}

.status-info {
    flex: 1;
}

.status-info h2 {
    font-size: 1.5rem;
    color: #1e293b;
    margin-bottom: 0.5rem;
}

.status-info p {
    color: #64748b;
    font-size: 1.1rem;
}

.info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1.5rem;
}

.info-card {
    border-radius: 12px;
    border: none;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    height: 100%;
    padding: 1.5rem;
}

.info-card :deep(.p-card-content) {
    padding-top: 1rem;
}

.card-header-title {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 1.1rem;
    font-weight: 600;
    color: #334155;
    padding: 1rem 1rem 0;
}

.card-header-title i {
    color: var(--primary-color);
}

.info-row {
    margin-bottom: 0.75rem;
    border-bottom: 1px solid #f1f5f9;
    padding-bottom: 0.75rem;
}

.info-row:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
}

.info-row label {
    display: block;
    font-size: 0.85rem;
    color: #94a3b8;
    margin-bottom: 0.25rem;
}

.info-row p {
    color: #1e293b;
    font-weight: 500;
    margin: 0;
}

.status-tag {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.85rem;
    font-weight: 600;
}

.status-success {
    background: #dcfce7;
    color: #166534;
}
.status-warning {
    background: #fef9c3;
    color: #854d0e;
}
.status-danger {
    background: #fee2e2;
    color: #991b1b;
}

@media (max-width: 768px) {
    .main-status-card {
        flex-direction: column;
        text-align: center;
        gap: 1.5rem;
    }

    .timeline-container {
        overflow-x: auto;
        padding-bottom: 1rem;
    }

    .timeline-steps {
        min-width: 500px;
    }
}
</style>
