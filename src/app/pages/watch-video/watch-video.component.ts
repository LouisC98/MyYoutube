import {ChangeDetectionStrategy, Component, computed, inject, input, InputSignal, Signal} from '@angular/core';
import {Router} from '@angular/router';
import {YoutubeVideoModel} from '../../models/youtube.models';
import {YoutubeService} from '../../services/youtube-service';
import {DatePipe} from '@angular/common';
import {DomSanitizer, SafeResourceUrl} from '@angular/platform-browser';
import {PlaylistService} from '../../services/playlist-service';
import {toObservable, toSignal} from '@angular/core/rxjs-interop';
import {switchMap, tap} from 'rxjs';
import {DownloadVideoComponent} from '../../partials/download-video/download-video.component';
import {AudioPlayerService} from '../../services/audio-player-service';
import {TrackModel} from '../../models/track.model';
import {VideoConverterService} from '../../services/video-converter-service';

@Component({
  selector: 'app-watch-video',
  imports: [
    DatePipe,
    DownloadVideoComponent
  ],
  templateUrl: './watch-video.component.html',
  styleUrl: './watch-video.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WatchVideoComponent {
  private readonly youtubeService: YoutubeService = inject(YoutubeService);
  private readonly router: Router = inject(Router);
  private readonly sanitizer: DomSanitizer = inject(DomSanitizer);
  private readonly playlistService: PlaylistService = inject(PlaylistService);
  private readonly audioPlayerService = inject(AudioPlayerService);
  private readonly videoConverterService = inject(VideoConverterService);

  isInPlayList: (video: YoutubeVideoModel) => boolean = this.playlistService.isInPlayList;

  readonly id: InputSignal<string> = input<string>('');

  // ✅ Transformation Réactive : Input -> Observable -> API -> Signal
  video: Signal<YoutubeVideoModel|undefined> = toSignal<YoutubeVideoModel|undefined>(
    toObservable(this.id).pipe(
      switchMap((id) => this.youtubeService.getVideoById(id)),
      tap((video) => {
        if (!video) this.router.navigate(['/search']);
      })
    )
  );

  videoUrl: Signal<SafeResourceUrl> = computed(() => {
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${this.id()}?autoplay=1`);
  });

  listenMp3(video: YoutubeVideoModel) {
    this.videoConverterService.convertVideoToMp3(video.id).subscribe(track => {
        this.audioPlayerService.playTrack(track);
    });
  }

  addToPlaylist(video: YoutubeVideoModel): void {
    this.playlistService.addToPlaylist(video)
  }

  removeFromPlaylist(video: YoutubeVideoModel): void {
    this.playlistService.removeFromPlaylist(video.id)
  }
}
