/**
 * Ultimate Tic-Tac-Toe – Android (Expo)
 * ======================================
 * Package: com.athanasso.ultimatetictactoe
 *
 * Rules implemented
 * -----------------
 * 1. 3x3 grid of 3x3 boards (81 squares total).
 * 2. Turn-dictation: the small-square index you play in determines
 *    which large board your opponent must play in next.
 * 3. Wildcard / free move: if the target board is already won or full,
 *    the player may play in ANY available square on ANY unconquered board.
 * 4. Win a small board with standard 3-in-a-row.
 * 5. Win the game by winning 3 large boards in a row.
 */

import React, { useReducer, useCallback, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from "react-native";

// Ad initialization & UMP consent (safe for Expo Go & Web)
const adsHelper = require('./ads');
const mobileAdsInit = adsHelper.default;
const AdsConsentModule = adsHelper.AdsConsent;


// ─── Constants ───────────────────────────────────────────────────────────────

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const BOARD_AREA = Math.min(SCREEN_WIDTH - 16, SCREEN_HEIGHT * 0.56);
const CELL_SIZE  = Math.floor(BOARD_AREA / 9);
const LARGE_BOARD_SIZE = CELL_SIZE * 3;

const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

// ─── Game Logic (unchanged) ───────────────────────────────────────────────────

function checkWinner(cells) {
  for (const [a, b, c] of WIN_LINES) {
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) return cells[a];
  }
  return null;
}

function isFull(cells) { return cells.every(Boolean); }

function isBoardAvailable(idx, wonBoards, board) {
  return !wonBoards[idx] && !isFull(board[idx]);
}

function computeGameOutcome(wonBoards) {
  const w = checkWinner(wonBoards);
  if (w) return w;
  if (wonBoards.every(Boolean)) return "draw";
  return null;
}

function createInitialState() {
  const isDemoWin =
    typeof window !== "undefined" &&
    Boolean(window.location?.search?.includes("win"));
  const isDemo =
    typeof window !== "undefined" &&
    Boolean(window.location?.search?.includes("demo"));

  if (isDemoWin) {
    const b = Array.from({ length: 9 }, () => Array(9).fill(null));
    b[0] = ["X", "X", "X", "O", "O", null, null, null, null];
    b[1] = ["X", "O", null, "X", "O", null, "X", null, null];
    b[2] = ["X", "O", "O", null, "X", null, null, null, "X"];
    b[3] = ["O", "O", "O", "X", "X", null, null, null, null];
    b[4] = ["O", "X", "O", "X", "O", null, "O", null, null];
    b[8] = ["X", "O", null, null, "X", null, null, null, null];

    return {
      board: b,
      currentPlayer: "X",
      activeBoard: null,
      wonBoards: ["X", "X", "X", "O", "O", null, null, null, null],
      winner: "X",
    };
  }

  if (isDemo) {
    const b = Array.from({ length: 9 }, () => Array(9).fill(null));
    // board 0: Won by X
    b[0] = ["X", "O", "X", null, "X", "O", null, null, "X"];
    // board 4: Won by O
    b[4] = ["O", "X", "O", "X", "O", null, "O", null, null];
    // board 2: active battle
    b[2] = ["X", null, "O", null, "X", null, null, null, "O"];
    // board 8: active highlighted board
    b[8] = ["O", "X", null, null, "X", null, null, null, null];
    // board 6: mixed moves
    b[6] = [null, "O", null, "X", null, null, null, null, null];

    return {
      board: b,
      currentPlayer: "X",
      activeBoard: 8,
      wonBoards: ["X", null, null, null, "O", null, null, null, null],
      winner: null,
    };
  }

  return {
    board: Array.from({ length: 9 }, () => Array(9).fill(null)),
    currentPlayer: "X",
    activeBoard: null,
    wonBoards: Array(9).fill(null),
    winner: null,
  };
}

