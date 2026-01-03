
export enum Category {
  FESTIVAL = 'Festival',
  BIRTHDAY = 'Birthday',
  ANNUAL_DAY = 'Annual Day',
  SPORTS_DAY = 'Sports Day',
  ACHIEVEMENT = 'Achievement',
  ANNOUNCEMENT = 'Announcement',
  GOOD_LUCK = 'Good Luck',
  EXAMINATION = 'Examination',
  FIELD_TRIP = 'Field Trip',
  PTM = 'Parent-Teacher Meeting',
  GRADUATION = 'Graduation',
  ADMISSION_OPEN = 'Admission Open',
  WORKSHOP = 'Workshop/Seminar',
  COMPETITION = 'Competition',
  MORNING_ASSEMBLY = 'Morning Assembly',
  CULTURAL_PROGRAM = 'Cultural Program',
  TEACHERS_DAY = "Teacher's Day",
  CHILDRENS_DAY = "Children's Day",
  PATRIOTIC_DAY = 'Independence/Republic Day',
  HOLIDAY_NOTICE = 'Holiday Notice',
  SCIENCE_FAIR = 'Science Fair',
  ALUMNI_MEET = 'Alumni Meet',
  STUDENT_COUNCIL = 'Student Council',
  FAREWELL = 'Farewell Party',
  VOCAB_OF_DAY = 'Word of the Day',
  SUNITI_VANI = 'Thought of the Day'
}

export enum Language {
  ENGLISH = 'English',
  HINDI = 'Hindi',
  KANNADA = 'Kannada'
}

export enum ImageStyle {
  REALISTIC = 'Realistic',
  CARTOON = 'Cartoon',
  ARTISTIC = 'Artistic'
}

export interface GeneratedStatus {
  imageUrl: string;
  caption: string;
  category: Category;
  language: Language;
  style: ImageStyle;
}

export interface AppState {
  isGenerating: boolean;
  status: GeneratedStatus | null;
  uploadedImage: string | null;
  error: string | null;
}
