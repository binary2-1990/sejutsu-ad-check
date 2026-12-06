<script setup lang="ts">
import { SITE } from '~~/shared/site'
import { BUSINESS_LABEL, quickCheck, type Business } from '~~/shared/rules'
useHead({ title: `${SITE.name}｜接骨院・鍼灸院・整体院の広告文をガイドラインでチェック` })

const SAMPLE = `【〇〇整骨院】駅徒歩3分
腰痛・肩こり・ぎっくり腰でお悩みの方へ。
地域No.1の実績！骨盤矯正で姿勢改善、根本治療を目指します。
各種保険取扱い・交通事故専門。
初診料0円キャンペーン中（今月末まで）
診療時間 9:00〜20:00（日曜休診）`
const business = ref<Business>('judo')
const text = ref(SAMPLE)
const findings = computed(() => quickCheck(text.value, business.value))
// デモを触った人の数を計測（1回だけ）
let demoTracked = false
watch([text, business], () => {
  if (demoTracked) return
  demoTracked = true
  track('demo_use')
})

const faqs = [
  ['法律の専門家の判断と同じですか？', 'いいえ。厚生労働省のガイドラインなど公開資料に照らして、注意が必要な表現を洗い出す参考ツールです。判断に迷う表現は、管轄の保健所に確認することをおすすめします。'],
  ['どんな文章に使えますか？', 'ホームページ、チラシ、看板、ホットペッパービューティー、Googleビジネスプロフィール、Instagramの投稿文など、文章であれば何でも貼り付けられます。1回6,000文字まで。'],
  ['国家資格のない整体・リラクゼーションでも使えますか？', '使えます。業態で「整体・リラクゼーション」を選ぶと、資格業務と誤認されやすい表現や、症状への効果をうたう表現を重点的に確認します。'],
  ['入力した文章はどう扱われますか？', 'チェックのためにAI（Anthropic社のClaude）へ送信し、結果とともに90日間保存します。管理画面からいつでも削除できます。AIの学習には使われません。'],
  ['解約はどうすればいいですか？', '管理画面の「支払い方法・解約」からいつでも手続きできます。次回更新日以降の請求は発生しません。'],
]
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
        <span class="eyebrow">厚労省 広告ガイドライン（令和7年2月）対応</span>
        <h1>その広告文、ガイドライン違反になっていませんか。</h1>
        <p class="lead">接骨院・鍼灸院・マッサージ院・整体院の広告文を貼るだけ。広告できない表現をAIが洗い出し、そのまま使える言い換え案まで作ります。</p>
        <div class="row">
          <NuxtLink to="/login" class="btn lg arrow" data-track="hero">無料でチェックする</NuxtLink>
          <a href="#demo" data-track="hero_demo" class="btn lg secondary">登録せずに試す</a>
        </div>
        <p class="note">無料プランは月{{ SITE.limits.free }}回まで。クレジットカード登録は不要です。</p>
        </div>
        <div class="preview" aria-hidden="true">
          <div class="bar"><span>チェック結果の例</span><span><span class="tag ng">要修正 3</span> <span class="tag warn">要確認 1</span></span></div>
          <p style="line-height:2;margin:0 0 14px">慢性的な<span class="ng-mark">肩こり</span>を<span class="ng-mark">根本から改善</span>。<span class="ng-mark">テレビで紹介</span>された人気院です。<span class="ng-mark">診療時間</span> 10:00〜19:00</p>
          <div style="border-top:1px dashed var(--line);padding-top:12px" class="stack">
            <div><span class="tag ng">要修正</span> <strong>「根本から改善」</strong><div class="small muted">効能を断定する表現は広告できません。</div><div class="small" style="color:var(--primary)">言い換え：施術内容と所要時間のみを記載</div></div>
            <div><span class="tag ng">要修正</span> <strong>「診療時間」</strong><div class="small muted">医療機関と誤認させる語です。</div><div class="small" style="color:var(--primary)">言い換え：受付時間</div></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section line">
      <div class="wrap grid2" style="align-items:center">
        <div>
          <span class="eyebrow">Background</span>
          <h2>「腰痛」「肩こり」も、書き方次第で指導の対象に。</h2>
          <p class="lead">令和7年2月、厚生労働省が施術所の広告について初めてガイドラインを作りました。これまで当たり前に使われてきた表現にも、広告できないものが具体的に示されています。</p>
          <p class="muted">参照：厚生労働省「あん摩マッサージ指圧師、はり師、きゅう師及び柔道整復師等の広告に関するガイドライン」</p>
        </div>
        <div class="card">
          <table>
            <thead><tr><th>よく見かける表現</th><th>分類</th></tr></thead>
            <tbody>
              <tr><td>各種保険取扱い・交通事故取扱い</td><td><span class="tag ng">広告不可</span></td></tr>
              <tr><td>診療時間・初診・往診</td><td><span class="tag ng">広告不可</span></td></tr>
              <tr><td>骨盤矯正・小顔矯正・姿勢改善</td><td><span class="tag ng">広告不可</span></td></tr>
              <tr><td>地域No.1・テレビで紹介</td><td><span class="tag ng">広告不可</span></td></tr>
              <tr><td>腰痛・膝の痛み・慢性の肩こり</td><td><span class="tag warn">書き方に注意</span></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="demo" class="section tint">
      <div class="wrap">
        <span class="eyebrow">Try it</span>
        <h2>登録せずに、いますぐ試せます</h2>
        <p class="lead">サンプルを書き換えたり、自院の文章を貼ったりしてみてください。ここではブラウザ内の簡易チェックだけが動きます。</p>
        <div class="card" style="margin-top:24px">
          <div class="row" style="gap:20px">
            <label v-for="(label, key) in BUSINESS_LABEL" :key="key" style="display:flex;gap:8px;align-items:center;margin:0;font-weight:500">
              <input v-model="business" type="radio" name="demo-business" :value="key">{{ label }}
            </label>
          </div>
          <textarea v-model="text" rows="7" style="margin-top:16px" aria-label="広告文" />
        </div>
        <div style="margin-top:20px"><CheckResultView :text="text" :findings="findings" :limit="5" /></div>
        <div class="notice" style="margin-top:20px">登録後のチェックでは、AIが文脈まで読んで判定します（例：「肩こりの方にもご利用いただいています」のような遠回しな表現）。指摘ごとの言い換えと、直した全文も作ります。</div>
      </div>
    </section>

    <section id="how" class="section">
      <div class="wrap">
        <span class="eyebrow">How it works</span>
        <h2>使い方は3ステップ</h2>
        <div class="steps" style="margin-top:32px">
          <div><h3>メールで登録</h3><p>メールアドレスに届くリンクを開くだけ。パスワードは不要です。</p></div>
          <div><h3>広告文を貼る</h3><p>業態を選んで、ホームページやチラシの文章を貼り付けます。</p></div>
          <div><h3>指摘と書き換え案を確認</h3><p>問題のある箇所に印が付き、理由と言い換えが表示されます。直した全文はコピーしてそのまま使えます。</p></div>
        </div>
      </div>
    </section>

    <section class="section line">
      <div class="wrap">
        <span class="eyebrow">What we check</span>
        <h2>確認するポイント</h2>
        <div class="grid3" style="margin-top:28px">
          <div class="card"><h3>医療と紛らわしい表現</h3><p class="small muted">診療・初診・往診・クリニック・メディカル など</p></div>
          <div class="card"><h3>効能・症状の表現</h3><p class="small muted">改善・根本治療・即効、症状名を挙げた効果のうたい方</p></div>
          <div class="card"><h3>比較優良・権威づけ</h3><p class="small muted">地域No.1・唯一・メディア掲載・有名人の推薦</p></div>
          <div class="card"><h3>保険・公的認定</h3><p class="small muted">各種保険取扱い・交通事故取扱い・厚労省認定</p></div>
          <div class="card"><h3>技能・名称</h3><p class="small muted">痛くない鍼・ゴッドハンド・○○流・骨盤矯正</p></div>
          <div class="card"><h3>料金と不安のあおり</h3><p class="small muted">安さの過度な強調、受療を急がせる表現</p></div>
        </div>
      </div>
    </section>

    <PricingSection
      :free-items="[`AIチェック 月${SITE.limits.free}回`, '指摘ごとの言い換え案', '直した全文の作成', '履歴の保存（90日）']"
      :paid-items="[`AIチェック 月${SITE.limits.paid}回まで`, '複数院・複数媒体の文章をまとめて確認', '指摘ごとの言い換え案と全文の作成', '履歴の保存（90日）']"
    />

    <section id="faq" class="section line">
      <div class="wrap mid">
        <span class="eyebrow">FAQ</span>
        <h2>よくある質問</h2>
        <details v-for="[q, a] in faqs" :key="q"><summary>{{ q }}</summary><p>{{ a }}</p></details>
      </div>
    </section>

    <section class="section tint center">
      <div class="wrap mid">
        <h2>まずは、今の広告文を1回チェックしてみてください。</h2>
        <p class="lead">登録はメールアドレスだけ。無料プランのまま使い続けることもできます。</p>
        <NuxtLink to="/login" class="btn lg arrow" data-track="footer">無料でチェックする</NuxtLink>
      </div>
    </section>
  </div>
</template>
