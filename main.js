const Player = function (pname, mark) {
  let playerMark = mark;
  let name = pname;
  let winCount = 0;

  const win = () => winCount++;
  const getWin = () => winCount;
  const resetWin = () => (winCount = 0);
  const getName = () => name;
  const getMark = () => playerMark;

  return { win, getWin, getName, getMark, resetWin };
};

const PubSub = function () {
  const events = {};

  //subscribing to an event
  const subs = function (event, callBack) {
    if (!events[event]) {
      events[event] = [];
    }
    events[event].push(callBack);
  };

  //unsubscribe to an event
  const unsubs = function (event, callBack) {
    if (!events[event]) {
      return;
    }
    events[event] = events[event].filter((fn) => fn != callBack);
  };

  //publish an event
  const publish = function (event, data) {
    if (!events[event]) {
      return;
    }
    events[event].forEach((fn) => fn(data));
  };

  const getEvents = () => events;

  return {
    subs,
    unsubs,
    publish,
    getEvents,
  };
};

const ps = PubSub();

const GameBoard = function () {
  const d = 3;
  const boardMap = [];

  //make 3x3 boardmap
  for (let i = 0; i < d; i++) {
    boardMap.push([]);
    for (let j = 0; j < d; j++) {
      boardMap[i][j] = " ";
    }
  }

  const getBoardMap = () => {
    return boardMap;
  };

  const putMark = function (player, coord) {
    const [x, y] = coord;
    const playerMark = player.getMark();

    if (boardMap[x][y] == " ") {
      boardMap[x][y] = playerMark;
      ps.publish("putMark", [player, coord]);
      // printBoardMap();
      return true;
    } else {
      console.log("It has already marked");
      ps.publish("stateChanged", "It has already marked");
      return false;
    }
  };

  //I'll just comment out things in the console.
  // const printBoardMap = function () {
  //   boardMap.forEach((col) => {
  //     console.log(`|${col[0]} |${col[1]} |${col[2]} | `);
  //   });
  // };

  return { getBoardMap, putMark };
};

//Game Controller
(function () {
  ps.publish("stateChanged", "Game Start!");
  // console.log("Game start!");

  let playerX;
  let playerO;

  const players = [];

  let activePlayer = players[0];

  let board = GameBoard();
  let roundEnded = false;
  let roundCount = 0;
  let turnCount = 0;

  ps.publish("statsChanged", ["round", roundCount]);

  const getPlayers = function (playerNames) {
    playerX = Player(playerNames["playerX"], "X");
    playerO = Player(playerNames["playerO"], "O");

    players.push(playerX);
    players.push(playerO);

    ps.publish("nameChange", [playerX, playerO]);
  };

  const switchTurn = function () {
    if (activePlayer == players[0]) {
      activePlayer = players[1];
    } else {
      activePlayer = players[0];
    }
  };

  const countWinLose = function (winningPlayer) {
    if (winningPlayer === players[0]) {
      players[0].win();
      ps.publish("statsChanged", [players[0].getMark(), players[0].getWin()]);
    } else if (winningPlayer === players[1]) {
      players[1].win();
      ps.publish("statsChanged", [players[1].getMark(), players[1].getWin()]);
    }

    // ps.publish(
    //   "stateChanged",
    //   winningPlayer === undefined
    //     ? "It's a tie!"
    //     : `${winningPlayer.getName()} Wins!`
    // );
  };

  const checkRoundStatus = function ([x, y]) {
    if (turnCount < 4) {
      return;
    }

    const boardMap = board.getBoardMap();
    const d = 3; //boardgame dimension
    const mark = activePlayer.getMark();
    let playerWin = false;

    //look for horizontal position
    for (let i = 0; i < d; i++) {
      if (boardMap[x][i] != mark) {
        break;
      }
      if (i == d - 1) {
        playerWin = true;
      }
    }

    //look for vertical position
    if (!playerWin) {
      for (let i = 0; i < d; i++) {
        if (boardMap[i][y] != mark) {
          break;
        }
        if (i == d - 1) {
          playerWin = true;
        }
      }
    }

    //look for diagonal position
    if (!playerWin) {
      if (x == y) {
        for (let i = 0; i < d; i++) {
          if (boardMap[i][i] != mark) {
            break;
          }
          if (i == d - 1) {
            playerWin = true;
          }
        }
      }
    }

    //look for anti-diagonal position
    if (!playerWin) {
      if (x + y == d - 1) {
        for (let i = 0; i < d; i++) {
          if (boardMap[i][d - 1 - i] != mark) {
            break;
          }
          if (i == d - 1) {
            playerWin = true;
          }
        }
      }
    }

    if (!playerWin && turnCount == 9) {
      roundEnded = true;
      countWinLose(undefined);
      ps.publish("stateChanged", "It's a tie!");
    }

    if (playerWin) {
      roundEnded = true;
      countWinLose(activePlayer);
      ps.publish("stateChanged", `${activePlayer.getName()} Wins!`);
    }

    ps.publish("resetBtn", roundEnded);
  };

  const useTurn = function (coord) {
    if (roundEnded) {
      ps.publish("stateChanged", "The round has already ended!");
      return;
    }

    let actionStatus = board.putMark(activePlayer, coord);
    if (!actionStatus) {
      ps.publish("stateChanged", "Please put Mark on available Cell!");
    } else {
      turnCount++;
      checkRoundStatus(coord);
      if (!roundEnded) {
        switchTurn();
      }
    }

    if (!roundEnded) {
      ps.publish("stateChanged", `It's now ${activePlayer.getName()} turn`);
    }
  };

  const RoundReset = function () {
    board = GameBoard();
    roundEnded = false;
    roundCount++;
    turnCount = 0;

    ps.publish("statsChanged", ["round", roundCount]);
    // console.log("Play the " + roundCount + " round");
    activePlayer = players[0];
    // board.printBoardMap();

    ps.publish("stateChanged", "New Round Begin!");
    ps.publish("resetBoardMap", true);
  };

  const resetGame = function () {
    playerO.resetWin();
    playerX.resetWin();

    RoundReset();
    ps.publish("stateChanged", "It's a new game!");
    ps.publish("statsChanged", ["reset", 0]);
  };

  ps.subs("useTurn", useTurn);
  ps.subs("resetRound", RoundReset);
  ps.subs("gameStart", resetGame);
  ps.subs("changePlayers", getPlayers);
})();

