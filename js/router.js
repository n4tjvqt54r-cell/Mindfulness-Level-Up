const routes = {};

export function registerRoute(path, renderFn) {
  routes[path] = renderFn;
}

export function navigate(path) {
  window.location.hash = path;
}

export function getCurrentRoute() {
  return window.location.hash.slice(1) || '/';
}

export function initRouter(container) {
  function handleRoute() {
    const path = getCurrentRoute();
    const app = document.getElementById(container);
    if (!app) return;

    // Try exact match first
    if (routes[path]) {
      app.innerHTML = '';
      routes[path](app);
      updateNav(path);
      return;
    }

    // Try prefix match for area routes
    for (const [route, fn] of Object.entries(routes)) {
      if (route.includes(':')) {
        const prefix = route.split(':')[0];
        if (path.startsWith(prefix)) {
          const param = path.slice(prefix.length);
          app.innerHTML = '';
          fn(app, param);
          updateNav(path);
          return;
        }
      }
    }

    // 404 - go to dashboard
    if (routes['/']) {
      app.innerHTML = '';
      routes['/'](app);
      updateNav('/');
    }
  }

  function updateNav(path) {
    document.querySelectorAll('.nav-link, .bottom-link').forEach(link => {
      const route = link.getAttribute('data-route');
      if (route === path || (path.startsWith('/area/') && route === path)) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}
