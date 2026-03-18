class Inicio extends Phaser.Scene{

constructor(){
super("Inicio");
}

preload(){
    this.load.image("fondo","fondo.png");
    this.load.image("bird","bird1.png");
    this.load.image("pipe","pipe.png");
    this.load.image("suelo","suelo.png");

}

create(){

this.add.image(this.scale.width / 2,this.scale.height / 2 ,"fondo")
.setDisplaySize(this.scale.width,this.scale.height);

this.add.text(10,200,"El pinguino que \nvuela",{
    fontSize:"35px",
    fill:"#ffb4f5",
        fontStyle: "bold",
        stroke: "#b42828",
        strokeThickness: 2,
    backgroundColor: "rgba(5, 27, 170, 0.5)"
});
    let boton = this.add.text(
        this.scale.width / 2,
        this.scale.height / 2 + 180,
        "Jugar",
            {
                fontSize: "32px",
                color: "#5900ff",
                backgroundColor: "#00ff95a6",
                stroke: "#ffffff",
                fontStyle: "bold",
                strokeThickness: 3,
                padding: { x: 20, y: 10 }
            }
        ).setOrigin(0.5);

        boton.setInteractive();
        boton.on("pointerdown", () => {
            this.scene.start("Juego");
        });
    }
}