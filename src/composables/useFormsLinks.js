import { computed, unref } from 'vue';
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import {
  createFormLink,
  deleteFormLink,
  fetchFormLinks,
  seedDefaultFormLinks,
  updateFormLink,
} from '@/services/formLinkService';

const FORM_LINKS_QUERY_KEY = ['form-links'];

export const useFormsLinks = (audiences = [], options = {}) => {
  return useQuery({
    queryKey: [...FORM_LINKS_QUERY_KEY, { audiences }],
    queryFn: async () => {
      const allItems = await fetchFormLinks();
      const targetAudiences = unref(audiences);

      if (!targetAudiences || targetAudiences.length === 0) {
        return allItems;
      }

      return allItems.filter((item) => {
        const itemAudiences = item.audiences || [];
        return targetAudiences.some((audience) =>
          itemAudiences.includes(audience)
        );
      });
    },
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
    ...options,
  });
};

export const useCreateFormLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createFormLink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FORM_LINKS_QUERY_KEY });
    },
  });
};

export const useUpdateFormLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateFormLink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FORM_LINKS_QUERY_KEY });
    },
  });
};

export const useDeleteFormLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteFormLink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FORM_LINKS_QUERY_KEY });
    },
  });
};

export const useSeedDefaultFormLinks = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: seedDefaultFormLinks,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FORM_LINKS_QUERY_KEY });
    },
  });
};

export const useFormAudiences = () => {
  return computed(() => [
    { label: 'Docente (Tutor/Tribunal)', value: 'Docente' },
    { label: 'DAAP', value: 'DAAP' },
    { label: 'Secretaria', value: 'Secretaria' },
    { label: 'Coordinadora', value: 'Coordinadora' },
    { label: 'Directora', value: 'Directora' },
  ]);
};