//DOM Handler
(function () {
  const gameContainer = document.querySelector(".game-container");
  const boardContainer = document.querySelector(".board-container");
  const gameBtn = document.querySelector(".game-button");
  const nameForm = document.querySelector(".player-names");
  const resetBtn = document.querySelector(".round");
  const gameState = document.querySelector(".game-state");

  const roundCountDisplay = document.querySelector(".round-count");
  const xWinStat = document.querySelector(".player-x");
  const oWinStat = document.querySelector(".player-o");
  const xNameInput = document.getElementById("playerx");
  const oNameInput = document.getElementById("playero");
  const xName = document.querySelector(".x-name");
  const oName = document.querySelector(".o-name");

  let start = "Start Game";
  let end = "End Game";

  const gameBtnHandler = function () {
    if (gameBtn.innerHTML == start) {
      nameForm.requestSubmit();
    }

    if (gameBtn.innerHTML == end) {
      gameContainer.classList.add("hidden");

      xNameInput.setAttribute("aria-disabled", "false");
      oNameInput.setAttribute("aria-disabled", "false");
      nameForm.classList.remove("hidden");
    }

    gameBtn.innerHTML = gameBtn.innerHTML == end ? start : end;
  };

  const startGame = function () {
    gameContainer.classList.remove("hidden");

    xNameInput.setAttribute("aria-disabled", "true");
    oNameInput.setAttribute("aria-disabled", "true");
    nameForm.classList.add("hidden");
    ps.publish("gameStart", true);
  };

  const nameFormHandler = function (e) {
    e.preventDefault();
    const formData = new FormData(nameForm);
    const nameData = {};
    for (const entry of formData) {
      nameData[entry[0]] = entry[1];
    }

    ps.publish("changePlayers", nameData);
  };

  const changeNameDisplay = function ([playerX, playerO]) {
    const playerXName = playerX.getName();
    const playerOName = playerO.getName();

    xName.innerHTML = playerXName;
    oName.innerHTML = playerOName;

    ps.publish("nameChanged", true);
  };

  const resetBtnHandler = function () {
    ps.publish("resetRound", true);
  };

  const boardContainerHandler = function (e) {
    let data = e.target.dataset.loc.split(",").map(Number);

    if (data != undefined) {
      ps.publish("useTurn", data);
    }
  };

  const putMarkOnBoard = function (data) {
    const [player, [x, y]] = data;
    const location = document.querySelector(`.cell[data-loc="${x},${y}"]`);
    location.innerHTML = player.getMark();
  };

  const updateStats = function ([stat, data]) {
    if (stat == "round") {
      roundCountDisplay.innerHTML = data;
    }

    if (stat == "X") {
      xWinStat.innerHTML = data;
    }

    if (stat == "O") {
      oWinStat.innerHTML = data;
    }

    if (stat == "reset") {
      updateStats(["round", 1]);
      updateStats(["X", 0]);
      updateStats(["O", 0]);
    }
  };

  const updateStateDisplay = function (str) {
    gameState.innerHTML = str;
  };

  const updateresetBtn = function (roundEnd) {
    if (roundEnd) {
      resetBtn.classList.remove("hidden");
    }
  };

  const resetBoardMapDisplay = function () {
    const cells = [...boardContainer.children];
    cells.forEach((cell) => {
      cell.innerHTML = "";
    });
  };

  boardContainer.addEventListener("click", boardContainerHandler);
  gameBtn.addEventListener("click", gameBtnHandler);
  nameForm.addEventListener("submit", nameFormHandler);
  resetBtn.addEventListener("click", resetBtnHandler);

  ps.subs("putMark", putMarkOnBoard);
  ps.subs("stateChanged", updateStateDisplay);
  ps.subs("resetBtn", updateresetBtn);
  ps.subs("resetBoardMap", resetBoardMapDisplay);
  ps.subs("statsChanged", updateStats);
  ps.subs("nameChange", changeNameDisplay);
  ps.subs("nameChanged", startGame);
})();

// domHandler();
// GameController();
