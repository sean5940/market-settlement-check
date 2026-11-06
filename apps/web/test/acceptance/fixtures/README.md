# 인수 시험 고정 파일

이 디렉토리는 인수 시험(widget `test/acceptance/`, e2e `e2e/`)이 같이 쓰는 고정 파일의 행 데이터와 생성기를 둔다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `rows.ts` | F-MIX·F-36·F-NODIFF·F-CP·F-UNK 의 머리 행·데이터 행·기대 분류표 |
| `build-fixtures.ts` | 고정 파일 생성기. XLSX·CSV(UTF-8 BOM, EUC-KR)·pdf·F-BIG·암호 파일을 `Uint8Array` 로 낸다 |
| `agile-encryption.ts` | ECMA-376 Agile Encryption 암호화·복호화(`node:crypto`) |
| `encrypted.xlsx` | 비밀번호 `test` 가 걸린 F-MIX 주문 xlsx. 생성기 출력을 한 번 디스크에 써서 커밋했다 |

## 결정성

같은 함수를 부르면 언제나 같은 바이트가 나온다. `env-fixtures.test.ts` 가 시계를 바꿔 가며 두 번 만들어 바이트를 비교한다.

- XLSX: 문서 속성(작성자·작성·수정 시각)을 고정하고, 압축을 끄고(`compression: false`), zip 헤더의 수정 시각을 `freezeZipTimestamps` 로 1980-01-01 00:00 에 맞춘다. 날짜 칸은 `Date.UTC` 산술로 만든 엑셀 일련번호라 시간대에 흔들리지 않는다.
- F-BIG: 시드 고정 난수(`mulberry32`)만 쓴다.
- 암호 파일: 소금·검증 입력·중간 키·HMAC 키를 고정 문자열에서 SHA-512 로 뽑는다. 난수 호출이 없다.

## encrypted.xlsx 를 만든 방법

이 환경에 `msoffcrypto-tool` 이 없어서 생성기 안의 `encryptedXlsx()`(= `encryptAgile(fmixOrderXlsx(), 'test')`)로 만들었다.

1. 임시 시험 파일(`fixtures/write-encrypted.probe.test.ts`)에서 `fs.writeFileSync(new URL('./encrypted.xlsx', import.meta.url), encryptedXlsx())` 를 한 번 실행했다.
2. 그 시험 파일은 저장소에서 지웠다.
3. `env-fixtures.test.ts` 가 커밋된 파일이 생성기 출력과 바이트 단위로 같은지, 비밀번호 `test` 로 풀면 `fmixOrderXlsx()` 와 같은 바이트가 나오는지 확인한다.

암호화 파라미터는 `msoffcrypto-tool -e` 와 같다. AES-256-CBC, SHA-512, 소금 16바이트, spinCount 100000, 비밀번호 `test`.

`msoffcrypto-tool` 이 있는 환경에서는 같은 형식을 이렇게 만들 수 있다. 소금과 키가 난수라 바이트는 커밋된 파일과 다르다.

```sh
msoffcrypto-tool -e -p test <F-MIX 주문 xlsx> encrypted.xlsx
```

## 확인하지 못한 것

- `msoffcrypto-tool` 과 Excel 이 이 파일을 여는지 확인하지 못했다. 자체 복호 왕복(`decryptAgile`)만 시험한다.
- `\x06DataSpaces` 저장소를 넣지 않았다. `readTable` 이 읽는 `EncryptionInfo`·`EncryptedPackage` 스트림만 있다. Excel 에서 직접 여는 것은 확인하지 못했다.
- SheetJS 의 CFB 쓰기는 `\x01Sh33tJ5` 스트림을 항상 하나 더 넣는다. 판독에는 영향이 없다.
