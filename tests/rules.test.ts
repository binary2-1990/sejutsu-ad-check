import { describe, expect, it } from 'vitest'
import { quickCheck } from '../shared/rules'
import { segmentText } from '../shared/check'

describe('quickCheck', () => {
  it('医療と紛らわしい語・保険取扱いを拾う', () => {
    const f = quickCheck('診療時間 9:00〜。各種保険取扱い', 'judo')
    expect(f.map((x) => x.category)).toEqual(expect.arrayContaining(['医療と紛らわしい表現', '保険・公的認定']))
  })
  it('無資格の業態ではマッサージを国家資格の誤認として拾う', () => {
    expect(quickCheck('全身マッサージ60分', 'unlicensed').some((x) => x.category === '国家資格の誤認')).toBe(true)
    expect(quickCheck('全身マッサージ60分', 'ahaki').some((x) => x.category === '国家資格の誤認')).toBe(false)
  })
  it('問題のない文は指摘しない', () => {
    expect(quickCheck('はり師・きゅう師（国家資格保有）。受付時間 10:00〜19:00。予約優先。', 'ahaki')).toEqual([])
  })
})

describe('segmentText', () => {
  it('指摘箇所で区切り、重なりは先勝ち', () => {
    const s = segmentText('腰痛を改善します', [
      { quote: '腰痛', level: 'caution' },
      { quote: '改善', level: 'ng' },
      { quote: '腰痛を', level: 'ng' },
    ])
    expect(s.map((x) => x.text)).toEqual(['腰痛', 'を', '改善', 'します'])
    expect(s[0].index).toBe(0)
  })
})
