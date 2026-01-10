import {YoutubeVideoModel} from './youtube.models';

export interface UserModel {
  id: number;
  username: string;
  password: string;
  playlist: YoutubeVideoModel[]
}