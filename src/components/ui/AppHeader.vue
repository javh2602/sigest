<template>
    <header
        class="app-header"
        :class="{ 'sidebar-collapsed': sidebarCollapsed }">
        <div class="header-left">
            <Button
                icon="pi pi-bars"
                @click="toggleMobileSidebar"
                class="mobile-menu-btn"
                text
                rounded />

        </div>

        <div class="header-right">
            <div class="user-menu" ref="userMenuRef">
                <Button @click="toggleUserMenu" class="user-menu-btn" text>
                    <div class="user-info-header">
                        <span class="user-avatar-header modern-avatar">
                            <img
                                v-if="user && user.photoURL"
                                :src="user.photoURL"
                                alt="Avatar"
                                class="user-avatar-img" />
                            <i v-else class="pi pi-user user-avatar-icon" />
                        </span>
                        <div class="user-details-header">
                            <span class="user-name-header">{{
                                user?.fullName ||
                                user?.displayName ||
                                user?.email ||
                                'Usuario'
                            }}</span>
                            <i class="pi pi-chevron-down"></i>
                        </div>
                    </div>
                </Button>
                <div v-if="showUserDropdown" class="user-dropdown-hardcode">
                    <div class="dropdown-item" @click="goToProfile">
                        <i class="pi pi-user"></i>
                        <span>Mi Perfil</span>
                    </div>
                    <div class="dropdown-separator"></div>
                    <div
                        class="dropdown-item logout-item"
                        @click="handleLogout">
                        <i class="pi pi-sign-out"></i>
                        <span>Cerrar Sesión</span>
                    </div>
                </div>
            </div>
        </div>
    </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
import Button from 'primevue/button';
import Breadcrumb from 'primevue/breadcrumb';

const props = defineProps({
    sidebarCollapsed: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['toggle-mobile-sidebar']);
const router = useRouter();
const { user, logout } = useAuth();

const userMenuRef = ref();
const showUserDropdown = ref(false);

const toggleMobileSidebar = () => {
    emit('toggle-mobile-sidebar');
};

const toggleUserMenu = () => {
    showUserDropdown.value = !showUserDropdown.value;
};

const closeUserMenu = () => {
    showUserDropdown.value = false;
};

const goToProfile = () => {
    showUserDropdown.value = false;
    router.push('/profile');
};

const handleLogout = async () => {
    try {
        showUserDropdown.value = false;
        await logout();
        router.push('/login');
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
    }
};

const handleClickOutside = (event) => {
    if (userMenuRef.value && !userMenuRef.value.contains(event.target)) {
        closeUserMenu();
    }
};

onMounted(() => {
    document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside);
});

const breadcrumbItems = ref([{ label: 'Dashboard', icon: 'pi pi-home' }]);
</script>

<style scoped>
.app-header {
    position: fixed;
    top: 0;
    right: 0;
    left: 280px;
    height: 70px;
    background: white;
    border-bottom: 1px solid var(--surface-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 1.5rem;
    z-index: 999;
    transition: left 0.3s ease;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.app-header.sidebar-collapsed {
    left: 70px;
}

.header-left {
    display: flex;
    align-items: center;
    gap: 1rem;
}

.mobile-menu-btn {
    display: none;
    color: #82214e !important;
}

.mobile-menu-btn:hover {
    background: #f3f4f6;
}

.header-breadcrumb {
    background: transparent;
    border: none;
    padding: 0;
}

.breadcrumb-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--text-color-secondary);
}

.header-right {
    display: flex;
    align-items: center;
    gap: 1rem;
}

.user-menu {
    position: relative;
}

.user-menu-btn {
    padding: 0.5rem !important;
    border-radius: 0.5rem !important;
}

.user-menu-btn:hover {
    background: var(--surface-hover) !important;
}

.user-info-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.user-avatar-header {
    background: #82214e;
    color: #fff;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 8px rgba(130, 33, 78, 0.15);
    font-size: 1.5rem;
    border: 2px solid #fff;
    transition: box-shadow 0.2s;
    overflow: hidden;
}
.user-avatar-header .user-avatar-icon {
    font-size: 1.3rem;
    color: #fff;
}
.user-avatar-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
    display: block;
}

.user-details-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.user-details-header .pi-chevron-down {
    color: #82214e;
    font-size: 0.9rem;
}

.user-name-header {
    font-weight: 500;
    color: var(--text-color);
}

.user-dropdown {
    min-width: 220px;
    border-radius: 0.75rem;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    font-size: 1.08rem;
    background: #fff;
    border: 1px solid #e5e7eb;
    padding: 0.25rem 0;
}

.modern-dropdown-menu {
    padding: 0;
}

.user-dropdown-hardcode {
    position: absolute;
    top: 100%;
    right: 0;
    min-width: 220px;
    background: #fff;
    border-radius: 0.75rem;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    border: 1px solid #e5e7eb;
    padding: 0.5rem 0;
    z-index: 1000;
    margin-top: 0.5rem;
}

.dropdown-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.5rem;
    font-size: 1.1rem;
    font-weight: 500;
    color: #374151;
    cursor: pointer;
    border-radius: 0.6rem;
    margin: 0.2rem 0.5rem;
    transition: background 0.2s ease;
}

.dropdown-item:hover {
    background: #f8f9fa;
}

.dropdown-item i {
    font-size: 1.3rem;
    color: #82214e;
}

.dropdown-item.logout-item {
    color: #ef4444;
    font-weight: 600;
}

.dropdown-item.logout-item:hover {
    background: #fef2f2;
}

.dropdown-item.logout-item i {
    color: #ef4444;
}

.dropdown-separator {
    height: 1px;
    background: #e5e7eb;
    margin: 0.5rem 1rem;
}
.modern-dropdown-content {
    padding: 0;
}

@media (max-width: 768px) {
    .app-header {
        left: 0;
        padding: 0 1rem;
    }

    .app-header.sidebar-collapsed {
        left: 0;
    }

    .mobile-menu-btn {
        display: inline-flex;
    }

    .search-input {
        width: 200px;
    }

    .user-details-header {
        display: none;
    }
}

@media (max-width: 480px) {
    .search-container {
        display: none;
    }

    .header-breadcrumb {
        display: none;
    }
}
</style>
