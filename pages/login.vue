<script setup lang="ts">
definePageMeta({ layout: false })
</script>

<template>
  <main class="min-h-screen grid place-items-center bg-[var(--c-bg)]">
    <section class="erp-card w-[360px]">
      <div class="erp-card__header">Login ERP Agri</div>
      <form class="erp-card__body grid gap-3">
        <label class="grid gap-1">
          <span class="text-xs font-medium">Email</span>
          <input class="h-[var(--input-h)] border border-[var(--c-border)] px-2 text-sm" type="email" />
        </label>
        <label class="grid gap-1">
          <span class="text-xs font-medium">Password</span>
          <input class="h-[var(--input-h)] border border-[var(--c-border)] px-2 text-sm" type="password" />
        </label>
        <button class="erp-btn erp-btn--primary" type="button">Masuk</button>
        <p class="erp-muted text-xs">Auth API wiring tahap berikutnya: /api/v1/auth/login.</p>
      </form>
    </section>
  </main>
</template>
