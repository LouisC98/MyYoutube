import {inject, Injectable, signal, WritableSignal} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {map, Observable} from 'rxjs';
import {environment} from '../data/environment';
import {YoutubeVideoModel} from '../models/youtube.models';

interface YoutubeSearchItem {
  type: string;
  videoId: string;
  url: string;
  title: string;
  description: string;
  image: string;
  timestamp: string;
  ago: string;
  thumbnail: string;
  views: number;
  author: {
    name: string;
    url: string;
  }
}

interface YoutubeSearchResponse {
  results: YoutubeSearchItem[];
}

interface YoutubeMetadataItem {
  id: string;
  channel_id: string;
  channel_title: string;
  title: string;
  description: string;
  thumbnails: { url: string; width: number; height: number }[];
  published_date: string;
  published_format: string;
  statistics: { view: string; like: string; comment: string };
}

@Injectable({
  providedIn: 'root',
})
export class YoutubeService {
  private readonly http = inject(HttpClient);
  private readonly API_BASE_URL = environment.apiBaseUrl;

  videosFound: WritableSignal<YoutubeVideoModel[]> = signal<YoutubeVideoModel[]>([])
  searchInput: WritableSignal<string> = signal<string>('')

  searchVideos(query: string): void {
    this.searchInput.set(query);
    const params = new HttpParams().set('q', query);

    this.http.get<YoutubeSearchResponse>(`${this.API_BASE_URL}/search`, { params }).pipe(
      map((response: YoutubeSearchResponse): YoutubeVideoModel[] => response.results
        .filter((item: YoutubeSearchItem) => item.type === 'video')
        .map((item: YoutubeSearchItem) => this.mapSearchToModel(item))
      )
    ).subscribe((videos: YoutubeVideoModel[]) => {
      this.videosFound.set(videos);
    });
  }

  getVideoById(id: string): Observable<YoutubeVideoModel | undefined> {
    const params = new HttpParams().set('id', id);

    return this.http.get<YoutubeMetadataItem>(`${this.API_BASE_URL}/metadata`, { params }).pipe(
      map((data: YoutubeMetadataItem): YoutubeVideoModel | undefined => {
        if (!data) return undefined;
        return this.mapMetadataToModel(data);
      })
    );
  }

  private mapSearchToModel(data: YoutubeSearchItem): YoutubeVideoModel {
    return {
      type: 'video',
      id: data.videoId,
      url: `https://www.youtube.com/watch?v=${data.videoId}`,
      title: data.title,
      description: data.description,
      image: data.image,
      thumbnails: data.thumbnail,
      duration: data.timestamp,
      publishedAt: '',
      ago: data.ago,
      views: data.views,
      author: data.author.name,
      channelUrl: data.author.url
    };
  }

  private mapMetadataToModel(data: YoutubeMetadataItem): YoutubeVideoModel {
    const bestThumbnail = data.thumbnails && data.thumbnails.length > 0
      ? data.thumbnails[data.thumbnails.length - 1].url
      : '';

    return {
      type: 'video',
      id: data.id,
      url: `https://www.youtube.com/watch?v=${data.id}`,
      title: data.title,
      description: data.description,
      image: bestThumbnail,
      thumbnails: bestThumbnail,
      duration: '',
      publishedAt: data.published_date,
      ago: data.published_format,
      views: parseInt(data.statistics.view, 10) || 0,
      author: data.channel_title,
      channelUrl: `https://www.youtube.com/channel/${data.channel_id}`
    };
  }
}
