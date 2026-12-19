<template>
    <div
        class="institutional-switch"
        :class="{ checked: modelValue, disabled }"
        @click="!disabled && toggle()"
        :tabindex="disabled ? -1 : 0"
        @keydown.space.prevent="!disabled && toggle()"
        @keydown.enter.prevent="!disabled && toggle()"
        role="switch"
        :aria-checked="!!modelValue"
        :aria-disabled="disabled ? 'true' : 'false'">
        <div class="switch-slider"></div>
    </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

const props = defineProps({
    modelValue: {
        type: Boolean,
        required: true,
    },
    disabled: {
        type: Boolean,
        default: false,
    },
});
const emit = defineEmits(['update:modelValue']);

function toggle() {
    emit('update:modelValue', !props.modelValue);
}
</script>

<style scoped>
.institutional-switch {
    width: 44px;
    height: 23px;
    background: #fff0f6;
    border-radius: 999px;
    border: 2px solid #a12a5e;
    position: relative;
    cursor: pointer;
    transition: background 0.2s, border-color 0.2s;
    outline: none;
    display: flex;
    align-items: center;
}
.institutional-switch.disabled {
    opacity: 0.5;
    cursor: not-allowed;
    filter: grayscale(0.2);
}
.institutional-switch.checked {
    background: #fff0f6;
    border-color: #a12a5e;
}
.switch-slider {
    position: absolute;
    top: 2px;
    left: 4px;
    width: 18px;
    height: 18px;
    background: #a12a5e;
    border-radius: 50%;
    transition: left 0.2s, background 0.2s;
}
.institutional-switch.checked .switch-slider {
    left: 20px;
    background: #a12a5e;
}
.institutional-switch:focus {
    box-shadow: 0 0 0 2px #a12a5e44;
}
</style>
