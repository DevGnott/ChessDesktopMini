import { Chessboard, COLOR, INPUT_EVENT_TYPE } from 'cm-chessboard/src/Chessboard.js';
import { Markers, MARKER_TYPE } from 'cm-chessboard/src/extensions/markers/Markers.js';
import { Arrows, ARROW_TYPE } from 'cm-chessboard/src/extensions/arrows/Arrows.js';
import { Chess } from 'chess.js';

const ASSETS_URL = 'chessmini://app/vendor/cm-chessboard/assets/';
const ARROW_KINDS = { best: ARROW_TYPE.success, played: ARROW_TYPE.danger, threat: ARROW_TYPE.warning };
const MARK_KINDS = {
  best: MARKER_TYPE.circlePrimary,
  bad: MARKER_TYPE.circleDanger,
  last: MARKER_TYPE.frame,
  hint: MARKER_TYPE.dot
};

// Thin wrapper over cm-chessboard. The board colors live in style.css (.cm-chessboard.default).
export function createBoard(el, { orientation = 'white' } = {}) {
  const chessboard = new Chessboard(el, {
    position: new Chess().fen(),
    orientation: orientation === 'black' ? COLOR.black : COLOR.white,
    assetsUrl: ASSETS_URL,
    style: { pieces: { file: 'pieces/standard.svg' }, animationDuration: 200 },
    extensions: [{ class: Markers, props: { autoMarkers: null } }, { class: Arrows }]
  });
  let moveFen = null;

  function clearMarks() {
    chessboard.removeMarkers();
    chessboard.removeArrows();
  }

  function enableMoveInput(fen, onMove) {
    moveFen = fen;
    const turn = new Chess(fen).turn() === 'w' ? COLOR.white : COLOR.black;
    chessboard.disableMoveInput();
    chessboard.enableMoveInput((event) => {
      if (event.type === INPUT_EVENT_TYPE.moveInputStarted) {
        return new Chess(moveFen).moves({ square: event.squareFrom }).length > 0;
      }
      if (event.type !== INPUT_EVENT_TYPE.validateMoveInput) return undefined;

      // Promotion: auto-queen (ponytail: no underpromotion dialog, add PromotionDialog if needed).
      const game = new Chess(moveFen);
      let move;
      try {
        move = game.move({ from: event.squareFrom, to: event.squareTo, promotion: 'q' });
      } catch {
        return false;
      }
      const uci = move.from + move.to + (move.promotion || '');
      const startFen = moveFen;
      // The board validates synchronously, so accept now and revert if the caller rejects it.
      Promise.resolve(onMove(uci)).then((ok) => {
        if (!ok) chessboard.setPosition(startFen, true);
      });
      return true;
    }, turn);
  }

  return {
    setPosition: (fen, animate = false) => chessboard.setPosition(fen, animate),
    setOrientation: (color, animate = false) =>
      chessboard.setOrientation(color === 'black' ? COLOR.black : COLOR.white, animate),
    showArrows(arrows) {
      chessboard.removeArrows();
      for (const { from, to, kind } of arrows) {
        chessboard.addArrow(ARROW_KINDS[kind] || ARROW_TYPE.default, from, to);
      }
    },
    markSquare: (sq, kind = 'last') => chessboard.addMarker(MARK_KINDS[kind] || MARKER_TYPE.frame, sq),
    clearMarks,
    enableMoveInput,
    disableMoveInput: () => chessboard.disableMoveInput(),
    destroy: () => chessboard.destroy()
  };
}
