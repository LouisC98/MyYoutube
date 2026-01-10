import { YoutubeVideoModel } from './youtube.models';

export interface PlaylistModel {
  id: string;
  name: string;
  videos: YoutubeVideoModel[];
  createdAt: number;
}
