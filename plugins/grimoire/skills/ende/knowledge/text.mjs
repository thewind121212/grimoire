// How a question is read, for both layers of the lookup (focus.mjs, near.mjs): accents, refusals, words that mean something else.
import {readFileSync} from 'node:fs'
export const table = JSON.parse(readFileSync(new URL('words.json',import.meta.url),'utf8'))
// hoà and hòa, thuỷ and thủy are the same word: the accent goes on the first vowel, except after q
const TONE = {à:'\u0300',á:'\u0301',ả:'\u0309',ã:'\u0303',ạ:'\u0323',è:'\u0300',é:'\u0301',ẻ:'\u0309',ẽ:'\u0303',ẹ:'\u0323',ỳ:'\u0300',ý:'\u0301',ỷ:'\u0309',ỹ:'\u0303',ỵ:'\u0323'}
const plainVowel = c => c.normalize('NFD')[0]
const oneStyle = s => s.replace(/(?<!q)([ou])([àáảãạèéẻẽẹỳýỷỹỵ])(?!\p{L})/gu,(all,a,b)=>(a==='o' ? 'ae' : 'y').includes(plainVowel(b)) ? (a+TONE[b]).normalize('NFC')+plainVowel(b) : all)
export const clean = s => oneStyle(s.toLowerCase().normalize('NFC'))
export const fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
export const spaced = s => ' '+clean(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' '
export const accented = s => /[\p{M}đ]/u.test(s.toLowerCase().normalize('NFD'))
// A single accented word ("gỗ", "sứ") is too short to be guessed without its accents ("go", "su")
export const loose = phrase => !accented(phrase) || phrase.trim().includes(' ')
// Is the phrase in the text? A text with accents is compared with accents: "vân đá" (stone) is not "vân da" (leather)
export const has = (text,phrase) => text.accents ? text.marked.includes(spaced(phrase)) : loose(phrase) && text.marked.includes(fold(spaced(phrase)))

const NAMED = '(the |all |any |these |those )?(fog|haze|shadows?|lamps?|lights?|rust|dirt|wear|scratches|strap|leaves)'
const REFUSE = new RegExp(` (no|not|never|without|except|skip|avoid|exclude|remove|omit|delete|don t|dont|kill|disable|get rid of|turn off|switch off|(hide|drop|take out) ${NAMED}|(lamps?|lights?|shadows?|fog) off) `)
const REFUSE_VI = / (không|ko|đừng|tránh|loại bỏ|ngoại trừ|bỏ|xóa|gỡ|chưa cần|(chẳng|khỏi) (cần|thêm|dùng|muốn|làm)|tắt) /
const REFUSE_PLAIN = / (khong|ko|tranh|loai bo|ngoai tru|(xoa|bo) (bong do|suong|day|den)|chua can|chang can|khoi can|tat den|dung (them|sua|dat|di chuyen)) /
// "không gỉ" is stainless, "không đều" uneven; a "không" at the very end only makes it a question
const HARMLESS = / (không (khí|gian|đều|màu|dây|bằng phẳng)|bỏ (túi|hoang)|bật tắt|tắt được|khong (gi|ri|khi|gian|deu|mau|day)|(khung|buc|tam) tranh) /g
const refused = text => { const s = spaced(text).replace(/ (không|khong|ko) $/,' ').replace(HARMLESS,' xxx '); return /\p{L}-free\b/u.test(text) || REFUSE.test(s) || (accented(text) ? REFUSE_VI : REFUSE_PLAIN).test(s) }
const inspectOnly = /\b(only inspect|inspect only|check only|diagnose only|chi kiem tra|chi xem|chi do|chi doc)\b/
const ONLY_ACCENTED = new Set(['đà lạt']) // "da lat" is more often đá lát, paving
const others = Object.keys(table).filter(k=>!table[k].length).sort((a,b)=>b.length-a.length)

// The parts of a question that ask for something: [{marked, whole, accents}]
export function clauses(subject,stage) {
  if (stage!=='inspect' && inspectOnly.test(fold(spaced(subject)))) return []
  return clean(subject).replace(/(?<!\p{L})không [gr]ỉ( sét)?(?!\p{L})/gu,'inox').split(/[,;.!?\n]|(?<!\p{L})(?:but|instead|nhưng)(?!\p{L})|(?<= )nhung(?= (?:khong|chi|dung|van|phai|can|thi|muon) )/u)
    .filter(text=>text.trim() && !refused(text))
    .map(text=>{
      const q = {marked:spaced(text), whole:spaced(text), accents:accented(text)}
      // "cà phê đá" and "đường kính" use up their words, in every layer
      for (const k of others) if ((q.accents || !ONLY_ACCENTED.has(k)) && has(q,k)) { const form = q.accents ? spaced(k) : fold(spaced(k)); while (q.marked.includes(form)) q.marked = q.marked.replace(form,' xxx ') }
      return q
    })
}
// A phrase of the index. One that contains such words itself ("đường ống kỹ thuật") is looked for in the whole text
export const names = (q,phrase) => has(q,phrase) || others.some(k=>spaced(phrase).includes(spaced(k))) && has({...q,marked:q.whole},phrase)
