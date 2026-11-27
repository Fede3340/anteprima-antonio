const vertex = `
attribute vec2 p;
varying vec2 v;
void main() { v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const fragment = `
precision highp float;
uniform sampler2D tex;
uniform vec2 res;
uniform vec2 size;
varying vec2 v;

vec2 cover(vec2 uv) {
  float r = (res.x / res.y) / (size.x / size.y);
  return r > 1.0 ? vec2(uv.x, (uv.y - 0.5) / r + 0.5) : vec2((uv.x - 0.5) * r + 0.5, uv.y);
}
float lum(vec2 uv) { return dot(texture2D(tex, uv).rgb, vec3(0.299, 0.587, 0.114)); }
float height(vec2 uv, vec2 px) {
  float h = 0.0;
  for (int x = -1; x <= 1; x++)
    for (int y = -1; y <= 1; y++) h += lum(uv + vec2(float(x), float(y)) * px * 2.0);
  return h / 9.0;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 uv = cover(vec2(v.x, 1.0 - v.y));
  vec2 px = 1.0 / size;
  float dx = height(uv + vec2(px.x * 2.0, 0.0), px) - height(uv - vec2(px.x * 2.0, 0.0), px);
  float dy = height(uv + vec2(0.0, px.y * 2.0), px) - height(uv - vec2(0.0, px.y * 2.0), px);
  vec3 n = normalize(vec3(-dx * 6.0, dy * 6.0, 1.0));
  float light = clamp(dot(n, normalize(vec3(-0.55, 0.65, 0.75))), 0.0, 1.0);
  vec3 plaster = vec3(0.957, 0.952, 0.937) * (0.74 + 0.30 * light) + (hash(v * res) - 0.5) * 0.012;
  gl_FragColor = vec4(plaster, 1.0);
}`;

function createRenderer() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  return (img, target) => {
    const w = target.width, h = target.height;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.uniform2f(gl.getUniformLocation(program, 'res'), w, h);
    gl.uniform2f(gl.getUniformLocation(program, 'size'), img.naturalWidth, img.naturalHeight);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    target.getContext('2d').drawImage(canvas, 0, 0);
  };
}

const render = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : createRenderer();
const loaded = (img) => (img.complete ? Promise.resolve() : new Promise((r) => img.addEventListener('load', r, { once: true })));

async function makeCast(figure) {
  const img = figure.querySelector('img');
  await loaded(img);
  const veil = document.createElement('div');
  veil.className = 'veil';
  const target = document.createElement('canvas');
  const scale = Math.min(devicePixelRatio, 2);
  target.width = Math.min(1600, Math.round(figure.clientWidth * scale));
  target.height = Math.round(target.width * figure.clientHeight / figure.clientWidth);
  veil.append(target);
  render(img, target);
  figure.append(veil);
}

if (render) {
  const figures = [...document.querySelectorAll('.cast')];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.intersectionRatio >= 0.5) entry.target.classList.add('is-shown');
      else if (!entry.isIntersecting) entry.target.classList.remove('is-shown');
    });
  }, { threshold: [0, 0.5] });

  figures.reduce((chain, figure) => chain.then(() => makeCast(figure)), Promise.resolve()).then(() => {
    figures.forEach((figure) => {
      if (figure.hasAttribute('data-auto')) setTimeout(() => figure.classList.add('is-shown'), 900);
      else observer.observe(figure);
    });
  });
}
