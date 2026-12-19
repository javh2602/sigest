<template>
    <div class="topic-view">
        <PageHeader title="DEFENSA PÚBLICA" :breadcrumb="breadcrumbItems" />
        <Card>
            <template #content>
                <div class="topic-content">
                    <template v-if="isLoadingPublicDefense || isInitializing">
                        <div class="loading-content">
                            <i class="pi pi-spin pi-spinner"></i>
                            {{
                                isInitializing
                                    ? 'Inicializando defensa pública...'
                                    : 'Cargando...'
                            }}
                        </div>
                    </template>
                    <template v-else-if="!publicDefenseData">
                        <div class="no-topic-section">
                            <h3>Error al cargar defensa pública</h3>
                            <p>
                                No se pudo cargar o crear tu registro de defensa
                                pública. Por favor, contacta al administrador.
                            </p>
                        </div>
                    </template>
                    <template v-else>
                        <div class="topic-layout">
                            <h3 class="topic-title">
                                {{ publicDefenseData.topicTitle }}
                            </h3>

                            <div class="profile-info-grid">
                                <div class="profile-info-item">
                                    <strong>Estudiante:</strong>
                                    {{ publicDefenseData.fullName }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Carrera:</strong>
                                    {{ publicDefenseData.career }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Modalidad:</strong>
                                    {{ publicDefenseData.modalidad }}
                                </div>
                                <div class="profile-info-item">
                                    <strong>Tutor:</strong>
                                    {{
                                        publicDefenseData.tutor || 'No asignado'
                                    }}
                                </div>
                                <div
                                    v-if="publicDefenseData.tribunal1"
                                    class="profile-info-item">
                                    <strong>Tribunal 1:</strong>
                                    {{ publicDefenseData.tribunal1 }}
                                </div>
                                <div
                                    v-if="publicDefenseData.tribunal2"
                                    class="profile-info-item">
                                    <strong>Tribunal 2:</strong>
                                    {{ publicDefenseData.tribunal2 }}
                                </div>
                            </div>

                            <div class="approval-status-section">
                                <h4>Estado de Defensa</h4>
                                <div class="approval-status-grid">
                                    <div class="approval-item">
                                        <span class="approval-label"
                                            >Estado:</span
                                        >
                                        <span
                                            class="approval-status"
                                            :class="
                                                getDefenseStatusClass(
                                                    publicDefenseData.status
                                                )
                                            ">
                                            {{
                                                getDefenseStatusText(
                                                    publicDefenseData.status
                                                )
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <p
                                v-if="
                                    !hasAllInitialDocuments && !hasActaDefensa
                                "
                                class="info-message">
                                <i class="pi pi-info-circle"></i>
                                Debes subir 4 documentos: Carta de Aprobación
                                del Tutor, Carta de Aprobación del Tribunal 1,
                                Carta de Aprobación del Tribunal 2 y Formulario
                                4.
                            </p>

                            <p
                                v-if="
                                    hasAllInitialDocuments &&
                                    !hasFase2Complete &&
                                    !hasActaDefensa
                                "
                                class="info-message">
                                <i class="pi pi-info-circle"></i>
                                ¡Excelente! Ahora debes subir 3 documentos
                                adicionales: Documento Final, Carta de
                                Suficiencia y Formulario 4 Final.
                            </p>

                            <div
                                v-if="!hasActaDefensa"
                                class="documents-section">
                                <h4>Documentos</h4>
                                <div class="documents-grid">
                                    <div
                                        v-if="
                                            publicDefenseData.cartaAprobacionTutorUrl
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument('cartaAprobacionTutor')
                                        "
                                        v-tooltip="
                                            'Ver carta de aprobación del tutor'
                                        "
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta Ap. Documento Final</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Carta Ap. Documento Final"
                                            class="p-button button-form"
                                            @click="
                                                showCartaTutorModal = true
                                            " />
                                    </div>

                                    <div
                                        v-if="
                                            publicDefenseData.cartaAprobacionTribunal1Url
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument(
                                                'cartaAprobacionTribunal1'
                                            )
                                        "
                                        v-tooltip="
                                            'Ver carta de aprobación tribunal 1'
                                        "
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta Aprobación T1</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Carta Aprobación T1"
                                            class="p-button button-form"
                                            @click="
                                                showCartaTribunal1Modal = true
                                            " />
                                    </div>

                                    <div
                                        v-if="
                                            publicDefenseData.cartaAprobacionTribunal2Url
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument(
                                                'cartaAprobacionTribunal2'
                                            )
                                        "
                                        v-tooltip="
                                            'Ver carta de aprobación tribunal 2'
                                        "
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta Aprobación T2</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Carta Aprobación T2"
                                            class="p-button button-form"
                                            @click="
                                                showCartaTribunal2Modal = true
                                            " />
                                    </div>

                                    <div
                                        v-if="publicDefenseData.formulario4Url"
                                        class="document-item"
                                        @click="viewDocument('formulario4')"
                                        v-tooltip="'Ver formulario 4'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Formulario 4</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Formulario 4"
                                            class="p-button button-form"
                                            @click="
                                                showFormulario4Modal = true
                                            " />
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="hasAllInitialDocuments && !hasActaDefensa"
                                class="documents-section">
                                <h4>Documentos</h4>

                                <div class="documents-grid">
                                    <div
                                        v-if="
                                            publicDefenseData.documentoFinalUrl
                                        "
                                        class="document-item"
                                        @click="viewDocument('documentoFinal')"
                                        v-tooltip="'Ver documento final'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Documento Final</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Documento Final"
                                            class="p-button button-form"
                                            @click="
                                                showDocumentoFinalModal = true
                                            " />
                                    </div>

                                    <div
                                        v-if="
                                            publicDefenseData.cartaSuficienciaUrl
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument('cartaSuficiencia')
                                        "
                                        v-tooltip="'Ver carta de suficiencia'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Carta de Suficiencia</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Carta de Suficiencia"
                                            class="p-button button-form"
                                            @click="
                                                showCartaSuficienciaModal = true
                                            " />
                                    </div>

                                    <div
                                        v-if="
                                            publicDefenseData.formulario4FinalUrl
                                        "
                                        class="document-item"
                                        @click="
                                            viewDocument('formulario4Final')
                                        "
                                        v-tooltip="'Ver formulario 4 final'"
                                        style="cursor: pointer">
                                        <div class="document-info">
                                            <i
                                                class="pi pi-file-pdf document-icon"></i>
                                            <span class="document-name"
                                                >Formulario 4 (Final)</span
                                            >
                                        </div>
                                    </div>
                                    <div v-else class="document-item">
                                        <Button
                                            icon="pi pi-upload"
                                            label="Subir Formulario 4 Final"
                                            class="p-button button-form"
                                            @click="
                                                showFormulario4FinalModal = true
                                            " />
                                    </div>
                                </div>
                            </div>

                            <div
                                v-if="hasFase2Complete && !hasActaDefensa"
                                class="notification-section">
                                <h4>Notificar a Secretaria</h4>
                                <p class="section-description">
                                    Has completado todos los documentos
                                    requeridos. Notifica a la secretaria para
                                    que suba el acta de defensa pública.
                                </p>
                                <div class="notification-content">
                                    <div class="secretaria-info">
                                        <p>
                                            <strong>Secretaria:</strong>
                                            {{
                                                secretariaName || 'Cargando...'
                                            }}
                                        </p>
                                        <p>
                                            <strong>Correo:</strong>
                                            {{
                                                secretariaEmail ||
                                                'No disponible'
                                            }}
                                        </p>
                                    </div>
                                    <Button
                                        label="Enviar Notificación"
                                        icon="pi pi-envelope"
                                        class="primary-button notify-btn"
                                        @click="sendNotificationEmail" />
                                </div>
                            </div>

                            <div v-if="hasActaDefensa">
                                <div class="documents-section">
                                    <h4>Documentos</h4>
                                    <div class="documents-grid">
                                        <div
                                            v-if="
                                                publicDefenseData.cartaAprobacionTutorUrl
                                            "
                                            class="document-item"
                                            @click="
                                                viewDocument(
                                                    'cartaAprobacionTutor'
                                                )
                                            "
                                            v-tooltip="
                                                'Ver carta de aprobación de tutor'
                                            "
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Carta Aprobación
                                                    Tutor</span
                                                >
                                            </div>
                                        </div>

                                        <div
                                            v-if="
                                                publicDefenseData.cartaAprobacionTribunal1Url
                                            "
                                            class="document-item"
                                            @click="
                                                viewDocument(
                                                    'cartaAprobacionTribunal1'
                                                )
                                            "
                                            v-tooltip="
                                                'Ver carta de aprobación de tribunal 1'
                                            "
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Carta Aprobación Tribunal
                                                    1</span
                                                >
                                            </div>
                                        </div>

                                        <div
                                            v-if="
                                                publicDefenseData.cartaAprobacionTribunal2Url
                                            "
                                            class="document-item"
                                            @click="
                                                viewDocument(
                                                    'cartaAprobacionTribunal2'
                                                )
                                            "
                                            v-tooltip="
                                                'Ver carta de aprobación de tribunal 2'
                                            "
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Carta Aprobación Tribunal
                                                    2</span
                                                >
                                            </div>
                                        </div>

                                        <div
                                            v-if="
                                                publicDefenseData.formulario4Url
                                            "
                                            class="document-item"
                                            @click="viewDocument('formulario4')"
                                            v-tooltip="'Ver formulario 4'"
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Formulario 4</span
                                                >
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="documents-section">
                                    <h4>Documentos</h4>
                                    <div class="documents-grid">
                                        <div
                                            v-if="
                                                publicDefenseData.documentoFinalUrl
                                            "
                                            class="document-item"
                                            @click="
                                                viewDocument('documentoFinal')
                                            "
                                            v-tooltip="'Ver documento final'"
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Documento Final</span
                                                >
                                            </div>
                                        </div>

                                        <div
                                            v-if="
                                                publicDefenseData.cartaSuficienciaUrl
                                            "
                                            class="document-item"
                                            @click="
                                                viewDocument('cartaSuficiencia')
                                            "
                                            v-tooltip="
                                                'Ver carta de suficiencia'
                                            "
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Carta de Suficiencia</span
                                                >
                                            </div>
                                        </div>

                                        <div
                                            v-if="
                                                publicDefenseData.formulario4FinalUrl
                                            "
                                            class="document-item"
                                            @click="
                                                viewDocument('formulario4Final')
                                            "
                                            v-tooltip="'Ver formulario 4 final'"
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Formulario 4 (Final)</span
                                                >
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="documents-section">
                                    <h4>Acta de Defensa Pública</h4>
                                    <div class="documents-grid">
                                        <div
                                            v-if="
                                                publicDefenseData.actaDefensaPublicaUrl
                                            "
                                            class="document-item"
                                            @click="viewDocument('actaDefensa')"
                                            v-tooltip="
                                                'Ver acta de defensa pública'
                                            "
                                            style="cursor: pointer">
                                            <div class="document-info">
                                                <i
                                                    class="pi pi-file-pdf document-icon"></i>
                                                <span class="document-name"
                                                    >Acta de Defensa
                                                    Pública</span
                                                >
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div v-if="hasActaDefensa" class="approved-message">
                                <div class="success-icon">
                                    <i class="pi pi-check-circle"></i>
                                </div>
                                <p>
                                    <strong
                                        >Proceso de Defensa Pública
                                        Completado</strong
                                    ><br />
                                    Has completado exitosamente todos los pasos
                                    de la defensa pública.
                                </p>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </Card>

        <Dialog
            v-model:visible="showCartaTutorModal"
            modal
            header="Subir Carta de Aprobación del Tutor"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showCartaTutorModal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la carta de aprobación firmada por tu tutor en formato
                    PDF.
                </p>
                <div class="form-field">
                    <label for="cartaTutorFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="cartaTutorFile"
                            type="file"
                            accept="application/pdf"
                            @change="onCartaTutorFileSelected"
                            ref="cartaTutorFileInput" />
                        <span
                            v-if="selectedCartaTutorFile"
                            class="file-name-display"
                            >{{ selectedCartaTutorFile.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showCartaTutorModal = false"
                        :disabled="isUploadingCartaTutor" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadCartaTutor"
                        :disabled="
                            !selectedCartaTutorFile || isUploadingCartaTutor
                        "
                        :loading="isUploadingCartaTutor" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showCartaTribunal1Modal"
            modal
            header="Subir Carta de Aprobación del Tribunal 1"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showCartaTribunal1Modal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la carta de aprobación firmada por el Tribunal 1 en
                    formato PDF.
                </p>
                <div class="form-field">
                    <label for="cartaTribunal1File">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="cartaTribunal1File"
                            type="file"
                            accept="application/pdf"
                            @change="onCartaTribunal1FileSelected"
                            ref="cartaTribunal1FileInput" />
                        <span
                            v-if="selectedCartaTribunal1File"
                            class="file-name-display"
                            >{{ selectedCartaTribunal1File.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showCartaTribunal1Modal = false"
                        :disabled="isUploadingCartaTribunal1" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadCartaTribunal1"
                        :disabled="
                            !selectedCartaTribunal1File ||
                            isUploadingCartaTribunal1
                        "
                        :loading="isUploadingCartaTribunal1" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showCartaTribunal2Modal"
            modal
            header="Subir Carta de Aprobación del Tribunal 2"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showCartaTribunal2Modal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la carta de aprobación firmada por el Tribunal 2 en
                    formato PDF.
                </p>
                <div class="form-field">
                    <label for="cartaTribunal2File">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="cartaTribunal2File"
                            type="file"
                            accept="application/pdf"
                            @change="onCartaTribunal2FileSelected"
                            ref="cartaTribunal2FileInput" />
                        <span
                            v-if="selectedCartaTribunal2File"
                            class="file-name-display"
                            >{{ selectedCartaTribunal2File.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showCartaTribunal2Modal = false"
                        :disabled="isUploadingCartaTribunal2" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadCartaTribunal2"
                        :disabled="
                            !selectedCartaTribunal2File ||
                            isUploadingCartaTribunal2
                        "
                        :loading="isUploadingCartaTribunal2" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showFormulario4Modal"
            modal
            header="Subir Formulario 4"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showFormulario4Modal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube el formulario 4 en formato PDF.
                </p>
                <div class="form-field">
                    <label for="formulario4File">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="formulario4File"
                            type="file"
                            accept="application/pdf"
                            @change="onFormulario4FileSelected"
                            ref="formulario4FileInput" />
                        <span
                            v-if="selectedFormulario4File"
                            class="file-name-display"
                            >{{ selectedFormulario4File.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showFormulario4Modal = false"
                        :disabled="isUploadingFormulario4" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadFormulario4"
                        :disabled="
                            !selectedFormulario4File || isUploadingFormulario4
                        "
                        :loading="isUploadingFormulario4" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showDocumentoFinalModal"
            modal
            header="Subir Documento Final"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showDocumentoFinalModal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube tu documento final en formato PDF.
                </p>
                <div class="form-field">
                    <label for="documentoFinalFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="documentoFinalFile"
                            type="file"
                            accept="application/pdf"
                            @change="onDocumentoFinalFileSelected"
                            ref="documentoFinalFileInput" />
                        <span
                            v-if="selectedDocumentoFinalFile"
                            class="file-name-display"
                            >{{ selectedDocumentoFinalFile.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showDocumentoFinalModal = false"
                        :disabled="isUploadingDocumentoFinal" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadDocumentoFinal"
                        :disabled="
                            !selectedDocumentoFinalFile ||
                            isUploadingDocumentoFinal
                        "
                        :loading="isUploadingDocumentoFinal" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showCartaSuficienciaModal"
            modal
            header="Subir Carta de Suficiencia"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showCartaSuficienciaModal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube la carta de suficiencia en formato PDF.
                </p>
                <div class="form-field">
                    <label for="cartaSuficienciaFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="cartaSuficienciaFile"
                            type="file"
                            accept="application/pdf"
                            @change="onCartaSuficienciaFileSelected"
                            ref="cartaSuficienciaFileInput" />
                        <span
                            v-if="selectedCartaSuficienciaFile"
                            class="file-name-display"
                            >{{ selectedCartaSuficienciaFile.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showCartaSuficienciaModal = false"
                        :disabled="isUploadingCartaSuficiencia" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadCartaSuficiencia"
                        :disabled="
                            !selectedCartaSuficienciaFile ||
                            isUploadingCartaSuficiencia
                        "
                        :loading="isUploadingCartaSuficiencia" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showFormulario4FinalModal"
            modal
            header="Subir Formulario 4 Final"
            :style="{ width: '32rem', maxWidth: '98vw' }"
            @hide="() => (showFormulario4FinalModal = false)">
            <div class="carta-upload-form">
                <p class="form-description">
                    Sube el formulario 4 final en formato PDF.
                </p>
                <div class="form-field">
                    <label for="formulario4FinalFile">Archivo PDF:</label>
                    <div class="file-input-row">
                        <input
                            id="formulario4FinalFile"
                            type="file"
                            accept="application/pdf"
                            @change="onFormulario4FinalFileSelected"
                            ref="formulario4FinalFileInput" />
                        <span
                            v-if="selectedFormulario4FinalFile"
                            class="file-name-display"
                            >{{ selectedFormulario4FinalFile.name }}</span
                        >
                    </div>
                </div>
                <div class="form-actions">
                    <Button
                        label="Cancelar"
                        class="cancel-form"
                        @click="showFormulario4FinalModal = false"
                        :disabled="isUploadingFormulario4Final" />
                    <Button
                        label="Subir"
                        class="button-form"
                        @click="handleUploadFormulario4Final"
                        :disabled="
                            !selectedFormulario4FinalFile ||
                            isUploadingFormulario4Final
                        "
                        :loading="isUploadingFormulario4Final" />
                </div>
            </div>
        </Dialog>

        <Dialog
            v-model:visible="showSimplePdfModal"
            modal
            header="Visualizar Documento"
            :style="{ width: '95vw', height: '95vh' }"
            :contentStyle="{ height: '90vh', padding: '0', overflow: 'hidden' }"
            :headerStyle="{ position: 'relative', zIndex: '1001' }"
            maximizable
            @hide="closeSimplePdfModal">
            <SimplePdfViewer
                v-if="simplePdfModal.url"
                :pdfUrl="simplePdfModal.url" />
        </Dialog>
    </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import Card from 'primevue/card';
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import Tooltip from 'primevue/tooltip';
import PageHeader from '@/components/ui/PageHeader.vue';
import SimplePdfViewer from '@/components/ui/SimplePdfViewer.vue';
import { useStudentPublicDefense } from '@/composables/usePublicDefense';
import { useFirebaseStorage } from '@/composables/useFirebaseStorage';
import { useNotifications } from '@/composables/useNotifications';
import { getUsersByRole } from '@/services/userService';
import {
    collection,
    query,
    where,
    getDocs,
    doc,
    updateDoc,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import { useQueryClient } from '@tanstack/vue-query';

const { showSuccess, showError } = useNotifications();
const { uploadFile, getPublicUrl } = useFirebaseStorage();
const queryClient = useQueryClient();
const studentId = sessionStorage.getItem('userId');
const breadcrumbItems = [{ label: 'Defensa Pública' }];

const {
    publicDefense: publicDefenseData,
    isLoadingPublicDefense,
    createDefense,
    refetchPublicDefense,
} = useStudentPublicDefense(studentId);

const isInitializing = ref(false);

const showCartaTutorModal = ref(false);
const showCartaTribunal1Modal = ref(false);
const showCartaTribunal2Modal = ref(false);
const showFormulario4Modal = ref(false);

const showDocumentoFinalModal = ref(false);
const showCartaSuficienciaModal = ref(false);
const showFormulario4FinalModal = ref(false);

const selectedCartaTutorFile = ref(null);
const selectedCartaTribunal1File = ref(null);
const selectedCartaTribunal2File = ref(null);
const selectedFormulario4File = ref(null);

const selectedDocumentoFinalFile = ref(null);
const selectedCartaSuficienciaFile = ref(null);
const selectedFormulario4FinalFile = ref(null);

const cartaTutorFileInput = ref(null);
const cartaTribunal1FileInput = ref(null);
const cartaTribunal2FileInput = ref(null);
const formulario4FileInput = ref(null);

const documentoFinalFileInput = ref(null);
const cartaSuficienciaFileInput = ref(null);
const formulario4FinalFileInput = ref(null);

const isUploadingCartaTutor = ref(false);
const isUploadingCartaTribunal1 = ref(false);
const isUploadingCartaTribunal2 = ref(false);
const isUploadingFormulario4 = ref(false);

const isUploadingDocumentoFinal = ref(false);
const isUploadingCartaSuficiencia = ref(false);
const isUploadingFormulario4Final = ref(false);

const showSimplePdfModal = ref(false);
const simplePdfModal = ref({ visible: false, url: '' });

const secretariaName = ref('');
const secretariaEmail = ref('');

const hasAllInitialDocuments = computed(() => {
    return (
        publicDefenseData.value?.cartaAprobacionTutorUrl &&
        publicDefenseData.value?.cartaAprobacionTribunal1Url &&
        publicDefenseData.value?.cartaAprobacionTribunal2Url &&
        publicDefenseData.value?.formulario4Url
    );
});

const hasFase2Complete = computed(() => {
    return (
        hasAllInitialDocuments.value &&
        publicDefenseData.value?.documentoFinalUrl &&
        publicDefenseData.value?.cartaSuficienciaUrl &&
        publicDefenseData.value?.formulario4FinalUrl
    );
});

const hasActaDefensa = computed(() => {
    return !!publicDefenseData.value?.actaDefensaPublicaUrl;
});

const initializePublicDefense = async () => {
    if (isInitializing.value || publicDefenseData.value) return;
    isInitializing.value = true;
    try {
        const tribunalsRef = collection(db, 'profileTribunals');
        const q = query(
            tribunalsRef,
            where('studentId', '==', studentId),
            where('status', '==', 'active')
        );
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
            showError('No se encontró tu registro de tribunal');
            return;
        }
        const tribunalData = querySnapshot.docs[0].data();
        await createDefense({
            studentId,
            topicTitle: tribunalData.topicTitle || '',
            fullName: tribunalData.fullName || '',
            career: tribunalData.career || '',
            modalidad: tribunalData.modalidad || '',
            tutor: tribunalData.tutor || '',
            tutorId: tribunalData.tutorId || '',
            tribunal1: tribunalData.tribunal1 || '',
            tribunal2: tribunalData.tribunal2 || '',
            status: 'pending',
            cartaAprobacionTutorUrl: null,
            cartaAprobacionTribunal1Url: null,
            cartaAprobacionTribunal2Url: null,
            formulario4Url: null,
            documentoFinalUrl: null,
            cartaSuficienciaUrl: null,
            formulario4FinalUrl: null,
            actaDefensaPublicaUrl: null,
        });
        await refetchPublicDefense();
        showSuccess('Registro de defensa pública creado exitosamente');
    } catch (error) {
        showError('Error al inicializar la defensa pública');
    } finally {
        isInitializing.value = false;
    }
};

watch(
    [isLoadingPublicDefense, publicDefenseData],
    async ([loading, data]) => {
        if (!loading && !data && !isInitializing.value)
            await initializePublicDefense();
    },
    { immediate: true }
);

const loadSecretaria = async () => {
    try {
        const secretarias = await getUsersByRole('Secretaria');
        const secretariaActiva = secretarias.find((s) => s.active === true);
        if (secretariaActiva) {
            secretariaEmail.value = secretariaActiva.email;
            secretariaName.value = secretariaActiva.fullName;
        }
    } catch (error) {
        console.error('Error cargando secretaria:', error);
    }
};

const sendNotificationEmail = () => {
    try {
        const outlookUrl = 'https://outlook.office365.com/mail/inbox';
        window.open(outlookUrl, '_blank');
        showSuccess('Redirigiendo a Outlook para notificar a la Secretaria...');
    } catch (error) {
        console.error('Error al abrir Outlook:', error);
        showError('Error al abrir Outlook');
    }
};

const getDefenseStatusClass = (status) => {
    switch (status) {
        case 'defended':
            return 'approved';
        case 'pending':
        default:
            return 'pending';
    }
};

const getDefenseStatusText = (status) => {
    switch (status) {
        case 'defended':
            return 'Defendido';
        case 'pending':
        default:
            return 'Pendiente';
    }
};

function isPdfFile(file) {
    if (!file) return false;
    const validTypes = ['application/pdf'];
    const fileExtension = file.name
        .toLowerCase()
        .slice(file.name.lastIndexOf('.'));
    return validTypes.includes(file.type) || fileExtension === '.pdf';
}

function onCartaTutorFileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedCartaTutorFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedCartaTutorFile.value = null;
        event.target.value = '';
    }
}

function onCartaTribunal1FileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedCartaTribunal1File.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedCartaTribunal1File.value = null;
        event.target.value = '';
    }
}

function onCartaTribunal2FileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedCartaTribunal2File.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedCartaTribunal2File.value = null;
        event.target.value = '';
    }
}

function onFormulario4FileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedFormulario4File.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedFormulario4File.value = null;
        event.target.value = '';
    }
}

function onDocumentoFinalFileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedDocumentoFinalFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedDocumentoFinalFile.value = null;
        event.target.value = '';
    }
}

function onCartaSuficienciaFileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedCartaSuficienciaFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedCartaSuficienciaFile.value = null;
        event.target.value = '';
    }
}

function onFormulario4FinalFileSelected(event) {
    const file = event.target.files[0];
    if (file && isPdfFile(file)) {
        selectedFormulario4FinalFile.value = file;
    } else if (file) {
        showError('Solo se permiten archivos PDF');
        selectedFormulario4FinalFile.value = null;
        event.target.value = '';
    }
}

async function handleUploadCartaTutor() {
    if (!selectedCartaTutorFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingCartaTutor.value = true;

    try {
        const fileName = `${Date.now()}_carta_tutor_${
            selectedCartaTutorFile.value.name
        }`;
        const filePath = `public-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedCartaTutorFile.value
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'publicDefenses',
            publicDefenseData.value.id
        );
        await updateDoc(defenseRef, {
            cartaAprobacionTutorUrl: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentPublicDefense',
            studentId,
        ]);

        showSuccess('Carta de aprobación del tutor subida exitosamente');
        showCartaTutorModal.value = false;
        selectedCartaTutorFile.value = null;
        if (cartaTutorFileInput.value) {
            cartaTutorFileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir carta de tutor:', error);
        showError('Error al subir la carta de aprobación del tutor');
    } finally {
        isUploadingCartaTutor.value = false;
    }
}

async function handleUploadCartaTribunal1() {
    if (!selectedCartaTribunal1File.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingCartaTribunal1.value = true;

    try {
        const fileName = `${Date.now()}_carta_tribunal1_${
            selectedCartaTribunal1File.value.name
        }`;
        const filePath = `public-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedCartaTribunal1File.value
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'publicDefenses',
            publicDefenseData.value.id
        );
        await updateDoc(defenseRef, {
            cartaAprobacionTribunal1Url: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentPublicDefense',
            studentId,
        ]);

        showSuccess('Carta de aprobación del Tribunal 1 subida exitosamente');
        showCartaTribunal1Modal.value = false;
        selectedCartaTribunal1File.value = null;
        if (cartaTribunal1FileInput.value) {
            cartaTribunal1FileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir carta de tribunal 1:', error);
        showError('Error al subir la carta de aprobación del Tribunal 1');
    } finally {
        isUploadingCartaTribunal1.value = false;
    }
}

async function handleUploadCartaTribunal2() {
    if (!selectedCartaTribunal2File.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingCartaTribunal2.value = true;

    try {
        const fileName = `${Date.now()}_carta_tribunal2_${
            selectedCartaTribunal2File.value.name
        }`;
        const filePath = `public-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedCartaTribunal2File.value
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'publicDefenses',
            publicDefenseData.value.id
        );
        await updateDoc(defenseRef, {
            cartaAprobacionTribunal2Url: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentPublicDefense',
            studentId,
        ]);

        showSuccess('Carta de aprobación del Tribunal 2 subida exitosamente');
        showCartaTribunal2Modal.value = false;
        selectedCartaTribunal2File.value = null;
        if (cartaTribunal2FileInput.value) {
            cartaTribunal2FileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir carta de tribunal 2:', error);
        showError('Error al subir la carta de aprobación del Tribunal 2');
    } finally {
        isUploadingCartaTribunal2.value = false;
    }
}

async function handleUploadFormulario4() {
    if (!selectedFormulario4File.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingFormulario4.value = true;

    try {
        const fileName = `${Date.now()}_formulario4_${
            selectedFormulario4File.value.name
        }`;
        const filePath = `public-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedFormulario4File.value
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'publicDefenses',
            publicDefenseData.value.id
        );
        await updateDoc(defenseRef, {
            formulario4Url: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentPublicDefense',
            studentId,
        ]);

        showSuccess('Formulario 4 subido exitosamente');
        showFormulario4Modal.value = false;
        selectedFormulario4File.value = null;
        if (formulario4FileInput.value) {
            formulario4FileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir formulario 4:', error);
        showError('Error al subir el formulario 4');
    } finally {
        isUploadingFormulario4.value = false;
    }
}

async function handleUploadDocumentoFinal() {
    if (!selectedDocumentoFinalFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingDocumentoFinal.value = true;

    try {
        const fileName = `${Date.now()}_documento_final_${
            selectedDocumentoFinalFile.value.name
        }`;
        const filePath = `public-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedDocumentoFinalFile.value
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'publicDefenses',
            publicDefenseData.value.id
        );
        await updateDoc(defenseRef, {
            documentoFinalUrl: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentPublicDefense',
            studentId,
        ]);

        showSuccess('Documento final subido exitosamente');
        showDocumentoFinalModal.value = false;
        selectedDocumentoFinalFile.value = null;
        if (documentoFinalFileInput.value) {
            documentoFinalFileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir documento final:', error);
        showError('Error al subir el documento final');
    } finally {
        isUploadingDocumentoFinal.value = false;
    }
}

async function handleUploadCartaSuficiencia() {
    if (!selectedCartaSuficienciaFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingCartaSuficiencia.value = true;

    try {
        const fileName = `${Date.now()}_carta_suficiencia_${
            selectedCartaSuficienciaFile.value.name
        }`;
        const filePath = `public-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedCartaSuficienciaFile.value
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'publicDefenses',
            publicDefenseData.value.id
        );
        await updateDoc(defenseRef, {
            cartaSuficienciaUrl: fileUrl,
        });

        await queryClient.invalidateQueries([
            'studentPublicDefense',
            studentId,
        ]);

        showSuccess('Carta de suficiencia subida exitosamente');
        showCartaSuficienciaModal.value = false;
        selectedCartaSuficienciaFile.value = null;
        if (cartaSuficienciaFileInput.value) {
            cartaSuficienciaFileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir carta de suficiencia:', error);
        showError('Error al subir la carta de suficiencia');
    } finally {
        isUploadingCartaSuficiencia.value = false;
    }
}

async function handleUploadFormulario4Final() {
    if (!selectedFormulario4FinalFile.value) {
        showError('Por favor selecciona un archivo');
        return;
    }

    isUploadingFormulario4Final.value = true;

    try {
        const fileName = `${Date.now()}_formulario4_final_${
            selectedFormulario4FinalFile.value.name
        }`;
        const filePath = `public-defenses/${fileName}`;

        const uploadResult = await uploadFile(
            filePath,
            selectedFormulario4FinalFile.value
        );
        const fileUrl = await getPublicUrl(uploadResult.path);

        const defenseRef = doc(
            db,
            'publicDefenses',
            publicDefenseData.value.id
        );
        await updateDoc(defenseRef, {
            formulario4FinalUrl: fileUrl,
            status: 'pending',
        });

        await queryClient.invalidateQueries([
            'studentPublicDefense',
            studentId,
        ]);

        showSuccess(
            'Formulario 4 final subido exitosamente. Ahora puedes notificar a la secretaria.'
        );
        showFormulario4FinalModal.value = false;
        selectedFormulario4FinalFile.value = null;
        if (formulario4FinalFileInput.value) {
            formulario4FinalFileInput.value.value = '';
        }
    } catch (error) {
        console.error('Error al subir formulario 4 final:', error);
        showError('Error al subir el formulario 4 final');
    } finally {
        isUploadingFormulario4Final.value = false;
    }
}

function viewDocument(type) {
    let url = '';
    switch (type) {
        case 'cartaAprobacionTutor':
            url = publicDefenseData.value.cartaAprobacionTutorUrl;
            break;
        case 'cartaAprobacionTribunal1':
            url = publicDefenseData.value.cartaAprobacionTribunal1Url;
            break;
        case 'cartaAprobacionTribunal2':
            url = publicDefenseData.value.cartaAprobacionTribunal2Url;
            break;
        case 'formulario4':
            url = publicDefenseData.value.formulario4Url;
            break;
        case 'documentoFinal':
            url = publicDefenseData.value.documentoFinalUrl;
            break;
        case 'cartaSuficiencia':
            url = publicDefenseData.value.cartaSuficienciaUrl;
            break;
        case 'formulario4Final':
            url = publicDefenseData.value.formulario4FinalUrl;
            break;
        case 'actaDefensa':
            url = publicDefenseData.value.actaDefensaPublicaUrl;
            break;
    }

    if (!url) {
        showError('No hay documento disponible');
        return;
    }

    simplePdfModal.value = {
        visible: true,
        url,
    };
    showSimplePdfModal.value = true;
}

function closeSimplePdfModal() {
    simplePdfModal.value = {
        visible: false,
        url: '',
    };
    showSimplePdfModal.value = false;
}

loadSecretaria();
</script>

<style scoped>
.topic-view {
    width: 100%;
}

.loading-content {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 3rem;
    font-size: 1.2rem;
    color: #6b7280;
    gap: 1rem;
}

.no-topic-section {
    text-align: center;
    padding: 3rem 1rem;
}

.no-topic-section h3 {
    color: #374151;
    margin-bottom: 1rem;
}

.no-topic-section p {
    color: #6b7280;
    font-size: 1.1rem;
}

.topic-content {
    padding: 0.5rem;
}

.topic-layout {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.topic-title {
    color: var(--primary-color);
    font-size: 1.8rem;
    margin-bottom: 1rem;
    font-weight: 700;
    text-align: center;
}

.profile-info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
    padding: 1.5rem;
    background-color: #f9fafb;
    border-radius: 12px;
}

.profile-info-item {
    font-size: 1.08rem;
    color: #374151;
}

.profile-info-item strong {
    color: #1f2937;
    font-weight: 600;
}

.approval-status-section {
    margin-bottom: 2rem;
}

.approval-status-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.approval-status-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.approval-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    background-color: #f9fafb;
    border-radius: 8px;
    border-left: 4px solid #e5e7eb;
}

.approval-label {
    font-weight: 600;
    color: #374151;
}

.approval-status {
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: 0.9rem;
    font-weight: 600;
}

.approval-status.pending {
    background-color: #fef3c7;
    color: #92400e;
}

.approval-status.approved {
    background-color: #d1fae5;
    color: #059669;
}

.approved-message {
    text-align: center;
    margin-top: 2rem;
    margin-bottom: 2rem;
    padding: 1.5rem;
    background-color: #d1fae5;
    border: 1px solid #a7f3d0;
    border-radius: 12px;
    color: #065f46;
}

.success-icon {
    font-size: 2.5rem;
    color: #059669;
    margin-bottom: 1rem;
}

.approved-message p {
    margin: 0;
    font-size: 1.1rem;
}

.approved-message strong {
    color: #047857;
    font-size: 1.2rem;
}

.documents-section {
    margin-bottom: 2rem;
}

.documents-section h4 {
    color: #374151;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
}

.section-description {
    color: #6b7280;
    margin-bottom: 1rem;
    font-size: 0.95rem;
}

.documents-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 1rem;
}

.document-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background-color: #ffffff;
}

.document-info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.document-icon {
    font-size: 1.5rem;
    color: #dc2626;
}

.document-name {
    color: #374151;
    font-weight: 500;
}

.notification-section {
    margin-top: 2rem;
    padding: 1.5rem;
    background: linear-gradient(135deg, #fbeaf3 0%, #f9fafb 100%);
    border-radius: 12px;
    border: 1px solid #e2b4cf;
    box-shadow: 0 2px 8px rgba(130, 33, 78, 0.08);
}

.notification-section h4 {
    color: #8f3860;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.notification-section h4::before {
    content: '✉';
    font-size: 1.3rem;
    color: #82214e;
}

.notification-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1.5rem;
}

.secretaria-info {
    flex: 1;
}

.secretaria-info p {
    margin: 0.5rem 0;
    color: #6b4757;
    font-size: 1rem;
}

.secretaria-info strong {
    color: #8f3860;
    margin-right: 0.5rem;
}

.notify-btn {
    flex-shrink: 0;
    background: linear-gradient(135deg, #82214e 0%, #a83862 100%);
    border: none;
    padding: 0.75rem 1.5rem;
    font-weight: 600;
    transition: all 0.3s ease;
}

.notify-btn:hover {
    background: linear-gradient(135deg, #a83862 0%, #82214e 100%);
    box-shadow: 0 4px 12px rgba(130, 33, 78, 0.3);
    transform: translateY(-2px);
}

.carta-upload-form {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.form-description {
    color: #6b7280;
    margin: 0;
}

.form-field {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 1.25rem;
}

.form-field label {
    font-weight: 600;
    color: #374151;
}

.file-input-row {
    display: flex;
    align-items: center;
    gap: 0.7rem;
}

.form-field input[type='file'] {
    padding: 0.4rem 0.7rem;
    border: 1.5px solid #d1d5db;
    border-radius: 8px;
    cursor: pointer;
    color: transparent;
    width: auto;
    max-width: 200px;
}

.form-field input[type='file']::file-selector-button {
    padding: 0.4rem 0.8rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    background: #f3f4f6;
    color: #374151;
    font-size: 0.95rem;
    cursor: pointer;
    margin-right: 0;
}

.file-name-display {
    font-size: 0.98rem;
    color: #374151;
    word-break: break-all;
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    padding-top: 1rem;
    border-top: 1px solid #e5e7eb;
    margin-top: 1rem;
}

.info-message {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 1.25rem;
    margin: 1rem 0;
    background: linear-gradient(135deg, #fbeaf3 0%, #f9fafb 100%);
    border: 1px solid #e2b4cf;
    border-radius: 12px;
    color: #8f3860;
    font-weight: 500;
    box-shadow: 0 2px 8px rgba(130, 33, 78, 0.08);
}

.info-message i {
    color: #82214e;
    font-size: 1.2rem;
    flex-shrink: 0;
}

@media (max-width: 768px) {
    .profile-info-grid {
        grid-template-columns: 1fr;
    }

    .documents-grid {
        grid-template-columns: 1fr;
    }

    .notification-content {
        flex-direction: column;
        align-items: stretch;
    }

    .notify-btn {
        width: 100%;
    }
}
</style>
