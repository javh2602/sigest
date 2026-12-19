<template>
    <div class="data-table">
        <div class="table-container">
            <table class="table">
                <thead>
                    <tr>
                        <th class="number-column">#</th>
                        <th v-for="column in columns" :key="column.key">
                            {{ column.label }}
                        </th>
                        <th v-if="actions" class="actions-column">Acciones</th>
                    </tr>
                </thead>

                <tbody>
                    <tr v-if="loading" class="loading-row">
                        <td
                            :colspan="columns.length + (actions ? 1 : 0)"
                            class="loading-cell">
                            <div class="loading-content">
                                <i class="pi pi-spin pi-spinner"></i>
                                Cargando...
                            </div>
                        </td>
                    </tr>

                    <tr v-else-if="filteredData.length === 0" class="empty-row">
                        <td
                            :colspan="columns.length + (actions ? 1 : 0)"
                            class="empty-cell">
                            <div class="empty-content">
                                <i class="pi pi-inbox empty-icon"></i>
                                <p>No se encontraron datos</p>
                            </div>
                        </td>
                    </tr>

                    <tr
                        v-else
                        v-for="(item, idx) in paginatedData"
                        :key="`${item.id}-${item.updatedAt || item.createdAt}`"
                        class="table-row"
                        @click="$emit('row-click', item)">
                        <td class="number-column">
                            {{
                                externalPagination
                                    ? (externalPagination.pageSize ||
                                          pageSize) *
                                          (externalPagination.currentPage - 1) +
                                      idx +
                                      1
                                    : paginated
                                    ? (currentPage - 1) * pageSize + idx + 1
                                    : idx + 1
                            }}
                        </td>
                        <td
                            v-for="column in columns"
                            :key="column.key"
                            class="table-cell"
                            :style="column.width ? { width: column.width, minWidth: column.width, maxWidth: column.width } : {}">
                            <slot
                                :name="`cell-${column.key}`"
                                :item="item"
                                :value="getNestedValue(item, column.key)">
                                {{
                                    formatValue(
                                        getNestedValue(item, column.key),
                                        column,
                                        item
                                    )
                                }}
                            </slot>
                        </td>

                        <td v-if="actions" class="actions-cell">
                            <div class="action-buttons">
                                <button
                                    v-for="action in actions"
                                    :key="action.key"
                                    @click.stop="
                                        $emit('action', action.key, item)
                                    "
                                    :class="[
                                        'btn-action',
                                        action.class,
                                        {
                                            'btn-primary primary-button':
                                                action.key === 'edit' ||
                                                action.key === 'details',
                                            'btn-danger':
                                                action.key ===
                                                    'toggle-status' &&
                                                item.active,
                                            'btn-success':
                                                action.key ===
                                                    'toggle-status' &&
                                                !item.active,
                                            'btn-secondary':
                                                action.key !== 'edit' &&
                                                action.key !==
                                                    'toggle-status' &&
                                                action.key !== 'details',
                                        },
                                    ]"
                                    :disabled="actionLoading(item.id)"
                                    :title="
                                        getActionProperty(action.label, item)
                                    "
                                    style="
                                        min-width: 2.5rem;
                                        min-height: 2.5rem;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                        font-size: 1.1rem;
                                    ">
                                    <i
                                        v-if="!actionLoading(item.id)"
                                        :class="
                                            action.key === 'edit'
                                                ? 'pi pi-pencil'
                                                : action.key === 'toggle-status'
                                                ? item.active
                                                    ? 'pi pi-ban'
                                                    : 'pi pi-check-circle'
                                                : action.key === 'restore'
                                                ? 'pi pi-refresh'
                                                : getActionProperty(
                                                      action.icon,
                                                      item
                                                  )
                                        "></i>
                                    <i v-else class="pi pi-spin pi-spinner"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div
            v-if="
                paginated &&
                (filteredData.length > pageSize || externalPagination)
            "
            class="pagination-container">
            <div class="pagination-info">
                <span v-if="externalPagination">
                    <span v-if="!externalPagination.isSearching">
                        Página {{ externalPagination.currentPage }} de
                        {{ externalPagination.totalPages }} - Mostrando
                        {{ data.length }} de
                        {{ externalPagination.totalUsers }} elementos
                    </span>
                    <span v-else>
                        Búsqueda: "{{ externalPagination.searchTerm }}" -
                        {{ externalPagination.totalUsers }} resultados
                        encontrados
                    </span>
                </span>
                <span v-else>
                    Mostrando {{ (currentPage - 1) * pageSize + 1 }} a
                    {{ Math.min(currentPage * pageSize, filteredData.length) }}
                    de {{ filteredData.length }} elementos
                </span>
            </div>

            <div
                class="pagination-controls"
                v-if="
                    externalPagination
                        ? externalPagination.totalPages > 1
                        : totalPages > 1
                ">
                <template v-if="externalPagination && visiblePages">
                    <button
                        @click="$emit('goToFirstPage')"
                        :disabled="!externalPagination.hasPrevious || loading"
                        class="pagination-btn"
                        title="Primera página">
                        <i class="pi pi-angle-double-left"></i>
                    </button>

                    <button
                        @click="$emit('previousPage')"
                        :disabled="!externalPagination.hasPrevious || loading"
                        class="pagination-btn"
                        title="Página anterior">
                        <i class="pi pi-angle-left"></i>
                    </button>

                    <div class="page-numbers">
                        <button
                            v-for="page in visiblePages"
                            :key="page"
                            @click="$emit('goToPage', page)"
                            :disabled="loading"
                            class="pagination-btn"
                            :class="{
                                'pagination-btn-active':
                                    page === externalPagination.currentPage,
                                'pagination-btn-outlined':
                                    page !== externalPagination.currentPage,
                            }">
                            {{ page }}
                        </button>
                    </div>

                    <button
                        @click="$emit('nextPage')"
                        :disabled="!externalPagination.hasMore || loading"
                        class="pagination-btn"
                        title="Página siguiente">
                        <i class="pi pi-angle-right"></i>
                    </button>

                    <button
                        @click="$emit('goToLastPage')"
                        :disabled="!externalPagination.hasMore || loading"
                        class="pagination-btn"
                        title="Última página">
                        <i class="pi pi-angle-double-right"></i>
                    </button>
                </template>

                <template v-else>
                    <button
                        @click="goToPage(1)"
                        :disabled="currentPage === 1"
                        class="pagination-btn">
                        <i class="pi pi-angle-double-left"></i>
                    </button>

                    <button
                        @click="goToPage(currentPage - 1)"
                        :disabled="currentPage === 1"
                        class="pagination-btn">
                        <i class="pi pi-angle-left"></i>
                    </button>

                    <span class="page-info">
                        Página {{ currentPage }} de {{ totalPages }}
                    </span>

                    <button
                        @click="goToPage(currentPage + 1)"
                        :disabled="currentPage === totalPages"
                        class="pagination-btn">
                        <i class="pi pi-angle-right"></i>
                    </button>

                    <button
                        @click="goToPage(totalPages)"
                        :disabled="currentPage === totalPages"
                        class="pagination-btn">
                        <i class="pi pi-angle-double-right"></i>
                    </button>
                </template>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { formatDate, formatDateTime } from '@/utils/dateUtils';

