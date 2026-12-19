<template>
    <div class="dashboard-container">
        <div v-if="showCoordinatorDashboard">
            <CoordinatorDashboard />
        </div>
        <div v-else-if="showSecretaryDashboard">
            <PendingApprovalsDashboard />
        </div>
        <div v-else-if="showTeacherDashboard">
            <TeacherDashboard />
        </div>
        <div v-else-if="showStudentDashboard">
            <StudentDashboard />
        </div>
        <div v-else-if="showAdminDashboard">
            <AdminDashboard />
        </div>
        <div v-else class="dashboard-placeholder">
            <h1>Bienvenido al Sistema de Gestión de Grado</h1>
            <p>Seleccione una opción del menú para comenzar.</p>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import CoordinatorDashboard from '@/views/shared/CoordinatorDashboard.vue';
import PendingApprovalsDashboard from '@/views/shared/PendingApprovalsDashboard.vue';
import TeacherDashboard from '@/views/shared/TeacherDashboard.vue';
import StudentDashboard from '@/views/estudiante/StudentDashboard.vue';
import AdminDashboard from '@/views/admin/AdminDashboard.vue';
import { useAuth } from '@/composables/useAuth';

const { user } = useAuth();

const showCoordinatorDashboard = computed(() => {
    return user.value && ['Directora', 'Coordinadora'].includes(user.value.role);
});

const showSecretaryDashboard = computed(() => {
    return user.value && user.value.role === 'Secretaria';
});

const showTeacherDashboard = computed(() => {
    return user.value && user.value.role === 'Docente';
});

const showStudentDashboard = computed(() => {
    return user.value && user.value.role === 'Estudiante';
});

const showAdminDashboard = computed(() => {
    return user.value && user.value.role === 'Administrador';
});
</script>

<style scoped>
.dashboard-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 70vh;
    color: #6b7280;
    text-align: center;
}

.dashboard-placeholder h1 {
    font-size: 2rem;
    margin-bottom: 1rem;
    color: #374151;
}
</style>
