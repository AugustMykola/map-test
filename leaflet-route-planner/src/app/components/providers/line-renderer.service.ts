import { Injectable } from '@angular/core';
import * as L from 'leaflet';
import { IWaypoint } from '../../models/IWaypoint';

@Injectable({ providedIn: 'root' })
export class LineRendererService {
  /**
   * Создаёт и добавляет полилинию на карту по переданным точкам.
   * Возвращает созданную полилинию или null если недостаточно точек.
   */
  drawLines(map: L.Map, points: IWaypoint[]): L.Polyline | null {
    if (!map) return null;
    const latlngs = points.map((p) => [p.lat, p.lng]) as [number, number][];
    if (latlngs.length <= 1) return null;

    const poly = L.polyline(latlngs, { color: 'blue' }).addTo(map);

    // try to apply arrowheads if plugin available
    try {
      if ((poly as any).arrowheads) {
        (poly as any).arrowheads({
          size: '15px',
          frequency: 'allvertices',
          yawn: 60,
        });
        if ((poly as any).redraw) (poly as any).redraw();
      }
    } catch (err) {
      // swallow - plugin may not be present in some environments
      console.warn('[LineRenderer] arrowheads plugin failed', err);
    }

    return poly;
  }
}
