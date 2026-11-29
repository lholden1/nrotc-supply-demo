// All sample records are fictional. No persistence or network calls.
const DemoDB = (() => {
  const seed = () => ({
    inventory: [
      {sku:'EQ-BAG-01',name:'Gear bag',owned:24,available:18},
      {sku:'EQ-BELT-01',name:'Training belt',owned:40,available:32},
      {sku:'EQ-FLAS-01',name:'Flashlight',owned:15,available:9}
    ],
    people: [{id:'DEMO-001',name:'Sample Personnel'},{id:'DEMO-002',name:'Sample Member'}],
    holdings: [
      {personId:'DEMO-001',sku:'EQ-BAG-01',qty:1},
      {personId:'DEMO-001',sku:'EQ-BELT-01',qty:2},
      {personId:'DEMO-002',sku:'EQ-BAG-01',qty:5},
      {personId:'DEMO-002',sku:'EQ-BELT-01',qty:6},
      {personId:'DEMO-002',sku:'EQ-FLAS-01',qty:6}
    ],
    products: [
      {id:'SHOP-01',name:'Training T-shirt',price:18,stock:20},
      {id:'SHOP-02',name:'Crewneck sweatshirt',price:35,stock:12},
      {id:'SHOP-03',name:'Water bottle',price:15,stock:25}
    ],
    transactions: [], orders: [], requests: []
  });
  let data = seed();
  const snapshot = () => JSON.parse(JSON.stringify(data));
  function issue(personId, sku, qty) {
    const item = data.inventory.find(i => i.sku === sku);
    if (!data.people.some(p=>p.id===personId) || !item || !Number.isInteger(qty) || qty<1 || qty>item.available) throw Error('Invalid issue or insufficient inventory.');
    item.available -= qty;
    const held = data.holdings.find(h=>h.personId===personId && h.sku===sku);
    if(held) held.qty += qty; else data.holdings.push({personId,sku,qty});
    data.transactions.push({personId,sku,qty,action:'ISSUE',date:new Date().toISOString()});
  }
  return {snapshot, issue, reset:()=>{data=seed();}};
})();
