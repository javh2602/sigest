<template>
    <div id="app">
        <router-view />
    </div>
</template>

<script setup></script>

<style>
#app {
    min-height: 100vh;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
        Ubuntu, Cantarell, sans-serif;
    background: #f8fafc;
    color: #1f2937;
}

.admin-layout {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}


::-webkit-scrollbar {
    width: 8px;
    height: 8px;
}

::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 4px;
}

::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
}


* {
    transition: all 0.2s ease;
}


button:focus,
input:focus,
select:focus,
textarea:focus {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
}


@media (max-width: 768px) {
    .desktop-only {
        display: none;
    }
}


.mobile-only {
    display: none;
}

@media (max-width: 768px) {
    .mobile-only {
        display: block;
    }
}
</style>
