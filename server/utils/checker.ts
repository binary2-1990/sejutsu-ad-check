import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import type { H3Event } from 'h3'
import { z } from 'zod'
import type { CheckResult } from '~~/shared/check'
import { BUSINESS_LABEL, quickCheck, type Business } from '~~/shared/rules'

const ResultSchema = z.object({
  summary: z.string().describe('全体の所見を日本語2〜3文で。重大な問題の有無を最初に'),
  findings: z.array(
    z.object({
      quote: z.string().describe('問題のある箇所を入力文からそのまま抜き出した文字列（改変しない・短く）'),
      level: z.enum(['ng', 'caution']).describe('ng=ガイドライン上広告できない／caution=誤認・誇大のおそれがあり見直し推奨'),
      category: z.string().describe('分類（例：医療と紛らわしい表現、症状・適応症、効能の誇大表現、比較優良、保険・公的認定、技能・経歴、料金の強調、国家資格の誤認）'),
      reason: z.string().describe('なぜ問題か。1〜2文'),
      suggestion: z.string().describe('具体的な言い換え案、または「削除」'),
    }),
  ),
  rewrite: z.string().describe('問題箇所を直した広告文の全文。元の構成と事実（住所・時間・料金など）は保ち、効果の約束は入れない'),
})

const SYSTEM = `あなたは日本の施術所（接骨院・整骨院、鍼灸院、マッサージ院、整体・リラクゼーション）の広告規制に詳しい確認担当者です。
厚生労働省「あん摩マッサージ指圧師、はり師、きゅう師及び柔道整復師等の広告に関するガイドライン」（令和7年2月）、あはき法第7条・柔道整復師法第24条（広告できる事項の限定列挙）、景品表示法の考え方に基づき、広告文の問題点を指摘します。

判断の要点:
- 国家資格の施術所は、法令で認められた事項（施術者の資格の種類、施術所の名称・所在地・電話、施術日時、予約の有無、出張施術、療養費支給申請ができる旨〔医師の同意が必要な旨を併記〕、開設届出済 等）以外は広告できない。症状名・効能・技能の優秀さ・比較優良・メディア掲載・有名人・公的認定・各種保険取扱いは不可。
- 「診療」「初診」「往診」「クリニック」「メディカル」など医療と紛らわしい語は不可。
- 国家資格のない整体・リラクゼーションは、資格業務（マッサージ・あん摩・指圧・鍼・灸・接骨）と誤認させる表示、症状（腰痛・膝の痛み・慢性の肩こり等）への効果をうたう表示が不適切。
- 不安をあおる表現、安さの過度な強調、加工した施術前後写真は不可。
- 判断がガイドラインの文言だけでは決まらないものは caution とし、理由に「行政に確認推奨」と書く。
- 問題がない箇所を無理に指摘しない。quote は必ず入力文に含まれる文字列にする。
- 法的な断定は避け、「ガイドライン上広告できないとされています」のように書く。`

export async function checkAd(event: H3Event, text: string, business: Business): Promise<CheckResult> {
  const hints = quickCheck(text, business)
  // 開発環境でAPIキー未設定のときは簡易ルールだけで結果を返す（画面確認用）
  if (import.meta.dev && !useRuntimeConfig(event).anthropicApiKey) {
    return {
      summary: '【開発モード】APIキー未設定のため、簡易ルールのみの結果です。本番ではAIが文脈を読んで判定し、全文の書き換え案を作ります。',
      findings: hints,
      rewrite: '（開発モードでは書き換え案は作成されません）',
    }
  }
  const res = await callAi(() =>
    useAnthropic(event).beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      output_config: { format: betaZodOutputFormat(ResultSchema), effort: 'medium' },
      messages: [
        {
          role: 'user',
          content: `# 業態\n${BUSINESS_LABEL[business]}\n\n# 簡易ルールで引っかかった語（参考。誤検知もあり得る）\n${
            hints.map((h) => `- ${h.quote}（${h.category}）`).join('\n') || 'なし'
          }\n\n# 広告文\n<ad>\n${text}\n</ad>`,
        },
      ],
      ...FALLBACK,
    }),
  )
  if (res.stop_reason === 'refusal' || !res.parsed_output) {
    throw createError({ statusCode: 422, message: 'この文章はチェックできませんでした。内容を見直して再度お試しください。' })
  }
  const out = res.parsed_output
  // 入力にない引用は捨てる（ハイライトできないため）
  return { ...out, findings: out.findings.filter((f) => f.quote && text.includes(f.quote)) }
}
