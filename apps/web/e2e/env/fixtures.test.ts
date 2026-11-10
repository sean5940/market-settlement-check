// integration 시험이 올리는 고정 파일의 환경 확인(vitest).
// 인수 시험을 뺀 vitest 실행에서 도는 시험이다. 제품 코드를 부르지 않아 스텁 위에서도 통과해야 한다.
import { describe, expect, it } from 'vitest'
import {
  emptyCsv,
  encryptedXlsx,
  f36SettleCsv,
  fcpOrderXlsx,
  fcpSettleCsv,
  fmixOrderXlsx,
  fmixSettleCsv,
  fnodiffOrderXlsx,
  fnodiffSettleCsv,
  funkCsv,
  reportPdf,
} from '../../test/acceptance/fixtures/build-fixtures'

const BUILDERS = {
  fmixOrderXlsx,
  fmixSettleCsv,
  f36SettleCsv,
  fnodiffOrderXlsx,
  fnodiffSettleCsv,
  fcpOrderXlsx,
  fcpSettleCsv,
  funkCsv,
  emptyCsv,
  reportPdf,
  encryptedXlsx,
}

describe('integration 고정 파일', () => {
  it('env: integration 시험이 올리는 고정 파일은 비어 있지 않고 두 번 만들어도 바이트가 같다', () => {
    for (const [name, build] of Object.entries(BUILDERS)) {
      const first = Buffer.from(build())
      const second = Buffer.from(build())
      expect(first.length, `${name} 이 비었다`).toBeGreaterThan(0)
      expect(Buffer.compare(first, second), `${name} 이 만들 때마다 다르다`).toBe(0)
    }
  })
})
