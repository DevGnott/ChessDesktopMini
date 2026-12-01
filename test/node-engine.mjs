// Node adapter for the real Engine class (src/analyzer/engine.js): same queue/parse logic,
// but stockfish runs in-process instead of in a browser Worker.
import { createRequire } from 'node:module';
import { Engine } from '../src/analyzer/engine.js';

const require = createRequire(import.meta.url);

export class NodeEngine extends Engine {
  async start() {
    this.sf = require('stockfish')('lite-single', (line) => this.onLine(String(line)));
    await this.command('uci', 'uciok');
    await this.command('isready', 'readyok');
  }

  send(text) {
    this.sf.processCommand(text);
  }

  terminate() {
    this.sf?.terminate();
    this.sf = null;
    this.ready = null;
  }
}
