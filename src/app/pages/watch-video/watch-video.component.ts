import {ChangeDetectionStrategy, Component, computed, inject, input, InputSignal, Signal} from '@angular/core';
import {Router} from '@angular/router';
import {YoutubeVideoModel} from '../../models/youtube.models';
import {YoutubeService} from '../../services/youtube-service';
import {DomSanitizer, SafeResourceUrl} from '@angular/platform-browser';
import {toObservable, toSignal} from '@angular/core/rxjs-interop';
import {switchMap, tap} from 'rxjs';
import {DownloadVideoComponent} from '../../partials/download-video/download-video.component';
import {AudioPlayerService} from '../../services/audio-player-service';
import {DatePipe, DecimalPipe} from '@angular/common';
import {SaveToPlaylistComponent} from '../../partials/save-to-playlist/save-to-playlist-component';

@Component({
  selector: 'app-watch-video',
  imports: [
    DownloadVideoComponent,
    DatePipe,
    DecimalPipe,
    SaveToPlaylistComponent
  ],
  templateUrl: './watch-video.component.html',
  styleUrl: './watch-video.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WatchVideoComponent {
  private readonly youtubeService: YoutubeService = inject(YoutubeService);
  private readonly router: Router = inject(Router);
  private readonly sanitizer: DomSanitizer = inject(DomSanitizer);
  private readonly audioPlayerService = inject(AudioPlayerService);

  readonly id: InputSignal<string> = input<string>('');

  video: Signal<YoutubeVideoModel|undefined> = toSignal<YoutubeVideoModel|undefined>(
    toObservable(this.id).pipe(
      switchMap((id) => this.youtubeService.getVideoById(id)),
      tap((video) => {
        if (!video) this.router.navigate(['/search']);
      })
    )
  );

  videoUrl: Signal<SafeResourceUrl> = computed(() => {
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${this.id()}`);
  });

  listenMp3(video: YoutubeVideoModel) {
    this.audioPlayerService.playNow(video);
  }
}
