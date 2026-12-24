# ALEproma

Strona ALEproma: najlepsze promocje w jednym miejscu. Zwykły HTML, CSS i JavaScript, bez instalowania czegokolwiek.

## Jak opublikować na GitHubie

1. Załóż nowe repozytorium na GitHubie i ustaw je jako **Public**.
2. Kliknij **Add file → Upload files**, wrzuć wszystkie pliki z tego folderu i zatwierdź (**Commit changes**).
3. Wejdź w **Settings → Pages**. W polu **Source** wybierz **Deploy from a branch**, potem gałąź **main** i folder **/ (root)**. Zapisz.
4. Po chwili w tym samym miejscu pojawi się adres strony.

`index.html` musi leżeć bezpośrednio w repozytorium, a nie w podfolderze.

## Co gdzie zmienić

| Chcę… | Plik |
| --- | --- |
| zmienić linki do profili | `ustawienia.js` |
| wyłączyć informację o przebudowie | `ustawienia.js` |
| zmienić kategorie i ich kolejność | `ustawienia.js` |
| dodać okazję | `promocje.json` |
| zmienić teksty | `index.html` |
| zmienić dymki postaci | `strona.js`, lista `rozmowa` |
| zmienić wygląd | `styl.css` |

Na GitHubie otwórz plik, kliknij ołówek, zmień i zatwierdź. Strona odświeży się sama po chwili.

## Okazje: `promocje.json`

Plik to lista okazji. Pusta lista to `[]` i wtedy sekcja z okazjami, lupa i kategorie są schowane.

```json
[
  {
    "tytul": "Nazwa produktu",
    "kategoria": "Elektronika",
    "cena": 99.99,
    "staraCena": 149,
    "sklep": "Nazwa sklepu",
    "link": "https://...",
    "zdjecie": "https://.../zdjecie.jpg",
    "dodano": "2027-01-15T09:30",
    "koniec": "2027-01-31"
  }
]
```

- Wymagane są tylko `tytul` i `link`. Resztę można pominąć.
- `cena` i `staraCena` to liczby z kropką, bez „zł”. Można też wpisać tekst, np. `"od 99 zł"`.
- `kategoria` musi być na liście w `ustawienia.js`. Inne trafiają do ostatniej kategorii.
- `dodano` decyduje o kolejności: najnowsze są pierwsze.
- Po dniu `koniec` okazja sama znika.
- Między okazjami musi być przecinek, a po ostatniej nie może go być.

Do kategorii prowadzi osobny link, np. `adres-strony/#elektronika`.

Strona wczytuje okazje z serwera, więc po otwarciu `index.html` prosto z dysku ich nie zobaczysz. Na GitHubie działają normalnie.

Podgląd linku na Facebooku wymaga pełnego adresu obrazka w `index.html` (linia `og:image`).

Krój pisma: [Jost](https://github.com/indestructible-type/Jost), licencja SIL Open Font License 1.1.
