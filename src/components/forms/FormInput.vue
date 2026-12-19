<template>
    <div class="input-group">
        <FormLabel
            :label="label"
            :required="required"
            :forId="id"
            :icon="icon" />
        <InputText
            :id="id"
            :model-value="modelValue"
            @update:model-value="$emit('update:modelValue', $event)"
            :type="type"
            :placeholder="placeholder"
            :disabled="disabled"
            :readonly="readonly"
            :autofocus="autofocus"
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
import InputText from 'primevue/inputtext';
import FormLabel from './FormLabel.vue';

const props = defineProps({
    id: {
        type: String,
        required: true,
    },
    modelValue: {
        type: [String, Number],
        default: '',
    },
    label: {
        type: String,
        required: true,
    },
    required: {
        type: Boolean,
        default: false,
    },
    autofocus: {
        type: [Boolean, String],
        default: false,
    },
    icon: {
        type: String,
        default: '',
    },
    type: {
        type: String,
        default: 'text',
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
});

const emit = defineEmits(['update:modelValue', 'clear-error']);

const hasError = computed(() => !!props.error);

watch(
    () => props.modelValue,
    (newValue) => {
        if (newValue && props.error) {
            emit('clear-error');
        }
    }
);
</script>
