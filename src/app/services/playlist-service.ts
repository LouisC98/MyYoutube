import { effect, inject, Injectable, signal, WritableSignal } from '@angular/core';
import { AuthService } from './auth-service';
import { YoutubeVideoModel } from '../models/youtube.models';
import { PlaylistModel } from '../models/playlist.model';
import { DataService } from './data-service';
import { Router } from '@angular/router';
import { AudioPlayerService } from './audio-player-service';
import { VideoConverterService } from './video-converter-service';

@Injectable({
  providedIn: 'root',
})
export class PlaylistService {
  private readonly authService = inject(AuthService);
  private readonly dataService = inject(DataService);
  private readonly router: Router = inject(Router);
  private readonly audioPlayerService = inject(AudioPlayerService);
  private readonly videoConverterService = inject(VideoConverterService);

  queue: WritableSignal<YoutubeVideoModel[]> = signal<YoutubeVideoModel[]>([]);
  savedPlaylists: WritableSignal<PlaylistModel[]> = signal<PlaylistModel[]>([]);
  isMenuOpen: WritableSignal<boolean> = signal<boolean>(false);
  isShuffled: WritableSignal<boolean> = signal<boolean>(false);

  private readonly originalQueue: WritableSignal<YoutubeVideoModel[]> = signal<YoutubeVideoModel[]>([]);

  contextMenuData: WritableSignal<{ video: YoutubeVideoModel, position: { top: string, left: string } } | null> = signal(null);

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.loadQueue(user.username);
        this.loadSavedPlaylists(user.username);
        this.loadShuffle(user.username);
      } else {
        this.queue.set([]);
        this.savedPlaylists.set([]);
        this.isShuffled.set(false);
      }
    });
  }

  toggleQueueSidebar(): void {
    this.isMenuOpen.update(v => !v);
  }

  toggleShuffle(): void {
    const user = this.authService.currentUser();
    if (!user) return;

    this.isShuffled.update(v => !v);

    if (this.isShuffled()) {
      this.originalQueue.set([...this.queue()]);
      this.shuffleQueue();
    } else {
      if (this.originalQueue().length > 0) {
        this.queue.set([...this.originalQueue()]);
      }
      this.saveQueue(user.username);
    }

    this.saveShuffle(user.username);
  }

  private shuffleQueue(): void {
    const currentTrack = this.audioPlayerService.currentTrack();
    const currentQueue = this.queue();

    if (currentQueue.length <= 1) return;

    let queueToShuffle = [...currentQueue];

    // Si une musique joue, on la garde en première position et on mélange le reste
    if (currentTrack) {
      const currentIndex = queueToShuffle.findIndex(v => v.id === currentTrack.videoId);
      if (currentIndex > -1) {
        const [track] = queueToShuffle.splice(currentIndex, 1);
        queueToShuffle = this.shuffleArray(queueToShuffle);
        queueToShuffle.unshift(track);
      } else {
        queueToShuffle = this.shuffleArray(queueToShuffle);
      }
    } else {
      queueToShuffle = this.shuffleArray(queueToShuffle);
    }

    this.queue.set(queueToShuffle);

    const user = this.authService.currentUser();
    if (user) this.saveQueue(user.username);
  }

  addToQueue(video: YoutubeVideoModel): void {
    const user = this.authService.currentUser();
    if (!user) return;

    if (this.isVideoInQueue(video.id)) return;

    this.queue.update((videos) => [...videos, video]);

    if (this.isShuffled()) {
      this.originalQueue.update(videos => [...videos, video]);
    }

    this.saveQueue(user.username);
  }

  removeFromQueue(videoId: string): void {
    const user = this.authService.currentUser();
    if (!user) return;

    this.queue.update((videos) => videos.filter((v) => v.id !== videoId));

    if (this.isShuffled()) {
      this.originalQueue.update(videos => videos.filter(v => v.id !== videoId));
    }

    this.saveQueue(user.username);
  }

  isVideoInQueue(videoId: string): boolean {
    return this.queue().some((v) => v.id === videoId);
  }

  private getQueueStorageKey(username: string): string {
    return `queue_${username}`;
  }

  private getShuffleStorageKey(username: string): string {
    return `shuffle_${username}`;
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

    this.originalQueue.set([...targetPlaylist.videos]);

    let videosToPlay = [...targetPlaylist.videos];

    if (this.isShuffled()) {
      videosToPlay = this.shuffleArray(videosToPlay);

      if (startVideoId) {
        const startIndex = videosToPlay.findIndex(v => v.id === startVideoId);
        if (startIndex > -1) {
          const [startVideo] = videosToPlay.splice(startIndex, 1);
          videosToPlay.unshift(startVideo);
        }
      }
    }

    this.queue.set(videosToPlay);

    const user = this.authService.currentUser();
    if (user) this.saveQueue(user.username);

    const videoIdToPlay = startVideoId ?? videosToPlay[0].id;

    this.videoConverterService.convertVideoToMp3(videoIdToPlay).subscribe({
      next: (track) => {
        this.audioPlayerService.playTrack(track);
        this.router.navigate(['/watch', videoIdToPlay]);
      },
      error: (err) => console.error('Failed to play video', err)
    });
  }

  playNext(): void {
    this.changeTrack('next');
  }

  playPrevious(): void {
    this.changeTrack('previous');
  }

  private changeTrack(direction: 'next' | 'previous'): void {
    const currentTrack = this.audioPlayerService.currentTrack();
    const queue = this.queue();

    if (!currentTrack || queue.length === 0) {
      this.audioPlayerService.stop();
      return;
    }

    const currentIndex = queue.findIndex(v => v.id === currentTrack.videoId);
    // Si la vidéo courante n'est plus dans la playlist, on repart du début ou on arrête
    if (currentIndex === -1) {
       if (queue.length > 0) this.playVideo(queue[0]);
       else this.audioPlayerService.stop();
       return;
    }

    let nextIndex: number;

    nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;

    if (nextIndex >= queue.length) {
      nextIndex = 0;
    } else if (nextIndex < 0) {
      nextIndex = queue.length - 1;
    }

    const nextVideo = queue[nextIndex];
    if (nextVideo) {
      this.playVideo(nextVideo);
    }
  }

  playNow(video: YoutubeVideoModel): void {
    this.queue.update(q => {
      const filtered = q.filter(v => v.id !== video.id);
      return [video, ...filtered];
    });

    if (this.isShuffled()) {
      this.originalQueue.update(q => {
        const filtered = q.filter(v => v.id !== video.id);
        return [video, ...filtered];
      });
    }

    const user = this.authService.currentUser();
    if (user) this.saveQueue(user.username);

    this.playVideo(video);
  }

  playVideo(video: YoutubeVideoModel): void {
    this.videoConverterService.convertVideoToMp3(video.id).subscribe({
      next: (track) => {
        this.audioPlayerService.playTrack(track);
        this.router.navigate(['/watch', video.id]);
      },
      error: (err) => console.error('Failed to play video', err)
    });
  }

  private shuffleArray(array: YoutubeVideoModel[]): YoutubeVideoModel[] {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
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

  private loadQueue(username: string): void {
    const key = this.getQueueStorageKey(username);
    const stored = this.dataService.getItem<YoutubeVideoModel[]>(key, localStorage);
    this.queue.set(stored || []);
  }

  private saveQueue(username: string): void {
    const key = this.getQueueStorageKey(username);
    this.dataService.setItem(key, localStorage, this.queue());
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
