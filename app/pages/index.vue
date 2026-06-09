<script setup lang="ts">
type DashboardKpi = {
  title: string
  value: string
  description: string
  badgeVariant: 'pending' | 'approved' | 'info' | 'neutral'
  badgeLabel: string
}

definePageMeta({ permission: 'core.home.view' })

const isLoading = false
const hasError = false

const kpis: DashboardKpi[] = [
  {
    title: 'Approval Pending',
    value: '0',
    description: 'dokumen menunggu aksi',
    badgeVariant: 'pending',
    badgeLabel: 'PRD-104',
  },
  {
    title: 'Notifikasi',
    value: '0',
    description: 'pesan baru hari ini',
    badgeVariant: 'info',
    badgeLabel: 'Realtime',
  },
  {
    title: 'User',
    value: 'Demo',
    description: 'role belum login',
    badgeVariant: 'neutral',
    badgeLabel: 'Session',
  },
  {
    title: 'Announcement',
    value: 'Ready',
    description: 'kanal pengumuman aktif',
    badgeVariant: 'approved',
    badgeLabel: 'Aktif',
  },
]
</script>

<template>
  <div class="dashboard-page">
    <header class="dashboard-page__header">
      <div>
        <h1 class="erp-page-title">Dashboard Operasional</h1>
        <p class="erp-muted">Home awal sesuai PRD-104: approval, notifikasi, user info, announcement.</p>
      </div>
      <div class="dashboard-page__actions">
        <AppBadge variant="approved" label="Core Ready" />
        <AppButton variant="secondary">Refresh</AppButton>
      </div>
    </header>

    <LoadingState
      v-if="isLoading"
      title="Memuat dashboard"
      description="Mengambil ringkasan operasional aktif."
      :rows="4"
    />

    <ErrorState
      v-else-if="hasError"
      title="Dashboard gagal dimuat"
      message="Data ringkasan belum tersedia dari layanan core."
      code="CORE_HOME_UNAVAILABLE"
    />

    <template v-else>
      <section class="dashboard-page__kpi-grid" aria-label="Ringkasan dashboard">
        <article
          v-for="item in kpis"
          :key="item.title"
          class="erp-card dashboard-kpi"
        >
          <div class="erp-card__header dashboard-kpi__header">
            <span>{{ item.title }}</span>
            <AppBadge :variant="item.badgeVariant" :label="item.badgeLabel" />
          </div>
          <div class="erp-card__body dashboard-kpi__body">
            <strong>{{ item.value }}</strong>
            <span class="erp-muted">{{ item.description }}</span>
          </div>
        </article>
      </section>

      <section class="erp-card dashboard-workbench">
        <div class="erp-card__header dashboard-workbench__header">
          <span>Workbench Hari Ini</span>
          <AppBadge variant="neutral" label="Aktif: auth/admn/core/sdm" />
        </div>
        <div class="erp-card__body dashboard-workbench__body">
          <EmptyState
            title="Belum ada antrean kerja"
            description="Approval, notifikasi, dan announcement akan tampil setelah endpoint core tersedia."
            action-label="Lihat Modul SDM"
          />
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.dashboard-page {
  display: grid;
  gap: var(--sp-3);
}

.dashboard-page__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-3);
}

.dashboard-page__actions {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  flex-wrap: wrap;
}

.dashboard-page__kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--sp-3);
}

.dashboard-kpi__header,
.dashboard-workbench__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
}

.dashboard-kpi__body {
  display: grid;
  gap: var(--sp-1);
}

.dashboard-kpi__body strong {
  color: var(--c-text);
  font-size: var(--fs-xl);
  font-weight: var(--fw-semibold);
  line-height: var(--lh-tight);
}

.dashboard-workbench__body {
  padding: var(--sp-2);
}

@media (max-width: 960px) {
  .dashboard-page__kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .dashboard-page__header {
    display: grid;
  }

  .dashboard-page__kpi-grid {
    grid-template-columns: 1fr;
  }
}
</style>
