
var planets = [ 
    ['Pluto', 0.06], 
    ['Neptune', 1.148], 
    ['Uranus', 0.917], 
    ['Saturn', 1.139], 
    ['Jupiter', 2.640], 
    ['Mars', 0.3895], 
    ['Moon', 0.1655], 
    ['Earth', 1], 
    ['Venus', 0.9032], 
    ['Mercury', 0.377], 
    ['Sun', 27.9] 
];
     
let selectedPlanet = null;

const planetEls = document.querySelectorAll(".planet");
const selectedDisplay = document.getElementById("selected-planet");
const outputEl = document.getElementById("output");
const calculateBtn = document.getElementById("calculate-button");
const weightInput = document.getElementById("user-weight");
const orbit = document.querySelector(".orbit");
const planetSelect = document.getElementById('planets');

const RADIUS_X = 440;      // horizontal radius (a)
const RADIUS_Y = 200;      // vertical radius (b)
  
const planetInfo = document.getElementById("planet-info");
const infoName = document.getElementById("info-name");
const infoGravity = document.getElementById("info-gravity");

// Start with Earth selected if present
let currentIndex = planets.findIndex(p => p[0] === "Earth");
if (currentIndex === -1) currentIndex = 0;
selectedPlanet = planets[currentIndex][0];

function updatePlanetInfo(name) {
    if (!planetInfo || !infoName || !infoGravity) return;

    const planetData = planets.find(p => p[0] === name);
    if (!planetData) return;

    const gravity = planetData[1];

    // fade out
    planetInfo.classList.add("fading");

    // after a short delay, change text and fade back in
    setTimeout(() => {
        infoName.textContent = name;
        infoGravity.textContent = `${gravity} × Earth`;
        planetInfo.classList.remove("fading");
    }, 150);
}

// ----- POSITION PLANETS ON ELLIPSE -----
function renderPlanets() {
    const total = planetEls.length;
    const step = (2 * Math.PI) / total;

    planetEls.forEach((planetEl, index) => {
        const relativeIndex = index - currentIndex;
        const angle = relativeIndex * step;

        const x = Math.sin(angle) * RADIUS_X;
        const y = Math.cos(angle) * RADIUS_Y;

        const depthFactor = (y + RADIUS_Y) / (2 * RADIUS_Y); // 0..1
        const scale = 0.85 + depthFactor * 0.3;               // 0.7..1.2
        const zIndex = 10 + Math.round(depthFactor * 100);   // 10..110

        planetEl.style.transform =
            `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale})`;
        planetEl.style.zIndex = zIndex;

        const planetName = planetEl.dataset.planet;
        if (planetName === selectedPlanet) {
            planetEl.classList.add("chosen");
        } else {
            planetEl.classList.remove("chosen");
        }
    });

    if (selectedDisplay) {
        selectedDisplay.textContent = `Selected planet: ${selectedPlanet}`;
    }
    updatePlanetInfo(selectedPlanet);
}


// ----- CLICK: jump to that planet -----
planetEls.forEach((planetEl, index) => {
    planetEl.addEventListener("click", () => {
        currentIndex = index;
        selectedPlanet = planetEl.dataset.planet;

        // keep the hidden <select> in sync
        if (planetSelect) {
            planetSelect.value = selectedPlanet;
        }

        renderPlanets();
    });
});

// When the <select> changes (including in tests), update orbit selection
if (planetSelect) {
    planetSelect.addEventListener('change', (e) => {
        const planetName = e.target.value;
        if (!planetName) return;

        selectedPlanet = planetName;

        // Align currentIndex with the chosen planet so the highlight matches
        const newIndex = Array.from(planetEls).findIndex(
            el => el.dataset.planet === planetName
        );
        if (newIndex !== -1) {
            currentIndex = newIndex;
        }

        renderPlanets();
    });
}

// ----- SCROLL: cycle through planets -----
orbit.addEventListener("wheel", (e) => {
    e.preventDefault();

    if (e.deltaY > 0) {
        // scroll down: next planet
        currentIndex = (currentIndex + 1) % planetEls.length;
    } else if (e.deltaY < 0) {
        // scroll up: previous planet
        currentIndex = (currentIndex - 1 + planetEls.length) % planetEls.length;
    }

    selectedPlanet = planetEls[currentIndex].dataset.planet;
    renderPlanets();
});


function calculateWeight(weight, planetName) { 
    const planet = planets.find(p => p[0] === planetName); 
    
    if (!planet) {
        return null; // safety check if planet not found
    }
    
    return weight * planet[1];
} 

function handleClickEvent(e) {
    const rawValue = weightInput.value.trim();

    // 1. Check for empty input
    if (!rawValue) {
        outputEl.textContent = "Please enter your weight in pounds.";
        return;
    }

    const userWeight = Number(rawValue);

    // 2. Check for non-number or non-positive number
    if (isNaN(userWeight) || userWeight <= 0) {
        outputEl.textContent = "Please enter a valid positive number for your weight.";
        return;
    }

    // 🔹 Get planet from the select first, then fall back to selectedPlanet
    let planetName = selectedPlanet;
    if (planetSelect && planetSelect.value) {
        planetName = planetSelect.value;
    }

    // 3. Check if a planet is selected
    if (!planetName) {
        outputEl.textContent = "Please select a planet first.";
        return;
    }

    // 4. Do the calculation
    const result = calculateWeight(userWeight, planetName);

    if (result === null) {
        outputEl.textContent = "Something went wrong finding that planet. Please try again.";
        return;
    }

    const roundedResult = result.toFixed(2);

      outputEl.textContent =
        `If you were on ${planetName}, you would weigh ${roundedResult}lbs!`;
}

calculateBtn.onclick = handleClickEvent;

renderPlanets();
