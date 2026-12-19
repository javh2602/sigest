import { ref } from 'vue'
import { collection, query, where, getDocs, orderBy, doc, getDoc } from 'firebase/firestore'
import { db } from '@/firebase/config'
import { calculateDaysRemaining, getUrgencyLevel } from '@/utils/dateUtils'

export const usePendingApprovals = () => {
  const loading = ref(false)
  const pendingTopics = ref([])
  const pendingProfiles = ref([])
  const pendingTribunals = ref([])
  const pendingBorradorTutor = ref([])
  const pendingBorradorTribunal = ref([])
  const pendingDefensaTutor = ref([])
  const pendingDefensaTribunal = ref([])

  const getUserEmail = async (userId) => {
    if (!userId) return null
    try {
      const userDoc = await getDoc(doc(db, 'users', userId))
      return userDoc.exists() ? userDoc.data().email : null
    } catch (error) {
      console.error('Error fetching user email:', error)
      return null
    }
  }

  const enrichWithUrgency = (item, dueDateField) => {
    const daysRemaining = calculateDaysRemaining(item[dueDateField])
    const urgency = getUrgencyLevel(daysRemaining)
    return {
      ...item,
      daysRemaining,
      urgency
    }
  }

  const fetchPendingTopics = async () => {
    const q = query(collection(db, 'topics'), orderBy('createdAt', 'desc'))
    const snapshot = await getDocs(q)
    const topics = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(t => t.directoraApproved !== 'rejected')
      .filter(t => !t.asesorApproved || t.asesorApproved === 'pending')
      .filter(t => t.asesorId)

    const enrichedTopics = await Promise.all(
      topics.map(async (t) => {
        const asesorEmail = await getUserEmail(t.asesorId)
        return enrichWithUrgency({ ...t, asesorEmail }, 'fechaVencimiento')
      })
    )
    return enrichedTopics
  }

  const fetchPendingProfiles = async () => {
    const q = query(collection(db, 'profiles'), where('status', '==', 'active'), where('tutorApproved', '==', 'pending'))
    const snapshot = await getDocs(q)
    const profiles = snapshot.docs
      .map(doc => {
        const data = { id: doc.id, ...doc.data() }
        if (!data.dueDate && data.tutorAssignedAt) {
          const assignmentDate = data.tutorAssignedAt.toDate ? data.tutorAssignedAt.toDate() : new Date(data.tutorAssignedAt.seconds * 1000)
          const dueDate = new Date(assignmentDate)
          dueDate.setDate(dueDate.getDate() + 14)
          dueDate.setHours(23, 59, 59, 999)
          data.dueDate = {
            seconds: Math.floor(dueDate.getTime() / 1000),
            nanoseconds: (dueDate.getTime() % 1000) * 1000000
          }
        }
        return data
      })
      .filter(p => p.tutorId)
      .sort((a, b) => {
        const dateA = a.createdAt?.toDate() || new Date(0)
        const dateB = b.createdAt?.toDate() || new Date(0)
        return dateB - dateA
      })

    const enrichedProfiles = await Promise.all(
      profiles.map(async (p) => {
        const tutorEmail = await getUserEmail(p.tutorId)
        const tutorName = p.tutor || ''
        return enrichWithUrgency({ ...p, tutorEmail, tutorName }, 'dueDate')
      })
    )
    return enrichedProfiles
  }

  const fetchPendingTribunals = async () => {
    const q = query(collection(db, 'profileTribunals'), where('status', '==', 'active'), where('generalStatus', '==', 'pending'))
    const snapshot = await getDocs(q)
    const tribunals = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(t => t.tribunal1Id && t.tribunal2Id)
      .sort((a, b) => {
        const dateA = a.createdAt?.toDate() || new Date(0)
        const dateB = b.createdAt?.toDate() || new Date(0)
        return dateB - dateA
      })

    const processedTribunals = await Promise.all(
      tribunals.map(async (t) => {
        const tribunal1Pending = t.tribunal1Approved === 'pending'
        const tribunal2Pending = t.tribunal2Approved === 'pending'
        const tribunal1Email = await getUserEmail(t.tribunal1Id)
        const tribunal2Email = await getUserEmail(t.tribunal2Id)
        const daysRemaining = calculateDaysRemaining(t.expirationDate)
        const urgency = getUrgencyLevel(daysRemaining)
        return { ...t, tribunal1Pending, tribunal2Pending, tribunal1Email, tribunal2Email, daysRemaining, urgency }
      })
    )
    return processedTribunals
  }

  const fetchPendingBorradorTutor = async () => {
    const q = query(collection(db, 'draftProfiles'), where('status', '==', 'active'), orderBy('createdAt', 'desc'))
    const snapshot = await getDocs(q)
    const items = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(item => !item.borradorTutorApproved || item.borradorTutorApproved === 'pending')
      .filter(item => item.tutorId)

    const enriched = await Promise.all(
      items.map(async (item) => {
        const tutorEmail = await getUserEmail(item.tutorId)
        const tutorName = item.tutor || ''
        return enrichWithUrgency({ ...item, tutorEmail, tutorName }, 'dueDate')
      })
    )
    return enriched
  }

  const fetchPendingBorradorTribunal = async () => {
    const q = query(collection(db, 'profileTribunals'), where('status', '==', 'active'), orderBy('createdAt', 'desc'))
    const snapshot = await getDocs(q)
    const items = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(item => !!item.cartaAprobacionBorradorUrl)
      .filter(item => {
        const t1Pending = !item.borradorTribunal1Approved || item.borradorTribunal1Approved === 'pending'
        const t2Pending = !item.borradorTribunal2Approved || item.borradorTribunal2Approved === 'pending'
        return t1Pending || t2Pending
      })
      .filter(item => item.tribunal1Id && item.tribunal2Id)

    const enriched = await Promise.all(
      items.map(async (item) => {
        const tribunal1Pending = !item.borradorTribunal1Approved || item.borradorTribunal1Approved === 'pending'
        const tribunal2Pending = !item.borradorTribunal2Approved || item.borradorTribunal2Approved === 'pending'
        const tribunal1Email = await getUserEmail(item.tribunal1Id)
        const tribunal2Email = await getUserEmail(item.tribunal2Id)
        const daysRemaining = calculateDaysRemaining(item.expirationDate)
        const urgency = getUrgencyLevel(daysRemaining)
        return { ...item, tribunal1Pending, tribunal2Pending, tribunal1Email, tribunal2Email, daysRemaining, urgency }
      })
    )
    return enriched
  }

  const fetchPendingDefensaTutor = async () => {
    const q = query(collection(db, 'publicDefenseProfiles'), where('status', '==', 'active'), orderBy('createdAt', 'desc'))
    const snapshot = await getDocs(q)
    const items = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(item => !item.defensaTutorApproved || item.defensaTutorApproved === 'pending')
      .filter(item => item.tutorId)

    const enriched = await Promise.all(
      items.map(async (item) => {
        const tutorEmail = await getUserEmail(item.tutorId)
        const tutorName = item.tutor || ''
        return enrichWithUrgency({ ...item, tutorEmail, tutorName }, 'dueDate')
      })
    )
    return enriched
  }

  const fetchPendingDefensaTribunal = async () => {
    const q = query(collection(db, 'publicDefenses'), where('status', '==', 'active'), orderBy('createdAt', 'desc'))
    const snapshot = await getDocs(q)
    const items = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(item => !!item.apDocFinalTutorUrl)
      .filter(item => {
        const t1Pending = !item.defensaTribunal1Approved || item.defensaTribunal1Approved === 'pending'
        const t2Pending = !item.defensaTribunal2Approved || item.defensaTribunal2Approved === 'pending'
        return t1Pending || t2Pending
      })
      .filter(item => item.tribunal1Id && item.tribunal2Id)

    const enriched = await Promise.all(
      items.map(async (item) => {
        const tribunal1Pending = !item.defensaTribunal1Approved || item.defensaTribunal1Approved === 'pending'
        const tribunal2Pending = !item.defensaTribunal2Approved || item.defensaTribunal2Approved === 'pending'
        const tribunal1Email = await getUserEmail(item.tribunal1Id)
        const tribunal2Email = await getUserEmail(item.tribunal2Id)
        const daysRemaining = calculateDaysRemaining(item.expirationDate)
        const urgency = getUrgencyLevel(daysRemaining)
        return { ...item, tribunal1Pending, tribunal2Pending, tribunal1Email, tribunal2Email, daysRemaining, urgency }
      })
    )
    return enriched
  }

  const loadAllPending = async () => {
    loading.value = true
    try {
      const results = await Promise.allSettled([
        fetchPendingTopics(),
        fetchPendingProfiles(),
        fetchPendingTribunals(),
        fetchPendingBorradorTutor(),
        fetchPendingBorradorTribunal(),
        fetchPendingDefensaTutor(),
        fetchPendingDefensaTribunal(),
      ])

      if (results[0].status === 'fulfilled') pendingTopics.value = results[0].value
      else console.error('Error en Temas:', results[0].reason)
      if (results[1].status === 'fulfilled') pendingProfiles.value = results[1].value
      else console.error('Error en Perfil-Tutor:', results[1].reason)
      if (results[2].status === 'fulfilled') pendingTribunals.value = results[2].value
      else console.error('Error en Perfil-Tribunal:', results[2].reason)
      if (results[3].status === 'fulfilled') pendingBorradorTutor.value = results[3].value
      else console.error('Error en Borrador-Tutor:', results[3].reason)
      if (results[4].status === 'fulfilled') pendingBorradorTribunal.value = results[4].value
      else console.error('Error en Borrador-Tribunal:', results[4].reason)
      if (results[5].status === 'fulfilled') pendingDefensaTutor.value = results[5].value
      else console.error('Error en Defensa Pública-Tutor:', results[5].reason)
      if (results[6].status === 'fulfilled') pendingDefensaTribunal.value = results[6].value
      else console.error('Error en Defensa Pública-Tribunal:', results[6].reason)
    } catch (error) {
      console.error('Error loading pending approvals:', error)
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    pendingTopics,
    pendingProfiles,
    pendingTribunals,
    pendingBorradorTutor,
    pendingBorradorTribunal,
    pendingDefensaTutor,
    pendingDefensaTribunal,
    loadAllPending
  }
}
