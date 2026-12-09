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
