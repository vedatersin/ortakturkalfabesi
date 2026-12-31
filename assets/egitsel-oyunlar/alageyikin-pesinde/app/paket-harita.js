window.OYUN_PAKET = {};
(() => {
 const fihrist = {"canli":[["oglan.glb","data:model/gltf-binary;base64,",393572],["kiz.glb","data:model/gltf-binary;base64,",379244],["erkek.glb","data:model/gltf-binary;base64,",399892],["dede.glb","data:model/gltf-binary;base64,",393192],["aksakal.glb","data:model/gltf-binary;base64,",312724],["kadin.glb","data:model/gltf-binary;base64,",376592],["at.glb","data:model/gltf-binary;base64,",550068],["kartal.glb","data:model/gltf-binary;base64,",274144]],"mekan-azerbaycan":[["mekan-qizqalasi.glb","data:model/gltf-binary;base64,",742988]],"mekan-kirgizistan":[["mekan-kiyizuy.glb","data:model/gltf-binary;base64,",222956]],"mekan-orhun":[["mekan-orhun.glb","data:model/gltf-binary;base64,",527628],["mekan-otag.glb","data:model/gltf-binary;base64,",291220],["mekan-kiyizuy.glb","data:model/gltf-binary;base64,",0,"mekan-kirgizistan"]],"mekan-samarqand":[["mekan-guriemir.glb","data:model/gltf-binary;base64,",802156]],"mekan-turkistan":[["mekan-yesevi.glb","data:model/gltf-binary;base64,",718036],["mekan-kiyizuy.glb","data:model/gltf-binary;base64,",0,"mekan-kirgizistan"]],"mekan-xiva":[["mekan-kaltaminor.glb","data:model/gltf-binary;base64,",706224]],"ortak":[["hakan.glb","data:model/gltf-binary;base64,",1016336],["bilge.glb","data:model/gltf-binary;base64,",962052],["geyik.glb","data:model/gltf-binary;base64,",447296],["parkur/ok.glb","data:model/gltf-binary;base64,",25580],["parkur/yay.glb","data:model/gltf-binary;base64,",87080],["parkur/sancak.glb","data:model/gltf-binary;base64,",91040],["parkur/ada.glb","data:model/gltf-binary;base64,",129416],["parkur/kup.glb","data:model/gltf-binary;base64,",85540],["parkur/hedef.glb","data:model/gltf-binary;base64,",121952]],"yerel":[["yerel/bahce.webp","data:image/avif;base64,",75218],["yerel/bozkir.webp","data:image/avif;base64,",49111],["yerel/hazar.webp","data:image/avif;base64,",48531],["yerel/kapi.webp","data:image/avif;base64,",63582],["yerel/kitabevi.webp","data:image/avif;base64,",55381],["yerel/kitap.webp","data:image/avif;base64,",66284],["yerel/kiyi.webp","data:image/avif;base64,",47986],["yerel/meydan.webp","data:image/avif;base64,",119522],["yerel/minare.webp","data:image/avif;base64,",55329],["yerel/muze.webp","data:image/avif;base64,",53247],["yerel/pazar.webp","data:image/avif;base64,",46067],["yerel/saray.webp","data:image/avif;base64,",56646],["yerel/sur.webp","data:image/avif;base64,",30670],["yerel/tezgah.webp","data:image/avif;base64,",72962],["yerel/yayla.webp","data:image/avif;base64,",55420],["yerel/yazi.webp","data:image/avif;base64,",50156],["yerel/yurt.webp","data:image/avif;base64,",57197]]};
 const dosyalar = new Map();
 const oku = async yol => {
   const yanit = await fetch(yol);
   if (!yanit.ok) throw new Error(yol + ' yüklenemedi');
   return new Response(yanit.body.pipeThrough(new DecompressionStream('gzip')));
 };
 const yukle = async ad => {
   const liste = fihrist[ad];
   if (!liste) return;
   await Promise.all(liste.filter(s => s[3]).map(s => window.paketYukle(s[3])));
   if (liste.every(s => !s[2])) return;
   const paket = await oku('app/paket-' + ad + '.bin');
   const bayt = new Uint8Array(await paket.arrayBuffer());
   let ofset = 0;
   for (const [dosya, ek, boy] of liste) {
     if (!boy) continue;
     let dizi = '';
     for (let i = ofset; i < ofset + boy; i += 24576)
       dizi += btoa(String.fromCharCode(...bayt.subarray(i, Math.min(i+24576, ofset+boy))));
     window.OYUN_PAKET[dosya] = ek + dizi;
     ofset += boy;
   }
 };
 window.paketYukle = ad => {
   if (!dosyalar.has(ad)) dosyalar.set(ad, yukle(ad).catch(e => { dosyalar.delete(ad); throw e; }));
   return dosyalar.get(ad);
 };
 window.oyunuAc = async () => {
    const [oyun] = await Promise.all([oku('app/oyun.bin?v=' + window.OYUN_SURUM).then(r => r.text()), window.paketYukle('ortak')]);
    const kod = document.createElement('script');
    kod.textContent = oyun;
    document.body.appendChild(kod);
    kod.remove();
    if (window.OYUN) {
       const ek = document.createElement('script');
       ek.src = 'app/ek-hareketler.js?v=' + window.OYUN_SURUM;
       document.body.appendChild(ek);
    }
 };
})();
