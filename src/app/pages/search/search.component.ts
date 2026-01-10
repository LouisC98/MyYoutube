import {ChangeDetectionStrategy, Component, effect, inject, Signal} from '@angular/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {YoutubeService} from '../../services/youtube-service';
import {YoutubeVideoModel} from '../../models/youtube.models';
import {ActivatedRoute, Params, RouterLink} from '@angular/router';
import {FormatViewsPipe} from '../../pipes/format-views-pipe';
import {SaveToPlaylistComponent} from '../../partials/save-to-playlist/save-to-playlist-component';
import {toSignal} from '@angular/core/rxjs-interop';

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
  private readonly route: ActivatedRoute = inject(ActivatedRoute);

  videosFound: Signal<YoutubeVideoModel[]> = this.youtubeService.videosFound.asReadonly();
  searchInput: Signal<string> = this.youtubeService.searchInput.asReadonly();

  queryParams: Signal<Params |undefined> = toSignal(this.route.queryParams);

  constructor() {
    effect(() => {
      const query = this.queryParams()?.['q'];
      if (query) {
        this.youtubeService.searchVideos(query);
      }
    });
  }
}
