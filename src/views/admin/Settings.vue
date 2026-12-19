<template>
    <div class="admin-settings">
        <PageHeader
            title="Configuración General"
            :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="settings-content">
                    <h3>Configuración del Sistema</h3>
                    <p>
                        Esta es la página de configuración general del sistema
                        para administradores.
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
    { label: 'Configuración General' },
]);
</script>

<style scoped>
.settings-content {
    padding: 2rem;
    text-align: center;
}

.settings-content h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.settings-content p {
    color: #6b7280;
    font-size: 1.1rem;
}
</style>
