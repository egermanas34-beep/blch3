# Blokų grandinių 3 užzuotis - decentralizuota aplikacija

## Projekto aprašymas

Šio projekto tikslas - sukurti decentralizuotą prekių pirkimo ir pristatymo sistemą, naudojant Ethereum blokų grandinės technologiją ir Solidity programavimo kalba realizuotą išmaniąją sutartį.
Sistema leidžia pardavėjui skelbti prekes, pirkėjams jas įsigyti, o kurjeriams patvirtinti jų pristatymą. Išmanioji sutartis laikinai saugo pirkėjo sumokėtas lėšas ir užtikrina, kad jos pardavėjui taptų prieinamos tik įvykdžius nustatytas užsakymo sąlygas.

## Sprendžiama problema

Įprastame elektroninės prekybos procese pirkėjas turi pasitikėti pardavėju, atsakingu už mokėjimų administravimą. Decentralizuotoje sistemoje mokėjimų ir užsakymų valdymo taisyklės realizuojamos išmanioje sutartyje. Tokiu būdu siekiama sumažinti nesąžiningų veiksmų riziką ir užtikrinti skaidresnį prekybos procesą.

## Naudojamos technologijos

- Solidity (^0.8.30) – išmaniosios sutarties realizavimas.
- Ethereum – blokų grandinės technologija.
- Hardhat 3.24.0 – sutarties kompiliavimas, testavimas ir diegimas.
- Node.js 24.23.0 – projekto vykdymo aplinka.
- npm 11.21.3 – priklausomybių valdymas.
- ethers.js 6 – komunikacija su Ethereum tinklu ir išmaniąja sutartimi.
- TypeScript – automatiniai testai ir sutarties diegimo scenarijus.
- Mocha ir Chai – automatinis testavimas.
- HTML5 – grafinės sąsajos struktūra.
- CSS3 – grafinės sąsajos dizainas ir prisitaikymas prie skirtingų ekranų.
- JavaScript – grafinės sąsajos funkcionalumas.
- MetaMask – Ethereum paskyrų valdymas ir transakcijų pasirašymas.
- Live Server – vietinis decentralizuotos aplikacijos paleidimas.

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
V0.2 versijoje visi papildomi verslo modelio funkcionalumai buvo integruoti į decentralizuotos aplikacijos grafinę sąsają. Vartotojai gali valdyti kelias prekes ir užsakymus, keisti prekių kainas, papildyti likučius, keisti prekių aktyvumo būsenas bei susigrąžinti lėšas praleidus pristatymo terminą. Šie funkcionalumai patikrinti automatiniais ir rankiniais testais.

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

## v0.2

V0.2 versijoje sukurta decentralizuotos aplikacijos grafinė sąsaja, leidžianti vartotojams bendrauti su išmaniąja sutartimi naudojant interneto naršyklę ir MetaMask piniginę.

Grafinė sąsaja realizuota naudojant HTML, CSS ir JavaScript, o komunikacijai su Ethereum blokų grandine naudojama ethers.js biblioteka.

Visi prekių, užsakymų ir mokėjimų duomenys nuskaitomi tiesiogiai iš išmaniosios sutarties. Atliekant duomenis keičiančius veiksmus, vartotojas turi patvirtinti transakciją MetaMask piniginėje.

Išmaniosios sutarties verslo logika v0.2 versijoje nebuvo keičiama.

### DApp failų struktūra

```text
frontend/
    index.html
    style.css
    app.js
    contract.json
    ethers.umd.min.js
```

- `index.html` – grafinės sąsajos struktūra.
- `style.css` – grafinės sąsajos dizainas.
- `app.js` – MetaMask integracija, duomenų nuskaitymas, transakcijų vykdymas ir sąsajos funkcionalumas.
- `contract.json` – išmaniosios sutarties adresas ir ABI.
- `ethers.umd.min.js` – ethers.js bibliotekos kopija, naudojama naršyklėje.

Failai `contract.json` ir `ethers.umd.min.js` automatiškai sugeneruojami vykdant išmaniosios sutarties diegimo scenarijų. Šie failai nėra įtraukiami į Git saugyklą.

### MetaMask integracija

Decentralizuota aplikacija leidžia:

- Prisijungti prie MetaMask piniginės.
- Perjungti aktyvią Ethereum paskyrą.
- Nustatyti prisijungusio vartotojo vaidmenį.
- Patikrinti pasirinktą Ethereum tinklą.
- Peržiūrėti paskyros adresą ir ETH balansą.
- Peržiūrėti išmaniosios sutarties adresą.
- Peržiūrėti vartotojui priklausančias atsiimtinas lėšas.
- Patvirtinti transakcijas naudojant MetaMask.

Pasikeitus aktyviai paskyrai arba Ethereum tinklui, grafinės sąsajos duomenys automatiškai atnaujinami. Pasirinkus netinkamą tinklą, vartotojui pateikiamas įspėjimas.

### Grafinės sąsajos struktūra

Grafinę sąsają sudaro keturios pagrindinės dalys:

- **Wallet overview** – prisijungusios paskyros, tinklo, balanso, vaidmens ir atsiimtinų lėšų informacija.
- **Add new product** – pardavėjui skirta naujos prekės pridėjimo forma.
- **Products** – prekių katalogas, kuriame pateikiamos prekių kainos, likučiai, identifikatoriai ir aktyvumo būsenos.
- **Orders** – užsakymų sąrašas, kuriame pateikiamos užsakymų būsenos, kainos, kiekiai, dalyviai ir pristatymo terminai.

