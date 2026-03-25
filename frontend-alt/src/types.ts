export type Vacancy = {
  id: number;
  title: string;
  department: string;
  city: string;
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT';
  description: string;
  requirements: string;
};

export type Candidate = {
  id: number;
  fullName: string;
  age: number;
  gender: 'MALE' | 'FEMALE';
  city: string;
  educationLevel: 'SECONDARY' | 'VOCATIONAL' | 'BACHELOR' | 'MASTER';
  experienceYears: number;
  currentPosition: string;
  desiredSalary: number;
  summary: string;
  phone: string;
  email: string;
  skills: string[];
  vacancy: Vacancy;
};

export type SearchResponse = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  items: Candidate[];
};

export type FilterForm = {
  vacancyId: string;
  gender: string;
  city: string;
  minAge: string;
  maxAge: string;
  minExperienceYears: string;
  educationLevel: string;
  employmentType: string;
  skills: string[];
};

