let BOARD_SIZE = 8;
let currentMode = 'block';
let startCell = null;
let endCell = null;
let board = [];

function updateBoardSize() {
    const newSize = parseInt(document.getElementById('boardSize').value);
    if (newSize >= 2 && newSize <= 20) {
        BOARD_SIZE = newSize;
        const boardElement = document.getElementById('board');
        boardElement.style.gridTemplateColumns = `repeat(${BOARD_SIZE}, 50px)`;
        resetBoard();
    } else {
        alert('Please enter a board size between 2 and 20');
    }
}

function initializeBoard() {
    const boardElement = document.getElementById('board');
    boardElement.innerHTML = '';
    boardElement.style.gridTemplateColumns = `repeat(${BOARD_SIZE}, 50px)`;
    board = [];

    for (let i = 0; i < BOARD_SIZE; i++) {
        board[i] = [];
        for (let j = 0; j < BOARD_SIZE; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = i;
            cell.dataset.col = j;
            cell.addEventListener('click', () => handleCellClick(i, j));
            
            const distanceSpan = document.createElement('span');
            distanceSpan.className = 'distance';
            cell.appendChild(distanceSpan);
            
            boardElement.appendChild(cell);
            board[i][j] = {
                blocked: false,
                element: cell,
                distanceSpan: distanceSpan
            };
        }
    }
    document.getElementById('pathInfo').textContent = '';
}

function setMode(mode) {
    currentMode = mode;
}

function handleCellClick(row, col) {
    clearPath();
    
    const cell = board[row][col];

    if (currentMode === 'block') {
        cell.blocked = !cell.blocked;
        cell.element.classList.toggle('blocked');
        cell.element.classList.remove('start', 'end', 'path');
        if (startCell && startCell.row === row && startCell.col === col) startCell = null;
        if (endCell && endCell.row === row && endCell.col === col) endCell = null;
    } else if (currentMode === 'start') {
        if (startCell) {
            board[startCell.row][startCell.col].element.classList.remove('start');
        }
        startCell = { row, col };
        cell.element.classList.remove('blocked', 'end', 'path');
        cell.element.classList.add('start');
        cell.blocked = false;
    } else if (currentMode === 'end') {
        if (endCell) {
            board[endCell.row][endCell.col].element.classList.remove('end');
        }
        endCell = { row, col };
        cell.element.classList.remove('blocked', 'start', 'path');
        cell.element.classList.add('end');
        cell.blocked = false;
    }
    
    if (startCell) calculateDistancesFromStart();
    
    document.getElementById('pathInfo').textContent = '';
}

function clearPath() {
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j].element.classList.contains('path')) {
                board[i][j].element.classList.remove('path');
            }
        }
    }
    document.getElementById('pathInfo').textContent = '';
}

function resetBoard() {
    initializeBoard();
    startCell = null;
    endCell = null;
}

function calculateDistancesFromStart() {
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            board[i][j].distanceSpan.textContent = '';
        }
    }
    
    if (!startCell) return;

    const distances = {};
    const queue = [{...startCell, distance: 0}];
    distances[`${startCell.row},${startCell.col}`] = 0;

    while (queue.length > 0) {
        const current = queue.shift();
        const neighbors = getNeighbors(current);

        for (const neighbor of neighbors) {
            const key = `${neighbor.row},${neighbor.col}`;
            if (!(key in distances)) {
                distances[key] = current.distance + 1;
                queue.push({...neighbor, distance: current.distance + 1});
                
                if (!board[neighbor.row][neighbor.col].blocked) {
                    board[neighbor.row][neighbor.col].distanceSpan.textContent = distances[key];
                }
            }
        }
    }
}

function findPath() {
    if (!startCell || !endCell) {
        alert('Please set both start and end points');
        return;
    }

    clearPath();
    const path = bfs(startCell, endCell);
    
    if (path) {
        const pathLength = path.length - 2;
        path.forEach(point => {
            if (!isStart(point) && !isEnd(point)) {
                board[point.row][point.col].element.classList.add('path');
            }
        });
        document.getElementById('pathInfo').textContent = 
            `Path Length: ${pathLength} cells (excluding start and end points)`;
    } else {
        document.getElementById('pathInfo').textContent = 'No path found!';
    }
}

function bfs(start, end) {
    const queue = [start];
    const visited = new Set([`${start.row},${start.col}`]);
    const cameFrom = new Map();

    while (queue.length > 0) {
        const current = queue.shift();

        if (current.row === end.row && current.col === end.col) {
            return reconstructPath(cameFrom, current);
        }

        for (const neighbor of getNeighbors(current)) {
            const neighborKey = `${neighbor.row},${neighbor.col}`;
            if (!visited.has(neighborKey)) {
                visited.add(neighborKey);
                queue.push(neighbor);
                cameFrom.set(neighborKey, current);
            }
        }
    }

    return null;
}

function isStart(point) {
    return point.row === startCell.row && point.col === startCell.col;
}

function isEnd(point) {
    return point.row === endCell.row && point.col === endCell.col;
}

function getNeighbors(point) {
    const neighbors = [];
    const directions = [
        {row: -1, col: 0},
        {row: 1, col: 0},
        {row: 0, col: -1},
        {row: 0, col: 1}  
    ];

    for (const dir of directions) {
        const newRow = point.row + dir.row;
        const newCol = point.col + dir.col;

        if (newRow >= 0 && newRow < BOARD_SIZE &&
            newCol >= 0 && newCol < BOARD_SIZE &&
            !board[newRow][newCol].blocked) {
            neighbors.push({row: newRow, col: newCol});
        }
    }

    return neighbors;
}

function reconstructPath(cameFrom, current) {
    const path = [current];
    let currentKey = `${current.row},${current.col}`;

    while (cameFrom.has(currentKey)) {
        current = cameFrom.get(currentKey);
        currentKey = `${current.row},${current.col}`;
        path.unshift(current);
    }

    return path;
}

initializeBoard();
