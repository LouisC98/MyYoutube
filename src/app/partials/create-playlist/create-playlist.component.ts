import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
  OutputEmitterRef,
  signal,
  WritableSignal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlaylistService } from '../../services/playlist-service';

@Component({
  selector: 'app-create-playlist',
  imports: [FormsModule],
  templateUrl: './create-playlist.component.html',
  styleUrl: './create-playlist.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(click)': '$event.stopPropagation()'
  }
})
export class CreatePlaylistComponent {
  private readonly playlistService = inject(PlaylistService);

  playlistCreated: OutputEmitterRef<string> = output<string>();

  name: WritableSignal<string> = signal('');

  create() {
    const playlistName = this.name().trim();
    if (playlistName) {
      const newId = this.playlistService.createPlaylist(playlistName);
      if (newId) {
        this.playlistCreated.emit(newId);
        this.name.set('');
      }
    }
  }
}
