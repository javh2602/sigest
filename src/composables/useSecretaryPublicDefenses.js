import { ref, computed, watch, unref } from 'vue';
import { useQuery } from '@tanstack/vue-query';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
} from 'firebase/firestore';
import { db } from '@/firebase/config';

const normalizeView = (view) =>
  view === 'tribunal' ? 'tribunal' : 'tutor';

const hasTutorEvidence = (data) =>
  !!data.tutorId || (!!data.tutor && data.tutor !== 'Sin tutor');

const hasTribunalEvidence = (data) =>
  !!data.tribunal1Id ||
  !!data.tribunal2Id ||
  !!data.tribunal1 ||
  !!data.tribunal2;

const calculateVisiblePages = (current, total) => {
  const maxVisible = 5;
  let start = Math.max(1, current - Math.floor(maxVisible / 2));
  let end = Math.min(total, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  const pages = [];
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return pages;
};

export const useSecretaryPublicDefenses = (viewFilterRef = ref('tutor')) => {
  const defensesRef = collection(db, 'publicDefenses');
  const activeTab = ref('pendientes');
  const currentPage = ref(1);
  const pageSize = ref(10);
  const searchTerm = ref('');

  const fetchSecretaryDefenses = async (page, size, tabFilter = 'pendientes') => {
    try {
      const constraints = [orderBy('createdAt', 'desc')];

      if (tabFilter === 'pendientes') {
        constraints.unshift(where('status', '==', 'pending'));
      } else if (tabFilter === 'aprobados') {
        constraints.unshift(where('status', '==', 'defended'));
      }

      const q = query(defensesRef, ...constraints);
      const querySnapshot = await getDocs(q);

      const normalizedView = normalizeView(unref(viewFilterRef));
      const docsByView = querySnapshot.docs.filter((docSnap) => {
        const data = docSnap.data();
        return normalizedView === 'tribunal'
          ? hasTribunalEvidence(data)
          : hasTutorEvidence(data);
      });

      const totalCount = docsByView.length;
      const totalPages = Math.max(1, Math.ceil(totalCount / size));
      const safePage = Math.min(Math.max(page, 1), totalPages);
      const startIndex = (safePage - 1) * size;
      const paginatedDocs = docsByView
        .slice(startIndex, startIndex + size)
        .map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

      return {
        defenses: paginatedDocs,
        pagination: {
          currentPage: safePage,
          totalPages,
          totalItems: totalCount,
          itemsPerPage: size,
          hasNextPage: safePage < totalPages,
          hasPreviousPage: safePage > 1,
        },
        lastVisible: null,
      };
    } catch (error) {
      console.error('Error fetching secretary public defenses:', error);
      throw error;
    }
  };

  const {
    data: defensesData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: [
      'secretaryPublicDefenses',
      activeTab,
      currentPage,
      pageSize,
      computed(() => normalizeView(unref(viewFilterRef))),
    ],
    queryFn: () =>
      fetchSecretaryDefenses(
        currentPage.value,
        pageSize.value,
        activeTab.value
      ),
    staleTime: 2 * 60 * 1000,
    keepPreviousData: true,
  });

  const defenses = computed(() => defensesData.value?.defenses || []);

  const pagination = computed(
    () =>
      defensesData.value?.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: pageSize.value,
        hasNextPage: false,
        hasPreviousPage: false,
      }
  );

  const filteredDefenses = computed(() => {
    if (!searchTerm.value) return defenses.value;

    const term = searchTerm.value.toLowerCase();
    return defenses.value.filter(
      (defense) =>
        defense.fullName?.toLowerCase().includes(term) ||
        defense.topicTitle?.toLowerCase().includes(term) ||
        defense.career?.toLowerCase().includes(term)
    );
  });

  const visiblePages = computed(() => {
    return calculateVisiblePages(
      pagination.value.currentPage,
      pagination.value.totalPages
    );
  });

  const goToPage = async (page) => {
    if (page < 1 || page > pagination.value.totalPages) return;

    currentPage.value = page;
  };

  const nextPage = () => {
    if (pagination.value.hasNextPage) {
      goToPage(currentPage.value + 1);
    }
  };

  const previousPage = () => {
    if (pagination.value.hasPreviousPage) {
      goToPage(currentPage.value - 1);
    }
  };

  watch(activeTab, () => {
    currentPage.value = 1;
  });

  watch(
    () => normalizeView(unref(viewFilterRef)),
    () => {
      currentPage.value = 1;
      searchTerm.value = '';
      refetch();
    }
  );

  watch(pagination, (value) => {
    if (currentPage.value > value.totalPages) {
      currentPage.value = Math.max(1, value.totalPages);
    }
  });

  const setActiveTab = (tab) => {
    activeTab.value = tab;
  };

  const setSearchQuery = (query) => {
    searchTerm.value = query;
  };

  return {
    defenses,
    filteredDefenses,
    pagination,
    visiblePages,
    loading: isLoading,
    activeTab,
    currentPage,
    pageSize,
    searchQuery: searchTerm,
    goToPage,
    nextPage,
    previousPage,
    setActiveTab,
    setSearchQuery,
    refetch,
  };
};
