# Lidl Koncertowa – mapa sklepu i widżet zakupowy

Hobbystyczny projekt: ręcznie zmapowany sklep Lidl (ul. Koncertowa) i widżet na ekran główny Androida, zrobiony w Claude. Widżet pokazuje mapę sklepu z trasą oraz listę zakupów pogrupowaną według przystanków na trasie.

To nie jest samodzielna aplikacja. Wszystko działa przez Claude, w aplikacji mobilnej na Androidzie.

## Co jest w repo

| Plik | Co to jest |
|---|---|
| `mapa-sklepu.md` | Pełne mapowanie: które regały, co na nich leży, alejki i trasa |
| `schemat-sklepu.svg` | Rysunek układu sklepu z numerami regałów |
| `widget/widget.js`, `widget/widget.json` | Kod widżetu (format widżetów Claude na Androida) |
| `PROMPT.md` | Gotowe polecenia dla Claude: nowa lista, własny sklep, budowa widżetu |

## Jak to wykorzystać u siebie

**Ten sam sklep, nowa lista zakupów:** wklej Claude'owi `mapa-sklepu.md` i swoją listę. Poproś o trasę według przystanków (polecenie jest w `PROMPT.md`).

**Własny widżet:** otwórz czat w aplikacji Claude na Androidzie (Android 12 lub nowszy, plan z dostępem do widżetów). Wklej link do tego repo albo pliki z folderu `widget/` i poproś o zrobienie widżetu. W `widget.js` są przykładowe produkty: podmień je na swoją listę (stała `STOPS` na początku pliku) albo poproś o to Claude.

**Inny sklep:** narysuj schemat na kartce, zrób zdjęcie i daj je Claude'owi razem z `mapa-sklepu.md` jako wzorem. Potem podyktuj, co jest na których regałach. Zdjęcia półek bardzo pomagają, bo Claude sam odczyta z nich produkty.

## Jak działa widżet

- Mapa sklepu z trasą: zaliczone przystanki szarzeją, następny jest pomarańczowy.
- Lista produktów pogrupowana na przystanki w kolejności trasy.
- Stuknięcie w produkt odhacza go, a produkt znika z listy.
- Przycisk **Brak** przenosi produkt na dół, do sekcji „Brak w sklepie”, żeby nie blokował przystanku.
- Strzałka cofa ostatnią akcję. Kiedy wszystko jest kupione, pojawia się przycisk „Nowa lista”.
