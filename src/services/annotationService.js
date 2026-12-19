import { doc, updateDoc, getDoc } from 'firebase/firestore'
import { db } from '@/firebase/config'

export const addAnnotationToDraft = async ({ projectId, draftId, annotation }) => {
  console.log('=== SERVICE annotationService.js ===')
  console.log('Datos recibidos en addAnnotationToDraft:', annotation)
  console.log('projectId:', projectId)
  console.log('draftId:', draftId)

  const projectRef = doc(db, 'projects', projectId)
  const projectSnap = await getDoc(projectRef)

  if (!projectSnap.exists()) {
    throw new Error('Project not found')
  }

  const projectData = projectSnap.data()
  const draftIndex = projectData.drafts.findIndex(d => d.fileUrl === draftId)

  if (draftIndex === -1) {
    throw new Error('Draft not found')
  }

  const newAnnotation = {
    ...annotation,
    id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9),
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  console.log('Objeto final a guardar en Firestore:', newAnnotation)

  const newDrafts = [...projectData.drafts]
  if (!newDrafts[draftIndex].annotations) {
    newDrafts[draftIndex].annotations = []
  }
  newDrafts[draftIndex].annotations.push(newAnnotation)

  await updateDoc(projectRef, {
    drafts: newDrafts,
  })

  console.log('Anotación guardada exitosamente en Firestore')
  return newAnnotation
}

export const addAnnotationToTopicDraft = async (topicId, draftId, annotation) => {
  console.log('=== SERVICE annotationService.js - TOPIC ===')
  console.log('Datos recibidos en addAnnotationToTopicDraft:', annotation)
  console.log('topicId:', topicId)
  console.log('draftId:', draftId)

  const topicRef = doc(db, 'topics', topicId)
  const topicSnap = await getDoc(topicRef)

  if (!topicSnap.exists()) {
    throw new Error('Topic not found')
  }

  const topicData = topicSnap.data()
  const draftIndex = topicData.drafts.findIndex(d =>
    d.fileUrl === draftId || d.id === draftId
  )

  if (draftIndex === -1) {
    console.error('Draft not found. draftId:', draftId)
    console.error('Available drafts:', topicData.drafts.map(d => ({ id: d.id, fileUrl: d.fileUrl })))
    throw new Error('Draft not found')
  }

  const newAnnotation = {
    ...annotation,
    id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9),
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  console.log('Objeto final a guardar en Firestore:', newAnnotation)

  const newDrafts = [...topicData.drafts]
  if (!newDrafts[draftIndex].annotations) {
    newDrafts[draftIndex].annotations = []
  }
  newDrafts[draftIndex].annotations.push(newAnnotation)

  await updateDoc(topicRef, {
    drafts: newDrafts,
  })

  console.log('Anotación guardada exitosamente en Firestore para topic')
  return newAnnotation
}

export const updateAnnotation = async ({ projectId, draftId, annotationId, updates }) => {
  const projectRef = doc(db, 'projects', projectId)
  const projectSnap = await getDoc(projectRef)

  if (!projectSnap.exists()) {
    throw new Error('Project not found')
  }

  const projectData = projectSnap.data()
  const draftIndex = projectData.drafts.findIndex(d => d.fileUrl === draftId)

  if (draftIndex === -1) {
    throw new Error('Draft not found')
  }

  const newDrafts = [...projectData.drafts]
  const annotations = newDrafts[draftIndex].annotations || []
  const annotationIndex = annotations.findIndex(a => a.id === annotationId)

  if (annotationIndex === -1) {
    throw new Error('Annotation not found')
  }

  newDrafts[draftIndex].annotations[annotationIndex] = {
    ...newDrafts[draftIndex].annotations[annotationIndex],
    ...updates,
    updatedAt: new Date(),
  }

  await updateDoc(projectRef, {
    drafts: newDrafts,
  })

  return newDrafts[draftIndex].annotations[annotationIndex]
}

