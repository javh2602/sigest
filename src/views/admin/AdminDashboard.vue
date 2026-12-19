<template>
    <div class="admin-dashboard">
        <div class="header-section">
            <h1>Bienvenido al Panel de Administración</h1>
            <p class="subtitle">Gestiona el acceso al sistema y visualiza el estado actual de la comunidad académica registrada.</p>
        </div>

        <div class="dashboard-content">
            <div class="stats-grid">
                <div class="stat-card total">
                    <div class="stat-icon">
                        <i class="pi pi-users"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Total Usuarios</h3>
                        <p class="stat-number">{{ totalUsers }}</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon student-icon">
                        <i class="pi pi-user"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Estudiantes</h3>
                        <p class="stat-number">{{ studentCount }}</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon teacher-icon">
                        <i class="pi pi-briefcase"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Docentes</h3>
                        <p class="stat-number">{{ teacherCount }}</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon admin-icon">
                        <i class="pi pi-id-card"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Administrativos</h3>
                        <p class="stat-number">{{ adminCount }}</p>
                    </div>
                </div>
            </div>

            <div class="main-status-card">
                <div class="status-icon">
                    <i class="pi pi-cog"></i>
                </div>
                <div class="status-info">
                    <h2>Gestión de Usuarios</h2>
                    <p>Administra las cuentas de estudiantes, docentes y personal administrativo desde un solo lugar.</p>
                </div>
                <div class="status-action">
                    <Button label="Ir a Usuarios" icon="pi pi-arrow-right" @click="router.push('/users')"
                        class="primary-button" />
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import Button from 'primevue/button';
import { useUsers, useUsersByRole } from '@/composables/useUsers';

const router = useRouter();

const page = ref(1);
const search = ref('');
const pageSize = ref(1);

const { data: allUsersData } = useUsers(page, search, pageSize);

const { data: studentsData } = useUsersByRole(
    computed(() => ['Estudiante']),
    page,
    search,
    pageSize
);

const { data: teachersData } = useUsersByRole(
    computed(() => ['Docente']),
    page,
    search,
    pageSize
);

const { data: adminData } = useUsersByRole(
    computed(() => ['Directora', 'Secretaria', 'Administrador', 'Coordinadora']),
    page,
    search,
    pageSize
);

const totalUsers = computed(() => allUsersData.value?.pagination?.totalUsers || 0);
const studentCount = computed(() => studentsData.value?.pagination?.totalUsers || 0);
const teacherCount = computed(() => teachersData.value?.pagination?.totalUsers || 0);
const adminCount = computed(() => adminData.value?.pagination?.totalUsers || 0);
</script>

<style scoped>
.admin-dashboard {
    padding: 1rem;
    max-width: 1200px;
    margin: 0 auto;
}

.header-section {
    margin-bottom: 2.5rem;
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

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
}

.stat-card {
    background: white;
    border-radius: 16px;
    padding: 1.5rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
    border: 1px solid transparent;
}

.stat-card.total {
    border-color: rgba(130, 33, 78, 0.1);
    background: linear-gradient(to bottom right, #ffffff, #fffbfc);
}

.stat-icon {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    background: #fdf2f8;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.stat-icon i {
    font-size: 1.5rem;
    color: var(--primary-color);
}

.student-icon {
    background: #eff6ff;
}
.student-icon i {
    color: #3b82f6;
}

.teacher-icon {
    background: #f0fdf4;
}
.teacher-icon i {
    color: #22c55e;
}

.admin-icon {
    background: #fefce8;
}
.admin-icon i {
    color: #eab308;
}

.stat-details h3 {
    font-size: 0.9rem;
    color: #64748b;
    margin: 0 0 0.25rem 0;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.stat-number {
    font-size: 1.75rem;
    color: #1e293b;
    font-weight: 700;
    margin: 0;
    line-height: 1.2;
}

.main-status-card {
    background: white;
    border-radius: 16px;
    padding: 2.5rem;
    display: flex;
    align-items: center;
    gap: 2.5rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    margin-bottom: 2rem;
    border-left: 6px solid var(--primary-color);
}

.status-icon {
    width: 90px;
    height: 90px;
    background: #fdf2f8;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.status-icon i {
    font-size: 3rem;
    color: var(--primary-color);
}

.status-info {
    flex: 1;
}

.status-info h2 {
    font-size: 1.75rem;
    color: #1e293b;
    margin-bottom: 0.75rem;
}

.status-info p {
    color: #64748b;
    font-size: 1.1rem;
    line-height: 1.6;
    margin: 0;
}

@media (max-width: 768px) {
    .main-status-card {
        flex-direction: column;
        text-align: center;
        gap: 1.5rem;
        padding: 2rem;
    }
    
    .header-section {
        text-align: center;
    }
}
</style>