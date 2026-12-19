import { ref, computed } from 'vue'
import { collection, query, where, getDocs, getCountFromServer } from 'firebase/firestore'
import { db } from '@/firebase/config'

const STAGE_COLORS = {
  tema: { bg: '#e2e8f0', border: '#475569' },
  perfil: { bg: '#dbeafe', border: '#1e40af' },
  borrador: { bg: '#fef3c7', border: '#92400e' },
  defensaPrivada: { bg: '#d1fae5', border: '#065f46' },
  defensaPublica: { bg: '#e0f2fe', border: '#0369a1' },
  completado: { bg: '#fce7f3', border: '#9d174d' },
}

export const useStageStats = () => {
  const loading = ref(false)
  const coordinatorStats = ref(null)
  const teacherStats = ref(null)

  const fetchCoordinatorStats = async () => {
    loading.value = true
    try {
      const studentQuery = query(collection(db, 'users'), where('role', '==', 'Estudiante'))
      const studentSnap = await getCountFromServer(studentQuery)
      const totalEstudiantes = studentSnap.data().count

      const topicsSnap = await getDocs(collection(db, 'topics'))
      const topics = topicsSnap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(t => t.directoraApproved !== 'rejected')

      const profilesSnap = await getDocs(query(collection(db, 'profiles'), where('status', '==', 'active')))
      const profilesMap = {}
      profilesSnap.forEach(doc => {
        const data = doc.data()
        if (data.studentId) profilesMap[data.studentId] = data
      })

      const tribunalsSnap = await getDocs(query(collection(db, 'profileTribunals'), where('status', '==', 'active')))
      const tribunalsMap = {}
      tribunalsSnap.forEach(doc => {
        const data = doc.data()
        if (data.studentId) tribunalsMap[data.studentId] = data
      })

      const privateDefensesSnap = await getDocs(collection(db, 'privateDefenses'))
      const defensesMap = {}
      privateDefensesSnap.forEach(doc => {
        const data = doc.data()
        if (data.studentId) defensesMap[data.studentId] = data
      })

      const counts = {
        tema: 0,
        perfil: 0,
        borrador: 0,
        defensaPrivada: 0,
        defensaPublica: 0,
        completado: 0,
      }

      topics.forEach(topic => {
        const studentId = topic.studentId
        const profile = profilesMap[studentId]
        const tribunal = tribunalsMap[studentId]
        const defensa = defensesMap[studentId]

        const isTopicApproved = topic.directoraApproved === 'approved' && topic.asesorApproved === 'approved'
        const hasTutor = profile && profile.tutorId
        const hasBorradorUnlocked = tribunal && tribunal.cartaApTribunal1Url && tribunal.cartaApTribunal2Url
        const hasDefensaPrivadaUnlocked = tribunal && tribunal.borradorCartaApT1Url && tribunal.borradorCartaApT2Url
        const hasDefensaPublicaUnlocked = defensa && defensa.actaDefensaPrivadaUrl
        const hasCompleted = Boolean(topic.publicDefenseDate)

        let stage = 'tema'
        if (isTopicApproved && hasTutor) stage = 'perfil'
        if (hasBorradorUnlocked) stage = 'borrador'
        if (hasDefensaPrivadaUnlocked) stage = 'defensaPrivada'
        if (hasDefensaPublicaUnlocked) stage = 'defensaPublica'
        if (hasCompleted) stage = 'completado'

        counts[stage] += 1
      })

      const enTema = counts.tema
      const enPerfil = counts.perfil
      const enBorrador = counts.borrador
      const defensaPrivada = counts.defensaPrivada
      const defensaPublica = counts.defensaPublica
      const completados = counts.completado

      coordinatorStats.value = {
        labels: ['En Tema', 'En Perfil', 'En Borrador', 'Def. Privada', 'Def. Publica', 'Completados'],
        keys: ['enTema', 'enPerfil', 'enBorrador', 'defensaPrivada', 'defensaPublica', 'completados'],
        counts: [enTema, enPerfil, enBorrador, defensaPrivada, defensaPublica, completados],
        colors: [
          STAGE_COLORS.tema.border,
          STAGE_COLORS.perfil.border,
          STAGE_COLORS.borrador.border,
          STAGE_COLORS.defensaPrivada.border,
          STAGE_COLORS.defensaPublica.border,
          STAGE_COLORS.completado.border,
        ],
        backgroundColors: [
          STAGE_COLORS.tema.bg,
          STAGE_COLORS.perfil.bg,
          STAGE_COLORS.borrador.bg,
          STAGE_COLORS.defensaPrivada.bg,
          STAGE_COLORS.defensaPublica.bg,
          STAGE_COLORS.completado.bg,
        ],
        totalEstudiantes,
        cards: [
          { key: 'total', label: 'Total Estudiantes', count: totalEstudiantes, icon: 'pi pi-users', color: '#82214e', bgColor: '#fdf2f8' },
          { key: 'tema', label: 'En Tema', count: enTema, icon: 'pi pi-file', color: STAGE_COLORS.tema.border, bgColor: STAGE_COLORS.tema.bg },
          { key: 'perfil', label: 'En Perfil', count: enPerfil, icon: 'pi pi-book', color: STAGE_COLORS.perfil.border, bgColor: STAGE_COLORS.perfil.bg },
          { key: 'borrador', label: 'En Borrador', count: enBorrador, icon: 'pi pi-pencil', color: STAGE_COLORS.borrador.border, bgColor: STAGE_COLORS.borrador.bg },
          { key: 'defensaPrivada', label: 'Def. Privada', count: defensaPrivada, icon: 'pi pi-shield', color: STAGE_COLORS.defensaPrivada.border, bgColor: STAGE_COLORS.defensaPrivada.bg },
          { key: 'defensaPublica', label: 'Def. Publica', count: defensaPublica, icon: 'pi pi-users', color: STAGE_COLORS.defensaPublica.border, bgColor: STAGE_COLORS.defensaPublica.bg },
          { key: 'completados', label: 'Completados', count: completados, icon: 'pi pi-check-circle', color: STAGE_COLORS.completado.border, bgColor: STAGE_COLORS.completado.bg },
        ],
      }
    } catch (error) {
      console.error('Error fetching coordinator stats:', error)
      coordinatorStats.value = null
    } finally {
      loading.value = false
    }
  }

  const fetchTeacherStats = async (teacherId) => {
    if (!teacherId) return
    loading.value = true
    try {
      const topicQuery = query(collection(db, 'topics'), where('asesorId', '==', teacherId))
      const topicSnap = await getDocs(topicQuery)
      const comoAsesor = topicSnap.docs.length

      const profileQuery = query(collection(db, 'profiles'), where('tutorId', '==', teacherId), where('status', '==', 'active'))
      const profileSnap = await getDocs(profileQuery)
      const comoTutor = profileSnap.docs.length

      const tribunalQuery = query(collection(db, 'profileTribunals'), where('status', '==', 'active'))
      const tribunalSnap = await getDocs(tribunalQuery)
      const comoTribunal = tribunalSnap.docs.filter(d => {
        const data = d.data()
        return data.tribunal1Id === teacherId || data.tribunal2Id === teacherId
      }).length

      const studentIds = new Set()
      topicSnap.docs.forEach(d => studentIds.add(d.data().studentId))
      profileSnap.docs.forEach(d => studentIds.add(d.data().studentId))
      tribunalSnap.docs.forEach(d => {
        const data = d.data()
        if (data.tribunal1Id === teacherId || data.tribunal2Id === teacherId) {
          studentIds.add(data.studentId)
        }
      })

      const studentIdsArr = Array.from(studentIds).filter(Boolean)
      const totalEstudiantes = studentIdsArr.length

      let defensaPrivada = 0
      let defensaPublica = 0
      if (totalEstudiantes > 0) {
        const pdSnap = await getDocs(collection(db, 'privateDefenses'))
        defensaPrivada = pdSnap.docs.filter(d => studentIdsArr.includes(d.data().studentId)).length

        const pubDSnap = await getDocs(collection(db, 'publicDefenses'))
        defensaPublica = pubDSnap.docs.filter(d => studentIdsArr.includes(d.data().studentId)).length
      }

      teacherStats.value = {
        roleCards: [
          { key: 'total', label: 'Total Estudiantes', count: totalEstudiantes, icon: 'pi pi-users', color: '#82214e', bgColor: '#fdf2f8' },
          { key: 'asesor', label: 'Como Asesor', count: comoAsesor, icon: 'pi pi-file', color: STAGE_COLORS.tema.border, bgColor: STAGE_COLORS.tema.bg },
          { key: 'tutor', label: 'Como Tutor', count: comoTutor, icon: 'pi pi-book', color: STAGE_COLORS.perfil.border, bgColor: STAGE_COLORS.perfil.bg },
          { key: 'tribunal', label: 'Como Tribunal', count: comoTribunal, icon: 'pi pi-gavel', color: STAGE_COLORS.borrador.border, bgColor: STAGE_COLORS.borrador.bg },
        ],
        stageCards: [
          { key: 'tema', label: 'En Tema', count: comoAsesor, icon: 'pi pi-file', color: STAGE_COLORS.tema.border, bgColor: STAGE_COLORS.tema.bg },
          { key: 'perfil', label: 'En Perfil', count: comoTutor, icon: 'pi pi-book', color: STAGE_COLORS.perfil.border, bgColor: STAGE_COLORS.perfil.bg },
          { key: 'borrador', label: 'En Borrador', count: comoTribunal, icon: 'pi pi-pencil', color: STAGE_COLORS.borrador.border, bgColor: STAGE_COLORS.borrador.bg },
          { key: 'defensaPrivada', label: 'Def. Privada', count: defensaPrivada, icon: 'pi pi-shield', color: STAGE_COLORS.defensaPrivada.border, bgColor: STAGE_COLORS.defensaPrivada.bg },
          { key: 'defensaPublica', label: 'Def. Pública', count: defensaPublica, icon: 'pi pi-flag', color: STAGE_COLORS.completado.border, bgColor: STAGE_COLORS.completado.bg },
        ],
        barLabels: ['Asesor', 'Tutor', 'Tribunal', 'Def. Privada', 'Def. Pública'],
        barCounts: [comoAsesor, comoTutor, comoTribunal, defensaPrivada, defensaPublica],
        barColors: [
          STAGE_COLORS.tema.border,
          STAGE_COLORS.perfil.border,
          STAGE_COLORS.borrador.border,
          STAGE_COLORS.defensaPrivada.border,
          STAGE_COLORS.completado.border,
        ],
        barBackgrounds: [
          STAGE_COLORS.tema.bg,
          STAGE_COLORS.perfil.bg,
          STAGE_COLORS.borrador.bg,
          STAGE_COLORS.defensaPrivada.bg,
          STAGE_COLORS.completado.bg,
        ],
      }
    } catch (error) {
      console.error('Error fetching teacher stats:', error)
      teacherStats.value = null
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    coordinatorStats,
    teacherStats,
    fetchCoordinatorStats,
    fetchTeacherStats,
  }
}
