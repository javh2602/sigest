import { ref, computed } from 'vue';
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';
import {
  getPublicDefenseByStudentId,
  createPublicDefense,
  updatePublicDefense,
} from '@/services/publicDefenseService';

export const useStudentPublicDefense = (studentId) => {
  const queryClient = useQueryClient();

  const {
    data: publicDefense,
    isLoading: loadingPublicDefense,
    refetch: refetchPublicDefense,
  } = useQuery({
    queryKey: ['studentPublicDefense', studentId],
    queryFn: async () => {
      if (!studentId) return null;
      const idValue = studentId.value || studentId;
      return await getPublicDefenseByStudentId(idValue);
    },
    enabled: computed(() => !!studentId),
    staleTime: 2 * 60 * 1000,
  });

  const loading = computed(() => loadingPublicDefense.value);

  const createDefenseMutation = useMutation({
    mutationFn: createPublicDefense,
    onSuccess: () => {
      queryClient.invalidateQueries(['studentPublicDefense', studentId]);
    },
  });

  const updateDefenseMutation = useMutation({
    mutationFn: ({ id, data }) => updatePublicDefense(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['studentPublicDefense', studentId]);
    },
  });

  const createDefense = async (defenseData) => {
    return createDefenseMutation.mutateAsync(defenseData);
  };

  const updateDefense = async (id, data) => {
    return updateDefenseMutation.mutateAsync({ id, data });
  };

  return {
    publicDefense,
    loading,
    isLoadingPublicDefense: loadingPublicDefense,
    createDefense,
    updateDefense,
    isUploading: createDefenseMutation.isPending,
    refetchPublicDefense,
  };
};
