import { _decorator, Component, director } from 'cc';

const { ccclass } = _decorator;

@ccclass('GameMenu')
export class GameMenu extends Component {

  public onStartGame() {
    director.loadScene("Game", (err) => {
      if (err) {
        console.error("Failed to load scene: " + err);
      }
    });
  }

  public onRestartGame() {
    director.loadScene("Game", (err) => {
      if (err) {
        console.error("Failed to load scene: " + err);
      }
    });
  }

  public backToMenu() {
    director.loadScene("Menu", (err) => {
      if (err) {
        console.error("Failed to load scene: " + err);
      }
    });
  }

  public onExitGame() {
    director.end();
  }
}