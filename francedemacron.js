// --- VARIABLES ---
let points = 0;
let pv = 5;
let pointsParClic = 320;
let revenuNet = 0;
let timeLeft = 240;
let timePassed = 0;
let gameInterval = null;
let gameActive = false;
let difficulte = "prolo";
// Statistiques de la partie
let nbClics = 0;
let nbBurnOut = 0;
let clicsActions = 0;
let clicsEntreprise = 0;
let clicsImmobilier = 0;
// Upgrades (achetables une seule fois)
let upgradesBought = {
    bac3: false,
    bac5: false,
    bac8: false
};
// Bourse
let nbActions = 0;
const probaCrise = 0.01;
// Entreprise
let entrepriseUnlocked = false;
let nbSalaries = 0;
let nbMachines = 0;
// Immobilier
let nbLogements = 0;
// Malus de base (Loyer 4 + Factures 2 + Nourriture 2 = 8)
let loyer = 700;
let factures = 250;
let nourriture = 150;
// Coût des upgrades
const coutBac3 = 30000;
const coutBac5 = 20000;
const coutBac8 = 30000;
const coutAction = 1000;
const coutEntreprise = 10000;
const coutSalarie = 15000;
const malusSalaries = 1400;
const coutMachine = 30000;
const coutLogement = 150000;
const malusLogements = 100;
// Rendement des upgrades
const rendementBac3 = 55;
const rendementBac5 = 120;
const rendementBac8 = 500;
const rendementActions = 6;
let rendementSalaries = 1700;
const rendementMachine = 50;
const rendementLogements = 700;
// Revenus
let gainFinance = 0;
let revenuEntreprise = 0;
let revenuImmobilier = 0;
// --- ÉLÉMENTS DU DOM ---
// Gestion des écrans
const introScreen = document.getElementById('intro');
const boutonsDifficulte = document.querySelectorAll('.diff-btn');
const gameContainer = document.getElementById('game');
const endGameScreen = document.getElementById('endgame');
const gameOverScreen = document.getElementById('game-over');
const finalScoreDisplay = document.getElementById('final-score');
const victoryScreen = document.getElementById('win');
const timeScoreDisplay = document.getElementById('time-score');
// Gestion des événements
const evenementOverlay = document.getElementById('evenementOverlay');
const evenementTitre = document.getElementById('evenementTitre');
const evenementDescription = document.getElementById('evenementDescription');
const evenementImage = document.getElementById('evenementImage');
const btnResume = document.getElementById('btnResume');
// Score et clics
const scoreDisplay = document.getElementById('score');
const revenuNetDisplay = document.getElementById('revenus');
const clickBtn = document.getElementById('click-btn');
const timerDisplay = document.getElementById('timer');
const pointsParClicDisplay = document.getElementById('points-par-clic');
// Boutons Upgrades
const btnBac3 = document.getElementById('upg-bac3');
const btnBac5 = document.getElementById('upg-bac5');
const btnBac8 = document.getElementById('upg-bac8');
// Boutons Actions
const btnBuyAction = document.getElementById('buy-action');
const btnSellAction = document.getElementById('sell-action');
const nbActionsDisplay = document.getElementById('nb-actions');
const revenuFinanceDisplay = document.getElementById('revenus-actions');
// Boutons Entreprise
const btnUnlockEnt = document.getElementById('unlock-entreprise');
const entSection = document.getElementById('entreprise-section');
const btnSalarie = document.getElementById('buy-salarie');
const btnMachine = document.getElementById('buy-machine');
const nbSalariesDisplay = document.getElementById('nb-salaries');
const nbMachinesDisplay = document.getElementById('nb-machines');
const revenuEntrepriseDisplay = document.getElementById('revenus-salaries');
// Boutons Immobilier
const btnBuyImmo = document.getElementById('buy-immo');
const btnSellImmo = document.getElementById('sell-immo');
const nbLogementsDisplay = document.getElementById('nb-immo');
const revenuImmobilierDisplay = document.getElementById('revenus-immo');
// --- FONCTIONS ---
// Conversion des nombres pour lisibilité
function formatNombreFr(nombre) {
	const nombreCible = Math.round(nombre).toLocaleString('fr-FR');   
    return nombre.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}
