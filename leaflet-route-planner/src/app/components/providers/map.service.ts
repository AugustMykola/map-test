import { Injectable } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet-arrowheads';
import { WaypointService } from './waypoint.service';
import { getDirectionText } from '../../helpers/direction-helper';
import { IWaypoint } from '../../models/IWaypoint';
import {
  ContextMenuService,
  ContextMenuSelection,
} from './context-menu.service';
import { MarkerFactoryService } from './marker-factory.service';
import { LineRendererService } from './line-renderer.service';

@Injectable({ providedIn: 'root' })
export class MapService {
  private map!: L.Map;
  private markers: L.Marker[] = [];
  private lines: L.Polyline | null = null;
  private mode: 'route' | 'marker' | 'all' = 'route';

  constructor(
    private waypointService: WaypointService,
    private contextMenu: ContextMenuService,
    private markerFactory: MarkerFactoryService,
    private lineRenderer: LineRendererService,
  ) {
    // subscribe to context menu selection events
    this.contextMenu.select$.subscribe((sel: ContextMenuSelection) => {
      // when user selects a marker type from context menu, add point with that icon
      const point = this.waypointService.add({
        lat: sel.lat,
        lng: sel.lng,
        alt: 0,
        icon: sel.type,
        kind: this.mode === 'marker' ? 'marker' : 'route',
      });
      // If created a visual marker, add it to map; route points are not shown as markers
      if (point.kind === 'marker') {
        this.addMarker(point);
      }
      // respect current mode when updating visuals
      if (this.mode !== 'marker') this.drawLines();
      // if in 'all' mode, ensure route vertex markers are present
      if (this.mode === 'all') this.addRouteVertexMarkers();
      this.updateAllTooltips();
    });
  }

  init(mapId: string): void {
    this.map = L.map(mapId, {
      center: [50.4501, 30.5234],
      zoom: 13,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      if (this.mode === 'route') {
        this.addPoint(e.latlng.lat, e.latlng.lng);
      } else {
        this.addMarkerOnly(e.latlng.lat, e.latlng.lng);
      }
    });

    // right-click (contextmenu) to open marker selection
    // NOTE: do not open context menu while user is in route-building mode
    this.map.on('contextmenu', (e: L.LeafletMouseEvent) => {
      if (this.mode === 'route') {
        // ignore context menu in pure route mode
        return;
      }
      const orig = (e as any).originalEvent as MouseEvent;
      this.contextMenu.open({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
        clientX: orig.clientX,
        clientY: orig.clientY,
      });
    });

    this.loadWaypoints();
  }

  setMode(mode: 'route' | 'marker' | 'all'): void {
    if (this.mode === mode) return;
    const prev = this.mode;
    this.mode = mode;

    if (mode === 'marker') {
      // remove any existing lines
      if (this.lines) {
        this.map.removeLayer(this.lines);
        this.lines = null;
      }
      // remove any route-vertex markers if present
      this.removeRouteVertexMarkers();
    } else if (mode === 'route') {
      // hide route-vertex markers (we don't show vertices in pure route mode)
      this.removeRouteVertexMarkers();
      this.drawLines();
    } else if (mode === 'all') {
      // show both lines and markers for route points
      this.drawLines();
      this.addRouteVertexMarkers();
    }

    // if switching from 'all' to another mode and markers were created for route vertices,
    // they will be removed above
    this.updateAllTooltips();
  }

  getMode(): 'route' | 'marker' | 'all' {
    return this.mode;
  }

  private findMarkerByWaypointId(id: number): L.Marker | undefined {
    return this.markers.find((m) => (m as any)._waypointId === id);
  }

  private addRouteVertexMarkers(): void {
    const routePoints = this.waypointService
      .getAll()
      .filter((p) => p.kind !== 'marker');
    routePoints.forEach((p) => {
      const existing = this.findMarkerByWaypointId(p.id);
      if (!existing) {
        const m = this.addMarker(p);
        (m as any)._isRouteVertex = true;
      }
    });
  }

  private removeRouteVertexMarkers(): void {
    const toRemove = this.markers.filter((m) => (m as any)._isRouteVertex);
    toRemove.forEach((m) => {
      this.map.removeLayer(m);
    });
    this.markers = this.markers.filter((m) => !(m as any)._isRouteVertex);
  }

