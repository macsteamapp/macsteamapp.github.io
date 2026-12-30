const $ = (s) => document.querySelector(s);
const parado = matchMedia('(prefers-reduced-motion: reduce)');

// Demonstração: as mesmas etapas que o app mostra, aceleradas. Roda uma vez, quando aparece.
const etapas = ['Baixando o Wine e o modelo de app (270 MB)', 'Montando Steam Windows.app', 'Criando o ambiente Windows (cerca de 1 minuto)', 'Instalando a Steam de Windows', 'Abrindo a Steam e atualizando (alguns minutos)'];
if (!parado.matches) {
  const fim = [$('#passo').textContent, $('#detalhe').textContent];
  const mostrar = (i) => {
    const acabou = i === etapas.length;
    $('#passo').textContent = acabou ? fim[0] : etapas[i];
    $('#detalhe').textContent = acabou ? fim[1] : 'Pode continuar usando o Mac.';
    $('#barra').style.width = `${Math.max(3, i / etapas.length * 100)}%`;
    if (!acabou) setTimeout(mostrar, 1700, i + 1);
  };
  $('#passo').textContent = etapas[0]; $('#detalhe').textContent = 'Pode continuar usando o Mac.'; $('#barra').style.width = '3%';
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); mostrar(0); } }, { threshold: 0.8 }).observe($('.janela'));
}

// Abas
const abas = [...document.querySelectorAll('[role=tab]')];
const escolher = (aba) => abas.forEach((a) => {
  const s = a === aba;
  a.setAttribute('aria-selected', s); a.tabIndex = s ? 0 : -1;
  document.getElementById(a.getAttribute('aria-controls')).hidden = !s;
});
abas.forEach((a, i) => {
  a.addEventListener('click', () => escolher(a));
  a.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const outra = abas[(i + 1) % abas.length]; escolher(outra); outra.focus();
  });
});

$('#copiar').addEventListener('click', async (e) => {
  try { await navigator.clipboard.writeText($('#linha').textContent); e.target.textContent = 'Copiado'; }
  catch { getSelection().selectAllChildren($('#linha')); e.target.textContent = 'Aperte ⌘C'; }
  setTimeout(() => { e.target.textContent = 'Copiar'; }, 2500);
});

// Compatibilidade
const respostas = {
  27: ['sim', 'Sim, roda.', 'Testado em um M5 Max com macOS 27, com o Marvel Rivals online.'],
  26: ['sim', 'Sim, a Steam roda.', 'A instalação é testada no macOS 26 a cada mudança. Ainda falta alguém contar como os jogos rodam.'],
  15: ['sim', 'Sim, a Steam roda.', 'A instalação é testada no macOS 15 a cada mudança. Ainda falta alguém contar como os jogos rodam.'],
  14: ['talvez', 'Deve rodar.', 'O app aceita, mas ninguém testou no macOS 14 ainda. Se puder, atualize para o 15.'],
  13: ['nao', 'Não roda.', 'Atualize o Mac para o macOS 14.6 ou mais novo.'],
  intel: ['nao', 'Não roda.', 'Testamos em Macs com Intel, e a Steam não chega a instalar. É preciso um chip Apple.'],
};
$('.seletor').addEventListener('change', () => {
  const chip = $('[name=chip]:checked').value;
  const [tom, titulo, texto] = respostas[chip === 'intel' ? 'intel' : $('[name=macos]:checked').value];
  const r = $('#resposta'); r.dataset.tom = tom; r.querySelector('h3').textContent = titulo; r.querySelector('p').textContent = texto;
});

// No celular não adianta baixar o .dmg: oferece mandar o link para o Mac.
if (matchMedia('(pointer: coarse)').matches && navigator.share) {
  document.querySelectorAll('.botao[data-baixar]').forEach((b) => {
    b.textContent = b.classList.contains('pequeno') ? 'Enviar' : 'Enviar para o meu Mac';
    b.addEventListener('click', (e) => { e.preventDefault(); navigator.share({ title: document.title, url: location.href.split('#')[0] }).catch(() => {}); });
  });
}
