<template>
    <div class="profile-card-wrapper">
        <div class="profile-card">
            <div class="profile-card-avatar">
                <img
                    v-if="cloudinaryUrl"
                    :src="cloudinaryUrl"
                    class="profile-image"
                    alt="Foto de perfil" />
                <div v-else class="profile-avatar">
                    <i class="pi pi-user"></i>
                </div>
                <div class="profile-photo-actions">
                    <input
                        ref="fileInput"
                        type="file"
                        accept="image/*"
                        style="display: none"
                        @change="onFileChange" />
                    <Button
                        class="photo-change-btn"
                        @click="triggerFileInput"
                        :disabled="isUploading">
                        <i v-if="!isUploading" class="pi pi-camera"></i>
                        <i v-else class="pi pi-spin pi-spinner"></i>
                        {{ isUploading ? 'Subiendo...' : 'Cambiar foto' }}
                    </Button>
                </div>
                <div
                    v-if="uploadError"
                    class="error-message"
                    style="margin-top: 0.5rem">
                    {{ uploadError }}
                </div>
            </div>
            <div class="profile-card-info">
                <h2>Información Personal</h2>
                <div class="profile-info-list">
                    <div class="info-row">
                        <span class="info-label">Nombre Completo</span>
                        <span class="info-value">{{
                            currentUser?.fullName || '-'
                        }}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Cédula</span>
                        <span class="info-value">{{
                            currentUser?.cedula || '-'
                        }}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Email</span>
                        <span class="info-value">{{
                            currentUser?.email || '-'
                        }}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Teléfono</span>
                        <span class="info-value">{{
                            currentUser?.phone || '-'
                        }}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Rol</span>
                        <span class="info-value">{{
                            currentUser?.role || '-'
                        }}</span>
                    </div>
                </div>
                <div class="profile-card-actions">
                    <Button
                        @click="openChangePasswordModal"
                        class="primary-button">
                        <i class="pi pi-lock"></i>
                        Cambiar Contraseña
                    </Button>
                </div>
            </div>
        </div>
        <Dialog
            v-model:visible="showPasswordModal"
            modal
            :header="'Cambiar Contraseña'"
            :style="{ width: '36rem', maxWidth: '98vw' }"
            @hide="closePasswordModal">
            <form class="dialog-content" @submit.prevent="changePassword">
                <div class="form-group">
                    <FormPassword
                        v-model="passwordForm.current"
                        label="Contraseña Actual"
                        placeholder="Ingresa tu contraseña actual"
                        autocomplete="current-password"
                        :error="inputErrors.current" />
                </div>
                <div class="form-group">
                    <FormPassword
                        v-model="passwordForm.new"
                        label="Nueva Contraseña"
                        placeholder="Ingresa la nueva contraseña"
                        autocomplete="new-password"
                        :error="inputErrors.new" />
                </div>
                <div class="form-group">
                    <FormPassword
                        v-model="passwordForm.confirm"
                        label="Confirmar Nueva Contraseña"
                        placeholder="Confirma la nueva contraseña"
                        autocomplete="new-password"
                        :error="inputErrors.confirm" />
                </div>
                <div class="dialog-actions">
                    <Button
                        @click="closePasswordModal"
                        class="cancel-form"
                        type="button">
                        Cancelar
                    </Button>
                    <Button
                        class="primary-button"
                        :disabled="passwordLoading"
                        type="submit">
                        Cambiar Contraseña
                    </Button>
                </div>
            </form>
        </Dialog>
    </div>
</template>

<script setup>
import {
    updatePassword,
    reauthenticateWithCredential,
    EmailAuthProvider,
    updateProfile,
} from 'firebase/auth';
import { ref, reactive, computed } from 'vue';
import { useAuth } from '@/composables/useAuth';
import { auth } from '@/firebase/config';
import Dialog from 'primevue/dialog';
import FormPassword from '@/components/forms/FormPassword.vue';
import { Button } from 'primevue';

