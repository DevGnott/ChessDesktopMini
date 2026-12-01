const WORKER_URL = 'chessmini://app/vendor/stockfish/bin/stockfish-19-lite-single.js';

function stoppedError() {
  return Object.assign(new Error('Engine stopped'), { code: 'STOPPED' });
}

// Parses one UCI "info" line; returns null for lines without a usable full score.
export function parseInfo(line) {
  if (!line.startsWith('info ') || /\b(lowerbound|upperbound)\b/.test(line)) return null;
  const tokens = line.split(/\s+/);
  const at = (name) => tokens.indexOf(name);
  const depth = Number(tokens[at('depth') + 1]);
  const scoreAt = at('score');
  const pvAt = at('pv');
  if (at('depth') < 0 || scoreAt < 0 || pvAt < 0 || !Number.isFinite(depth)) return null;

  const kind = tokens[scoreAt + 1];
  const value = Number(tokens[scoreAt + 2]);
  if ((kind !== 'cp' && kind !== 'mate') || !Number.isFinite(value)) return null;

  const multipv = at('multipv') >= 0 ? Number(tokens[at('multipv') + 1]) : 1;
  return { multipv, depth, score: { [kind]: value }, pv: tokens.slice(pvAt + 1) };
}

export class Engine {
  constructor() {
    this.worker = null;
    this.queue = [];
    this.current = null;
    this.lines = new Map();
    this.waiters = [];
    this.ready = null;
    this.generation = 0; // bumped by stop() so jobs still awaiting init() can be cancelled
  }

  init() {
    if (!this.ready) this.ready = this.start();
    return this.ready;
  }

  async start() {
    this.worker = new Worker(WORKER_URL);
    this.worker.onmessage = (event) => this.onLine(String(event.data));
    this.worker.onerror = (event) => console.error('Engine worker error', event.message);
    await this.command('uci', 'uciok');
    this.send('setoption name Hash value 64');
    await this.command('isready', 'readyok');
  }

  send(text) {
    this.worker.postMessage(text);
  }

  command(text, expected) {
    return new Promise((resolve) => {
      this.waiters.push({ expected, resolve });
      this.send(text);
    });
  }

  onLine(line) {
    const waiter = this.waiters.findIndex((w) => line.startsWith(w.expected));
    if (waiter >= 0) {
      this.waiters.splice(waiter, 1)[0].resolve();
      return;
    }

    if (line.startsWith('bestmove')) {
      this.finish(line.split(/\s+/)[1] || null);
      return;
    }

    const info = parseInfo(line);
    if (!info || !this.current) return;
    const existing = this.lines.get(info.multipv);
    if (!existing || info.depth >= existing.depth) this.lines.set(info.multipv, info);
  }

  finish(bestmove) {
    const job = this.current;
    this.current = null;
    if (job && !job.cancelled) {
      const lines = [...this.lines.values()].sort((a, b) => a.multipv - b.multipv);
      job.resolve({ lines, bestmove });
    }
    this.lines = new Map();
    this.next();
  }

  next() {
    if (this.current || !this.queue.length) return;
    const job = this.queue.shift();
    this.current = job;
    this.send(`setoption name MultiPV value ${job.multiPv}`);
    for (const [name, value] of Object.entries(job.options)) this.send(`setoption name ${name} value ${value}`);
    this.send(`position fen ${job.fen}`);
    this.send(job.movetime ? `go movetime ${job.movetime}` : `go depth ${job.depth}`);
  }

  // options: extra UCI options sent before this search (e.g. strength limits); movetime overrides depth.
  async analyze(fen, { depth = 13, multiPv = 1, movetime = 0, options = {} } = {}) {
    const generation = this.generation;
    await this.init();
    if (generation !== this.generation) throw stoppedError();
    return new Promise((resolve, reject) => {
      this.queue.push({ fen, depth, multiPv, movetime, options, resolve, reject, cancelled: false });
      this.next();
    });
  }

  // Rejects every pending request with code 'STOPPED'.
  stop() {
    this.generation += 1;
    const error = stoppedError();
    for (const job of this.queue.splice(0)) job.reject(error);
    if (this.current && !this.current.cancelled) {
      this.current.cancelled = true;
      this.current.reject(error);
      this.send('stop'); // the "bestmove" that follows frees the slot
    }
  }

  terminate() {
    this.stop();
    this.worker?.terminate();
    this.worker = null;
    this.current = null;
    this.ready = null;
  }
}

let shared = null;

export function getEngine() {
  if (!shared) shared = new Engine();
  return shared;
}