const props = defineProps({
    data: {
        type: Array,
        default: () => [],
    },
    columns: {
        type: Array,
        required: true,
    },
    actions: {
        type: Array,
        default: null,
    },
    actionLoading: {
        type: Function,
        default: () => () => false,
    },
    loading: {
        type: Boolean,
        default: false,
    },
    paginated: {
        type: Boolean,
        default: true,
    },
    pageSize: {
        type: Number,
        default: 10,
    },
    externalPagination: {
        type: Object,
        default: null,
    },
    visiblePages: {
        type: Array,
        default: null,
    },
});

const emit = defineEmits([
    'row-click',
    'action',
    'goToFirstPage',
    'previousPage',
    'goToPage',
    'nextPage',
    'goToLastPage',
]);

const currentPage = ref(1);

const filteredData = computed(() => {
    return [...props.data];
});

const totalPages = computed(() =>
    Math.ceil(filteredData.value.length / props.pageSize)
);

const paginatedData = computed(() => {
    if (!props.paginated) return filteredData.value;

    const start = (currentPage.value - 1) * props.pageSize;
    const end = start + props.pageSize;
    return filteredData.value.slice(start, end);
});

const getNestedValue = (obj, path) => {
    if (!obj || !path) return '';
    if (typeof path !== 'string') return '';
    return path.split('.').reduce((current, key) => current?.[key], obj) || '';
};

        const formatValue = (value, column, item) => {
    if (value == null || value === undefined || value === '') return '-';

    try {
        if (column.format && typeof column.format === 'function') {
            return column.format(value, item);
        }

        switch (column.type) {
            case 'date':
                return formatDate(value);
            case 'datetime':
                return formatDateTime(value);
            case 'currency':
                return new Intl.NumberFormat('es-BO', {
                    style: 'currency',
                    currency: 'BOB',
                }).format(value);
            case 'number':
                return new Intl.NumberFormat('es-ES').format(value);
            case 'boolean':
                return value ? 'Activo' : 'Inactivo';
            default:
                return String(value);
        }
    } catch (error) {
        console.warn(
            'Error formatting value:',
            error,
            'Value:',
            value,
            'Column:',
            column
        );
        return '-';
    }
};

