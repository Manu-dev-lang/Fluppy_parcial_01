class GameOver extends Phaser.Scene{

    constructor(){
        super("GameOver");
    }

create(data){

let ancho = this.scale.width;
let alto = this.scale.height;

this.add.image(ancho / 2, alto / 2,"fondo")
.setDisplaySize(this.scale.width,this.scale.height);

this.add.text(ancho / 2, alto * 0.24,"Fallaste, Reintentalo \nSi Puedes",{
    fontSize:"26px",
    fill:"#8e92ff",
        fontStyle: "bold",
        stroke: "#0003a1",
        strokeThickness: 2,
    backgroundColor: "rgba(26, 158, 0, 0.5)"
}).setOrigin(0.5);

this.add.text(ancho / 2, alto * 0.10,"Puntaje: " + data.puntos,{ 
    fontSize:"30px",
    fill:"#e0ff8b",
        fontStyle: "bold",
        stroke: "#ffee0544",
        strokeThickness: 4,
    backgroundColor: "rgba(0, 0, 0, 0.5)"
}).setOrigin(0.5);

this.add.text(ancho / 2, alto * 0.60,"Revive a Fluppy \ntoca aqui",{
    fontSize:"20px",
    fill:"#fbff00",
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 6,
        backgroundColor: "rgba(255, 255, 255, 0.5)"
}).setOrigin(0.5);

this.input.once("pointerdown",()=>{   
         this.scene.start("Juego");
        });
    }
}