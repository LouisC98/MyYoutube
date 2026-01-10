import {ChangeDetectionStrategy, Component, inject, Signal} from '@angular/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {YoutubeService} from '../../services/youtube-service';
import {YoutubeVideoModel} from '../../models/youtube.models';
import {RouterLink} from '@angular/router';
import {FormatViewsPipe} from '../../pipes/format-views-pipe';
import {SaveToPlaylistComponent} from '../../partials/save-to-playlist/save-to-playlist-component';

@Component({
  selector: 'app-search',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    FormatViewsPipe,
    SaveToPlaylistComponent
  ],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchComponent {
  private readonly youtubeService: YoutubeService = inject(YoutubeService);

  videosFound: Signal<YoutubeVideoModel[]> = this.youtubeService.videosFound.asReadonly();
  searchInput: Signal<string> = this.youtubeService.searchInput.asReadonly();
}
