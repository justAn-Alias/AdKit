// Simple LocalStorage-based auth and profile handling
(function(){
  var USERS_KEY = 'bc_users'; // array of {username, password, name}
  var SESSION_KEY = 'bc_session'; // {username}

  function load(key){ try{ return JSON.parse(localStorage.getItem(key)||'null'); }catch(e){ return null; } }
  function save(key,v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch(e){} }

  function getUsers(){ return load(USERS_KEY) || []; }
  function setUsers(list){ save(USERS_KEY, list); }
  function getSession(){ return load(SESSION_KEY); }
  function setSession(s){ if (s) save(SESSION_KEY,s); else localStorage.removeItem(SESSION_KEY); }

  function findUser(username){
    var arr = getUsers();
    for (var i=0;i<arr.length;i++){ if(arr[i].username===username) return arr[i]; }
    return null;
  }

  function updateSessionInfo(){
    var el = document.getElementById('session-info');
    var navUser = document.getElementById('nav-user');
    var s = getSession();
    if (el){ el.textContent = s ? ('Logged in as '+s.username) : 'Not logged in'; }
    if (navUser){ navUser.textContent = s ? s.username : 'Login'; navUser.href = s ? '#': './index.html'; }
  }

  // Bind login/register forms if present
  function bindAuthForms(){
    var loginForm = document.getElementById('login-form');
    var registerForm = document.getElementById('register-form');

    if (loginForm){
      loginForm.addEventListener('submit', function(e){
        e.preventDefault();
        var u = loginForm.username.value.trim();
        var p = loginForm.password.value;
        var out = document.getElementById('login-feedback');
        var user = findUser(u);
        if (!user || user.password !== p){ out.textContent = 'Invalid credentials'; return; }
  setSession({ username:u });
        out.textContent = 'Logged in.';
        updateSessionInfo();
  // go to editor after login
  setTimeout(function(){ window.location.href = './pages/editor.html'; }, 400);
      });
    }

    if (registerForm){
      registerForm.addEventListener('submit', function(e){
        e.preventDefault();
        var fullName = registerForm.fullName.value.trim();
        var u = registerForm.username.value.trim();
        var p = registerForm.password.value;
        var out = document.getElementById('register-feedback');
        if (!u || !p){ out.textContent = 'Please fill all fields'; return; }
        if (findUser(u)){ out.textContent = 'Username already exists'; return; }
        var list = getUsers();
        list.push({ username:u, password:p, name: fullName });
        setUsers(list);
        out.textContent = 'Account created. You can now log in.';
      });
    }

    var resetBtn = document.getElementById('reset-storage');
    if (resetBtn){
      resetBtn.addEventListener('click', function(){
        localStorage.clear();
        updateSessionInfo();
        var lOut = document.getElementById('login-feedback'); if(lOut) lOut.textContent='';
        var rOut = document.getElementById('register-feedback'); if(rOut) rOut.textContent='';
      });
    }

    var logoutLink = document.getElementById('logout-link');
    if (logoutLink){
  logoutLink.addEventListener('click', function(e){ e.preventDefault(); setSession(null); updateSessionInfo(); window.location.href='../index.html'; });
    }
  }

  // Simple route guard for editor
  function guardEditor(){
    var path = document.location.pathname.toLowerCase();
    var onEditor = path.endsWith('/pages/editor.html') || path.endsWith('/editor.html');
    if (onEditor && !getSession()){
      // from /pages/editor.html navigate up one
      var target = path.indexOf('/pages/') !== -1 ? '../index.html' : './index.html';
      window.location.replace(target);
    }
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', function(){ bindAuthForms(); updateSessionInfo(); guardEditor(); });
  } else {
    bindAuthForms(); updateSessionInfo(); guardEditor();
  }
})();
