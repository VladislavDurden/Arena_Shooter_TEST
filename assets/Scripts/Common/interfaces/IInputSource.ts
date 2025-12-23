import { Vec2 } from 'cc';

export interface IInputSource {
  getMovement(): Vec2;
  getLookAt(): Vec2;
  isFiring(): boolean;
}