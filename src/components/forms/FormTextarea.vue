<template>
    <div class="input-group">
        <FormLabel
            :label="label"
            :required="required"
            :forId="id"
            :icon="icon" />
        <Textarea
            :id="id"
            :model-value="modelValue"
            @update:model-value="$emit('update:modelValue', $event)"
            :placeholder="placeholder"
            :disabled="disabled"
            :readonly="readonly"
            :rows="rows"
            :cols="cols"
            :auto-resize="autoResize"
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
import Textarea from 'primevue/textarea';
import FormLabel from './FormLabel.vue';

const props = defineProps({
    id: {
        type: String,
        required: true,
    },
    modelValue: {
        type: String,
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
    rows: {
        type: Number,
        default: 3,
    },
    cols: {
        type: Number,
        default: null,
    },
    autoResize: {
        type: Boolean,
        default: true,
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
