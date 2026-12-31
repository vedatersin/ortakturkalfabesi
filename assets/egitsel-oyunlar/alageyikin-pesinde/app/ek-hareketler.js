// EK HAREKETLER — bu dosyayı düzenlemek için derleme gerekmez; kaydet ve oyunu yenile.
//
// Hakan, Bilge ve öteki karakterlerin iskeleti hazırdır; hareketler KODLA tanımlanır:
//   OYUN.hareketEkle('ad', { sure: saniye, dongu: true/false, poz: (p) => ({ Kemik: { x, y, z }, ... }) });
//   p: 0..1 arası ilerleme · açılar derece · karakter T duruşunda dinlenir (kollar yana açık)
//   x: sağ-sol ekseni, y: dikey eksen, z: ileri ekseni · kalça kayması: Hips: { _p: [x, y, z] } (metre)
// Hareketleri denemek ve açıları bulmak için: hareket-atolyesi.html
//
// Oyunda 1–9 tuşları OYUN.ifadeler listesindeki hareketleri oynatır. Aşağıdaki örnek, yeni bir hareket ekleyip 1 tuşuna bağlar.

OYUN.hareketEkle('el_salla', {
  sure: 1.2, dongu: false,
  poz: (p) => {
    const gir = Math.min(1, p / 0.15) * Math.min(1, (1 - p) / 0.2), s = Math.sin(p * Math.PI * 6);
    return {
      LeftArm: { z: -76 }, LeftForeArm: { y: -12 },
      RightArm: { z: 76 - 124 * gir, x: -8 * gir },
      RightForeArm: { y: 12 * (1 - gir), z: (-30 + 28 * s) * gir },
      Head: { z: 5 * s * gir, y: -8 * gir },
    };
  },
});
OYUN.ifadeler = ['el_salla', 'sevin', 'alkis', 'dusun', 'isaret', 'sasir', 'egil', 'yukari_bak', 'kitap'];
