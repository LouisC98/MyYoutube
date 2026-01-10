import {Component, effect, inject, Signal, signal, WritableSignal} from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlaylistService } from '../../services/playlist-service';
import { AudioPlayerService } from '../../services/audio-player-service';
import { CreatePlaylistComponent } from '../create-playlist/create-playlist.component';
import {PlaylistModel} from '../../models/playlist.model';
import {YoutubeVideoModel} from '../../models/youtube.models';

@Component({
  selector: 'app-playlist-menu',
  imports: [CommonModule, CreatePlaylistComponent],
  templateUrl: './playlist-menu.component.html',
})
export class PlaylistMenuComponent {
  private readonly playlistService: PlaylistService = inject(PlaylistService);
  private readonly audioPlayerService: AudioPlayerService = inject(AudioPlayerService);
  showCreateForm: WritableSignal<boolean> = signal(false);
  savedPlaylists: Signal<PlaylistModel[]> = this.playlistService.savedPlaylists.asReadonly()
  contextMenuData: Signal<{video: YoutubeVideoModel, position: { top: string, left: string }} | null> = this.playlistService.contextMenuData.asReadonly()

  constructor() {
    effect(() => {
        if (!this.playlistService.contextMenuData()) {
            this.showCreateForm.set(false);
        }
    });
  }

  addToQueue(video: YoutubeVideoModel) {
    this.audioPlayerService.addToQueue(video);
    this.close();
  }

  addToPlaylist(playlistId: string, video: YoutubeVideoModel) {
    this.playlistService.addVideoToPlaylist(playlistId, video);
    this.close();
  }

  isVideoInSavedPlaylist(playlist: PlaylistModel, video: YoutubeVideoModel): boolean {
    return playlist.videos.some((v: YoutubeVideoModel) => v.id === video.id);
  }

  toggleCreateForm(event: Event) {
    event.stopPropagation();
    this.showCreateForm.update(v => !v);
  }

  close() {
    this.playlistService.closeContextMenu();
  }

  stopProp(event: Event) {
    event.stopPropagation();
  }

  onPlaylistCreated(playlistId: string) {
    const data = this.playlistService.contextMenuData();
    if (data) {
      this.playlistService.addVideoToPlaylist(playlistId, data.video);
    }
    this.showCreateForm.set(false);
    this.close();
  }
}
