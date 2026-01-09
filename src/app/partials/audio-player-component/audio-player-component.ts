import {Component, inject, Signal} from '@angular/core';
import {AudioPlayerService} from '../../services/audio-player-service';
import {TrackModel} from '../../models/track.model';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'app-audio-player',
  imports: [
    RouterLink
  ],
  templateUrl: './audio-player-component.html',
  styleUrl: './audio-player-component.css',
})
export class AudioPlayerComponent {
  private readonly audioService = inject(AudioPlayerService);

  track: Signal<TrackModel | null> = this.audioService.currentTrack;

  close() {
    this.audioService.currentTrack.set(null);
  }
}
