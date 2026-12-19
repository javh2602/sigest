<template>
    <div class="profile-view">
        <PageHeader title="PERFIL" :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="profile-content">
                    <template v-if="loading">
                        <div class="loading-section">
                            <ProgressSpinner />
                            <p>Cargando perfil...</p>
                        </div>
                    </template>
                    <template v-else-if="!profile">
                        <div class="no-profile-section">
                            <div class="empty-state">
                                <i class="pi pi-user-plus empty-icon"></i>
                                <h3>Perfil no disponible</h3>
                                <p>
                                    Tu perfil se creará automáticamente cuando
                                    se te asigne un tutor.
                                    <br />
                                    Por favor, espera a que la dirección
                                    complete la asignación.
                                </p>
                            </div>
                        </div>
                    </template>
                    <template v-else>
                        <div class="profile-layout">
                            <h3 class="profile-title">
                                {{ profile.topicTitle }}
                            </h3>
                            <div class="profile-info-grid">
                                <div class="profile-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ profile.fullName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Carrera:</strong>
                                    {{ profile.career }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ profile.modalidad }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Fecha de Egreso:</strong>
                                    {{ formatDate(profile.graduationDate) }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tutor:</strong>
                                    {{ profile.tutor || 'No asignado' }}
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </Card>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import Card from 'primevue/card';
import ProgressSpinner from 'primevue/progressspinner';
import PageHeader from '@/components/ui/PageHeader.vue';
import { useProfiles } from '@/composables/useProfiles';
import { useAuth } from '@/composables/useAuth';
import { formatDate } from '@/utils/dateUtils';

const { getCurrentUser } = useAuth();
const { useStudentProfile } = useProfiles();

const currentUser = computed(() => getCurrentUser());
const studentId = computed(() => currentUser.value?.uid);

const {
    data: profile,
    isLoading: loading,
    error,
} = useStudentProfile(studentId, {
    enabled: computed(() => !!studentId.value),
});

const breadcrumbItems = ref([{ label: 'Perfil', route: '/students/profile' }]);
</script>

<style scoped>
.profile-content {
    padding: 2rem;
    text-align: center;
}

.no-profile-section {
    text-align: center;
}

.no-profile-section h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.no-profile-section p {
    color: #6b7280;
    font-size: 1.1rem;
    margin-bottom: 2rem;
}

.profile-layout {
    text-align: left;
}

.profile-title {
    font-size: 2rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 2rem;
    text-align: center;
}

.profile-info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
    padding: 1.5rem;
    background-color: #f9fafb;
    border-radius: 12px;
}

.profile-info-item {
    font-size: 1.08rem;
    color: #374151;
}

.profile-info-item strong {
    color: #1f2937;
    font-weight: 600;
}

.loading-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    padding: 2rem;
}

.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    padding: 2rem;
}

.empty-icon {
    font-size: 3rem;
    color: #9ca3af;
}

.empty-state h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.empty-state p {
    color: #6b7280;
    font-size: 1.1rem;
    margin-bottom: 2rem;
}

@media (max-width: 768px) {
    .profile-info-grid {
        grid-template-columns: 1fr;
    }

    .profile-content {
        padding: 1rem;
    }
}
</style>
