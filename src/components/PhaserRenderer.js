import Phaser from "phaser";
import * as Colyseus from "colyseus.js";

class Example extends Phaser.Scene {
  room;
  balloons = {};
  interpolationFrames = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
  updateInterval = 50; // in ms

  constructor() {
    super();
  }

  preload() {
    this.load.path = "assets/";

    this.load.image("redBalloon", "img/balloons/red_balloon.png");
    // this.load.image("cat2", "cat2.png");
    // this.load.image("cat3", "cat3.png");
    // this.load.image("cat4", "cat4.png");
  }

  async create() {
    // const balloonSprite = this.add.sprite(100, 100, "redBalloon");
    // balloonSprite.setScale(0.1);
    // balloonSprite.setName("redBalloon");
    // this.balloons["redBalloon"] = balloonSprite;

    const gameClient = new Colyseus.Client("ws://localhost:2567");
    this.room = await gameClient.joinOrCreate("state_handler");

    // Set up Balloon Stuff
    this.room.state.balloons.onAdd = (balloon, sessionId) => {
      const balloonSprite = this.add.sprite(balloon.x, balloon.y, "redBalloon");
      balloonSprite.setScale(0.05);

      // Register the on changes
      balloon.onChange = (changes, update) => {
        changes.map((change) => {
          if (change.field == "x") {
            this.interpolatePosition(0, balloonSprite, change, "x");
          }

          if (change.field == "y") {
            this.interpolatePosition(0, balloonSprite, change, "y");
          }
        });

        // const iX = Phaser.Math.Interpolation.Linear()
        // con

        // balloonSprite.setX(balloon.x);
        // balloonSprite.setY(balloon.y);
      };
    };
  }

  interpolatePosition(posNumber, balloonSprite, change, field) {
    if (posNumber == this.interpolationFrames.length) {
      return;
    }

    console.log("Change", change);
    const previous = change.previousValue;
    const current = change.value;

    console.log(
      "Prev current",
      previous,
      current,
      this.interpolationFrames[posNumber]
    );

    const interpolation = Phaser.Math.Interpolation.Linear(
      [current, previous],
      this.interpolationFrames[posNumber]
    );

    console.log("Interpolating", interpolation);

    field == "x"
      ? balloonSprite.setX(interpolation)
      : balloonSprite.setY(interpolation);

    setTimeout(() => {
      this.interpolatePosition(posNumber + 1, balloonSprite, change, field);
    }, this.updateInterval / this.interpolationFrames.length);
  }

  moveBaloon(balloonName) {
    const balloon = this.balloons[balloonName];
    balloon.setX(400);
  }
}

const config = {
  type: Phaser.AUTO,
  parent: "phaser-example",
  width: 600,
  height: 600,
  backgroundColor: "#fbf0e4",
  scene: [Example],
  pixelArt: true,
};

const game = new Phaser.Game(config);
const scene = game.scene.getScene();

setTimeout(() => {
  console.log("Moving ballooon");
  console.log(game);
  scene.moveBaloon("redBalloon");
}, 500);

export default game;
