import { ref, computed, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { collection, query, where, orderBy, getDocs, doc, getDoc } from 'firebase/firestore'
import { db } from '@/firebase/config'

const mapTabToStatus = (tab) => (tab === 'aprobados' ? 'approved' : 'pending')

const DAY_MS = 24 * 60 * 60 * 1000

const addDays = (date, days) => new Date(date.getTime() + days * DAY_MS)

const addMonths = (date, months) => {
  const next = new Date(date)
  next.setMonth(next.getMonth() + months)
  return next
}

const toDate = (value) => {
  if (!value) return null
  if (value instanceof Date) return value
  if (typeof value?.toDate === 'function') return value.toDate()
  if (typeof value?.seconds === 'number') return new Date(value.seconds * 1000)
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const formatDate = (date) => {
  if (!date) return 'Sin fecha'
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

const getDueDate = (stage, reviewerType, baseDate) => {
  if (!baseDate) return null

  if (stage === 'perfil') return addDays(baseDate, 14)
  if (stage === 'borrador') {
    return reviewerType === 'tutor' ? addMonths(baseDate, 6) : addMonths(baseDate, 1)
  }

  return addDays(baseDate, 14)
}

const isVisibleStatus = (status) => {
  if (!status) return true
  return status !== 'inactive' && status !== 'deleted' && status !== 'archived'
}

const getBaseDateByStageAndRole = (row, stage) => {
  const candidates = [
    row.stageStartedAt,
    row.stageUnlockedAt,
    row.approvalStartedAt,
  ]

  if (stage === 'perfil') {
    if (row.reviewerType === 'tutor') {
      candidates.push(row.perfilTutorStartedAt, row.tutorAssignedAt, row.tutorStartedAt)
    } else {
      candidates.push(
        row.perfilTribunalStartedAt,
        row.tribunalAssignedAt,
        row.tribunal1AssignedAt,
        row.tribunal2AssignedAt
      )
    }
  } else if (stage === 'borrador') {
    if (row.reviewerType === 'tutor') {
      candidates.push(row.borradorTutorStartedAt, row.tutorAssignedAt, row.tutorStartedAt)
    } else {
      candidates.push(
        row.borradorTribunalStartedAt,
        row.tribunalAssignedAt,
        row.tribunal1AssignedAt,
        row.tribunal2AssignedAt
      )
    }
  } else {
    if (row.reviewerType === 'tutor') {
      candidates.push(row.defensaTutorStartedAt, row.tutorAssignedAt, row.tutorStartedAt)
    } else {
      candidates.push(
        row.defensaTribunalStartedAt,
        row.tribunalAssignedAt,
        row.tribunal1AssignedAt,
        row.tribunal2AssignedAt
      )
    }
  }

  candidates.push(row.createdAt)

  for (const candidate of candidates) {
    const parsed = toDate(candidate)
    if (parsed) return parsed
  }

  return null
}

const resolveDueDate = (row, stage) => {
  if (row.fechaVencimiento) return toDate(row.fechaVencimiento)
  if (row.expirationDate) return toDate(row.expirationDate)
  return getDueDate(stage, row.reviewerType, getBaseDateByStageAndRole(row, stage))
}

const enrichDeadlines = (rows, stage) => {
  return rows.map((row) => {
    const assignmentDate = getBaseDateByStageAndRole(row, stage)
    const dueDate = resolveDueDate(row, stage)

    return {
      ...row,
      assignmentDate,
      assignmentDateText: formatDate(assignmentDate),
      dueDate,
      dueDateText: formatDate(dueDate),
      dueDateTs: dueDate ? dueDate.getTime() : Number.MAX_SAFE_INTEGER,
    }
  })
}

const fetchStudentNamesMap = async (studentIds = []) => {
  const uniqueIds = [...new Set(studentIds.filter(Boolean))]
  if (uniqueIds.length === 0) return {}

  const entries = await Promise.all(
    uniqueIds.map(async (studentId) => {
      try {
        const studentRef = doc(db, 'users', studentId)
        const studentSnap = await getDoc(studentRef)
        if (!studentSnap.exists()) return [studentId, null]
        const data = studentSnap.data()
        return [studentId, data.fullName || data.name || null]
      } catch {
        return [studentId, null]
      }
    })
  )

  return Object.fromEntries(entries)
}

const fetchProfileTribunalItems = async (docenteId, tab) => {
  const statusFilter = mapTabToStatus(tab)
  const q = query(
    collection(db, 'profileTribunals'),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)

  const candidates = snapshot.docs
    .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
    .filter((data) => isVisibleStatus(data.status))
    .filter((data) => {
      const isTribunal1 = data.tribunal1Id === docenteId
      const isTribunal2 = data.tribunal2Id === docenteId
      return isTribunal1 || isTribunal2
    })
    .filter((data) => {
      const isTribunal1 = data.tribunal1Id === docenteId
      const myApprovalStatus = isTribunal1
        ? (data.tribunal1Approved || 'pending')
        : (data.tribunal2Approved || 'pending')
      return myApprovalStatus === statusFilter
    })

  const missingNameStudentIds = candidates
    .filter((data) => !data.fullName)
    .map((data) => data.studentId)

  const studentNamesMap = await fetchStudentNamesMap(missingNameStudentIds)

  return candidates.map((data) => ({
    id: data.id,
    fullName: data.fullName || studentNamesMap[data.studentId] || 'Sin estudiante',
    topicTitle: data.topicTitle || 'Sin título',
    career: data.career || 'Sin carrera',
    modalidad: data.modalidad || 'Sin modalidad',
    reviewerType: 'tribunal',
    reviewerLabel: 'Tribunal',
    detailRoute: `/docente/tribunal/${data.id}`,
    createdAt: data.createdAt,
    fechaVencimiento: data.fechaVencimiento || null,
    expirationDate: data.expirationDate || null,
  }))
}

const fetchBorradorTribunalItems = async (docenteId, tab) => {
  const statusFilter = mapTabToStatus(tab)
  const q = query(
    collection(db, 'profileTribunals'),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)

  const candidates = snapshot.docs
    .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
    .filter((data) => isVisibleStatus(data.status))
    .filter((data) => !!data.cartaAprobacionBorradorUrl)
    .filter((data) => {
      const isTribunal1 = data.tribunal1Id === docenteId
      const isTribunal2 = data.tribunal2Id === docenteId
      return isTribunal1 || isTribunal2
    })
    .filter((data) => {
      const isTribunal1 = data.tribunal1Id === docenteId
      const myApprovalStatus = isTribunal1
        ? (data.borradorTribunal1Approved || 'pending')
        : (data.borradorTribunal2Approved || 'pending')
      return myApprovalStatus === statusFilter
    })

  const missingNameStudentIds = candidates
    .filter((data) => !data.fullName)
    .map((data) => data.studentId)

  const studentNamesMap = await fetchStudentNamesMap(missingNameStudentIds)

  return candidates.map((data) => ({
    id: data.id,
    fullName: data.fullName || studentNamesMap[data.studentId] || 'Sin estudiante',
    topicTitle: data.topicTitle || 'Sin título',
    career: data.career || 'Sin carrera',
    modalidad: data.modalidad || 'Sin modalidad',
    reviewerType: 'tribunal',
    reviewerLabel: 'Tribunal',
    detailRoute: `/docente/borrador-tribunal/${data.id}`,
    createdAt: data.createdAt,
    fechaVencimiento: data.fechaVencimiento || null,
    expirationDate: data.expirationDate || null,
  }))
}

const fetchDefensaTribunalItems = async (docenteId, tab) => {
  const statusFilter = mapTabToStatus(tab)
  const q = query(
    collection(db, 'publicDefenses'),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)

  const candidates = snapshot.docs
    .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
    .filter((data) => isVisibleStatus(data.status))
    .filter((data) => !!data.apDocFinalTutorUrl)
    .filter((data) => {
      const isTribunal1 = data.tribunal1Id === docenteId
      const isTribunal2 = data.tribunal2Id === docenteId
      return isTribunal1 || isTribunal2
    })
    .filter((data) => {
      const isTribunal1 = data.tribunal1Id === docenteId
      const myApprovalStatus = isTribunal1
        ? (data.defensaTribunal1Approved || 'pending')
        : (data.defensaTribunal2Approved || 'pending')
      return myApprovalStatus === statusFilter
    })

  const missingNameStudentIds = candidates
    .filter((data) => !data.fullName)
    .map((data) => data.studentId)

  const studentNamesMap = await fetchStudentNamesMap(missingNameStudentIds)

  return candidates.map((data) => ({
    id: data.id,
    fullName: data.fullName || studentNamesMap[data.studentId] || 'Sin estudiante',
    topicTitle: data.topicTitle || 'Sin título',
    career: data.career || 'Sin carrera',
    modalidad: data.modalidad || 'Sin modalidad',
    reviewerType: 'tribunal',
    reviewerLabel: 'Tribunal',
    detailRoute: `/docente/defensa-publica-tribunal/${data.id}`,
    createdAt: data.createdAt,
    fechaVencimiento: data.fechaVencimiento || null,
    expirationDate: data.expirationDate || null,
  }))
}

const fetchPerfilTutorItems = async (docenteId, tab) => {
  const statusFilter = mapTabToStatus(tab)
  const q = query(
    collection(db, 'profiles'),
    where('tutorId', '==', docenteId),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)

  return snapshot.docs
    .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
    .filter((item) => isVisibleStatus(item.status))
    .filter((item) => {
      const approval = item.tutorApproved || 'pending'
      return approval === statusFilter
    })
    .map((item) => ({
      id: item.id,
      fullName: item.fullName || item.studentName || 'Sin estudiante',
      topicTitle: item.topicTitle || 'Sin título',
      career: item.career || 'Sin carrera',
      modalidad: item.modalidad || 'Sin modalidad',
      reviewerType: 'tutor',
      reviewerLabel: 'Tutor',
      detailRoute: `/docente/profile/${item.id}`,
      createdAt: item.createdAt,
      fechaVencimiento: item.fechaVencimiento || null,
      expirationDate: item.expirationDate || null,
    }))
}

const fetchBorradorTutorItems = async (docenteId, tab) => {
  const statusFilter = mapTabToStatus(tab)
  const q = query(
    collection(db, 'draftProfiles'),
    where('tutorId', '==', docenteId),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)

  return snapshot.docs
    .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
    .filter((item) => isVisibleStatus(item.status))
    .filter((item) => {
      const approval = item.borradorTutorApproved || 'pending'
      return approval === statusFilter
    })
    .map((item) => ({
      id: item.id,
      fullName: item.fullName || item.studentName || 'Sin estudiante',
      topicTitle: item.topicTitle || item.profileName || 'Sin título',
      career: item.career || 'Sin carrera',
      modalidad: item.modalidad || 'Sin modalidad',
      reviewerType: 'tutor',
      reviewerLabel: 'Tutor',
      detailRoute: `/tutor/borrador/${item.id}`,
      createdAt: item.createdAt,
      fechaVencimiento: item.fechaVencimiento || null,
      expirationDate: item.expirationDate || null,
    }))
}

const fetchDefensaTutorItems = async (docenteId, tab) => {
  const statusFilter = mapTabToStatus(tab)
  const q = query(
    collection(db, 'publicDefenseProfiles'),
    where('tutorId', '==', docenteId),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)

  return snapshot.docs
    .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
    .filter((item) => isVisibleStatus(item.status))
    .filter((item) => {
      const approval = item.defensaTutorApproved || 'pending'
      return approval === statusFilter
    })
    .map((item) => ({
      id: item.id,
      fullName: item.fullName || item.studentName || 'Sin estudiante',
      topicTitle: item.topicTitle || item.profileName || 'Sin título',
      career: item.career || 'Sin carrera',
      modalidad: item.modalidad || 'Sin modalidad',
      reviewerType: 'tutor',
      reviewerLabel: 'Tutor',
      detailRoute: `/tutor/defensa-publica/${item.id}`,
      createdAt: item.createdAt,
      fechaVencimiento: item.fechaVencimiento || null,
      expirationDate: item.expirationDate || null,
    }))
}

const loadStageData = async (stage, docenteId, tab) => {
  if (!docenteId) return []

  if (stage === 'perfil') {
    const [tutorItems, tribunalItems] = await Promise.all([
      fetchPerfilTutorItems(docenteId, tab),
      fetchProfileTribunalItems(docenteId, tab),
    ])
    return enrichDeadlines([...tutorItems, ...tribunalItems], stage)
  }

  if (stage === 'borrador') {
    const [tutorItems, tribunalItems] = await Promise.all([
      fetchBorradorTutorItems(docenteId, tab),
      fetchBorradorTribunalItems(docenteId, tab),
    ])
    return enrichDeadlines([...tutorItems, ...tribunalItems], stage)
  }

  const [tutorItems, tribunalItems] = await Promise.all([
    fetchDefensaTutorItems(docenteId, tab),
    fetchDefensaTribunalItems(docenteId, tab),
  ])
  return enrichDeadlines([...tutorItems, ...tribunalItems], stage)
}

export const useDocenteUnifiedAssignments = (stageRef) => {
  const searchQuery = ref('')
  const activeTab = ref('pendientes')
  const roleFilter = ref('todos')
  const docenteId = ref(sessionStorage.getItem('userId') || '')

  watch(
    () => stageRef.value,
    () => {
      activeTab.value = 'pendientes'
      roleFilter.value = 'todos'
      searchQuery.value = ''
    }
  )

  const {
    data,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: computed(() => ['docenteUnifiedAssignments', stageRef.value, activeTab.value, docenteId.value]),
    queryFn: () => loadStageData(stageRef.value, docenteId.value, activeTab.value),
    staleTime: 2 * 60 * 1000,
    enabled: computed(() => !!docenteId.value),
  })

  const rows = computed(() => data.value || [])

  const filteredByRole = computed(() => {
    if (roleFilter.value === 'todos') return rows.value
    return rows.value.filter((r) => r.reviewerType === roleFilter.value)
  })

  const filteredRows = computed(() => {
    const sortedRows = [...filteredByRole.value].sort((a, b) => a.dueDateTs - b.dueDateTs)

    if (!searchQuery.value) return sortedRows
    const q = searchQuery.value.toLowerCase()
    return sortedRows.filter((item) =>
      item.fullName?.toLowerCase().includes(q) ||
      item.topicTitle?.toLowerCase().includes(q) ||
      item.career?.toLowerCase().includes(q) ||
      item.modalidad?.toLowerCase().includes(q)
    )
  })

  const setActiveTab = async (tab) => {
    activeTab.value = tab
    await refetch()
  }

  const setRoleFilter = (value) => {
    roleFilter.value = value
  }

  const setSearchQuery = (value) => {
    searchQuery.value = value
  }

  return {
    loading: computed(() => isLoading.value),
    error,
    rows,
    filteredRows,
    activeTab,
    roleFilter,
    searchQuery,
    setActiveTab,
    setRoleFilter,
    setSearchQuery,
    refetch,
  }
}
