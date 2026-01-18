import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { MapService } from '../providers/map.service';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
})
export class MapComponent implements AfterViewInit, OnDestroy {
  constructor(private mapService: MapService) {}

  ngAfterViewInit(): void {
    this.mapService.init('map');
    this.mapService.reloadFromServer();
  }

  ngOnDestroy(): void {
    this.mapService.destroy();
  }

  setRouteMode(): void {
    this.mapService.setMode('route');
  }

  setMarkerMode(): void {
    this.mapService.setMode('marker');
  }

  setShowAllMode(): void {
    this.mapService.setMode('all');
  }

  isRouteMode(): boolean {
    return this.mapService.getMode() === 'route';
  }

  isMarkerMode(): boolean {
    return this.mapService.getMode() === 'marker';
  }

  isShowAllMode(): boolean {
    return this.mapService.getMode() === 'all';
  }
}
