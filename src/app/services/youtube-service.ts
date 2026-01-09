import {inject, Injectable, signal, WritableSignal} from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../data/environment';
import { YoutubeVideoModel } from '../models/youtube.models';

interface YoutubeSnippet {
  title: string;
  description: string;
  publishedAt: string;
  channelTitle: string;
  channelId: string;
  thumbnails: {
    high: {
      url: string;
    };
    medium: {
      url: string;
    };
  };
}

interface YoutubeApiItem {
  id: string | { videoId?: string; channelId?: string };
  snippet: YoutubeSnippet;
}

interface YoutubeApiResponse {
  items: YoutubeApiItem[];
}

@Injectable({
  providedIn: 'root',
})
export class YoutubeService {
  private readonly http = inject(HttpClient);
  private readonly API_SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';
  private readonly API_VIDEO_URL = 'https://www.googleapis.com/youtube/v3/videos';
  private readonly API_KEY = environment.ytApiKey;
  private readonly MAX_RESULTS: number = 20;

  videosFound: WritableSignal<YoutubeVideoModel[]> = signal<YoutubeVideoModel[]>([])
  searchInput: WritableSignal<string> = signal<string>('')

  searchVideos(query: string): void {
    this.searchInput.set(query);
    const params = new HttpParams()
      .set('part', 'snippet')
      .set('type', 'video')
      .set('maxResults', this.MAX_RESULTS)
      .set('q', query)
      .set('key', this.API_KEY);

    this.http.get<YoutubeApiResponse>(this.API_SEARCH_URL, { params }).pipe(
      map((response) => response.items
        .filter(item => typeof item.id === 'string' || (typeof item.id === 'object' && !!item.id.videoId))
        .map(item => this.mapToYoutubeVideoModel(item))
      )
    ).subscribe(videos => {
      this.videosFound.set(videos);
    });
  }

  getVideoById(id: string): Observable<YoutubeVideoModel | undefined> {
    const params = new HttpParams()
      .set('part', 'snippet,contentDetails,statistics')
      .set('id', id)
      .set('key', this.API_KEY);

    return this.http.get<YoutubeApiResponse>(this.API_VIDEO_URL, { params }).pipe(
      map((response) => {
        const item = response.items[0];
        if (!item) return undefined;
        return this.mapToYoutubeVideoModel(item);
      })
    );
  }

  private mapToYoutubeVideoModel(item: YoutubeApiItem): YoutubeVideoModel {
    const videoId = typeof item.id === 'string' ? item.id : item.id.videoId!;
    return {
      id: videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnails: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url,
      channelTitle: item.snippet.channelTitle,
      channelId: item.snippet.channelId,
      publishedAt: item.snippet.publishedAt
    };
  }
}
