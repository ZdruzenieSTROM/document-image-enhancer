# Korekcia chýb vo fotografiách ručne písaných dokumentov

**Autor:** Ľubomír Vargovčík  
**Vedúci práce:** doc. RNDr. David Svoboda, Ph.D.  
**Univerzita:** Masarykova Univerzita  
**Fakulta:** Fakulta Informatiky  

## O projekte

Táto webová aplikácia slúži na automatickú úpravu a vylepšenie fotografií ručne písaných dokumentov. Projekt vznikol ako bakalárska práca pre [občianske združenie STROM](https://strom.sk/) s cieľom uľahčiť a zrýchliť opravovanie riešení úloh v ich matematických súťažiach. Aplikácia umožňuje hromadné nahrávanie týchto riešení, pričom na fotografiách automaticky vyrovnáva naklonenie, odrezáva prebytočné okraje a čistí zlé osvetlenie či tiene tak, aby bol výsledný text čo najlepšie čitateľný a vhodný na ďalšie spracovanie.

## Architektúra

Riešenie je rozdelené na dve hlavné časti. Frontend je implementovaný v technológii Next.js s App Routerom a zabezpečuje používateľské rozhranie. Backend je postavený na Django REST Framework a využíva OpenCV a NumPy na spracovanie obrazu a na výpočetné operácie spojené s analýzou vstupov.

## Rýchle spustenie

Na úspešné spustenie webovej aplikácie je potrebné mať nainštalovaný a spustený nástroj Docker Desktop.

### 1. Prvé spustenie (zostavenie aplikácie)
V koreňovom adresári projektu (tam, kde sa nachádza súbor ```docker-compose.yml```) otvorte terminál a vykonajte príkaz:

```bash
docker-compose up --build
```

Po úspešnom štarte bude aplikácia dostupná na adrese:

http://localhost:3000

### 2. Následné spustenia

Keďže aplikácia už bola zostavená, pri každom ďalšom štarte stačí vynechať parameter ```build```:

```bash
docker-compose up
```

### 3. Zastavenie aplikácie

Ak chcete bežiacu aplikáciu zastaviť, jednoducho stlačte v termináli skratku ```Ctrl + C```. Pokiaľ chcete kontajnery nielen zastaviť, ale aj úplne odstrániť (čím sa vyčistí sieť prostredia), otvorte nový terminál v danom priečinku a zadajte:

```bash
docker-compose down
```

## Riešenie problémov (používatelia Linuxu)

Ak spúšťate túto aplikáciu v systéme Linux a narazíte na chybu s prístupovými právami podobnú tejto:
`permission denied while trying to connect to the Docker daemon socket`

Ide o lokálny problém s oprávneniami vo vašom prostredí voči službe Docker (Docker daemon). Problém vyriešite spustením Docker príkazov s privilégiami superpoužívateľa (sudo):

```bash
sudo docker-compose up --build
```

## Štruktúra repozitára

- `/frontend` - obsahuje frontendovú časť aplikácie implementovanú v Next.js App Routeri, vrátane používateľského rozhrania a klientských komponentov.
- `/backend` - kompletná serverová časť aplikácie postavená na Django REST Framework; zabezpečuje REST API, správu databázy a orchestráciu procesov.
- `/backend/enhancer/image_processing` - jadro aplikácie využívajúce knižnice OpenCV, NumPy a PyMuPDF; obsahuje Python moduly pre jednotlivé kroky úpravy obrazu (binarizácia, korekcia perspektívy, orez).

## Referencie
https://strom.sk/

## Nasadenie na server STROM

Workflow **Deploy via strom-infra** na vetve `main` publikuje obrazy pre Django
a Next.js s rovnakou značkou podľa revízie zdrojového kódu. Django web a worker
používajú spoločný obraz. Konfigurácia produkcie a postup nasadenia sú v
[strom-infra](https://github.com/ZdruzenieSTROM/strom-infra/blob/master/deploy/README.md#opravár-production-cutover).
