import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { IWaypoint } from '../../models/IWaypoint';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class WaypointService {
  private waypoints: IWaypoint[] = [];
  private nextId = 1;

  constructor(private api: ApiService) {}

  getAll(): IWaypoint[] {
    return [...this.waypoints];
  }

  add(data: Omit<IWaypoint, 'id'>): IWaypoint {
    const newPoint: IWaypoint = { id: this.nextId++, ...data };
    this.waypoints.push(newPoint);
    this.syncWithServer();
    return newPoint;
  }

  update(id: number, lat: number, lng: number): void {
    const point = this.waypoints.find(p => p.id === id);
    if (point) {
      point.lat = lat;
      point.lng = lng;
      this.syncWithServer();
    }
  }

  updateAltitude(id: number, altitude: number): void {
    const point = this.waypoints.find(p => p.id === id);
    if (point) {
      point.alt = altitude;
      this.syncWithServer();
    }
  }

  remove(id: number): void {
    const index = this.waypoints.findIndex(p => p.id === id);
    if (index !== -1) {
      this.waypoints.splice(index, 1);
      this.waypoints.forEach((p, i) => (p.id = i + 1));
      this.nextId = this.waypoints.length + 1;
      this.syncWithServer();
    }
  }

  loadFromServerAndReplace(): Observable<IWaypoint[]> {
    return this.api.getWaypoints().pipe(
      tap(data => this.replaceAll(data)),
      tap(data =>         console.log('[WaypointService] Отримано з сервера:'))
    );
  }

  private replaceAll(points: IWaypoint[]): void {
    this.waypoints = points.map((p, i) => ({ ...p, id: i + 1 }));
    this.nextId = this.waypoints.length + 1;
  }

  private syncWithServer(): void {
    this.api.saveWaypoints(this.waypoints).subscribe({
      next: () => console.log('[SYNC] Збережено на сервер'),
      error: err => console.error('[SYNC ERROR]', err)
    });
  }
}
