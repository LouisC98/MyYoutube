import {Component, inject, input, InputSignal} from '@angular/core';
import {VideoConverterService} from '../../services/video-converter-service';
import {YoutubeVideoModel} from '../../models/youtube.models';

@Component({
  selector: 'app-download-video',
  imports: [],
  templateUrl: './download-video.component.html',
  styleUrl: './download-video.component.css',
})
export class DownloadVideoComponent {
  private readonly videoConverterService: VideoConverterService = inject(VideoConverterService);

  video: InputSignal<YoutubeVideoModel>  = input.required<YoutubeVideoModel>()

  downloadMp3() {
    const videoData = this.video();
    const desiredFilename = `${videoData.title}.mp3`;

    this.videoConverterService.downloadMp3(videoData.id, desiredFilename).subscribe(response => {
      const blob = response.body;
      if (!blob) {
        console.error('Download failed: Response body is empty.');
        return;
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = desiredFilename;
      document.body.appendChild(a);
      a.click();

      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    });
  }
}
