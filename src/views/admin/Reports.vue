<template>
    <div class="admin-reports">
        <PageHeader
            title="Reportes del Sistema"
            :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="reports-content">
                    <h3>Reportes Administrativos</h3>
                    <p>
                        Esta es la página de reportes del sistema para
                        administradores.
                    </p>
                </div>
            </template>
        </Card>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import Card from 'primevue/card';

const breadcrumbItems = ref([
    { label: 'Administrador' },
    { label: 'Reportes del Sistema' },
]);
</script>

<style scoped>
.reports-content {
    padding: 2rem;
    text-align: center;
}

.reports-content h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.reports-content p {
    color: #6b7280;
    font-size: 1.1rem;
}
</style>
