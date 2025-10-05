let fishes = [];
let waves = [];
let bgWaves = [];
let decorations = []; // Para pulpos, estrellas y pececitos pequeños
let corals = []; // Para los arrecifes de coral

// Variables para los controles
let fishSize = 60;
let fishCount = 3;
let waveAmplitude = 5;
let decorationCount = 15;

function setup() {
  createCanvas(windowWidth, windowHeight);
  noStroke();

  // Crear ondas de fondo
  for (let i = 0; i < height; i += 40) {
    bgWaves.push(new BackgroundWave(i));
  }
  
  // Crear arrecifes de coral en los bordes
  createCoralReefs();
  
  // Crear elementos decorativos iniciales
  updateDecorations();
  
  // Configurar los sliders
  document.getElementById('fish-size').addEventListener('input', function() {
    fishSize = parseInt(this.value);
    document.getElementById('fish-size-value').textContent = fishSize;
  });
  
  document.getElementById('fish-count').addEventListener('input', function() {
    fishCount = parseInt(this.value);
    document.getElementById('fish-count-value').textContent = fishCount;
  });
  
  document.getElementById('wave-amplitude').addEventListener('input', function() {
    waveAmplitude = parseInt(this.value);
    document.getElementById('wave-amplitude-value').textContent = waveAmplitude;
  });
  
  document.getElementById('decoration-count').addEventListener('input', function() {
    decorationCount = parseInt(this.value);
    document.getElementById('decoration-count-value').textContent = decorationCount;
    updateDecorations();
  });
}

function draw() {
  background(0, 60, 120);

  // Dibujar ondas de fondo
  for (let line of bgWaves) {
    line.update();
    line.show();
  }

  // Actualizar y dibujar elementos decorativos
  for (let i = decorations.length - 1; i >= 0; i--) {
    decorations[i].update();
    decorations[i].show();
  }
  
  // Dibujar arrecifes de coral
  for (let coral of corals) {
    coral.show();
  }

  // Actualizar y dibujar ondas de estela
  for (let i = waves.length - 1; i >= 0; i--) {
    waves[i].update();
    waves[i].show();
    if (waves[i].isDead()) waves.splice(i, 1);
  }

  // Actualizar y dibujar peces
  for (let i = fishes.length - 1; i >= 0; i--) {
    fishes[i].update();
    fishes[i].show();
    if (fishes[i].isDead()) fishes.splice(i, 1);
  }
}

function mousePressed() {
  // Hacer que el pez seguidor se desprenda
  for (let i = 0; i < fishes.length; i++) {
    if (fishes[i].isFollowing) {
      fishes[i].isFollowing = false;
      fishes[i].vel = p5.Vector.random2D().mult(random(1, 3));
    }
  }
  
  // Crear nuevos peces
  for (let i = 0; i < fishCount; i++) {
    let fish = new Fish(mouseX, mouseY);
    fish.size = random(fishSize * 0.8, fishSize * 1.2); // Variación alrededor del tamaño seleccionado
    fish.color = color(random(150, 255), random(50, 255), random(50, 255));

    if (i === fishCount - 1) fish.isFollowing = true; // El último pez sigue al mouse
    else fish.vel = p5.Vector.random2D().mult(random(1, 3));

    fishes.push(fish);
  }
}

// -----------------------------
// Clase Fish
// -----------------------------
class Fish {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = createVector(0,0);
    this.size = 50;
    this.trail = [];
    this.birthTime = millis();
    this.lifespan = 8000;
    this.angle = 0;
    this.color = color(255);
    this.isFollowing = false;
  }

  update() {
    if (this.isFollowing) {
      let target = createVector(mouseX, mouseY);
      let dir = p5.Vector.sub(target, this.pos).mult(0.05);
      this.pos.add(dir);
      if (dir.mag() > 0.1) this.angle = dir.heading();
    } else {
      if (this.vel.mag() === 0) this.vel = p5.Vector.random2D().mult(random(1,3));
      let angleChange = (noise(frameCount*0.01, this.pos.x*0.01) - 0.5) * 0.05;
      this.vel.rotate(angleChange);
      this.pos.add(this.vel);
      this.angle = this.vel.heading();
    }

    // Guardar la posición para la estela
    this.trail.push(this.pos.copy());
    if (this.trail.length > 30) this.trail.shift();

    // Crear ondas en la estela
    waves.push(new Wave(this.pos.x, this.pos.y, this.size*0.6, this.color));
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    let prev = this.trail.length > 1 ? this.trail[this.trail.length - 2] : this.pos.copy();
    let angle = p5.Vector.sub(this.pos, prev).heading();
    rotate(angle);

    // Cuerpo del pez
    fill(this.color);
    ellipse(0, 0, this.size, this.size*0.6); // cuerpo
    triangle(-this.size/2, -this.size*0.3, -this.size/2, this.size*0.3, -this.size*0.8, 0); // cola

    // Cabeza (círculo más pequeño)
    fill(lerpColor(color(255), this.color, 0.5));
    ellipse(this.size*0.25, 0, this.size*0.4, this.size*0.4);

    // Ojito
    fill(0);
    ellipse(this.size*0.3, -this.size*0.1, this.size*0.08, this.size*0.08);
    pop();
  }

  isDead() {
    return millis() - this.birthTime > this.lifespan;
  }
}

