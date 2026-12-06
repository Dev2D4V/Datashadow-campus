const drives = window.DataShadowPolicies.DRIVES;
document.getElementById('total-drives').textContent = drives.length;
function switchView(id) {
  for (const name of ['matches','directory','receipt']) document.getElementById(name).hidden = id !== name;
  for (const button of document.querySelectorAll('[data-view]')) button.setAttribute('aria-pressed',String(button.dataset.view===id));
}
for (const button of document.querySelectorAll('[data-view]')) button.onclick = () => switchView(button.dataset.view);
document.getElementById('show-receipt').onclick = () => {
  switchView('receipt'); document.querySelector('[data-view="receipt"]').focus();
};
for (const drive of drives) {
  const card = document.createElement('article');
  card.id = 'catalog-' + drive.id;
  const name = document.createElement('h3'); name.textContent = drive.name;
  const facts = document.createElement('dl');
  for (const [label,value] of [['Minimum CGPA',drive.minCgpa.toFixed(2)],['Maximum backlogs',drive.maxBacklogs],['Branches',drive.branches.join(', ')],['Graduation years',drive.gradYears.join(', ')]]) {
    const term = document.createElement('dt'); term.textContent = label;
    const detail = document.createElement('dd'); detail.textContent = value; facts.append(term,detail);
  }
  const select = document.createElement('button'); select.className='secondary'; select.textContent='Check my match →';
  select.onclick = () => {
    switchView('matches');
    const radio = document.querySelector('input[value="'+drive.id+'"]');
    radio.click(); radio.focus();
  };
  const openings = document.createElement('div');
  openings.className = 'opening-details';
  for (const opening of drive.openings) {
    const item = document.createElement('section');
    const title = document.createElement('h4');
    title.textContent = opening.role + ' · ' + opening.specialty;
    const work = document.createElement('p');
    work.textContent = opening.work;
    const skills = document.createElement('small');
    skills.textContent = opening.skills.join(' · ');
    item.append(title, work, skills);
    openings.append(item);
  }
  card.append(name,openings,facts,select); document.getElementById('catalog').append(card);
}
const logout = document.getElementById('logout');
if (logout) logout.onclick = async () => {
  try {
    const response = await fetch('/api/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
    if (!response.ok) throw Error();
    location.replace('/');
  } catch { document.getElementById('offline-ready').textContent='Reconnect to sign out of your account.'; }
};
