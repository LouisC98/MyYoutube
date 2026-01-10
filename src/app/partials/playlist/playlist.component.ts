import {ChangeDetectionStrategy, Component, inject, signal, Signal, WritableSignal} from '@angular/core';
import { PlaylistService } from '../../services/playlist-service';
import {YoutubeVideoModel} from '../../models/youtube.models';
import { PlaylistModel } from '../../models/playlist.model';

@Component({
  selector: 'app-playlist',
  templateUrl: './playlist.component.html',
  styleUrl: './playlist.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PlaylistComponent {
  private readonly playlistService = inject(PlaylistService);

  savedPlaylists: WritableSignal<PlaylistModel[]> = this.playlistService.savedPlaylists;
  isOpen: Signal<boolean> = this.playlistService.isMenuOpen.asReadonly();

  showSaved: WritableSignal<boolean> = signal(true);
  expandedPlaylistId: WritableSignal<string | null> = signal<string | null>(null);

  toggle(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.playlistService.toggleQueueSidebar();
  }

  deletePlaylist(event: Event, playlistId: string) {
    event.preventDefault();
    event.stopPropagation();
    if (confirm('Voulez-vous vraiment supprimer cette playlist ?')) {
      this.playlistService.deletePlaylist(playlistId);
    }
  }

  toggleSection(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.showSaved.update(v => !v);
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

  playVideo(video: YoutubeVideoModel, event: Event, playlistId: string) {
    event.preventDefault();
    event.stopPropagation();
    this.playlistService.playSavedPlaylist(playlistId, video.id);
  }

  playFullPlaylist(playlistId: string, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.playlistService.playSavedPlaylist(playlistId);
  }
}