// -----------------------------
// Clase Wave (estela)
// -----------------------------
class Wave {
  constructor(x, y, size, col) {
    this.pos = createVector(x, y);
    this.size = size;
    this.birthTime = millis();
    this.lifespan = 2000;
    this.color = col;
  }

  update() {
    let t = (millis() - this.birthTime)/this.lifespan;
    this.currentSize = this.size * (1 + t*3);
  }

  show() {
    noFill();
    stroke(red(this.color), green(this.color), blue(this.color), map(millis()-this.birthTime, 0, this.lifespan, 150,0));
    strokeWeight(2);
    ellipse(this.pos.x, this.pos.y, this.currentSize, this.currentSize*0.5);
  }

  isDead() {
    return millis() - this.birthTime > this.lifespan;
  }
}

// -----------------------------
// Clase BackgroundWave (ondas de fondo)
// -----------------------------
class BackgroundWave {
  constructor(y) {
    this.y = y;
    this.baseAmplitude = random(5, 15);
    this.frequency = 0.02;
    this.phase = random(TWO_PI);
    this.currentAmplitude = this.baseAmplitude;
  }

  update() {
    let amp = this.baseAmplitude;
    for (let fish of fishes) {
      let d = abs(fish.pos.y - this.y);
      if (d < 100) amp += map(100 - d, 0, 100, 0, waveAmplitude * 3); // Usar el valor del slider
    }
    this.currentAmplitude = amp;
    this.phase += 0.02;
  }

  show() {
    stroke(255, 120);
    noFill();
    beginShape();
    for (let x = 0; x <= width; x += 5) {
      let yOffset = sin(x * this.frequency + this.phase) * this.currentAmplitude;
      vertex(x, this.y + yOffset);
    }
    endShape();
  }
}

// -----------------------------
// Clase SmallFish (pececitos pequeños)
// -----------------------------
class SmallFish {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D().mult(random(0.5, 1.5));
    this.size = random(10, 20);
    this.color = color(random(100, 200), random(100, 200), random(200, 255), 150); // Transparencia
    this.angle = 0;
  }

  update() {
    let angleChange = (noise(frameCount*0.01, this.pos.x*0.01) - 0.5) * 0.1;
    this.vel.rotate(angleChange);
    this.pos.add(this.vel);
    this.angle = this.vel.heading();
    
    if (this.pos.x < 0 || this.pos.x > width) this.vel.x *= -1;
    if (this.pos.y < 0 || this.pos.y > height) this.vel.y *= -1;
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.angle);
    
    fill(this.color);
    noStroke();
    ellipse(0, 0, this.size, this.size*0.6);
    triangle(-this.size/2, -this.size*0.3, -this.size/2, this.size*0.3, -this.size*0.7, 0);
    
    fill(0, 150);
    ellipse(this.size*0.2, -this.size*0.1, this.size*0.1, this.size*0.1);
    pop();
  }
}

// -----------------------------
// Clase Octopus (pulpos pequeños)
// -----------------------------
class Octopus {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.size = random(15, 25);
    this.color = color(random(150, 200), random(50, 100), random(150, 200), 150); // Transparencia
    this.tentaclePhase = random(TWO_PI);
    this.moveTimer = 0;
    this.targetPos = this.pos.copy();
  }

  update() {
    this.moveTimer++;
    
    if (this.moveTimer > 120) {
      this.targetPos = createVector(this.pos.x + random(-100, 100), this.pos.y + random(-100, 100));
      this.moveTimer = 0;
    }
    
    let dir = p5.Vector.sub(this.targetPos, this.pos).mult(0.02);
    this.pos.add(dir);
    
    this.pos.x = constrain(this.pos.x, 0, width);
    this.pos.y = constrain(this.pos.y, 0, height);
    
    this.tentaclePhase += 0.05;
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    
    for (let i = 0; i < 8; i++) {
      let angle = map(i, 0, 8, 0, TWO_PI);
      let len = this.size * 1.2;
      let xOff = cos(angle) * len;
      let yOff = sin(angle) * len;
      
      let waveX = cos(this.tentaclePhase + i) * 3;
      let waveY = sin(this.tentaclePhase + i * 0.7) * 3;
      
      stroke(this.color);
      strokeWeight(this.size/8);
      noFill();
      bezier(0, 0, cos(angle) * this.size/2, sin(angle) * this.size/2, xOff/2 + waveX, yOff/2 + waveY, xOff + waveX, yOff + waveY);
    }
    
    noStroke();
    fill(this.color);
    ellipse(0, 0, this.size, this.size);
    
    fill(255, 150);
    ellipse(-this.size/4, -this.size/6, this.size/4, this.size/4);
    ellipse(this.size/4, -this.size/6, this.size/4, this.size/4);
    
    fill(0, 150);
    ellipse(-this.size/4, -this.size/6, this.size/8, this.size/8);
    ellipse(this.size/4, -this.size/6, this.size/8, this.size/8);
    pop();
  }
}

