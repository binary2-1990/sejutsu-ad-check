<script setup lang="ts">
import { BUSINESS_LABEL, type Business } from '~~/shared/rules'
definePageMeta({ middleware: 'auth' })
useHead({ title: '管理画面' })
const route = useRoute()
const { data: me, refresh: refreshMe } = await useFetch('/api/me')
const { data: history, refresh: refreshHistory } = await useFetch('/api/checks')
const business = ref<Business>('judo')
const text = ref('')
const busy = ref(false)
const error = ref('')
async function run() {
  error.value = ''
  busy.value = true
  try {
    track('feature_use', { feature: 'check' })
    const { id } = await $fetch('/api/checks', { method: 'POST', body: { text: text.value, business: business.value } })
    await navigateTo(`/dashboard/checks/${id}`)
  } catch (e) {
    error.value = apiError(e)
    await refreshMe()
  } finally {
    busy.value = false
  }
}
async function remove(id: string) {
  await $fetch(`/api/checks/${id}`, { method: 'DELETE' })
  await refreshHistory()
}
const fmt = (d: string | Date) => new Date(d).toLocaleString('ja-JP', { dateStyle: 'short', timeStyle: 'short' })
</script>
<template>
  <div class="page">
    <div class="wrap">
      <div class="dash-head">
        <div>
          <span class="eyebrow">Dashboard</span>
          <h1 style="font-size:26px;margin:0">広告文をチェック</h1>
        </div>
        <span class="muted">{{ me?.email }}</span>
      </div>
      <div v-if="route.query.billing === 'success'" class="notice" style="margin-bottom:16px">お申し込みありがとうございます。有料プランが有効になりました（反映まで数秒かかることがあります）。</div>
      <BillingCard v-if="me" :me="me" />
      <div class="card" style="margin-top:16px">
        <label>業態</label>
        <div class="row" style="gap:20px">
          <label v-for="(label, key) in BUSINESS_LABEL" :key="key" style="display:flex;gap:8px;align-items:center;margin:0;font-weight:500">
            <input v-model="business" type="radio" name="business" :value="key">{{ label }}
          </label>
        </div>
        <label for="ad">広告文</label>
        <textarea id="ad" v-model="text" rows="10" placeholder="ホームページ、チラシ、ホットペッパー、Googleビジネスプロフィール、SNS投稿などの文章をそのまま貼り付けてください。" />
        <div class="hint">{{ text.length.toLocaleString() }} / 6,000文字。住所や電話番号はそのままで構いません。</div>
        <p v-if="error" class="err">{{ error }}</p>
        <div class="row" style="margin-top:16px">
          <button :disabled="busy || text.trim().length < 10" @click="run">{{ busy ? 'AIが確認しています（20〜40秒）…' : 'チェックする' }}</button>
        </div>
      </div>
      <h2 style="font-size:18px;margin-top:40px">履歴</h2>
      <div class="card" style="padding:8px 20px">
        <table v-if="history?.length">
          <tbody>
            <tr v-for="h in history" :key="h.id">
              <td style="width:130px" class="muted">{{ fmt(h.createdAt) }}</td>
              <td><NuxtLink :to="`/dashboard/checks/${h.id}`">{{ h.input }}…</NuxtLink></td>
              <td style="width:80px;text-align:right"><button class="quiet sm" @click="remove(h.id)">削除</button></td>
            </tr>
          </tbody>
        </table>
        <p v-else class="muted" style="margin:12px 0">まだチェックした広告はありません。履歴は90日間保存されます。</p>
      </div>
    </div>
  </div>
</template>
