import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  doc,
  getDoc
} from 'firebase/firestore'
import { db } from '@/firebase/config'

const COLLECTION_NAME = 'publicDefenses'

const fetchDocenteDefensaPublicaTribunals = async (docenteId, statusFilter = 'pending') => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', 'desc')
    )

    const snapshot = await getDocs(q)
    const allTribunals = []

    for (const docSnap of snapshot.docs) {
      const data = docSnap.data()

      const isTribunal1 = data.tribunal1Id === docenteId
      const isTribunal2 = data.tribunal2Id === docenteId
      if (!isTribunal1 && !isTribunal2) continue

      if (!data.apDocFinalTutorUrl) continue

      let myApprovalStatus
      let tribunalRole

      if (isTribunal1) {
        myApprovalStatus = data.defensaTribunal1Approved || 'pending'
        tribunalRole = 'tribunal1'
      } else {
        myApprovalStatus = data.defensaTribunal2Approved || 'pending'
        tribunalRole = 'tribunal2'
      }

      if (statusFilter === 'pending' && myApprovalStatus !== 'pending') continue
      if (statusFilter === 'approved' && myApprovalStatus !== 'approved') continue

      let studentName = data.fullName || 'Sin estudiante'
      if (!studentName || studentName === 'Sin estudiante') {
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
      }

      allTribunals.push({
        id: docSnap.id,
        publicDefenseId: docSnap.id,
        fullName: studentName,
        topicTitle: data.topicTitle || 'Sin título',
        career: data.career || 'Sin carrera',
        modalidad: data.modalidad || 'Sin modalidad',
        tribunal1: data.tribunal1 || 'Sin asignar',
        tribunal2: data.tribunal2 || 'Sin asignar',
        myApprovalStatus,
        tribunalRole,
        defensaGeneralStatus: data.defensaGeneralStatus || 'pending',
        createdAt: data.createdAt?.toDate?.() || null,
      })
    }

    return allTribunals
  } catch (error) {
    console.error('Error fetching docente defensa publica tribunals:', error)
    throw error
  }
}

export const useDocenteDefensaPublicaTribunals = (docenteId) => {
  const activeTab = ref('pendientes')

  const setActiveTab = (tab) => {
    activeTab.value = tab
  }

  const statusFilter = computed(() =>
    activeTab.value === 'pendientes' ? 'pending' : 'approved'
  )

  const { data, isLoading } = useQuery({
    queryKey: ['docenteDefensaPublicaTribunals', docenteId, statusFilter],
    queryFn: () => fetchDocenteDefensaPublicaTribunals(docenteId.value || docenteId, statusFilter.value),
    staleTime: 2 * 60 * 1000
  })

  const tribunals = computed(() => data.value || [])
  const loading = computed(() => isLoading.value)

  return {
    tribunals,
    loading,
    activeTab,
    setActiveTab
  }
}
