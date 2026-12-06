const byId = id => document.getElementById(id);
let action = 'login';
function setMode(register) {
  action = register ? 'register' : 'login';
  byId('title').textContent = register ? 'Create an account.' : 'Welcome back.';
  byId('intro').textContent = register ? 'Use an email and password to enter the workspace.' : 'Sign in to your campus workspace.';
  byId('help').textContent = register ? 'Use 10 to 128 characters.' : '';
  byId('password').autocomplete = register ? 'new-password' : 'current-password';
  byId('signin').setAttribute('aria-pressed',String(!register));
  byId('signup').setAttribute('aria-pressed',String(register));
  byId('submit').textContent = register ? 'Create account →' : 'Sign in →';
  byId('feedback').textContent = '';
}
byId('signin').onclick = () => setMode(false);
byId('signup').onclick = () => setMode(true);
byId('auth').onsubmit = async event => {
  event.preventDefault(); byId('submit').disabled = true;
  try {
    const response = await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:byId('email').value,password:byId('password').value})});
    const result = await response.json();
    if (!response.ok) throw Error(result.message || result.error);
    location.replace('/workspace');
  } catch (error) { byId('feedback').textContent = error.message || 'Connect and try again.'; }
  finally { byId('submit').disabled = false; }
};
