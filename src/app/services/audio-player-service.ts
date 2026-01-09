import {Injectable, signal, WritableSignal} from '@angular/core';
import {TrackModel} from '../models/track.model';

@Injectable({
  providedIn: 'root',
})
export class AudioPlayerService {
  currentTrack: WritableSignal<TrackModel | null> = signal(null);

  playTrack(track: TrackModel): void {
    this.currentTrack.set(track);
  }
  stop() {
    this.currentTrack.set(null);
  }
}
