<template>
    <div class="tribunal-view">
        <PageHeader title="TRIBUNAL DE PERFIL" :breadcrumb="breadcrumbItems" />

        <Card>
            <template #content>
                <div class="tribunal-content">
                    <template v-if="loading">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            Cargando...
                        </div>
                    </template>
                    <template v-else-if="!tribunalData">
                        <div class="no-data-section">
                            <h3>Información no encontrada</h3>
                            <p>
                                No se pudo encontrar la información del tribunal
                                solicitado.
                            </p>
                        </div>
                    </template>
                    <template v-else>
                        <div class="tribunal-layout">
                            <h3 class="tribunal-title">
                                {{ tribunalData.topicTitle }}
                            </h3>

                            <div class="tribunal-info-grid">
                                <div class="tribunal-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ tribunalData.fullName }}
                                </div>
                                <div class="tribunal-info-item">
                                    <strong>Carrera:</strong>
                                    {{ tribunalData.career }}
                                </div>
                                <div class="tribunal-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ tribunalData.modalidad }}
                                </div>
                                <div class="tribunal-info-item">
                                    <strong>Fecha de Asignación:</strong>
                                    {{
                                        formatDate(
                                            tribunalData.assignmentDate || tribunalData.tribunalsAssignedAt
                                        )
                                    }}
                                </div>
                                <div class="tribunal-info-item">
                                    <strong>Fecha de Vencimiento:</strong>
                                    {{
                                        formatDate(
                                            tribunalData.expirationDate
                                        )
                                    }}
                                </div>
                                <div class="tribunal-info-item">
                                    <strong>Tribunal 1:</strong>
                                    {{ tribunalData.tribunal1 }}
                                </div>
                                <div class="tribunal-info-item">
                                    <strong>Tribunal 2:</strong>
                                    {{ tribunalData.tribunal2 }}
                                </div>
                            </div>

                            <div class="approval-status-section">
                                <h4>Estado de Aprobaciones</h4>
                                <div class="approval-status-grid">
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Tribunal 1 ({{
                                                tribunalData.tribunal1
                                            }}):</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getApprovalClass(
                                                    tribunalData.tribunal1Approved
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    tribunalData.tribunal1Approved
                                                )
                                            }}
                                        </span>
                                    </div>
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Tribunal 2 ({{
                                                tribunalData.tribunal2
                                            }}):</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getApprovalClass(
                                                    tribunalData.tribunal2Approved
                                                )
                                            ">
                                            {{
                                                getApprovalText(
                                                    tribunalData.tribunal2Approved
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="tribunalData.generalStatus === 'approved'"
                                class="approved-message">
                                <div class="success-icon">
                                    <i class="pi pi-check-circle"></i>
                                </div>
                                <p>
                                    <strong
                                        >Perfil Aprobado por Ambos
                                        Tribunales</strong
                                    >
                                    <br v-if="tribunalData.generalApprovedAt" />
                                    <span v-if="tribunalData.generalApprovedAt"
                                        >Fecha de Aprobación General:
                                        {{
                                            formatDate(
                                                tribunalData.generalApprovedAt
                                            )
                                        }}</span
                                    >
                                </p>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </Card>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/firebase/config';
import Card from 'primevue/card';
import PageHeader from '@/components/ui/PageHeader.vue';
import { formatDate } from '@/utils/dateUtils';

const route = useRoute();
const tribunalId = computed(() => route.params.id);

const tribunalData = ref(null);
const loading = ref(true);

const breadcrumbItems = computed(() => [
    { label: 'Tribunales', route: '/directora/tribunals' },
    { label: 'Detalles del Tribunal' },
]);

const fetchTribunalData = async () => {
    try {
        loading.value = true;
        const tribunalRef = doc(db, 'profileTribunals', tribunalId.value);
        const tribunalSnap = await getDoc(tribunalRef);

        if (tribunalSnap.exists()) {
            const data = tribunalSnap.data();

            let studentName = 'Sin estudiante';
            if (data.studentId) {
                try {
                    const studentRef = doc(db, 'users', data.studentId);
                    const studentSnap = await getDoc(studentRef);
                    if (studentSnap.exists()) {
                        const studentData = studentSnap.data();
                        studentName =
                            studentData.fullName ||
                            studentData.name ||
                            'Sin nombre';
                    }
                } catch (e) {
                    console.error('Error obteniendo estudiante:', e);
                }
            }

            tribunalData.value = {
                id: tribunalSnap.id,
                profileId: data.profileId,
                fullName: studentName,
                topicTitle: data.topicTitle || 'Sin título',
                career: data.career || 'Sin carrera',
                modalidad: data.modalidad || 'Sin modalidad',
                tribunal1: data.tribunal1 || 'Sin asignar',
                tribunal2: data.tribunal2 || 'Sin asignar',
                tribunal1Approved: data.tribunal1Approved || 'pending',
                tribunal2Approved: data.tribunal2Approved || 'pending',
                tribunal1ApprovedAt:
                    data.tribunal1ApprovedAt?.toDate?.() || null,
                tribunal2ApprovedAt:
                    data.tribunal2ApprovedAt?.toDate?.() || null,
                generalStatus: data.generalStatus || 'pending',
                tribunalsAssignedAt:
                    data.tribunalsAssignedAt?.toDate?.() || null,
                assignmentDate: data.assignmentDate?.toDate?.() || null,
                expirationDate: data.expirationDate?.toDate?.() || null,
                generalApprovedAt: data.generalApprovedAt?.toDate?.() || null,
            };
        } else {
            tribunalData.value = null;
        }
    } catch (error) {
        console.error('Error fetching tribunal data:', error);
        tribunalData.value = null;
    } finally {
        loading.value = false;
    }
};

const getApprovalClass = (status) => {
    switch (status) {
        case 'approved':
            return 'approved';
        case 'rejected':
            return 'rejected';
        case 'pending':
        default:
            return 'pending';
    }
};

const getApprovalText = (status) => {
    switch (status) {
        case 'approved':
            return 'Aprobado';
        case 'rejected':
            return 'Rechazado';
        case 'pending':
        default:
            return 'Pendiente';
    }
};

onMounted(() => {
    fetchTribunalData();
});
</script>

<style scoped>
.tribunal-view {
    padding: 24px;
}

.tribunal-content {
    padding: 2rem;
    text-align: center;
}

.loading-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    color: #6b7280;
    padding: 3rem;
}

.no-data-section {
    text-align: center;
}

.no-data-section h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.no-data-section p {
    color: #6b7280;
    font-size: 1.1rem;
    margin-bottom: 2rem;
}

.tribunal-layout {
    text-align: left;
}

.tribunal-title {
    font-size: 2rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 2rem;
    text-align: center;
}

.tribunal-info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
    padding: 1.5rem;
    background-color: #f9fafb;
    border-radius: 12px;
}

.tribunal-info-item {
    font-size: 1.08rem;
    color: #374151;
}

.tribunal-info-item strong {
    color: #1f2937;
    font-weight: 600;
}

.approval-status-section {
    margin-bottom: 2rem;
}

.approval-status-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.approval-status-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.approval-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    background-color: #f9fafb;
    border-radius: 8px;
    border-left: 4px solid #e5e7eb;
}

.approval-label {
    font-weight: 600;
    color: #374151;
}

.approval-status {
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: 0.9rem;
    font-weight: 600;
}

.approval-status.pending {
    background-color: #fef3c7;
    color: #92400e;
}

.approval-status.approved {
    background-color: #d1fae5;
    color: #059669;
}

.approval-status.rejected {
    background-color: #fee2e2;
    color: #dc2626;
}

.approved-message {
    text-align: center;
    margin-top: 2rem;
    margin-bottom: 2rem;
    padding: 1.5rem;
    background-color: #d1fae5;
    border: 1px solid #a7f3d0;
    border-radius: 12px;
    color: #065f46;
}

.success-icon {
    font-size: 2.5rem;
    color: #059669;
    margin-bottom: 1rem;
}

.approved-message p {
    margin: 0;
    font-size: 1.1rem;
}

.approved-message strong {
    color: #047857;
    font-size: 1.2rem;
}

@media (max-width: 768px) {
    .tribunal-info-grid {
        grid-template-columns: 1fr;
    }

    .approval-status-grid {
        grid-template-columns: 1fr;
    }
}
</style>
