import {ChangeDetectionStrategy, Component, computed, inject, signal, Signal, WritableSignal} from '@angular/core';
import { PlaylistService } from '../../services/playlist-service';
import {YoutubeVideoModel} from '../../models/youtube.models';
import { PlaylistModel } from '../../models/playlist.model';
import { AudioPlayerService } from '../../services/audio-player-service';

@Component({
  selector: 'app-playlist',
  templateUrl: './playlist.component.html',
  styleUrl: './playlist.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PlaylistComponent {
  private readonly playlistService = inject(PlaylistService);
  private readonly audioPlayerService = inject(AudioPlayerService);

  queue: WritableSignal<YoutubeVideoModel[]> = this.playlistService.queue;
  savedPlaylists: WritableSignal<PlaylistModel[]> = this.playlistService.savedPlaylists;

  currentTrackId = computed(() => this.audioPlayerService.currentTrack()?.videoId);

  isPlaying(video: YoutubeVideoModel): boolean {
    return this.currentTrackId() === video.id;
  }

  isOpen: Signal<boolean> = this.playlistService.isMenuOpen.asReadonly();

  showQueue: WritableSignal<boolean> = signal(true);
  showSaved: WritableSignal<boolean> = signal(true);
  expandedPlaylistId: WritableSignal<string | null> = signal<string | null>(null);

  toggle(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.playlistService.toggleQueueSidebar();
  }

  removeVideo(event: Event, videoId: string) {
    event.preventDefault();
    event.stopPropagation();
    this.playlistService.removeFromQueue(videoId);
  }

  deletePlaylist(event: Event, playlistId: string) {
    event.preventDefault();
    event.stopPropagation();
    if (confirm('Voulez-vous vraiment supprimer cette playlist ?')) {
      this.playlistService.deletePlaylist(playlistId);
    }
  }

  toggleSection(section: 'queue' | 'saved', event: Event) {
    event.preventDefault();
    event.stopPropagation();
    if (section === 'queue') {
      this.showQueue.update(v => !v);
    } else {
      this.showSaved.update(v => !v);
    }
  }

  togglePlaylistExpand(playlistId: string, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.expandedPlaylistId.update(current => current === playlistId ? null : playlistId);
  }

  removeVideoFromSavedPlaylist(playlistId: string, videoId: string, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.playlistService.removeVideoFromPlaylist(playlistId, videoId);
  }

  playVideo(video: YoutubeVideoModel, event: Event, playlistId?: string) {
    event.preventDefault();
    event.stopPropagation();

    if (playlistId) {
      this.playlistService.playSavedPlaylist(playlistId, video.id);
    } else {
      if (!this.playlistService.isVideoInQueue(video.id)) {
        this.playlistService.addToQueue(video);
      }
      this.playlistService.playVideo(video);
    }
  }

  playFullPlaylist(playlistId: string, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.playlistService.playSavedPlaylist(playlistId);
  }
}