function gameReducer(state, action) {
  switch (action.type) {
    case "MOVE": {
      const { boardIdx, cellIdx } = action.payload;
      if (state.winner) return state;
      if (state.activeBoard !== null && state.activeBoard !== boardIdx) return state;
      if (!isBoardAvailable(boardIdx, state.wonBoards, state.board)) return state;
      if (state.board[boardIdx][cellIdx]) return state;

      const newBoard = state.board.map((b, i) =>
        i === boardIdx ? b.map((cell, j) => (j === cellIdx ? state.currentPlayer : cell)) : b
      );
      const newWonBoards = [...state.wonBoards];
      const smallWinner = checkWinner(newBoard[boardIdx]);
      if (smallWinner) newWonBoards[boardIdx] = smallWinner;
      else if (isFull(newBoard[boardIdx])) newWonBoards[boardIdx] = "draw";

      const gameOutcome = computeGameOutcome(newWonBoards);
      const nextActive = gameOutcome
        ? null
        : isBoardAvailable(cellIdx, newWonBoards, newBoard) ? cellIdx : null;
      const nextPlayer = state.currentPlayer === "X" ? "O" : "X";

      return { board: newBoard, currentPlayer: nextPlayer, activeBoard: nextActive, wonBoards: newWonBoards, winner: gameOutcome };
    }
    case "RESET": return createInitialState();
    default: return state;
  }
}

// ─── Design Tokens ───────────────────────────────────────────────────────────

// Player colours
const X_COLOR  = "#FF6B6B";   // coral red
const O_COLOR  = "#4ECDC4";   // teal

// Background gradient simulation via solid colours
const BG_TOP   = "#1a1a2e";
const BG_MID   = "#16213e";

const COLORS = {
  bg:           BG_MID,
  card:         "rgba(255,255,255,0.06)",
  cardBorder:   "rgba(255,255,255,0.10)",

  // thick border separating the 9 large boards
  metaBorder:   "#ffffff22",

  // thin border between small cells
  cellBorder:   "rgba(255,255,255,0.08)",

  // active-board glow
  activeGlow:   "rgba(255,213,80,0.18)",   // warm yellow tint
  activeBorder: "#FFD340",                 // golden border

  // won-board tint per player
  wonBgX:       "rgba(255,107,107,0.22)",
  wonBgO:       "rgba(78,205,196,0.22)",
  wonBgDraw:    "rgba(255,255,255,0.06)",

  text:         "#F0F0F0",
  textDim:      "#888",

  x:            X_COLOR,
  o:            O_COLOR,

  btnX:         X_COLOR,
  btnO:         O_COLOR,
  btnNeutral:   "#7C5CBF",
};

// ─── SmallCell ────────────────────────────────────────────────────────────────

const SmallCell = React.memo(({ value, onPress, disabled }) => (
  <TouchableOpacity
    style={styles.smallCell}
    onPress={onPress}
    disabled={disabled || !!value}
    activeOpacity={0.55}
    accessibilityRole="button"
    accessibilityLabel={value ? `Marked ${value}` : "Empty cell"}
  >
    {value === "X" && (
      <Text style={[styles.cellText, styles.cellX]}>✕</Text>
    )}
    {value === "O" && (
      <Text style={[styles.cellText, styles.cellO]}>○</Text>
    )}
  </TouchableOpacity>
));

// ─── LargeBoard ──────────────────────────────────────────────────────────────

