import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { IWaypoint } from "../models/IWaypoint";

@Injectable()
export class MockApiInterceptor implements HttpInterceptor {
  private storage: IWaypoint[] = [
    { id: 1, lat: 50.4501, lng: 30.5234, alt: 100 },
    { id: 2, lat: 50.4520, lng: 30.5245, alt: 105 },
    { id: 3, lat: 50.4540, lng: 30.5256, alt: 110 }
  ];

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    console.log('[MockApiInterceptor] Перехоплено запит:', req.method, req.url);

    const { url, method, body } = req;

    if (url.endsWith('/api/waypoints') && method === 'GET') {
      console.log('[MockApiInterceptor] Віддаємо мокові дані:', this.storage);
      return of(new HttpResponse({ status: 200, body: this.storage })).pipe(delay(300));
    }

    if (url.endsWith('/api/waypoints') && method === 'POST') {
      console.log('[MockApiInterceptor] Отримано нові точки:', body);
      this.storage = body;
      return of(new HttpResponse({ status: 200, body: { success: true } })).pipe(delay(300));
    }

    return next.handle(req);
  }

}
