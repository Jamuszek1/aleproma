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

  /* Okazje */
  function dzis() {
    var d = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  }

  var okazje = (window.PROMOCJE || []).filter(function (o) {
    return o && o.tytul && adres(o.link) && !(o.koniec && o.koniec < dzis());
  });

  okazje.forEach(function (o) {
    var li = nowy("li", "okazja"), tresc = nowy("div"), ceny = nowy("p", "ceny");

    if (o.zdjecie) {
      var img = nowy("img");
      img.src = o.zdjecie;
      img.alt = "";
      img.loading = "lazy";
      img.onerror = function () { img.remove(); };
      li.appendChild(img);
    }
    if (o.sklep) tresc.appendChild(nowy("p", "sklep", o.sklep));
    tresc.appendChild(nowy("h3", "", o.tytul));

    if (o.cena) ceny.appendChild(nowy("strong", "cena", o.cena));
    if (o.staraCena) {
      var stara = nowy("span", "stara");
      stara.appendChild(nowy("span", "ukryte", "Wcześniej: "));
      stara.appendChild(nowy("s", "", o.staraCena));
      ceny.appendChild(stara);
    }
    tresc.appendChild(ceny);

    var a = nowy("a", "przycisk", "Zobacz okazję");
    a.href = adres(o.link);
    a.target = "_blank";
    a.rel = "noopener nofollow sponsored";
    a.setAttribute("aria-label", "Zobacz okazję: " + o.tytul);
    tresc.appendChild(a);

    li.appendChild(tresc);
    el("lista").appendChild(li);
  });

  el("okazje").hidden = !okazje.length;
  var poRemoncie = U.przebudowa === false && okazje.length > 0;
  el("przebudowa").hidden = poRemoncie;

  /* Po przebudowie profile przenoszą się do stopki */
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
