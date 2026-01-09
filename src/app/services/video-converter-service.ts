import {inject, Injectable} from '@angular/core';
import {environment} from '../data/environment';
import {HttpClient, HttpParams, HttpResponse} from '@angular/common/http';
import {map, Observable} from 'rxjs';
import {TrackModel} from "../models/track.model";

interface ConvertResponse {
  download: {
    url: string
  },
  metadata: {
    videoId: string
    title: string
    thumbnail: string
    author: {
      name: string
    }
  }
}

@Injectable({
  providedIn: 'root',
})
export class VideoConverterService {
  private readonly API_BASE_URL: string = environment.apiBaseUrl;
  private readonly http = inject(HttpClient);

  convertVideoToMp3(videoId: string): Observable<TrackModel> {
    const params = new HttpParams().set('id', videoId);
    return this.http.get<ConvertResponse>(`${this.API_BASE_URL}/convert`, {params}).pipe(
      map((response: ConvertResponse): TrackModel => ({
        videoId: response.metadata.videoId,
        url: response.download.url,
        author: response.metadata.author.name,
        title: response.metadata.title,
        thumbnail: response.metadata.thumbnail,
      }))
    );
  }

  downloadMp3(videoId: string, title: string): Observable<HttpResponse<Blob>> {
    const titleClean: string = title
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Supprime les accents
      .replace(/[^a-zA-Z0-9\s-_]/g, '') // Supprime tout sauf Alphanum, Espace, Tiret, Underscore
    const params = new HttpParams()
      .set('id', videoId)
      .set('title', titleClean);

    return this.http.get(`${this.API_BASE_URL}/download-mp3`, {
      params,
      observe: 'response',
      responseType: 'blob'
    })
  }
}
