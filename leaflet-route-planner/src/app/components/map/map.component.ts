import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { MapService } from '../providers/map.service';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss']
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
}
