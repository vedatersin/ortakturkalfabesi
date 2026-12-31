/* Ortak Türk Alfabesi — arayüz davranışları (jQuery) */
(function ($) {
  "use strict";
  var OZEL = { "ə": "e", "ä": "e", "x": "x", "q": "q", "ñ": "n", "ū": "u" };
  function kucuk(s) { return s.toLocaleLowerCase("tr"); }
  function kacis(s) { return $("<i>").text(s).html(); }
  function sakla(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function oku(k, v) { try { var d = localStorage.getItem(k); return d ? JSON.parse(d) : v; } catch (e) { return v; } }
  /* beş harfi renkleriyle işaretler */
  function vurgula(metin) {
    return kacis(metin).replace(/[əƏäÄxXqQñÑūŪ]/g, function (c) { return '<mark class="h h-' + OZEL[kucuk(c)] + '">' + c + "</mark>"; });
  }
  $("[data-vurgula]").each(function () { $(this).html(vurgula($(this).text())); });

  /* ---------- menü, çekmece ve iletişim kutuları ---------- */
  const ustMenu = document.querySelector(".ota-ust");
  if (ustMenu) {
    function menuBoyutu() {
      document.documentElement.classList.toggle("menu-dar", window.scrollY > 64);
    }
    menuBoyutu();
    window.addEventListener("scroll", menuBoyutu, {passive: true});
    window.addEventListener("pageshow", menuBoyutu);
  }
  $(document).on("click", "[data-ac]", function () {
    var pencere = document.getElementById(this.dataset.ac), acan = this;
    $(pencere).one("close", function () {
      if (!pencere.hasAttribute("data-gecis")) acan.focus({preventScroll:true});
      pencere.removeAttribute("data-gecis");
    });
    pencere.showModal();
  }).on("click", "[data-kapat]", function () {
    document.getElementById(this.dataset.kapat).close();
  });
  // Sayfa içi bir bağlantıya gidildiğinde de çekmeceyi kapat.
  $("#cekmece a").on("click", function (event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const drawer = this.closest("dialog");
    if (drawer?.open) {
      drawer.setAttribute("data-gecis", "");
      drawer.close();
    }
    const path = url => url.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    if (!this.hash || path(this) !== path(location) || this.search !== location.search) return;
    const section = document.getElementById(this.hash.slice(1));
    if (!section) return;
    event.preventDefault();
    if (location.hash !== this.hash) location.hash = this.hash;
    if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
    section.focus({preventScroll:true});
    section.scrollIntoView({block:"start"});
  });
  $("dialog").on("click", function (e) {
    if (e.target !== this) return;
    var r = this.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) this.close();
  }).on("keydown", function (e) {
    if (e.key !== "Tab") return;
    var $oge = $(this).find("input:enabled,button:enabled,a[href],summary").filter(function () {
      return !this.closest("details:not([open]) > :not(summary)") && this.getClientRects().length;
    });
    var ilk = $oge[0], son = $oge[$oge.length - 1];
    if (e.shiftKey && e.target === ilk || !e.shiftKey && e.target === son) {
      e.preventDefault();
      (e.shiftKey ? son : ilk).focus();
    }
  });

  /* ---------- keşif defteri ---------- */
  function defter() { return oku("oh_defter", []); }
  function defterSayi() {
    var n = defter().length;
    $("[data-defter-sayi]").text(n > 99 ? "99+" : n).prop("hidden", !n);
    $(".defter-dugme").attr("aria-label", "Keşif Defterim" + (n ? ", " + n + " kayıt" : ""));
  }
  function defterEkle(o) { var d = defter(); o.zaman = new Date().toLocaleDateString("tr-TR"); d.unshift(o); sakla("oh_defter", d); defterSayi(); }
  $(document).on("click", "[data-defter-ekle]", function () {
    var $d = $(this), metin = $d.data("metin") || $($d.data("kaynak")).val() || $($d.data("kaynak")).text();
    if (!$.trim(metin)) { $d.next(".kucuk").remove(); $d.after(' <span class="kucuk">Önce bir şey yazın ya da seçin.</span>'); return; }
    defterEkle({ baslik: $d.data("baslik"), metin: $.trim(metin), yol: location.pathname.split("/").slice(-2).join("/") });
    $d.next(".kucuk").remove(); $d.after(' <span class="kucuk" role="status">Defterinize eklendi.</span>');
  });
  function defterCiz() {
    var $l = $("#defterListe"); if (!$l.length) return;
    var d = defter();
    $("#defterBos").prop("hidden", d.length > 0);
    $l.html($.map(d, function (o, i) {
      return '<div class="defter-oge"><div><b>' + kacis(o.baslik || "Not") + '</b> <span class="kucuk">' + kacis(o.zaman || "") + "</span><p>" + kacis(o.metin) + '</p></div><button class="dugme kucuk ikincil" type="button" data-defter-sil="' + i + '">Sil</button></div>';
    }).join(""));
  }
  $(document).on("click", "[data-defter-sil]", function () { var d = defter(); d.splice(+$(this).data("defter-sil"), 1); sakla("oh_defter", d); defterCiz(); defterSayi(); })
    .on("click", "#defterTemizle", function () { sakla("oh_defter", []); defterCiz(); defterSayi(); })
    .on("click", "#defterIndir", function () {
      var metin = $.map(defter(), function (o) { return (o.zaman || "") + " — " + (o.baslik || "Not") + "\n" + o.metin + "\n"; }).join("\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([metin], { type: "text/plain;charset=utf-8" })); a.download = "kesif-defterim.txt"; a.click();
    })
    .on("click", "[data-yazdir]", function () { window.print(); });
  defterSayi(); defterCiz();

})(jQuery);
