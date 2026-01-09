import {Component, inject, Signal, WritableSignal} from '@angular/core';
import {FormControl, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {YoutubeService} from '../../services/youtube-service';
import {YoutubeVideo} from '../../models/youtube.models';
import {Router} from '@angular/router';

@Component({
  selector: 'app-search-input',
  imports: [
    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './search-input.html',
  styleUrl: './search-input.css',
})
export class SearchInput {
  private readonly youtubeService: YoutubeService = inject(YoutubeService);
  private readonly router: Router = inject(Router);

  searchInput: Signal<string> = this.youtubeService.searchInput.asReadonly();

  searchControl: FormControl = new FormControl(this.searchInput(), [Validators.required, Validators.minLength(3)]);

  search() {
    if (this.searchControl.valid) {
      this.youtubeService.searchVideos(this.searchControl.value);
      this.router.navigate(['/search']);
    }
  }
}
