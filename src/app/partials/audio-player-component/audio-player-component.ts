import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Signal,
  ViewChild,
} from '@angular/core';
import { AudioPlayerService } from '../../services/audio-player-service';
import { TrackModel } from '../../models/track.model';
import { RouterLink } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { PlaylistService } from '../../services/playlist-service';
import { VideoConverterService } from '../../services/video-converter-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-audio-player',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './audio-player-component.html',
  styleUrl: './audio-player-component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AudioPlayerComponent {
  private readonly audioService = inject(AudioPlayerService);
  private readonly playlistService = inject(PlaylistService);
  private readonly videoConverterService = inject(VideoConverterService);
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('audioPlayer') private readonly audioPlayerRef!: ElementRef<HTMLAudioElement>;

  track: Signal<TrackModel | null> = this.audioService.currentTrack;
  isShuffled: Signal<boolean> = this.playlistService.isShuffled;

  constructor() {
    effect(() => {
      const track = this.track();
      const audio = this.audioPlayerRef?.nativeElement;

      if (track && audio && this.window && 'mediaSession' in this.window.navigator) {
        this.setupMediaSession(track, audio);
      } else if (this.window && 'mediaSession' in this.window.navigator) {
        this.clearMediaSession();
      }
    });
  }

  toggleShuffle(): void {
    this.playlistService.toggleShuffle();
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
    this.skip('next');
  }

  playPrevious(): void {
    this.skip('previous');
  }

  private skip(direction: 'next' | 'previous'): void {
    const currentTrack = this.track();
    if (!currentTrack) {
      this.destroy();
      return;
    }

    const playlist = this.playlistService.playlist();
    if (playlist.length === 0) {
      this.destroy();
      return;
    }

    const currentIndex = playlist.findIndex(v => v.id === currentTrack.videoId);
    if (currentIndex === -1) {
      this.destroy();
      return;
    }

    let nextIndex: number;

    if (this.isShuffled()) {
      if (playlist.length === 1) {
        nextIndex = 0;
      } else {
        do {
          nextIndex = Math.floor(Math.random() * playlist.length);
        } while (nextIndex === currentIndex);
      }
    } else {
      nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
      if (nextIndex >= playlist.length) {
        nextIndex = 0; // Loop to start
      } else if (nextIndex < 0) {
        nextIndex = playlist.length - 1; // Loop to end
      }
    }

    const nextVideo = playlist[nextIndex];
    if (nextVideo) {
      this.videoConverterService.convertVideoToMp3(nextVideo.id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(track => {
          this.audioService.playTrack(track);
        });
    } else {
      this.destroy();
    }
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
