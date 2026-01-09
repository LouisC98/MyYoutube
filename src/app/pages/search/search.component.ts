import {ChangeDetectionStrategy, Component, inject, Signal} from '@angular/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {YoutubeService} from '../../services/youtube-service';
import {YoutubeVideoModel} from '../../models/youtube.models';
import {DatePipe, NgOptimizedImage} from '@angular/common';
import {RouterLink} from '@angular/router';
import {PlaylistService} from '../../services/playlist-service';

@Component({
  selector: 'app-search',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    DatePipe,
    NgOptimizedImage,
    RouterLink
  ],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchComponent {
  private readonly youtubeService: YoutubeService = inject(YoutubeService);
  private readonly playlistService: PlaylistService = inject(PlaylistService);

  isInPlayList: (video: YoutubeVideoModel) => boolean = this.playlistService.isInPlayList;

  videosFound: Signal<YoutubeVideoModel[]> = this.youtubeService.videosFound.asReadonly();
  searchInput: Signal<string> = this.youtubeService.searchInput.asReadonly();

  addToPlaylist(event: Event, video: YoutubeVideoModel): void {
    event.stopPropagation();
    event.preventDefault();
    this.playlistService.addToPlaylist(video)
  }

  removeFromPlaylist(event: Event, video: YoutubeVideoModel): void {
    event.stopPropagation();
    event.preventDefault();
    this.playlistService.removeFromPlaylist(video.id)
  }
}
