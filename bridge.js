/* Apps Script compatibility bridge. No requests leave this browser. */
(function(){
const values={};window.demoStorage={getItem:k=>Object.hasOwn(values,k)?values[k]:null,setItem:(k,v)=>{values[k]=String(v);},removeItem:k=>{delete values[k];}};
const host=window.parent!==window&&window.parent.DemoDB?window.parent:window;
window.DemoDB=host.DemoDB;
function chain(success,failure){return new Proxy({}, {get(_,key){if(key==='withSuccessHandler')return fn=>chain(fn,failure);if(key==='withFailureHandler')return fn=>chain(success,fn);if(key==='withUserObject')return ()=>chain(success,failure);return (...args)=>{setTimeout(()=>{let result;try{result=host.DemoDB.call(key,args);}catch(e){if(failure)failure({message:e.message});else console.error(e);return;}if(success)success(result);},0);};}});}
window.google={script:{get run(){return chain(null,null);}}};
})();
