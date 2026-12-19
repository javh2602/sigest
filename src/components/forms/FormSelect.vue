<template>
    <div class="input-group">
        <FormLabel
            :label="label"
            :required="required"
            :forId="id"
            :icon="icon" />
        <select
            :id="id"
            :value="modelValue"
            @change="handleChange"
            :disabled="disabled"
            class="custom-select"
            :class="{
                'p-invalid': hasError,
                'p-valid': showValid,
            }">
            <option value="" disabled>{{ placeholder }}</option>
            <option
                v-for="option in options"
                :key="getOptionValue(option)"
                :value="getOptionValue(option)">
                {{ getOptionLabel(option) }}
            </option>
        </select>
        <div class="error-space">
            <small
                class="error-message error-text"
                :style="{
                    opacity: hasError ? 1 : 0,
                    visibility: hasError ? 'visible' : 'hidden',
                    height: '1.2rem',
                    display: 'flex',
                    alignItems: 'center',
                }">
                <i class="pi pi-exclamation-triangle"></i>
                {{ error || ' ' }}
            </small>
        </div>
    </div>
</template>

<script setup>
import { computed, watch, ref, onMounted } from 'vue';
import FormLabel from './FormLabel.vue';

const props = defineProps({
    id: {
        type: String,
        required: true,
    },
    modelValue: {
        type: [String, Number, Object],
        default: null,
    },
    label: {
        type: String,
        required: true,
    },
    required: {
        type: Boolean,
        default: false,
    },
    icon: {
        type: String,
        default: '',
    },
    options: {
        type: Array,
        required: true,
    },
    optionLabel: {
        type: String,
        default: 'label',
    },
    optionValue: {
        type: String,
        default: 'value',
    },
    placeholder: {
        type: String,
        default: 'Selecciona una opción',
    },
    error: {
        type: String,
        default: '',
    },
    disabled: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['update:modelValue', 'clear-error']);

const initialValue = ref(props.modelValue);
const touched = ref(false);

const hasError = computed(() => !!props.error);
const hasValue = computed(
    () =>
        props.modelValue !== null &&
        props.modelValue !== '' &&
        props.modelValue !== undefined
);

const showValid = computed(
    () => hasValue.value && !hasError.value && touched.value
);

watch(
    () => props.modelValue,
    (newValue) => {
        if (newValue && props.error) {
            emit('clear-error');
        }
        if (!touched.value && newValue !== initialValue.value) {
            touched.value = true;
        }
    }
);

onMounted(() => {
    initialValue.value = props.modelValue;
});

const handleChange = (event) => {
    emit('update:modelValue', event.target.value);
};

const getOptionLabel = (option) => {
    if (typeof option === 'object' && option !== null) {
        return option[props.optionLabel];
    }
    return option;
};

const getOptionValue = (option) => {
    if (typeof option === 'object' && option !== null) {
        return option[props.optionValue];
    }
    return option;
};
</script>

<style scoped>
.custom-select {
    width: 100% !important;
    min-height: 45px !important;
    font-size: 1.1rem !important;
    padding: 0.75rem 1rem !important;
    border: 1px solid var(--surface-border);
    border-radius: 6px;
    background: var(--surface-0);
    color: var(--text-color);
    outline: none !important;
    transition: border-color 0.15s ease;
    appearance: none;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
    background-position: right 0.75rem center;
    background-repeat: no-repeat;
    background-size: 1.5em 1.5em;
    padding-right: 3rem;
}

.custom-select:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(130, 33, 78, 0.2);
}

.custom-select:disabled {
    background-color: var(--surface-100);
    color: var(--text-color-secondary);
    cursor: not-allowed;
}

.custom-select.p-invalid {
    border-color: var(--error-color);
    background: var(--error-bg);
}

.custom-select.p-valid:focus {
    border-color: #22c55e;
    box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.2);
}

.custom-select option {
    padding: 0.5rem;
    background: var(--surface-0);
    color: var(--text-color);
}

.custom-select option[value=''] {
    color: var(--text-color-secondary);
    font-style: italic;
}
</style>
