<template>
    <div class="input-group">
        <FormLabel :label="label" :required="required" :forId="id" />
        <input
            :id="id"
            type="date"
            :value="formattedDate"
            @input="onInput"
            class="custom-input"
            :class="{ 'p-invalid': hasError }"
            :placeholder="placeholder"
            :disabled="disabled"
            :readonly="readonly"
            :min="minDateString"
            :max="maxDateString"
        />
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
import { computed, watch } from 'vue';
import FormLabel from './FormLabel.vue';

const props = defineProps({
    id: {
        type: String,
        required: true,
    },
    modelValue: {
        type: [Date, Array, String],
        default: null,
    },
    label: {
        type: String,
        required: true,
    },
    placeholder: {
        type: String,
        default: 'Selecciona una fecha',
    },
    error: {
        type: String,
        default: '',
    },
    disabled: {
        type: Boolean,
        default: false,
    },
    readonly: {
        type: Boolean,
        default: false,
    },
    minDate: {
        type: [Date, String],
        default: null,
    },
    maxDate: {
        type: [Date, String],
        default: null,
    },
    icon: String,
    dateFormat: String,
    selectionMode: String,
    showTime: Boolean,
    timeOnly: Boolean,
    showButtonBar: Boolean,
    showIcon: Boolean,
    calendarIcon: String,
});

const emit = defineEmits(['update:modelValue', 'clear-error']);

const hasError = computed(() => !!props.error);

const formattedDate = computed(() => {
    if (!props.modelValue) return '';
    
    let date;
    if (props.modelValue instanceof Date) {
        date = props.modelValue;
    } else {
        date = new Date(props.modelValue);
    }

    if (isNaN(date.getTime())) return '';

    return date.toISOString().split('T')[0];
});

const onInput = (event) => {
    const val = event.target.value;
    if (!val) {
        emit('update:modelValue', null);
        return;
    }

    const [year, month, day] = val.split('-').map(Number);
    const newDate = new Date(year, month - 1, day);
    
    emit('update:modelValue', newDate);
};

const formatDateProp = (dateVal) => {
    if (!dateVal) return undefined;
    if (dateVal instanceof Date) {
        return dateVal.toISOString().split('T')[0];
    }
    return dateVal;
};

const minDateString = computed(() => formatDateProp(props.minDate));
const maxDateString = computed(() => formatDateProp(props.maxDate));

watch(
    () => props.modelValue,
    (newValue) => {
        if (newValue && props.error) {
            emit('clear-error');
        }
    }
);
</script>

<style scoped>
.input-group {
    margin-bottom: 1rem;
}

.error-space {
    min-height: 1.2rem;
}

.error-message {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    transition: opacity 0.2s ease-in-out;
}

.error-text {
    color: #b91c1c;
    font-size: 0.95rem;
}

.custom-input {
    width: 100%;
    max-width: 220px;
    min-height: 45px;
    font-size: 1.1rem;
    box-sizing: border-box;
    padding: 0.75rem 1rem;
    outline: none;
    border-radius: 6px;
    border: 1px solid #ced4da;
    background-color: white;
    color: #1e293b;
    transition: border-color 0.2s, box-shadow 0.2s;
    font-family: inherit;
    accent-color: var(--primary-color);
}

.custom-input:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(130, 33, 78, 0.2);
}

.custom-input:hover:not(:disabled) {
    border-color: var(--primary-color);
}

.custom-input.p-invalid {
    border-color: #e24c4c;
}

.custom-input:disabled {
    background-color: #f1f5f9;
    color: #64748b;
    cursor: not-allowed;
}

::-webkit-calendar-picker-indicator {
    cursor: pointer;
    opacity: 0.6;
    transition: 0.2s;
}

::-webkit-calendar-picker-indicator:hover {
    opacity: 1;
}
</style>