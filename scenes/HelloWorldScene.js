// URL to explain PHASER scene: https://rexrainbow.github.io/phaser3-rex-notes/docs/site/scene/

export default class HelloWorldScene extends Phaser.Scene {
  constructor() {
    super("hello-world");
  }

  init() {}

  preload() {
    this.load.image("sky", "./public/assets/space3.png");
    this.load.image("logo", "./public/assets/phaser3-logo.png");
    this.load.image("red", "./public/assets/particles/red.png");
  }

  create() {
    this.add.image(400, 300, "sky");

    this.plataformas = this.physics.add.staticGroup();

    const suelo = this.add.rectangle(400, 580, 800, 40, 0xffffff);
    this.plataformas.add(suelo);

    const plataforma1 = this.add.rectangle(600, 400, 200, 20, 0xffffff);
    const plataforma2 = this.add.rectangle(200, 300, 200, 20, 0xffffff);
    this.plataformas.add(plataforma1);
    this.plataformas.add(plataforma2);

    const radioPersonaje = 20;
    const personajeCirculo = this.add.circle(400, 100, radioPersonaje, 0x0000ff);
    
    this.physics.add.existing(personajeCirculo, false);
    personajeCirculo.body.setCircle(radioPersonaje);

    personajeCirculo.body.setBounce(0.1, 0.1);
    personajeCirculo.body.setCollideWorldBounds(true);

    this.player = personajeCirculo;

    this.physics.add.collider(this.player, this.plataformas);

    this.itemsGrupo = this.physics.add.group();

    this.physics.add.collider(this.itemsGrupo, this.plataformas, this.manejarReboteItem, null, this);
    this.physics.add.overlap(this.player, this.itemsGrupo, this.recolectarItem, null, this);

    this.cursors = this.input.keyboard.createCursorKeys();

    this.inventarioItems = [];

    this.juegoTerminado = false;

    this.puntaje = 0;
    this.puntajeTexto = this.add.text(16, 50, `Score: ${this.puntaje}`, {
      fontSize: "32px",
      fill: "#ffffff",
    }).setScrollFactor(0).setDepth(10);

    this.contadorItemsTexto = this.add.text(16, 85, "C: 0 | T: 0 | R: 0", {
      fontSize: "20px",
      fill: "#ffff00",
    }).setScrollFactor(0).setDepth(10);

    this.initialTime = 60;
    this.timerText = this.add
      .text(16, 16, `Time: ${this.initialTime}`, {
        fontSize: "32px",
        fill: "#ffffff",
      })
      .setScrollFactor(0)
      .setDepth(10);

    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.onSecond,
      callbackScope: this,
      loop: true,
    });

    this.creadorItemsEvent = this.time.addEvent({
      delay: 1000,
      callback: this.crearItemAleatorio,
      callbackScope: this,
      loop: true,
    });
  }

  update() {
    if (this.initialTime <= 0 || this.juegoTerminado) {
      return; 
    }

    if (this.cursors.left.isDown) {
      this.player.body.setVelocityX(-200);
    } else if (this.cursors.right.isDown) {
      this.player.body.setVelocityX(200);
    } else {
      this.player.body.setVelocityX(0);
    }

    if (this.cursors.up.isDown && this.player.body.touching.down) {
      this.player.body.setVelocityY(-470); 
    }
  }

  crearItemAleatorio() {
    if (this.initialTime <= 0 || this.juegoTerminado) return;

    const posicionX = Phaser.Math.Between(50, 750);
    const tipoItem = Phaser.Math.Between(1, 3);
    const puntosAleatorios = Phaser.Math.Between(10, 25);
    
    let objetoVisual;
    let nombreTipo;

    if (tipoItem === 1) {
      objetoVisual = this.add.rectangle(posicionX, 0, 30, 30, 0xff0000);
      nombreTipo = "cuadrado";
    } else if (tipoItem === 2) {
      objetoVisual = this.add.rectangle(posicionX, 0, 25, 25, 0x00ffff);
      objetoVisual.setRotation(Phaser.Math.DegToRad(45));
      nombreTipo = "rombo";
    } else {
      objetoVisual = this.add.triangle(posicionX, 0, 0, 30, 15, 0, 30, 30, 0x00ff00);
      nombreTipo = "triangulo";
    }

    this.physics.add.existing(objetoVisual, false);
    this.itemsGrupo.add(objetoVisual);
    
    objetoVisual.body.setBounce(0.3, 0.3);
    objetoVisual.body.setCollideWorldBounds(true);
    
    objetoVisual.valorPuntos = puntosAleatorios;
    objetoVisual.tipoNombre = nombreTipo;
  }

  manejarReboteItem(itemObjeto) {
    if (itemObjeto.body.blocked.down || itemObjeto.body.touching.down) {
      itemObjeto.valorPuntos -= 5;
      if (itemObjeto.valorPuntos <= 0) {
        itemObjeto.destroy();
      }
    }
  }

  recolectarItem(jugadorObjeto, itemObjeto) {
    this.puntaje += itemObjeto.valorPuntos;
    this.puntajeTexto.setText(`Score: ${this.puntaje}`);

    this.inventarioItems.push(itemObjeto.tipoNombre);

    itemObjeto.destroy();

    this.verificarCondicionVictoria();
  }

  verificarCondicionVictoria() {
    let cuentaCuadrados = 0;
    let cuentaTriangulos = 0;
    let cuentaRombos = 0;

    for (let i = 0; i < this.inventarioItems.length; i++) {
      if (this.inventarioItems[i] === "cuadrado") cuentaCuadrados++;
      if (this.inventarioItems[i] === "triangulo") cuentaTriangulos++;
      if (this.inventarioItems[i] === "rombo") cuentaRombos++;
    }

    this.contadorItemsTexto.setText(`C: ${cuentaCuadrados} | T: ${cuentaTriangulos} | R: ${cuentaRombos}`);

    const recolectoDosDeCadaUno = cuentaCuadrados >= 2 && cuentaTriangulos >= 2 && cuentaRombos >= 2;

    if (recolectoDosDeCadaUno) {
      this.gameWin();
    }
  }

  onSecond() {
    if (this.juegoTerminado) return;

    this.initialTime -= 1;
    if (this.initialTime < 0) this.initialTime = 0;
    this.timerText.setText(`Time: ${this.initialTime}`);

    if (this.initialTime <= 0) {
      this.gameOver();
    }
  }

  gameWin() {
    this.juegoTerminado = true;

    if (this.timerEvent) this.timerEvent.remove(false);
    if (this.creadorItemsEvent) this.creadorItemsEvent.remove(false);

    if (this.physics && this.physics.world) {
      this.physics.pause();
    }

    if (this.player && this.player.setFillStyle) {
      this.player.setFillStyle(0x00ff00);
    }

    this.add
      .text(this.cameras.main.width / 2, this.cameras.main.height / 2, "¡GANASTE!", {
        fontSize: "64px",
        fill: "#00ff00",
        stroke: "#000",
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(20);
  }

  gameOver() {
    this.juegoTerminado = true;

    if (this.timerEvent) this.timerEvent.remove(false);
    if (this.creadorItemsEvent) this.creadorItemsEvent.remove(false);

    if (this.physics && this.physics.world) {
      this.physics.pause();
    }
    
    if (this.player && this.player.setFillStyle) {
      this.player.setFillStyle(0xff0000);
    }

    this.add
      .text(this.cameras.main.width / 2, this.cameras.main.height / 2, "GAME OVER", {
        fontSize: "64px",
        fill: "#ff0000",
        stroke: "#000",
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(20);
  }
}