import { useCloudinaryUpload } from '@/composables/useCloudinaryUpload';
import {
    doc,
    updateDoc,
    query,
    collection,
    where,
    getDocs,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import { useNotifications } from '@/composables/useNotifications';

const { user, refreshUser, getCurrentUser } = useAuth();
const { showSuccess, showError } = useNotifications();

const showPasswordModal = ref(false);
const passwordLoading = ref(false);
const passwordError = ref('');
const inputErrors = reactive({ current: '', new: '', confirm: '' });

const currentUser = computed(() => {
    return user.value;
});

const cloudinaryUrl = computed(() => {
    return currentUser.value?.image || '';
});

const passwordForm = reactive({
    current: '',
    new: '',
    confirm: '',
});

const { uploadImage, isUploading, uploadError } = useCloudinaryUpload();
const fileInput = ref(null);

function triggerFileInput() {
    if (fileInput.value) fileInput.value.click();
}

async function onFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
        const url = await uploadImage(file);

        if (auth.currentUser) {
            await updateProfile(auth.currentUser, { photoURL: url });

            const userQuery = query(
                collection(db, 'users'),
                where('uid', '==', auth.currentUser.uid)
            );
            const userSnapshot = await getDocs(userQuery);

            if (!userSnapshot.empty) {
                const userDoc = userSnapshot.docs[0];
                await updateDoc(doc(db, 'users', userDoc.id), {
                    image: url,
                });
            }

            await refreshUser();
        }

        showSuccess('Foto de perfil actualizada correctamente');
        console.log('Foto actualizada exitosamente');
    } catch (err) {
        console.error('Error al actualizar la foto:', err);
        showError('Error al actualizar la foto de perfil. Inténtalo de nuevo.');
    } finally {
        if (fileInput.value) fileInput.value.value = '';
    }
}

function openChangePasswordModal() {
    showPasswordModal.value = true;
    passwordError.value = '';
    Object.assign(passwordForm, { current: '', new: '', confirm: '' });
}

function closePasswordModal() {
    showPasswordModal.value = false;
    passwordError.value = '';
    Object.assign(passwordForm, { current: '', new: '', confirm: '' });
}

async function changePassword() {
    passwordError.value = '';
    inputErrors.current = '';
    inputErrors.new = '';
    inputErrors.confirm = '';

    let hasError = false;
    if (!passwordForm.current) {
        inputErrors.current = 'La contraseña actual es obligatoria';
        hasError = true;
    }
    if (!passwordForm.new) {
        inputErrors.new = 'La nueva contraseña es obligatoria';
        hasError = true;
    } else if (passwordForm.new.length < 6) {
        inputErrors.new =
            'La nueva contraseña debe tener al menos 6 caracteres';
        hasError = true;
    }
    if (!passwordForm.confirm) {
        inputErrors.confirm = 'Debes confirmar la nueva contraseña';
        hasError = true;
    } else if (passwordForm.new && passwordForm.new !== passwordForm.confirm) {
        inputErrors.confirm = 'Las nuevas contraseñas no coinciden';
        hasError = true;
    }
    if (hasError) return;

    passwordLoading.value = true;

    try {
        const user = auth.currentUser;
        if (!user || !user.email) {
            throw new Error('Usuario no autenticado');
        }

        const credential = EmailAuthProvider.credential(
            user.email,
            passwordForm.current
        );
        await reauthenticateWithCredential(user, credential);

        await updatePassword(user, passwordForm.new);

        closePasswordModal();
        await auth.signOut();
        window.location.href = '/login';
    } catch (error) {
        console.error('Error changing password:', error);

        if (
            error.code === 'auth/wrong-password' ||
            error.code === 'auth/invalid-credential'
        ) {
            inputErrors.current = 'La contraseña actual es incorrecta';
            passwordError.value = '';
        } else if (error.code === 'auth/weak-password') {
            inputErrors.new = 'La nueva contraseña es muy débil';
            passwordError.value = '';
        } else if (error.code === 'auth/requires-recent-login') {
            passwordError.value =
                'Debes iniciar sesión nuevamente para cambiar la contraseña';
        } else {
            passwordError.value = 'Error al cambiar la contraseña';
        }
    } finally {
        passwordLoading.value = false;
    }
}
</script>

<style scoped>
.dialog-actions {
    display: flex;
    flex-direction: row;
    gap: 1rem;
    margin-top: 1.5rem;
    justify-content: flex-end;
    flex-wrap: wrap;
}

@media (max-width: 700px) {
    :deep(.p-dialog) {
        width: 98vw !important;
        max-width: 98vw !important;
        min-width: unset !important;
    }
    .dialog-content {
        padding: 0.5rem 0.2rem;
    }
    .form-group {
        min-width: 0;
    }
    .dialog-actions {
        flex-direction: column;
        gap: 0.7rem;
        align-items: stretch;
    }
}

