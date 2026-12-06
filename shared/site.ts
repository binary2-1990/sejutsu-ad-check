/** サービスごとに変える設定はここに集約する */
export const SITE = {
  /** 計測・識別用のID（リポジトリ名と同じ） */
  id: 'sejutsu-ad-check',
  name: '施術所広告チェック',
  shortName: '施術所広告チェック',
  description: '接骨院・鍼灸院・マッサージ院・整体院の広告文を貼るだけで、厚労省の広告ガイドラインに照らして違反になりやすい表現と言い換え案を示します。',
  priceMonthly: 980,
  priceYearly: 9800,
  /** 1か月あたりのAIチェック回数（無料・有料） */
  limits: { free: 3, paid: 100 },
  serviceSummary:
    '本サービスは、利用者が入力した施術所の広告文を、AIおよび簡易ルールにより「あん摩マッサージ指圧師、はり師、きゅう師及び柔道整復師等の広告に関するガイドライン」等に照らして確認し、注意が必要な表現と言い換え案を提示するものです。',
  disclaimer:
    '本サービスの指摘は参考情報であり、法的な判断や行政の見解を示すものではありません。AIの出力には誤りや見落としが含まれる可能性があります。広告の最終的な内容と責任は利用者にあり、判断に迷う場合は保健所等の行政窓口にご確認ください。',
  extraTokushoho: [['参照資料', '厚生労働省「あん摩マッサージ指圧師、はり師、きゅう師及び柔道整復師等の広告に関するガイドライン」（令和7年2月）']] as [string, string][],
  dataHandling: '入力された広告文はAIでのチェックのために送信し、結果とともに最大90日保存します（管理画面から削除できます）。',
} as const

export const yen = (n: number) => `${n.toLocaleString('ja-JP')}円`
export const priceLabel = `月額${yen(SITE.priceMonthly)}（税込）／年額${yen(SITE.priceYearly)}（税込）`
