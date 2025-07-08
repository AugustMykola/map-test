import { IWaypoint } from "../models/IWaypoint";

export function getDirectionText(startPoint: IWaypoint, endPoint: IWaypoint): string {
  const dx = endPoint.lng - startPoint.lng;
  const dy = endPoint.lat - startPoint.lat;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  switch (true) {
    case angle >= -22.5 && angle < 22.5:
      return 'Схід';
    case angle >= 22.5 && angle < 67.5:
      return 'Південний схід';
    case angle >= 67.5 && angle < 112.5:
      return 'Південь';
    case angle >= 112.5 && angle < 157.5:
      return 'Південний захід';
    case angle >= 157.5 || angle < -157.5:
      return 'Захід';
    case angle >= -157.5 && angle < -112.5:
      return 'Північний захід';
    case angle >= -112.5 && angle < -67.5:
      return 'Північ';
    case angle >= -67.5 && angle < -22.5:
      return 'Північний схід';
    default:
      return '';
  }
}

