<template>
    <div class="input-group">
        <FormLabel
            :label="label"
            :required="required"
            :forId="id"
            :icon="icon" />
        <div class="password-input-wrapper" :class="{ 'has-error': hasError }">
            <input
                :id="id"
                :type="showPassword ? 'text' : 'password'"
                :value="modelValue"
                @input="handleInput"
                :placeholder="placeholder"
                :disabled="disabled"
                :readonly="readonly"
                class="password-input"
                :class="{ 'input-invalid': hasError }" />
            <button
                v-if="toggleMask"
                type="button"
                class="password-toggle"
                @click="togglePasswordVisibility"
                :disabled="disabled"
                tabindex="-1">
                <i :class="showPassword ? 'pi pi-eye-slash' : 'pi pi-eye'"></i>
            </button>
        </div>
        <div
            v-if="feedback && modelValue && showPassword"
            class="password-feedback">
            <div class="password-strength" :class="strengthClass">
                <div class="strength-bar"></div>
            </div>
            <span class="strength-text">{{ strengthText }}</span>
        </div>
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
import { computed, ref, watch } from 'vue';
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
    feedback: {
        type: Boolean,
        default: false,
    },
    toggleMask: {
        type: Boolean,
        default: true,
    },
    required: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['update:modelValue', 'clear-error']);

const showPassword = ref(false);

const hasError = computed(() => !!props.error);

const passwordStrength = computed(() => {
    const password = props.modelValue;
    if (!password) return 0;

    let strength = 0;

    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;

    if (/[A-Z]/.test(password)) strength++;

    if (/[a-z]/.test(password)) strength++;

    if (/[0-9]/.test(password)) strength++;

    if (/[^A-Za-z0-9]/.test(password)) strength++;

    return Math.min(strength, 5);
});

const strengthClass = computed(() => {
    const strength = passwordStrength.value;
    if (strength <= 2) return 'weak';
    if (strength <= 3) return 'medium';
    return 'strong';
});

const strengthText = computed(() => {
    const strength = passwordStrength.value;
    if (strength <= 2) return 'Débil';
    if (strength <= 3) return 'Media';
    return 'Fuerte';
});

const handleInput = (event) => {
    emit('update:modelValue', event.target.value);
};

const togglePasswordVisibility = () => {
    showPassword.value = !showPassword.value;
};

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
.password-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
}

.password-input {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
        Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji',
        'Segoe UI Symbol';
    font-feature-settings: var(--font-feature-settings, normal);
    width: 100%;
    padding: 0.75rem 3rem 0.75rem 0.75rem;
    font-size: 1rem;
    color: #495057;
    background: #ffffff;
    border: 1px solid #dee2e6;
    transition: background-color 0.2s, color 0.2s, border-color 0.2s,
        box-shadow 0.2s;
    appearance: none;
    border-radius: 6px;
    min-height: 45px;
    box-sizing: border-box;
}

.password-input::placeholder {
    color: #6c757d;
}

.password-input:enabled:focus {
    outline: 0 none;
    outline-offset: 0;
    outline: none !important;
    border-color: #10b981;
}

.password-input:disabled {
    opacity: 0.6;
    background-color: #e9ecef;
    cursor: default;
}

.password-input:enabled:hover {
    border-color: #94a3b8;
}

.password-input:read-only {
    background-color: #e9ecef;
}

.password-input.input-invalid {
    border-color: #f44336;
}

.password-toggle {
    position: absolute;
    right: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 0;
    color: #6c757d;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    transition: background-color 0.2s, color 0.2s;
    border-radius: 50%;
    outline: none;
}

.password-toggle:enabled:hover {
    background: #e9ecef;
    color: #495057;
}

.password-toggle:focus {
    outline: 0 none;
    outline-offset: 0;
    box-shadow: none;
}

.password-toggle:disabled {
    cursor: default;
    opacity: 0.6;
}

.password-toggle i {
    font-size: 1rem;
}

.password-feedback {
    margin-top: 0.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.password-strength {
    flex: 1;
    height: 4px;
    background-color: #e5e7eb;
    border-radius: 2px;
    overflow: hidden;
}

.strength-bar {
    height: 100%;
    transition: all 0.3s ease;
    border-radius: 2px;
}

.password-strength.weak .strength-bar {
    width: 33%;
    background-color: #ef4444;
}

.password-strength.medium .strength-bar {
    width: 66%;
    background-color: #f59e0b;
}

.password-strength.strong .strength-bar {
    width: 100%;
    background-color: #10b981;
}

.strength-text {
    font-size: 0.875rem;
    font-weight: 500;
    min-width: 60px;
}

.password-strength.weak + .strength-text {
    color: #ef4444;
}

.password-strength.medium + .strength-text {
    color: #f59e0b;
}

.password-strength.strong + .strength-text {
    color: #10b981;
}

.error-space {
    min-height: 1.2rem;
}

.error-message {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    font-size: 0.875rem;
    margin-top: 0.25rem;
}

.error-text {
    color: #ef4444;
}
</style>
