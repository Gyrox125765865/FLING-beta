const config = {
    type: Phaser.AUTO,
    width: 1000,
    height: 600,
    backgroundColor: "#2ecc71",
    physics: {
        default: "matter",
        matter: {
            gravity: { y: 1 },
            debug: false
        }
    },
    scene: {
        create,
        update
    }
};


new Phaser.Game(config);


let player, ball;
let playerSprite, ballSprite;
let slingLine;
let isDragging = false;
let dragStart = null;


let leftGoalZone, rightGoalZone;
let leftScore = 0;
let rightScore = 0;
let scoreText;
let goalCooldown = false;


function create() {
    const { width, height } = this.scale;


    // === INVISIBLE ARENA BARRIERS ===
    this.matter.add.rectangle(width / 2, height, width, 40, { isStatic: true }); // floor
    this.matter.add.rectangle(width / 2, 0, width, 40, { isStatic: true }); // ceiling
    this.matter.add.rectangle(0, height / 2, 40, height, { isStatic: true }); // left wall
    this.matter.add.rectangle(width, height / 2, 40, height, { isStatic: true }); // right wall


    // === SIDE GOAL OPENINGS ===


    const goalHeight = 200;
    const goalY = height - goalHeight / 2 - 20;


    // Goal visuals (semi-transparent)
    this.add.rectangle(60, goalY, 80, goalHeight, 0xffffff).setAlpha(0.2);
    this.add.rectangle(width - 60, goalY, 80, goalHeight, 0xffffff).setAlpha(0.2);


    // Goal sensors
    leftGoalZone = this.matter.add.rectangle(60, goalY, 80, goalHeight, {
        isStatic: true,
        isSensor: true,
        label: "leftGoal"
    });


    rightGoalZone = this.matter.add.rectangle(width - 60, goalY, 80, goalHeight, {
        isStatic: true,
        isSensor: true,
        label: "rightGoal"
    });


    // Player physics
    player = this.matter.add.circle(250, height - 120, 25, {
        restitution: 0.6,
        frictionAir: 0.02
    });


    playerSprite = this.add.circle(250, height - 120, 25, 0x3498db);


    // Ball physics
    ball = this.matter.add.circle(width / 2, height - 120, 18, {
        restitution: 0.8,
        frictionAir: 0.01
    });


    ballSprite = this.add.circle(width / 2, height - 120, 18, 0xffffff);


    slingLine = this.add.graphics();


    scoreText = this.add.text(width / 2, 30, "0 : 0", {
        fontSize: "32px",
        color: "#ffffff"
    }).setOrigin(0.5);


    // === FLING INPUT ===
    this.input.on("pointerdown", (pointer) => {
        const dist = Phaser.Math.Distance.Between(
            pointer.x,
            pointer.y,
            player.position.x,
            player.position.y
        );


        if (dist < 30) {
            isDragging = true;
            dragStart = { x: player.position.x, y: player.position.y };
        }
    });


    this.input.on("pointerup", (pointer) => {
        if (!isDragging) return;


        let dx = dragStart.x - pointer.x;
        let dy = dragStart.y - pointer.y;


        const maxPull = 150;
        const distance = Math.sqrt(dx * dx + dy * dy);


        if (distance > maxPull) {
            const scale = maxPull / distance;
            dx *= scale;
            dy *= scale;
        }


        const forceScale = 0.008;


        this.matter.body.applyForce(player, player.position, {
            x: dx * forceScale,
            y: dy * forceScale
        });


        isDragging = false;
        slingLine.clear();
    });


    // === GOAL COLLISION ===
    this.matter.world.on("collisionstart", (event) => {
        event.pairs.forEach((pair) => {


            if (goalCooldown) return;


            const bodyA = pair.bodyA;
            const bodyB = pair.bodyB;


            if (
                (bodyA === ball && bodyB.label === "leftGoal") ||
                (bodyB === ball && bodyA.label === "leftGoal")
            ) {
                rightScore++;
                scoreGoal(this);
            }


            if (
                (bodyA === ball && bodyB.label === "rightGoal") ||
                (bodyB === ball && bodyA.label === "rightGoal")
            ) {
                leftScore++;
                scoreGoal(this);
            }
        });
    });
}


function update() {
    playerSprite.setPosition(player.position.x, player.position.y);
    ballSprite.setPosition(ball.position.x, ball.position.y);


    if (isDragging) {
        const pointer = this.input.activePointer;


        slingLine.clear();
        slingLine.lineStyle(3, 0xffffff);
        slingLine.beginPath();
        slingLine.moveTo(player.position.x, player.position.y);
        slingLine.lineTo(pointer.x, pointer.y);
        slingLine.strokePath();
    }
}


function scoreGoal(scene) {
    goalCooldown = true;


    scoreText.setText(leftScore + " : " + rightScore);


    const { width, height } = scene.scale;


    scene.matter.body.setPosition(player, { x: 250, y: height - 120 });
    scene.matter.body.setVelocity(player, { x: 0, y: 0 });


    scene.matter.body.setPosition(ball, { x: width / 2, y: height - 120 });
    scene.matter.body.setVelocity(ball, { x: 0, y: 0 });


    scene.time.delayedCall(1000, () => {
        goalCooldown = false;
    });
}

