  destroy(): void {
    this.map.remove();
  }

  reloadFromServer(): void {
    this.waypointService.loadFromServerAndReplace().subscribe({
      next: () => {
        this.loadWaypoints();
      },
      error: (err) =>
        console.error('[MapService] Помилка завантаження з сервера', err),
    });
  }

  private loadWaypoints(): void {
    this.clearMap();
    const waypoints = this.waypointService.getAll();
    // Add visible markers depending on mode: in 'marker' mode only marker-kind; in 'all' mode both
    waypoints.forEach((p) => {
      if (p.kind === 'marker') {
        this.addMarker(p);
      } else if (this.mode === 'all') {
        const m = this.addMarker(p);
        (m as any)._isRouteVertex = true;
      }
    });
    this.drawLines();
    this.updateAllTooltips();
  }

  private clearMap(): void {
    this.markers.forEach((m) => this.map.removeLayer(m));
    this.markers = [];
    if (this.lines) {
      this.map.removeLayer(this.lines);
      this.lines = null;
    }
  }

  private addPoint(lat: number, lng: number): void {
    // Add a route point (not shown as a marker in 'route' mode). Lines will connect route points.
    const point = this.waypointService.add({ lat, lng, alt: 0, kind: 'route' });
    // If user is viewing all, create a visible vertex marker for it
    if (this.mode === 'all') {
      const m = this.addMarker(point);
      (m as any)._isRouteVertex = true;
    }
    this.drawLines();
    this.updateAllTooltips();
  }

  private addMarker(point: IWaypoint): L.Marker {
    // Delegate icon creation to MarkerFactoryService. MapService keeps
    // responsibility for marker lifecycle (events, popups, drag).
    const markerOptions: any = { draggable: true };
    const icon = this.markerFactory.createIcon(point);
    if (icon) markerOptions.icon = icon;

    const marker = L.marker([point.lat, point.lng], markerOptions).addTo(
      this.map,
    );

    // attach waypoint id to marker for future reference
    (marker as any)._waypointId = point.id;

    marker.bindPopup(() => this.getPopupContent(point));
    marker.on('popupopen', () => this.bindPopupEvents(marker, point));
    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      this.waypointService.update(point.id, pos.lat, pos.lng);
      this.drawLines();
      this.updateAllTooltips();
    });

    this.markers.push(marker);
    return marker;
  }

  private addMarkerOnly(lat: number, lng: number): void {
    const point = this.waypointService.add({
      lat,
      lng,
      alt: 0,
      kind: 'marker',
    });
    this.addMarker(point);
    // do not draw lines in marker-only mode, but update tooltips
    this.updateAllTooltips();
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
    // only draw in route mode
    if (this.mode !== 'route') {
      if (this.lines) {
        this.map.removeLayer(this.lines);
        this.lines = null;
      }
      return;
    }

    // remove previous polyline if present
    if (this.lines) {
      this.map.removeLayer(this.lines);
      this.lines = null;
    }

    const routePoints = this.waypointService
      .getAll()
      .filter((p) => p.kind !== 'marker');
    console.debug(
      '[MapService] drawLines mode=',
      this.mode,
      'routePoints=',
      routePoints.length,
    );

    // delegate actual polyline creation to LineRendererService
    this.lines = this.lineRenderer.drawLines(this.map, routePoints);
    if (!this.lines) {
      console.debug(
        '[MapService] drawLines: not enough points to draw (need >1)',
      );
    }
  }

  private updateAllTooltips(): void {
    const waypoints = this.waypointService.getAll();
    const routePoints = waypoints.filter((p) => p.kind !== 'marker');
    this.markers.forEach((marker, i) => {
      const id = (marker as any)._waypointId as number | undefined;
      const point = id ? waypoints.find((p) => p.id === id) : undefined;
      if (!point) return;

      let direction = '';
      if (this.mode === 'route' && point.kind !== 'marker') {
        const idx = routePoints.findIndex((r) => r.id === point.id);
        const next = idx !== -1 ? routePoints[idx + 1] : undefined;
        if (next) direction = getDirectionText(point, next);
      }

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
        className: 'waypoint-tooltip',
      });
    });
  }
}