export const deleteAnnotation = async ({ projectId, draftId, annotationId }) => {
  const projectRef = doc(db, 'projects', projectId)
  const projectSnap = await getDoc(projectRef)

  if (!projectSnap.exists()) {
    throw new Error('Project not found')
  }

  const projectData = projectSnap.data()
  const draftIndex = projectData.drafts.findIndex(d => d.fileUrl === draftId)

  if (draftIndex === -1) {
    throw new Error('Draft not found')
  }

  const newDrafts = [...projectData.drafts]
  const annotations = newDrafts[draftIndex].annotations || []

  newDrafts[draftIndex].annotations = annotations.filter(a => a.id !== annotationId)

  await updateDoc(projectRef, {
    drafts: newDrafts,
  })

  return true
}

export const getAnnotationsForDraft = async ({ projectId, draftId }) => {
  const projectRef = doc(db, 'projects', projectId)
  const projectSnap = await getDoc(projectRef)

  if (!projectSnap.exists()) {
    return []
  }

  const projectData = projectSnap.data()
  const draft = projectData.drafts.find(d => d.fileUrl === draftId)

  return draft ? draft.annotations || [] : []
}

export const updateTopicAnnotation = async (topicId, draftId, annotationId, updates) => {
  const topicRef = doc(db, 'topics', topicId)
  const topicSnap = await getDoc(topicRef)

  if (!topicSnap.exists()) {
    throw new Error('Topic not found')
  }

  const topicData = topicSnap.data()
  const draftIndex = topicData.drafts.findIndex(d =>
    d.fileUrl === draftId || d.id === draftId
  )

  if (draftIndex === -1) {
    throw new Error('Draft not found')
  }

  const newDrafts = [...topicData.drafts]
  const annotationIndex = newDrafts[draftIndex].annotations.findIndex(a => a.id === annotationId)

  if (annotationIndex === -1) {
    throw new Error('Annotation not found')
  }

  newDrafts[draftIndex].annotations[annotationIndex] = {
    ...newDrafts[draftIndex].annotations[annotationIndex],
    ...updates,
    updatedAt: new Date(),
  }

  await updateDoc(topicRef, {
    drafts: newDrafts,
  })

  return true
}

export const deleteTopicAnnotation = async (topicId, draftId, annotationId) => {
  const topicRef = doc(db, 'topics', topicId)
  const topicSnap = await getDoc(topicRef)

  if (!topicSnap.exists()) {
    throw new Error('Topic not found')
  }

  const topicData = topicSnap.data()
  const draftIndex = topicData.drafts.findIndex(d =>
    d.fileUrl === draftId || d.id === draftId
  )

  if (draftIndex === -1) {
    throw new Error('Draft not found')
  }

  const newDrafts = [...topicData.drafts]
  newDrafts[draftIndex].annotations = newDrafts[draftIndex].annotations.filter(
    a => a.id !== annotationId
  )

  await updateDoc(topicRef, {
    drafts: newDrafts,
  })

  return true
}

export const getAnnotationsForTopicDraft = async (topicId, draftId) => {
  const topicRef = doc(db, 'topics', topicId)
  const topicSnap = await getDoc(topicRef)

  if (!topicSnap.exists()) {
    return []
  }

  const topicData = topicSnap.data()
  const draft = topicData.drafts.find(d =>
    d.fileUrl === draftId || d.id === draftId
  )

  return draft ? draft.annotations || [] : []
}


export const addAnnotationToProfileDraft = async (profileId, draftId, annotation) => {
  console.log('=== SERVICE annotationService.js - PROFILE ===')
  console.log('Datos recibidos en addAnnotationToProfileDraft:', annotation)
  console.log('profileId:', profileId)
  console.log('draftId:', draftId)

  const draftRef = doc(db, 'profileTutorSubmissions', draftId)
  const draftSnap = await getDoc(draftRef)

  if (!draftSnap.exists()) {
    throw new Error('Profile draft not found')
  }

  const draftData = draftSnap.data()

  const newAnnotation = {
    ...annotation,
    id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9),
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  console.log('Objeto final a guardar en Firestore:', newAnnotation)

  const annotations = draftData.annotations || []
  annotations.push(newAnnotation)

  await updateDoc(draftRef, {
    annotations: annotations,
  })

  console.log('Anotación guardada exitosamente en Firestore para profile draft')
  return newAnnotation
}

export const getAnnotationsForProfileDraft = async (profileId, draftId) => {
  const draftRef = doc(db, 'profileTutorSubmissions', draftId)
  const draftSnap = await getDoc(draftRef)

  if (!draftSnap.exists()) {
    return []
  }

  const draftData = draftSnap.data()
  return draftData.annotations || []
}

