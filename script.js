class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.gameStatusElement = document.getElementById('gameStatus');
        this.matrixDisplayElement = document.getElementById('matrixDisplay');
        
        // Éléments IA
        this.recordBtn = document.getElementById('recordBtn');
        this.trainBtn = document.getElementById('trainBtn');
        this.testBtn = document.getElementById('testBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.geneticBtn = document.getElementById('geneticBtn');
        this.evolutionBtn = document.getElementById('evolutionBtn');
        this.bestBtn = document.getElementById('bestBtn');
        this.aiStatusElement = document.getElementById('aiStatus');
        this.generationElement = document.getElementById('generation');
        this.bestScoreElement = document.getElementById('bestScore');
        this.aiTrainedElement = document.getElementById('aiTrained');
        
        // Configuration du jeu
        this.gridSize = 57; // 400px / 7 cases ≈ 57px par case
        this.tileCount = 7; // Grille 7x7
        
        // Matrice du jeu (0 = vide, 1 = serpent, 2 = pomme)
        this.matrix = [];
        this.initializeMatrix();
        
        // État du jeu
        this.snake = [{x: 3, y: 3}]; // Position centrale pour 7x7
        this.apple = {x: 5, y: 5};
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameRunning = false;
        this.gamePaused = false;
        
        // Vitesse du jeu
        this.gameSpeed = 150;
        this.lastTime = 0;
        
        // Variables IA
        this.isRecording = false;
        this.trainingData = [];
        this.neuralNetwork = null;
        this.isAITrained = false;
        this.isAITesting = false;
        this.lastDirection = null;
        
        // Variables Algorithme Génétique
        this.population = [];
        this.generation = 0;
        this.bestScore = 0;
        this.bestAgent = null;
        this.isEvolving = false;
        this.evolutionInterval = null;
        this.populationSize = 10;
        this.eliteSize = 4;
        this.mutationRate = 0.1;
        this.testMatrices = [];
        this.currentAgent = null;
        this.savedAgents = [];
        
        this.initializeGame();
        this.setupEventListeners();
        this.setupAIEventListeners();
        this.updateMatrix();
        this.updateMatrixDisplay();
        this.loadTrainingData();
        this.loadSavedAgents();
        this.updateAIDisplay();
    }
    
    initializeMatrix() {
        this.matrix = [];
        for (let y = 0; y < this.tileCount; y++) {
            this.matrix[y] = [];
            for (let x = 0; x < this.tileCount; x++) {
                this.matrix[y][x] = 0;
            }
        }
    }
    
    initializeGame() {
        this.highScoreElement.textContent = this.highScore;
        this.updateScore();
        this.generateApple();
        this.updateMatrix();
        this.draw();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            // Empêcher le scroll de la page avec les flèches
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'W', 'a', 'A', 's', 'S', 'd', 'D'].includes(e.key)) {
                e.preventDefault();
            }
            
            if (!this.gameRunning && !this.gamePaused) {
                this.startGame();
            }
            
            let direction = null;
            
            switch(e.key) {
                case 'ArrowUp':
                case 'w':
                case 'W':
                    if (this.dy !== 1) {
                        this.dx = 0;
                        this.dy = -1;
                        direction = 'up';
                    }
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    if (this.dy !== -1) {
                        this.dx = 0;
                        this.dy = 1;
                        direction = 'down';
                    }
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    if (this.dx !== 1) {
                        this.dx = -1;
                        this.dy = 0;
                        direction = 'left';
                    }
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    if (this.dx !== -1) {
                        this.dx = 1;
                        this.dy = 0;
                        direction = 'right';
                    }
                    break;
                case ' ':
                    e.preventDefault(); // Empêcher le scroll avec la barre d'espace
                    this.togglePause();
                    break;
            }
            
            // Enregistrer le mouvement si en mode enregistrement
            if (direction && this.isRecording) {
                this.recordMove(direction);
            }
        });
    }
    
    startGame() {
        this.gameRunning = true;
        this.gamePaused = false;
        this.gameStatusElement.textContent = 'Jeu en cours...';
        this.gameStatusElement.style.background = '#e8f5e8';
        this.gameStatusElement.style.color = '#27ae60';
        this.gameLoop();
    }
    
    togglePause() {
        if (this.gameRunning) {
            this.gamePaused = !this.gamePaused;
            if (this.gamePaused) {
                this.gameStatusElement.textContent = 'Jeu en pause - Appuyez sur Espace pour continuer';
                this.gameStatusElement.style.background = '#fff3cd';
                this.gameStatusElement.style.color = '#856404';
            } else {
                this.gameStatusElement.textContent = 'Jeu en cours...';
                this.gameStatusElement.style.background = '#e8f5e8';
                this.gameStatusElement.style.color = '#27ae60';
                this.gameLoop();
            }
        }
    }
    
    gameLoop(currentTime = 0) {
        if (!this.gameRunning || this.gamePaused) return;
        
        if (currentTime - this.lastTime > this.gameSpeed) {
            this.update();
            this.draw();
            this.lastTime = currentTime;
        }
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    update() {
        // Si l'IA est en mode test, laisser l'IA jouer
        if (this.isAITesting && this.isAITrained) {
            const aiDirection = this.getAIMove();
            if (aiDirection) {
                this.applyDirection(aiDirection);
            }
        }
        
        // Calculer la nouvelle position de la tête
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        
        // Vérifier les collisions avec les murs
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }
        
        // Vérifier les collisions avec le serpent
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                this.gameOver();
                return;
            }
        }
        
        // Ajouter la nouvelle tête
        this.snake.unshift(head);
        
        // Vérifier si le serpent mange une pomme
        if (head.x === this.apple.x && head.y === this.apple.y) {
            this.score += 10;
            this.updateScore();
            this.generateApple();
            // Augmenter la vitesse
            this.gameSpeed = Math.max(50, this.gameSpeed - 2);
        } else {
            // Retirer la queue si pas de pomme mangée
            this.snake.pop();
        }
        
        this.updateMatrix();
    }
    
    draw() {
        // Effacer le canvas
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Dessiner la grille
        this.drawGrid();
        
        // Dessiner le serpent
        this.ctx.fillStyle = '#27ae60';
        for (let i = 0; i < this.snake.length; i++) {
            const segment = this.snake[i];
            if (i === 0) {
                // Tête du serpent
                this.ctx.fillStyle = '#2ecc71';
            } else {
                // Corps du serpent
                this.ctx.fillStyle = '#27ae60';
            }
            this.ctx.fillRect(
                segment.x * this.gridSize + 2,
                segment.y * this.gridSize + 2,
                this.gridSize - 4,
                this.gridSize - 4
            );
        }
        
        // Dessiner la pomme
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.fillRect(
            this.apple.x * this.gridSize + 4,
            this.apple.y * this.gridSize + 4,
            this.gridSize - 8,
            this.gridSize - 8
        );
        
        // Ajouter un effet de brillance à la pomme
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fillRect(
            this.apple.x * this.gridSize + 8,
            this.apple.y * this.gridSize + 8,
            8,
            8
        );
    }
    
    drawGrid() {
        this.ctx.strokeStyle = '#bdc3c7';
        this.ctx.lineWidth = 0.5;
        
        for (let i = 0; i <= this.tileCount; i++) {
            // Lignes verticales
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            // Lignes horizontales
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
    }
    
    generateApple() {
        let newApple;
        do {
            newApple = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === newApple.x && segment.y === newApple.y));
        
        this.apple = newApple;
    }
    
    updateMatrix() {
        // Réinitialiser la matrice
        this.initializeMatrix();
        
        // Placer le serpent (1)
        for (let segment of this.snake) {
            this.matrix[segment.y][segment.x] = 1;
        }
        
        // Placer la pomme (2)
        this.matrix[this.apple.y][this.apple.x] = 2;
    }
    
    applyDirection(direction) {
        switch(direction) {
            case 'up':
                if (this.dy !== 1) {
                    this.dx = 0;
                    this.dy = -1;
                }
                break;
            case 'down':
                if (this.dy !== -1) {
                    this.dx = 0;
                    this.dy = 1;
                }
                break;
            case 'left':
                if (this.dx !== 1) {
                    this.dx = -1;
                    this.dy = 0;
                }
                break;
            case 'right':
                if (this.dx !== -1) {
                    this.dx = 1;
                    this.dy = 0;
                }
                break;
        }
    }
    
    updateMatrixDisplay() {
        let matrixText = '';
        for (let y = 0; y < this.tileCount; y++) {
            let row = '';
            for (let x = 0; x < this.tileCount; x++) {
                row += this.matrix[y][x] + ' ';
            }
            matrixText += row + '\n';
        }
        this.matrixDisplayElement.textContent = matrixText;
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
        this.scoreElement.classList.add('score-update');
        setTimeout(() => {
            this.scoreElement.classList.remove('score-update');
        }, 300);
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreElement.textContent = this.highScore;
            localStorage.setItem('snakeHighScore', this.highScore);
        }
    }
    
    gameOver() {
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameStatusElement.textContent = `Game Over! Score: ${this.score} - Appuyez sur une touche pour recommencer`;
        this.gameStatusElement.style.background = '#f8d7da';
        this.gameStatusElement.style.color = '#721c24';
        
        // Réinitialiser le jeu
        this.snake = [{x: 3, y: 3}]; // Position centrale pour 7x7
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.gameSpeed = 150;
        this.updateScore();
        this.generateApple();
        this.updateMatrix();
        this.draw();
    }
    
    // Méthode pour mettre à jour l'affichage de la matrice en temps réel
    updateMatrixDisplayRealTime() {
        this.updateMatrixDisplay();
    }
    
    // ===== MÉTHODES IA =====
    
    setupAIEventListeners() {
        this.recordBtn.addEventListener('click', () => this.toggleRecording());
        this.trainBtn.addEventListener('click', () => this.trainAI());
        this.testBtn.addEventListener('click', () => this.toggleAITesting());
        this.clearBtn.addEventListener('click', () => this.clearTrainingData());
        this.geneticBtn.addEventListener('click', () => this.startGeneticAlgorithm());
        this.evolutionBtn.addEventListener('click', () => this.evolvePopulation());
        this.bestBtn.addEventListener('click', () => this.testBestAgent());
        
        // Bouton pour afficher les matrices
        document.getElementById('showMatricesBtn').addEventListener('click', () => this.showMatricesPopup());
    }
    
    toggleRecording() {
        this.isRecording = !this.isRecording;
        
        if (this.isRecording) {
            this.recordBtn.textContent = '⏹️ Arrêter';
            this.recordBtn.classList.add('active');
            this.aiStatusElement.textContent = 'Enregistrement en cours... Jouez normalement !';
            this.aiStatusElement.style.background = '#d4edda';
            this.aiStatusElement.style.color = '#155724';
        } else {
            this.recordBtn.textContent = '📹 Enregistrer';
            this.recordBtn.classList.remove('active');
            this.aiStatusElement.textContent = 'Enregistrement arrêté. Données sauvegardées.';
            this.aiStatusElement.style.background = '#fff3cd';
            this.aiStatusElement.style.color = '#856404';
            this.saveTrainingData();
        }
    }
    
    recordMove(direction) {
        if (!this.isRecording || !this.gameRunning) return;
        
        // Créer les données d'entrée (matrice aplatie)
        const input = this.flattenMatrix();
        
        // Créer les données de sortie (direction)
        const output = this.directionToArray(direction);
        
        // Ajouter les données d'entraînement
        this.trainingData.push({
            input: input,
            output: output,
            direction: direction,
            score: this.score,
            matrix: JSON.parse(JSON.stringify(this.matrix))
        });
        
        this.updateAIDisplay();
    }
    
    flattenMatrix() {
        const flat = [];
        for (let y = 0; y < this.tileCount; y++) {
            for (let x = 0; x < this.tileCount; x++) {
                flat.push(this.matrix[y][x]);
            }
        }
        return flat;
    }
    
    directionToArray(direction) {
        const directions = {
            'up': [1, 0, 0, 0],
            'down': [0, 1, 0, 0],
            'left': [0, 0, 1, 0],
            'right': [0, 0, 0, 1]
        };
        return directions[direction] || [0, 0, 0, 0];
    }
    
    arrayToDirection(array) {
        const maxIndex = array.indexOf(Math.max(...array));
        const directions = ['up', 'down', 'left', 'right'];
        return directions[maxIndex];
    }
    
    saveTrainingData() {
        localStorage.setItem('snakeTrainingData', JSON.stringify(this.trainingData));
        this.updateAIDisplay();
    }
    
    loadTrainingData() {
        const saved = localStorage.getItem('snakeTrainingData');
        if (saved) {
            this.trainingData = JSON.parse(saved);
        }
    }
    
    loadSavedAgents() {
        const saved = localStorage.getItem('snakeGeneticAgents');
        if (saved) {
            this.savedAgents = JSON.parse(saved);
        }
    }
    
    saveAgent(agent) {
        const agentToSave = {
            ...agent,
            date: new Date().toISOString(),
            generation: this.generation
        };
        
        this.savedAgents.push(agentToSave);
        
        // Garder seulement les 50 meilleurs agents
        this.savedAgents.sort((a, b) => b.score - a.score);
        this.savedAgents = this.savedAgents.slice(0, 50);
        
        localStorage.setItem('snakeGeneticAgents', JSON.stringify(this.savedAgents));
    }
    
    clearTrainingData() {
        this.trainingData = [];
        this.neuralNetwork = null;
        this.isAITrained = false;
        this.isAITesting = false;
        localStorage.removeItem('snakeTrainingData');
        this.updateAIDisplay();
        this.aiStatusElement.textContent = 'Données d\'entraînement effacées';
        this.aiStatusElement.style.background = '#f8d7da';
        this.aiStatusElement.style.color = '#721c24';
    }
    
    async trainAI() {
        if (this.trainingData.length < 10) {
            this.aiStatusElement.textContent = 'Besoin d\'au moins 10 mouvements pour entraîner l\'IA';
            this.aiStatusElement.style.background = '#f8d7da';
            this.aiStatusElement.style.color = '#721c24';
            return;
        }
        
        this.aiStatusElement.textContent = 'Entraînement de l\'IA en cours...';
        this.aiStatusElement.style.background = '#fff3cd';
        this.aiStatusElement.style.color = '#856404';
        
        try {
            // Vérifier que Brain.js est chargé
            if (typeof brain === 'undefined') {
                // Fallback: IA simple basée sur des règles
                this.trainSimpleAI();
                return;
            }
            
            // Créer le réseau neuronal
            this.neuralNetwork = new brain.NeuralNetwork({
                hiddenLayers: [20, 10]
            });
            
            // Préparer les données d'entraînement
            const trainingSet = this.trainingData.map(data => ({
                input: data.input,
                output: data.output
            }));
            
            // Entraîner le réseau
            const result = await this.neuralNetwork.trainAsync(trainingSet, {
                iterations: 2000,
                errorThresh: 0.005,
                log: true,
                logPeriod: 100
            });
            
            this.isAITrained = true;
            this.aiStatusElement.textContent = `IA Brain.js entraînée avec succès! Erreur: ${result.error.toFixed(4)}`;
            this.aiStatusElement.style.background = '#d4edda';
            this.aiStatusElement.style.color = '#155724';
            this.updateAIDisplay();
            
        } catch (error) {
            console.error('Erreur Brain.js:', error);
            // Fallback vers IA simple
            this.trainSimpleAI();
        }
    }
    
    trainSimpleAI() {
        // IA simple basée sur des règles statistiques
        this.simpleAI = {
            patterns: {},
            train: function(trainingData) {
                // Analyser les patterns les plus fréquents
                trainingData.forEach(data => {
                    const key = data.input.join(',');
                    if (!this.patterns[key]) {
                        this.patterns[key] = { up: 0, down: 0, left: 0, right: 0 };
                    }
                    this.patterns[key][data.direction]++;
                });
            },
            predict: function(input) {
                const key = input.join(',');
                const pattern = this.patterns[key];
                if (!pattern) return null;
                
                // Retourner la direction la plus fréquente
                const directions = Object.keys(pattern);
                return directions.reduce((a, b) => pattern[a] > pattern[b] ? a : b);
            }
        };
        
        this.simpleAI.train(this.trainingData);
        this.isAITrained = true;
        this.aiStatusElement.textContent = 'IA simple entraînée avec succès! (Mode fallback)';
        this.aiStatusElement.style.background = '#d4edda';
        this.aiStatusElement.style.color = '#155724';
        this.updateAIDisplay();
    }
    
    toggleAITesting() {
        if (!this.isAITrained) {
            this.aiStatusElement.textContent = 'L\'IA doit être entraînée avant de pouvoir tester';
            this.aiStatusElement.style.background = '#f8d7da';
            this.aiStatusElement.style.color = '#721c24';
            return;
        }
        
        this.isAITesting = !this.isAITesting;
        
        if (this.isAITesting) {
            this.testBtn.textContent = '⏹️ Arrêter IA';
            this.testBtn.style.background = '#dc3545';
            this.aiStatusElement.textContent = 'IA en mode test - Elle joue automatiquement';
            this.aiStatusElement.style.background = '#d1ecf1';
            this.aiStatusElement.style.color = '#0c5460';
            
            // Démarrer le jeu si pas déjà en cours
            if (!this.gameRunning) {
                this.startGame();
            }
        } else {
            this.testBtn.textContent = '🎯 Tester IA';
            this.testBtn.style.background = '#ffc107';
            this.aiStatusElement.textContent = 'Mode test IA arrêté';
            this.aiStatusElement.style.background = '#e9ecef';
            this.aiStatusElement.style.color = '#495057';
        }
    }
    
    getAIMove() {
        if (!this.isAITesting) return null;
        
        const input = this.flattenMatrix();
        let direction = null;
        
        // Utiliser l'agent génétique si disponible
        if (this.currentAgent) {
            direction = this.getAgentMove(this.currentAgent, input);
        }
        // Utiliser Brain.js si disponible
        else if (this.neuralNetwork && this.isAITrained) {
            const output = this.neuralNetwork.run(input);
            direction = this.arrayToDirection(output);
        }
        // Sinon utiliser l'IA simple
        else if (this.simpleAI) {
            direction = this.simpleAI.predict(input);
        }
        
        // Éviter les mouvements impossibles
        const validDirections = this.getValidDirections();
        if (direction && validDirections.includes(direction)) {
            return direction;
        }
        
        // Si le mouvement prédit n'est pas valide, choisir un mouvement aléatoire valide
        return validDirections[Math.floor(Math.random() * validDirections.length)];
    }
    
    getValidDirections() {
        const head = this.snake[0];
        const valid = [];
        
        // Vérifier chaque direction
        const directions = [
            { dir: 'up', dx: 0, dy: -1 },
            { dir: 'down', dx: 0, dy: 1 },
            { dir: 'left', dx: -1, dy: 0 },
            { dir: 'right', dx: 1, dy: 0 }
        ];
        
        for (let { dir, dx, dy } of directions) {
            const newX = head.x + dx;
            const newY = head.y + dy;
            
            // Vérifier les murs
            if (newX < 0 || newX >= this.tileCount || newY < 0 || newY >= this.tileCount) {
                continue;
            }
            
            // Vérifier le corps du serpent
            let collision = false;
            for (let segment of this.snake) {
                if (newX === segment.x && newY === segment.y) {
                    collision = true;
                    break;
                }
            }
            
            if (!collision) {
                valid.push(dir);
            }
        }
        
        return valid;
    }
    
    updateAIDisplay() {
        this.generationElement.textContent = this.generation;
        this.bestScoreElement.textContent = this.bestScore;
        this.aiTrainedElement.textContent = this.isAITrained ? 'Oui' : 'Non';
    }
    
    // ===== ALGORITHME GÉNÉTIQUE =====
    
    startGeneticAlgorithm() {
        this.aiStatusElement.textContent = 'Initialisation de l\'algorithme génétique...';
        this.aiStatusElement.style.background = '#fff3cd';
        this.aiStatusElement.style.color = '#856404';
        
        // Créer 10 matrices de test différentes
        this.createTestMatrices();
        
        // Vérifier s'il y a un agent sélectionné à importer
        const selectedAgent = localStorage.getItem('snakeSelectedAgent');
        if (selectedAgent) {
            const agent = JSON.parse(selectedAgent);
            this.aiStatusElement.textContent = `Agent importé (score: ${agent.score}) utilisé comme base !`;
            this.aiStatusElement.style.background = '#d1ecf1';
            this.aiStatusElement.style.color = '#0c5460';
            
            // Créer la population avec l'agent importé comme base
            this.population = [];
            this.population.push(agent); // Garder l'agent importé
            
            // Créer des agents mutants basés sur l'agent importé
            for (let i = 1; i < this.populationSize; i++) {
                const mutant = this.createMutantFromAgent(agent);
                this.population.push(mutant);
            }
            
            this.bestScore = agent.score;
            this.bestAgent = JSON.parse(JSON.stringify(agent));
            this.isAITrained = true;
            
            localStorage.removeItem('snakeSelectedAgent'); // Nettoyer
        } else {
            // Créer la population initiale aléatoire
            this.population = [];
            for (let i = 0; i < this.populationSize; i++) {
                this.population.push(this.createRandomAgent());
            }
            
            this.bestScore = 0;
        }
        
        this.generation = 1;
        this.updateAIDisplay();
        
        this.aiStatusElement.textContent = `Population initiale créée (${this.populationSize} agents) avec 10 matrices de test. Prêt pour l'évolution !`;
        this.aiStatusElement.style.background = '#d4edda';
        this.aiStatusElement.style.color = '#155724';
    }
    
    createTestMatrices() {
        this.testMatrices = [];
        for (let i = 0; i < 10; i++) {
            const matrix = [];
            for (let y = 0; y < 7; y++) {
                matrix[y] = [];
                for (let x = 0; x < 7; x++) {
                    matrix[y][x] = 0; // Initialiser à vide
                }
            }
            
            // Placer la tête du serpent au centre
            matrix[3][3] = 1;
            
            // Placer une pomme aléatoire
            let appleX, appleY;
            do {
                appleX = Math.floor(Math.random() * 7);
                appleY = Math.floor(Math.random() * 7);
            } while (appleX === 3 && appleY === 3);
            matrix[appleY][appleX] = 2;
            
            // Ajouter quelques segments de serpent aléatoires
            const numSegments = Math.floor(Math.random() * 3) + 1; // 1 à 3 segments
            for (let j = 0; j < numSegments; j++) {
                let segX, segY;
                do {
                    segX = Math.floor(Math.random() * 7);
                    segY = Math.floor(Math.random() * 7);
                } while ((segX === 3 && segY === 3) || (segX === appleX && segY === appleY) || matrix[segY][segX] === 1);
                matrix[segY][segX] = 1;
            }
            
            this.testMatrices.push(matrix);
        }
    }
    
    createRandomAgent() {
        // Créer un agent avec des poids aléatoires
        const weights = [];
        for (let i = 0; i < 49; i++) { // 7x7 matrice
            weights.push(Math.random() * 2 - 1); // Poids entre -1 et 1
        }
        
        return {
            weights: weights,
            score: 0,
            moves: 0,
            survived: 0
        };
    }
    
    createMutantFromAgent(baseAgent) {
        // Créer un mutant basé sur un agent existant
        const mutant = {
            weights: [...baseAgent.weights],
            score: 0,
            moves: 0,
            survived: 0
        };
        
        // Appliquer des mutations
        for (let i = 0; i < mutant.weights.length; i++) {
            if (Math.random() < this.mutationRate * 2) { // Plus de mutations pour les mutants
                mutant.weights[i] += (Math.random() - 0.5) * 0.3;
                mutant.weights[i] = Math.max(-1, Math.min(1, mutant.weights[i]));
            }
        }
        
        return mutant;
    }
    
    async evolvePopulation() {
        if (this.population.length === 0) {
            this.aiStatusElement.textContent = 'Créez d\'abord une population avec l\'algorithme génétique !';
            this.aiStatusElement.style.background = '#f8d7da';
            this.aiStatusElement.style.color = '#721c24';
            return;
        }
        
        // Toggle l'évolution automatique
        if (this.isEvolving) {
            // Arrêter l'évolution
            this.stopEvolution();
            return;
        }
        
        // Démarrer l'évolution automatique
        this.startEvolution();
    }
    
    startEvolution() {
        this.isEvolving = true;
        this.evolutionBtn.textContent = '⏹️ Arrêter Évolution';
        this.evolutionBtn.style.background = '#dc3545';
        
        console.log('Démarrage de l\'évolution automatique');
        console.log('Population:', this.population.length);
        console.log('Matrices de test:', this.testMatrices.length);
        
        this.evolutionInterval = setInterval(async () => {
            console.log('Évolution de la génération', this.generation);
            await this.evolveOneGeneration();
        }, 1000); // Une génération toutes les secondes
    }
    
    stopEvolution() {
        this.isEvolving = false;
        this.evolutionBtn.textContent = '🔄 Évolution IA';
        this.evolutionBtn.style.background = '#fd7e14';
        
        if (this.evolutionInterval) {
            clearInterval(this.evolutionInterval);
            this.evolutionInterval = null;
        }
        
        this.aiStatusElement.textContent = `Évolution arrêtée. Génération ${this.generation}, Meilleur score: ${this.bestScore}`;
        this.aiStatusElement.style.background = '#e9ecef';
        this.aiStatusElement.style.color = '#495057';
    }
    
    async evolveOneGeneration() {
        this.aiStatusElement.textContent = `Évolution de la génération ${this.generation}...`;
        this.aiStatusElement.style.background = '#fff3cd';
        this.aiStatusElement.style.color = '#856404';
        
        // Tester tous les agents de la population sur les 10 matrices
        for (let i = 0; i < this.population.length; i++) {
            const agent = this.population[i];
            let totalScore = 0;
            let totalMoves = 0;
            let totalSurvived = 0;
            
            // Tester sur chaque matrice
            for (let j = 0; j < this.testMatrices.length; j++) {
                const result = await this.testAgentOnMatrix(agent, this.testMatrices[j]);
                totalScore += result.score;
                totalMoves += result.moves;
                totalSurvived += result.survived;
            }
            
            // Score moyen sur toutes les matrices
            agent.score = Math.round(totalScore / this.testMatrices.length);
            agent.moves = Math.round(totalMoves / this.testMatrices.length);
            agent.survived = Math.round(totalSurvived / this.testMatrices.length);
            
            // Mettre à jour le meilleur score
            if (agent.score > this.bestScore) {
                this.bestScore = agent.score;
                this.bestAgent = JSON.parse(JSON.stringify(agent));
                this.isAITrained = true; // Marquer l'IA comme entraînée
                
                // Sauvegarder le meilleur agent
                this.saveAgent(this.bestAgent);
            }
        }
        
        // Trier par score (meilleur en premier)
        this.population.sort((a, b) => b.score - a.score);
        
        // Sélectionner les meilleurs (élite)
        const elite = this.population.slice(0, this.eliteSize);
        
        // Créer la nouvelle génération
        const newPopulation = [...elite]; // Garder l'élite
        
        // Croiser et muter pour remplir la population
        while (newPopulation.length < this.populationSize) {
            const parent1 = this.selectParent();
            const parent2 = this.selectParent();
            const child = this.crossover(parent1, parent2);
            this.mutate(child);
            newPopulation.push(child);
        }
        
        this.population = newPopulation;
        this.generation++;
        
        this.updateAIDisplay();
        
        this.aiStatusElement.textContent = `Génération ${this.generation} terminée ! Meilleur score: ${this.bestScore}`;
        this.aiStatusElement.style.background = '#d4edda';
        this.aiStatusElement.style.color = '#155724';
    }
    
    async testAgentOnMatrix(agent, testMatrix) {
        // Sauvegarder l'état actuel du jeu
        const originalState = {
            snake: JSON.parse(JSON.stringify(this.snake)),
            apple: JSON.parse(JSON.stringify(this.apple)),
            score: this.score,
            dx: this.dx,
            dy: this.dy,
            matrix: JSON.parse(JSON.stringify(this.matrix))
        };
        
        // Réinitialiser le serpent pour le test
        this.snake = [{x: 3, y: 3}];
        
        // Appliquer la matrice de test
        this.matrix = JSON.parse(JSON.stringify(testMatrix));
        
        // Trouver la position de la pomme et ajouter le corps du serpent
        let appleX = 3, appleY = 3;
        
        for (let y = 0; y < 7; y++) {
            for (let x = 0; x < 7; x++) {
                if (this.matrix[y][x] === 1 && (x !== 3 || y !== 3)) {
                    // Corps du serpent
                    this.snake.push({x: x, y: y});
                } else if (this.matrix[y][x] === 2) {
                    appleX = x;
                    appleY = y;
                }
            }
        }
        
        this.apple = {x: appleX, y: appleY};
        let testScore = 0; // Score local pour le test
        this.dx = 0;
        this.dy = 0;
        
        let moves = 0;
        let survived = 0;
        const maxMoves = 50; // Augmenter la limite pour plus de chances
        
        // Simuler le jeu
        while (moves < maxMoves) {
            const input = this.flattenMatrix();
            const direction = this.getAgentMove(agent, input);
            
            if (!direction) break;
            
            this.applyDirection(direction);
            
            // Simuler un mouvement
            const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
            
            // Vérifier les collisions
            if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
                break;
            }
            
            let collision = false;
            for (let segment of this.snake) {
                if (head.x === segment.x && head.y === segment.y) {
                    collision = true;
                    break;
                }
            }
            
            if (collision) break;
            
            // Ajouter la nouvelle tête
            this.snake.unshift(head);
            
            // Vérifier si le serpent mange une pomme
            if (head.x === this.apple.x && head.y === this.apple.y) {
                testScore += 10;
                // Générer une nouvelle pomme
                do {
                    this.apple.x = Math.floor(Math.random() * 7);
                    this.apple.y = Math.floor(Math.random() * 7);
                } while (this.snake.some(segment => segment.x === this.apple.x && segment.y === this.apple.y));
            } else {
                this.snake.pop();
            }
            
            this.updateMatrix();
            moves++;
            survived++;
        }
        
        // Restaurer l'état original
        this.snake = originalState.snake;
        this.apple = originalState.apple;
        this.score = originalState.score;
        this.dx = originalState.dx;
        this.dy = originalState.dy;
        this.matrix = originalState.matrix;
        
        return {
            score: testScore, // Retourner le score du test
            moves: moves,
            survived: survived
        };
    }
    
    async testAgent(agent) {
        // Méthode originale pour compatibilité
        return await this.testAgentOnMatrix(agent, this.matrix);
    }
    
    getAgentMove(agent, input) {
        // Calculer la sortie basée sur les poids de l'agent
        let upScore = 0, downScore = 0, leftScore = 0, rightScore = 0;
        
        // Trouver la position de la tête du serpent
        let headX = 3, headY = 3;
        for (let y = 0; y < 7; y++) {
            for (let x = 0; x < 7; x++) {
                if (input[y * 7 + x] === 1) {
                    headX = x;
                    headY = y;
                    break;
                }
            }
        }
        
        // Calculer la distance à la pomme
        let appleX = 3, appleY = 3;
        for (let y = 0; y < 7; y++) {
            for (let x = 0; x < 7; x++) {
                if (input[y * 7 + x] === 2) {
                    appleX = x;
                    appleY = y;
                    break;
                }
            }
        }
        
        for (let i = 0; i < input.length; i++) {
            const weight = agent.weights[i];
            const value = input[i];
            const x = i % 7;
            const y = Math.floor(i / 7);
            
            // Score basé sur la position relative à la pomme et aux obstacles
            if (value === 2) { // Pomme
                // Forte attraction vers la pomme
                if (y < headY) upScore += weight * 2;
                if (y > headY) downScore += weight * 2;
                if (x < headX) leftScore += weight * 2;
                if (x > headX) rightScore += weight * 2;
            } else if (value === 1) { // Serpent
                // Éviter le serpent (mais pas la tête)
                if (x !== headX || y !== headY) {
                    upScore -= weight * 0.5;
                    downScore -= weight * 0.5;
                    leftScore -= weight * 0.5;
                    rightScore -= weight * 0.5;
                }
            }
        }
        
        // Ajouter des scores basés sur la distance à la pomme
        const distanceToApple = Math.abs(headX - appleX) + Math.abs(headY - appleY);
        if (distanceToApple > 0) {
            if (appleY < headY) upScore += 1;
            if (appleY > headY) downScore += 1;
            if (appleX < headX) leftScore += 1;
            if (appleX > headX) rightScore += 1;
        }
        
        // Ajouter un bruit aléatoire pour l'exploration (réduit)
        upScore += (Math.random() - 0.5) * 0.05;
        downScore += (Math.random() - 0.5) * 0.05;
        leftScore += (Math.random() - 0.5) * 0.05;
        rightScore += (Math.random() - 0.5) * 0.05;
        
        // Choisir la meilleure direction
        const scores = [upScore, downScore, leftScore, rightScore];
        const maxIndex = scores.indexOf(Math.max(...scores));
        const directions = ['up', 'down', 'left', 'right'];
        
        return directions[maxIndex];
    }
    
    selectParent() {
        // Sélection par tournoi
        const tournamentSize = 3;
        let best = null;
        
        for (let i = 0; i < tournamentSize; i++) {
            const randomIndex = Math.floor(Math.random() * this.population.length);
            const candidate = this.population[randomIndex];
            
            if (!best || candidate.score > best.score) {
                best = candidate;
            }
        }
        
        return best;
    }
    
    crossover(parent1, parent2) {
        const child = {
            weights: [],
            score: 0,
            moves: 0,
            survived: 0
        };
        
        // Croisement uniforme
        for (let i = 0; i < parent1.weights.length; i++) {
            if (Math.random() < 0.5) {
                child.weights.push(parent1.weights[i]);
            } else {
                child.weights.push(parent2.weights[i]);
            }
        }
        
        return child;
    }
    
    mutate(agent) {
        // Mutation aléatoire
        for (let i = 0; i < agent.weights.length; i++) {
            if (Math.random() < this.mutationRate) {
                agent.weights[i] += (Math.random() - 0.5) * 0.2; // Petite variation
                agent.weights[i] = Math.max(-1, Math.min(1, agent.weights[i])); // Limiter entre -1 et 1
            }
        }
    }
    
    testBestAgent() {
        if (!this.bestAgent) {
            this.aiStatusElement.textContent = 'Aucun agent entraîné disponible !';
            this.aiStatusElement.style.background = '#f8d7da';
            this.aiStatusElement.style.color = '#721c24';
            return;
        }
        
        // Toggle le test du meilleur agent
        if (this.isAITesting && this.currentAgent === this.bestAgent) {
            // Arrêter le test
            this.isAITesting = false;
            this.currentAgent = null;
            this.testBtn.textContent = '🎯 Tester IA';
            this.testBtn.style.background = '#ffc107';
            this.aiStatusElement.textContent = 'Test du meilleur agent arrêté';
            this.aiStatusElement.style.background = '#e9ecef';
            this.aiStatusElement.style.color = '#495057';
            return;
        }
        
        // Démarrer le test du meilleur agent
        this.isAITesting = true;
        this.currentAgent = this.bestAgent;
        this.testBtn.textContent = '⏹️ Arrêter IA';
        this.testBtn.style.background = '#dc3545';
        this.aiStatusElement.textContent = 'Meilleur agent en action ! Regardez-le jouer en haut.';
        this.aiStatusElement.style.background = '#d1ecf1';
        this.aiStatusElement.style.color = '#0c5460';
        
        // Réinitialiser le jeu pour un nouveau test
        this.snake = [{x: 3, y: 3}];
        this.generateApple();
        this.score = 0;
        this.dx = 0;
        this.dy = 0;
        this.updateMatrix();
        
        if (!this.gameRunning) {
            this.startGame();
        }
    }
    
    showMatricesPopup() {
        const popup = document.getElementById('matricesPopup');
        const container = document.getElementById('matricesContainer');
        
        if (this.testMatrices.length === 0) {
            alert('Aucune matrice de test disponible. Lancez d\'abord l\'algorithme génétique !');
            return;
        }
        
        container.innerHTML = '<div class="matrices-grid"></div>';
        const grid = container.querySelector('.matrices-grid');
        
        this.testMatrices.forEach((matrix, index) => {
            const matrixItem = document.createElement('div');
            matrixItem.className = 'matrix-item';
            
            let matrixText = '';
            for (let y = 0; y < 7; y++) {
                let row = '';
                for (let x = 0; x < 7; x++) {
                    row += matrix[y][x] + ' ';
                }
                matrixText += row + '\n';
            }
            
            matrixItem.innerHTML = `
                <h4>Scénario ${index + 1}</h4>
                <div class="matrix-display-small">${matrixText}</div>
            `;
            
            grid.appendChild(matrixItem);
        });
        
        popup.style.display = 'flex';
    }
}

// Fonction globale pour fermer la popup
function closeMatricesPopup() {
    document.getElementById('matricesPopup').style.display = 'none';
}

// Initialiser le jeu quand la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    // Vérifier que Brain.js est chargé
    if (typeof brain === 'undefined') {
        console.warn('Brain.js n\'est pas chargé. L\'IA ne fonctionnera pas.');
        // Afficher un message d'erreur dans l'interface
        setTimeout(() => {
            const aiStatus = document.getElementById('aiStatus');
            if (aiStatus) {
                aiStatus.textContent = '⚠️ Brain.js non chargé - Rechargez la page';
                aiStatus.style.background = '#f8d7da';
                aiStatus.style.color = '#721c24';
            }
        }, 1000);
    } else {
        console.log('Brain.js chargé avec succès');
    }
    
    const game = new SnakeGame();
    
    // Mettre à jour l'affichage de la matrice en temps réel
    setInterval(() => {
        game.updateMatrixDisplayRealTime();
    }, 100);
}); 