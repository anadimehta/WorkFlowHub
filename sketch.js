let currentScene = 'origin';
let foci = [];
let draggingFocus = -1;
let orbitAngle = 0;
let photonSystem = [];
let trailBuffer;

const SCENES = {
    origin: {
        title: "The Magic String",
        desc: "An ellipse is defined by two points called foci. In this construction, the sum of distances from any point on the curve to these foci is always constant. Drag the foci to see how the shape evolves.",
        eccentricity: () => {
            if (!foci[0] || !foci[1]) return 0;
            const d = dist(foci[0].x, foci[0].y, foci[1].x, foci[1].y);
            const a = 350; // semi-major axis constant for this demo
            return (d / a).toFixed(2);
        }
    },
    reflex: {
        title: "The Whispering Gallery",
        desc: "The unique reflective property of ellipses: any wave emitted from one focus will reflect off the boundary and pass exactly through the second focus. This allows a whisper to be heard across a vast hall.",
        eccentricity: () => "Reflective focus"
    },
    cosmos: {
        title: "Celestial Balance",
        desc: "Kepler's First Law: Planets move in elliptical orbits with the Sun at one focus. Notice how the speed increases as the object gets closer to the focus (perihelion).",
        eccentricity: () => "Orbital Eccentricity"
    }
};

class Photon {
    constructor(startX, startY, angle) {
        this.pos = createVector(startX, startY);
        this.vel = p5.Vector.fromAngle(angle).mult(7);
        this.path = [];
        this.reflected = false;
        this.alive = true;
    }

    update(center, a, b) {
        this.pos.add(this.vel);
        this.path.push(this.pos.copy());
        if (this.path.length > 30) this.path.shift();

        // Check ellipse bound
        let dx = this.pos.x - center.x;
        let dy = this.pos.y - center.y;
        let check = (dx*dx)/(a*a) + (dy*dy)/(b*b);

        if (check >= 1 && !this.reflected) {
            // Reflect! Normal of ellipse at (x,y)
            let nx = (2 * dx) / (a * a);
            let ny = (2 * dy) / (b * b);
            let normal = createVector(nx, ny).normalize();
            
            // R = V - 2(V.N)N
            let dot = this.vel.dot(normal);
            let reflection = p5.Vector.mult(normal, 2 * dot);
            this.vel.sub(reflection);
            
            this.reflected = true;
        }

        if (this.reflected && dist(this.pos.x, this.pos.y, foci[1].x, foci[1].y) < 5) {
            this.alive = false;
        }
        
        if (dist(this.pos.x, this.pos.y, center.x, center.y) > 1000) this.alive = false;
    }

    display() {
        noFill();
        stroke(0, 245, 255, 150);
        strokeWeight(2);
        beginShape();
        for(let p of this.path) vertex(p.x, p.y);
        endShape();
    }
}

function setup() {
    const canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent('canvas-container');
    
    trailBuffer = createGraphics(width, height);
    
    // Initialize Foci
    foci = [
        createVector(width/2 - 150, height/2),
        createVector(width/2 + 150, height/2)
    ];

    // Setup Nav
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelector('.nav-btn.active').classList.remove('active');
            e.target.classList.add('active');
            currentScene = e.target.dataset.scene;
            updateUI();
        });
    });

    updateUI();
}

function draw() {
    background(5, 6, 15);
    
    const center = createVector(width/2, height/2);
    const d = dist(foci[0].x, foci[0].y, foci[1].x, foci[1].y);
    const a = 350; // Major axis half
    const c = d/2;
    const b = Math.sqrt(Math.max(0, a*a - c*c));

    if (currentScene === 'origin') {
        drawOrigin(center, a, b);
    } else if (currentScene === 'reflex') {
        drawReflex(center, a, b);
    } else if (currentScene === 'cosmos') {
        drawCosmos(center, a, b);
    }

    // Glow effect
    drawingContext.shadowBlur = 0;
}