// Update de l'affichage du Timer
function updateTimerUI(seconds) {
	const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    timerDisplay.innerText = `Temps restant : ${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
// Choix de la difficulté
function choixDifficulte(valeur) {
    switch (valeur) {
    case "prolo":
	difficulte = "prolo";
	points = 0;
	loyer = 700;
	factures = 250;
	nourriture = 150;
	nbLogements = 0;
	entrepriseUnlocked = false;
	nbSalaries = 0;
        break;
    case "etudiant":
	difficulte = "etudiant";
	points = 50000;
	loyer = 700;
	factures = 500;
	nourriture = 150;
	nbLogements = 0;
	entrepriseUnlocked = false;
	nbSalaries = 0;
        break;
    case "jeunesse-doree":
	difficulte = "jeunesse-doree";
	points = 0;
	loyer = 0;
	factures = 0;
	nourriture = 0;
	nbLogements = 0;
	entrepriseUnlocked = false;
	nbSalaries = 0;
        break;
    case "heritier":
	difficulte = "heritier";
	points = 0;
	loyer = 700;
	factures = 250;
	nourriture = 150;
	nbLogements = 1;
	entrepriseUnlocked = false;
	nbSalaries = 0;
        break;
    case "pistonne":
	difficulte = "pistonne";
	points = 0;
	loyer = 700;
	factures = 250;
	nourriture = 150;
	nbLogements = 0;
	entrepriseUnlocked = true;
	nbSalaries = 5;
	entSection.classList.remove('hidden');
        btnUnlockEnt.style.display = 'none';
	updateUI();
        break;
    case "epargnant":
	difficulte = "epargnant";
	points = 20000;
	loyer = 700;
	factures = 250;
	nourriture = 150;
	nbLogements = 0;
	entrepriseUnlocked = false;
	nbSalaries = 0;
        break;
    default:
        console.error("Valeur inconnue : " + valeur);
        return;
    }
}
// Calcul des revenus
function calculRevenus() {
    // Calcul du malus/s
    let malusBase = loyer + factures + nourriture;
    let malusEntreprise = nbSalaries * malusSalaries;
    let malusImmobilier = nbLogements * malusLogements;
    let malusTotal = malusBase + malusEntreprise + malusImmobilier;
    // Calcul des gains/s
    gainFinance = nbActions * rendementActions;
    let gainEntreprise = nbSalaries * rendementSalaries;
    let gainImmobilier = nbLogements * rendementLogements;
    let gainTotal = gainFinance + gainEntreprise + gainImmobilier;
    // Calcul du net/s
	revenuEntreprise = gainEntreprise - malusEntreprise;
	revenuImmobilier = gainImmobilier - malusImmobilier;
    revenuNet = gainTotal - malusTotal;
}
// Gestion des événements
function evenement(titre, description, image) {
    // Pause du jeu
    clearInterval(gameInterval);
    gameActive = false;
    gameContainer.style.display = 'none';
    // Injection du contenu dans l'overlay
    evenementTitre.innerText = titre;
    evenementDescription.innerText = description;
    if (image) {
        evenementImage.src = image;
    } else {
        evenementImage.style.display = 'none';
    }
    // Affichage de l'overlay
    evenementOverlay.style.display = 'flex';
}
// Reprendre le jeu
function reprendreJeu() {
    // On cache l'overlay
    evenementOverlay.style.display = 'none';
    // On relance la boucle de jeu
    gameActive = true;
    gameContainer.style.display = 'flex';
    gameLoop();
}
// Évenement de crise financière
function criseFinanciere() {
	if (nbActions > 0) {
		nbActions = Math.floor(nbActions * 0.5);
        evenement(
            "Qui aurait pu prédire?",
            "Le marché s'est effondré. Vous perdez la moitié de vos actions",
            "assets/img/crash.webp"
        );
    }
}
// Update de l'interface
function updateUI() {
	// Affichage des points
	scoreDisplay.innerText = formatNombreFr(Math.floor(points));
	pointsParClicDisplay.innerText = pointsParClic;
	revenuNetDisplay.innerText = formatNombreFr(revenuNet.toFixed(0));
	// Gestion du cooldown
	if (pv <= 0) {
        clickBtn.disabled = true;
        clickBtn.innerText = "Tu es en Burn-Out!"; 
    } else {
        clickBtn.disabled = false;
		clickBtn.innerText = "Travailler 35H";
    }
	// Accessibilité des boutons
	btnBac3.disabled = upgradesBought.bac3 || points < coutBac3;
    btnBac5.disabled = upgradesBought.bac5 || points < coutBac5 || upgradesBought.bac3 == false;
    btnBac8.disabled = upgradesBought.bac8 || points < coutBac8 || upgradesBought.bac5 == false;
    btnBuyAction.disabled = points < coutAction;
    btnSellAction.disabled = nbActions <= 0;
	btnUnlockEnt.disabled = entrepriseUnlocked || points < coutEntreprise;
    btnBuyImmo.disabled = points < coutLogement;
    btnSellImmo.disabled = nbLogements <= 0;
	// Déblocage de la section Entreprise
	if (entrepriseUnlocked) {
        btnSalarie.disabled = points < coutSalarie;
        btnMachine.disabled = points < coutMachine;
    }
	// Affichage des informations pour chaque section
	nbActionsDisplay.innerText = formatNombreFr(nbActions);
	revenuFinanceDisplay.innerText = formatNombreFr(gainFinance);
    nbSalariesDisplay.innerText = formatNombreFr(nbSalaries);
    	nbMachinesDisplay.innerText = formatNombreFr(nbMachines);
	revenuEntrepriseDisplay.innerText = formatNombreFr(revenuEntreprise);
	nbLogementsDisplay.innerText = formatNombreFr(nbLogements);
	revenuImmobilierDisplay.innerText = formatNombreFr(revenuImmobilier);
}
// Logique de jeu
function gameLogic() {
	// Gestion des événements
	if (Math.random() < probaCrise) {
		criseFinanciere();
	}
	// Calcul des revenus
	calculRevenus();
	points += revenuNet;
	// Gestion des PV
	if (pv < 5) {
		pv += 1;
	}
	// Conditions de victoire
	if (points >= 1000000) {
		gameWin (); 
	}
	// Update de l'affichage
	updateUI();

}
// Boucle de jeu
function gameLoop() {
	gameInterval = setInterval(() => {
	timeLeft--;
	updateTimerUI(timeLeft);
	timePassed++;
	// Boucle de jeu
	gameLogic();
	// Game Over
	if (timeLeft <= 0) {
		gameOver();
	}
},1000);
}
// Victoire
function gameWin() {
	// On suspend le jeu
	gameActive = false;
	clearInterval(gameInterval);
	// Affichage de l'écran de fin
	gameContainer.style.display = 'none';
    endGameScreen.style.display = 'flex';
    victoryScreen.style.display = 'flex';
	// Affichage du score final
	finalScoreDisplay.innerText = formatNombreFr(Math.floor(points));
	const mins = Math.floor(timePassed / 60);
    const secs = timePassed % 60;
    timeScoreDisplay.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
// Défaite
function gameOver() {
	// On suspend le jeu
	gameActive = false;
    clearInterval(gameInterval);
	// Affichage de l'écran de fin
	gameContainer.style.display = 'none';
    endGameScreen.style.display = 'flex';
    gameOverScreen.style.display = 'flex';
	// Affichage du score final
	finalScoreDisplay.innerText = formatNombreFr(Math.floor(points));
}
// Lancement du jeu
function startGame() {
	// Affichage du jeu
	introScreen.style.display = 'none';
    gameContainer.style.display = 'flex';
	// Lancement de la boucle de jeu
	gameActive = true;
    gameLoop();
}
// --- ACTIONS ---
// Définition de la difficulté
boutonsDifficulte.forEach(bouton => {
    bouton.addEventListener('click', function() {
        // On récupère la valeur stockée dans data-val
        const valeurChoisie = this.getAttribute('data-val');
        choixDifficulte(valeurChoisie);
	startGame();
    });
});
// Clic principal
clickBtn.addEventListener('click', () => {
    event.preventDefault();
    event.stopPropagation();
    points += pointsParClic;
    pv -= 0.25;
    if (pv <= 0) {
        nbBurnOut++;
    }
    if (nbBurnOut == 1 && pv <= 0) {
        evenement(
            "Ne cédons rien aux fainéants",
            "Vous avez trop travaillé. Reposez-vous.",
            "assets/img/burnout.webp"
        );
    }
    pointsParClicDisplay.innerText = pointsParClic;
    nbClics++;
    if (nbClics == 1) {
        evenement(
            "Le meilleur moyen de se payer un costard",
            "Quand vous cliquez sur travailler, vous gagnez l'équivalent d'une semaine de travail. Vous pouvez améliorer votre salaire en passant des diplômes.",
            "assets/img/travail.webp"
        );
    }
    updateUI();
});
// Achats upgrades du clic
btnBac3.addEventListener('click', () => {
    if (points >= coutBac3 && !upgradesBought.bac3) {
        points -= coutBac3;
        pointsParClic += rendementBac3;
        upgradesBought.bac3 = true;
        btnBac3.innerText = "Bac +3 (Acquis)";
        updateUI();
    }
});

btnBac5.addEventListener('click', () => {
    if (points >= coutBac5 && !upgradesBought.bac5) {
        points -= coutBac5;
        pointsParClic += rendementBac5;
        upgradesBought.bac5 = true;
        btnBac5.innerText = "Bac +5 (Acquis)";
        updateUI();
    }
});

btnBac8.addEventListener('click', () => {
    if (points >= coutBac8 && !upgradesBought.bac8) {
        points -= coutBac8;
        pointsParClic += rendementBac8;
        upgradesBought.bac8 = true;
        btnBac8.innerText = "Bac +8 (Acquis)";
        updateUI();
    }
});
// Déblocage Entreprise
btnUnlockEnt.addEventListener('click', () => {
    if (points >= coutEntreprise) {
        points -= coutEntreprise;
        entrepriseUnlocked = true;
        clicsEntreprise++;
        if (clicsEntreprise == 1) {
            evenement(
                "Start-up Nation",
                "Devenez entrepreneur! Vous faites 300€ de profit sur chaque travailleur, et ce taux augmente de 50€ par machine.",
                "assets/img/entreprise.webp"
            );
        }
        entSection.classList.remove('hidden');
        btnUnlockEnt.style.display = 'none';
        updateUI();
    }
});
// Achat Salarié
btnSalarie.addEventListener('click', () => {
    if (points >= coutSalarie) {
        points -= coutSalarie;
        nbSalaries++;
        clicsEntreprise++;
        if (clicsEntreprise == 1) {
            evenement(
                "Start-up Nation",
                "Devenez entrepreneur! Vous faites 300€ de profit sur chaque travailleur, et ce taux augmente de 50€ par machine.",
                "assets/img/entreprise.webp"
            );
        }
        calculRevenus();
        updateUI();
    }
});
// Achat Machine
btnMachine.addEventListener('click', () => {
    if (points >= coutMachine) {
        points -= coutMachine;
        nbMachines++;
		rendementSalaries += rendementMachine;
        clicsEntreprise++;
        if (clicsEntreprise == 1) {
            evenement(
                "Start-up Nation",
                "Devenez entrepreneur! Vous faites 300€ de profit sur chaque travailleur, et ce taux augmente de 50€ par machine.",
                "assets/img/entreprise.webp"
            );
        }
        calculRevenus();
        updateUI();
    }
});
// Achat d'action
btnBuyAction.addEventListener('click', () => {
    if (points >= coutAction) {
        points -= coutAction;
        nbActions++;
        clicsActions++;
        if (clicsActions == 1) {
            evenement(
                "Mozart de la finance",
                "Vous pouvez acheter et revendre des actions. Une action coûte 1 000€, et rapporte 6€ par seconde.",
                "assets/img/finance.webp"
            );
        }
        calculRevenus();
        updateUI();
    }
});
// Vente d'action
btnSellAction.addEventListener('click', () => {
    if (nbActions >= 1) {
        points += coutAction;
        nbActions--;
        calculRevenus();
        updateUI();
    }
});
// Achat Immobilier
btnBuyImmo.addEventListener('click', () => {
    if (points >= coutLogement) {
        points -= coutLogement;
        nbLogements++;
        clicsImmobilier++;
        if (clicsImmobilier == 1) {
            evenement(
                "Ami d'Airbnb",
                "Vous pouvez acheter et revendre des logements. Un logement coûte 150 000€, et rapporte 600€ par seconde.",
                "assets/img/immobilier.webp"
            );
        }
        calculRevenus();
        updateUI();
    }
});
// Vente Immobilière
btnSellImmo.addEventListener('click', () => {
    if (nbLogements >= 1) {
        points += coutLogement;
        nbLogements--;
        clicsImmobilier++;
        if (clicsImmobilier == 1) {
            evenement(
                "Ami d'Airbnb",
                "Vous pouvez acheter et revendre des logements. Un logement coûte 150 000€, et rapporte 600€ par seconde.",
                "assets/img/immobilier.webp"
            );
        }
        calculRevenus();
        updateUI();
    }
});
// Reprendre le jeu
btnResume.addEventListener('click', reprendreJeu);
