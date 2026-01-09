import {Component, inject, input, InputSignal} from '@angular/core';
import {VideoConverterService} from '../../services/video-converter-service';
import {YoutubeVideoModel} from '../../models/youtube.models';

@Component({
  selector: 'app-download-video',
  imports: [],
  templateUrl: './download-video.html',
  styleUrl: './download-video.css',
})
export class DownloadVideo {
  private readonly videoConverterService: VideoConverterService = inject(VideoConverterService);

  video: InputSignal<YoutubeVideoModel>  = input.required<YoutubeVideoModel>()

  downloadVideo() {
    const videoData = this.video();
    this.videoConverterService.convertVideo(videoData.id).subscribe(video =>
      this.videoConverterService.downloadVideo(video.link, video.title)
    )
  }
}
