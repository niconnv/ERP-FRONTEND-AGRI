<script setup lang="ts">
definePageMeta({ permission: 'admn.dashboard.view' })
</script>

<template>
  <div class="erp-grid">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="erp-page-title">Admin / ADMN</h1>
        <p class="erp-muted">User, role, menu, permission matrix.</p>
      </div>
      <button class="erp-btn erp-btn--primary">Tambah User</button>
    </div>

    <section class="erp-card">
      <div class="erp-card__header">ADMN Resources</div>
      <div class="erp-card__body">
        <table class="erp-table">
          <thead><tr><th>Resource</th><th>Permission</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>Users</td><td>admn.users.view</td><td><span class="erp-badge erp-badge--warn">Skeleton</span></td></tr>
            <tr><td>Roles</td><td>admn.roles.view</td><td><span class="erp-badge erp-badge--warn">Skeleton</span></td></tr>
            <tr><td>Menus</td><td>admn.menus.view</td><td><span class="erp-badge erp-badge--warn">Skeleton</span></td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
