import { effect, inject, Injectable, signal, WritableSignal } from '@angular/core';
import { AuthService } from './auth-service';
import { YoutubeVideoModel } from '../models/youtube.models';
import { PlaylistModel } from '../models/playlist.model';
import { DataService } from './data-service';
import { AudioPlayerService } from './audio-player-service';

@Injectable({
  providedIn: 'root',
})
export class PlaylistService {
  private readonly authService = inject(AuthService);
  private readonly dataService = inject(DataService);
  private readonly audioPlayerService = inject(AudioPlayerService);

  savedPlaylists: WritableSignal<PlaylistModel[]> = signal<PlaylistModel[]>([]);
  isMenuOpen: WritableSignal<boolean> = signal<boolean>(false);

  contextMenuData: WritableSignal<{ video: YoutubeVideoModel, position: { top: string, left: string } } | null> = signal(null);

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.loadSavedPlaylists(user.username);
      } else {
        this.savedPlaylists.set([]);
      }
    });
  }

  toggleQueueSidebar(): void {
    this.isMenuOpen.update(v => !v);
  }

  private getSavedPlaylistsStorageKey(username: string): string {
    return `saved_playlists_${username}`;
  }

  closeContextMenu(): void {
    this.contextMenuData.set(null);
  }

  createPlaylist(name: string): string | null {
    const user = this.authService.currentUser();
    if (!user) return null;

    const newPlaylist: PlaylistModel = {
      id: Date.now().toString(),
      name,
      videos: [],
      createdAt: Date.now()
    };

    this.savedPlaylists.update(playlists => [...playlists, newPlaylist]);
    this.saveSavedPlaylists(user.username);

    return newPlaylist.id;
  }

  deletePlaylist(playlistId: string): void {
    const user = this.authService.currentUser();
    if (!user) return;

    this.savedPlaylists.update(playlists => playlists.filter(p => p.id !== playlistId));
    this.saveSavedPlaylists(user.username);
  }

  addVideoToPlaylist(playlistId: string, video: YoutubeVideoModel): void {
    const user = this.authService.currentUser();
    if (!user) return;

    this.savedPlaylists.update(playlists => {
      return playlists.map(p => {
        if (p.id === playlistId) {
          if (p.videos.some(v => v.id === video.id)) return p;
          return { ...p, videos: [...p.videos, video] };
        }
        return p;
      });
    });
    this.saveSavedPlaylists(user.username);
  }

  removeVideoFromPlaylist(playlistId: string, videoId: string): void {
    const user = this.authService.currentUser();
    if (!user) return;

    this.savedPlaylists.update(playlists => {
      return playlists.map(p => {
        if (p.id === playlistId) {
          return { ...p, videos: p.videos.filter(v => v.id !== videoId) };
        }
        return p;
      });
    });
    this.saveSavedPlaylists(user.username);
  }

  playSavedPlaylist(playlistId: string, startVideoId?: string): void {
    const targetPlaylist = this.savedPlaylists().find(p => p.id === playlistId);
    if (!targetPlaylist || targetPlaylist.videos.length === 0) return;

    this.audioPlayerService.startPlaylistSession(targetPlaylist.videos, startVideoId);
  }

  private loadSavedPlaylists(username: string): void {
    const key = this.getSavedPlaylistsStorageKey(username);
    const stored = this.dataService.getItem<PlaylistModel[]>(key, localStorage);
    this.savedPlaylists.set(stored || []);
  }

  private saveSavedPlaylists(username: string): void {
    const key = this.getSavedPlaylistsStorageKey(username);
    this.dataService.setItem(key, localStorage, this.savedPlaylists());
  }
}
