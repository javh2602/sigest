<template>
    <div class="input-group">
        <FormLabel
            :label="label"
            :required="required"
            :forId="id"
            :icon="icon" />
        <v-select
            :id="id"
            v-model="selectedOption"
            :options="options"
            :reduce="(option) => option[optionValue]"
            :label="optionLabel"
            :placeholder="placeholder"
            :disabled="disabled"
            :class="['custom-vselect', error ? 'vselect-invalid' : '']"
            @search:blur="onBlur"
            @search:focus="onFocus"
            clearable>
        </v-select>
        <div class="error-space">
            <small
                v-if="error"
                class="error-message error-text"
                :style="{
                    minHeight: '1.2rem',
                    height: '1.2rem',
                    display: 'flex',
                    alignItems: 'center',
                    opacity: error ? 1 : 0,
                    visibility: error ? 'visible' : 'hidden',
                }">
                <i class="pi pi-exclamation-triangle"></i>
                {{ error || ' ' }}
            </small>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import vSelect from 'vue-select';
import 'vue-select/dist/vue-select.css';
import FormLabel from './FormLabel.vue';

const props = defineProps({
    id: String,
    modelValue: [String, Number, Object],
    options: {
        type: Array,
        default: () => [],
    },
    label: String,
    required: Boolean,
    optionLabel: {
        type: String,
        default: 'fullName',
    },
    optionValue: {
        type: String,
        default: 'id',
    },
    error: String,
    placeholder: String,
    disabled: Boolean,
    icon: {
        type: String,
        default: '',
    },
});

const emit = defineEmits(['update:modelValue', 'clear-error']);
const selectedOption = ref(null);

watch(
    () => props.modelValue,
    (val) => {
        if (val && typeof val === 'object') {
            selectedOption.value = val;
        } else if (val) {
            selectedOption.value = props.options.find(
                (opt) => opt[props.optionValue] === val
            );
        } else {
            selectedOption.value = null;
        }
    },
    { immediate: true }
);

watch(selectedOption, (val) => {
    if (val) {
        if (
            typeof val === 'object' &&
            val !== null &&
            val[props.optionValue] !== undefined
        ) {
            emit('update:modelValue', val[props.optionValue]);
        } else {
            emit('update:modelValue', val);
        }
    } else {
        emit('update:modelValue', '');
    }
});

function onBlur() {
    if (props.error) emit('clear-error');
}
function onFocus() {}
</script>

<style scoped>
.input-group {
    display: flex;
    flex-direction: column;
    margin-bottom: 1.25rem;
}

.vselect-label {
    display: block;
    margin-bottom: 0.25rem;
    font-weight: 500;
}

.custom-vselect .vs__dropdown-toggle,
.custom-vselect .vs__search,
.custom-vselect .vs__selected,
.custom-vselect .vs__actions {
    font-size: 1.1rem !important;
    min-height: 52px !important;
    padding: 1rem 1.25rem !important;
    box-sizing: border-box !important;
}

.custom-vselect .vs__dropdown-toggle {
    width: 100% !important;
    border-radius: 6px !important;
    border: 2px solid #d1d5db !important;
    background: #fff !important;
    transition: border-color 0.2s, border-width 0.2s;
    min-height: 52px !important;
    height: 52px !important;
    display: flex;
    align-items: center;
    
}

.custom-vselect .vs__selected-options,
.custom-vselect .vs__search {
    min-height: 52px !important;
    height: 52px !important;
    display: flex;
    align-items: center;
}

.custom-vselect .vs__dropdown-menu {
    border-radius: 6px !important;
    font-size: 1.05rem !important;
}

.custom-vselect .vs__selected {
    padding-left: 0 !important;
}

.custom-vselect .vs__search {
    min-height: 52px !important;
    height: 52px !important;
    padding: 0 !important;
    margin: 0 !important;
    display: flex;
    align-items: center;
    font-size: 1.1rem !important;
    
}

.custom-vselect input.vs__search {
    min-height: 52px !important;
    height: 52px !important;
    padding: 0 !important;
    margin: 0 !important;
    font-size: 1.1rem !important;
    line-height: 52px !important;
    box-sizing: border-box !important;
    background: transparent !important;
    border: none !important;
    outline: none !important;
    
}

.vselect-invalid .vs__dropdown-toggle {
    border-color: var(--error-color, #b91c1c) !important;
    background: var(--error-bg, #fbeaf3) !important;
    border-width: 2px !important;
}

.vselect-error,
.error-message.error-text {
    color: #b91c1c;
    font-size: 0.95rem;
    margin-top: 0.25rem;
    display: block;
}

.error-space {
    min-height: 1.2rem;
    height: 1.2rem;
    display: flex;
    align-items: center;
    margin-bottom: 0.1rem;
}
</style>
