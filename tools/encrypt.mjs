// يولّد القيم المشفّرة لملف config.js
// الاستخدام: node tools/encrypt.mjs "رمز الطلاب" "رمز المدير" "رابط ورقة الطلاب" "رابط ورقة المدير"
import {webcrypto as c} from 'node:crypto';
const [stuCode, mgrCode, stuUrl, mgrUrl] = process.argv.slice(2);
const b64 = u => Buffer.from(u).toString('base64');
async function enc(code, obj) {
  const salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
  const base = await c.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
  const key = await c.subtle.deriveKey({name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, ['encrypt']);
  const data = await c.subtle.encrypt({name: 'AES-GCM', iv}, key, new TextEncoder().encode(JSON.stringify(obj)));
  return {salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data))};
}
console.log(JSON.stringify({stu: await enc(stuCode, {students: stuUrl}), mgr: await enc(mgrCode, {students: stuUrl, manager: mgrUrl})}));
