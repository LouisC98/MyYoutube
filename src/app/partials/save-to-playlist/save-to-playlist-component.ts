import {ChangeDetectionStrategy, Component, computed, inject, input, InputSignal, Signal} from '@angular/core';
import { PlaylistService } from '../../services/playlist-service';
import { YoutubeVideoModel } from '../../models/youtube.models';

@Component({
  selector: 'app-save-to-playlist',
  templateUrl: './save-to-playlist-component.html',
  styleUrl: './save-to-playlist-component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(click)': 'stopProp($event)'
  }
})
export class SaveToPlaylistComponent {
  private readonly playlistService = inject(PlaylistService);

  video: InputSignal<YoutubeVideoModel> = input.required<YoutubeVideoModel>();

  isOpen: Signal<boolean> = computed(() => {
    const data = this.playlistService.contextMenuData();
    return data?.video.id === this.video().id;
  });

  toggleMenu(event: Event) {
    event.preventDefault();
    event.stopPropagation();

    const currentData = this.playlistService.contextMenuData();
    if (currentData && currentData.video.id === this.video().id) {
      this.playlistService.closeContextMenu();
      return;
    }

    const button = event.currentTarget as HTMLElement;
    const rect = button.getBoundingClientRect();

    const menuWidth = 224;

    this.playlistService.contextMenuData.set({
      video: this.video(),
      position: {
        top: `${rect.bottom + 5}px`,
        left: `${rect.right - menuWidth}px`
      }
    });
  }

  stopProp(event: Event) {
    event.stopPropagation();
  }
}
