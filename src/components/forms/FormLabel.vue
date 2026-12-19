<template>
    <label class="input-label label-text" :for="forId">
        <i v-if="icon" :class="icon"></i>
        <span>{{ label }}</span>
        <span v-if="required" class="required-asterisk">*</span>
    </label>
</template>

<script setup>
defineProps({
    label: {
        type: String,
        required: true,
    },
    required: {
        type: Boolean,
        default: false,
    },
    forId: {
        type: String,
        default: '',
    },
    icon: {
        type: String,
        default: '',
    },
});
</script>

<style scoped>
.form-label {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    font-size: 0.95rem;
    font-weight: 600;
    margin-bottom: 0.3rem;
    color: var(--label-color);
    cursor: pointer;
}

.label-text {
    color: var(--label-color);
}

.required-asterisk {
    color: var(--error-color);
    font-weight: bold;
    font-size: 1rem;
}
</style>