function drawOrigin(center, a, b) {
    // Guidelines
    stroke(255, 255, 255, 20);
    line(center.x - a, center.y, center.x + a, center.y);
    line(center.x, center.y - b, center.x, center.y + b);

    // The Ellipse
    noFill();
    strokeWeight(4);
    stroke(0, 245, 255);
    drawingContext.shadowBlur = 15;
    drawingContext.shadowColor = 'rgba(0, 245, 255, 0.5)';
    ellipse(center.x, center.y, a*2, b*2);
    drawingContext.shadowBlur = 0;

    // Foci
    foci.forEach((f, index) => {
        fill(draggingFocus === index ? 255 : 0, 245, 255);
        noStroke();
        circle(f.x, f.y, 12);
        
        // Label
        fill(255, 100);
        textSize(10);
        textAlign(CENTER);
        text(`FOCUS ${index + 1}`, f.x, f.y + 25);
    });

    // Magic String property visualization
    let angle = atan2(mouseY - center.y, mouseX - center.x);
    let px = center.x + a * cos(angle);
    let py = center.y + b * sin(angle);

    stroke(255, 0, 127, 100);
    strokeWeight(2);
    line(foci[0].x, foci[0].y, px, py);
    line(foci[1].x, foci[1].y, px, py);
    fill(255, 0, 127);
    circle(px, py, 8);

    updateStats(a, b);
}

function drawReflex(center, a, b) {
    noFill();
    stroke(40);
    strokeWeight(1);
    ellipse(center.x, center.y, a*2, b*2);

    fill(0, 245, 255);
    circle(foci[0].x, foci[0].y, 10);
    fill(255, 0, 127);
    circle(foci[1].x, foci[1].y, 10);

    if (frameCount % 10 === 0) {
        photonSystem.push(new Photon(foci[0].x, foci[0].y, random(TWO_PI)));
    }

    for (let i = photonSystem.length - 1; i >= 0; i--) {
        photonSystem[i].update(center, a, b);
        photonSystem[i].display();
        if (!photonSystem[i].alive) photonSystem.splice(i, 1);
    }
}

function drawCosmos(center, a, b) {
    // Starry background
    randomSeed(42);
    for(let i=0; i<100; i++) {
        fill(255, random(100));
        circle(random(width), random(height), random(2));
    }

    // Orbit path
    noFill();
    stroke(100, 100, 150, 50);
    ellipse(center.x, center.y, a*2, b*2);

    // The Sun (at one focus)
    drawingContext.shadowBlur = 30;
    drawingContext.shadowColor = '#ffaa00';
    fill(255, 200, 0);
    circle(foci[0].x, foci[0].y, 40);
    drawingContext.shadowBlur = 0;

    // Kepler's speed logic: v ~ 1/r
    let r = dist(center.x + a * cos(orbitAngle), center.y + b * sin(orbitAngle), foci[0].x, foci[0].y);
    let speed = map(r, a-c, a+c, 0.05, 0.01);
    orbitAngle += speed;

    let ox = center.x + a * cos(orbitAngle);
    let oy = center.y + b * sin(orbitAngle);

    // Planet
    fill(0, 150, 255);
    circle(ox, oy, 15);
    
    // Trail
    trailBuffer.noStroke();
    trailBuffer.fill(0, 150, 255, 10);
    trailBuffer.circle(ox, oy, 10);
    image(trailBuffer, 0, 0);
}

function updateUI() {
    const scene = SCENES[currentScene];
    document.getElementById('scene-title').innerText = scene.title;
    document.getElementById('scene-desc').innerText = scene.desc;
    document.getElementById('info-panel').classList.remove('fade-in');
    void document.getElementById('info-panel').offsetWidth; // Trigger reflow
    document.getElementById('info-panel').classList.add('fade-in');
}

function updateStats(a, b) {
    document.getElementById('stat-eccentricity').innerText = SCENES.origin.eccentricity();
    document.getElementById('stat-area').innerText = (Math.PI * (a/100) * (b/100)).toFixed(2) + " u²";
}

function mousePressed() {
    foci.forEach((f, i) => {
        if (dist(mouseX, mouseY, f.x, f.y) < 20) {
            draggingFocus = i;
        }
    });
}

function mouseDragged() {
    if (draggingFocus !== -1) {
        // Keep within bounds
        foci[draggingFocus].x = mouseX;
        foci[draggingFocus].y = mouseY;
    }
}

function mouseReleased() {
    draggingFocus = -1;
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}
