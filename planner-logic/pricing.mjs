export const CURRENCIES=['EUR','GEL','USD','GBP'];
export const quantityFor=(id,grams)=>id==='eggs'?grams/50:grams;
export const unitFor=id=>id==='eggs'?'eggs':id==='milk'?'ml':'g';
export function ingredientCost(id,grams,prices={}){const entry=prices[id];return entry===undefined?null:quantityFor(id,grams)/entry.quantity*entry.price;}
export function mealCost(meal,prices={}){let total=0;const missing=[];for(const [id,grams]of Object.entries(meal.items)){const cost=ingredientCost(id,grams,prices);if(cost===null)missing.push(id);else total+=cost;}return {total,missing};}
export function shoppingCost(items,checked=[],prices={}){return items.reduce((a,{id})=>{const p=prices[id];if(p){a.total+=p.price;a.priced++;if(checked.includes(id))a.bought+=p.price;}return a;},{total:0,bought:0,priced:0});}
export const money=(value,currency='EUR')=>new Intl.NumberFormat('en-GB',{style:'currency',currency,minimumFractionDigits:2,maximumFractionDigits:2}).format(value);

export const purchasedQuantity=(id,grams,shop={})=>shop.prices?.[id]?.quantity??shop.quantities?.[id]??quantityFor(id,grams);
export function setPurchaseQuantity(shop,id,quantity){
 if(!Number.isFinite(quantity)||quantity<=0||quantity>10000000)throw Error('Enter a valid buying quantity.');
 (shop.quantities??={})[id]=quantity;
 if(shop.prices?.[id])shop.prices[id].quantity=quantity;
}
