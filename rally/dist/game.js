const $ = id => document.getElementById(id);
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const winningLine = board => lines.find(([a,b,c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
let board, turn, finished, timer, audio;
let mode = 'friend', round = 1, sound = false;
const scores = {friend:[0,0,0],cpu:[0,0,0]};
const cells = Array.from({length:9}, (_,i) => {
  const cell = document.createElement('button');
  cell.className = 'cell';
  cell.onclick = () => { if (mode !== 'cpu' || turn === 'X') play(i); };
  $('board').append(cell);
  return cell;
});
function tone(freq) {
  if (!sound || !audio) return;
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(.05,audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12);
  osc.connect(gain).connect(audio.destination);
  osc.start(); osc.stop(audio.currentTime+.13);
}
function evaluate(position, player) {
  if (winningLine(position)) return player === 'X' ? 10 + position.filter(v => !v).length : -10 - position.filter(v => !v).length;
  const values = [];
  position.forEach((v,i) => {
    if (v) return;
    position[i] = player;
    values.push(evaluate(position,player === 'X' ? 'O' : 'X'));
    position[i] = '';
  });
  if (!values.length) return 0;
  return player === 'O' ? Math.max(...values) : Math.min(...values);
}
function cpuMove() {
  let best = -Infinity, index;
  for (const i of [4,0,2,6,8,1,3,5,7]) {
    if (board[i]) continue;
    board[i] = 'O';
    const value = evaluate(board,'X');
    board[i] = '';
    if (value > best) { best = value; index = i; }
  }
  play(index);
}
function render() {
  const win = winningLine(board);
  const cpuTurn = mode === 'cpu' && turn === 'O';
  const player = cpuTurn ? 'CPU' : 'Player ' + turn;
  $('status').textContent = win ? player + ' wins!' : finished ? 'Round drawn' : cpuTurn ? 'CPU is thinking…' : player + '’s turn';
  $('status').parentElement.classList.toggle('orange',turn === 'O');
  cells.forEach((cell,i) => {
    cell.replaceChildren();
    if (board[i]) {
      const mark = document.createElement('span');
      mark.className = 'mark ' + board[i];
      cell.append(mark);
    }
    cell.setAttribute('aria-label','Row '+(Math.floor(i/3)+1)+', column '+(i%3+1)+', '+(board[i] || 'empty'));
    cell.disabled = Boolean(board[i] || finished || cpuTurn);
    cell.classList.toggle('win',Boolean(win?.includes(i)));
  });
  $('round').textContent = 'ROUND ' + String(round).padStart(2,'0');
  ['sx','sd','so'].forEach((id,i) => $(id).textContent = scores[mode][i]);
  $('oName').textContent = mode === 'cpu' ? 'CPU (O)' : 'Player O';
  $('restart').textContent = finished ? '→  Next round' : '↻  Restart round';
  for (const id of ['friend','cpu']) $(id).setAttribute('aria-pressed',id === mode);
}
function play(i) {
  if (finished || board[i]) return;
  board[i] = turn;
  const win = winningLine(board);
  finished = Boolean(win || board.every(Boolean));
  tone(win ? 660 : turn === 'X' ? 440 : 330);
  if (finished) scores[mode][win ? (turn === 'X' ? 0 : 2) : 1]++;
  else turn = turn === 'X' ? 'O' : 'X';
  render();
  if (!finished && mode === 'cpu' && turn === 'O') timer = setTimeout(cpuMove,370);
}
function start() {
  clearTimeout(timer);
  board = Array(9).fill(''); turn = 'X'; finished = false;
  round = scores[mode].reduce((a,b) => a+b,1);
  render();
}
for (const id of ['friend','cpu']) $(id).onclick = () => { if (mode !== id) { mode = id; start(); } };
$('restart').onclick = start;
$('sound').onclick = () => {
  sound = !sound;
  if (sound) { audio ||= new AudioContext(); audio.resume(); tone(440); }
  $('sound').textContent = '♪  Sound ' + (sound ? 'on' : 'off');
  $('sound').setAttribute('aria-pressed',sound);
};
start();
