import { effect, inject, Injectable, signal, WritableSignal } from '@angular/core';
import { AuthService } from './auth-service';
import { YoutubeVideoModel } from '../models/youtube.models';
import { DataService } from './data-service';
import {Router} from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class PlaylistService {
  private readonly authService = inject(AuthService);
  private readonly dataService = inject(DataService);
  private readonly router: Router = inject(Router);

  playlist: WritableSignal<YoutubeVideoModel[]> = signal<YoutubeVideoModel[]>([]);
  isMenuOpen: WritableSignal<boolean> = signal<boolean>(true);

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.loadPlaylist(user.username);
      } else {
        this.playlist.set([]);
      }
    });
  }

  isInPlayList: (video: YoutubeVideoModel) => boolean = (videoToSearch: YoutubeVideoModel): boolean => {
    return this.playlist().some((video) => video.id === videoToSearch.id);
  }

  isPlaying: (video: YoutubeVideoModel) => boolean = (videoToSearch: YoutubeVideoModel): boolean => {
    return this.router.url.includes(`/watch/${videoToSearch.id}`);
  }

  togglePlaylist(): void {
    this.isMenuOpen.update(v => !v);
  }

  addToPlaylist(video: YoutubeVideoModel): void {
    const user = this.authService.currentUser();
    if (!user) return

    if (this.isVideoInPlaylist(video.id)) return

    this.playlist.update((videos) => [...videos, video]);
    this.savePlaylist(user.username);
  }

  removeFromPlaylist(videoId: string): void {
    const user = this.authService.currentUser();
    if (!user) return;

    this.playlist.update((videos) => videos.filter((v) => v.id !== videoId));
    this.savePlaylist(user.username);
  }

  isVideoInPlaylist(videoId: string): boolean {
    return this.playlist().some((v) => v.id === videoId);
  }


  private getStorageKey(username: string): string {
    return `playlist_${username}`;
  }

  private loadPlaylist(username: string): void {
    const key = this.getStorageKey(username);
    const stored = this.dataService.getItem<YoutubeVideoModel[]>(key, localStorage);
    this.playlist.set(stored || []);
  }

  private savePlaylist(username: string): void {
    const key = this.getStorageKey(username);
    this.dataService.setItem(key, localStorage, this.playlist());
  }
}
