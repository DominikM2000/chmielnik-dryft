# Chmielnik Dryft

Zimowe upalanie gruzów po gminie Chmielnik, w przeglądarce, solo albo z ekipą.

Gra: https://dominikm2000.github.io/chmielnik-dryft/

## Uruchomienie u siebie
Nie ma budowania ani instalacji. Wystarczy dowolny serwer plików w katalogu repo, np.:

```bash
python -m http.server 8000
```

Potem otwórz `http://localhost:8000/?test`. Dopisek `?test` kieruje rekordy do osobnej, testowej topki.

## Dopiski w adresie
| Dopisek | Działanie |
|---|---|
| `?test` | osobna topka do testów |
| `?touch` | sterowanie dotykowe na komputerze |
| `?netlog` | zdarzenia połączenia na żywo w konsoli |

Dziennik połączenia można też w każdej chwili odczytać w konsoli: `NetLog.text()`. Nigdzie nie jest wysyłany.

## Testy
Potrzebny jest Node 22 lub nowszy oraz Chrome albo Edge (inną ścieżkę podaje zmienna `BROWSER_PATH`).

```bash
node tests/multiplayer.mjs     # dwóch graczy na lokalnym serwerze, ok. minuty
node tests/warmup.mjs          # czy shadery powstają za ekranem ładowania
node tests/warmup.mjs touch    # to samo w trybie dotykowym
node tests/missions.mjs        # misje: scenki, wypłata, kasa po odświeżeniu (też z: touch)
node tests/postac.mjs          # postać: kreator, wysiadanie, chodzenie (też z: touch)
node tests/poziom.mjs          # poziomy: XP, nagrody, umiejętności (też z: touch)
node tests/garaz.mjs           # nowa gra pieszo, pierwsze auto, BUŁEK GARAGE, poziomy i ulepszenia aut (też z: touch)
node tests/poradnik.mjs        # poradnik dla nowych: wszystkie kroki po kolei (też z: touch)
node tests/ognisko.mjs         # misja Ognisko: scenki, trzymanie gazu, koszula do szafy (też z: touch)
node tests/misje2.mjs         # misje Szurka i TRZEPANIE: kolejność, teksty, klikanie, nagrody (też z: touch)
node tests/karta.mjs          # odebrana karta graficzna: komunikat, powrót w to samo miejsce, bez pętli (też z: touch)
node tests/wika.mjs           # misja „Kot Szurki”: teksty, wyścig, przegrana, wygrana, wypłata (też z: touch)
node tests/logi.mjs            # raporty techniczne urządzeń: co wysyłają, czego nie, wyłącznik (też z: touch)
node tests/slady.mjs           # gdzie, o której i co robią gracze: kwadraty mapy, godziny, liczniki, limit, wyłącznik (też z: touch)
node tests/sezon.mjs           # nowy sezon: stary postęp zeruje się raz na urządzeniu i na koncie, nic starego nie wraca (też z: touch)
node tests/klatki.mjs          # telefon: automat trzymający 60 klatek, na udawanych pomiarach
node tests/ladowanie.mjs       # ładowanie z procentami, lżejsze pliki na telefon (też z: touch)
node tools/telefon.mjs         # buduje vendor/tel-*.js; uruchom po zmianie plików w vendor/
node tests/styl.mjs            # triki w drifcie: przerzutka, bączek, piruet, na styk, mnożnik do x10 (też z: touch)
node tests/wyzwania.mjs        # dzienne wyzwania: zestaw z daty, postęp, nagroda, północ (też z: touch)
node tests/pan.mjs             # WKURW PANA B.: BMW na 60 s, ranking dnia, tytuł, nagrody (też z: touch)
node tests/start.mjs           # wejście do jazdy bez przycięcia: dźwięk silnika liczy osobny wątek (też z: touch)
node tests/teren.mjs           # teren liczony w osobnym wątku: identyczny, bez dziur w czasie jazdy (też z: touch)
node tests/sklep.mjs           # sklep z ciuchami, powtarzanie misji, dotknięcie auta, zmiana pory (też z: touch)
node tests/pojedynek.mjs       # pojedynek driftowy dwóch graczy i trasy rekordów na lokalnym serwerze (też z: touch)
node tests/konto.mjs           # konta: zakładanie, logowanie, dwa urządzenia (też z: touch)
node tests/measure-join.mjs 5  # czas dołączania przez prawdziwe publiczne serwery
```

## Więcej
- [Architektura](docs/ARCHITECTURE.md)
- [Zasady współpracy](docs/AI_TEAM.md)
- [Licencje i autorzy](LICENCJE.md)
