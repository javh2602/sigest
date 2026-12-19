import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getActiveTopic } from '@/services/topicService'
import { getStudentProfile } from '@/services/profileService'
import { getProfileTribunalByProfileId } from '@/services/profileTribunalService'
import { getPrivateDefenseByStudentId } from '@/services/privateDefenseService'
import { getPublicDefenseByStudentId } from '@/services/publicDefenseService'
import { useAuth } from '@/composables/useAuth'
import { useStudentAccess } from '@/composables/useStudentAccess'

export const useStudentDashboard = () => {
  const { user } = useAuth()
  const {
    checkAllAssignments,
    hasTutorAssigned,
    hasTribunalsAssigned,
    canAccessPrivateDefense,
    canAccessPrivateDefenseAfterBorrador,
    canAccessBorradorTribunal,
    canAccessPublicDefense,
    canAccessDefensaPublicaTribunal,
    canAccessDefensaPublicaDaap
  } = useStudentAccess()

  const { data: topic, isLoading: loadingTopic } = useQuery({
    queryKey: ['dashboard-topic', user.value?.id],
    queryFn: () => getActiveTopic(user.value?.id),
    enabled: computed(() => !!user.value?.id),
    staleTime: 5 * 60 * 1000
  })

  const { data: profile, isLoading: loadingProfile } = useQuery({
    queryKey: ['dashboard-profile', user.value?.id],
    queryFn: () => getStudentProfile(user.value?.id),
    enabled: computed(() => !!user.value?.id && !!topic.value),
    staleTime: 5 * 60 * 1000
  })

  const { data: tribunals, isLoading: loadingTribunals } = useQuery({
    queryKey: ['dashboard-tribunals', profile.value?.id],
    queryFn: () => getProfileTribunalByProfileId(profile.value?.id),
    enabled: computed(() => !!profile.value?.id),
    staleTime: 5 * 60 * 1000
  })

  const { data: privateDefense, isLoading: loadingDefense } = useQuery({
    queryKey: ['dashboard-defense', user.value?.id],
    queryFn: () => getPrivateDefenseByStudentId(user.value?.id),
    enabled: computed(() => !!user.value?.id),
    staleTime: 5 * 60 * 1000
  })

  const { data: publicDefense, isLoading: loadingPublicDefense } = useQuery({
    queryKey: ['dashboard-public-defense', user.value?.id],
    queryFn: () => getPublicDefenseByStudentId(user.value?.id),
    enabled: computed(() => !!user.value?.id),
    staleTime: 5 * 60 * 1000
  })

  const { data: accessStatus, isLoading: loadingAccess } = useQuery({
    queryKey: ['dashboard-access-status', user.value?.id],
    queryFn: async () => {
      await checkAllAssignments(user.value?.id)
      return {
        hasTutorAssigned: hasTutorAssigned.value,
        hasTribunalsAssigned: hasTribunalsAssigned.value,
        canAccessPrivateDefense: canAccessPrivateDefense.value,
        canAccessPrivateDefenseAfterBorrador:
          canAccessPrivateDefenseAfterBorrador.value,
        canAccessBorradorTribunal: canAccessBorradorTribunal.value,
        canAccessPublicDefense: canAccessPublicDefense.value,
        canAccessDefensaPublicaTribunal: canAccessDefensaPublicaTribunal.value,
        canAccessDefensaPublicaDaap: canAccessDefensaPublicaDaap.value
      }
    },
    enabled: computed(() => !!user.value?.id),
    staleTime: 2 * 60 * 1000
  })

  const detailedStage = computed(() => {
    if (!topic.value) {
      return {
        key: 'topic',
        title: 'Etapa de Tema',
        description:
          'Debes registrar tu tema para comenzar el proceso de titulación.',
        icon: 'pi pi-lightbulb',
        action: {
          label: 'Iniciar Nuevo Tema',
          route: '/students/topic',
          icon: 'pi pi-plus'
        }
      }
    }

    const isTopicApproved =
      topic.value.directoraApproved === 'approved' &&
      topic.value.asesorApproved === 'approved'

    if (!isTopicApproved) {
      return {
        key: 'topic',
        title: 'Etapa de Tema',
        description:
          'Tu tema está en revisión. Debes esperar la aprobación correspondiente.',
        icon: 'pi pi-lightbulb',
        action: {
          label: 'Ver Estado del Tema',
          route: '/students/topic',
          icon: 'pi pi-eye'
        }
      }
    }

    const status = accessStatus.value || {}

    if (!profile.value || !status.hasTutorAssigned) {
      return {
        key: 'profile_tutor',
        title: 'Perfil - Tutor',
        description:
          'Debes completar la fase de perfil con el tutor asignado.',
        icon: 'pi pi-user',
        action: {
          label: 'Ir a Perfil Tutor',
          route: '/students/profile',
          icon: 'pi pi-file'
        }
      }
    }

    if (!status.hasTribunalsAssigned || !status.canAccessPrivateDefense) {
      return {
        key: 'profile_tribunal',
        title: 'Perfil - Tribunal',
        description:
          'Debes completar la fase de perfil con tribunales para avanzar.',
        icon: 'pi pi-users',
        action: {
          label: 'Ir a Perfil Tribunal',
          route: '/students/tribunals',
          icon: 'pi pi-users'
        }
      }
    }

    if (!status.canAccessBorradorTribunal) {
      return {
        key: 'borrador_tutor',
        title: 'Borrador - Tutor',
        description:
          'Trabaja la etapa de borrador con tutor antes de pasar a tribunal.',
        icon: 'pi pi-user-edit',
        action: {
          label: 'Ir a Borrador Tutor',
          route: '/students/borrador-tutor',
          icon: 'pi pi-upload'
        }
      }
    }

    if (!status.canAccessPrivateDefenseAfterBorrador) {
      return {
        key: 'borrador_tribunal',
        title: 'Borrador - Tribunal',
        description:
          'Completa la validación del borrador con tribunales.',
        icon: 'pi pi-users',
        action: {
          label: 'Ir a Borrador Tribunal',
          route: '/students/borrador',
          icon: 'pi pi-users'
        }
      }
    }

    if (!status.canAccessPublicDefense) {
      return {
        key: 'private_defense',
        title: 'Defensa Privada',
        description:
          'Debes completar la defensa privada para habilitar la defensa pública.',
        icon: 'pi pi-shield',
        action: {
          label: 'Ir a Defensa Privada',
          route: '/students/private-defense',
          icon: 'pi pi-shield'
        }
      }
    }

    if (!status.canAccessDefensaPublicaTribunal) {
      return {
        key: 'public_defense_tutor',
        title: 'Defensa Pública - Tutor',
        description:
          'Completa la fase de defensa pública con el tutor.',
        icon: 'pi pi-user',
        action: {
          label: 'Ir a Def. Pública Tutor',
          route: '/students/defensa-publica-tutor',
          icon: 'pi pi-user'
        }
      }
    }

    if (!status.canAccessDefensaPublicaDaap) {
      return {
        key: 'public_defense_tribunal',
        title: 'Defensa Pública - Tribunal',
        description:
          'Completa la fase de defensa pública con tribunales.',
        icon: 'pi pi-users',
        action: {
          label: 'Ir a Def. Pública Tribunal',
          route: '/students/defensa-publica-tribunal',
          icon: 'pi pi-users'
        }
      }
    }

    return {
      key: 'public_defense_daap',
      title: 'Defensa Pública - DAAP',
      description:
        'Tu proceso está en la fase final de defensa pública con DAAP.',
      icon: 'pi pi-file-word',
      action: {
        label: 'Ir a Def. Pública DAAP',
        route: '/students/defensa-publica-daap',
        icon: 'pi pi-file-word'
      }
    }
  })

  const currentStage = computed(() => {
    const stageKey = detailedStage.value.key

    if (stageKey === 'topic') return 1
    if (stageKey === 'profile_tutor' || stageKey === 'profile_tribunal') return 2
    if (stageKey === 'borrador_tutor' || stageKey === 'borrador_tribunal') return 3
    if (stageKey === 'private_defense') return 4
    return 5
  })

  const loading = computed(() =>
    loadingTopic.value ||
    loadingProfile.value ||
    loadingTribunals.value ||
    loadingDefense.value ||
    loadingPublicDefense.value ||
    loadingAccess.value
  )

  const actionButton = computed(() => detailedStage.value.action)

  return {
    topic,
    profile,
    tribunals,
    privateDefense,
    publicDefense,
    detailedStage,
    currentStage,
    loading,
    actionButton
  }
}

