import { ref, computed } from 'vue';
import { useQuery } from '@tanstack/vue-query';
import { getDocentesWithStats } from '@/services/docenteStatsService';

export const useDocenteStats = () => {
  const searchTerm = ref('');
  const currentPage = ref(1);
  const rowsPerPage = ref(10);

  const {
    data: docentes,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['docenteStats'],
    queryFn: getDocentesWithStats,
    staleTime: 5 * 60 * 1000,
  });

  const filteredDocentes = computed(() => {
    if (!docentes.value) return [];
    if (!searchTerm.value.trim()) return docentes.value;

    const search = searchTerm.value.toLowerCase();
    return docentes.value.filter((docente) => {
      const fullName = docente.fullName?.toLowerCase() || '';
      const especialidad = docente.especialidad?.toLowerCase() || '';
      const email = docente.email?.toLowerCase() || '';

      return (
        fullName.includes(search) ||
        especialidad.includes(search) ||
        email.includes(search)
      );
    });
  });

  const totalRecords = computed(() => filteredDocentes.value.length);

  const paginatedDocentes = computed(() => {
    const start = (currentPage.value - 1) * rowsPerPage.value;
    const end = start + rowsPerPage.value;
    return filteredDocentes.value.slice(start, end);
  });

  const onPageChange = (event) => {
    currentPage.value = event.page + 1;
    rowsPerPage.value = event.rows;
  };

  const onSearch = (value) => {
    searchTerm.value = value;
    currentPage.value = 1;
  };

  return {
    docentes: paginatedDocentes,
    allDocentes: filteredDocentes,
    isLoading,
    isError,
    error,
    searchTerm,
    onSearch,
    currentPage,
    rowsPerPage,
    totalRecords,
    onPageChange,
    refetch,
  };
};
