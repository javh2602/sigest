import { computed } from 'vue'
import { useQuery, useQueryClient, useMutation } from '@tanstack/vue-query'
import { getTopicById } from '@/services/topicService'
import { useTopicDraftCorrection } from '@/composables/useTopicDraftCorrection'
import { useAuth } from '@/composables/useAuth'

export const useTopicDrafts = (topicId) => {
  const queryClient = useQueryClient()
  const { markDraftAsCorrected } = useTopicDraftCorrection()
  const { getCurrentUser } = useAuth()

  const {
    data: topic,
    isLoading: loading,
    error,
    refetch: fetchTopic
  } = useQuery({
    queryKey: ['topic', topicId],
    queryFn: () => getTopicById(topicId.value),
    enabled: computed(() => !!topicId.value),
    staleTime: 2 * 60 * 1000,
    cacheTime: 5 * 60 * 1000
  })

  const drafts = computed(() => {
    if (!topic.value?.drafts || topic.value.drafts.length === 0) return [];

    return [...topic.value.drafts].sort((a, b) => {
      if (a.corrected !== b.corrected) {
        return a.corrected ? 1 : -1;
      }

      const dateA = a.createdAt?.seconds
        ? a.createdAt.seconds * 1000
        : new Date(a.createdAt).getTime();
      const dateB = b.createdAt?.seconds
        ? b.createdAt.seconds * 1000
        : new Date(b.createdAt).getTime();
      return dateB - dateA;
    });
  })

  const updateDraftStatusMutation = useMutation({
    mutationFn: async (draftId) => {
      const currentUser = getCurrentUser()
      const reviewerData = {
        userId: currentUser?.id || currentUser?.uid || null,
        userRole: currentUser?.role || null
      }
      return await markDraftAsCorrected(topicId.value, draftId, reviewerData)
    },
    onSuccess: (_, draftId) => {
      const currentUser = getCurrentUser()
      queryClient.setQueryData(['topic', topicId], (oldData) => {
        if (!oldData?.drafts) return oldData

        const updatedDrafts = oldData.drafts.map(draft => {
          if ((draft.id && draft.id === draftId) || (!draft.id && draft.fileUrl === draftId)) {
            return {
              ...draft,
              corrected: true,
              reviewedBy: currentUser?.id || currentUser?.uid || null,
              reviewedByRole: currentUser?.role || null,
              reviewedAt: new Date()
            }
          }
          return draft
        })

        return {
          ...oldData,
          drafts: updatedDrafts
        }
      })

      queryClient.invalidateQueries({ queryKey: ['coordinatorTopics'] })
    },
    onError: (error) => {
      console.error('Error actualizando estado del borrador:', error)
      throw error
    }
  })

  const updateAdvisorMutation = useMutation({
    mutationFn: async (advisorData) => {
      return advisorData
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topic', topicId] })
      queryClient.invalidateQueries({ queryKey: ['coordinatorTopics'] })
    }
  })

  const updateDraftStatus = async (draftId) => {
    return await updateDraftStatusMutation.mutateAsync(draftId)
  }

  return {
    topic,
    drafts,
    loading,
    error,
    fetchTopic,
    updateDraftStatus,
    isUpdatingDraft: updateDraftStatusMutation.isPending,
    updateAdvisorMutation
  }
}