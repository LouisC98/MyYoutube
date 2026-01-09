import {inject, Injectable} from '@angular/core';
import { environment } from '../data/environment';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';

interface ConvertResponse {
  link: string
  title: string
  filesize: number
  duration: number
  status: string
  msg: string
}

@Injectable({
  providedIn: 'root',
})
export class VideoConverterService {
  private readonly API_BASE_URL: string = environment.apiBaseUrl;
  private readonly http = inject(HttpClient);

  convertVideo(videoId: string): Observable<ConvertResponse> {
    const params = new HttpParams().set('id', videoId);

    return this.http.get<ConvertResponse>(`${this.API_BASE_URL}/convert`, {params})
  }

  downloadVideo(link: string, title: string) {
    const proxyUrl = `${this.API_BASE_URL}/download?url=${encodeURIComponent(link)}&name=${title}.mp3`;

    window.open(proxyUrl, '_blank');
  }
}
