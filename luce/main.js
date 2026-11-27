const rooms = document.querySelectorAll('.room:not(.hero)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduced) {
  rooms.forEach((room) => room.classList.add('open'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle('open', entry.isIntersecting));
  }, { threshold: 0.55 });
  rooms.forEach((room) => observer.observe(room));
}
