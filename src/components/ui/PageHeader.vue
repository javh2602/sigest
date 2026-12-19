<template>
    <div class="page-header">
        <div class="header-row">
            <Breadcrumb
                :home="home"
                :model="computedBreadcrumb"
                class="header-breadcrumb">
                <template #item="{ item, props }">
                    <router-link
                        v-if="item.route"
                        v-slot="{ href, navigate }"
                        :to="item.route"
                        custom>
                        <a :href="href" v-bind="props.action" @click="navigate">
                            <span
                                v-if="item.icon"
                                :class="[item.icon, 'text-color']" />
                            <span class="text-primary font-semibold">{{
                                item.label
                            }}</span>
                        </a>
                    </router-link>
                    <a
                        v-else
                        :href="item.url"
                        :target="item.target"
                        v-bind="props.action">
                        <span
                            v-if="item.icon"
                            :class="[item.icon, 'text-color']" />
                        <span class="text-surface-700 dark:text-surface-0">{{
                            item.label
                        }}</span>
                    </a>
                </template>
            </Breadcrumb>
        </div>
        <h1 class="header-title">{{ title }}</h1>
        <slot />
    </div>
</template>

<script setup>
import { computed } from 'vue';
import Breadcrumb from 'primevue/breadcrumb';

const props = defineProps({
    title: {
        type: String,
        required: true,
    },
    breadcrumb: {
        type: Array,
        default: null,
    },
});

const home = {
    icon: 'pi pi-home',
    route: '/',
};

const computedBreadcrumb = computed(() => props.breadcrumb || []);
</script>

<style scoped>
.page-header {
    margin-bottom: 2rem;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    gap: 0.5rem;
}
.header-row {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    justify-content: flex-start;
}
.header-breadcrumb {
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
}
.header-title {
    margin: 0;
    color: var(--primary-text);
    font-size: 2rem;
    font-weight: 700;
    text-align: center;
    width: 100%;
}
</style>
