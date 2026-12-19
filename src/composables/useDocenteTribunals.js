import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  doc,
  getDoc,
  or
} from 'firebase/firestore'
import { db } from '@/firebase/config'

const COLLECTION_NAME = 'profileTribunals'

const fetchDocenteTribunals = async (docenteId, statusFilter = 'pending') => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc')
    )

    const snapshot = await getDocs(q)
    const allTribunals = []

    for (const docSnap of snapshot.docs) {
      const data = docSnap.data()

      const isTribunal1 = data.tribunal1Id === docenteId
      const isTribunal2 = data.tribunal2Id === docenteId

      if (!isTribunal1 && !isTribunal2) continue

      let myApprovalStatus
      let tribunalRole

      if (isTribunal1) {
        myApprovalStatus = data.tribunal1Approved || 'pending'
        tribunalRole = 'tribunal1'
      } else {
        myApprovalStatus = data.tribunal2Approved || 'pending'
        tribunalRole = 'tribunal2'
      }

      if (statusFilter === 'pending' && myApprovalStatus !== 'pending') continue
      if (statusFilter === 'approved' && myApprovalStatus !== 'approved') continue

      let studentName = 'Sin estudiante'
      if (data.studentId) {
        try {
          const studentRef = doc(db, 'users', data.studentId)
          const studentSnap = await getDoc(studentRef)
          if (studentSnap.exists()) {
            const studentData = studentSnap.data()
            studentName = studentData.fullName || studentData.name || 'Sin nombre'
          }
        } catch (e) {
          console.error('Error obteniendo estudiante:', e)
        }
      }

      allTribunals.push({
        id: docSnap.id,
        profileId: data.profileId,
        profileTribunalId: docSnap.id,
        fullName: studentName,
        topicTitle: data.topicTitle || 'Sin título',
        career: data.career || 'Sin carrera',
        modalidad: data.modalidad || 'Sin modalidad',
        tribunal1: data.tribunal1 || 'Sin asignar',
        tribunal2: data.tribunal2 || 'Sin asignar',
        myApprovalStatus,
        tribunalRole,
        generalStatus: data.generalStatus || 'pending',
        createdAt: data.createdAt?.toDate?.() || null,
        tribunalsAssignedAt: data.tribunalsAssignedAt?.toDate?.() || null,
      })
    }

    return allTribunals
  } catch (error) {
    console.error('Error fetching docente tribunals:', error)
    throw error
  }
}

export const useDocenteTribunals = (docenteId) => {
  const activeTab = ref('pendientes')

  const {
    data: tribunalesPendientes,
    isLoading: loadingPendientes,
    refetch: refetchPendientes
  } = useQuery({
    queryKey: ['docenteTribunals', 'pending', docenteId],
    queryFn: () => fetchDocenteTribunals(docenteId.value, 'pending'),
    enabled: computed(() => !!docenteId.value),
    staleTime: 2 * 60 * 1000
  })

  const {
    data: tribunalesAprobados,
    isLoading: loadingAprobados,
    refetch: refetchAprobados
  } = useQuery({
    queryKey: ['docenteTribunals', 'approved', docenteId],
    queryFn: () => fetchDocenteTribunals(docenteId.value, 'approved'),
    enabled: computed(() => !!docenteId.value),
    staleTime: 2 * 60 * 1000
  })

  const tribunals = computed(() => {
    if (activeTab.value === 'pendientes') {
      return tribunalesPendientes.value || []
    } else {
      return tribunalesAprobados.value || []
    }
  })

  const loading = computed(() => {
    if (activeTab.value === 'pendientes') {
      return loadingPendientes.value
    } else {
      return loadingAprobados.value
    }
  })

  const setActiveTab = (tab) => {
    activeTab.value = tab
  }

  const refetchAll = () => {
    refetchPendientes()
    refetchAprobados()
  }

  return {
    tribunals,
    tribunalesPendientes,
    tribunalesAprobados,
    loading,
    activeTab,
    setActiveTab,
    refetchAll
  }
}