// -----------------------------
// Clase Starfish (estrellas de mar)
// -----------------------------
class Starfish {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.size = random(10, 20); // Estrellas más pequeñas
    this.color = color(random(200, 255), random(100, 150), random(50, 100), 150); // Transparencia
    this.rotation = random(TWO_PI);
    this.rotSpeed = random(-0.001, 0.001);
    this.arms = 5;
  }

  update() {
    this.rotation += this.rotSpeed;
    this.pos.x += random(-0.2, 0.2);
    this.pos.y += random(-0.2, 0.2);
    
    this.pos.x = constrain(this.pos.x, 0, width);
    this.pos.y = constrain(this.pos.y, 0, height);
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.rotation);
    
    fill(this.color);
    noStroke();
    
    beginShape();
    for (let i = 0; i < this.arms * 2; i++) {
      let angle = map(i, 0, this.arms * 2, 0, TWO_PI);
      let r = (i % 2 === 0) ? this.size : this.size * 0.5;
      let x = cos(angle) * r;
      let y = sin(angle) * r;
      vertex(x, y);
    }
    endShape(CLOSE);
    
    let centerColor = lerpColor(this.color, color(255), 0.2);
    fill(red(centerColor), green(centerColor), blue(centerColor), 150);
    ellipse(0, 0, this.size * 0.5, this.size * 0.5);
    pop();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// Función para actualizar las decoraciones según el slider
function updateDecorations() {
  // Limpiar decoraciones existentes
  decorations = [];
  
  // Distribuir el número total entre los tres tipos
  let smallFishCount = Math.floor(decorationCount * 0.5); // 50% pececitos
  let octopusCount = Math.floor(decorationCount * 0.2);   // 20% pulpos
  let starfishCount = decorationCount - smallFishCount - octopusCount; // 30% estrellas
  
  // Crear nuevos elementos decorativos
  for (let i = 0; i < smallFishCount; i++) {
    decorations.push(new SmallFish(random(width), random(height)));
  }
  
  for (let i = 0; i < octopusCount; i++) {
    decorations.push(new Octopus(random(width), random(height)));
  }
  
  for (let i = 0; i < starfishCount; i++) {
    decorations.push(new Starfish(random(width), random(height)));
  }
}

// Función para crear arrecifes de coral en los bordes
function createCoralReefs() {
  // Limpiar corales existentes
  corals = [];
  
  // Crear corales en el borde inferior
  for (let x = 0; x < width; x += random(30, 80)) {
    corals.push(new CoralReef(x, height - random(10, 30), random(20, 60), random(30, 80)));
  }
  
  // Crear algunos corales en los bordes laterales
  for (let y = height * 0.5; y < height; y += random(40, 100)) {
    // Borde izquierdo
    corals.push(new CoralReef(random(10, 30), y, random(20, 50), random(30, 70)));
    // Borde derecho
    corals.push(new CoralReef(width - random(10, 30), y, random(20, 50), random(30, 70)));
  }
}

// Clase para los arrecifes de coral
class CoralReef {
  constructor(x, y, width, height) {
    this.pos = createVector(x, y);
    this.width = width;
    this.height = height;
    this.color = color(random(200, 255), random(50, 150), random(100, 200), 200);
    this.branches = floor(random(3, 8));
    this.branchDetails = [];
    
    // Generar detalles de las ramas
    for (let i = 0; i < this.branches; i++) {
      this.branchDetails.push({
        xOffset: random(-this.width/2, this.width/2),
        height: random(0.5, 1) * this.height,
        width: random(0.3, 0.7) * this.width,
        color: lerpColor(this.color, color(random(100, 255), random(50, 200), random(100, 255)), random(0.3, 0.7))
      });
    }
  }
  
  show() {
    push();
    translate(this.pos.x, this.pos.y);
    
    // Dibujar las ramas de coral
    noStroke();
    for (let branch of this.branchDetails) {
      fill(branch.color);
      
      // Forma de coral redondeada
      beginShape();
      for (let i = 0; i <= 10; i++) {
        let angle = map(i, 0, 10, -PI, 0);
        let x = branch.xOffset + cos(angle) * branch.width/2;
        let y = -sin(angle) * branch.height;
        vertex(x, y);
      }
      endShape(CLOSE);
      
      // Detalles en las ramas
      fill(lerpColor(branch.color, color(255), 0.3));
      let detailCount = floor(random(3, 6));
      for (let i = 0; i < detailCount; i++) {
        let detailX = branch.xOffset + random(-branch.width/3, branch.width/3);
        let detailY = random(-branch.height * 0.8, -branch.height * 0.2);
        let detailSize = random(3, 8);
        ellipse(detailX, detailY, detailSize, detailSize);
      }
    }
    
    pop();
  }
}

