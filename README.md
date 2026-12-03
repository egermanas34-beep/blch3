# Blokų grandinių 3 užzuotis - decentralizuota aplikacija

## Projekto aprašymas

Šio projekto tikslas - sukurti decentralizuotą prekių pirkimo ir pristatymo sistemą, naudojant Ethereum blokų grandinės technologiją ir Solidity programavimo kalba realizuotą išmaniąją sutartį.
Sistema leidžia pardavėjui skelbti prekes, pirkėjams jas įsigyti, o kurjeriams patvirtinti jų pristatymą. Išmanioji sutartis laikinai saugo pirkėjo sumokėtas lėšas ir užtikrina, kad jos pardavėjui taptų prieinamos tik įvykdžius nustatytas užsakymo sąlygas.

## Sprendžiama problema

Įprastame elektroninės prekybos procese pirkėjas turi pasitikėti pardavėju, atsakingu už mokėjimų administravimą. Decentralizuotoje sistemoje mokėjimų ir užsakymų valdymo taisyklės realizuojamos išmanioje sutartyje. Tokiu būdu siekiama sumažinti nesąžiningų veiksmų riziką ir užtikrinti skaidresnį prekybos procesą.

## Naudojamos technologijos

Solidity,
ethereum,
Hardhat 3.24.0,
Node.js 24.23.0,
npm 11.21.3,
ethers.js,
Mocha.

## Sistemos dalyviai ir jų teisės

Sistemoje dalyvauja trys pagrindiniai dalyviai:

### Pardavėjas(seller)

Jis gali pridėti naujas prekes, keisti prekių kainas, papildyti prekių likučius, keisti prekių aktyvumo būsenas, patvirtinti pirkėjų užsakymus, paskirti kurjerius užsakymams ir atsiimti lėšas už pristatytus užsakymus.

### Pirkėjas(buyer)

Jis gali peržiūrėti prekes ir jų informaciją, pateikti užsakymus ir sumokėti už prekes, atšaukti nepatvirtintus užsakymus, patvirtinti prekės gavimą, susigrąžinti lėšas praleidus pristatymo terminą ir atsiimti jam grąžintas lėšas.

### Kurjeris(courier)

Jis pristato jam priskirtus užsakymus ir patvirtina užsakymo pristatymą.

Kiekvienas dalyvis idetifikuojamas pagal savo Ethereum paskyros adrresą. Dalyvių teisės tikrinamos išmanioje sutartyje, naudojant modifikatorius ir require sąlygas.

## Pagrindinis verslo modelio scenarijus

1. Pardavėjas paskelbia prekę, nurodydamas jos pavadinimą, kainą ir kiekį.
2. Pirkėjas pasirenka prekę, nurodo norimą kiekį ir perveda tikslią užsakymo sumą į išmaniąją sutartį.
3. Išmanioji sutartis patikrina mokėjimą, sumažina prekės likutį ir sukuria užsakymą.
4. Pardavėjas patvirtina užsakymą, nuo šio momento pradedamas skaičiuoti 7 dienų pristatymo terminas.
5. Pardavėjas paskiria kurjerį.
6. Kurjeris iki nustatyto termino patvirtina pristatymą.
7. Pirkėjas patvirtina prekės gavimą.
8. Užsakymas pažymimas užbaigtu, o pardavėjui suteikiama teisė atsiimti sumokėtas lėšas.
9. Pardavėjas atsiima lėšas iš išmaniosios sutarties.

### Alternatyvūs scenarijai

Jeigu pardavėjas dar nepatvirtino užsakymo, pirkėjas gali jį atšaukti, atkurti prekės likutį ir atsiimti sumokėtą sumą.
Jeigu pardavėjas patvirtino užsakymą, tačiau per nustatytą laiko terminą jis nebuvo pristatytas, pirkėjas gali susigrąžinti sumokėtą sumą.
Jeigu praleidus terminą kurjeris dar nebuvo paskirtas, tai prekės likutis yra atkuriamas automatiškai.
Jeigu kurjeris jau buvo paskirtas, prekės likutis nėra atnaujinamas, nes prekė gali būti pas kurjerį.

