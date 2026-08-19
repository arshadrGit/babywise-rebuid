export interface IVideo {
  id?: string;
  title: string;
  description: string;
  thumbnailImageUrl: string;
  videoUrl: string;
  minMonthAge: number;
  maxMonthAge: number;
  categories: Array<string>;
  number?: number;
}

export interface IVideoCategory {
  da: string;
  en: string;
}