Grafinėje sąsajoje rodomi tik tie veiksmai, kuriuos prisijungęs vartotojas gali atlikti pagal savo vaidmenį, užsakymo būseną ir pristatymo terminą.

Pardavėjas mato visus sistemoje sukurtus užsakymus, pirkėjas – savo pateiktus užsakymus, o kurjeris – jam priskirtus užsakymus. Pirkėjo ir kurjerio vaidmenys nustatomi pagal konkretų užsakymą.

Dalyvių teisių tikrinimas grafinėje sąsajoje pagerina naudojimo patogumą, tačiau pagrindinis teisių tikrinimas atliekamas pačioje išmaniojoje sutartyje.

### Transakcijų vykdymas

Transakcijoms vykdyti realizuota bendra `runTransaction()` funkcija, kuri naudojama visiems duomenis keičiantiems veiksmams.

Funkcija inicijuoja transakciją, laukia vartotojo patvirtinimo MetaMask piniginėje ir transakcijos patvirtinimo blokų grandinėje. Sėkmingai įvykdžius transakciją, automatiškai atnaujinami grafinėje sąsajoje rodomi duomenys.

Vartotojui pateikiami informaciniai pranešimai apie:

- Laukiamą transakcijos patvirtinimą MetaMask piniginėje.
- Transakcijos pateikimą į blokų grandinę.
- Sėkmingą transakcijos įvykdymą.
- Vartotojo atmestą transakciją.
- Išmaniosios sutarties arba tinklo klaidas.

Taip pat naudojamas `transactionPending` kintamasis, neleidžiantis vienu metu inicijuoti kelių transakcijų.

### Grafinės sąsajos veiksmų susiejimas su išmaniosios sutarties funkcijomis

| Grafinės sąsajos veiksmas | Solidity funkcija              | Dalyvis                           |
| ------------------------- | ------------------------------ | --------------------------------- |
| Add Product               | `addProduct()`                 | Pardavėjas                        |
| Update Price              | `updatePrice()`                | Pardavėjas                        |
| Restock                   | `restockProduct()`             | Pardavėjas                        |
| Activate / Deactivate     | `setProductActive()`           | Pardavėjas                        |
| Buy Product               | `placeOrder()`                 | Pirkėjas                          |
| Confirm Order             | `confirmOrder()`               | Pardavėjas                        |
| Assign Courier            | `assignCourier()`              | Pardavėjas                        |
| Mark as Delivered         | `markDelivered()`              | Kurjeris                          |
| Confirm Receipt           | `confirmReceipt()`             | Pirkėjas                          |
| Cancel Order              | `cancelOrder()`                | Pirkėjas                          |
| Request Refund            | `refundExpiredOrder()`         | Pirkėjas                          |
| Withdraw Funds            | `withdraw()`                   | Dalyvis, turintis atsiimtinų lėšų |
| Prekių peržiūra           | `products()`, `productCount()` | Visi dalyviai                     |
| Užsakymų peržiūra         | `orders()`, `orderCount()`     | Visi dalyviai                     |
| Atsiimtinų lėšų peržiūra  | `pendingWithdrawals()`         | Visi dalyviai                     |
| Pardavėjo identifikavimas | `seller()`                     | Visi dalyviai                     |

### Grafinės sąsajos dizainas ir naudojimo patogumas

Kuriant decentralizuotos aplikacijos grafinę sąsają buvo siekiama užtikrinti aiškų, nuoseklų ir patogų sistemos naudojimą.

Realizuoti šie grafinės sąsajos patobulinimai:

- Nuosekli spalvų paletė ir vizualinis stilius.
- Informacijos grupavimas į atskiras funkcines sekcijas.
- Prekių ir užsakymų atvaizdavimas kortelėmis.
- Skirtingomis spalvomis ir tekstu išskiriamos užsakymų būsenos.
- Automatinis bendros užsakymo kainos apskaičiavimas.
- Vartotojo įvedamų duomenų validacija.
- Veiksmų atvaizdavimas pagal prisijungusio dalyvio teises.
- Prekių ir matomų užsakymų skaičiaus atvaizdavimas.
- Informaciniai pranešimai apie transakcijų vykdymą.
- Prisitaikymas prie skirtingų ekranų dydžių.

Grafinės sąsajos prisitaikymas prie skirtingų ekranų realizuotas naudojant CSS Grid, Flexbox ir medijos užklausas.

### Grafinės sąsajos ekranvaizdžiai

#### Pardavėjo sąsaja

![Pardavėjo sąsaja](docs/dapp_seller.png)

Pardavėjo sąsajoje pateikiamos prekių pridėjimo, kainų keitimo, likučių papildymo, prekių aktyvumo ir užsakymų valdymo funkcijos.

#### Pirkėjo sąsaja

![Pirkėjo sąsaja](docs/dapp_buyer.png)

Pirkėjo sąsajoje pateikiamas prekių katalogas, pirkimo formos, automatiškai apskaičiuojama užsakymo suma ir pirkėjo užsakymų valdymo funkcijos.

#### Kurjerio sąsaja

![Kurjerio sąsaja](docs/dapp_courier.png)

Kurjerio sąsajoje atvaizduojami jam priskirti užsakymai ir suteikiama galimybė patvirtinti jų pristatymą.

