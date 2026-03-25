import { Module } from '@nestjs/common';
import { CandidatesModule } from './candidates/candidates.module';
import { VacanciesModule } from './vacancies/vacancies.module';

@Module({
  imports: [CandidatesModule, VacanciesModule],
})
export class AppModule {}

