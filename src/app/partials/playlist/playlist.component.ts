import {ChangeDetectionStrategy, Component, inject, Signal, WritableSignal} from '@angular/core';
import { PlaylistService } from '../../services/playlist-service';
import { RouterLink } from '@angular/router';
import {YoutubeVideoModel} from '../../models/youtube.models';

@Component({
  selector: 'app-playlist',
  imports: [RouterLink],
  templateUrl: './playlist.component.html',
  styleUrl: './playlist.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PlaylistComponent {
  private readonly playlistService = inject(PlaylistService);

  playlist: WritableSignal<YoutubeVideoModel[]> = this.playlistService.playlist;

  isPlaying: (video: YoutubeVideoModel) => boolean = this.playlistService.isPlaying

  isOpen: Signal<boolean> = this.playlistService.isMenuOpen.asReadonly();

  toggle(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.playlistService.togglePlaylist();
  }

  removeVideo(event: Event, videoId: string) {
    event.preventDefault();
    event.stopPropagation();
    this.playlistService.removeFromPlaylist(videoId);
  }
}
