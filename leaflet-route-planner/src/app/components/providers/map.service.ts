import { Injectable } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet-arrowheads';
import { WaypointService } from './waypoint.service';
import { getDirectionText } from '../../helpers/direction-helper';
import { IWaypoint } from '../../models/IWaypoint';

@Injectable({ providedIn: 'root' })
export class MapService {
  private map!: L.Map;
  private markers: L.Marker[] = [];
  private lines: L.Polyline | null = null;

  constructor(private waypointService: WaypointService) {}

  init(mapId: string): void {
    this.map = L.map(mapId, {
      center: [50.4501, 30.5234],
      zoom: 13
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.addPoint(e.latlng.lat, e.latlng.lng);
    });

    this.loadWaypoints();
  }

  destroy(): void {
    this.map.remove();
  }

  reloadFromServer(): void {
    this.waypointService.loadFromServerAndReplace().subscribe({
      next: () => {
        this.loadWaypoints()
      },
      error: err => console.error('[MapService] Помилка завантаження з сервера', err)
    });
  }

  private loadWaypoints(): void {
    this.clearMap();
    const waypoints = this.waypointService.getAll();
    waypoints.forEach(p => this.addMarker(p));
    this.drawLines();
    this.updateAllTooltips();
  }

  private clearMap(): void {
    this.markers.forEach(m => this.map.removeLayer(m));
    this.markers = [];
    if (this.lines) {
      this.map.removeLayer(this.lines);
      this.lines = null;
    }
  }

  private addPoint(lat: number, lng: number): void {
    const point = this.waypointService.add({ lat, lng, alt: 0 });
    this.addMarker(point);
    this.drawLines();
    this.updateAllTooltips();
  }

  private addMarker(point: IWaypoint): void {
    const marker = L.marker([point.lat, point.lng], { draggable: true }).addTo(this.map);

    marker.bindPopup(() => this.getPopupContent(point));
    marker.on('popupopen', () => this.bindPopupEvents(marker, point));
    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      this.waypointService.update(point.id, pos.lat, pos.lng);
      this.drawLines();
      this.updateAllTooltips();
    });

    this.markers.push(marker);
  }

  private bindPopupEvents(marker: L.Marker, point: IWaypoint): void {
    const popupElement = marker.getPopup()?.getElement();
    if (!popupElement) return;

    const input = popupElement.querySelector('.alt-input') as HTMLInputElement;
    const btn = popupElement.querySelector('.delete-btn') as HTMLButtonElement;

    input?.addEventListener('change', () => {
      const newAltitude = parseFloat(input.value);
      if (!isNaN(newAltitude)) {
        this.waypointService.updateAltitude(point.id, newAltitude);
      }
    });

    btn?.addEventListener('click', () => {
      this.waypointService.remove(point.id);
      this.loadWaypoints();
      this.map.closePopup();
    });
  }

  private getPopupContent(point: IWaypoint): string {
    return `
      <div class="popup-content">
        <strong>Точка №${point.id}</strong><br/>
        <label>Висота:</label>
        <input type="number" value="${point.alt}" class="alt-input" style="width: 60px;" /><br/>
        <button class="delete-btn"
          style="margin-top: 6px; background: #dc3545; color: white; border: none; padding: 4px 8px; border-radius: 4px;">
          🗑 Видалити
        </button>
      </div>
    `;
  }

  private drawLines(): void {
    if (this.lines) this.map.removeLayer(this.lines);

    const latlngs = this.waypointService.getAll().map(p => [p.lat, p.lng]) as [number, number][];
    if (latlngs.length > 1) {
      this.lines = L.polyline(latlngs, { color: 'blue' }).addTo(this.map);
      requestAnimationFrame(() => {
        (this.lines as any).arrowheads({
          size: '15px',
          frequency: 'allvertices',
          yawn: 60
        });
        (this.lines as any).redraw();
      });
    }
  }

  private updateAllTooltips(): void {
    const waypoints = this.waypointService.getAll();
    this.markers.forEach((marker, i) => {
      const point = waypoints[i];
      const next = waypoints[i + 1];
      const direction = next ? getDirectionText(point, next) : '';

      const tooltipContent = `
        <strong>Точка №${point.id}</strong><br/>
        Широта: ${point.lat.toFixed(5)}<br/>
        Довгота: ${point.lng.toFixed(5)}<br/>
        ${direction ? `Напрямок: ${direction}` : ''}
      `;

      marker.unbindTooltip();
      marker.bindTooltip(tooltipContent, {
        permanent: false,
        direction: 'top',
        offset: L.point(0, -10),
        className: 'waypoint-tooltip'
      });
    });
  }
}
