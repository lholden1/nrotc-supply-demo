// Foundation only: one working mutation, and three sample data views.
const byId = id=>document.getElementById(id);
const role = byId('role');
const modes = {
 manager:{title:'Supply management',description:'Review sample equipment inventory and test an issue transaction.',nav:['Inventory preview','Checkout — next phase','Transactions — next phase'],table:'Inventory preview',headers:['SKU','Equipment','Owned','Available']},
 personnel:{title:'My records',description:'View the equipment assigned to fictional personnel DEMO-001.',nav:['My holdings','Requests — next phase'],table:'My holdings',headers:['SKU','Equipment','Quantity']},
 store:{title:'Ship store management',description:'Preview the fictional product catalog.',nav:['Catalog preview','Orders — next phase'],table:'Store catalog',headers:['ID','Product','Price','Stock']}
};
function render(message=''){
 const mode=role.value, cfg=modes[mode], db=DemoDB.snapshot();
 byId('title').textContent=cfg.title;byId('description').textContent=cfg.description;byId('table-title').textContent=cfg.table;
 byId('nav').replaceChildren(...cfg.nav.map(t=>{let e=document.createElement('div');e.textContent=t;return e;}));
 const holdings=db.holdings.filter(h=>h.personId==='DEMO-001');
 let stats=mode==='manager'?[['Equipment types',db.inventory.length],['Available units',db.inventory.reduce((n,i)=>n+i.available,0)],['New transactions',db.transactions.length]]:mode==='personnel'?[['Equipment types',holdings.length],['Assigned units',holdings.reduce((n,h)=>n+h.qty,0)]]:[['Products',db.products.length],['Units in stock',db.products.reduce((n,i)=>n+i.stock,0)]];
 byId('stats').replaceChildren(...stats.map(([label,n])=>{let card=document.createElement('div');card.className='stat';let strong=document.createElement('strong');strong.textContent=n;let span=document.createElement('span');span.textContent=label;card.append(strong,span);return card;}));
 let data=mode==='manager'?db.inventory.map(i=>[i.sku,i.name,i.owned,i.available]):mode==='personnel'?holdings.map(h=>[h.sku,db.inventory.find(i=>i.sku===h.sku).name,h.qty]):db.products.map(p=>[p.id,p.name,`$${p.price.toFixed(2)}`,p.stock]);
 function row(values,tag){let tr=document.createElement('tr');for(let value of values){let cell=document.createElement(tag);cell.textContent=value;tr.append(cell);}return tr;}
 byId('head').replaceChildren(row(cfg.headers,'th'));byId('rows').replaceChildren(...data.map(v=>row(v,'td')));
 byId('test').hidden=mode!=='manager';byId('test').disabled=db.inventory[0].available===0;byId('feedback').textContent=message;
}
role.addEventListener('change',()=>render());
byId('test').addEventListener('click',()=>{try{DemoDB.issue('DEMO-001','EQ-BAG-01',1);render('Issued 1 gear bag to DEMO-001. Switch to Personnel to see the updated holdings.');}catch(e){render(e.message);}});
byId('reset').addEventListener('click',()=>{DemoDB.reset();render('Demo data restored.');});
render();