.profile-card-wrapper {
    min-height: 100vh;
    background: #f8fafc;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem;
}

.profile-card {
    background: #fff;
    border-radius: 18px;
    box-shadow: 0 4px 24px rgba(130, 33, 78, 0.1);
    padding: 2.5rem 2.5rem 2rem 2.5rem;
    max-width: 420px;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2rem;
    transition: max-width 0.2s, padding 0.2s;
}

.profile-card-avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: -70px;
    margin-bottom: 1rem;
    flex-direction: column;
}

.profile-photo-actions {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
}

.profile-image {
    width: 140px;
    height: 140px;
    border-radius: 50%;
    object-fit: cover;
    border: 4px solid #fff;
    box-shadow: 0 4px 16px rgba(130, 33, 78, 0.13);
    background: #f3f4f6;
}

.profile-avatar {
    width: 140px;
    height: 140px;
    border-radius: 50%;
    background: #f3f4f6;
    border: 4px solid #fff;
    box-shadow: 0 4px 16px rgba(130, 33, 78, 0.13);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 3rem;
    color: #6b7280;
}

.profile-card-info {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.profile-card-info h2 {
    color: #82214e;
    font-size: 1.3rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
}

.profile-info-list {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
    margin-bottom: 2rem;
}

.info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 0.7rem 1rem;
    background: #f9fafb;
    border-radius: 8px;
    border: 1px solid #f3f4f6;
}

.info-label {
    color: #6b7280;
    font-size: 0.98rem;
    font-weight: 500;
}

.info-value {
    color: #374151;
    font-size: 1rem;
    font-weight: 600;
}

.profile-card-actions {
    width: 100%;
    display: flex;
    justify-content: center;
}

.btn {
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.95rem;
    cursor: pointer;
    border: none;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.btn-primary {
    background: #82214e;
    color: white;
}

.btn-primary:hover:not(:disabled) {
    background: #6b1d3f;
}

.btn-secondary {
    background: #f3f4f6 !important;
    color: #374151 !important;
}

.btn-secondary:hover {
    background: #e5e7eb;
}

.photo-change-btn {
    background: #82214e !important;
    color: white !important;
    border: none !important;
    padding: 0.6rem 1.2rem !important;
    border-radius: 8px !important;
    font-size: 0.9rem !important;
    font-weight: 500 !important;
    margin-top: 0.5rem !important;
    display: flex !important;
    align-items: center !important;
    gap: 0.5rem !important;
    transition: background 0.2s ease !important;
}

.photo-change-btn:hover:not(:disabled) {
    background: #6b1d3f !important;
}

.photo-change-btn:disabled {
    opacity: 0.7 !important;
    cursor: not-allowed !important;
}

.btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.modal-content {
    background: white;
    border-radius: 12px;
    width: 90%;
    max-width: 500px;
    max-height: 90vh;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal-header {
    padding: 1.5rem;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-header h3 {
    margin: 0;
    color: #1f2937;
    font-size: 1.25rem;
    font-weight: 600;
}

.btn-close {
    background: none;
    border: none;
    color: #6b7280;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 6px;
    transition: background-color 0.2s ease;
}

.btn-close:hover {
    background: #f3f4f6;
}

.modal-body {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.modal-footer {
    padding: 1.5rem;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
}

.error-message {
    color: #dc2626;
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 6px;
    padding: 0.75rem;
    font-size: 0.875rem;
}

@media (max-width: 900px) {
    .profile-card {
        max-width: 98vw;
        padding: 1.5rem 0.7rem 1.2rem 0.7rem;
    }
}

@media (max-width: 600px) {
    .profile-card {
        padding: 1rem 0.2rem 1rem 0.2rem;
        max-width: 100vw;
        border-radius: 0;
        box-shadow: 0 2px 8px rgba(130, 33, 78, 0.08);
    }
    .profile-card-avatar {
        margin-top: -30px;
    }
    .profile-image,
    .profile-avatar {
        width: 70px;
        height: 70px;
        font-size: 1.3rem;
    }
    .profile-info-list {
        gap: 0.5rem;
    }
    .info-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.2rem;
        padding: 0.5rem 0.5rem;
        font-size: 0.98rem;
    }
    .profile-card-info h2 {
        font-size: 1.1rem;
        margin-bottom: 1rem;
    }
}
</style>
