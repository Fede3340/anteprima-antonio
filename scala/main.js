const projects = [
  { name: 'Chiesa di San Tommaso', img: 'san-tommaso-1', year: 2013, area: 7500, place: 'Roma', program: 'Chiesa cattolica' },
  { name: 'Lamborghini Monument', img: 'lamborghini', year: 2016, area: 200, place: "Sant'Agata Bolognese", program: 'Monumento', result: 'Finalista' },
  { name: 'Rèn', img: 'ren', year: 2017, area: 1600, place: 'Prato', program: 'Infrastruttura per la Chinatown di Prato' },
  { name: 'En To Pan', img: 'en-to-pan', year: 2017, area: 58, place: 'Tanaf, Senegal', program: 'Luogo sacro per tutte le religioni', result: 'Finalista' },
  { name: 'Joia Méridia', img: 'joia-meridia', year: 2018, area: 12500, place: 'Nizza, Francia', program: 'Torre residenziale, con Sou Fujimoto Architects', result: 'Primo premio' },
  { name: 'Open Grid', img: 'open-grid', year: 2019, area: 7800, place: 'San Gallo, Svizzera', program: 'HSG Learning Center, con Sou Fujimoto Architects', result: 'Primo premio, costruito' },
  { name: 'Amor Roma', img: 'amor-roma', year: 2020, area: 380, place: 'Roma', program: 'Terrazza di un albergo', result: 'Costruito' },
  { name: 'Horizon', img: 'horizon', year: 2020, area: 120, place: 'Algarve, Portogallo', program: 'Belvedere sul paesaggio' },
  { name: 'Flora Fauna', img: 'flora-fauna', year: 2020, area: 50, place: 'Parigi', program: 'Installazione educativa', result: 'Menzione' },
  { name: 'VUDC', img: 'vudc-1', year: 2020, area: 150, place: 'Roma', program: 'Casa' },
  { name: 'VCL', img: 'vcl-1', year: 2021, area: 100, place: 'Roma', program: 'Casa' },
];

const strip = document.getElementById('strip');
const track = document.getElementById('track');
const index = document.getElementById('index');
const sheet = document.getElementById('sheet');
const largest = Math.sqrt(Math.max(...projects.map((p) => p.area)));
const format = (n) => n.toLocaleString('it-IT').replace('.', ' ');

projects.forEach((p) => {
  const plot = document.createElement('button');
  plot.className = 'plot';
  plot.type = 'button';
  plot.style.setProperty('--side', Math.sqrt(p.area) / largest);
  plot.innerHTML = `<span class="pic"><img src="../img/${p.img}.jpg" alt=""></span><span class="label">${p.name}<small>${format(p.area)} m², ${p.year}</small></span>`;
  plot.addEventListener('click', () => open(p, plot.firstChild));
  track.append(plot);

  const item = document.createElement('li');
  item.innerHTML = `<button type="button"><span>${p.name}</span><span>${p.place}</span><span>${p.year}</span></button>`;
  item.firstChild.addEventListener('click', () => open(p, plot.firstChild));
  index.append(item);
});

let travel = 0;
function layout() {
  const unit = innerHeight * (innerWidth < 768 ? 0.5 : 0.62);
  document.documentElement.style.setProperty('--unit', `${unit}px`);
  document.getElementById('legend').style.width = `${unit * Math.sqrt(100) / largest}px`;
  travel = Math.max(0, track.scrollWidth - innerWidth);
  strip.style.height = `${travel + innerHeight}px`;
  move();
}

function move() {
  const progress = Math.min(1, Math.max(0, (scrollY - strip.offsetTop) / (travel || 1)));
  track.style.transform = `translate3d(${-progress * travel}px, 0, 0)`;
}

addEventListener('resize', layout);
addEventListener('scroll', () => requestAnimationFrame(move), { passive: true });
document.fonts.ready.then(layout);
layout();

let source = null;
const sheetImg = document.createElement('img');
sheetImg.className = 'sheet-img';
sheet.prepend(sheetImg);
const ease = 'cubic-bezier(.65,0,.2,1)';

function clipFrom(rect) {
  const box = sheetImg.getBoundingClientRect();
  return `inset(${rect.top - box.top}px ${box.right - rect.right}px ${box.bottom - rect.bottom}px ${rect.left - box.left}px)`;
}

function open(p, pic) {
  source = pic;
  sheetImg.src = `../img/${p.img}.jpg`;
  sheetImg.alt = p.name;
  document.getElementById('sheet-title').textContent = p.name;
  const rows = [['Luogo', p.place], ['Anno', p.year], ['Programma', p.program], ['Superficie', `${format(p.area)} m²`], ['Esito', p.result]];
  document.getElementById('sheet-data').innerHTML = rows.filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  sheet.hidden = false;
  document.body.classList.add('is-open');
  sheetImg.animate([{ clipPath: clipFrom(pic.getBoundingClientRect()) }, { clipPath: 'inset(0px)' }], { duration: 900, easing: ease });
  sheet.querySelector('.sheet-body').animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 450, fill: 'backwards', easing: 'ease-out' });
}

function close() {
  const anim = sheetImg.animate([{ clipPath: 'inset(0px)' }, { clipPath: clipFrom(source.getBoundingClientRect()) }], { duration: 700, easing: ease });
  anim.onfinish = () => {
    sheet.hidden = true;
    document.body.classList.remove('is-open');
  };
}
document.getElementById('close').addEventListener('click', close);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) close(); });
