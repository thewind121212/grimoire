import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {focus} from '../../plugins/grimoire/skills/ende/knowledge/focus.mjs'
const root=new URL('../../plugins/grimoire/skills/ende/knowledge/',import.meta.url)
const ids=(...args)=>focus(...args).records.map(r=>r.id.replace(/^knowledge\./,''))
const stages={ende:['build','inspect','material'],auberst:['layout','inspect','material','light']}
const all=new Set()
let count=0
for (const [role,groups] of Object.entries(stages)) for (const stage of groups) {
  const dir=new URL(role+'/'+stage+'/',root)
  const index=JSON.parse(readFileSync(new URL('index.json',dir)))
  const menu=focus(role,stage,'--list')
  assert.equal(menu.length+1,readdirSync(dir).length)
  for (const [id,title] of menu) {
    assert(!all.has(id),id)
    all.add(id)
    const d=focus(role,stage,'@'+id).records[0]
    assert.equal(d.title,title)
    assert(id.startsWith('local.')?d.origin==='tools/knowledge/local.json':d.origin.includes('/d077e0e68915c25be8e71d74684d3144fd1c2aca/'))
    assert(index[id].terms.length)
    assert(d.revision>0 && d.known_limits.length && d.observable_checks.length)
    assert(d.example?.length || d.implementation?.length)
    assert(!d.related_ids && !d.defaults)
    for (const c of d.claims??[]) for (const r of c.source_refs)
      assert(d.sources.some(s=>s.id===r.source_id && s.url && s.scope) && r.locator)
    for (const p of index[id].phrases) {
      const hit=focus(role,stage,p)
      assert(hit.records.some(x=>x.id===id),p+' '+id)
      assert(hit.records.length<=2 && hit.records.every(x=>!x.claims && !x.sources))
      assert.deepEqual(ids(role,stage,'không thêm '+p),[])
      assert.deepEqual(ids(role,stage,'without '+p),[])
      count++
    }
    for (const [other,s] of Object.entries(stages)) for (const k of s)
      if (other!==role||k!==stage) assert.throws(()=>focus(other,k,'@'+id))
  }
  for (const q of ['camera','zzqa12xyzzz','cafe','machine','đừng thêm fog','no fog'])
    assert.deepEqual(ids(role,stage,q),[])
}
assert.throws(()=>focus('ende','light','fog'))
assert.throws(()=>focus('../ende','build','x'))
assert.throws(()=>focus('ende','build','@../foo'))
assert.throws(()=>focus('auberst','build','camera strap'))
assert.throws(()=>focus('ende','layout','chair'))
const cases=[
 ['ende','material','đá granite','material-porous-weathered-stone'],
 ['ende','material','paving stone','material-porous-weathered-stone'],
 ['ende','material','bê tông','dielectric-surface'],
 ['ende','material','concrete planter','dielectric-surface'],
 ['ende','material','cà phê đá'],
 ['ende','material','vừa khít'],
 ['ende','material','vữa','dielectric-surface'],
 ['ende','material','đồng hồ treo tường'],
 ['ende','material','sát tường'],
 ['ende','build','tay cầm cốc','reasoning-mating-feature-detail'],
 ['ende','build','chân ghế','reasoning-mating-feature-detail'],
 ['ende','build','bản lề','reasoning-joint-limit-in-model'],
 ['auberst','light','đèn trần','emissive-practical-light-balance'],
 ['auberst','light','ánh sáng cửa sổ','recipe.daylight-shading-study'],
 ['auberst','layout','bàn ghế quán','recipe.studio-furniture-layout'],
 ['auberst','inspect','aisle','validation-traversable-support-clearance'],
 ['auberst','light','không thêm đèn trần'],
 ['auberst','light','glass glare','shared-transmissive-enclosure-light'],
 ['auberst','light','cháy sáng','three-light-units-and-exposure'],
 ['auberst','light','fixed exposure','shared-light-comparison-rig','three-light-units-and-exposure'],
 ['auberst','light','không thêm phản xạ studio'],
 ['ende','material','chói trên kính'],
 ['ende','material','vân tiện','conductor-surface'],
 ['ende','material','kính mặt số','transmissive-medium'],
 ['ende','material','sơn men','dielectric-surface'],
 ['ende','material','vạch chia','layered-decal-surface-handoff'],
 ['ende','material','không thêm vân tiện'],
 ['auberst','material','grain shimmer','reasoning-texture-screen-footprint'],
 ['auberst','layout','turned metal'],
 ['auberst','light','vạch chia'],
 ['ende','build','Dây đeo máy ảnh','reasoning-mating-feature-detail'],
 ['ende','build','day deo may anh','reasoning-mating-feature-detail'],
 ['ende','build','espresso machine','hard-surface-functional-assembly'],
 ['ende','build','chỉ kiểm tra ngàm khóa'],
 ['ende','build','camera orbit'],
 ['ende','build','camera bag'],
 ['ende','material','Vân gỗ','material-wood-cut-grain'],
 ['ende','material','không gian màu texture','procedural-texture-colorspace-adapter'],
 ['ende','material','Không thêm kim loại, chỉ dùng nhựa','dielectric-surface'],
 ['ende','material','wooden floorplan'],
 ['ende','material','ghế gỗ','material-wood-cut-grain'],
 ['ende','material','go to the shop'],
 ['ende','material','nhóm vật thể'],
 ['ende','material','nhôm','conductor-surface'],
 ['ende','material','vai áo'],
 ['auberst','light','đừng thêm fog'],
 ['auberst','light','dùng thêm ánh sáng xiên','shared-surface-feature-inspection-light'],
 ['auberst','material','kiểm tra độ bóng','material-response-check'],
 ['auberst','material','cụm cơ khí bằng kim loại'],
 ['auberst','layout','vân gỗ'],
 ['auberst','light','Không thêm fog vào quán'],
 ['auberst','light','no golden hour'],
 ['auberst','light','không có sương mù, chọn hoàng hôn','lighting-mood-dusk-golden-hour'],
 ['auberst','light','ánh sáng xuyên kính','shared-transmissive-enclosure-light'],
 ['auberst','light','PHƠI SÁNG','three-light-units-and-exposure'],
 ['auberst','light','camera strap'],
 ['auberst','material','golden hour'],
 ['ende','material','đèn thả'],
 ['ende','inspect','lối đi'],
 ['ende','build','vân gỗ'],
 ['ende','inspect','Đo khoen trên mô hình nhưng không sửa','structural-coherence'],
 ['ende','inspect','kiểm tra khoảng cách lối đi'],
 ['auberst','layout','Đặt máy pha cạnh máy tính tiền','reasoning-clearance-envelopes'],
 ['auberst','layout','dây đeo máy ảnh'],
 ['auberst','layout','Đừng di chuyển máy pha chỉ dời cốc'],
 ['auberst','inspect','lối đi','validation-traversable-support-clearance'],
 ['auberst','inspect','ghế gấp','validation-footprint-sweep-clearance']
]
for(const [r,s,q,...expected] of cases) assert.deepEqual(ids(r,s,q),expected,q)
// Everyday words without an exact phrase: titles that lie near, never records
const near=(r,s,q)=>(focus(r,s,q).near??[]).map(x=>x.id.replace(/^knowledge\./,''))
const everyday=[
 ['ende','material','water','material-water-surface-cues'],['ende','material','paint','dielectric-surface'],['ende','material','velvet cushion','material-woven-cloth-direction'],
 ['ende','material','rusty nail','material-oxidized-metal-layers'],['ende','material','ghế da','local.leather-grain-and-wear'],['ende','material','ghế đá','material-porous-weathered-stone'],['ende','material','dao bị gỉ','material-oxidized-metal-layers'],
 ['auberst','material','texture repeat','reasoning-texture-screen-footprint'],['auberst','material','wet street after rain','local.asphalt-road'],
 ['auberst','light','shadow','shared-shadow-volume-fit'],['auberst','light','bóng đổ','shared-shadow-volume-fit'],['auberst','light','evening','lighting-mood-night-lantern'],['auberst','light','buoi toi','lighting-mood-night-lantern'],
 ['auberst','light','sun','shared-stylized-outdoor-daylight'],['auberst','light','picture too bright','three-light-units-and-exposure'],['auberst','light','nắng chiều','lighting-mood-dusk-golden-hour']
]
for (const [r,s,q,first] of everyday) { const x=focus(r,s,q); assert.equal(x.status,'near',q); assert.deepEqual(x.records,[],q); assert.equal(near(r,s,q)[0],first,q); assert(x.near.length<=3 && x.near.every(n=>n.title && n.by.length && !n.summary)) }
for (const [r,s,q] of [['ende','material','cà phê đá'],['ende','material','vừa khít'],['ende','material','skin'],['ende','material','birthday music'],['auberst','light','send the invoice'],['auberst','material','brick wall'],['ende','material','no rust'],['auberst','light','đừng thêm bóng đổ'],['ende','build','only inspect the screw'],['ende','material','zzqa12xyzzz'],['auberst','light','make it look good']])
  { assert.deepEqual(near(r,s,q),[],q); assert.deepEqual(ids(r,s,q),[],q) }
