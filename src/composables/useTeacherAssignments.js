import { ref } from 'vue'
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import { db } from '@/firebase/config'
import { calculateDaysRemaining, getUrgencyLevel } from '@/utils/dateUtils'

const toDate = (value) => {
  if (!value) return null
  if (value instanceof Date) return value
  if (typeof value?.toDate === 'function') return value.toDate()
  if (typeof value?.seconds === 'number') return new Date(value.seconds * 1000)

  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const addDays = (date, days) => {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

const addMonths = (date, months) => {
  const next = new Date(date)
  next.setMonth(next.getMonth() + months)
  return next
}

const getDueDateByStageRole = (createdAt, stage, reviewerType) => {
  const baseDate = toDate(createdAt)
  if (!baseDate) return null

  if (stage === 'perfil') {
    return addDays(baseDate, 14)
  }

  if (stage === 'borrador') {
    return reviewerType === 'tutor' ? addMonths(baseDate, 6) : addMonths(baseDate, 1)
  }

  return addDays(baseDate, 14)
}

const enrichWithUrgency = (item) => {
  const daysRemaining = calculateDaysRemaining(item.dueDate)
  const urgency = getUrgencyLevel(daysRemaining)
  return {
    ...item,
    daysRemaining,
    urgency,
  }
}

const sortByDueDateAsc = (list) => {
  return [...list].sort((a, b) => {
    const aTime = toDate(a.dueDate)?.getTime() || Number.MAX_SAFE_INTEGER
    const bTime = toDate(b.dueDate)?.getTime() || Number.MAX_SAFE_INTEGER
    return aTime - bTime
  })
}

const isVisibleStatus = (status) => {
  if (!status) return true
  return status !== 'inactive' && status !== 'deleted' && status !== 'archived'
}

const getBaseDateByStageAndRole = (item, stage, reviewerType) => {
  const candidates = [
    item.stageStartedAt,
    item.stageUnlockedAt,
    item.approvalStartedAt,
  ]

  if (stage === 'perfil') {
    if (reviewerType === 'tutor') {
      candidates.push(item.perfilTutorStartedAt, item.tutorAssignedAt, item.tutorStartedAt)
    } else {
      candidates.push(
        item.perfilTribunalStartedAt,
        item.tribunalAssignedAt,
        item.tribunal1AssignedAt,
        item.tribunal2AssignedAt
      )
    }
  } else if (stage === 'borrador') {
    if (reviewerType === 'tutor') {
      candidates.push(item.borradorTutorStartedAt, item.tutorAssignedAt, item.tutorStartedAt)
    } else {
      candidates.push(
        item.borradorTribunalStartedAt,
        item.tribunalAssignedAt,
        item.tribunal1AssignedAt,
        item.tribunal2AssignedAt
      )
    }
  } else {
    if (reviewerType === 'tutor') {
      candidates.push(item.defensaTutorStartedAt, item.tutorAssignedAt, item.tutorStartedAt)
    } else {
      candidates.push(
        item.defensaTribunalStartedAt,
        item.tribunalAssignedAt,
        item.tribunal1AssignedAt,
        item.tribunal2AssignedAt
      )
    }
  }

  candidates.push(item.createdAt)

  for (const candidate of candidates) {
    const parsed = toDate(candidate)
    if (parsed) return parsed
  }

  return null
}

const getResolvedDueDate = (item, stage, reviewerType) => {
  const baseDate = getBaseDateByStageAndRole(item, stage, reviewerType)
  return item.fechaVencimiento || item.expirationDate || getDueDateByStageRole(baseDate, stage, reviewerType)
}

export const useTeacherAssignments = () => {
  const loading = ref(false)

  const assignedTopics = ref([])

  const profileTutorAssignments = ref([])
  const profileTribunalAssignments = ref([])

  const borradorTutorAssignments = ref([])
  const borradorTribunalAssignments = ref([])

  const defensaTutorAssignments = ref([])
  const defensaTribunalAssignments = ref([])

  const fetchAssignedTopics = async (teacherId) => {
    const q = query(
      collection(db, 'topics'),
      where('asesorId', '==', teacherId)
    )

    const snapshot = await getDocs(q)
    const topics = snapshot.docs
      .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
      .filter((item) => item.directoraApproved !== 'rejected')
      .filter((item) => !item.asesorApproved || item.asesorApproved === 'pending')
      .map((item) => ({
        ...item,
        dueDate: item.fechaVencimiento || null,
      }))
      .map(enrichWithUrgency)

    return sortByDueDateAsc(topics)
  }

  const fetchProfileTutorAssignments = async (teacherId) => {
    const q = query(
      collection(db, 'profiles'),
      where('tutorId', '==', teacherId),
      orderBy('createdAt', 'desc')
    )

    const snapshot = await getDocs(q)
    const rows = snapshot.docs
      .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
      .filter((item) => isVisibleStatus(item.status))
      .filter((item) => !item.tutorApproved || item.tutorApproved === 'pending')

      .map((item) => ({
        id: item.id,
        topicTitle: item.topicTitle || 'Sin título',
        studentName: item.fullName || item.studentName || 'Sin estudiante',
        dueDate: getResolvedDueDate(item, 'perfil', 'tutor'),
        detailRoute: `/docente/profile/${item.id}`,
      }))
      .map(enrichWithUrgency)

    return sortByDueDateAsc(rows)
  }

  const fetchProfileTribunalAssignments = async (teacherId) => {
    const q = query(
      collection(db, 'profileTribunals'),
      orderBy('createdAt', 'desc')
    )

    const snapshot = await getDocs(q)
    const rows = snapshot.docs
      .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
      .filter((item) => isVisibleStatus(item.status))
      .filter((item) => {
        const pendingAsTribunal1 = item.tribunal1Id === teacherId && (!item.tribunal1Approved || item.tribunal1Approved === 'pending')
        const pendingAsTribunal2 = item.tribunal2Id === teacherId && (!item.tribunal2Approved || item.tribunal2Approved === 'pending')
        return pendingAsTribunal1 || pendingAsTribunal2
      })
      .map((item) => ({
        id: item.id,
        topicTitle: item.topicTitle || 'Sin título',
        studentName: item.fullName || 'Sin estudiante',
        dueDate: getResolvedDueDate(item, 'perfil', 'tribunal'),
        detailRoute: `/docente/tribunal/${item.id}`,
      }))
      .map(enrichWithUrgency)

    return sortByDueDateAsc(rows)
  }

  const fetchBorradorTutorAssignments = async (teacherId) => {
    const q = query(
      collection(db, 'draftProfiles'),
      where('tutorId', '==', teacherId),
      orderBy('createdAt', 'desc')
    )

    const snapshot = await getDocs(q)
    const rows = snapshot.docs
      .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
      .filter((item) => isVisibleStatus(item.status))
      .filter((item) => !item.borradorTutorApproved || item.borradorTutorApproved === 'pending')
      .map((item) => ({
        id: item.id,
        topicTitle: item.topicTitle || 'Sin título',
        studentName: item.fullName || item.studentName || 'Sin estudiante',
        dueDate: getResolvedDueDate(item, 'borrador', 'tutor'),
        detailRoute: `/tutor/borrador/${item.id}`,
      }))
      .map(enrichWithUrgency)

    return sortByDueDateAsc(rows)
  }

  const fetchBorradorTribunalAssignments = async (teacherId) => {
    const q = query(
      collection(db, 'profileTribunals'),
      orderBy('createdAt', 'desc')
    )

    const snapshot = await getDocs(q)
    const rows = snapshot.docs
      .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
      .filter((item) => isVisibleStatus(item.status))
      .filter((item) => !!item.cartaAprobacionBorradorUrl)
      .filter((item) => {
        const pendingAsTribunal1 = item.tribunal1Id === teacherId && (!item.borradorTribunal1Approved || item.borradorTribunal1Approved === 'pending')
        const pendingAsTribunal2 = item.tribunal2Id === teacherId && (!item.borradorTribunal2Approved || item.borradorTribunal2Approved === 'pending')
        return pendingAsTribunal1 || pendingAsTribunal2
      })
      .map((item) => ({
        id: item.id,
        topicTitle: item.topicTitle || 'Sin título',
        studentName: item.fullName || 'Sin estudiante',
        dueDate: getResolvedDueDate(item, 'borrador', 'tribunal'),
        detailRoute: `/docente/borrador-tribunal/${item.id}`,
      }))
      .map(enrichWithUrgency)

    return sortByDueDateAsc(rows)
  }

  const fetchDefensaTutorAssignments = async (teacherId) => {
    const q = query(
      collection(db, 'publicDefenseProfiles'),
      where('tutorId', '==', teacherId),
      orderBy('createdAt', 'desc')
    )

    const snapshot = await getDocs(q)
    const rows = snapshot.docs
      .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
      .filter((item) => isVisibleStatus(item.status))
      .filter((item) => !item.defensaTutorApproved || item.defensaTutorApproved === 'pending')
      .map((item) => ({
        id: item.id,
        topicTitle: item.topicTitle || 'Sin título',
        studentName: item.fullName || item.studentName || 'Sin estudiante',
        dueDate: getResolvedDueDate(item, 'defensa_publica', 'tutor'),
        detailRoute: `/tutor/defensa-publica/${item.id}`,
      }))
      .map(enrichWithUrgency)

    return sortByDueDateAsc(rows)
  }

  const fetchDefensaTribunalAssignments = async (teacherId) => {
    const q = query(
      collection(db, 'publicDefenses'),
      orderBy('createdAt', 'desc')
    )

    const snapshot = await getDocs(q)
    const rows = snapshot.docs
      .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
      .filter((item) => isVisibleStatus(item.status))
      .filter((item) => !!item.apDocFinalTutorUrl)
      .filter((item) => {
        const pendingAsTribunal1 = item.tribunal1Id === teacherId && (!item.defensaTribunal1Approved || item.defensaTribunal1Approved === 'pending')
        const pendingAsTribunal2 = item.tribunal2Id === teacherId && (!item.defensaTribunal2Approved || item.defensaTribunal2Approved === 'pending')
        return pendingAsTribunal1 || pendingAsTribunal2
      })
      .map((item) => ({
        id: item.id,
        topicTitle: item.topicTitle || 'Sin título',
        studentName: item.fullName || 'Sin estudiante',
        dueDate: getResolvedDueDate(item, 'defensa_publica', 'tribunal'),
        detailRoute: `/docente/defensa-publica-tribunal/${item.id}`,
      }))
      .map(enrichWithUrgency)

    return sortByDueDateAsc(rows)
  }

  const loadAllAssignments = async (teacherId) => {
    if (!teacherId) {
      console.error('No teacher ID provided')
      return
    }

    loading.value = true
    try {
      const results = await Promise.allSettled([
        fetchAssignedTopics(teacherId),
        fetchProfileTutorAssignments(teacherId),
        fetchProfileTribunalAssignments(teacherId),
        fetchBorradorTutorAssignments(teacherId),
        fetchBorradorTribunalAssignments(teacherId),
        fetchDefensaTutorAssignments(teacherId),
        fetchDefensaTribunalAssignments(teacherId),
      ])

      if (results[0].status === 'fulfilled') assignedTopics.value = results[0].value
      else console.error('Error en Temas:', results[0].reason)

      if (results[1].status === 'fulfilled') profileTutorAssignments.value = results[1].value
      else console.error('Error en Perfil-Tutor:', results[1].reason)

      if (results[2].status === 'fulfilled') profileTribunalAssignments.value = results[2].value
      else console.error('Error en Perfil-Tribunal:', results[2].reason)

      if (results[3].status === 'fulfilled') borradorTutorAssignments.value = results[3].value
      else console.error('Error en Borrador-Tutor:', results[3].reason)

      if (results[4].status === 'fulfilled') borradorTribunalAssignments.value = results[4].value
      else console.error('Error en Borrador-Tribunal:', results[4].reason)

      if (results[5].status === 'fulfilled') defensaTutorAssignments.value = results[5].value
      else console.error('Error en Defensa Pública-Tutor:', results[5].reason)

      if (results[6].status === 'fulfilled') defensaTribunalAssignments.value = results[6].value
      else console.error('Error en Defensa Pública-Tribunal:', results[6].reason)
    } catch (error) {
      console.error('Error loading teacher assignments:', error)
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    assignedTopics,
    profileTutorAssignments,
    profileTribunalAssignments,
    borradorTutorAssignments,
    borradorTribunalAssignments,
    defensaTutorAssignments,
    defensaTribunalAssignments,
    loadAllAssignments,
  }
}
