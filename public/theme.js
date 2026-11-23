/* Runs before first paint so a dark theme never flashes white. A separate file so the CSP needs no inline script. */
try {
  var t = localStorage.getItem('cgpa-analyzer:theme');
  if (t === 'dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('dark');
} catch (e) {}
