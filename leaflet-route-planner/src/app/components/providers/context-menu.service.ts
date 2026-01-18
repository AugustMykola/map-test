import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface ContextMenuOpenEvent {
  lat: number;
  lng: number;
  clientX: number;
  clientY: number;
}

export interface ContextMenuSelection {
  type: string;
  lat: number;
  lng: number;
}

@Injectable({ providedIn: 'root' })
export class ContextMenuService {
  private openSource = new Subject<ContextMenuOpenEvent>();
  open$ = this.openSource.asObservable();

  private selectSource = new Subject<ContextMenuSelection>();
  select$ = this.selectSource.asObservable();

  open(ev: ContextMenuOpenEvent) {
    this.openSource.next(ev);
  }

  select(sel: ContextMenuSelection) {
    this.selectSource.next(sel);
  }
}
