import { effect, inject, Injectable, signal, WritableSignal } from '@angular/core';
import { TrackModel } from '../models/track.model';
import { YoutubeVideoModel } from '../models/youtube.models';
import { AuthService } from './auth-service';
import { DataService } from './data-service';
import { Router } from '@angular/router';
import { VideoConverterService } from './video-converter-service';

@Injectable({
  providedIn: 'root',
})
export class AudioPlayerService {
  private readonly authService: AuthService = inject(AuthService);
  private readonly dataService: DataService = inject(DataService);
  private readonly router: Router = inject(Router);
  private readonly videoConverterService: VideoConverterService = inject(VideoConverterService);

  currentTrack: WritableSignal<TrackModel | null> = signal(null);
  queue: WritableSignal<YoutubeVideoModel[]> = signal<YoutubeVideoModel[]>([]);
  isShuffled: WritableSignal<boolean> = signal<boolean>(false);
  shouldAutoplay: WritableSignal<boolean> = signal(false);

  private readonly originalQueue: WritableSignal<YoutubeVideoModel[]> = signal<YoutubeVideoModel[]>([]);

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.loadQueue(user.username);
        this.loadShuffle(user.username);
        this.loadCurrentTrack(user.username);
      } else {
        this.queue.set([]);
        this.isShuffled.set(false);
        this.currentTrack.set(null);
      }
    });
  }

  playTrack(track: TrackModel): void {
    this.shouldAutoplay.set(true);
    this.currentTrack.set(track);
    const user = this.authService.currentUser();
    if (user) this.saveCurrentTrack(user.username);
  }

  stop(): void {
    this.currentTrack.set(null);
    const user = this.authService.currentUser();
    if (user) this.saveCurrentTrack(user.username);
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

  private loadCurrentTrack(username: string): void {
    const key = `current_track_${username}`;
    const stored = this.dataService.getItem<TrackModel>(key, localStorage);
    if (stored) {
      this.currentTrack.set(stored);
    }
  }

  private saveCurrentTrack(username: string): void {
    const key = `current_track_${username}`;
    this.dataService.setItem(key, localStorage, this.currentTrack());
  }

  private shuffleQueue(): void {
    const currentTrack = this.currentTrack();
    const currentQueue = this.queue();

    if (currentQueue.length <= 1) return;

    let queueToShuffle = [...currentQueue];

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

    this.queue.update(videos => [...videos, video]);

    if (this.isShuffled()) {
      this.originalQueue.update(videos => [...videos, video]);
    }

    this.saveQueue(user.username);
  }

  removeFromQueue(videoId: string): void {
    const user = this.authService.currentUser();
    if (!user) return;

    this.queue.update(videos => videos.filter(v => v.id !== videoId));

    if (this.isShuffled()) {
      this.originalQueue.update(videos => videos.filter(v => v.id !== videoId));
    }

    this.saveQueue(user.username);
  }

  isVideoInQueue(videoId: string): boolean {
    return this.queue().some(v => v.id === videoId);
  }

  playNext(): void {
    this.changeTrack('next');
  }

  playPrevious(): void {
    this.changeTrack('previous');
  }

  private changeTrack(direction: 'next' | 'previous'): void {
    const currentTrack = this.currentTrack();
    const queue = this.queue();

    if (!currentTrack || queue.length === 0) {
      this.stop();
      return;
    }

    const currentIndex = queue.findIndex(v => v.id === currentTrack.videoId);

    if (currentIndex === -1) {
       if (queue.length > 0) this.playVideo(queue[0]);
       else this.stop();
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
    const currentTrack = this.currentTrack();
    const currentQueue = this.queue();

    let newQueue = currentQueue.filter(v => v.id !== video.id);

    if (currentTrack) {
      const currentIndex = newQueue.findIndex(v => v.id === currentTrack.videoId);
      if (currentIndex > -1) {
        // Insert just after the current track
        newQueue.splice(currentIndex + 1, 0, video);
      } else {
        // Current track not found (weird but possible), add to top
        newQueue.unshift(video);
      }
    } else {
      // No current track, add to top
      newQueue.unshift(video);
    }

    this.queue.set(newQueue);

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
        this.playTrack(track);
        this.router.navigate(['/watch', video.id]);
      },
      error: (err) => console.error('Failed to play video', err)
    });
  }

  startPlaylistSession(videos: YoutubeVideoModel[], startVideoId?: string): void {
    this.originalQueue.set([...videos]);

    let videosToPlay = [...videos];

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
    const videoToPlay = videosToPlay.find(v => v.id === videoIdToPlay);

    if (videoToPlay) {
        this.playVideo(videoToPlay);
    }
  }

  private shuffleArray(array: YoutubeVideoModel[]): YoutubeVideoModel[] {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  }

  private loadQueue(username: string): void {
    const key = `queue_${username}`;
    const stored = this.dataService.getItem<YoutubeVideoModel[]>(key, localStorage);
    this.queue.set(stored || []);
  }

  private saveQueue(username: string): void {
    const key = `queue_${username}`;
    this.dataService.setItem(key, localStorage, this.queue());
  }

  private loadShuffle(username: string): void {
    const key = `shuffle_${username}`;
    const stored = this.dataService.getItem<boolean>(key, localStorage);
    this.isShuffled.set(stored || false);
  }

  private saveShuffle(username: string): void {
    const key = `shuffle_${username}`;
    this.dataService.setItem(key, localStorage, this.isShuffled());
  }
}
