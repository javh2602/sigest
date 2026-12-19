import { ref, computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import {
  getDefensaPublicaTribunalDraftsByPublicDefenseId,
  markDefensaPublicaTribunalDraftAsReviewed
} from '@/services/defensaPublicaTribunalDraftService'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/firebase/config'

export const useDefensaPublicaTribunalDrafts = (publicDefenseId) => {
  const queryClient = useQueryClient()

  const { data: publicDefense, isLoading: loadingPublicDefense } = useQuery({
    queryKey: ['defensaPublicaTribunalRecord', publicDefenseId],
    queryFn: async () => {
      if (!publicDefenseId.value) return null
      const defenseRef = doc(db, 'publicDefenses', publicDefenseId.value)
      const defenseSnap = await getDoc(defenseRef)
      if (!defenseSnap.exists()) return null
      return { id: defenseSnap.id, ...defenseSnap.data() }
    },
    enabled: computed(() => !!publicDefenseId.value),
    staleTime: 2 * 60 * 1000
  })

  const { data: drafts, isLoading: loadingDrafts, refetch: refetchDrafts } = useQuery({
    queryKey: ['publicDefenseTribunalSubmissions', publicDefenseId],
    queryFn: () => getDefensaPublicaTribunalDraftsByPublicDefenseId(publicDefenseId.value),
    enabled: computed(() => !!publicDefenseId.value),
    staleTime: 2 * 60 * 1000
  })

  const loading = computed(() => loadingPublicDefense.value || loadingDrafts.value)

  const markAsReviewedMutation = useMutation({
    mutationFn: ({ draftId, tribunalRole }) =>
      markDefensaPublicaTribunalDraftAsReviewed(draftId, tribunalRole),
    onSuccess: () => {
      queryClient.invalidateQueries(['publicDefenseTribunalSubmissions'])
      queryClient.invalidateQueries(['defensaPublicaTribunalRecord'])
    }
  })

  const markDraftAsReviewed = async (draftId, tribunalRole) => {
    return markAsReviewedMutation.mutateAsync({ draftId, tribunalRole })
  }

  return {
    publicDefense,
    drafts,
    loading,
    isLoadingPublicDefense: loadingPublicDefense,
    isLoadingDrafts: loadingDrafts,
    markDraftAsReviewed,
    isMarkingAsReviewed: markAsReviewedMutation.isPending,
    refetchDrafts
  }
}
