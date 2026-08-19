export interface VideoCategory {
    en: string;
    da: string;
    feature: boolean;
    icon?: string;
    index: number;
}

export interface LibraryVideo {
    title: string;
    description: string;
    videoUrl: string;
    thumbnailImageUrl: string;
    maxMonthAge: number;
    minMonthAge: number;
    categories: string[];
}
