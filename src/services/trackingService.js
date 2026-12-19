import {
  collection,
  doc,
  getDocs,
  getDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp
} from 'firebase/firestore'
import { db } from '@/firebase/config'

export const getTrackingTopics = async () => {
  try {
    const topicsRef = collection(db, 'topics')
    const q = query(topicsRef, orderBy('createdAt', 'desc'))
    const querySnapshot = await getDocs(q)

    const topics = querySnapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(t => t.directoraApproved !== 'rejected')


    const profilesSnapshot = await getDocs(query(collection(db, 'profiles'), where('status', '==', 'active')))
    const profilesMap = {}
    profilesSnapshot.forEach(doc => {
      const data = doc.data()
      if (data.studentId) profilesMap[data.studentId] = { id: doc.id, ...data }
    })

    const tribunalesSnapshot = await getDocs(query(collection(db, 'profileTribunals'), where('status', '==', 'active')))
    const tribunalesMap = {}
    tribunalesSnapshot.forEach(doc => {
      const data = doc.data()
      if (data.studentId) tribunalesMap[data.studentId] = { id: doc.id, ...data }
    })

    const defensasSnapshot = await getDocs(collection(db, 'privateDefenses'))
    const defensasMap = {}
    defensasSnapshot.forEach(doc => {
      const data = doc.data()
      if (data.studentId) defensasMap[data.studentId] = { id: doc.id, ...data }
    })

    const enrichedTopics = topics.map(topic => {
      const studentId = topic.studentId
      const profile = profilesMap[studentId]
      const tribunal = tribunalesMap[studentId]
      const defensa = defensasMap[studentId]

      let estado = 'TEMA'

      const isTopicApproved = topic.directoraApproved === 'approved' && topic.asesorApproved === 'approved'
      const hasTutor = profile && profile.tutorId
      if (isTopicApproved && hasTutor) {
        estado = 'PERFIL'
      }

      if (tribunal && tribunal.cartaApTribunal1Url && tribunal.cartaApTribunal2Url) {
        estado = 'BORRADOR'
      }

      if (tribunal && tribunal.borradorCartaApT1Url && tribunal.borradorCartaApT2Url) {
        estado = 'DEFENSA PRIVADA'
      }

      if (defensa && defensa.actaDefensaPrivadaUrl) {
        estado = 'DEFENSA PÚBLICA'
      }

      if (topic.publicDefenseDate) {
        estado = 'COMPLETADO'
      }

      const formatDate = (timestamp) => {
        if (!timestamp) return '-'
        if (timestamp.toDate) return timestamp.toDate().toLocaleDateString()
        if (timestamp.seconds) return new Date(timestamp.seconds * 1000).toLocaleDateString()
        if (timestamp instanceof Date) return timestamp.toLocaleDateString()
        if (typeof timestamp === 'string' || typeof timestamp === 'number') {
          const date = new Date(timestamp)
          if (!isNaN(date.getTime())) return date.toLocaleDateString()
        }
        return '-'
      }

      return {
        id: topic.id,
        studentId: topic.studentId,
        titulo: topic.topicTitle || 'Sin título',
        carrera: topic.career || 'Sin carrera',
        egresado: topic.fullName || 'Sin nombre',

        estado,

        fechaInicio: formatDate(topic.asesorAssignedAt || topic.fechaAsignacion),
        asesor: topic.asesor || '-',
        apDireccion: formatDate(topic.directoraApprovedAt || (topic.directoraApproved === 'approved' ? topic.updatedAt : null)),

        fechaDesignacionTutor: formatDate(profile?.tutorAssignedAt || profile?.assignmentDate),
        tutor: profile?.tutor || '-',

        fechaAsignacionTribunales: formatDate(tribunal?.tribunalsAssignedAt || tribunal?.assignmentDate),
        tribunal1: tribunal?.tribunal1 || '-',
        fechaAprobacionT1: formatDate(tribunal?.tribunal1ApprovedAt),
        tribunal2: tribunal?.tribunal2 || '-',
        fechaAprobacionT2: formatDate(tribunal?.tribunal2ApprovedAt),

        trackingObservation: topic.trackingObservation || '',
        daapApprovalDate: topic.daapApprovalDate ? formatDate(topic.daapApprovalDate) : null,
        daapApprovalDateRaw: topic.daapApprovalDate || null,
        borradorDaapApprovalDate: topic.borradorDaapApprovalDate ? formatDate(topic.borradorDaapApprovalDate) : null,
        borradorDaapApprovalDateRaw: topic.borradorDaapApprovalDate || null,

        privateDefenseDate: topic.privateDefenseDate ? formatDate(topic.privateDefenseDate) : null,
        privateDefenseDateRaw: topic.privateDefenseDate || null,

        publicDefenseDate: topic.publicDefenseDate ? formatDate(topic.publicDefenseDate) : null,
        publicDefenseDateRaw: topic.publicDefenseDate || null,

        profileId: profile?.id,
        tribunalId: tribunal?.id,
        defenseId: defensa?.id
      }
    })

    return enrichedTopics

  } catch (error) {
    console.error('Error obteniendo seguimiento:', error)
    throw error
  }
}

export const updateTrackingData = async (topicId, trackingData) => {
  try {
    const topicRef = doc(db, 'topics', topicId)

    const updatePayload = {
      trackingObservation: trackingData.trackingObservation || '',
      updatedAt: Timestamp.now()
    }

    if (trackingData.daapApprovalDate) {
      updatePayload.daapApprovalDate = Timestamp.fromDate(new Date(trackingData.daapApprovalDate))
    } else {
      updatePayload.daapApprovalDate = null
    }

    if (trackingData.borradorDaapApprovalDate) {
      updatePayload.borradorDaapApprovalDate = Timestamp.fromDate(new Date(trackingData.borradorDaapApprovalDate))
    } else {
      updatePayload.borradorDaapApprovalDate = null
    }

    if (trackingData.privateDefenseDate) {
      updatePayload.privateDefenseDate = Timestamp.fromDate(new Date(trackingData.privateDefenseDate))
    } else {
      updatePayload.privateDefenseDate = null
    }

    if (trackingData.publicDefenseDate) {
      updatePayload.publicDefenseDate = Timestamp.fromDate(new Date(trackingData.publicDefenseDate))
    } else {
      updatePayload.publicDefenseDate = null
    }

    await updateDoc(topicRef, updatePayload)
    return true
  } catch (error) {
    console.error('Error actualizando seguimiento:', error)
    throw error
  }
}

