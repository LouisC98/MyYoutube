import {YoutubeVideoModel} from './youtube.models';

export interface UserModel {
  id: number;
  email: string;
  username: string;
  password: string;
  playlist: YoutubeVideoModel[]
}
