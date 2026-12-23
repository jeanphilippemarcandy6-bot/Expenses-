// Les montants sont convertis en centimes entiers pour éviter les erreurs binaires des décimaux.
export const toCents=value=>{const n=Number(value);if(!Number.isFinite(n))throw new Error('Montant invalide');return Math.round((n+Number.EPSILON)*100);};
export const fromCents=cents=>cents/100;
export const formatHTG=cents=>new Intl.NumberFormat('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2}).format(fromCents(cents))+' HTG';
export const todayISO=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export const monthISO=()=>todayISO().slice(0,7);
