import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './partials/header/header.component';
import { PlaylistComponent } from './partials/playlist/playlist.component';
import {AudioPlayerComponent} from './partials/audio-player/audio-player-component';
import { PlaylistMenuComponent } from './partials/playlist-menu/playlist-menu.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, PlaylistComponent, AudioPlayerComponent, PlaylistMenuComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
}
