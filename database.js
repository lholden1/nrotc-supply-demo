// Fictional in-memory relational data. Reloading the page discards every change.
const DemoDB = (() => {
  const day = n => {const d=new Date();d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
  const clone = x => JSON.parse(JSON.stringify(x));
  function seed(){
    const inventory = [
      ['EQ-BAG-01','Gear bag','Equipment','Standard',24],['EQ-BELT-01','Training belt','Equipment','Adjustable',40],['EQ-FLAS-01','Flashlight','Equipment','Standard',15],['EQ-CANTEEN-01','Water canteen','Equipment','1 L',28],['UN-JKT-M','Training jacket','Apparel','M',18],['UN-JKT-L','Training jacket','Apparel','L',16],['UN-GLOVE-M','Work gloves','Apparel','M',12],['EQ-CLIP-01','Clipboard','Office','Standard',8],['EQ-COMP-01','Compass','Equipment','Standard',10],['UN-CAP-01','Training cap','Apparel','Adjustable',24],['EQ-NOTE-01','Notebook','Office','A5',30],['EQ-RULER-01','Ruler','Office','12 in',5]
    ].map(([sku,name,category,size,owned])=>({sku,name,category,size,owned,available:owned}));
    const people = [{id:'DEMO-001',name:'Alex Morgan',group:'Alpha'},{id:'DEMO-002',name:'Jordan Lee',group:'Bravo'},{id:'DEMO-003',name:'Taylor Brooks',group:'Alpha'},{id:'DEMO-004',name:'Casey Rivera',group:'Bravo'},{id:'DEMO-005',name:'Sam Parker',group:'Charlie'}];
    const rows=[['DEMO-001','EQ-BAG-01',1,14],['DEMO-001','EQ-BELT-01',2,14],['DEMO-002','EQ-BAG-01',5,7],['DEMO-002','EQ-BELT-01',6,7],['DEMO-002','EQ-FLAS-01',6,-2],['DEMO-003','UN-JKT-M',3,20],['DEMO-003','EQ-COMP-01',6,3],['DEMO-004','EQ-CANTEEN-01',4,10],['DEMO-004','EQ-CLIP-01',5,-4],['DEMO-005','UN-GLOVE-M',8,21],['DEMO-005','UN-JKT-L',2,20]];
    const holdings=rows.map(([personId,sku,qty,days],i)=>({id:'H-'+(i+1),personId,sku,qty,condition:'Good',due:day(days),issued:day(-21)}));
    holdings.forEach(h=>inventory.find(i=>i.sku===h.sku).available-=h.qty);
    const transactions=holdings.map((h,i)=>({id:'TX-'+String(i+1).padStart(4,'0'),personId:h.personId,sku:h.sku,qty:h.qty,action:'ISSUE',condition:h.condition,due:h.due,date:h.issued,notes:'Sample opening record'}));
    return {inventory,people,holdings,transactions,products:[{id:'SHOP-01',name:'Training T-shirt',price:18,stock:20},{id:'SHOP-02',name:'Crewneck sweatshirt',price:35,stock:12},{id:'SHOP-03',name:'Water bottle',price:15,stock:25}],orders:[],requests:[],nextId:100};
  }
  let data=seed();
  function tx(d,record){d.transactions.unshift({id:'TX-'+String(d.nextId++).padStart(4,'0'),date:new Date().toISOString(),...record});}
  function integer(n,min=1){return Number.isSafeInteger(n)&&n>=min;}
  function apply(d,r){
    const {personId,sku,action,condition='Good',due='',notes=''}=r,qty=Number(r.qty),item=d.inventory.find(i=>i.sku===sku);
    if(!d.people.some(p=>p.id===personId)||!item||!integer(qty)||!['ISSUE','RETURN'].includes(action)||!['New','Good','Fair','Worn'].includes(condition)) throw Error('Select valid personnel, equipment, condition, action and whole quantity.');
    if(action==='ISSUE'){
      if(qty>item.available)throw Error(`${item.name}: only ${item.available} available.`);
      if(due && (!/^\d{4}-\d{2}-\d{2}$/.test(due)||due<day(0)))throw Error('Return date cannot be in the past.');
      item.available-=qty;
      d.holdings.push({id:'H-'+d.nextId++,personId,sku,qty,condition,due,issued:day(0)});
    }else{
      const held=d.holdings.filter(h=>h.personId===personId&&h.sku===sku);
      if(held.reduce((s,h)=>s+h.qty,0)<qty)throw Error(`${item.name}: return exceeds this person's holdings.`);
      let remaining=qty;for(const h of held){const take=Math.min(h.qty,remaining);h.qty-=take;remaining-=take;if(!remaining)break;}
      d.holdings=d.holdings.filter(h=>h.qty>0);item.available+=qty;
    }
    tx(d,{personId,sku,qty,action,condition,due:action==='ISSUE'?due:'',notes:String(notes).trim()});
  }
  function batch(rows){if(!Array.isArray(rows)||!rows.length)throw Error('Add at least one checkout line.');const next=clone(data);rows.forEach((r,i)=>{try{apply(next,r);}catch(e){throw Error(`Line ${i+1}: ${e.message}`);}});data=next;return rows.length;}
  function saveItem(record,existingSku){
    const sku=String(record.sku||'').trim().toUpperCase(), name=String(record.name||'').trim(), category=String(record.category||'').trim(),size=String(record.size||'').trim(),owned=Number(record.owned);
    if(!sku||!name||!category||!integer(owned,0))throw Error('SKU, item, category and a nonnegative whole owned quantity are required.');
    if(existingSku){const i=data.inventory.find(i=>i.sku===existingSku);if(!i||sku!==existingSku)throw Error('Existing SKUs cannot be changed.');const held=i.owned-i.available;if(owned<held)throw Error(`At least ${held} units must remain owned because they are issued.`);const delta=owned-i.owned;Object.assign(i,{name,category,size,owned,available:owned-held});if(delta)tx(data,{personId:'—',sku,qty:Math.abs(delta),action:'ADJUST',condition:'—',due:'',notes:`Stock ${delta>0?'+':''}${delta} units`});}
    else{if(data.inventory.some(i=>i.sku===sku))throw Error('That SKU already exists.');data.inventory.push({sku,name,category,size,owned,available:owned});tx(data,{personId:'—',sku,qty:owned,action:'ADJUST',condition:'—',due:'',notes:'New inventory item'});}
  }
  return {snapshot:()=>clone(data),day,batch,issue:(personId,sku,qty)=>batch([{personId,sku,qty,action:'ISSUE'}]),returnItem:(personId,sku,qty)=>batch([{personId,sku,qty,action:'RETURN'}]),saveItem,reset:()=>{data=seed();}};
})();