const goToPage = (page) => {
    if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
    }
};

const getActionProperty = (property, item) => {
    if (typeof property === 'function') {
        return property(item);
    }
    return property;
};
</script>

<style scoped>
.data-table {
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    overflow: hidden;
}

.table-container {
    overflow-x: auto;
}

.table {
    width: 100%;
    border-collapse: collapse;
}

.table th {
    background: #f8fafc;
    padding: 1rem;
    text-align: left;
    font-weight: 600;
    color: #374151;
    font-size: 1rem;
    border-bottom: 1px solid #e5e7eb;
}

.table-row {
    border-bottom: 1px solid #f1f5f9;
    cursor: pointer;
    transition: background-color 0.2s ease;
}

.table-row:hover {
    background: #f8fafc;
}

.table-cell {
    padding: 1rem;
    color: #374151;
    font-size: 1rem;
}

.actions-column,
.actions-cell {
    width: 120px;
    text-align: center;
}

.action-buttons {
    display: flex;
    justify-content: center;
    gap: 0.5rem;
}

.btn-action {
    border: none;
    border-radius: 8px;
    font-size: 1.1rem;
    padding: 0.5rem 1rem;
    min-width: 2.5rem;
    min-height: 2.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
}

.btn-action.btn-primary {
    background: #82214e;
    color: white;
}

.btn-action.btn-danger {
    background: #ef4444;
    color: #fff;
}

.btn-action.btn-success {
    background: #22c55e;
    color: #fff;
}

.btn-action.btn-secondary {
    background: #f3f4f6;
    color: #6b7280;
}

.btn-action:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
}

.loading-row,
.empty-row {
    border: none;
}

.loading-cell,
.empty-cell {
    padding: 3rem;
    text-align: center;
}

.loading-content,
.empty-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    color: #6b7280;
}

.empty-icon {
    font-size: 2rem;
    color: #d1d5db;
}

.pagination-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 2rem;
    background: #fafafa;
    border-top: 1px solid #f1f5f9;
}

.pagination-info {
    color: #6b7280;
    font-size: 0.875rem;
}

.pagination-controls {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.pagination-btn {
    padding: 0.5rem 0.9rem;
    border: none;
    background: var(--primary-color);
    border-radius: 12px;
    cursor: pointer;
    color: #fff;
    font-weight: 600;
    font-size: 1.1rem;
    box-shadow: 0 4px 20px rgba(130, 33, 78, 0.13);
    transition: all 0.2s ease;
    outline: none !important;
    min-width: 2.5rem;
    min-height: 2.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
}

.pagination-btn:hover:not(:disabled),
.pagination-btn:focus:not(:disabled) {
    background: var(--primary-color-dark);
    box-shadow: 0 8px 30px rgba(130, 33, 78, 0.18);
}

.pagination-btn:disabled {
    background: #c7a7bb;
    color: #fff;
    opacity: 0.7;
    box-shadow: none;
    cursor: not-allowed;
}

.pagination-btn-outlined {
    background: #fff !important;
    color: var(--primary-color) !important;
    border: 2px solid var(--primary-color) !important;
}

.pagination-btn-active {
    background: var(--primary-color) !important;
    color: #fff !important;
    border: none !important;
}

.page-numbers {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    margin: 0 0.5rem;
}

.page-info {
    margin: 0 1rem;
    color: #374151;
    font-size: 0.875rem;
    font-weight: 500;
}
.number-column {
    width: 48px;
    text-align: center;
    color: #888;
    font-size: 1rem;
    font-variant-numeric: tabular-nums;
    font-weight: 500;
}
@media (max-width: 768px) {
    .table-container {
        overflow-x: auto;
    }

    .pagination-container {
        flex-direction: column;
        gap: 1rem;
    }
}
</style>
