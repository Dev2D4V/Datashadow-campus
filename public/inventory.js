const inventory = document.getElementById('inventory');
const notice = document.getElementById('notice');
async function load() {
  try {
    const res = await fetch('/api/inventory'); const rows = await res.json();
    if (!res.ok) throw Error(rows.error);
    inventory.replaceChildren();
    for (const row of rows) {
      const form = document.createElement('form'); form.className='inventory-row';
      const title = document.createElement('strong'); title.textContent=row.drive+' · '+row.id;
      const time = document.createElement('small'); time.textContent=new Date(row.start).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST'; title.append(time); form.append(title);
      for (const field of ['capacity','booked']) {
        const label=document.createElement('label'); label.textContent=field;
        const input=document.createElement('input'); input.type='number'; input.name=field; input.min=0; input.max=100000; input.required=true; input.value=row[field]; label.append(input); form.append(label);
      }
      const save=document.createElement('button'); save.textContent='Save'; form.append(save);
      form.onsubmit=async event=>{
        event.preventDefault(); save.disabled=true;
        try {
          const data={id:row.id,version:row.version,capacity:Number(form.elements.capacity.value),booked:Number(form.elements.booked.value)};
          const result=await fetch('/api/inventory',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
          const body=await result.json(); if (!result.ok) throw Error(body.error);
          row.version++; notice.textContent='Saved '+row.id+'. Remaining seats: '+(data.capacity-data.booked)+'.';
        } catch(error){notice.textContent=error.message;} finally {save.disabled=false;}
      };
      inventory.append(form);
    }
  } catch(error){notice.textContent=error.message;}
}
document.getElementById('refresh').onclick=load; load();
