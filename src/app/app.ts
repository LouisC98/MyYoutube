import {Component} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {HeaderComponent} from './partials/header/header.component';
import {PlaylistComponent} from './partials/playlist/playlist.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, PlaylistComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
}
