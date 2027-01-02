// Alageyik’in Peşinde oyunundaki iskelet ve yerel Three.js derlemesi.
import * as T from "../egitsel-oyunlar/istar/actors/three-gltf.js";

export async function alageyik(tuval) {
  const model = new URL("../model/alageyik.glb", import.meta.url);
  const {scene: geyik} = await new T.GLTFLoader().loadAsync(model.href);
  const cizici = new T.WebGLRenderer({
    canvas:tuval, alpha:true, antialias:true, powerPreference:"low-power"
  });
  cizici.setSize(384,384,false);
  const sahne = new T.Scene();
  const kamera = new T.OrthographicCamera(-1.04,1.04,1.04,-1.04,.1,15);
  kamera.position.set(0,1.65,5);
  kamera.lookAt(0,.88,.04);
  const gun = new T.DirectionalLight(0xfff3de,2.26);
  gun.position.set(-3,5,3);
  const kenar = new T.DirectionalLight(0xfff4dc,2.45);
  kenar.position.set(2,3,-3);
  sahne.add(geyik,gun,kenar,new T.HemisphereLight(0xe5f5ff,0xffdfc2,1.48));

  // Eklem eksenleri birbirinden farklı. Dönüşleri model uzayında tanımla.
  const eklem = {};
  geyik.updateMatrixWorld(true);
  geyik.traverse(n => {
    if (!n.isBone) return;
    const q = n.parent.getWorldQuaternion(new T.Quaternion());
    eklem[n.name] = {n, ters:q.clone().invert(), temel:q.multiply(n.quaternion)};
  });
  const aci = new T.Euler(), donus = new T.Quaternion();
  const zemin = eklem.Govde.n.position.y;
  function dondur(ad,x,y=0,z=0) {
    const k = eklem[ad];
    donus.setFromEuler(aci.set(x,y,z));
    k.n.quaternion.copy(k.ters).multiply(donus).multiply(k.temel);
  }

  // Her bacak adımın %60'ında yere basar. Ön ve arka diz ters yönde bükülür.
  function adim(ad,p,arka,hareket) {
    const evre = p - Math.floor(p);
    const t = Math.max(0,(evre - .6) / .4);
    const kalk = Math.sin(Math.PI*t) * hareket;
    const ilerle = (evre < .6 ? 1 - evre/.3 : -Math.cos(t*Math.PI)) * hareket;
    const buk = (arka ? -1 : 1) * kalk * .57;
    // Basış boyunca toynak yaklaşık 0,29 tuval genişliği geriye gider.
    // Bu, iki izlik (0,48 genişlik) döngünün yere basılan %60'ıdır.
    dondur(ad+"Ust", -.42*ilerle - .35*buk);
    dondur(ad+"Alt", buk + (arka ? .06 : 0) * hareket);
    dondur(ad+"Toynak", .26*ilerle + .43*kalk);
  }
  return function poz(yon,mesafe,hareket,zaman) {
    const p = mesafe * Math.PI * 2;
    const nefes = Math.sin(zaman*1.55)*(1-hareket);
    geyik.rotation.y = yon;
    adim("OnSol",mesafe,false,hareket);
    adim("OnSag",mesafe+.5,false,hareket);
    adim("ArkaSag",mesafe+.25,true,hareket);
    adim("ArkaSol",mesafe+.75,true,hareket);
    eklem.Govde.n.position.y = zemin + .005*nefes + .014*hareket*Math.cos(2*p);
    dondur("Govde",.012*hareket*Math.sin(2*p),0,.018*hareket*Math.sin(p));
    dondur("Boyun1",.023*nefes+hareket*(.075+.042*Math.sin(2*p)));
    dondur("Boyun2",.023*nefes+.038*hareket*Math.sin(2*p+.5),-.23*hareket+.057*nefes);
    dondur("Kafa",.022*nefes-.047*hareket*Math.sin(2*p),-.12*hareket+.04*nefes);
    dondur("Kuyruk1",.09,0,.16*Math.sin(2*p+zaman*2));
    dondur("Kuyruk2",0,0,.2*Math.sin(2*p+zaman*2-.6));
    cizici.render(sahne,kamera);
  };
}
