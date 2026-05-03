/**
 * ============================================================
 * TORNEO DE CERVEZAS - LÓGICA PRINCIPAL
 * ============================================================
 *
 * Este script maneja toda la lógica del torneo:
 * - Generación de emparejamientos aleatorios
 * - Avance de rondas
 * - Persistencia en localStorage
 * - Renderizado dinámico de la interfaz
 */

// ============================================================
// ARREGLO DE CERVEZAS
// PEGA AQUÍ TU ARREGLO DE CERVEZAS
// ============================================================

const cervezas = [
  "Quilmes",
  "Brahma",
  "Schneider",
  "Andes Rubia",
  "Andes Roja",
  "Patagonia Amber Lager",
  "Patagonia Vera IPA",
  "Grolsch",
  "Warsteiner",
  "Amstel Lager",
  "Imperial Lager",
  "Imperial IPA",
  "Córdoba",
  "Salta rubia",
  "Corona",
  "Blue Moon",
  "Heineken",
  "Michelob Ultra",
  "Miller",
  "Stella Artois"
];

// ============================================================
// CONSTANTES Y ESTADO
// ============================================================

const STORAGE_KEY = "torneo_cervezas_state";

// Estado inicial del torneo
function createInitialState(beers) {
  const shuffled = shuffleArray([...beers]);
  const rounds = generateAllRounds(shuffled);

  return {
    beers: beers,
    rounds: rounds,
    currentRound: 0,
    finished: false,
    winner: null
  };
}

// ============================================================
// UTILIDADES
// ============================================================

/**
 * Mezcla un arreglo usando el algoritmo Fisher-Yates
 */
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Genera todas las rondas del torneo a partir de la lista de participantes.
 * Maneja cantidades impares asignando "bye" (pase directo) al último.
 */
function generateAllRounds(participants) {
  const rounds = [];
  let currentParticipants = [...participants];

  while (currentParticipants.length > 1) {
    const matches = [];

    for (let i = 0; i < currentParticipants.length; i += 2) {
      const beer1 = currentParticipants[i];
      const beer2 = currentParticipants[i + 1] || null; // null = bye

      matches.push({
        beer1: beer1,
        beer2: beer2,
        winner: beer2 === null ? beer1 : null // Si hay bye, avanza automáticamente
      });
    }

    rounds.push({
      matches: matches,
      completed: false
    });

    // Los ganadores pasan a la siguiente ronda
    currentParticipants = matches.map(m => m.winner).filter(w => w !== null);
  }

  return rounds;
}

/**
 * Obtiene el nombre de una ronda basado en su índice y el total
 */
function getRoundName(roundIndex, totalRounds) {
  const remaining = totalRounds - roundIndex;

  if (remaining === 1) return "Gran Final";
  if (remaining === 2) return "Semifinales";
  if (remaining === 3) return "Cuartos de Final";
  return `Ronda ${roundIndex + 1}`;
}

// ============================================================
// GESTIÓN DE ESTADO (localStorage)
// ============================================================

/**
 * Guarda el estado actual en localStorage
 */
function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/**
 * Carga el estado desde localStorage, o retorna null si no existe
 */
function loadState() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : null;
}

/**
 * Elimina el estado guardado en localStorage
 */
function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

// ============================================================
// RENDERIZADO DE LA INTERFAZ
// ============================================================

/**
 * Renderiza el torneo completo según el estado actual
 */
function render(state) {
  const roundTitle = document.getElementById("round-title");
  const roundInfo = document.getElementById("round-info");
  const bracketArea = document.getElementById("bracket-area");
  const winnerSection = document.getElementById("winner-section");
  const winnerName = document.getElementById("winner-name");

  // Si el torneo terminó, mostrar al ganador
  if (state.finished) {
    roundTitle.textContent = "";
    roundInfo.textContent = "";
    bracketArea.innerHTML = "";
    winnerSection.classList.remove("d-none");
    winnerName.textContent = state.winner;
    return;
  }

  winnerSection.classList.add("d-none");

  const currentRoundData = state.rounds[state.currentRound];
  const totalRounds = state.rounds.length;
  const roundName = getRoundName(state.currentRound, totalRounds);
  const matchCount = currentRoundData.matches.length;

  // Título de la ronda actual
  roundTitle.textContent = roundName;
  roundInfo.textContent = `${matchCount} enfrentamiento${matchCount > 1 ? "s" : ""} · Ronda ${state.currentRound + 1} de ${totalRounds}`;

  // Generar HTML de los enfrentamientos
  bracketArea.innerHTML = "";

  // Sección de la ronda actual
  const roundSection = document.createElement("div");
  roundSection.className = "round-section";

  const header = document.createElement("div");
  header.className = "round-header";
  header.innerHTML = `<h3>${roundName} (${matchCount} cruces)</h3>`;
  roundSection.appendChild(header);

  const grid = document.createElement("div");
  grid.className = "match-grid";

  currentRoundData.matches.forEach((match, index) => {
    grid.appendChild(createMatchCard(match, index, state.currentRound));
  });

  roundSection.appendChild(grid);
  bracketArea.appendChild(roundSection);

  // Mostrar rondas completadas (resumen)
  for (let r = 0; r < state.currentRound; r++) {
    const completedSection = document.createElement("div");
    completedSection.className = "round-section";
    completedSection.style.opacity = "0.5";

    const compHeader = document.createElement("div");
    compHeader.className = "round-header";
    const compName = getRoundName(r, totalRounds);
    compHeader.innerHTML = `<h3>${compName} (completada)</h3>`;
    completedSection.appendChild(compHeader);

    const compGrid = document.createElement("div");
    compGrid.className = "match-grid";

    state.rounds[r].matches.forEach((match, index) => {
      compGrid.appendChild(createMatchCard(match, index, r, true));
    });

    completedSection.appendChild(compGrid);
    bracketArea.appendChild(completedSection);
  }
}

