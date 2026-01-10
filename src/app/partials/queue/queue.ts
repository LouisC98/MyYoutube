import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  output,
  OutputEmitterRef,
  Signal,
  WritableSignal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlaylistService } from '../../services/playlist-service';
import { AudioPlayerService } from '../../services/audio-player-service';
import { YoutubeVideoModel } from '../../models/youtube.models';

@Component({
  selector: 'app-queue',
  imports: [CommonModule],
  templateUrl: './queue.html',
  styleUrl: './queue.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Queue {
  private readonly playlistService: PlaylistService = inject(PlaylistService);
  private readonly audioPlayerService: AudioPlayerService = inject(AudioPlayerService);

  onClose: OutputEmitterRef<void> = output<void>();

  queue: WritableSignal<YoutubeVideoModel[]> = this.playlistService.queue;
  currentTrackId: Signal<string | undefined> = computed(() => this.audioPlayerService.currentTrack()?.videoId);

  isPlaying(video: YoutubeVideoModel): boolean {
    return this.currentTrackId() === video.id;
  }

  playVideo(video: YoutubeVideoModel, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.playlistService.playVideo(video);
  }

  removeVideo(event: Event, videoId: string) {
    event.preventDefault();
    event.stopPropagation();
    this.playlistService.removeFromQueue(videoId);
  }

  closeQueue() {
    this.onClose.emit();
  }
}
