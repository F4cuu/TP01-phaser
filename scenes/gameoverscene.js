
export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super("game-over-scene");
  }

  init(data) {
    this.victoria = data.victoria;
    this.puntosFinales = data.puntosFinales;
  }

  create() {
    const colorPrincipal = this.victoria ? 0x00ff88 : 0xff3333; 
    const colorSecundario = this.victoria ? 0x003311 : 0x330000;
    const stringColor = this.victoria ? "#00ff88" : "#ff3333";
    const tituloTexto = this.victoria ? "¡VICTORIA!" : "FIN DEL JUEGO";
    const mensajeSubtitulo = this.victoria 
      ? "¡Excelente trabajo, superaste la meta!" 
      : "Te quedaste sin tiempo. Volvé a intentarlo.";

    this.add.rectangle(400, 300, 800, 600, 0x0a0a0c);
    
    const panelFondo = this.add.graphics();
    panelFondo.fillStyle(colorSecundario, 0.3);
    panelFondo.fillRoundedRect(150, 80, 500, 440, 16);
    panelFondo.lineStyle(2, colorPrincipal, 0.8);
    panelFondo.strokeRoundedRect(150, 80, 500, 440, 16);

    this.add
      .text(400, 160, tituloTexto, {
        fontSize: "56px",
        fontFamily: "Arial Black, Impact, sans-serif",
        fill: stringColor,
        align: "center"
      })
      .setOrigin(0.5)
      .setShadow(0, 4, "#000000", 8, true, true);

    this.add
      .text(400, 230, mensajeSubtitulo, {
        fontSize: "18px",
        fontFamily: "Arial, sans-serif",
        fill: "#888899",
        align: "center"
      })
      .setOrigin(0.5);

    const marcadorGrafico = this.add.graphics();
    marcadorGrafico.fillStyle(0x000000, 0.6);
    marcadorGrafico.fillRoundedRect(250, 280, 300, 90, 8);
    marcadorGrafico.lineStyle(1, 0x444455, 1);
    marcadorGrafico.strokeRoundedRect(250, 280, 300, 90, 8);

    this.add
      .text(400, 310, "PUNTOS OBTENIDOS", {
        fontSize: "14px",
        fontFamily: "Arial, sans-serif",
        fill: "#aaaaaa",
        letterSpacing: 2
      })
      .setOrigin(0.5);

    this.add
      .text(400, 345, `${this.puntosFinales} pts`, {
        fontSize: "36px",
        fontFamily: "Arial Black, sans-serif",
        fill: "#ffffff"
      })
      .setOrigin(0.5);

    const textoReiniciar = this.add
      .text(400, 460, "PRESIONÁ ESPACIO PARA REINICIAR", {
        fontSize: "16px",
        fontFamily: "Courier New, monospace",
        fill: "#ffffff",
        fontWeight: "bold"
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: textoReiniciar,
      alpha: 0.3,
      duration: 800,
      yoyo: true,
      loop: -1
    });

    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  update() {
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.scene.start("hello-world");
    }
  }
}