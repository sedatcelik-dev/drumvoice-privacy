'use strict';
const $ = selector => document.querySelector(selector);
const legacy = ['english','turkce','deutsch','espanol','francais','italiano'];
const hash = location.hash.slice(1).toLowerCase();
if (legacy.includes(hash) || translations.some(row => row[0] === hash)) {
  location.replace('privacy.html#' + hash);
}

const language = $('select');
language.replaceChildren(...translations.map(([code,name]) => new Option(name,code)));
const tracks = ['voice','metal','flowing','comic','dance','cinematic'];
const audio = $('audio');
const play = $('#play');
let copy;
function updatePlayer() {
  play.textContent = audio.paused ? '▶' : 'Ⅱ';
  play.setAttribute('aria-label',copy[audio.paused ? 14 : 15]);
}
function listen() {
  $('[role=alert]').textContent = '';
  audio.play().catch(error => {
    if (error.name !== 'AbortError') $('[role=alert]').textContent = copy[28];
  });
}
const buttons = tracks.map((track,index) => {
  const button = document.createElement('button');
  button.setAttribute('aria-pressed',String(index === 0));
  button.onclick = () => {
    for (const other of buttons) other.setAttribute('aria-pressed',String(button === other));
    audio.src = track + '.m4a';
    listen();
  };
  $('#styles').append(button);
  return button;
});
function translate(row) {
  copy = row;
  const code = row[0];
  language.value = document.documentElement.lang = code;
  language.setAttribute('aria-label',row[2]);
  document.title = 'DrumVoice — ' + row[7] + ' ' + row[8];
  $('meta[name=description]').content = row[9];
  $('#phone').src = 'screen-' + code + '.jpg';
  $('#phone').alt = row[27];
  $('.brand').href = './?lang=' + code;
  document.querySelectorAll('[data-t]').forEach(node => node.textContent = row[node.dataset.t]);
  document.querySelectorAll('a[href*=".html"]').forEach(a => a.hash = code);
  buttons.forEach((b,i) => b.textContent = i ? row[30][i-1] : row[13]);
  updatePlayer();
}
const preferences = [new URLSearchParams(location.search).get('lang'), ...(navigator.languages || [navigator.language])];
translate(preferences.map(tag => translations.find(row => row[0] === tag?.toLowerCase().split('-')[0])).find(Boolean) || translations[0]);
language.onchange = () => {
  translate(translations[language.selectedIndex]);
  history.replaceState(null,'','?lang=' + language.value + location.hash);
};

function bars(selector,heights) {
  const container = $(selector);
  return heights.map(height => {
    const bar = document.createElement('i');
    bar.style.height = height + '%';
    container.append(bar);
    return bar;
  });
}
bars('.bars',waveform.slice(10,55));
const progress = bars('.wave',waveform);
audio.ontimeupdate = () => {
  const position = audio.currentTime / audio.duration;
  progress.forEach((bar,i) => bar.classList.toggle('played',i < position * progress.length));
  $('output').textContent = '0:' + String(Math.floor(audio.currentTime)).padStart(2,'0');
};
audio.onplay = audio.onpause = updatePlayer;
play.onclick = () => audio.paused ? listen() : audio.pause();
$('.cta').onclick = () => buttons[0].click();
