class Juego extends Phaser.Scene {
    constructor() {
        super("Juego");
    }

    create() {
        // ---------------- PANTALLA Y DIMENSIONES ----------------
        this.ancho = this.scale.width;
        this.alto = this.scale.height;

        // ---------------- VARIABLES DE VELOCIDAD ----------------
        this.velocidadFondo = 0.5;
        this.velocidadSuelo = 3;
        this.velocidadPipes = -200;

        // ---------------- FONDO Y SUELO INFINITOS ----------------
        this.fondo = this.add.tileSprite(this.ancho / 2, this.alto / 2, this.ancho, this.alto, "fondo");
        this.suelo = this.add.tileSprite(this.ancho / 2, this.alto - 40, this.ancho, 80, "suelo");
        this.physics.add.existing(this.suelo, true);
        this.suelo.body.setSize(this.ancho, 40);
        this.suelo.body.setOffset(0, 40);

        // ---------------- BIRD (JUGADOR) ----------------
        this.bird = this.physics.add.sprite(100, this.alto / 2, "bird").setScale(0.40);
        this.bird.body.gravity.y = 900;
        this.bird.setDepth(2);

        // Animación de alas
        this.tweens.add({
            targets: this.bird,
            scaleY: 0.35,
            duration: 150,
            yoyo: true,
            loop: -1
        });

        // Ajuste de colisión para que no sea un cuadrado
        this.bird.body.setSize(this.bird.width * 0.6, this.bird.height * 0.6);

        // ---------------- GRUPO DE TUBOS ----------------
        this.pipes = this.physics.add.group();

        // ---------------- MARCADOR DE PUNTOS ----------------
        this.puntos = 0;
        this.textoPuntos = this.add.text(20, 20, "0", {
            fontSize: "40px",
            fill: "#c07cff",
            fontStyle: "bold",
            stroke: "#c300ff98",
            strokeThickness: 4
        });
        this.textoPuntos.setDepth(3);

        // ---------------- CONTROLES ----------------
        this.input.on("pointerdown", this.saltar, this);
        this.input.keyboard.on("keydown-SPACE", this.saltar, this);

        // ---------------- GENERADOR DE TUBOS ----------------
        this.generadorTubos = this.time.addEvent({
            delay: 2500,
            callback: this.crearTubos,
            callbackScope: this,
            loop: true
        });

        // ---------------- COLISIONES ----------------
        this.physics.add.collider(this.bird, this.pipes, this.gameOver, null, this);
        this.physics.add.collider(this.bird, this.suelo, this.gameOver, null, this);

        // ---------------- PODER ESPECIAL ----------------
        // Timer para las estelas azules
        this.timerEstelas = this.time.addEvent({
            delay: 60,
            callback: this.crearFotograma,
            callbackScope: this,
            loop: true,
            paused: true
        });

        // Ciclo de activación: Se activa a los 2s para probar, luego cada 15s
        this.time.delayedCall(2000, this.activarPoder, [], this);
        this.time.addEvent({
        delay: 15000,
        callback: this.activarPoder,
        callbackScope: this,
        loop: true
        });
    }

    update() {
        if (!this.bird.active) return;

        // Movimiento infinito de texturas
        this.fondo.tilePositionX += this.velocidadFondo;
        this.suelo.tilePositionX += this.velocidadSuelo;

        // Rotación según caída
        if (this.bird.body.velocity.y < 0) {
            this.bird.angle = -20;
        } else {
            this.bird.angle = 10;
        }

        this.verificarCaida();
        this.verificarPuntos();
    }

    saltar() {
        this.bird.setVelocityY(-350);
    }

    crearTubos() {
        let espacio = 150;
        let posicion = Phaser.Math.Between(this.alto * 0.3, this.alto * 0.7);

        // Tubo Superior
        let arriba = this.pipes.create(this.ancho, posicion - espacio, "pipe");
        arriba.setOrigin(0, 1);
        arriba.body.allowGravity = false;
        arriba.setVelocityX(this.velocidadPipes);
        arriba.setData("tipo", "arriba");
        arriba.setData("pasado", false);

        // Tubo Inferior
        let abajo = this.pipes.create(this.ancho, posicion, "pipe");
        abajo.setOrigin(0, 0);
        abajo.body.allowGravity = false;
        abajo.setVelocityX(this.velocidadPipes);
        abajo.setData("tipo", "abajo");

        // Limpieza de memoria
        this.pipes.getChildren().forEach(pipe => {
            if (pipe.x < -100) { pipe.destroy(); }
        });
    }

    activarPoder() {
        if (!this.bird.active) return;

        console.log("¡Técnica de Proyección Activada!");
        
        // Aumento de velocidad general
        this.velocidadFondo = 3;
        this.velocidadSuelo = 8;
        this.velocidadPipes = -450;

        // Actualizar tubos actuales y frecuencia de nuevos tubos
        this.pipes.getChildren().forEach(p => p.setVelocityX(this.velocidadPipes));
        if (this.generadorTubos) this.generadorTubos.delay = 1000;

        // Efectos visuales de Naoya
        this.timerEstelas.paused = false;
        this.bird.setTint(0x00aaff); 

        // Duración del poder: 5 segundos
        this.time.delayedCall(5000, this.desactivarPoder, [], this);
    }

    desactivarPoder() {
        this.velocidadFondo = 0.5;
        this.velocidadSuelo = 3;
        this.velocidadPipes = -200;

        this.pipes.getChildren().forEach(p => p.setVelocityX(this.velocidadPipes));
        if (this.generadorTubos) this.generadorTubos.delay = 2500;

        this.timerEstelas.paused = true;
        this.bird.clearTint();
    }

    crearFotograma() {
        // Crea las estelas azuladas
        let fantasma = this.add.sprite(this.bird.x, this.bird.y, "bird")
            .setScale(0.40)
            .setAlpha(0.7)
            .setTint(0x00aaff)
            .setDepth(1);

        this.tweens.add({
            targets: fantasma,
            alpha: 0,
            x: fantasma.x - 40,
            duration: 300,
            onComplete: () => { fantasma.destroy(); }
        });
    }

    verificarPuntos() {
        this.pipes.getChildren().forEach(pipe => {
            if (pipe.getData("tipo") == "arriba") {
                if (pipe.x < this.bird.x && !pipe.getData("pasado")) {
                    pipe.setData("pasado", true);
                    this.puntos++;
                    this.textoPuntos.setText(this.puntos);
                }
            }
        });
    }

    verificarCaida() {
        if (this.bird.y > this.alto || this.bird.y < 0) {
            this.gameOver();
        }
    }

    gameOver() {
        this.scene.start("GameOver", { puntos: this.puntos });
    }
}