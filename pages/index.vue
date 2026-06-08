<script setup lang="ts">
definePageMeta({ permission: 'core.home.view' })
</script>

<template>
  <div class="erp-grid">
    <div>
      <h1 class="erp-page-title">Dashboard Operasional</h1>
      <p class="erp-muted">Home awal sesuai PRD-104: approval, notifikasi, user info, announcement.</p>
    </div>

    <div class="erp-grid erp-grid--4">
      <section class="erp-card">
        <div class="erp-card__header">Approval Pending</div>
        <div class="erp-card__body"><strong>0</strong><div class="erp-muted">menunggu aksi</div></div>
      </section>
      <section class="erp-card">
        <div class="erp-card__header">Notifikasi</div>
        <div class="erp-card__body"><strong>0</strong><div class="erp-muted">baru hari ini</div></div>
      </section>
      <section class="erp-card">
        <div class="erp-card__header">User</div>
        <div class="erp-card__body"><strong>Demo</strong><div class="erp-muted">role belum login</div></div>
      </section>
      <section class="erp-card">
        <div class="erp-card__header">Announcement</div>
        <div class="erp-card__body"><span class="erp-badge erp-badge--ok">Ready</span></div>
      </section>
    </div>
  </div>
</template>
