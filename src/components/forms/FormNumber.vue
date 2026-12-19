<template>
    <div class="input-group">
        <FormLabel
            :label="label"
            :required="required"
            :forId="id"
            :icon="icon" />
        <InputNumber
            :id="id"
            :model-value="modelValue"
            @update:model-value="$emit('update:modelValue', $event)"
            :placeholder="placeholder"
            :disabled="disabled"
            :readonly="readonly"
            :min="min"
            :max="max"
            :step="step"
            :decimal-separator="decimalSeparator"
            :thousand-separator="thousandSeparator"
            :currency="currency"
            :currency-display="currencyDisplay"
            :mode="mode"
            class="custom-input"
            :class="{ 'p-invalid': hasError }" />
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
import InputNumber from 'primevue/inputnumber';
import FormLabel from './FormLabel.vue';

const props = defineProps({
    id: {
        type: String,
        required: true,
    },
    modelValue: {
        type: Number,
        default: null,
    },
    label: {
        type: String,
        required: true,
    },
    icon: {
        type: String,
        default: '',
    },
    placeholder: {
        type: String,
        default: '',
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
    min: {
        type: Number,
        default: null,
    },
    max: {
        type: Number,
        default: null,
    },
    step: {
        type: Number,
        default: 1,
    },
    mode: {
        type: String,
        default: 'decimal',
    },
    currency: {
        type: String,
        default: 'USD',
    },
    currencyDisplay: {
        type: String,
        default: 'symbol',
    },
    decimalSeparator: {
        type: String,
        default: '.',
    },
    thousandSeparator: {
        type: String,
        default: ',',
    },
});

const emit = defineEmits(['update:modelValue', 'clear-error']);

const hasError = computed(() => !!props.error);

watch(
    () => props.modelValue,
    (newValue) => {
        if (newValue !== null && newValue !== undefined && props.error) {
            emit('clear-error');
        }
    }
);
</script>