#### Mobiliesiems įrenginiams pritaikyta sąsaja

![Mobilioji sąsaja](docs/dapp_mobile.png)

Grafinė sąsaja prisitaiko prie mažesnių ekranų dydžių, išlaikant informacijos skaitomumą ir pagrindinių funkcijų prieinamumą.

### MetaMask paruošimas

Norint naudotis decentralizuota aplikacija, interneto naršyklėje turi būti įdiegtas MetaMask plėtinys.

MetaMask piniginėje reikia pridėti vietinį Hardhat tinklą:

| Parametras      | Reikšmė               |
| --------------- | --------------------- |
| Network name    | Hardhat Local Network |
| RPC URL         | http://127.0.0.1:8545 |
| Chain ID        | 31337                 |
| Currency symbol | ETH                   |

Paleidus vietinį Hardhat tinklą, terminale pateikiamos testinės Ethereum paskyros ir jų privatūs raktai.

Į MetaMask reikia importuoti pirmąsias tris testines paskyras ir jas pavadinti pagal sistemos dalyvių vaidmenis.

| Hardhat paskyra | Vaidmuo | Ethereum adresas                             |
| --------------- | ------- | -------------------------------------------- |
| Account #0      | Seller  | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` |
| Account #1      | Buyer   | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` |
| Account #2      | Courier | `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC` |

Kiekvienai testinei paskyrai pradinėje tinklo būsenoje suteikiama 10 000 testinių ETH.

Šios paskyros skirtos tik vietiniam testavimui. Jų privatūs raktai yra viešai žinomi, todėl paskyros neturi būti naudojamos realioms finansinėms lėšoms saugoti.

### Decentralizuotos aplikacijos paleidimas

1. Paleisti vietinį Hardhat tinklą.
2. Įdiegti Marketplace išmaniąją sutartį naudojant diegimo scenarijų.
3. Įsitikinti, kad frontend kataloge sugeneruoti `contract.json` ir `ethers.umd.min.js` failai.
4. Visual Studio Code aplinkoje įdiegti Live Server plėtinį.
5. Atidaryti `frontend/index.html` failą naudojant Open with Live Server.
6. MetaMask piniginėje pasirinkti Hardhat Local Network tinklą.
7. Grafinėje sąsajoje paspausti Connect Wallet.
8. MetaMask lange pasirinkti norimą testinę paskyrą.
9. Norint pakeisti sistemos dalyvį, paspausti Switch Account.

Alternatyviai, naudojant Python, grafinę sąsają galima paleisti šia komanda:

```powershell
py -m http.server 5500 --bind 127.0.0.1 --directory frontend
```

Tuomet interneto naršyklėje reikia atidaryti http://127.0.0.1:5500.

Vietinis Hardhat tinklas turi veikti visos demonstracijos metu.

Išmaniosios sutarties adresas ir ABI automatiškai išsaugomi `frontend/contract.json` faile diegimo metu.

Švarioje numatytojoje Hardhat aplinkoje pirmosios įdiegtos sutarties adresas yra:

`0x5FbDB2315678afecb367f032d93F642f64180aa3`

Grafinė sąsaja naudoja faktinį diegimo scenarijaus sugeneruotą sutarties adresą.

Norint pradėti demonstraciją nuo pradinės būsenos, reikia sustabdyti Hardhat tinklą, paleisti jį iš naujo, pakartotinai įdiegti išmaniąją sutartį ir atnaujinti grafinės sąsajos puslapį.

### Pagrindinio DApp scenarijaus demonstravimas

Demonstracijai naudojamos trys testinės Ethereum paskyros ir pradinės diegimo scenarijaus sukurtos prekės.

| Žingsnis | Dalyvis | Veiksmas                  | Laukiamas rezultatas                |
| -------- | ------- | ------------------------- | ----------------------------------- |
| 1        | Buyer   | Įsigyti 2 Keyboard prekes | Sukuriamas 0,1 ETH vertės užsakymas |
| 2        | Seller  | Confirm Order             | Užsakymo būsena tampa Confirmed     |
| 3        | Seller  | Assign Courier            | Užsakymo būsena tampa Shipped       |
| 4        | Courier | Mark as Delivered         | Užsakymo būsena tampa Delivered     |
| 5        | Buyer   | Confirm Receipt           | Užsakymo būsena tampa Completed     |
| 6        | Seller  | Withdraw Funds            | Pardavėjas atsiima 0,1 ETH          |

Kiekviena transakcija turi būti patvirtinta MetaMask piniginėje.

Sėkmingai įvykdžius scenarijų, užsakymas pažymimas užbaigtu, pardavėjui pervedamos priklausančios lėšos, o prekės likutis sumažėja dviem vienetais.

Nurodyti rezultatai gaunami naudojant pradinę Keyboard prekės kainą (0,05 ETH) ir darant prielaidą, kad pardavėjas neturi kitų atsiimtinų lėšų.

### Pristatymo termino praleidimo demonstravimas

Norint patikrinti lėšų grąžinimo funkcionalumą, nereikia laukti septynių dienų. Vietinis Hardhat tinklas leidžia pakeisti simuliuojamos blokų grandinės laiką.

Pirmiausia pirkėjas sukuria naują užsakymą, o pardavėjas jį patvirtina.

Tuomet PowerShell terminale įvykdomos šios komandos:

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8545" `
    -Method Post `
    -ContentType "application/json" `
    -Body '{"jsonrpc":"2.0","method":"evm_increaseTime","params":[604801],"id":1}'