export const updateProfileAnnotation = async (profileId, draftId, annotationId, updates) => {
  const draftRef = doc(db, 'profileTutorSubmissions', draftId)
  const draftSnap = await getDoc(draftRef)

  if (!draftSnap.exists()) {
    throw new Error('Profile draft not found')
  }

  const draftData = draftSnap.data()
  const annotations = draftData.annotations || []
  const annotationIndex = annotations.findIndex(a => a.id === annotationId)

  if (annotationIndex === -1) {
    throw new Error('Annotation not found')
  }

  annotations[annotationIndex] = {
    ...annotations[annotationIndex],
    ...updates,
    updatedAt: new Date(),
  }

  await updateDoc(draftRef, {
    annotations: annotations,
  })

  return true
}

export const deleteProfileAnnotation = async (profileId, draftId, annotationId) => {
  const draftRef = doc(db, 'profileTutorSubmissions', draftId)
  const draftSnap = await getDoc(draftRef)

  if (!draftSnap.exists()) {
    throw new Error('Profile draft not found')
  }

  const draftData = draftSnap.data()
  const annotations = draftData.annotations || []

  const updatedAnnotations = annotations.filter(a => a.id !== annotationId)

  await updateDoc(draftRef, {
    annotations: updatedAnnotations,
  })

  return true
}


export const addAnnotationToProfileTribunalDraft = async (profileTribunalId, draftId, annotation) => {
  console.log('=== SERVICE annotationService.js - PROFILE TRIBUNAL ===')
  console.log('Datos recibidos en addAnnotationToProfileTribunalDraft:', annotation)
  console.log('profileTribunalId:', profileTribunalId)
  console.log('draftId:', draftId)

  const draftRef = doc(db, 'profileTribunalSubmissions', draftId)
  const draftSnap = await getDoc(draftRef)

  if (!draftSnap.exists()) {
    throw new Error('Profile tribunal draft not found')
  }

  const draftData = draftSnap.data()

  const newAnnotation = {
    ...annotation,
    id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9),
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  console.log('Objeto final a guardar en Firestore:', newAnnotation)

  const annotations = draftData.annotations || []
  annotations.push(newAnnotation)

  await updateDoc(draftRef, {
    annotations: annotations,
  })

  console.log('Anotación guardada exitosamente en Firestore para profile tribunal draft')
  return newAnnotation
}

export const getAnnotationsForProfileTribunalDraft = async (profileTribunalId, draftId) => {
  const draftRef = doc(db, 'profileTribunalSubmissions', draftId)
  const draftSnap = await getDoc(draftRef)

  if (!draftSnap.exists()) {
    return []
  }

  const draftData = draftSnap.data()
  return draftData.annotations || []
}

export const updateProfileTribunalAnnotation = async (profileTribunalId, draftId, annotationId, updates) => {
  const draftRef = doc(db, 'profileTribunalSubmissions', draftId)
  const draftSnap = await getDoc(draftRef)

  if (!draftSnap.exists()) {
    throw new Error('Profile tribunal draft not found')
  }

  const draftData = draftSnap.data()
  const annotations = draftData.annotations || []
  const annotationIndex = annotations.findIndex(a => a.id === annotationId)

  if (annotationIndex === -1) {
    throw new Error('Annotation not found')
  }

  annotations[annotationIndex] = {
    ...annotations[annotationIndex],
    ...updates,
    updatedAt: new Date(),
  }

  await updateDoc(draftRef, {
    annotations: annotations,
  })

  return true
}

export const deleteProfileTribunalAnnotation = async (profileTribunalId, draftId, annotationId) => {
  const draftRef = doc(db, 'profileTribunalSubmissions', draftId)
  const draftSnap = await getDoc(draftRef)

  if (!draftSnap.exists()) {
    throw new Error('Profile tribunal draft not found')
  }

  const draftData = draftSnap.data()
  const annotations = draftData.annotations || []

  const updatedAnnotations = annotations.filter(a => a.id !== annotationId)

  await updateDoc(draftRef, {
    annotations: updatedAnnotations,
  })

  return true
}
