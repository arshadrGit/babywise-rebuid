
export interface Video {
    title: string;
    description: string;
    thumbnailImageUrl: string;
    videoUrl: string;
    minMonthAge: number;
    maxMonthAge: number;
    categories: Array<string>;
  }