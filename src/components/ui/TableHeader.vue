<template>
    <div class="table-header">
        <div class="header-actions">
            <div class="search-container">
                <i class="pi pi-search search-icon"></i>
                <input
                    v-model="searchValue"
                    type="text"
                    :placeholder="searchPlaceholder"
                    class="search-input"
                    @input="onInput" />
                <i
                    v-if="searching && !searchValue"
                    class="pi pi-spin pi-spinner search-spinner"></i>
                <Button
                    v-if="searchValue && !searching"
                    icon="pi pi-times"
                    class="cancel-button clear-search-btn"
                    size="small"
                    @click="clearSearch"
                    aria-label="Limpiar búsqueda"
                    text />
            </div>
            <div class="header-actions-spacer"></div>
            <Button
                v-if="buttonLabel"
                :label="buttonLabel"
                :icon="buttonIcon"
                size="small"
                class="primary-button"
                @click="$emit('button-click')"
                :loading="buttonLoading" />
            <slot name="actions"></slot>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import Button from 'primevue/button';

const props = defineProps({
    modelValue: {
        type: String,
        default: '',
    },
    searchPlaceholder: {
        type: String,
        default: 'Buscar...',
    },
    searching: {
        type: Boolean,
        default: false,
    },
    buttonLabel: {
        type: String,
        default: '',
    },
    buttonIcon: {
        type: String,
        default: '',
    },
    buttonLoading: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['update:modelValue', 'search-input', 'button-click']);

const searchValue = ref(props.modelValue);

watch(
    () => props.modelValue,
    (val) => {
        searchValue.value = val;
    }
);

const onInput = (e) => {
    emit('update:modelValue', searchValue.value);
    emit('search-input', e);
};

function clearSearch() {
    searchValue.value = '';
    emit('update:modelValue', '');
    emit('search-input', null);
}
</script>

<style scoped>
.table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
}
.header-actions {
    display: flex;
    align-items: center;
    width: 100%;
    gap: 1rem;
}
.header-actions-spacer {
    flex: 1 1 auto;
}
.search-container {
    position: relative;
    display: flex;
    align-items: center;
}
.search-icon {
    position: absolute;
    left: 0.75rem;
    color: #6b7280;
    z-index: 1;
}
.search-input {
    padding: 0.75rem 1rem 0.75rem 2.5rem;
    border: 1px solid #d1d5db;
    border-radius: 0.375rem;
    font-size: 1.1rem;
    width: 355px;
    min-height: 45px;
    transition: border-color 0.2s;
    box-sizing: border-box;
}
.search-input:focus {
    outline: none;
    border-color: #82214e;
    box-shadow: 0 0 0 3px rgba(185, 20, 163, 0.1);
}
.search-spinner {
    position: absolute;
    right: 0.75rem;
    color: #6b7280;
}
.clear-search-btn {
    position: absolute;
    right: 0.25rem;
    top: 50%;
    transform: translateY(-50%);
    z-index: 2;
    padding: 0 0.25rem;
    min-width: 2.25rem;
    height: 45px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
    transition: background 0.2s;
}
.clear-search-btn :deep(.pi) {
    color: var(--primary-color-light) !important;
}
.clear-search-btn:hover,
.clear-search-btn:focus {
    background: transparent !important;
}
@media (max-width: 600px) {
    .table-header {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
    }
    .header-actions {
        flex-direction: column;
        align-items: stretch;
        gap: 0.75rem;
    }
    .header-actions-spacer {
        display: none;
    }
    .primary-button,
    .search-input {
        width: 100%;
    }
}
</style>
