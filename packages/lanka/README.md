# @simpleidealabs/lanka

Sri Lanka toolkit: amounts in words, NIC and phone checks, districts, and holidays. No dependencies, no network calls. Each part has its own import, so an app loads only what it uses.

```sh
npm i @simpleidealabs/lanka
```

## Amounts in words

```ts
import { amountToWords, numberToWords } from "@simpleidealabs/lanka/words";

amountToWords("2,500.50", { style: "cheque" });
// { ok: true, text: "Two thousand five hundred rupees and fifty cents only" }

numberToWords(2500, { lang: "si" }); // දෙදහස් පන්සියය
numberToWords(2500, { lang: "ta" }); // இரண்டாயிரத்து ஐந்நூறு
numberToWords(2500000, { grouping: "south-asian" }); // twenty-five lakh
```

Up to 999,999,999,999.99, worked out in whole cents. Anything else gives `{ ok: false, reason }`.

## NIC

```ts
import { parseNic, toNewNic } from "@simpleidealabs/lanka/nic";

parseNic("853400937V"); // { valid: true, format: "old", birthDate: "1985-12-05", sex: "male", ... }
toNewNic("853400937V"); // "198534000937"
```

`valid` means the number is built correctly. It does not prove that the card or the person exists, and the check digit is not checked.

## Phone

```ts
import { parsePhone, formatPhone } from "@simpleidealabs/lanka/phone";

parsePhone("+94 77 123 4567"); // { valid: true, type: "mobile", e164: "+94771234567", national: "077 123 4567", originalNetwork: "Dialog" }
formatPhone("0112345678", "international"); // "+94 11 234 5678"
```

People can keep their number when they change network, so `originalNetwork` is only who first received the prefix.

## Provinces and districts

```ts
import { provinces, districts, districtsOf } from "@simpleidealabs/lanka/places";

districtsOf("western"); // Colombo, Gampaha, Kalutara, each with en, si and ta names
```

## Holidays

```ts
import { holidays, isHoliday, nextWorkingDay } from "@simpleidealabs/lanka/holidays";

isHoliday("2027-05-19");               // { known: true, holiday: true, holidays: [...] }
isHoliday("2027-05-19", "mercantile"); // { known: true, holiday: false, holidays: [] }
isHoliday("2030-01-01");               // { known: false }
nextWorkingDay("2026-12-24");          // { known: true, date: "2026-12-28" }
```

Has 2026 and 2027. For other years the answer is `{ known: false }`, which does not mean "not a holiday". The government can change holidays during the year. Poya days carry `poya: true` and are not marked `mercantile`, as in the government calendar.

MIT licence.
