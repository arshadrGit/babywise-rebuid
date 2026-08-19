import { COMMA, ENTER } from '@angular/cdk/keycodes';
import {
  Component,
  ElementRef,
  Inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import {
  MatAutocomplete,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatChipInputEvent } from '@angular/material/chips';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { IVideo } from 'src/app/interfaces/video/video.interface';
import { VideoService } from 'src/app/services/video/video.service';

export interface Fruit {
  name: string;
}

@Component({
  selector: 'bby-video-card',
  styleUrls: ['./video-card.component.scss'],
  templateUrl: './video-card.component.html',
})
export class VideoCardComponent implements OnInit {
  public categoriesCtrl = new FormControl();
  public checkoutForm: FormGroup;
  public thumbnailUrl = 'assets/img/user/empty-placeholder-300x300.png';
  public disableForm = true;
  public visible = true;
  public selectable = true;
  public removable = true;
  public addOnBlur = true;
  public readonly separatorKeysCodes: number[] = [ENTER, COMMA];
  public categories: FormArray;
  public filteredCategories: Observable<string[]>;
  public allCategories: string[] = [
    'Amning',
    'Graad',
    'Sovn',
    'Mad',
    'Motorik',
    'Andet',
    'Live'
  ];
  public videoFolderPath = '/videos/video-files';
  public thumbnailFolderPath = '';
  @ViewChild('categoriesInput')
  public categoriesInput: ElementRef<HTMLInputElement>;
  @ViewChild('auto') public matAutocomplete: MatAutocomplete;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: IVideo,
    private videoService: VideoService,
    private formBuilder: FormBuilder,
    public dialogRef: MatDialogRef<VideoCardComponent>,
  ) {
    this.checkoutForm = this.formBuilder.group({
      categories: this.formBuilder.array(data?.categories ?? []),
      description: new FormControl(data?.description ?? ''),
      maxMonthAge: data?.maxMonthAge ?? 12,
      minMonthAge: data?.minMonthAge ?? 0,
      number: new FormControl(data?.number ?? ''),
      thumbnailImageUrl: new FormControl(data?.thumbnailImageUrl ?? ''),
      title: new FormControl(data?.title ?? ''),
      videoUrl: new FormControl(data?.videoUrl ?? ''),
    });

    this.filteredCategories = this.categoriesCtrl.valueChanges.pipe(
      startWith(''),
      map((category: string | null) =>
        category ? this._filter(category) : this.allCategories.slice()
      )
    );
  }

  public ngOnInit(): void {
    this.disableForm = false;
    this.videoService.videoCategories$.subscribe((snapshot) => {
      this.allCategories = snapshot.map((s) => s.key);
    });
    this.checkoutForm.get('thumbnailImageUrl').valueChanges.subscribe({
      next: (url) => {
        if (url) {
          this.thumbnailUrl = url;
        }
      },
    });
  }

  public clearTitle = () => {
    this.checkoutForm.patchValue({ title: '' });
  };

  public close = () => {
    this.disableForm = true;
    this.dialogRef.close();
  };

  public onSubmit = (video: IVideo): void => {
    if (this.disableForm) {
      return;
    }
    if (!this.data?.id) {
      this.videoService
        .create(video)
        .then((x) => {
          if(this.data) this.data.id = x.key;
          this.checkoutForm.reset();
          this.checkoutForm.markAsPristine();
          this.close();
        })
        .catch((error) => {
          console.error(`Updating video`, error);
        })
        .finally(() => {
          this.close();
        });
    } else {
      this.videoService
        .update(video)
        .then(() => {
          this.checkoutForm.reset();
          this.checkoutForm.markAsPristine();
        })
        .catch((error) => {
          console.error(`Updating video`, error);
        })
        .finally(() => {
          this.close();
        });
    }
  };

  public delete = () => {
    if (!this.data?.id) {
      console.error(`No id for video`, this.data);
      return;
    }

    this.videoService
      .delete(this.data.id)
      .then((x) => {
        console.log('deleted video', x);
        this.close();
      })
      .catch((error) => {
        console.error(`deleted video`, error);
      });
  };

  public addCategory = (category: string) => {
    if ((category || '').trim()) {
      this.categories = this.checkoutForm.get('categories') as FormArray;
      this.categories.push(this.formBuilder.control(category));
    }
  };

  public add(event: MatChipInputEvent): void {
    const input = event.input;
    const value = event.value;

    this.addCategory(value);

    // Reset the input value
    if (input) {
      input.value = '';
    }
  }

  public remove(category: string): void {
    const index = this.checkoutForm.value.categories.indexOf(category);

    if (index >= 0) {
      const values: string[] = this.checkoutForm.get('categories').value;
      this.checkoutForm.setValue({
        categories: values.splice(index, 1),
      });
    }
  }

  public selected(event: MatAutocompleteSelectedEvent): void {
    this.addCategory(event.option.viewValue);
    this.categoriesInput.nativeElement.value = '';
    this.categoriesCtrl.setValue(null);
  }

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();
    const result = this.allCategories.filter(
      (category) => category.toLowerCase().indexOf(filterValue) === 0
    );
    return result;
  }

  public fileUrlUpdate = (controlName: string, fileUrl: string) => {
    if (this.checkoutForm.get(controlName) && fileUrl) {
      this.checkoutForm.get(controlName).setValue(fileUrl);
      this.checkoutForm.get(controlName).disable();
    }
  };
}
