<script setup lang="ts">
definePageMeta({ permission: 'sdm.dashboard.view' })
</script>

<template>
  <div class="erp-grid">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="erp-page-title">SDM</h1>
        <p class="erp-muted">Foundation SDM awal: persons, employments, placements.</p>
      </div>
      <button class="erp-btn erp-btn--primary">Tambah Karyawan</button>
    </div>

    <section class="erp-card">
      <div class="erp-card__header">SDM Data Foundation</div>
      <div class="erp-card__body">
        <table class="erp-table">
          <thead><tr><th>Layer</th><th>Endpoint</th><th>Permission</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>Person</td><td>/api/v1/sdm/persons</td><td>sdm.persons.view</td><td><span class="erp-badge erp-badge--warn">Skeleton</span></td></tr>
            <tr><td>Employment</td><td>/api/v1/sdm/employments</td><td>sdm.employments.view</td><td><span class="erp-badge erp-badge--warn">Skeleton</span></td></tr>
            <tr><td>Placement</td><td>/api/v1/sdm/placements</td><td>sdm.placements.view</td><td><span class="erp-badge erp-badge--warn">Skeleton</span></td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
