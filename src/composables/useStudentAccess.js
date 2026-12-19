import { ref } from 'vue'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { db } from '@/firebase/config'

export const useStudentAccess = () => {
  const hasTutorAssigned = ref(false)
  const hasTribunalsAssigned = ref(false)
  const canAccessPrivateDefense = ref(false)
  const canAccessPrivateDefenseAfterBorrador = ref(false)
  const canAccessBorradorTribunal = ref(false)
  const canAccessPublicDefense = ref(false)
  const canAccessDefensaPublicaTribunal = ref(false)
  const canAccessDefensaPublicaDaap = ref(false)
  const isCheckingTutor = ref(false)
  const isCheckingTribunals = ref(false)
  const isCheckingPrivateDefense = ref(false)
  const isCheckingBorradorTribunal = ref(false)
  const isCheckingPrivateDefenseAfterBorrador = ref(false)
  const isCheckingPublicDefense = ref(false)
  const isCheckingDefensaPublicaTribunal = ref(false)
  const isCheckingDefensaPublicaDaap = ref(false)

  const checkTutorAssignment = async (studentId) => {
    if (!studentId) return false

    isCheckingTutor.value = true
    try {
      const profilesRef = collection(db, 'profiles')
      const q = query(
        profilesRef,
        where('studentId', '==', studentId),
        where('status', '==', 'active')
      )
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const profile = querySnapshot.docs[0].data()
        hasTutorAssigned.value = !!(profile.tutorId && profile.tutor)
      } else {
        hasTutorAssigned.value = false
      }

      return hasTutorAssigned.value
    } catch (error) {
      console.error('Error checking tutor assignment:', error)
      hasTutorAssigned.value = false
      return false
    } finally {
      isCheckingTutor.value = false
    }
  }

  const checkTribunalsAssignment = async (studentId) => {
    if (!studentId) return false

    isCheckingTribunals.value = true
    try {
      const tribunalsRef = collection(db, 'profileTribunals')
      const q = query(
        tribunalsRef,
        where('studentId', '==', studentId),
        where('status', '==', 'active')
      )
      const querySnapshot = await getDocs(q)

      hasTribunalsAssigned.value = !querySnapshot.empty
      return hasTribunalsAssigned.value
    } catch (error) {
      console.error('Error checking tribunals assignment:', error)
      hasTribunalsAssigned.value = false
      return false
    } finally {
      isCheckingTribunals.value = false
    }
  }

  const checkPrivateDefenseAccess = async (studentId) => {
    if (!studentId) return false

    isCheckingPrivateDefense.value = true
    try {
      const tribunalsRef = collection(db, 'profileTribunals')
      const q = query(
        tribunalsRef,
        where('studentId', '==', studentId),
        where('status', '==', 'active')
      )
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const tribunal = querySnapshot.docs[0].data()
        console.log('[useStudentAccess] checkPrivateDefenseAccess - tribunal data:', {
          studentId,
          cartaApTribunal1Url: tribunal.cartaApTribunal1Url,
          cartaApTribunal2Url: tribunal.cartaApTribunal2Url,
          hasCartaT1: !!tribunal.cartaApTribunal1Url,
          hasCartaT2: !!tribunal.cartaApTribunal2Url
        });
        canAccessPrivateDefense.value = !!(
          tribunal.cartaApTribunal1Url &&
          tribunal.cartaApTribunal2Url
        )
      } else {
        console.log('[useStudentAccess] checkPrivateDefenseAccess - no tribunal found for student:', studentId);
        canAccessPrivateDefense.value = false
      }

      console.log('[useStudentAccess] checkPrivateDefenseAccess result:', canAccessPrivateDefense.value);
      return canAccessPrivateDefense.value
    } catch (error) {
      console.error('Error checking private defense access:', error)
      canAccessPrivateDefense.value = false
      return false
    } finally {
      isCheckingPrivateDefense.value = false
    }
  }

  const checkPrivateDefenseAfterBorradorAccess = async (studentId) => {
    if (!studentId) return false

    isCheckingPrivateDefenseAfterBorrador.value = true
    try {
      const tribunalsRef = collection(db, 'profileTribunals')
      const q = query(
        tribunalsRef,
        where('studentId', '==', studentId),
        where('status', '==', 'active')
      )
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const tribunal = querySnapshot.docs[0].data()
        canAccessPrivateDefenseAfterBorrador.value = !!(
          tribunal.borradorCartaApT1Url &&
          tribunal.borradorCartaApT2Url
        )
      } else {
        canAccessPrivateDefenseAfterBorrador.value = false
      }

      return canAccessPrivateDefenseAfterBorrador.value
    } catch (error) {
      console.error('Error checking private defense after borrador access:', error)
      canAccessPrivateDefenseAfterBorrador.value = false
      return false
    } finally {
      isCheckingPrivateDefenseAfterBorrador.value = false
    }
  }

  const checkBorradorTutorApproval = async (studentId) => {
    if (!studentId) {
      canAccessBorradorTribunal.value = false
      return false
    }

    isCheckingBorradorTribunal.value = true
    try {
      const borradorRef = collection(db, 'draftProfiles')
      const q = query(
        borradorRef,
        where('studentId', '==', studentId),
        where('status', '==', 'active')
      )
      const snapshot = await getDocs(q)

      if (!snapshot.empty) {
        const data = snapshot.docs[0].data()
        canAccessBorradorTribunal.value = !!data.cartaAprobacionBorradorUrl
      } else {
        canAccessBorradorTribunal.value = false
      }

      return canAccessBorradorTribunal.value
    } catch (error) {
      console.error('Error checking borrador tutor approval:', error)
      canAccessBorradorTribunal.value = false
      return false
    } finally {
      isCheckingBorradorTribunal.value = false
    }
  }

  const checkPublicDefenseAccess = async (studentId) => {
    if (!studentId) {
      canAccessPublicDefense.value = false
      return false
    }

    isCheckingPublicDefense.value = true

    try {
      console.log('[useStudentAccess] checkPublicDefenseAccess - checking for student:', studentId);

      const defensesRef = collection(db, 'privateDefenses')
      const q = query(
        defensesRef,
        where('studentId', '==', studentId)
      )
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const privateDefense = querySnapshot.docs[0].data()
        console.log('[useStudentAccess] checkPublicDefenseAccess - private defense data:', {
          studentId,
          actaDefensaPrivadaUrl: privateDefense.actaDefensaPrivadaUrl,
          hasActaDefensa: !!privateDefense.actaDefensaPrivadaUrl
        });
        canAccessPublicDefense.value = !!privateDefense.actaDefensaPrivadaUrl
      } else {
        console.log('[useStudentAccess] checkPublicDefenseAccess - no private defense found for student:', studentId);
        canAccessPublicDefense.value = false
      }

      console.log('[useStudentAccess] checkPublicDefenseAccess result:', canAccessPublicDefense.value);
      return canAccessPublicDefense.value
    } catch (error) {
      console.error('Error checking public defense access:', error)
      canAccessPublicDefense.value = false
      return false
    } finally {
      isCheckingPublicDefense.value = false
    }
  }

  const checkDefensaPublicaTutorApproval = async (studentId) => {
    if (!studentId) {
      canAccessDefensaPublicaTribunal.value = false
      return false
    }

    isCheckingDefensaPublicaTribunal.value = true
    try {
      const dpRef = collection(db, 'publicDefenseProfiles')
      const q = query(
        dpRef,
        where('studentId', '==', studentId),
        where('status', '==', 'active')
      )
      const snapshot = await getDocs(q)

      if (!snapshot.empty) {
        const data = snapshot.docs[0].data()
        canAccessDefensaPublicaTribunal.value = !!data.apDocFinalTutorUrl
      } else {
        canAccessDefensaPublicaTribunal.value = false
      }

      return canAccessDefensaPublicaTribunal.value
    } catch (error) {
      console.error('Error checking defensa publica tutor approval:', error)
      canAccessDefensaPublicaTribunal.value = false
      return false
    } finally {
      isCheckingDefensaPublicaTribunal.value = false
    }
  }

  const checkDefensaPublicaDaapAccess = async (studentId) => {
    if (!studentId) {
      canAccessDefensaPublicaDaap.value = false
      return false
    }

    isCheckingDefensaPublicaDaap.value = true
    try {
      const dpRef = collection(db, 'publicDefenses')
      const q = query(
        dpRef,
        where('studentId', '==', studentId)
      )
      const snapshot = await getDocs(q)

      if (!snapshot.empty) {
        canAccessDefensaPublicaDaap.value = snapshot.docs.some(
          (docSnap) => !!docSnap.data().apDocFinalTribunalUrl
        )
      } else {
        canAccessDefensaPublicaDaap.value = false
      }

      return canAccessDefensaPublicaDaap.value
    } catch (error) {
      console.error('Error checking defensa publica DAAP access:', error)
      canAccessDefensaPublicaDaap.value = false
      return false
    } finally {
      isCheckingDefensaPublicaDaap.value = false
    }
  }

  const checkAllAssignments = async (studentId) => {
    await Promise.all([
      checkTutorAssignment(studentId),
      checkTribunalsAssignment(studentId),
      checkPrivateDefenseAccess(studentId),
      checkPrivateDefenseAfterBorradorAccess(studentId),
      checkBorradorTutorApproval(studentId),
      checkPublicDefenseAccess(studentId),
      checkDefensaPublicaTutorApproval(studentId),
      checkDefensaPublicaDaapAccess(studentId)
    ])
  }

  return {
    hasTutorAssigned,
    hasTribunalsAssigned,
    canAccessPrivateDefense,
    canAccessPrivateDefenseAfterBorrador,
    canAccessBorradorTribunal,
    canAccessPublicDefense,
    canAccessDefensaPublicaTribunal,
    canAccessDefensaPublicaDaap,
    isCheckingTutor,
    isCheckingTribunals,
    isCheckingPrivateDefense,
    isCheckingPrivateDefenseAfterBorrador,
    isCheckingBorradorTribunal,
    isCheckingPublicDefense,
    isCheckingDefensaPublicaTribunal,
    isCheckingDefensaPublicaDaap,
    checkTutorAssignment,
    checkTribunalsAssignment,
    checkPrivateDefenseAccess,
    checkPrivateDefenseAfterBorradorAccess,
    checkBorradorTutorApproval,
    checkPublicDefenseAccess,
    checkDefensaPublicaTutorApproval,
    checkDefensaPublicaDaapAccess,
    checkAllAssignments
  }
}
