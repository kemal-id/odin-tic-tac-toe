const Player = function (mark) {
  const playerMark = mark;
  const name = "player " + mark;
  let winCount = 0;

  const win = () => winCount++;
  const getWin = () => winCount;
  const resetWin = () => (winCount = 0);
  const getName = () => name;
  const getMark = () => playerMark;

  return { win, getWin, getName, getMark, resetWin };
};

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
      // console.log("Success placing a mark!");
      ps.publish("putMark", [player, coord]);
      printBoardMap();
      return true;
    } else {
      console.log("It has already marked");
      ps.publish("stateChanged", "It has already marked");
      return false;
    }
  };

  const printBoardMap = function () {
    boardMap.forEach((col) => {
      console.log(`|${col[0]} |${col[1]} |${col[2]} | `);
    });
  };

  return { getBoardMap, putMark, printBoardMap };
};

const GameController = function () {
  ps.publish("stateChanged", "Game Start!");
  // console.log("Game start!");

  const playerX = Player("X");
  const playerO = Player("O");

  const players = [playerX, playerO];

  let activePlayer = players[0];

  let board = GameBoard();
  let roundEnded = false;
  let roundCount = 1;
  let turnCount = 0;

  ps.publish("statsChanged", ["round", roundCount]);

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

    ps.publish(
      "stateChanged",
      winningPlayer === undefined
        ? "It's a tie!"
        : `${winningPlayer.getName()} Wins!`
    );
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
    }

    if (playerWin) {
      roundEnded = true;
      countWinLose(activePlayer);
    }

    ps.publish("resetBtn", roundEnded);
  };

  const useTurn = function (coord) {
    // checkRoundStatus();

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
    } else {
      // ps.publish("stateChanged", "The game Ended!");
      // console.log("The game Ended!");
    }
  };

  const RoundReset = function () {
    board = GameBoard();
    roundEnded = false;
    roundCount++;
    turnCount = 0;

    ps.publish("statsChanged", ["round", roundCount]);
    console.log("Play the " + roundCount + " round");
    activePlayer = players[0];
    board.printBoardMap();

    ps.publish("resetBoardMap", true);
  };

  const resetGame = function () {
    console.log("Successfuly fired");

    playerO.resetWin();
    playerX.resetWin();

    RoundReset();
    ps.publish("statsChanged", ["reset", 0]);
  };
  // roundCountDisplay.innerHTML = roundCount;
  // board.printBoardMap();
  // ps.publish("stateChanged", "Please choose coordinate to place a mark");

  ps.subs("useTurn", useTurn);
  ps.subs("resetRound", RoundReset);
  ps.subs("gameStart", resetGame);
};

// const game = GameController();
// const first = game.playRound(1);
// let action = first.playerAction;

const domHandler = function () {
  const gameContainer = document.querySelector(".game-container");
  const boardContainer = document.querySelector(".board-container");
  const gameBtn = document.querySelector(".game-button");
  const resetBtn = document.querySelector(".round");
  const gameState = document.querySelector(".game-state");

  const roundCountDisplay = document.querySelector(".round-count");
  const XWinStat = document.querySelector(".player-x");
  const OWinStat = document.querySelector(".player-o");

  const gameBtnHandler = function (e) {
    let start = "Game Start";
    let end = "End Game";

    console.log(e.target);

    if (gameBtn.innerHTML == start) {
      gameContainer.classList.remove("hidden");
      ps.publish("gameStart", true);
    }
    if (gameBtn.innerHTML == end) {
      gameContainer.classList.add("hidden");
    }

    e.target.innerHTML = e.target.innerHTML == end ? start : end;
  };

  const resetBtnHandler = function () {
    ps.publish("resetRound", true);
  };

  const boardContainerHandler = function (e) {
    let data = e.target.dataset.loc.split(",").map(Number);

    if (data != undefined) {
      console.log(data);
      ps.publish("useTurn", data);
      // console.log(ps.getEvents());
    }
  };

  boardContainer.addEventListener("click", boardContainerHandler);
  gameBtn.addEventListener("click", gameBtnHandler);
  resetBtn.addEventListener("click", resetBtnHandler);

  const putMarkOnBoard = function (data) {
    const [player, [x, y]] = data;
    // const player = data[0];
    // const coord = data[1];
    const location = document.querySelector(
      // `.cell[data-loc="${coord[0]},${coord[1]}"]`
      `.cell[data-loc="${x},${y}"]`
    );
    location.innerHTML = player.getMark();
  };

  const updateStats = function ([stat, data]) {
    if (stat == "round") {
      roundCountDisplay.innerHTML = data;
    }

    if (stat == "X") {
      XWinStat.innerHTML = data;
    }

    if (stat == "O") {
      OWinStat.innerHTML = data;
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

  ps.subs("putMark", putMarkOnBoard);
  ps.subs("stateChanged", updateStateDisplay);
  ps.subs("resetBtn", updateresetBtn);
  ps.subs("resetBoardMap", resetBoardMapDisplay);
  ps.subs("statsChanged", updateStats);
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

// const ticTacToe = function () {
//   let game;
//   const gameStatus = function (status) {
//     if(status) {
//       game = GameController();
//     } else {
//       game = null;
//     }
//   }
//   ps.subs("gameStart", gameStatus);
// };

const ps = PubSub();
domHandler();
GameController();
// ticTacToe();
