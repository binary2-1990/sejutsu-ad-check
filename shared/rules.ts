import type { Finding } from './check'

/**
 * 「あん摩マッサージ指圧師、はり師、きゅう師及び柔道整復師等の広告に関するガイドライン」
 * （厚生労働省 令和7年2月）で広告できない例として挙げられている語句を中心にした簡易ルール。
 * ブラウザだけで動く即時チェック（LPのデモ・AIへのヒント）に使う。最終判断はAIと利用者が行う。
 */
export type Business = 'judo' | 'ahaki' | 'unlicensed'

export const BUSINESS_LABEL: Record<Business, string> = {
  judo: '接骨院・整骨院（柔道整復師）',
  ahaki: '鍼灸院・マッサージ院（あはき師）',
  unlicensed: '整体・リラクゼーション（国家資格なし）',
}

interface Rule {
  pattern: RegExp
  level: Finding['level']
  category: string
  reason: string
  suggestion: string
  only?: Business[]
}

const RULES: Rule[] = [
  // 医療と紛らわしい表現
  { pattern: /診療(日|時間)?|診察(時間)?|初診|再診|往診|訪問診療/g, level: 'ng', category: '医療と紛らわしい表現', reason: '医療機関と誤認させる語は広告できません。', suggestion: '「施術日」「受付時間」「初回」「出張施術」などに言い換え' },
  { pattern: /治療所|メディカル|クリニック|リハビリ/g, level: 'ng', category: '医療と紛らわしい表現', reason: '名称や説明に医療機関と誤認させる語は使えません。', suggestion: '「施術所」「接骨院」「鍼灸院」など業態が分かる語に' },
  { pattern: /(腰痛|ぎっくり腰|坐骨神経痛|ヘルニア|膝の痛み|膝痛|肩こり|五十肩|四十肩|頭痛|自律神経失調症?|不眠|冷え性|不妊|むち打ち|側弯症?|ストレートネック)/g, level: 'caution', category: '症状・適応症', reason: '症状名を挙げて施術の効果をうたう表現は、適応症の広告とみなされやすく、無資格の施術所では特に不適切とされています。', suggestion: '症状名を出さず、施術の種類・時間・料金などの事実だけを記載' },
  { pattern: /(改善|解消|根本(治療|改善)|完治|治る|治します|即効|劇的|99%|100%|再発しない)/g, level: 'ng', category: '効能・効果の誇大表現', reason: '効能や改善を断定・強調する表現は広告できません（誇大広告にも当たり得ます）。', suggestion: '効果の約束は削り、施術内容・所要時間などの事実に置き換え' },
  { pattern: /(骨盤矯正|小顔矯正|背骨矯正|姿勢(改善|矯正)|猫背矯正|O脚矯正|産後骨盤)/g, level: 'ng', category: '施術内容・効能を示す語', reason: '効能や優良性を示す施術名は名称・広告に使えません。', suggestion: '「もみりょうじ」「ほねつぎ」など認められた業務の種類のみ記載' },
  { pattern: /(各種)?保険(取扱|取り扱い|適用|が使え)|労災(保険)?(取扱|対応)|自賠責|交通事故(専門|取扱|対応)/g, level: 'ng', category: '保険・公的認定', reason: '「各種保険取扱い」「交通事故取扱い」のような表示は広告できません。療養費支給申請ができる旨は、医師の同意が必要な旨とあわせた場合に限り可能です。', suggestion: '「療養費支給申請ができます（医師の同意が必要な場合があります）」' , only: ['judo', 'ahaki'] },
  { pattern: /厚生労働省(認定|認可)|知事(認定|認可)|国が認めた|公的に認められた|指定(院|施術所)/g, level: 'ng', category: '保険・公的認定', reason: '公的な認定・指定を示す表示は広告できません。', suggestion: '「開設届出済」のみ記載可能' },
  { pattern: /(地域|県内|市内|業界)?(No\.?1|ナンバーワン|唯一|一番|日本一|最高|最先端|最新式|口コミ(サイト)?(で)?1位|ランキング1位)/gi, level: 'ng', category: '比較優良・誇大', reason: '他と比べて優れていると示す表現は広告できません。', suggestion: '比較表現を削除' },
  { pattern: /(テレビ|雑誌|メディア)(で|に)?(紹介|掲載|出演)|芸能人|有名人|プロ選手(も)?(愛用|御用達|通う)|トレーナー(を)?担当/g, level: 'ng', category: '比較優良・誇大', reason: 'メディア掲載や有名人の推薦・受療を示す表現は広告できません。', suggestion: '削除' },
  { pattern: /(痛くない鍼|無痛(治療|施術)?|高い技術|ゴッドハンド|神の手|名医|熟練の技|〇〇流|[一-龠ぁ-んァ-ン]+流(指圧|整体|接骨))/g, level: 'ng', category: '技能・経歴の表示', reason: '技能や方法の優秀さを示す表現は広告できません。', suggestion: '国家資格の種類のみ記載（例：はり師・きゅう師（国家資格保有））' },
  { pattern: /(女性専門|女性専用|交通事故専門|スポーツ専門|アスリート専門|子ども専門|〇〇専門院)/g, level: 'caution', category: '対象者の限定', reason: '対象者を限定する語は名称・広告に使えないとされています。', suggestion: '対象者を示す語を外す' },
  { pattern: /(整体|カイロプラクティック|オステオパシー)(師|院)?/g, level: 'caution', category: '民間資格・業務の種類', reason: '国家資格の施術所が「整体」など民間の名称を広告することはできません。', suggestion: '「もみりょうじ」「ほねつぎ（接骨）」など認められた表記に', only: ['judo', 'ahaki'] },
  { pattern: /(マッサージ|あん摩|指圧|鍼|はり治療|お灸|接骨|整骨|ほねつぎ)/g, level: 'ng', category: '国家資格の誤認', reason: '国家資格がないのに資格が必要な業務と誤認させる表示はできません。', suggestion: '「リラクゼーション」「ボディケア」など、資格業務と誤認されない表現に', only: ['unlicensed'] },
  { pattern: /(今すぐ|手遅れ|放っておくと|命に関わ|悪化する前に|一生治らない)/g, level: 'ng', category: '不安をあおる表現', reason: '根拠の乏しい情報で不安や受療を過度にあおる表現は広告できません。', suggestion: '削除' },
  { pattern: /(初回|今だけ|期間限定)?(\d{1,2}%|半額|無料|0円|ワンコイン)(オフ|OFF|割引)?/g, level: 'caution', category: '料金の強調', reason: '費用の安さを過度に強調する表現は避けるべきとされています。', suggestion: '通常料金と条件を併記し、強調しすぎない' },
  { pattern: /(ビフォー|before|施術前).{0,6}(アフター|after|施術後)/gi, level: 'caution', category: '施術前後の写真', reason: '加工・修正した施術前後の写真は掲載できません。未加工でも効果を暗示する使い方は避けてください。', suggestion: '写真を外すか、施術風景・院内写真に' },
]

export function quickCheck(text: string, business: Business): Finding[] {
  const out: Finding[] = []
  const seen = new Set<string>()
  for (const r of RULES) {
    if (r.only && !r.only.includes(business)) continue
    for (const m of text.matchAll(r.pattern)) {
      const quote = m[0]
      const key = `${r.category}:${quote}`
      if (seen.has(key)) continue
      seen.add(key)
      out.push({ quote, level: r.level, category: r.category, reason: r.reason, suggestion: r.suggestion })
    }
  }
  return out
}
