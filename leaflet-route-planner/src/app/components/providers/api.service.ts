import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IWaypoint } from '../../models/IWaypoint';
import {tap} from "rxjs/operators";

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = '/api';

  constructor(private http: HttpClient) {}

  getWaypoints(): Observable<IWaypoint[]> {
    return this.http.get<IWaypoint[]>(`${this.baseUrl}/waypoints`).pipe(tap(res => console.log(res)));
  }

  saveWaypoints(waypoints: IWaypoint[]): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/waypoints`, waypoints);
  }
}
