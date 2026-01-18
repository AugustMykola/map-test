import { Injectable } from '@angular/core';
import * as L from 'leaflet';
import { IWaypoint } from '../../models/IWaypoint';

/**
 * MarkerFactoryService - отвечает за создание Leaflet-иконок для waypoints.
 * Это отделяет логику выбора иконки/изображения от MapService (SRP).
 */
@Injectable({ providedIn: 'root' })
export class MarkerFactoryService {
  createIcon(point: IWaypoint): L.Icon | L.DivIcon | undefined {
    if (point.image) {
      return L.icon({
        iconUrl: point.image,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -28],
      });
    }

    if (point.icon && point.icon !== 'default') {
      const html = `<span class="custom-marker ${point.icon}"></span>`;
      return L.divIcon({
        className: 'custom-div-icon',
        html,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
    }

    return undefined;
  }
}