assert(['local.leather-grain-and-wear','material-porous-weathered-stone'].every(id=>near('ende','material','ghe da').includes(id)))
assert.deepEqual(near('ende','material','ghế da cũ').sort(),['local.leather-grain-and-wear','local.wear-edges-and-touch'])
assert.equal(focus('auberst','light','camera strap').elsewhere[0].id,'knowledge.reasoning-mating-feature-detail')
assert(!focus('auberst','light','no camera strap').elsewhere)
// Found by an independent review: accents, refusals, other meanings
const silent=(r,s,q)=>{ const x=focus(r,s,q); assert.equal(x.status,'no-match',q); assert(!x.elsewhere,q) }
for (const q of ['kill the fog','get rid of fog','fog-free','bỏ bóng đổ','xoá bóng đổ','chưa cần bóng đổ','hide the shadows','hide shadows','delete the fog','drop the fog','bo suong mu','xoa suong mu','lamps off','take out the shadows','tối giản','disable shadows','tắt đèn','turn off the lamps','tối ưu tốc độ','chiều cao trần','chieu cao','toi','gương mặt','ao cuoi','bạc hà','đường kính']) silent('auberst','light',q)
for (const q of ['quán ở Đà Lạt','còn dưỡng','bắc đà','đường ống nước','đường chân trời','sân đá bóng']) silent('auberst','material',q)
for (const q of ['phần này đã bỏ','cây hoa sứ','bạc xỉu đá','quả vải','bàn chữ nhật','cao su','cao su mềm','cà phê đá và cà phê đá','trà sữa đá','bỏ dây đeo','da mặt']) silent('ende','material',q)
const first=(r,s,q)=>{ const x=focus(r,s,q); return (x.records[0]??x.near?.[0])?.id.replace(/^knowledge\./,'') }
for (const [r,s,q,want] of [['ende','material','vân đá','material-porous-weathered-stone'],['ende','material','vân da','local.leather-grain-and-wear'],['ende','material','mặt ghế bằng da','local.leather-grain-and-wear'],['ende','material','da lộn','local.leather-grain-and-wear'],
 ['ende','material','thép không gỉ','conductor-surface'],['ende','material','không gỉ','conductor-surface'],['ende','material','không rỉ sét','conductor-surface'],['ende','material','lọ hoa sứ trắng','material-ceramic-body-glaze'],['ende','material','bình hoa sứ','material-ceramic-body-glaze'],['ende','material','bat su','material-ceramic-body-glaze'],
 ['ende','material','da bò chẳng hạn','local.leather-grain-and-wear'],['ende','material','có nên dùng đá granite không','material-porous-weathered-stone'],['ende','material','vân gỗ không đều','material-wood-cut-grain'],['ende','material','mặt đá bóng loáng','material-porous-weathered-stone'],
 ['auberst','light','đèn trần tách khỏi tường','emissive-practical-light-balance'],['auberst','light','đèn bật tắt được','emissive-practical-light-balance'],['auberst','light','bo bong den tron','emissive-practical-light-balance'],['auberst','material','da lat san','local.stone-paving'],['auberst','material','color looks different after baking','color-normal-material-parity'],
 ['ende','material','khung tranh gỗ','material-wood-cut-grain'],['ende','material','khung tranh go cu','material-wood-cut-grain'],['ende','material','ghế bọc nhung đỏ','material-woven-cloth-direction'],['ende','material','thuỷ tinh','transmissive-medium'],['ende','material','thủy tinh','transmissive-medium'],
 ['auberst','light','không khí ấm cúng','lighting-mood-night-lantern'],['auberst','material','marble floor','local.stone-paving'],['auberst','material','the floor pattern repeats','reasoning-texture-screen-footprint']]) assert.equal(first(r,s,q),want,q)
for (const terms of Object.values(JSON.parse(readFileSync(new URL('words.json',root))))) assert(Array.isArray(terms))
console.log(all.size+' scoped cards, '+count+' aliases, '+cases.length+' workflow cases, '+everyday.length+' everyday words passed')
