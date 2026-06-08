<script setup lang="ts">
const menu = useMenuStore()
const route = useRoute()
</script>

<template>
  <div class="erp-shell">
    <aside class="erp-sidebar">
      <div class="erp-sidebar__brand">ERP Agri</div>
      <nav class="erp-nav">
        <NuxtLink
          v-for="item in menu.items"
          :key="item.id"
          :to="item.path"
          class="erp-nav__item"
          :class="{ 'erp-nav__item--active': route.path === item.path }"
        >
          <span>{{ item.label }}</span>
        </NuxtLink>
        <div class="mt-3 px-2 text-[11px] uppercase tracking-wide text-[#707b84]">Future</div>
        <span v-for="item in menu.future" :key="item.id" class="erp-nav__item opacity-50">
          {{ item.label }}
        </span>
      </nav>
    </aside>

    <main class="erp-main">
      <header class="erp-topbar">
        <div>
          <strong>ERP Agri</strong>
          <span class="erp-muted ml-2">Nuxt SPA · Core/ADMN/SDM rollout</span>
        </div>
        <button class="erp-btn">My Account</button>
      </header>
      <section class="erp-content">
        <slot />
      </section>
    </main>
  </div>
</template>