## Užsakymų būsenos

| Būsena    | Reikšmė                                                |
| --------- | ------------------------------------------------------ |
| Ordered   | Užsakymas sukurtas ir apmokėtas.                       |
| Confirmed | Pardavėjas patvirtino užsakymą.                        |
| Shipped   | Užsakymui paskirtas kurjeris.                          |
| Delivered | Kurjeris patvirtino pristatymą.                        |
| Completed | Pirkėjas patvirtino prekės gavimą.                     |
| Cancelled | Pirkėjas atšaukė nepatvirtintą užsakymą.               |
| Refunded  | Užsakymas nutrauktas dėl praleisto pristatymo termino. |

Užsakymo būsenos realizuotos naudojant Solidity enum duomenų tipą. Išmanioji sutartis užtikrina, kad būsenos būtų keičiamos tik nustatyta tvarka.

Completed, Cancelled ir Refunded yra galutinės užsakymo būsenos, o lėšų atsiėmimas užsakymo būsenos nekeičia.

## Bazinio verslo modelio išplėtimas

Užduotyje pateiktas bazinis prekybos modelis buvo išplėstas šiais funkcionalumais:

- Kelių prekių valdymas - pardavėjas gali paskelbti daugiau nei vieną prekę.
- Kelių užsakymų valdymas - sistema gali vienu metu apdoroti skirtingų pirkėjų užsakymus.
- Prekių likučių apskaita - pateikus užsakymą likutis yra sumažinamas, o atšaukus užsakymą grąžinamas.
- Prekių kainų valdymas - pardavėjas gali keisti kainas, nepaveikdamas anksčiau sukurtų užsakymų.
- Prekių aktyvumo valdymas - pardavėjas gali laikinai sustabdyti prekės pardavimą.
- Pristatymo terminai - pristatymui taikomas 7 dienų pristatymo terminas nuo jo patvirtinimo momento.
- Papildomos lėšų grąžinimo taisyklės - pirkėjas gali susigražinti lėšas, jei pristatymas nebuvo patvirtintas per nustatytą terminą.

Papildomas funkcionalumas buvo realizuotas išmaniojoje sutartyje ir patikrintas automatiniais testais.

## Saugumo užtikrinimas

Išmaniojoje sutartyje realizuoti šie saugumo mechanizmai:

- Dalyvių teisių tikrinimas naudojant modifikatorius.
- Prekių ir užsakymų egzistavimo tikrinimas.
- Užsakymų būsenų ir veiksmų eiliškumo tikrinimas.
- Įvesties duomenų ir mokėjimo sumų validacija.
- Pristatymo terminų tikrinimas.
- Pakartotinio mokėjimų priskyrimo ir atsiėmimo prevencija.
- Pull Payment principas, leidžiantis dalyviams patiems
  atsiimti jiems priklausančias lėšas.
- Checks-Effects-Interactions principas lėšų atsiėmimo
  funkcijoje, mažinantis reentrancy atakų riziką.
- Svarbiausių sutarties veiksmų registravimas įvykiais.

## Sistemos apribojimai

- Išmanioji sutartis negali savarankiškai patikrinti
  fizinio prekės pristatymo.
- Sistema remiasi kurjerio ir pirkėjo patvirtinimais.
- Jeigu pirkėjas nepatvirtina pristatytos prekės gavimo,
  lėšos lieka užrakintos išmaniojoje sutartyje.
- Kurjerių tapatybė nėra papildomai tikrinama.
- Kurjeriams nėra numatytas atskiras atlygis.
- Sistemoje nėra ginčų sprendimo mechanizmo.
- Pasibaigus pristatymo terminui, lėšos automatiškai
  negrąžinamos – pirkėjas turi inicijuoti grąžinimą
  ir vėliau atsiimti jam priskirtas lėšas.

Sutartis skirta mokomajam projektui ir nėra audituota
naudojimui su realiomis finansinėmis lėšomis.

## Sekų diagramos

### Pagrindinis scenarijus

