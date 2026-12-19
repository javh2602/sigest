import { ref, computed } from 'vue';
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';
import {
  getPrivateDefenseByStudentId,
  createPrivateDefense,
  updatePrivateDefense,
} from '@/services/privateDefenseService';
import {
  createPrivateDefenseDraft,
  getPrivateDefenseDraftsByPrivateDefenseId,
  markDraftAsCorrected,
} from '@/services/privateDefenseDraftService';

export const useStudentPrivateDefense = (studentId) => {
  const queryClient = useQueryClient();

  const {
    data: privateDefense,
    isLoading: loadingPrivateDefense,
    refetch: refetchPrivateDefense,
  } = useQuery({
    queryKey: ['studentPrivateDefense', studentId],
    queryFn: async () => {
      if (!studentId) return null;
      const idValue = studentId.value || studentId;
      return await getPrivateDefenseByStudentId(idValue);
    },
    enabled: computed(() => !!studentId),
    staleTime: 2 * 60 * 1000,
  });

  const {
    data: drafts,
    isLoading: loadingDrafts,
    refetch: refetchDrafts,
  } = useQuery({
    queryKey: ['privateDefenseDrafts', computed(() => privateDefense.value?.id)],
    queryFn: () => getPrivateDefenseDraftsByPrivateDefenseId(privateDefense.value.id),
    enabled: computed(() => !!privateDefense.value?.id),
    staleTime: 2 * 60 * 1000,
  });

  const loading = computed(() => loadingPrivateDefense.value || loadingDrafts.value);

  const createDefenseMutation = useMutation({
    mutationFn: createPrivateDefense,
    onSuccess: () => {
      queryClient.invalidateQueries(['studentPrivateDefense', studentId]);
    },
  });

  const updateDefenseMutation = useMutation({
    mutationFn: ({ id, data }) => updatePrivateDefense(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['studentPrivateDefense', studentId]);
    },
  });

  const createDraftMutation = useMutation({
    mutationFn: createPrivateDefenseDraft,
    onSuccess: () => {
      queryClient.invalidateQueries(['privateDefenseDrafts']);
    },
  });

  const markAsReviewedMutation = useMutation({
    mutationFn: markDraftAsCorrected,
    onSuccess: () => {
      queryClient.invalidateQueries(['privateDefenseDrafts']);
    },
  });

  const uploadDraft = async (draftData) => {
    return createDraftMutation.mutateAsync(draftData);
  };

  const markDraftAsReviewed = async (draftId) => {
    return markAsReviewedMutation.mutateAsync(draftId);
  };

  const createDefense = async (defenseData) => {
    return createDefenseMutation.mutateAsync(defenseData);
  };

  const updateDefense = async (id, data) => {
    return updateDefenseMutation.mutateAsync({ id, data });
  };

  return {
    privateDefense,
    drafts,
    loading,
    isLoadingPrivateDefense: loadingPrivateDefense,
    isLoadingDrafts: loadingDrafts,
    uploadDraft,
    markDraftAsReviewed,
    createDefense,
    updateDefense,
    isUploading: createDraftMutation.isPending,
    refetchPrivateDefense,
    refetchDrafts,
  };
};
