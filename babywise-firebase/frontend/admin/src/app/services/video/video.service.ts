import { Injectable } from '@angular/core';
import { AngularFireDatabase, SnapshotAction } from '@angular/fire/compat/database';
import { Observable } from 'rxjs';
import {
  IVideo,
  IVideoCategory,
} from 'src/app/interfaces/video/video.interface';

@Injectable({
  providedIn: 'root',
})
export class VideoService {
  public videos$: Observable<IVideo[]> = new Observable<IVideo[]>();
  public videoCategories$: Observable<
    SnapshotAction<IVideoCategory>[]
  > = new Observable<SnapshotAction<IVideoCategory>[]>();
  private videos: IVideo[] = [];

  constructor(private db: AngularFireDatabase) {
    this.videos$ = db.list<IVideo>('videos').valueChanges();
    this.videos$.subscribe((v) => (this.videos = v));
    this.videoCategories$ = db
      .list<IVideoCategory>('categories')
      .snapshotChanges();
  }

  public create = (video: IVideo) => {
    const refPath = `/videos`;
    return this.db.database.ref(refPath).push(video);
  };

  public update = (video: IVideo) => {
    if (!video?.id) {
      throw new Error(`Video object is missing ID`);
    }
    const refPath = `/videos/${video.id}`;
    return this.db.database.ref(refPath).update(video);
  };

  public delete = (videoId: string) => {
    if (!videoId) {
      throw new Error(`Video ID missing`);
    }
    const refPath = `/videos/${videoId}`;
    return this.db.database.ref(refPath).remove();
  };

  public addVideoCategory = () => {};
}
