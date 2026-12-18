// Koppeling met Firebase: inloggen met Google en één lijst op alle toestellen.
import {initializeApp} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,collection,setDoc,deleteDoc,onSnapshot,getDocsFromServer,getDocFromServer,waitForPendingWrites} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

export function start(config,onUser){
 const app=initializeApp(config),auth=getAuth(app);
 const fs=initializeFirestore(app,{ignoreUndefinedProperties:true,localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
 const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:"select_account"});
 const db={
  doc:p=>({
   set:v=>setDoc(doc(fs,p),v),
   delete:()=>deleteDoc(doc(fs,p)),
   onSnapshot:(ok,err)=>onSnapshot(doc(fs,p),s=>ok({exists:s.exists(),data:()=>s.data()}),err)
  }),
  collection:p=>({onSnapshot:(ok,err)=>onSnapshot(collection(fs,p),{includeMetadataChanges:true},ok,err)})
 };
 // Eenmalig: taken en chauffeurs die al in deze browser stonden meenemen naar de gedeelde lijst.
 async function importLocal(items,drivers,types){
  const have=new Set((await getDocsFromServer(collection(fs,"tasks"))).docs.map(d=>d.id));
  const add=items.filter(x=>x.id&&!have.has(x.id));
  await Promise.all(add.map(x=>setDoc(doc(fs,"tasks",x.id),x)));
  if(drivers.length){
   const s=await getDocFromServer(doc(fs,"meta/drivers")),c=s.exists()?s.data():{};
   const names=[...(c.names||[])];
   for(const n of drivers)if(!names.some(x=>x.toLowerCase()===n.toLowerCase()))names.push(n);
   await setDoc(doc(fs,"meta/drivers"),{names,types:{...types,...(c.types||{})}});
  }
  return add.length;
 }
 onAuthStateChanged(auth,u=>onUser(u?{email:u.email}:null));
 return {
  db,importLocal,
  login:()=>signInWithPopup(auth,provider),
  logout:()=>signOut(auth),
  flush:ms=>Promise.race([waitForPendingWrites(fs).then(()=>true),new Promise(r=>setTimeout(()=>r(false),ms))])
 };
}
