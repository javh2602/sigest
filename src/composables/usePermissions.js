import { computed } from 'vue'
import { useAuth } from '@/composables/useAuth'

const matchesDynamicPattern = (pattern, route) => {
  if (!pattern.includes(':')) return false

  const patternSegments = pattern.split('/').filter(Boolean)
  const routeSegments = route.split('/').filter(Boolean)

  if (patternSegments.length !== routeSegments.length) return false

  return patternSegments.every((segment, index) => {
    if (segment.startsWith(':')) return routeSegments[index].length > 0
    return segment === routeSegments[index]
  })
}

const rolePermissions = {
  'Administrador': {
    routes: [
      '/',
      '/users',
      '/admin/forms',
      '/admin/settings',
      '/admin/reports',
      '/profile'
    ],
    canAccess: (route) => {
      return rolePermissions['Administrador'].routes.includes(route)
    }
  },
  'Secretaria': {
    routes: [
      '/',
      '/users',
      '/secretary/topics',
      '/secretary/topic/:id',
      '/secretary/forms',
      '/secretary/projects',
      '/secretary/profiles',
      '/secretary/profile/:id',
      '/secretary/tribunals',
      '/secretary/tribunal/:id',
      '/secretary/private-defenses',
      '/secretary/borrador-tutor',
      '/secretary/borrador-tribunal',
      '/secretary/private-defense/:id',
      '/secretary/public-defenses',
      '/secretary/public-defenses-tutor',
      '/secretary/public-defenses-tribunal',
      '/secretary/public-defense/:id',
      '/secretary/public-defense-tribunal/:id',
      '/secretary/teacher-workload',
      '/tracking',
      '/profile'
    ],
    canAccess: (route) => {
      return rolePermissions['Secretaria'].routes.some(r =>
        r === route || matchesDynamicPattern(r, route)
      )
    }
  },
  'Estudiante': {
    routes: [
      '/',
      '/students/topic',
      '/students/rejected-topic/:id',
      '/students/profile',
      '/students/project',
      '/students/revisions',
      '/students/tribunals',
      '/students/perfil-daap',
      '/students/borrador',
      '/students/borrador-tutor',
      '/students/borrador-daap',
      '/students/private-defense',
      '/students/public-defense',
      '/students/defensa-publica-tutor',
      '/students/defensa-publica-tribunal',
      '/students/defensa-publica-daap',
      '/profile'
    ],
    canAccess: (route) => {
      return rolePermissions['Estudiante'].routes.some(r =>
        r === route || matchesDynamicPattern(r, route)
      )
    }
  },
  'Docente': {
    routes: [
      '/',
      '/tutor/projects',
      '/tutor/project/:id',
      '/tutor/profiles',
      '/tutor/profile/:id',
      '/tutor/borrador-profiles',
      '/tutor/borrador/:id',
      '/tutor/defensa-publica-profiles',
      '/tutor/defensa-publica/:id',
      '/docente/topics',
      '/docente/topic/:id',
      '/docente/profiles',
      '/docente/borrador',
      '/docente/defensa-publica',
      '/docente/profile/:id',
      '/docente/tribunals',
      '/docente/tribunal/:id',
      '/docente/borrador-tribunals',
      '/docente/borrador-tribunal/:id',
      '/docente/defensa-publica-tribunals',
      '/docente/defensa-publica-tribunal/:id',
      '/docente/forms',
      '/profile'
    ],
    canAccess: (route) => {
      return rolePermissions['Docente'].routes.some(r =>
        r === route || matchesDynamicPattern(r, route)
      )
    }
  },
  'Coordinadora': {
    routes: [
      '/',
      '/coordinator/topics',
      '/coordinator/topic/:id',
      '/coordinator/forms',
      '/coordinator/profiles',
      '/coordinator/profile/:id',
      '/coordinator/tribunals',
      '/coordinator/tribunal/:id',
      '/coordinator/private-defenses',
      '/coordinator/borrador-tutor',
      '/coordinator/borrador-tribunal',
      '/coordinator/private-defense/:id',
      '/coordinator/public-defenses',
      '/coordinator/public-defenses-tutor',
      '/coordinator/public-defenses-tribunal',
      '/coordinator/public-defense/:id',
      '/coordinator/public-defense-tribunal/:id',
      '/coordinator/teacher-workload',
      '/tracking',
      '/profile'
    ],
    canAccess: (route) => {
      return rolePermissions['Coordinadora'].routes.some(r =>
        r === route || matchesDynamicPattern(r, route)
      )
    }
  },
  'Directora': {
    routes: [
      '/',
      '/directora/topics',
      '/directora/topic/:id',
      '/directora/forms',
      '/directora/profiles',
      '/directora/profile/:id',
      '/directora/tribunals',
      '/directora/tribunal/:id',
      '/directora/private-defenses',
      '/directora/borrador-tutor',
      '/directora/borrador-tribunal',
      '/directora/private-defense/:id',
      '/directora/public-defenses',
      '/directora/public-defenses-tutor',
      '/directora/public-defenses-tribunal',
      '/directora/public-defense/:id',
      '/directora/public-defense-tribunal/:id',
      '/directora/teacher-workload',
      '/tracking',
      '/profile'
    ],
    canAccess: (route) => {
      return rolePermissions['Directora'].routes.some(r =>
        r === route || matchesDynamicPattern(r, route)
      )
    }
  },
  'DAAP': {
    routes: [
      '/',
      '/daap/perfil',
      '/daap/borrador',
      '/daap/defensa-publica',
      '/daap/forms',
      '/daap/:type/:id',
      '/profile'
    ],
    canAccess: (route) => {
      return rolePermissions['DAAP'].routes.some(r =>
        r === route || matchesDynamicPattern(r, route)
      )
    }
  }
}

export const usePermissions = () => {
  const { getCurrentUser } = useAuth()
  const user = computed(() => getCurrentUser())

  const userRole = computed(() => user.value?.role || null)

  const canAccessRoute = (route) => {
    if (!userRole.value) return false

    const permissions = rolePermissions[userRole.value]
    if (!permissions) return false

    return permissions.canAccess(route)
  }

  const hasRole = (role) => {
    return userRole.value === role
  }

  const isAdmin = computed(() => hasRole('Administrador'))
  const isSecretaria = computed(() => hasRole('Secretaria'))
  const isCoordinadora = computed(() => hasRole('Coordinadora'))
  const isDirectora = computed(() => hasRole('Directora'))
  const isDaap = computed(() => hasRole('DAAP'))

  const getAllowedRoutes = () => {
    if (!userRole.value) return []

    const permissions = rolePermissions[userRole.value]
    return permissions ? permissions.routes : []
  }

  return {
    user,
    userRole,
    canAccessRoute,
    hasRole,
    isAdmin,
    isSecretaria,
    isCoordinadora,
    isDirectora,
    isDaap,
    getAllowedRoutes
  }
}