/**
 * Crea el HTML de una tarjeta de enfrentamiento
 */
function createMatchCard(match, matchIndex, roundIndex, isCompleted = false) {
  const card = document.createElement("div");
  card.className = "match-card";

  if (isCompleted || match.winner !== null) {
    card.classList.add("completed");
  } else {
    card.classList.add("active");
  }

  // Número del enfrentamiento
  const numberDiv = document.createElement("div");
  numberDiv.className = "match-number";
  numberDiv.textContent = `Cruce ${matchIndex + 1}`;
  card.appendChild(numberDiv);

  // Opción cerveza 1
  const btn1 = document.createElement("button");
  btn1.className = "beer-option";
  btn1.textContent = match.beer1;

  if (match.winner !== null) {
    if (match.winner === match.beer1) {
      btn1.classList.add("winner");
    } else {
      btn1.classList.add("disabled");
    }
  } else if (!isCompleted) {
    btn1.addEventListener("click", () => selectWinner(roundIndex, matchIndex, match.beer1));
  }

  card.appendChild(btn1);

  // Divider
  if (match.beer2 !== null) {
    const divider = document.createElement("div");
    divider.className = "beer-divider";
    card.appendChild(divider);

    // Opción cerveza 2
    const btn2 = document.createElement("button");
    btn2.className = "beer-option";
    btn2.textContent = match.beer2;

    if (match.winner !== null) {
      if (match.winner === match.beer2) {
        btn2.classList.add("winner");
      } else {
        btn2.classList.add("disabled");
      }
    } else if (!isCompleted) {
      btn2.addEventListener("click", () => selectWinner(roundIndex, matchIndex, match.beer2));
    }

    card.appendChild(btn2);
  } else {
    // BYE - pase directo
    const byeDiv = document.createElement("div");
    byeDiv.className = "beer-option bye-option";
    byeDiv.textContent = "(Pase directo)";
    card.appendChild(byeDiv);
  }

  return card;
}

// ============================================================
// LÓGICA DEL TORNEO
// ============================================================

/**
 * Maneja la selección de un ganador en un enfrentamiento
 */
function selectWinner(roundIndex, matchIndex, beerName) {
  let state = loadState();
  if (!state || state.finished) return;

  const round = state.rounds[roundIndex];
  const match = round.matches[matchIndex];

  // Si ya tiene ganador, ignorar
  if (match.winner !== null) return;

  // Asignar ganador
  match.winner = beerName;

  // Verificar si todos los enfrentamientos de esta ronda están completos
  const allCompleted = round.matches.every(m => m.winner !== null);

  if (allCompleted) {
    round.completed = true;

    // Verificar si es la última ronda
    if (state.currentRound === state.rounds.length - 1) {
      state.finished = true;
      state.winner = beerName;
    } else {
      state.currentRound += 1;
    }
  }

  saveState(state);
  render(state);
}

/**
 * Reinicia completamente el torneo
 */
function resetTournament() {
  clearState();
  const state = createInitialState(cervezas);
  saveState(state);
  render(state);

  // Cerrar modal si está abierto
  const modalEl = document.getElementById("resetModal");
  const modal = bootstrap.Modal.getInstance(modalEl);
  if (modal) modal.hide();
}

// ============================================================
// INICIALIZACIÓN
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  // Intentar cargar estado guardado
  let state = loadState();

  // Si no hay estado o las cervezas cambiaron, crear nuevo torneo
  if (!state || !state.beers || state.beers.length !== cervezas.length) {
    state = createInitialState(cervezas);
    saveState(state);
  }

  // Renderizar la interfaz
  render(state);

  // Botón de reiniciar (abre modal)
  document.getElementById("btn-reset").addEventListener("click", () => {
    const modalEl = document.getElementById("resetModal");
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  });

  // Confirmar reinicio
  document.getElementById("btn-confirm-reset").addEventListener("click", () => {
    resetTournament();
  });

  // Botón de nuevo torneo (desde pantalla de ganador)
  document.getElementById("btn-new-tournament").addEventListener("click", () => {
    resetTournament();
  });
});
