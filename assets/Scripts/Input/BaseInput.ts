import { _decorator, Component, Vec2, v2 } from 'cc';
const { ccclass } = _decorator;

@ccclass('BaseInput')
export class BaseInput extends Component {

  public getMovement(): Vec2 {
    return v2(0, 0);
  }

  public getLookAt(): Vec2 {
    return v2(0, 0);
  }

  public isFiring(): boolean {
    return false;
  }
}