import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'bby-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss'],
})
export class FileUploadComponent {
  public uploadPercent$: Observable<number>;
  public downloadURL: Observable<string>;

  @Input() public folderPath = '';
  @Output() public fileUrl = new EventEmitter<string>();
  @Output() public uploadPercent = new EventEmitter<number>();

  constructor(private storage: AngularFireStorage) {}

  public uploadFile(event: Event) {
    const target = event.target as HTMLInputElement;
    const files = target.files as FileList;
    const file = files[0];
    const filePath = this.folderPath
      ? `${this.folderPath}/${file.name}`
      : file.name;
    const fileRef = this.storage.ref(filePath);
    const task = this.storage.upload(filePath, file);

    // observe percentage changes
    this.uploadPercent$ = task.percentageChanges();
    // get notified when the download URL is available
    task
      .snapshotChanges()
      .pipe(
        finalize(() => {
          fileRef.getDownloadURL().subscribe({
            next: (url) => {
              this.fileUrl.emit(url);
            },
          });
        })
      )
      .subscribe();

    this.downloadURL.subscribe({
      next: (url) => {
        this.fileUrl.emit(url);
      },
    });
    this.uploadPercent$.subscribe({
      next: (percent) => this.uploadPercent.emit(percent),
    });
  }
}