const LargeBoard = React.memo(({ boardIdx, cells, wonStatus, isActive, isGameOver, onCellPress }) => {
  const boardWon = !!wonStatus;
  const disabled = isGameOver || boardWon || !isActive;

  const wonBg =
    wonStatus === "X" ? COLORS.wonBgX
    : wonStatus === "O" ? COLORS.wonBgO
    : wonStatus === "draw" ? COLORS.wonBgDraw
    : undefined;

  return (
    <View style={[
      styles.largeBoard,
      isActive && !boardWon && !isGameOver && styles.largeBoardActive,
      boardWon && { backgroundColor: wonBg },
    ]}>
      {/* 3x3 cells */}
      <View style={styles.smallGrid}>
        {[0, 1, 2].map((r) => (
          <View key={r} style={styles.gridRow}>
            {[0, 1, 2].map((c) => {
              const cellIdx = r * 3 + c;
              return (
                <SmallCell
                  key={cellIdx}
                  value={cells[cellIdx]}
                  disabled={disabled}
                  onPress={() => onCellPress(boardIdx, cellIdx)}
                />
              );
            })}
          </View>
        ))}
      </View>

      {/* Won overlay */}
      {boardWon && (
        <View style={styles.boardOverlay} pointerEvents="none">
          {wonStatus === "draw" ? (
            <Text style={styles.overlayDraw}>~</Text>
          ) : (
            <Text style={[styles.overlayWinner, wonStatus === "X" ? styles.overlayX : styles.overlayO]}>
              {wonStatus === "X" ? "✕" : "○"}
            </Text>
          )}
        </View>
      )}
    </View>
  );
});

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const { board, currentPlayer, activeBoard, wonBoards, winner } = state;

  useEffect(() => {
    if (!mobileAdsInit) return;
    const initAds = async () => {
      try {
        await AdsConsentModule?.gatherConsent?.();
        await Promise.race([
          mobileAdsInit().initialize(),
          new Promise((resolve) => setTimeout(resolve, 4000)),
        ]);
      } catch (err) {
        console.warn('[AdMob UMP] Init failed:', err?.message);
      }
    };
    initAds();
  }, []);

  const handleCellPress = useCallback((boardIdx, cellIdx) => {
    dispatch({ type: "MOVE", payload: { boardIdx, cellIdx } });
  }, []);

  const handleReset = useCallback(() => dispatch({ type: "RESET" }), []);

  const isFreeMoveMode = activeBoard === null && !winner;

  // ── Status ─────────────────────────────────────────────────────────────────
  let topLine, bottomLine, statusColor;
  if (winner === "draw") {
    topLine = "It's a Draw!"; bottomLine = "No winner this time"; statusColor = COLORS.textDim;
  } else if (winner) {
    topLine = `Player ${winner} Wins!`; bottomLine = "🎉 Congratulations!";
    statusColor = winner === "X" ? COLORS.x : COLORS.o;
  } else if (isFreeMoveMode) {
    topLine = `Player ${currentPlayer}`;  bottomLine = "Free move — play anywhere!";
    statusColor = currentPlayer === "X" ? COLORS.x : COLORS.o;
  } else {
    topLine = `Player ${currentPlayer}'s Turn`;
    bottomLine = `Board #${activeBoard + 1} is active`;
    statusColor = currentPlayer === "X" ? COLORS.x : COLORS.o;
  }

  // ── Button label / colour ──────────────────────────────────────────────────
  const btnColor = winner
    ? COLORS.btnNeutral
    : currentPlayer === "X" ? COLORS.btnX : COLORS.btnO;

  return (
    <View style={styles.safe}>
      <StatusBar hidden />

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        {/* Player X chip */}
        <View style={[styles.playerPill, currentPlayer === "X" && !winner ? styles.pillActiveX : styles.pillDim]}>
          <Text style={[styles.pillSymbol, { color: COLORS.x }]}>✕</Text>
          <Text style={styles.pillLabel}>P1</Text>
        </View>

        {/* Title */}
        <View style={styles.titleBlock}>
          <Text style={styles.titleTop}>Ultimate</Text>
          <Text style={styles.titleBottom}>Tic-Tac-Toe</Text>
        </View>

        {/* Player O chip */}
        <View style={[styles.playerPill, currentPlayer === "O" && !winner ? styles.pillActiveO : styles.pillDim]}>
          <Text style={[styles.pillSymbol, { color: COLORS.o }]}>○</Text>
          <Text style={styles.pillLabel}>P2</Text>
        </View>
      </View>

      {/* ── Status card ────────────────────────────────────────────────────── */}
      <View style={[styles.statusCard, { borderColor: statusColor + "60" }]}>
        <Text style={[styles.statusTop, { color: statusColor }]}>{topLine}</Text>
        <Text style={styles.statusBottom}>{bottomLine}</Text>
      </View>

      {/* ── Main grid ──────────────────────────────────────────────────────── */}
      <View style={styles.metaGrid}>
        {[0, 1, 2].map((r) => (
          <View key={r} style={styles.gridRow}>
            {[0, 1, 2].map((c) => {
              const boardIdx = r * 3 + c;
              const boardAvailable = isBoardAvailable(boardIdx, wonBoards, board);
              const highlighted = !winner && (isFreeMoveMode ? boardAvailable : boardIdx === activeBoard);
              return (
                <LargeBoard
                  key={boardIdx}
                  boardIdx={boardIdx}
                  cells={board[boardIdx]}
                  wonStatus={wonBoards[boardIdx]}
                  isActive={highlighted}
                  isGameOver={!!winner}
                  onCellPress={handleCellPress}
                />
              );
            })}
          </View>
        ))}
      </View>

      {/* ── Bottom bar ─────────────────────────────────────────────────────── */}
      <View style={styles.bottomBar}>
        {/* Mini meta-board preview */}
        <View style={styles.miniMeta}>
          {wonBoards.map((w, i) => (
            <View
              key={i}
              style={[
                styles.miniCell,
                w === "X" && { backgroundColor: COLORS.x },
                w === "O" && { backgroundColor: COLORS.o },
                w === "draw" && { backgroundColor: "#555" },
                !winner && (isFreeMoveMode
                  ? isBoardAvailable(i, wonBoards, board)
                  : i === activeBoard) && styles.miniCellActive,
              ]}
            />
          ))}
        </View>

        {/* Reset button */}
        <TouchableOpacity
          style={[styles.resetBtn, { backgroundColor: btnColor }]}
          onPress={handleReset}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Start a new game"
        >
          <Text style={styles.resetBtnText}>↺  New Game</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
    gap: 22,
    paddingTop: 24,
    paddingBottom: 24,
  },

  // ── Header ──────────────────────────────────────────────────────────────
  header: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },

  playerPill: {
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "transparent",
    minWidth: 56,
  },
  pillActiveX: {
    backgroundColor: "rgba(255,107,107,0.18)",
    borderColor: COLORS.x,
  },
  pillActiveO: {
    backgroundColor: "rgba(78,205,196,0.18)",
    borderColor: COLORS.o,
  },
  pillDim: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderColor: "rgba(255,255,255,0.08)",
    opacity: 0.45,
  },
  pillSymbol: {
    fontSize: 22,
    fontWeight: "900",
    lineHeight: 26,
  },
  pillLabel: {
    fontSize: 10,
    color: COLORS.textDim,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 1,
  },

  titleBlock: { alignItems: "center" },
  titleTop: {
    fontSize: 11,
    fontWeight: "300",
    letterSpacing: 5,
    color: COLORS.textDim,
    textTransform: "uppercase",
  },
  titleBottom: {
    fontSize: 19,
    fontWeight: "900",
    color: COLORS.text,
    letterSpacing: 1,
  },

  // ── Status card ──────────────────────────────────────────────────────────
  statusCard: {
    width: BOARD_AREA,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 18,
    alignItems: "center",
  },
  statusTop: {
    fontSize: 16,
    fontWeight: "800",
  },
  statusBottom: {
    fontSize: 12,
    color: COLORS.textDim,
    marginTop: 2,
  },

  gridRow: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
  },

  // ── Meta grid ────────────────────────────────────────────────────────────
  metaGrid: {
    width: BOARD_AREA,
    height: BOARD_AREA,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: COLORS.metaBorder,
  },

  // ── Large board ──────────────────────────────────────────────────────────
  largeBoard: {
    flex: 1,
    height: "100%",
    borderWidth: 1,
    borderColor: COLORS.metaBorder,
    position: "relative",
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  largeBoardActive: {
    backgroundColor: COLORS.activeGlow,
    borderColor: COLORS.activeBorder,
    borderWidth: 1.5,
  },

  // ── Small grid ───────────────────────────────────────────────────────────
  smallGrid: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  smallCell: {
    flex: 1,
    height: "100%",
    borderWidth: 0.5,
    borderColor: COLORS.cellBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  cellText: {
    fontSize: CELL_SIZE * 0.50,
    fontWeight: "900",
    lineHeight: CELL_SIZE * 0.60,
  },
  cellX: { color: COLORS.x },
  cellO: { color: COLORS.o },

  // ── Board overlay ────────────────────────────────────────────────────────
  boardOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(22,33,62,0.70)",
    zIndex: 10,
  },
  overlayWinner: {
    fontSize: LARGE_BOARD_SIZE * 0.65,
    fontWeight: "900",
    lineHeight: LARGE_BOARD_SIZE * 0.75,
  },
  overlayX: { color: COLORS.x },
  overlayO: { color: COLORS.o },
  overlayDraw: {
    fontSize: LARGE_BOARD_SIZE * 0.55,
    fontWeight: "900",
    color: "#555",
  },

  // ── Bottom bar ───────────────────────────────────────────────────────────
  bottomBar: {
    width: BOARD_AREA,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    gap: 12,
  },

  // Mini 3x3 meta-board preview
  miniMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: 48,
    height: 48,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  miniCell: {
    width: 16,
    height: 16,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.06)",
  },
  miniCellActive: {
    backgroundColor: COLORS.activeBorder + "60",
  },

  // Reset button
  resetBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  resetBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
