import { ref, watch } from 'vue'

const getInitialSidebarState = () => {
  try {
    const saved = localStorage.getItem('sidebarCollapsed')
    return saved ? JSON.parse(saved) : false
  } catch (error) {
    console.warn('Error reading sidebar state from localStorage:', error)
    return false
  }
}

const sidebarCollapsed = ref(getInitialSidebarState())
const mobileSidebarVisible = ref(false)

watch(sidebarCollapsed, (newValue) => {
  localStorage.setItem('sidebarCollapsed', JSON.stringify(newValue))
}, { immediate: false })

export const useSidebar = () => {
  const toggleSidebar = (collapsed) => {
    if (typeof collapsed === 'boolean') {
      sidebarCollapsed.value = collapsed
    } else {
      sidebarCollapsed.value = !sidebarCollapsed.value
    }
  }

  const toggleMobileSidebar = () => {
    mobileSidebarVisible.value = !mobileSidebarVisible.value
  }

  const closeMobileSidebar = () => {
    mobileSidebarVisible.value = false
  }

  return {
    sidebarCollapsed,
    mobileSidebarVisible,
    toggleSidebar,
    toggleMobileSidebar,
    closeMobileSidebar
  }
}
