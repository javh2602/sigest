<template>
    <div class="admin-layout">
        <AppSidebar
            :collapsed="sidebarCollapsed"
            :mobile-sidebar-visible="mobileSidebarVisible"
            @toggle-sidebar="toggleSidebar"
            @update:mobile-sidebar-visible="mobileSidebarVisible = $event" />

        <AppHeader
            :sidebar-collapsed="sidebarCollapsed"
            @toggle-mobile-sidebar="toggleMobileSidebar" />

        <main
            class="main-content"
            :class="{ 'sidebar-collapsed': sidebarCollapsed }">
            <div class="content-wrapper">
                <router-view />
            </div>
        </main>

        <Toast position="top-right" />
    </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import AppSidebar from '@/components/ui/AppSidebar.vue';
import AppHeader from '@/components/ui/AppHeader.vue';
import Toast from 'primevue/toast';
import { useSidebar } from '@/composables/useSidebar';

const {
    sidebarCollapsed,
    mobileSidebarVisible,
    toggleSidebar,
    toggleMobileSidebar,
} = useSidebar();

const handleResize = () => {
    if (window.innerWidth <= 768) {
        mobileSidebarVisible.value = false;
    }
};

onMounted(() => {
    window.addEventListener('resize', handleResize);
    handleResize();
});

onUnmounted(() => {
    window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
.admin-layout {
    display: flex;
    min-height: 100vh;
    background: #f8fafc;
}

.main-content {
    flex: 1;
    margin-left: 280px;
    margin-top: 70px;
    transition: margin-left 0.3s ease;
    min-height: calc(100vh - 70px);
}

.main-content.sidebar-collapsed {
    margin-left: 70px;
}

.content-wrapper {
    padding: 1.5rem;
    max-width: 100%;
}

@media (max-width: 768px) {
    .main-content {
        margin-left: 0;
    }

    .main-content.sidebar-collapsed {
        margin-left: 0;
    }
}
</style>
