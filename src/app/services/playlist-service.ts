import { effect, inject, Injectable, signal, WritableSignal } from '@angular/core';
import { AuthService } from './auth-service';
import { YoutubeVideoModel } from '../models/youtube.models';
import { DataService } from './data-service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class PlaylistService {
  private readonly authService = inject(AuthService);
  private readonly dataService = inject(DataService);
  private readonly router: Router = inject(Router);

  playlist: WritableSignal<YoutubeVideoModel[]> = signal<YoutubeVideoModel[]>([]);
  isMenuOpen: WritableSignal<boolean> = signal<boolean>(true);
  isShuffled: WritableSignal<boolean> = signal<boolean>(false);

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.loadPlaylist(user.username);
        this.loadShuffle(user.username);
      } else {
        this.playlist.set([]);
        this.isShuffled.set(false);
      }
    });
  }

  isInPlayList: (video: YoutubeVideoModel) => boolean = (videoToSearch: YoutubeVideoModel): boolean => {
    return this.playlist().some((video) => video.id === videoToSearch.id);
  };

  isPlaying: (video: YoutubeVideoModel) => boolean = (videoToSearch: YoutubeVideoModel): boolean => {
    return this.router.url.includes(`/watch/${videoToSearch.id}`);
  };

  togglePlaylist(): void {
    this.isMenuOpen.update(v => !v);
  }

  toggleShuffle(): void {
    const user = this.authService.currentUser();
    if (!user) return;
    this.isShuffled.update(v => !v);
    this.saveShuffle(user.username);
  }

  addToPlaylist(video: YoutubeVideoModel): void {
    const user = this.authService.currentUser();
    if (!user) return;

    if (this.isVideoInPlaylist(video.id)) return;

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

  private getPlaylistStorageKey(username: string): string {
    return `playlist_${username}`;
  }

  private getShuffleStorageKey(username: string): string {
    return `shuffle_${username}`;
  }

  private loadPlaylist(username: string): void {
    const key = this.getPlaylistStorageKey(username);
    const stored = this.dataService.getItem<YoutubeVideoModel[]>(key, localStorage);
    this.playlist.set(stored || []);
  }

  private savePlaylist(username: string): void {
    const key = this.getPlaylistStorageKey(username);
    this.dataService.setItem(key, localStorage, this.playlist());
  }

  private loadShuffle(username: string): void {
    const key = this.getShuffleStorageKey(username);
    const stored = this.dataService.getItem<boolean>(key, localStorage);
    this.isShuffled.set(stored || false);
  }

  private saveShuffle(username: string): void {
    const key = this.getShuffleStorageKey(username);
    this.dataService.setItem(key, localStorage, this.isShuffled());
  }
}