![Pagrindinis scenarijus](docs/pagrindinis_scenarijus.png)
Diagramoje pavaizduota pagrindinė prekybos proceso eiga,
kurioje dalyvauja pardavėjas, pirkėjas, kurjeris ir
išmanioji sutartis. Pirkėjo sumokėtos lėšos saugomos
sutartyje tol, kol pirkėjas patvirtina prekės gavimą.
Tuomet pardavėjas gali atsiimti jam priklausančias lėšas.

### Alternatyvūs scenarijus

![Alternatyvus scenarijus](docs/alternatyvus_scenarijus.png)

Diagramoje pateikiamas alternatyvus scenarijus:
dar nepatvirtinto užsakymo atšaukimas ir lėšų grąžinimas. Šiuo atveju pirkėjui
priskiriamos lėšos, kurias jis gali atsiimti iškvietęs
withdraw funkciją.

## Projekto paleidimo instrukcija

### Reikalingos technologijos

- Node.js 24.23.0
- npm 11.21.3
- Hardhat 3.24.0
- Solidity (^0.8.30)
- ethers.js
- TypeScript
- Mocha
- Chai

### Priklausomybių diegimas

```bash
npm ci
```

### Išmaniosios sutarties kompiliavimas

```bash
npx hardhat build
```

### Automatinių testų vykdymas

```bash
npx hardhat test
```

### Vietinio Ethereum tinklo paleidimas

Pirmajame terminale:

```bash
npx hardhat node
```

Vietinio tinklo parametrai:

| Parametras | Reikšmė               |
| ---------- | --------------------- |
| RPC URL    | http://127.0.0.1:8545 |
| Chain ID   | 31337                 |
| Valiuta    | ETH                   |

### Išmaniosios sutarties diegimas

Antrajame terminale:

```bash
npx hardhat run scripts/deploy.ts --network localhost
```

Diegimo scenarijus įdiegia Marketplace išmaniąją sutartį,
pateikia sutarties ir dalyvių adresus bei sukuria tris
pradines prekes.

| Prekė    | Kaina (ETH) | Likutis |
| -------- | ----------: | ------: |
| Keyboard |        0.05 |      10 |
| Mouse    |        0.03 |      20 |
| Monitor  |         0.2 |       5 |

Pirmoji testinė paskyra naudojama kaip pardavėjo,
antroji – pirkėjo, trečioji – kurjerio paskyra.

Norint pradėti demonstraciją nuo pradinės būsenos,
reikia sustabdyti vietinį tinklą, paleisti jį iš naujo
ir pakartotinai įdiegti sutartį.

## Automatinių testų rezultatai

Išmaniosios sutarties funkcionalumui patikrinti buvo
realizuotas 31 automatinis testas, naudojant TypeScript,
Mocha, Chai ir ethers.js.

| Testų grupė        | Testų skaičius | Sėkmingi testai |
| ------------------ | -------------: | --------------: |
| Deployment         |              3 |               3 |
| Product management |             10 |              10 |
| Order creation     |              5 |               5 |
| Order lifecycle    |              5 |               5 |
| Order cancellation |              2 |               2 |
| Delivery deadlines |              3 |               3 |
| Withdrawals        |              2 |               2 |
| Multiple orders    |              1 |               1 |
| **Iš viso**        |         **31** |          **31** |

![Automatiniai testai](docs/testai.png)
Visi automatiniai testai įvykdyti sėkmingai.
Testavimo metu patikrintas pagrindinis prekybos scenarijus,
dalyvių teisės, netinkami duomenys, užsakymų būsenos,
mokėjimų apskaita, pristatymo terminai ir papildomas
kelių prekių bei užsakymų valdymo funkcionalumas.

## Dirbtinio intelekto naudojimas

Kuriant v0.1 versiją buvo naudojamas OpenAI ChatGPT
(GPT-6.2) įrankis, kuris padėjo:

- Analizuoti užduoties reikalavimus.
- Projektuoti verslo modelį ir duomenų struktūras.
- Parinkti programavimo įrankius.
- Kurti ir aiškinti Solidity sutarties funkcijas.
- Kurti automatinius testus.
- Parengti dokumentaciją ir sekų diagramas.
