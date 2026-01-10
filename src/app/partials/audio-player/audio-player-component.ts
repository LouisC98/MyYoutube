import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  signal,
  Signal,
  ViewChild,
  WritableSignal,
} from '@angular/core';
import { AudioPlayerService } from '../../services/audio-player-service';
import { TrackModel } from '../../models/track.model';
import { RouterLink } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { Queue } from '../queue/queue';

@Component({
  selector: 'app-audio-player',
  imports: [
    RouterLink,
    Queue
  ],
  templateUrl: './audio-player-component.html',
  styleUrl: './audio-player-component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AudioPlayerComponent {
  private readonly audioService: AudioPlayerService = inject(AudioPlayerService);
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;

  @ViewChild('audioPlayer') private readonly audioPlayerRef!: ElementRef<HTMLAudioElement>;

  track: Signal<TrackModel | null> = this.audioService.currentTrack.asReadonly();
  isShuffled: Signal<boolean> = this.audioService.isShuffled.asReadonly();
  isQueueOpen: WritableSignal<boolean> = signal(false);

  constructor() {
    effect(() => {
      const track: TrackModel | null = this.track();
      const audio: HTMLAudioElement = this.audioPlayerRef?.nativeElement;

      if (track && audio) {
        if (this.audioService.shouldAutoplay()) {
            setTimeout(() => {
                audio.play().catch(err => console.error('Auto-play failed', err));
            });
        }

        if (this.window && 'mediaSession' in this.window.navigator) {
             this.setupMediaSession(track, audio);
        }
      } else if (this.window && 'mediaSession' in this.window.navigator) {
        this.clearMediaSession();
      }
    });
  }

  toggleShuffle(): void {
    this.audioService.toggleShuffle();
  }

  toggleQueue(): void {
    this.isQueueOpen.update((v: boolean) => !v);
  }

  private setupMediaSession(track: TrackModel, audio: HTMLAudioElement): void {
    if (!this.window) return;

    const navigator = this.window.navigator;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.author,
      album: 'YT Clone',
      artwork: [{ src: track.thumbnail, sizes: '512x512', type: 'image/jpeg' }],
    });

    this.setActionHandlers(audio);
  }

  private setActionHandlers(audio: HTMLAudioElement): void {
    if (!this.window || !('mediaSession' in this.window.navigator)) return;
    const navigator = this.window.navigator;

    navigator.mediaSession.setActionHandler('play', () => audio.play());
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    navigator.mediaSession.setActionHandler('stop', () => this.destroy());
    navigator.mediaSession.setActionHandler('seekbackward', (d) => this.seek(audio, -(d.seekOffset ?? 10)));
    navigator.mediaSession.setActionHandler('seekforward', (d) => this.seek(audio, d.seekOffset ?? 10));
    navigator.mediaSession.setActionHandler('seekto', (d) => this.seekTo(audio, d.seekTime));
    navigator.mediaSession.setActionHandler('previoustrack', () => this.playPrevious());
    navigator.mediaSession.setActionHandler('nexttrack', () => this.playNext());
  }

  private clearMediaSession(): void {
    if (!this.window || !('mediaSession' in this.window.navigator)) return;

    this.window.navigator.mediaSession.metadata = null;
    this.window.navigator.mediaSession.playbackState = 'none';
    this.clearActionHandlers();
  }

  private clearActionHandlers(): void {
    if (!this.window || !('mediaSession' in this.window.navigator)) return;

    const navigator = this.window.navigator;
    navigator.mediaSession.setActionHandler('play', null);
    navigator.mediaSession.setActionHandler('pause', null);
    navigator.mediaSession.setActionHandler('stop', null);
    navigator.mediaSession.setActionHandler('seekbackward', null);
    navigator.mediaSession.setActionHandler('seekforward', null);
    navigator.mediaSession.setActionHandler('seekto', null);
    navigator.mediaSession.setActionHandler('previoustrack', null);
    navigator.mediaSession.setActionHandler('nexttrack', null);
  }

  onPlay(): void {
    if (this.window && 'mediaSession' in this.window.navigator) {
      this.window.navigator.mediaSession.playbackState = 'playing';
    }
  }

  onPause(): void {
    if (this.window && 'mediaSession' in this.window.navigator) {
      this.window.navigator.mediaSession.playbackState = 'paused';
    }
  }

  private seek(audio: HTMLAudioElement, amount: number): void {
    audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + amount));
  }

  private seekTo(audio: HTMLAudioElement, time: number | null | undefined): void {
    if (time) {
      audio.currentTime = Math.max(0, Math.min(audio.duration, time));
    }
  }

  playNext(): void {
    this.audioService.playNext();
  }

  playPrevious(): void {
    this.audioService.playPrevious();
  }

  close(): void {
    const audio = this.audioPlayerRef?.nativeElement;
    if (audio) {
      audio.pause();
    }
    this.clearMediaSession();
  }

  destroy(): void {
    this.audioService.stop();
  }
}