```

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8545" `
    -Method Post `
    -ContentType "application/json" `
    -Body '{"jsonrpc":"2.0","method":"evm_mine","params":[],"id":2}'
```

Pirmoji komanda paspartina blokų grandinės laiką septyniomis dienomis ir viena sekunde, o antroji sukuria naują bloką.

Atnaujinus grafinės sąsajos puslapį ir pasirinkus pirkėjo paskyrą, prie užsakymo atsiranda Request Refund mygtukas.

Patvirtinus lėšų grąžinimo transakciją, užsakymo būsena tampa Refunded. Pirkėjui priklausančios lėšos gali būti atsiimamos naudojant Withdraw Funds mygtuką.

Šios komandos skirtos tik vietiniam testiniam tinklui. Laiko pakeitimas taip pat paveikia kitų neužbaigtų užsakymų pristatymo terminus.

### Pakartotinis automatinių testų vykdymas (v0.2)

Integravus decentralizuotą aplikaciją ir patobulinus grafinę sąsają, pakartotinai įvykdyti visi 31 v0.1 versijoje sukurti automatiniai testai.

Kadangi išmaniosios sutarties verslo logika v0.2 versijoje nebuvo keičiama, papildomų automatinių testų šiame etape nebuvo kuriama.

| Versija | Sėkmingi testai | Nesėkmingi testai | Sėkmės rodiklis |
| ------- | --------------: | ----------------: | --------------: |
| v0.1    |              31 |                 0 |           100 % |
| v0.2    |              31 |                 0 |           100 % |

Testavimo rezultatai parodė, kad integravus decentralizuotą aplikaciją visi anksčiau testuoti išmaniosios sutarties scenarijai ir toliau veikia korektiškai.

Grafinės sąsajos funkcionalumas papildomai patikrintas atliekant rankinį testavimą.

## Rankinis decentralizuotos aplikacijos testavimas

Siekiant patikrinti decentralizuotos aplikacijos funkcionalumą, atliktas rankinis testavimas naudojant vietinį Hardhat tinklą, MetaMask piniginę ir tris testines Ethereum paskyras.

| Testuojamas funkcionalumas                             | Rezultatas |
| ------------------------------------------------------ | ---------- |
| Prisijungimas prie MetaMask                            | Sėkmingas  |
| Paskyrų perjungimas                                    | Sėkmingas  |
| Paskyros informacijos atvaizdavimas                    | Sėkmingas  |
| Prekių nuskaitymas iš išmaniosios sutarties            | Sėkmingas  |
| Naujos prekės pridėjimas                               | Sėkmingas  |
| Prekės kainos keitimas                                 | Sėkmingas  |
| Prekės likučio papildymas                              | Sėkmingas  |
| Prekės aktyvumo keitimas                               | Sėkmingas  |
| Bendros užsakymo kainos apskaičiavimas                 | Sėkmingas  |
| Užsakymo sukūrimas                                     | Sėkmingas  |
| Užsakymo atšaukimas                                    | Sėkmingas  |
| Užsakymo patvirtinimas                                 | Sėkmingas  |
| Kurjerio paskyrimas                                    | Sėkmingas  |
| Pristatymo patvirtinimas                               | Sėkmingas  |
| Prekės gavimo patvirtinimas                            | Sėkmingas  |
| Pardavėjo lėšų atsiėmimas                              | Sėkmingas  |
| Pirkėjo grąžintų lėšų atsiėmimas po atšaukimo          | Sėkmingas  |
| Lėšų grąžinimo mygtuko atvaizdavimas praleidus terminą | Sėkmingas  |
| Užsakymų filtravimas pagal dalyvio vaidmenį            | Sėkmingas  |
| Grafinės sąsajos atnaujinimas                          | Sėkmingas  |
| Prisitaikymas prie mobiliųjų ekranų                    | Sėkmingas  |

Rankinio testavimo metu patikrintas pagrindinis prekybos scenarijus, alternatyvūs užsakymų valdymo scenarijai, dalyvių funkcionalumas ir grafinės sąsajos naudojimo patogumas.

Testavimo rezultatai parodė, kad decentralizuota aplikacija sėkmingai komunikuoja su išmaniąja sutartimi, o vartotojai gali atlikti pagrindinius prekybos proceso veiksmus naudodamiesi grafine sąsaja.

## Dirbtinio intelekto naudojimas

Kuriant v0.1 versiją buvo naudojamas OpenAI ChatGPT
(GPT-6.2) įrankis, kuris padėjo:

- Analizuoti užduoties reikalavimus.
- Projektuoti verslo modelį ir duomenų struktūras.
- Parinkti programavimo įrankius.
- Kurti ir aiškinti Solidity sutarties funkcijas.
- Kurti automatinius testus.
- Parengti dokumentaciją ir sekų diagramas.
  Kuriant v0.2 versiją taip pat buvo naudojamas OpenAI ChatGPT (GPT-6.2) įrankis, kuris padėjo:

- Projektuoti decentralizuotos aplikacijos struktūrą.
- Integruoti MetaMask piniginę ir ethers.js biblioteką.
- Kurti HTML, CSS ir JavaScript kodą.
- Susieti grafinės sąsajos veiksmus su išmaniosios sutarties funkcijomis.
- Spręsti asinchroninio duomenų nuskaitymo ir prekių dubliavimosi problemas.
- Realizuoti transakcijų vykdymo ir klaidų apdorojimo mechanizmus.
- Patobulinti grafinės sąsajos dizainą.
- Parengti rankinio testavimo scenarijus.
- Papildyti projekto dokumentaciją.

## v0.3

Užbaigus ir Git žyma užfiksavus v0.2 versiją, atlikta
decentralizuotos aplikacijos kodo peržiūra naudojant
OpenAI ChatGPT (GPT-6.2) dirbtinio intelekto įrankį.

Peržiūrai pateikti šie projekto failai:

- `Marketplace.sol` – išmaniosios sutarties kodas.
- `Marketplace.ts` – automatiniai išmaniosios sutarties testai.
- `app.js` – decentralizuotos aplikacijos funkcionalumas.

Kodo peržiūros tikslas – nustatyti galimus sistemos patikimumo, saugumo, naudojimo patogumo ir skaidrumo
trūkumus bei pasiūlyti jų sprendimo būdus.

### DI pateikti pasiūlymai

| Nr. | Tobulinimo kryptis                            | Nustatyta problema                                                                               | Sprendimas |
| --- | --------------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------- |
| 1   | Kainos pasikeitimo apsauga                    | Pirkimo metu nuskaitoma naujausia prekės kaina, tačiau ji nepalyginama su pirkėjui rodoma kaina. | Realizuoti |
| 2   | Asinchroninio duomenų atnaujinimo patikimumas | Vienu metu vykdomos užklausos gali perrašyti naujesnius paskyros duomenis.                       | Realizuoti |
| 3   | Transakcijų ir gas sąnaudų atvaizdavimas      | Vartotojui nepateikiama išsami įvykdytos transakcijos informacija.                               | Realizuoti |
| 4   | Užrakintų lėšų problemos sprendimas           | Pirkėjui nepatvirtinus pristatytos prekės gavimo, lėšos lieka sutartyje.                         | Atidėti    |
| 5   | Duomenų nuskaitymo optimizavimas              | Prekių ir užsakymų duomenys nuskaitomi nuosekliai.                                               | Atidėti    |

### Pasiūlymų pasirinkimo pagrindimas

Realizavimui pasirinkti pirmieji trys pasiūlymai,
nes jie pagerina sistemos patikimumą, pirkėjo apsaugą
ir transakcijų skaidrumą, nekeičiant pagrindinės
išmaniosios sutarties verslo logikos.

Užrakintų lėšų problemos sprendimas atidėtas, nes
reikalautų papildomų verslo taisyklių, ginčų sprendimo
mechanizmo ir išsamesnio saugumo vertinimo.

Duomenų nuskaitymo optimizavimas atidėtas, nes esant
nedideliam prekių ir užsakymų kiekiui dabartinis
sistemos veikimo greitis yra pakankamas.

Visi pasirinkti patobulinimai realizuoti JavaScript
kalba, nekeičiant `Marketplace.sol` išmaniosios
sutarties funkcionalumo.

## V0.3 versijoje realizuoti patobulinimai

### 1. Apsauga nuo netikėto prekės kainos pasikeitimo

V0.2 versijoje, pirkėjui inicijavus prekės pirkimą,
iš išmaniosios sutarties buvo nuskaitoma aktuali
prekės kaina ir pagal ją apskaičiuojama mokėjimo suma.

Tačiau pardavėjui pakeitus prekės kainą po katalogo
užkrovimo, pirkėjui MetaMask piniginėje galėjo būti
pateikiama kitokia mokėjimo suma, nei buvo rodoma
grafinėje sąsajoje.

V0.3 versijoje `placeOrder()` JavaScript funkcija
papildyta `expectedPrice` parametru, kuriame saugoma
prekės kortelėje pirkėjui parodyta kaina.

Prieš inicijuojant transakciją ši kaina palyginama
su aktualia išmaniojoje sutartyje esančia kaina.

Jeigu kainos nesutampa:

- Pirkimo transakcija neinicijuojama.
- Pirkėjui pateikiamas informacinis pranešimas.
- Automatiškai atnaujinamas prekių katalogas.
- Pirkėjas gali iš naujo įvertinti mokėjimo sumą
  ir pakartotinai inicijuoti pirkimą.

Papildomą mokėjimo apsaugą užtikrina pati išmanioji
sutartis, tikrinanti, ar pervedama suma tiksliai
atitinka užsakymo vertę.

Šis patobulinimas padidina pirkėjo apsaugą nuo
netikėto mokėjimo sumos pasikeitimo.

### 2. Asinchroninio duomenų atnaujinimo patikimumas

V0.2 versijoje, greitai keičiant MetaMask paskyras
arba Ethereum tinklą, galėjo būti vienu metu vykdomos
kelios asinchroninės duomenų nuskaitymo užklausos.

Dėl to anksčiau pradėtos užklausos rezultatai galėjo
perrašyti naujesnės užklausos rezultatus.

V0.3 versijoje įvestas `walletRefreshId` kintamasis,
kuris kiekvienam duomenų atnaujinimui priskiria
unikalų identifikatorių.

Prieš atnaujinant grafinės sąsajos duomenis tikrinama,
ar vykdomas atnaujinimas vis dar yra aktualus.
Pasenusios užklausos rezultatai ignoruojami.

Taip pat įvestas `walletLoading` kintamasis, kuris
neleidžia inicijuoti transakcijų, kol vykdomas
paskyros informacijos atnaujinimas.

Patobulintos šios funkcijos:

- `updateWalletInfo()`
- `initializeContract()`
- `loadAccountDetails()`
- `loadProducts()`
- `loadOrders()`
- `runTransaction()`

Šiais pakeitimais siekiama užtikrinti stabilesnį
grafinės sąsajos veikimą keičiant vartotojo paskyrą
arba Ethereum tinklą.

### 3. Transakcijų ir gas sąnaudų atvaizdavimas

V0.2 versijoje, sėkmingai įvykdžius transakciją,
vartotojui buvo pateikiamas tik bendras transakcijos
įvykdymo pranešimas.

V0.3 versijoje `runTransaction()` funkcija papildyta
transakcijos kvito (Transaction Receipt) duomenų
nuskaitymu.

Po kiekvienos sėkmingos transakcijos pateikiama:

- Transakcijos identifikatorius (Transaction hash).
- Transakcijos siuntėjo Ethereum adresas.
- Bloko numeris.
- Faktiškai sunaudotas gas kiekis (Gas used).
- Efektyvi gas vieneto kaina (Effective gas price).
- Faktinis transakcijos mokestis (Transaction fee).
- Transakcijos metu perduota ETH suma (Transaction value).

Transakcijos mokestis apskaičiuojamas sunaudotą gas
kiekį padauginus iš efektyvios gas vieneto kainos.
Šis patobulinimas padidina sistemos skaidrumą ir
leidžia analizuoti skirtingų išmaniosios sutarties
funkcijų vykdymo sąnaudas.

## V0.2 ir v0.3 versijų palyginimas

| Vertinamas kriterijus                         | v0.2          | v0.3        |
| --------------------------------------------- | ------------- | ----------- |
| Pagrindinis prekybos funkcionalumas           | Realizuotas   | Išsaugotas  |
| MetaMask integracija                          | Realizuota    | Realizuota  |
| Kainos pasikeitimo aptikimas                  | Nerealizuotas | Realizuotas |
| Katalogo atnaujinimas aptikus kainos pokytį   | Nerealizuotas | Realizuotas |
| Asinchroninių užklausų identifikavimas        | Nerealizuotas | Realizuotas |
| Transakcijų blokavimas duomenų užkrovimo metu | Nerealizuotas | Realizuotas |
| Transakcijos identifikatoriaus atvaizdavimas  | Nerealizuotas | Realizuotas |
| Gas sąnaudų atvaizdavimas                     | Nerealizuotas | Realizuotas |
| Faktinio transakcijos mokesčio apskaičiavimas | Nerealizuotas | Realizuotas |
| Išmaniosios sutarties verslo logika           | Pradinė       | Nepakeista  |

V0.3 versijos patobulinimai orientuoti į sistemos
patikimumą, vartotojo apsaugą ir transakcijų skaidrumą.
Nauji pakeitimai nekeičia pagrindinio prekybos proceso
ar išmaniojoje sutartyje realizuotų dalyvių teisių.

### Kainos pasikeitimo apsaugos eksperimentas

Eksperimento tikslas – įvertinti decentralizuotos
aplikacijos elgseną, kai prekės kaina išmaniojoje
sutartyje pasikeičia po prekių katalogo užkrovimo.

Abiejose versijose naudojamos vienodos pradinės
eksperimento sąlygos:

- Vietinis Hardhat tinklas.
- Marketplace išmanioji sutartis.
- Ta pati pardavėjo ir pirkėjo paskyra.
- Prekė – Keyboard.
- Pradinė prekės kaina – 0.05 ETH.
- Nauja prekės kaina – 0.08 ETH.
- Perkamas kiekis – 1 vienetas.

Eksperimento eiga:

1. Paleidžiamas vietinis Hardhat tinklas ir įdiegiama
   išmanioji sutartis.
2. DApp prisijungiama naudojant pirkėjo paskyrą.
3. Patikrinama kataloge rodoma pradinė prekės kaina.
4. Neatnaujinant naršyklės puslapio, vykdomas
   `scripts/change-price.ts` scenarijus.
5. Prekės kaina išmaniojoje sutartyje pakeičiama
   iš 0.05 ETH į 0.08 ETH.
6. Pirkėjas paspaudžia Buy Product.
7. Stebima sistemos reakcija.

Kainos keitimo scenarijaus paleidimo komanda:

`npx hardhat run scripts/change-price.ts --network localhost`

| Vertinamas kriterijus             | v0.2 rezultatas        | v0.3 rezultatas |
| --------------------------------- | ---------------------- | --------------- |
| Pradinė rodoma kaina              | 0.05 ETH               | 0.05 ETH        |
| Aktualioji kaina sutartyje        | 0.08 ETH               | 0.08 ETH        |
| Kainos pokytis                    | 60 %                   | 60 %            |
| MetaMask mokėjimo užklausa        | Pateikiama už 0.08 ETH | Nepateikiama    |
| Įspėjimas apie kainos pasikeitimą | Nėra                   | Yra             |
| Automatinis katalogo atnaujinimas | Ne                     | Taip            |
| Pakartotinis pirkėjo sprendimas   | DApp nereikalaujamas   | Reikalaujamas   |

Realizuotas patobulinimas skirtas užtikrinti, kad
pirkėjas prieš inicijuodamas mokėjimą būtų informuotas
apie prekės kainos pasikeitimą.

## Gas sąnaudų analizė (v0.3)

Siekiant įvertinti išmaniosios sutarties funkcijų
vykdymo sąnaudas, atlikti septynių skirtingų
transakcijų matavimai.

### Eksperimento aplinka

- DApp versija – v0.3.
- Ethereum tinklas – Hardhat Local Network.
- Hardhat versija – 3.24.0.
- Chain ID – 31337.
- Transakcijų pasirašymas – MetaMask.
- Transakcijų duomenų nuskaitymas – ethers.js 6.
- Matavimo šaltinis – patvirtintų transakcijų kvitai.

Matavimai atlikti vykdant pagrindinį prekybos
scenarijų per decentralizuotos aplikacijos grafinę
sąsają ir papildomai sukuriant naują prekę.

### Matavimų rezultatai

| Solidity funkcija  | Dalyvis | Blokas |   Gas used | Effective gas price (Gwei) |    Transaction fee (ETH) | Transaction value (ETH) |
| ------------------ | ------- | -----: | ---------: | -------------------------: | -----------------------: | ----------------------: |
| `placeOrder()`     | Buyer   |     10 |     177168 |                1.272392088 |     0.000225427161446784 |                    0.03 |
| `confirmOrder()`   | Seller  |     11 |      70468 |                1.238544157 |     0.000087277729655476 |                       0 |
| `assignCourier()`  | Seller  |     12 |      57965 |                1.208796178 |      0.00007006787045777 |                       0 |
| `markDelivered()`  | Courier |     13 |      35261 |                1.182747085 |     0.000041704844964185 |                       0 |
| `confirmReceipt()` | Buyer   |     14 |      58131 |                1.159930549 |     0.000067427922743919 |                       0 |
| `withdraw()`       | Seller  |     15 |      30392 |                1.139977968 |     0.000034646210403456 |                       0 |
| `addProduct()`     | Seller  |     16 |     143242 |                1.122498448 |     0.000160788922688416 |                       0 |
| **Iš viso**        |         |        | **572627** |                            | **0.000687340662360006** |                **0.03** |

### Transakcijų atliekami būsenos pakeitimai

| Funkcija           | Atliekami išmaniosios sutarties pakeitimai                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------------- |
| `placeOrder()`     | Sukuriamas užsakymas, sumažinamas prekės likutis, padidinamas užsakymų skaitiklis ir priimamas mokėjimas. |
| `confirmOrder()`   | Pakeičiama užsakymo būsena ir nustatomas pristatymo terminas.                                             |
| `assignCourier()`  | Išsaugomas kurjerio adresas ir pakeičiama užsakymo būsena.                                                |
| `markDelivered()`  | Užsakymo būsena pakeičiama į Delivered.                                                                   |
| `confirmReceipt()` | Užsakymo būsena pakeičiama į Completed ir pardavėjui priskiriamos atsiimtinos lėšos.                      |
| `withdraw()`       | Atsiimtinų lėšų reikšmė nustatoma į nulį ir lėšos pervedamos dalyviui.                                    |
| `addProduct()`     | Sukuriamas naujas prekės įrašas ir padidinamas prekių skaitiklis.                                         |

### Gas sąnaudų rezultatų analizė

Didžiausias gas kiekis buvo sunaudotas vykdant
`placeOrder()` funkciją – 177168 gas. Šios funkcijos
metu sukuriamas naujas užsakymas, atnaujinamas
prekės likutis, padidinamas užsakymų skaitiklis
ir priimamos pirkėjo pervestos lėšos.

Antroje vietoje pagal gas sąnaudas yra `addProduct()`
funkcija – 143242 gas. Jos metu sukuriama nauja
prekės duomenų struktūra ir atnaujinamas prekių
skaitiklis.

`confirmOrder()`, `assignCourier()` ir
`confirmReceipt()` funkcijos sunaudojo mažiau gas,
nes jų metu atnaujinami jau egzistuojantys
užsakymų duomenys.

Mažiausias gas kiekis buvo sunaudotas vykdant
`withdraw()` funkciją – 30392 gas, bei
`markDelivered()` funkciją – 35261 gas.

Brangiausia išmatuota funkcija `placeOrder()`
sunaudojo maždaug 5.83 karto daugiau gas nei
`withdraw()` funkcija.

Bendras septynių transakcijų sunaudotas gas kiekis
sudarė 572627 gas, o bendras transakcijų mokestis –
0.000687340662360006 ETH.

Gauti rezultatai parodo, kad naujų duomenų struktūrų
kūrimas blokų grandinėje šiame eksperimente
reikalavo daugiau gas nei jau egzistuojančių
duomenų atnaujinimas.

Gas sąnaudos priklauso ne tik nuo funkcijos atliekamų
operacijų, bet ir nuo ankstesnės sutarties būsenos,
įvesties duomenų bei saugyklos operacijų.

Faktinis transakcijos mokestis taip pat priklauso
nuo transakcijos vykdymo metu taikomos gas kainos.

Pateikti rezultatai gauti vietiniame testiniame
tinkle, todėl jie neatspindi faktinių Ethereum
pagrindinio tinklo transakcijų kainų.

### Pavyzdinis transakcijos mokesčio apskaičiavimas

Transakcijos mokestis apskaičiuojamas pagal formulę:

Fee = GasUsed × EffectiveGasPrice

Pasirinkta `placeOrder()` funkcijos transakcija:

- Bloko numeris: 10.
- Gas used: 177168.
- Effective gas price: 1.272392088 Gwei.
- Transaction value: 0.03 ETH.

Transakcijos identifikatorius:

`0xc9e0cf94b3adf8e399d4551dacf026396f9a104a6509e5342eb62b96f40b6d1e`

Kadangi 1 Gwei = 10^9 Wei:

1.272392088 Gwei = 1272392088 Wei

Fee = 177168 × 1272392088

Fee = 225427161446784 Wei

Kadangi 1 ETH = 10^18 Wei:

Fee = 225427161446784 / 10^18

Fee = 0.000225427161446784 ETH

Bendra pirkėjo išleista suma:

0.03 + 0.000225427161446784 =
0.030225427161446784 ETH

Apskaičiuotas transakcijos mokestis tiksliai sutampa
su decentralizuotoje aplikacijoje atvaizduojamu
transakcijos mokesčiu.

Svarbu atskirti transakcijos mokestį nuo transakcijos
vertės. Prekės įsigijimui skirti 0.03 ETH perduodami
išmaniajai sutarčiai, o gas mokestis sumokamas už
transakcijos vykdymą Ethereum tinkle.

`withdraw()` transakcijos vertė yra lygi 0 ETH,
nes dalyvis nesiunčia papildomų ETH į sutartį.
Tačiau pati sutartis šios transakcijos metu
perveda dalyviui jam priklausančias lėšas.

### Duomenų nuskaitymas naudojant eth_call

Ne visi decentralizuotos aplikacijos veiksmai
reikalauja blokų grandinės transakcijų.

Prekių katalogui, užsakymų informacijai ir
atsiimtinoms lėšoms nuskaityti naudojamos
išmaniosios sutarties skaitymo funkcijos:

- `productCount()`
- `products()`
- `orderCount()`
- `orders()`
- `pendingWithdrawals()`
- `seller()`

Pavyzdžiui, DApp funkcijoje `loadProducts()`
naudojamas išmaniosios sutarties funkcijos
kvietimas:

`const product = await contract.products(id);`

Šio kvietimo metu ethers.js biblioteka naudoja
Ethereum JSON-RPC `eth_call` metodą.

`eth_call` leidžia nuskaityti išmaniosios sutarties
duomenis nekeičiant blokų grandinės būsenos.

Tokiam kvietimui nereikalingas transakcijos
pasirašymas MetaMask piniginėje, nesukuriamas
naujas blokas vien dėl šio kvietimo ir vartotojas
nemoka transakcijos mokesčio.

Nors Ethereum mazgas atlieka skaičiavimo operacijas,
už šį skaitymo kvietimą vartotojo ETH balansas
nėra sumažinamas.

Tuo duomenų nuskaitymas skiriasi nuo duomenis
keičiančių funkcijų, tokių kaip `placeOrder()`,
`confirmOrder()` arba `withdraw()`.

### Galimos MetaMask problemos vietiniame tinkle

Pakartotinai paleidus vietinį Hardhat tinklą,
MetaMask gali išsaugoti ankstesnės tinklo būsenos
transakcijų skaitiklio (nonce) duomenis.

V0.3 versijos testavimo metu susidurta su klaidos
pranešimu `could not coalesce error`, dėl kurio
nepavyko vykdyti pirkimo transakcijų.

Problema buvo išspręsta MetaMask nustatymuose
pasirinkus:

Settings → Advanced → Clear activity and nonce data

Išvalius vietinio tinklo testinės paskyros
transakcijų istoriją ir nonce duomenis,
transakcijos vėl buvo vykdomos sėkmingai.

Šis veiksmas nepašalina Ethereum paskyros ir
nepakeičia blokų grandinėje saugomų lėšų.

## Išvados

Projekto metu sukurta decentralizuota prekių pirkimo
ir pristatymo aplikacija, naudojanti Ethereum blokų
grandinės technologiją, Solidity išmaniąją sutartį
ir MetaMask piniginę.

Realizuotas visas pagrindinis prekybos procesas,
apimantis prekių paskelbimą, užsakymų pateikimą,
mokėjimų saugojimą išmaniojoje sutartyje, kurjerio
paskyrimą, pristatymo patvirtinimą ir lėšų atsiėmimą.

Bazinis verslo modelis išplėstas kelių prekių ir
užsakymų valdymu, prekių likučių apskaita, kainų
ir aktyvumo valdymu bei papildomomis lėšų
grąžinimo taisyklėmis.

Sukurta prie skirtingų ekranų dydžių prisitaikanti
grafinė sąsaja, leidžianti visiems sistemos
dalyviams atlikti jiems priskirtus veiksmus.

Dirbtinio intelekto atlikta kodo peržiūra padėjo
nustatyti papildomas sistemos tobulinimo galimybes.
Realizuoti patobulinimai orientuoti į pirkėjo
apsaugą, asinchroninio duomenų atnaujinimo
patikimumą ir transakcijų skaidrumą.

Atlikta gas sąnaudų analizė leido praktiškai
įvertinti skirtingų išmaniosios sutarties funkcijų
vykdymo sąnaudas bei nustatyti skirtumus tarp
duomenų nuskaitymo ir būseną keičiančių transakcijų.

Sukurtas sprendimas demonstruoja išmaniųjų sutarčių
pritaikymo elektroninės prekybos procesuose
galimybes, tačiau prieš naudojant sistemą realioje
aplinkoje būtų reikalingas papildomas saugumo
auditas ir ginčų sprendimo mechanizmas.
