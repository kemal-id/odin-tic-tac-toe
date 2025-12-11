const Player = function (mark) {
  const playerMark = mark;
  const name = "player " + mark;
  let winCount = 0;
  let loseCount = 0;

  const win = () => winCount++;
  const lose = () => loseCount++;
  const getScore = () => `Win: ${winCount}, Lose: ${loseCount}`;
  const getName = () => name;
  const getMark = () => playerMark;

  return { win, lose, getScore, getName, getMark };
};

const GameBoard = function () {
  const boardMap = [];

  //make 3x3 boardmap
  if (boardMap.length < 3) {
    for (let i = 0; i < 3; i++) {
      boardMap.push([]);
      for (let j = 0; j < 3; j++) {
        boardMap[i][j] = " ";
      }
    }
  }

  const getBoardMap = () => {
    return boardMap;
  };

  const putMark = function (player, coord) {
    const [x, y] = coord;
    const playerMark = player.getMark();

    if (checkAvailableCell(x, y)) {
      boardMap[y][x] = playerMark;
      console.log("Success placing a mark!");
      printBoardMap();
      return 1;
    } else {
      console.log("It has already marked");
      return 0;
    }
  };

  const checkAvailableCell = function (x, y) {
    return boardMap[y][x] == " ";
  };

  const printBoardMap = function () {
    boardMap.forEach((col) => {
      console.log(`|${col[0]} |${col[1]} |${col[2]} | `);
    });
  };

  return { getBoardMap, putMark, printBoardMap };
};

const GameController = function () {
  console.log("Game start!");

  const playerX = Player("X");
  const playerO = Player("O");

  const players = [playerX, playerO];

  let activePlayer = players[0];
  let roundCount = 0;

  const getActivePlayer = () => activePlayer;

  const switchTurn = function () {
    if (activePlayer == players[0]) {
      activePlayer = players[1];
    } else {
      activePlayer = players[0];
    }
  };

  const playRound = function () {
    console.log("Play the " + roundCount + " round");
    roundCount++;
    let board = GameBoard();
    let player = getActivePlayer();
    let turnCount = 0;
    let gameEnded = false;

    board.printBoardMap();
    console.log("Please choose coordinate to place a mark");

    const playerAction = function (x, y) {
      if (gameEnded) {
        console.log("The game has already ended!");
        return;
      }
      let actionStatus = board.putMark(player, [x, y]);
      if (actionStatus == 0) {
        console.log("Please put Mark on available Cell!");
      } else {
        turnCount++;
        switchTurn();
      }
      checkGameStatus();
      if (!gameEnded) {
        player = getActivePlayer();
        console.log(`It's now ${player.getName()} turn`);
      } else {
        console.log("The game Ended!");
      }
    };

    const countWinLose = function (winningPlayer) {
      if (winningPlayer === players[0]) {
        players[0].win();
        players[1].lose();
        console.log(winningPlayer.getName() + "Wins!");
      } else if (winningPlayer === players[1]) {
        players[1].win();
        players[0].lose();
        console.log(winningPlayer.getName() + "Wins!");
      } else {
        console.log("It's a tie!");
      }
    };

    const checkGameStatus = function () {
      if (turnCount >= 5 && turnCount <= 9) {
        const mark = player.getMark();
        const boardMap = board.getBoardMap();

        if (
          (boardMap[0][0] === mark &&
            boardMap[0][1] === mark &&
            boardMap[0][2] === mark) ||
          (boardMap[1][0] === mark &&
            boardMap[1][1] === mark &&
            boardMap[1][2] === mark) ||
          (boardMap[2][0] === mark &&
            boardMap[2][1] === mark &&
            boardMap[2][2] === mark) ||
          (boardMap[0][0] === mark &&
            boardMap[1][0] === mark &&
            boardMap[2][0] === mark) ||
          (boardMap[0][1] === mark &&
            boardMap[1][1] === mark &&
            boardMap[2][1] === mark) ||
          (boardMap[0][2] === mark &&
            boardMap[1][1] === mark &&
            boardMap[2][2] === mark) ||
          (boardMap[0][0] === mark &&
            boardMap[1][1] === mark &&
            boardMap[2][2] === mark) ||
          (boardMap[0][2] === mark &&
            boardMap[1][1] === mark &&
            boardMap[2][0] === mark)
        ) {
          countWinLose(player);
          gameEnded = true;
        }
      }
      if (turnCount == 9) {
        gameEnded = true;
      }
    };

    const reset = function () {
      board = GameBoard();
      roundCount++;
      console.log("Play the " + roundCount + " round");
      activePlayer = players[0];
      board.printBoardMap();
    };
    return { playerAction, reset };
  };

  return { playRound };
};

// const game = GameController();
// const first = game.playRound(1);
// let action = first.playerAction;

const dom = function () {
  const boardContainer = document.querySelector(".board-container");
  const gameBtn = document.querySelector(".game");
  const roundBtn = document.querySelector(".round");

  
  
  const gameBtnHandler = function (e) {
    const gameBtn = e.target;
    let start = "Game Start";
    let end = "End Game"
    gameBtn.innerHTML = gameBtn.innerHTML === start ? end : start;
    // GameController();
  }

  const roundBtnHandler = function(e) {
    const roundbtn = e.target;
    const play = "Play Round";
    const reset = "Reset";
    roundBtn.innerHTML = roundBtn.innerHTML === play ? reset : play;
  }

  const boardContainerHandler = function (e) {
    let data = e.target.dataset.loc.split(",").map(Number);
    
    if (data != undefined) {
      console.log(data);
      console.log(typeof data[0]);
    }
  };
  

  boardContainer.addEventListener("click", boardContainerHandler);
  gameBtn.addEventListener("click", gameBtnHandler);
  roundBtn.addEventListener("click", roundBtnHandler);


  const updateBoardDisplay = function (e) {

  }

  const updateGameStats = function(e) {

  }

  const updateGameState = function() {

  }
};


dom();