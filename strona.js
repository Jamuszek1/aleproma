(function () {
  "use strict";

  var U = window.USTAWIENIA || {};
  var el = function (id) { return document.getElementById(id); };
  var spokojnie = window.matchMedia("(prefers-reduced-motion: reduce)");

  function adres(link) {
    try {
      var u = new URL(link, location.href);
      return /^https?:$/.test(u.protocol) ? u.href : "";
    } catch (e) { return ""; }
  }

  function nowy(tag, klasa, tekst) {
    var e = document.createElement(tag);
    if (klasa) e.className = klasa;
    if (tekst) e.textContent = tekst;
    return e;
  }

  /* Rok w stopce */
  el("rok").textContent = new Date().getFullYear();

  /* Przyciski do profili */
  var profile = [["Facebook", U.facebook], ["Instagram", U.instagram], ["TikTok", U.tiktok]]
    .filter(function (p) { return p[1] && adres(p[1]); });

  if (profile.length) {
    el("profile").textContent = "";
    profile.forEach(function (p) {
      var li = nowy("li"), a = nowy("a", "przycisk", p[0]);
      a.href = adres(p[1]);
      a.target = "_blank";
      a.rel = "noopener";
      li.appendChild(a);
      el("profile").appendChild(li);
    });
    el("szukaj").hidden = true;
  }

  /* ---------- Okazje ---------- */

  var KATEGORIE = U.kategorie && U.kategorie.length ? U.kategorie : ["Inne"];
  var NA_START = 8;    // tyle okazji z kategorii widać na liście wszystkich
  var NA_STRONE = 24;  // tyle dokłada przycisk "Pokaż więcej"

  var okazje = [], kategoria = "", fraza = "", limit = NA_STRONE;

  // "Ogród" -> "ogrod": wyszukiwarka nie patrzy na polskie znaki i wielkość liter
  function prosto(t) {
    return String(t == null ? "" : t).toLowerCase().replace(/ł/g, "l")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function skrot(t) { return prosto(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  function dzien(przesuniecie) {
    var d = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; };
    d.setDate(d.getDate() + (przesuniecie || 0));
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  }
  function kiedy(data) {
    var d = String(data || "").slice(0, 10);
    if (!/^\d{4}-\d\d-\d\d$/.test(d)) return "";
    if (d === dzien()) return "dziś";
    if (d === dzien(-1)) return "wczoraj";
    return d.slice(8) + "." + d.slice(5, 7);
  }
  function zlote(c) {
    if (typeof c !== "number") return c ? String(c) : "";
    return c.toLocaleString("pl-PL", { minimumFractionDigits: c % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " zł";
  }

  function wczytaj(dane) {
    var lista = Array.isArray(dane) ? dane : (dane && dane.okazje) || [];
    okazje = lista.filter(function (o) {
      return o && o.tytul && o.link && adres(o.link) && !(o.koniec && String(o.koniec).slice(0, 10) < dzien());
    }).map(function (o, i) {
      var k = KATEGORIE.filter(function (n) { return skrot(n) === skrot(o.kategoria); })[0] || KATEGORIE[KATEGORIE.length - 1];
      return { o: o, i: i, k: k, tekst: prosto([o.tytul, o.sklep, k].join(" ")) };
    }).sort(function (a, b) {  // najnowsze pierwsze, bez daty na końcu
      var x = String(a.o.dodano || ""), y = String(b.o.dodano || "");
      return x === y ? a.i - b.i : x < y ? 1 : -1;
    });
  }

  function karta(w) {
    var o = w.o, li = nowy("li", "okazja"), tresc = nowy("div"), ceny = nowy("p", "ceny");

    if (o.zdjecie && adres(o.zdjecie)) {
      var img = nowy("img");
      img.alt = "";
      img.loading = "lazy";
      img.onerror = function () { img.remove(); };
      img.src = adres(o.zdjecie);
      li.appendChild(img);
    }
    var info = [o.sklep, kiedy(o.dodano)].filter(Boolean).join(" · ");
    if (info) tresc.appendChild(nowy("p", "sklep", info));
    tresc.appendChild(nowy("h4", "", o.tytul));

    if (o.cena) ceny.appendChild(nowy("strong", "cena", zlote(o.cena)));
    if (o.staraCena) {
      var stara = nowy("span", "stara");
      stara.appendChild(nowy("span", "ukryte", "Wcześniej: "));
      stara.appendChild(nowy("s", "", zlote(o.staraCena)));
      ceny.appendChild(stara);
    }
    tresc.appendChild(ceny);

    var a = nowy("a", "przycisk", "Zobacz okazję");
    a.href = adres(o.link);
    a.target = "_blank";
    a.rel = "noopener nofollow sponsored";
    a.setAttribute("aria-label", "Zobacz okazję: " + o.tytul + " (link afiliacyjny)");
    tresc.appendChild(a);
    tresc.appendChild(nowy("p", "przypis", "Reklama · link afiliacyjny"));

    li.appendChild(tresc);
    return li;
  }

  function grupa(tytul, lista, ile, napis, akcja) {
    var s = nowy("section", "grupa"), ul = nowy("ul", "lista");
    s.appendChild(nowy("h3", "", tytul));
    lista.slice(0, ile).forEach(function (w) { ul.appendChild(karta(w)); });
    s.appendChild(ul);
    if (lista.length > ile) {
      var b = nowy("button", "przycisk wiecej", napis);
      b.type = "button";
      b.addEventListener("click", akcja);
      s.appendChild(b);
    }
    return s;
  }

  function wybierz(k) {
    kategoria = k;
    limit = NA_STRONE;
    try { history.replaceState(null, "", k ? "#" + skrot(k) : location.pathname + location.search); } catch (e) {}
    pokaz();
    if (el("okazje").getBoundingClientRect().top < 0) el("okazje").scrollIntoView();
  }

  function wyczysc() {
    el("fraza").value = fraza = "";
    wybierz("");
    el("fraza").focus();
  }

  function pokaz() {
    var slowa = prosto(fraza).split(/\s+/).filter(Boolean);
    var trafione = okazje.filter(function (w) {
      return slowa.every(function (s) { return w.tekst.indexOf(s) > -1; });
    });
    var widoczne = trafione.filter(function (w) { return !kategoria || w.k === kategoria; });
    var wyniki = el("wyniki");

    // przyciski kategorii: tylko te, w których coś jest
    var pasek = el("kategorie"), skupiony = pasek.contains(document.activeElement), przewiniecie = pasek.scrollLeft;
    pasek.textContent = "";
    [""].concat(KATEGORIE).forEach(function (k) {
      if (k && k !== kategoria && !okazje.some(function (w) { return w.k === k; })) return;
      var b = nowy("button", "", k || "Wszystkie");
      b.type = "button";
      b.setAttribute("aria-pressed", String(k === kategoria));
      b.addEventListener("click", function () { wybierz(k); });
      pasek.appendChild(b);
      if (k === kategoria && skupiony) b.focus({ preventScroll: true });
    });
    pasek.scrollLeft = przewiniecie;
    var aktywny = pasek.querySelector('[aria-pressed="true"]');
    if (aktywny) {
      var p = pasek.getBoundingClientRect(), q = aktywny.getBoundingClientRect();
      if (q.left < p.left + 12 || q.right > p.right - 12) pasek.scrollLeft += q.left - p.left - (p.width - q.width) / 2;
    }

    el("wyczysc").hidden = !fraza;
    el("ile").textContent = "Liczba okazji: " + widoczne.length;
    wyniki.textContent = "";

    if (!widoczne.length) {
      var pusto = nowy("div", "pusto"), b = nowy("button", "przycisk wiecej", "Pokaż wszystkie okazje");
      pusto.appendChild(nowy("h3", "", "Tego nie ma. Jeszcze."));
      pusto.appendChild(nowy("p", "", "Spróbuj innego słowa albo zajrzyj do pozostałych okazji."));
      b.type = "button";
      b.addEventListener("click", wyczysc);
      pusto.appendChild(b);
      wyniki.appendChild(pusto);
    } else if (!kategoria && !slowa.length) {
      KATEGORIE.forEach(function (k) {
        var l = widoczne.filter(function (w) { return w.k === k; });
        if (l.length) wyniki.appendChild(grupa(k, l, NA_START, "Zobacz wszystkie: " + k, function () { wybierz(k); }));
      });
    } else {
      wyniki.appendChild(grupa(slowa.length ? "Wyniki dla „" + fraza.trim() + "”" : kategoria, widoczne, limit, "Pokaż więcej", function () {
        var bylo = limit;
        limit += NA_STRONE;
        pokaz();
        var a = wyniki.querySelectorAll(".okazja a")[bylo];
        if (a) a.focus({ preventScroll: true });
      }));
    }
  }

  function zAdresu() {
    var h = location.hash.slice(1);
    kategoria = KATEGORIE.filter(function (k) { return h && skrot(k) === h; })[0] || "";
  }

  function start() {
    var poRemoncie = U.przebudowa === false && okazje.length > 0;
    el("okazje").hidden = !okazje.length;
    el("przebudowa").hidden = poRemoncie;
    if (!okazje.length) return;

    zAdresu();
    pokaz();
    if (kategoria) el("okazje").scrollIntoView();

    // Po przebudowie profile przenoszą się do stopki
    if (poRemoncie && profile.length) {
      profile.forEach(function (p) {
        var li = nowy("li"), a = nowy("a", "", p[0]);
        a.href = adres(p[1]);
        a.target = "_blank";
        a.rel = "noopener";
        li.appendChild(a);
        el("stopka-profile").appendChild(li);
      });
      el("stopka-profile").hidden = false;
    }
  }

  el("fraza").addEventListener("input", function () { 
    fraza = this.value;
    limit = NA_STRONE;
    pokaz();
    if (el("okazje").getBoundingClientRect().top < 0) el("okazje").scrollIntoView();
  });
  el("wyczysc").addEventListener("click", function () {
    el("fraza").value = fraza = "";
    pokaz();
    el("fraza").focus();
  });
  el("szukajka").addEventListener("submit", function (e) { e.preventDefault(); el("fraza").blur(); });
  window.addEventListener("hashchange", function () { if (okazje.length) { zAdresu(); limit = NA_STRONE; pokaz(); } });

  fetch("promocje.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(wczytaj)
    .catch(function (e) { console.warn("Nie udało się wczytać promocje.json:", e.message); })
    .then(start);

  /* Metka na sznurku: spada, buja się i reaguje na dotyk */
  var metka = el("metka"), kat = 0, pred = 0, y = 0, vy = 0, dziala = false, ost = 0;

  function klatka(t) {
    var dt = Math.min(.032, (t - ost) / 1000 || .016);
    ost = t;
    for (var i = 0; i < 4; i++) {
      var h = dt / 4;
      pred += (-26 * kat - 1.5 * pred) * h;  kat += pred * h;
      vy += (-150 * y - 15 * vy) * h;        y += vy * h;
    }
    metka.style.transform = "translateY(" + y.toFixed(2) + "px) rotate(" + kat.toFixed(3) + "deg)";
    if (Math.abs(kat) + Math.abs(pred) + Math.abs(y) + Math.abs(vy) < .03) {
      metka.style.transform = "";
      kat = pred = y = vy = 0;
      dziala = false;
    } else requestAnimationFrame(klatka);
  }
  function rusz() {
    if (dziala || spokojnie.matches) return;
    dziala = true;
    ost = performance.now();
    requestAnimationFrame(klatka);
  }
  function pchnij(sila) {
    if (spokojnie.matches) return;
    pred = Math.max(-17, Math.min(17, pred + sila));
    rusz();
  }

  if (!spokojnie.matches) { y = -900; pred = 15; rusz(); }
  metka.addEventListener("pointerdown", function () { pchnij(pred >= 0 ? 13 : -13); });
  metka.addEventListener("pointermove", function (e) {
    if (e.pointerType === "mouse") pchnij(-(e.movementX || 0) * .12);
  });

  /* Rozmowa w dymkach: raz leci sama, potem po dotknięciu */
  var rozmowa = [
    ["Już prawie!", "Jem zupę."],
    ["Będzie szybciej!", "Zupa też?"],
    ["Podaj gwóźdź.", "Podaj sól."],
    ["Dziś skończę!", "Wczoraj też."]
  ];
  var nr = 0, zegary = [];

  function dymek(id, tekst) {
    var d = el(id);
    d.textContent = tekst;
    d.style.visibility = "visible";
    d.classList.remove("hop");
    void d.offsetWidth;
    d.classList.add("hop");
  }
  function dalej() {
    zegary.forEach(clearTimeout);
    zegary = [];
    nr = (nr + 1) % rozmowa.length;
    el("dymek2").style.visibility = "hidden";
    dymek("dymek1", rozmowa[nr][0]);
    zegary.push(setTimeout(function () { dymek("dymek2", rozmowa[nr][1]); }, 900));
  }
  el("scena").addEventListener("click", dalej);

  if (!spokojnie.matches) {
    (function samo(ile) {
      zegary.push(setTimeout(function () {
        dalej();
        if (ile > 1) samo(ile - 1);
      }, 4200));
    })(rozmowa.length);
  }
})();
