import { Component, OnDestroy } from '@angular/core';
import {
  ContextMenuService,
  ContextMenuOpenEvent,
} from '../providers/context-menu.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-marker-context',
  templateUrl: './marker-context.component.html',
  styleUrls: ['./marker-context.component.scss'],
})
export class MarkerContextComponent implements OnDestroy {
  open = false;
  top = 0;
  left = 0;
  lat = 0;
  lng = 0;

  private sub: Subscription;
  private docClick = (ev: MouseEvent) => {
    // close when clicking outside the menu
    if (this.open) this.open = false;
  };

  public markerTypes = [
    { key: 'default', label: 'Стандартна метка' },
    { key: 'red', label: 'Червона' },
    { key: 'green', label: 'Зелена' },
    { key: 'blue', label: 'Синя' },
  ];

  constructor(private contextService: ContextMenuService) {
    this.sub = this.contextService.open$.subscribe(
      (ev: ContextMenuOpenEvent) => {
        this.lat = ev.lat;
        this.lng = ev.lng;
        // position in client coords
        this.left = ev.clientX;
        this.top = ev.clientY;
        this.open = true;
      },
    );
    document.addEventListener('click', this.docClick);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    document.removeEventListener('click', this.docClick);
  }

  pick(type: string) {
    this.contextService.select({ type, lat: this.lat, lng: this.lng });
    this.open = false;
  }

  close() {
    this.open = false;
  }
}
