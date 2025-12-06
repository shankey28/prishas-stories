export enum StoryCategory {
  SCIENCE = 'Science & Discovery',
  SPORTS = 'Sports & Adventure',
  ARTS = 'Arts & Creativity',
  LEADERSHIP = 'Leadership & Courage',
  SURPRISE = 'Surprise Me!'
}

export interface StorySuggestion {
  title: string;
  roleModel: string;
  category: StoryCategory;
  description: string;
}

export interface StoryData {
  title: string;
  content: string;
  moral: string;
  roleModelName: string;
}

export enum AppState {
  SELECTION = 'SELECTION',
  GENERATING_TEXT = 'GENERATING_TEXT',
  GENERATING_AUDIO = 'GENERATING_AUDIO',
  PLAYING = 'PLAYING',
  ERROR = 'ERROR'
}

export interface AudioState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
}